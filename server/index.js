const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;
const stripe = require("stripe")(process.env.STRIPE_SECRET);

const admin = require("firebase-admin");

const serviceAccount = require("./firebase-admin.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

//middleware
app.use(express.json());
app.use(cors());

// Signs in the caller, whether or not they have confirmed their email yet
const verifyNewUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).send({ message: "unauthorized access" });
  }
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.decoded_email = decoded.email;
    req.email_verified = decoded.email_verified;
  } catch (error) {
    return res.status(401).send({ message: "unauthorized access" });
  }

  next();
};

// Roles and private data belong to an email address, so its owner must be proven
const verifyFBToken = (req, res, next) =>
  verifyNewUser(req, res, () => {
    if (!req.email_verified) {
      return res.status(403).send({ message: "Please verify your email first" });
    }
    next();
  });

// Only copy the fields a creator is allowed to set
const contestFields = [
  "name",
  "price",
  "prize",
  "type",
  "deadline",
  "description",
  "image",
  "instruction",
];

const pickContestFields = (body = {}) =>
  Object.fromEntries(
    contestFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]])
  );

// Entry fees are in taka. Stripe refuses card payments worth less than about
// 0.50 US dollars (roughly 62 taka in December 2026), so 80 leaves room for
// rate changes.
const MIN_ENTRY_FEE = 80;

const isValidFee = (price) => Number(price) >= MIN_ENTRY_FEE;

