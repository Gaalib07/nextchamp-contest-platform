# NextChamp: Contest Platform

NextChamp is a full-stack web app for running creative contests. Creators publish contests, users pay an entry fee and submit their work, and creators pick the winner. Admins approve contests and manage users.

**Live site:** https://nextchamp.onrender.com

## Features

- Sign in with email and password or with Google (Firebase Authentication)
- Three roles with their own dashboards: user, creator and admin
- Contest list with search, pagination and a live countdown to each deadline
- Entry fees paid through Stripe Checkout
- Task submission after payment
- Winner selection by the contest's creator
- Profile page with a win-rate chart
- Dark and light theme

## Roles

| Role | Can do |
| --- | --- |
| User | Browse contests, pay to enter, submit a task, see entries and wins |
| Creator | Everything a user can, plus add contests, edit or delete them while pending, view submissions and declare a winner |
| Admin | Approve, reject or delete contests and change user roles |

New accounts always start as a user. The server checks the role on every protected request, so roles can't be changed from the browser.

## Tech stack

- **Client:** React 19, Vite, React Router, TanStack Query, React Hook Form, Tailwind CSS, daisyUI, Framer Motion, Chart.js
- **Server:** Node.js, Express 5, MongoDB, Firebase Admin SDK, Stripe

## Project structure

```
client/   React app
server/   Express API
```

## Run it locally

You need Node.js 20 or newer, a MongoDB Atlas cluster, a Firebase project, a Stripe test account and an imgbb API key.

**1. Server**

```bash
cd server
npm install
cp .env.example .env    # then fill in the values
node index.js
```

Download a service account key from Firebase (Project settings > Service accounts) and save it as `server/firebase-admin.json`. Git ignores this file and `.env`. Never commit them.

The database address in `server/index.js` points to the author's Atlas cluster. Change the host to your own.

**2. Client**

```bash
cd client
npm install
cp .env.example .env    # then fill in the values
npm run dev
```

The API address is set in `client/src/hooks/useAxiosSecure.jsx`. Change `baseURL` to `http://localhost:3000` to use your local server.

**3. First admin**

Register an account in the app, then set its `role` to `admin` in the `users` collection in MongoDB. That admin can change other roles from the dashboard.

## API

| Method | Route | Access |
| --- | --- | --- |
| GET | `/contests`, `/contests/:id` | Public. Emails and submissions are visible only to the contest's creator and admins |
| POST | `/contests` | Creator, admin |
| PUT | `/contests/:id` | The contest's creator, while pending |
| PATCH | `/contests/:id` | Admin (approve or reject) |
| DELETE | `/contests/:id` | Admin, or the creator while pending |
| PATCH | `/contests/:id/winner` | The contest's creator |
| GET | `/my-contests`, `/my-participation/:email`, `/my-winnings-contest` | Signed-in user, own data only |
| PATCH | `/submit-task/:id` | Paid participant |
| POST | `/create-checkout-session` | Signed-in user |
| PATCH | `/payment-success` | Signed-in user |
| GET | `/users` | Admin, or a user reading their own record |
| POST | `/users` | Signed-in user |
| PATCH | `/users/:id` | Admin |

## Author

**AA Gaalib** ([@Gaalib07](https://github.com/Gaalib07))
