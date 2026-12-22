import React from "react";
import { Link } from "react-router-dom";
import InfoPage, { InfoSection } from "./InfoPage";

const Privacy = () => {
  return (
    <InfoPage
      title="Privacy Policy"
      updated="22 December 2026"
      intro="This page explains what information NextChamp keeps, who can see it and which services handle it."
    >
      <InfoSection title="What we store">
        <ul>
          <li>
            <strong>Your account:</strong> name, email address, profile photo
            link, role (user, creator or admin) and the date you joined.
          </li>
          <li>
            <strong>Contests you join:</strong> your email, name, photo, the
            time of your payment and the work you submit.
          </li>
          <li>
            <strong>Contests you create:</strong> the contest details and your
            email as its creator.
          </li>
        </ul>
        <p>
          We don't store your password or your card details. Firebase handles
          passwords and Stripe handles cards.
        </p>
      </InfoSection>

      <InfoSection title="Who can see it">
        <ul>
          <li>
            Everyone: contest details, the creator's name, and the names and
            photos of participants who submitted work and of winners.
          </li>
          <li>
            The contest's creator and admins: participants' emails and submitted
            work.
          </li>
          <li>Admins: the list of user accounts.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Services we use">
        <ul>
          <li>
            Firebase Authentication (Google) for sign-in and confirmation emails
          </li>
          <li>MongoDB Atlas for the database</li>
          <li>
            Stripe for entry fee payments. Stripe receives your email address.
          </li>
          <li>imgbb for the profile photo you upload when you register</li>
          <li>Render for hosting the website and server</li>
        </ul>
        <p>Each service handles data under its own privacy policy.</p>
      </InfoSection>

      <InfoSection title="Data kept in your browser">
        <p>
          Your browser keeps your sign-in and your dark mode choice, so you stay
          signed in between visits. Logging out removes the sign-in. Details you
          save on your My Profile page also stay in your browser, even after you
          log out, until you clear your browser data. NextChamp itself doesn't
          use advertising or tracking cookies.
        </p>
      </InfoSection>

      <InfoSection title="Your choices">
        <p>
          To ask about your data or have it corrected or deleted, use the{" "}
          <Link to="/contact">Contact</Link> page. Don't post private details
          there, because GitHub issues are public.
        </p>
      </InfoSection>
    </InfoPage>
  );
};

export default Privacy;