// Remove everyone's email and submitted task, except the caller's own
const hidePrivateData = ({ creatorEmail, ...contest }, email) => ({
  ...contest,
  participants: (contest.participants || []).map((p) =>
    email && p.email === email ? p : { name: p.name, image: p.image }
  ),
  ...(contest.winner && {
    winner: contest.winner.map((w) =>
      email && w.email === email
        ? w
        : { name: w.name, image: w.image, declaredAt: w.declaredAt }
    ),
  }),
});

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.qa09sjl.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // await client.connect();

    //colelction
    const db = client.db("next-champ");
    const userCollection = db.collection("users");
    const contestCollection = db.collection("contests");

    // Both must run after verifyFBToken
    const loadRole = async (req, res, next) => {
      const user = await userCollection.findOne({ email: req.decoded_email });
      req.role = user?.role || "user";
      next();
    };

    const allowRoles =
      (...roles) =>
      (req, res, next) => {
        if (!roles.includes(req.role)) {
          return res.status(403).send({ message: "forbidden access" });
        }
        next();
      };

    // For public routes: a missing or expired token means a visitor, not an error
    const loadViewer = async (req, res, next) => {
      const token = req.headers.authorization?.split(" ")[1];
      if (!token) {
        return next();
      }
      try {
        const decoded = await admin.auth().verifyIdToken(token);
        if (!decoded.email_verified) {
          return next();
        }
        req.decoded_email = decoded.email;
      } catch (error) {
        return next();
      }
      await loadRole(req, res, next);
    };

    // Creators are shown by name, so their email can stay private
    const addCreatorNames = async (contests) => {
      const emails = [...new Set(contests.map((c) => c.creatorEmail))];
      const creators = await userCollection
        .find({ email: { $in: emails } })
        .project({ email: 1, name: 1 })
        .toArray();
      const names = new Map(creators.map((c) => [c.email, c.name]));
      return contests.map((c) => ({
        ...c,
        creatorName: names.get(c.creatorEmail) || "NextChamp creator",
      }));
    };

    // Admins and the contest's creator get the full contest
    const contestsFor = async (req, contests) =>
      (await addCreatorNames(contests)).map((contest) =>
        req.role === "admin" ||
        (req.decoded_email && contest.creatorEmail === req.decoded_email)
          ? contest
          : hidePrivateData(contest, req.decoded_email)
      );

    /////////////////////////Users apis here//////////////////////
    // Admins can list everyone, other users can only read their own record
    app.get("/users", verifyFBToken, loadRole, async (req, res) => {
      const email = req.query.email;
      if (req.role !== "admin" && email !== req.decoded_email) {
        return res.status(403).send({ message: "forbidden access" });
      }
      const query = email ? { email: String(email) } : {};
      const result = await userCollection.find(query).toArray();
      res.send(result);
    });

    // New accounts always start as "user". Only an admin can change a role.
    app.post("/users", verifyNewUser, async (req, res) => {
      const email = req.decoded_email;
      const existingUser = await userCollection.findOne({ email });
      if (existingUser) {
        return res.send({ message: "User already exists" });
      }

      const { name, photoURL } = req.body;
      const result = await userCollection.insertOne({
        name,
        email,
        photoURL,
        role: "user",
        createdAt: new Date().toLocaleString(),
      });
      res.send(result);
    });

    app.patch(
      "/users/:id",
      verifyFBToken,
      loadRole,
      allowRoles("admin"),
      async (req, res) => {
        const { role } = req.body;
        if (!["user", "creator", "admin"].includes(role)) {
          return res.status(400).send({ message: "Invalid role" });
        }
        const query = { _id: new ObjectId(req.params.id) };
        const result = await userCollection.updateOne(query, {
          $set: { role },
        });
        res.send(result);
      }
    );

    ////////////////////CONTEST APIS HERE///////////////////////
    app.get("/contests", loadViewer, async (req, res) => {
      const creatorEmail = req.query.creatorEmail;
      const limit = parseInt(req.query.limit);
      const search = req.query.search;

      const query = {};
      if (creatorEmail) {
        if (req.role !== "admin" && creatorEmail !== req.decoded_email) {
          return res.status(403).send({ message: "forbidden access" });
        }
        query.creatorEmail = creatorEmail;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: "i" } },
          { type: { $regex: search, $options: "i" } },
        ];
      }

      let cursor = contestCollection.find(query);

      if (!isNaN(limit) && limit > 0) {
        cursor = cursor.limit(limit);
      }
      const result = await cursor.toArray();
      res.send(await contestsFor(req, result));
    });

    // Public, but only the contest's creator and admins see emails and submissions
    app.get("/contests/:id", loadViewer, async (req, res) => {
      const query = { _id: new ObjectId(req.params.id) };
      const contest = await contestCollection.findOne(query);
      if (!contest) {
        return res.status(404).send({ message: "Contest not found" });
      }

      const [result] = await contestsFor(req, [contest]);
      res.send(result);
    });

    // Admins can delete any contest, creators only their own pending ones
    app.delete("/contests/:id", verifyFBToken, loadRole, async (req, res) => {
      const query = { _id: new ObjectId(req.params.id) };
      if (req.role !== "admin") {
        query.creatorEmail = req.decoded_email;
        query.status = "pending";
      }
      const result = await contestCollection.deleteOne(query);
      if (!result.deletedCount) {
        return res
          .status(403)
          .send({ message: "You can't delete this contest" });
      }
      res.send(result);
    });

    app.post(
      "/contests",
      verifyFBToken,
      loadRole,
      allowRoles("creator", "admin"),
      async (req, res) => {
        if (!isValidFee(req.body?.price)) {
          return res
            .status(400)
            .send({ message: "The entry fee must be at least ৳80" });
        }
        const result = await contestCollection.insertOne({
          ...pickContestFields(req.body),
          creatorEmail: req.decoded_email,
          winnerStatus: "Not Declared",
          createdAt: new Date().toLocaleString(),
          status: "pending",
          participants: [],
          paymentStatus: "unpaid",
        });
        res.send(result);
      }
    );

    app.get("/my-contests", verifyFBToken, async (req, res) => {
      const result = await contestCollection
        .find({ creatorEmail: req.decoded_email })
        .toArray();
      res.send(result);
    });

    app.get("/my-winnings-contest", verifyFBToken, async (req, res) => {
      const email = req.decoded_email;
      const result = await contestCollection
        .find({ "winner.email": email })
        .toArray();
      res.send(await contestsFor(req, result));
    });

    // Creators can edit their own contest until an admin approves it
    app.put("/contests/:id", verifyFBToken, async (req, res) => {
      if (req.body?.price !== undefined && !isValidFee(req.body.price)) {
        return res
          .status(400)
          .send({ message: "The entry fee must be at least ৳80" });
      }
      const query = {
        _id: new ObjectId(req.params.id),
        creatorEmail: req.decoded_email,
        status: "pending",
      };
      const result = await contestCollection.updateOne(query, {
        $set: {
          ...pickContestFields(req.body),
          updatedTime: new Date().toLocaleString(),
        },
      });
      if (!result.matchedCount) {
        return res.status(403).send({ message: "You can't edit this contest" });
      }
      res.send(result);
    });

    app.patch(
      "/contests/:id",
      verifyFBToken,
      loadRole,
      allowRoles("admin"),
      async (req, res) => {
        const { status } = req.body;
        if (!["pending", "approved", "rejected"].includes(status)) {
          return res.status(400).send({ message: "Invalid status" });
        }
        const query = { _id: new ObjectId(req.params.id) };
        const result = await contestCollection.updateOne(query, {
          $set: { status },
        });
        res.send(result);
      }
    );

    // The contest's creator picks one winner from its participants
    app.patch("/contests/:id/winner", verifyFBToken, async (req, res) => {
      const { email, name, image, ...rest } = req.body;
      const query = {
        _id: new ObjectId(req.params.id),
        creatorEmail: req.decoded_email,
        winnerStatus: { $ne: "declared" },
        "participants.email": String(email),
      };

      const result = await contestCollection.updateOne(query, {
        $set: {
          winnerStatus: "declared",
        },
        $push: {
          winner: {
            ...rest,
            email,
            name,
            image,
            declaredAt: new Date().toLocaleString(),
          },
        },
      });
      if (!result.matchedCount) {
        return res
          .status(403)
          .send({ message: "You can't declare this winner" });
      }
      res.send(result);
    });

    /////////////////////My participations api/////////////////
    app.get("/my-participation/:email", verifyFBToken, async (req, res) => {
      const email = req.params.email;
      if (email !== req.decoded_email) {
        return res.status(403).send({ message: "forbidden access" });
      }

      const result = await contestCollection
        .find({ "participants.email": email })
        .toArray();
      res.send(await contestsFor(req, result));
    });

    app.patch("/submit-task/:id", verifyFBToken, async (req, res) => {
      const contestId = req.params.id;
      const { task, name, image } = req.body;
      const email = req.decoded_email;

      // task & name check
      if (!task || !name) {
        return res
          .status(400)
          .send({ success: false, message: "Invalid data" });
      }

      // Check participant exists
      const contest = await contestCollection.findOne({
        _id: new ObjectId(contestId),
        "participants.email": email,
      });

      if (!contest) {
        return res.status(404).send({
          success: false,
          message: "Participant not found in contest",
        });
      }

      // Update participant task
      const result = await contestCollection.updateOne(
        {
          _id: new ObjectId(contestId),
          "participants.email": email,
        },
        {
          $set: {
            "participants.$.task": task,
            "participants.$.name": name,
            "participants.$.image": image,
          },
        }
      );

      res.send({ success: true, result });
    });

    //////////////////PAYMENT Apis//////////////////
    app.post("/create-checkout-session", verifyFBToken, async (req, res) => {
      // Read the price from the database, never from the browser
      const contest = await contestCollection.findOne({
        _id: new ObjectId(req.body.contestId),
        status: "approved",
      });
      if (!contest) {
        return res.status(404).send({ message: "Contest not found" });
      }
      if (!isValidFee(contest.price)) {
        return res.status(400).send({
          message:
            "This contest can't take payments because its entry fee is below ৳80",
        });
      }
      // Stripe counts taka in poisha
      const amount = Math.round(Number(contest.price) * 100);
      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price_data: {
              currency: "bdt",
              unit_amount: amount,
              product_data: {
                name: contest.name,
              },
            },

            quantity: 1,
          },
        ],
        mode: "payment",
        customer_email: req.decoded_email,
        metadata: {
          contestId: contest._id.toString(),
          participantEmail: req.decoded_email,
        },
        success_url: `${process.env.SITE_DOMAIN}/dashboard/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.SITE_DOMAIN}/dashboard/payment-cancelled`,
      });
      res.send({ url: session.url });
    });

    app.patch("/payment-success", verifyFBToken, async (req, res) => {
      const sessionId = req.query.session_id;
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status === "paid") {
        const contestId = session.metadata.contestId;
        const participant_email = session.metadata.participantEmail;

        // contest fetch
        const contest = await contestCollection.findOne({
          _id: new ObjectId(contestId),
        });

        if (!contest) {
          return res
            .status(404)
            .send({ success: false, message: "Contest Not Found" });
        }

        // check dublicate
        const participantExist = contest.participants?.some(
          (p) => p.email === participant_email
        );

        if (participantExist) {
          return res.send({
            success: true,
            message: "participant already exist",
          });
        }

        // The email check stops a repeated request adding someone twice
        const query = {
          _id: new ObjectId(contestId),
          "participants.email": { $ne: participant_email },
        };
        const update = {
          $set: {
            paymentStatus: "paid",
          },
          $addToSet: {
            participants: {
              email: participant_email,
              paymentAt: new Date().toLocaleString(),
              task: "",
            },
          },
        };
        const result = await contestCollection.updateOne(query, update);
        return res.send(result);
      }

      return res.send({ success: false });
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment!");
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("NEXT CHAMP server on the way");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
