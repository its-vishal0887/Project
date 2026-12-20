<p align="center">
  <img src="client/public/notely-banner.png" alt="Notely — AI-powered study notes" width="520" />
</p>

# Notely — AI Notes Generator

Notely is a full-stack study app that turns a topic into structured, exam-focused notes. It can generate quick-revision points, practice questions, Mermaid diagrams, and charts, save notes to a user's history, and export notes as a PDF.

## Features

- Google sign-in using Firebase Authentication and HTTP-only JWT session cookies.
- AI note generation using the Gemini API, with optional revision mode, diagrams, and charts.
- Saved notes history with view, edit, and delete actions.
- PDF downloads.
- A credit balance: new accounts start with 50 credits, and note generation costs 10 credits.
- Stripe Checkout credit packs: ₹100 for 50 credits, ₹200 for 120 credits, and ₹500 for 300 credits.

## Technology

- **Frontend:** React 19, Vite, Tailwind CSS 4, Redux Toolkit, React Router, Axios
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB
- **Authentication:** Firebase Authentication, JSON Web Tokens
- **AI:** Google Gemini API
- **Payments:** Stripe
- **Charts and diagrams:** Recharts and Mermaid

## Code0 VS Code Extension

The Code0 extension is a development-time assistant for this project. It can be used in VS Code to help work on the React frontend, Express/Mongoose backend, debugging, tests, and project documentation. It is not part of the application runtime and does not need to be installed by users or deployed with the app.

### Code0 development activities

> Before submitting, replace these placeholders with 3–5 activities you actually completed using Code0. Do not claim unverified tool usage.

| Activity | How Code0 helped | What I independently verified | Outcome |
|---|---|---|---|
| 1. `[Describe a task you performed with Code0]` | `[Describe its assistance]` | `[Describe the tests or checks you ran]` | `[Describe the result]` |
| 2. `[Describe a task you performed with Code0]` | `[Describe its assistance]` | `[Describe the tests or checks you ran]` | `[Describe the result]` |
| 3. `[Describe a task you performed with Code0]` | `[Describe its assistance]` | `[Describe the tests or checks you ran]` | `[Describe the result]` |
| 4. `[Optional fourth task]` | `[Describe its assistance]` | `[Describe the tests or checks you ran]` | `[Describe the result]` |
| 5. `[Optional fifth task]` | `[Describe its assistance]` | `[Describe the tests or checks you ran]` | `[Describe the result]` |

## Requirements

- Node.js `^20.19.0` or `>=22.12.0`
- npm
- A reachable MongoDB instance (local MongoDB or MongoDB Atlas)
- A Firebase project with Google as an enabled sign-in provider
- A Gemini API key to generate notes
- Stripe API credentials to use credit purchases

## Setup

### 1. Install dependencies

Run these commands from the repository root:

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Configure the backend

Create `server/.env` and set the variables below:

```dotenv
PORT=8080
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
FIREBASE_API_KEY=your_firebase_web_api_key
GEMINI_API_KEY=your_gemini_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
CLIENT_URL=http://localhost:5173
```

Use the MongoDB connection string for your own cluster. For Atlas, allow your current IP in **Network Access**. If the connection fails with a DNS SRV error, verify the cluster hostname and that your network or DNS resolver permits SRV lookups.

`NODE_ENV` defaults to `development` if omitted. `FIREBASE_API_KEY` should be the same Firebase Web API key used by the frontend; the backend uses it to verify the Firebase ID token before creating or signing in a user.

### 3. Configure the frontend

Create `client/.env`:

```dotenv
VITE_SERVER_URL=http://localhost:8080
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

In Firebase Console, enable Google under **Authentication → Sign-in method** and authorize `localhost` for local development. Keep real credentials out of source control; do not commit either `.env` file.

## Run locally

Start the backend in one terminal:

```bash
cd server
npm run dev
```

The backend connects to MongoDB before it starts listening on port `8080`. Resolve database connection errors before testing sign-in or other API calls.

Start the frontend in a second terminal:

```bash
cd client
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Payments in development

Credit checkout requires a valid Stripe secret key. To test completed payments locally, forward Stripe events to the backend webhook with the Stripe CLI:

```bash
stripe listen --forward-to localhost:8080/api/v1/credit/webhook
```

Use the webhook signing secret printed by Stripe CLI as `STRIPE_WEBHOOK_SECRET`.

## API

All API routes use the `/api/v1` prefix, except the root health endpoint. Routes marked **Required** use the JWT cookie set at sign-in.

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | Backend health message |
| `POST` | `/api/v1/auth/google-auth` | Public | Verify Firebase ID token, sign in/create user, and set session cookie |
| `GET` | `/api/v1/auth/logout` | Public | Clear the session cookie |
| `GET` | `/api/v1/user/currentuser` | Required | Return the current user |
| `POST` | `/api/v1/notes/generate-notes` | Required | Generate and save notes; deduct 10 credits |
| `GET` | `/api/v1/notes/getnotes` | Required | List the current user's saved notes |
| `GET` | `/api/v1/notes/:id` | Required | Read one saved note |
| `PATCH` | `/api/v1/notes/:id` | Required | Update note fields |
| `DELETE` | `/api/v1/notes/:id` | Required | Delete a saved note |
| `POST` | `/api/v1/pdf/generate-pdf` | Required | Generate and download a PDF |
| `POST` | `/api/v1/credit/order` | Required | Create a Stripe Checkout session |
| `POST` | `/api/v1/credit/webhook` | Stripe signature | Process completed Checkout payments |

Note generation accepts `topic` and optional `classLevel`, `examType`, `revisionMode`, `includeDiagram`, and `includeChart` fields.

## Tests and checks

Run backend tests and lint:

```bash
cd server
npm test
npm run lint
```

Run frontend tests, lint, and production build:

```bash
cd client
npm test
npm run lint
npm run build
```

## Project structure

```text
client/
  src/
    components/   Shared UI, notes display, diagrams, and charts
    context/      Toast notifications
    hooks/        Notes history state
    pages/        Auth, home, notes, history, pricing, and payment pages
    redux/        User state and store
    services/     API client and endpoint helpers
    utils/        Firebase client setup
server/
  config/         Environment and MongoDB connection
  controllers/    Authentication, notes, PDF, and credit handlers
  middleware/     Authentication, validation, and error handling
  models/         Mongoose user and notes models
  routes/         Express API routes
  services/       Gemini API integration
  tests/          Jest and Supertest API tests
```
