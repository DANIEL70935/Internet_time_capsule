# ⏳ Internet Time Capsule

A full-stack web application where users write encrypted messages that are completely hidden until a chosen future date and time.

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18 + Vite + React Router v6       |
| Backend  | Node.js + Express 4                     |
| Database | MongoDB + Mongoose                      |
| Security | AES-256-GCM encryption, Helmet, express-rate-limit, express-validator |

---

## Project Structure

```
internet-time-capsule/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   └── capsuleController.js # Request handlers / business logic
│   ├── middleware/
│   │   └── errorHandler.js      # Global error handler
│   ├── models/
│   │   └── Capsule.js           # Mongoose schema
│   ├── routes/
│   │   └── capsules.js          # API route definitions
│   ├── utils/
│   │   └── encryption.js        # AES-256-GCM encrypt / decrypt
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Express entry point
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CountdownTimer.jsx
    │   │   ├── Footer.jsx
    │   │   └── Navbar.jsx
    │   ├── pages/
    │   │   ├── CreateCapsule.jsx
    │   │   ├── Home.jsx
    │   │   └── ViewCapsule.jsx
    │   ├── styles/
    │   │   └── global.css
    │   ├── utils/
    │   │   └── api.js            # Axios helpers
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or later
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas)

---

### 1 · Backend Setup

```bash
cd backend
npm install
```

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

**.env values to configure:**

| Variable         | Description |
|------------------|-------------|
| `PORT`           | HTTP port (default `5000`) |
| `MONGODB_URI`    | MongoDB connection string |
| `ENCRYPTION_KEY` | 64-character hex string — **generate below** |
| `FRONTEND_URL`   | Frontend origin for CORS (default `http://localhost:5173`) |
| `NODE_ENV`       | `development` or `production` |

**Generate the encryption key:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the output into `ENCRYPTION_KEY` in your `.env`.

**Start the backend (with hot-reload):**

```bash
npm run dev
```

The API is now available at `http://localhost:5000`.

---

### 2 · Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> During development Vite proxies all `/api` requests to `http://localhost:5000`, so no extra CORS config is needed.

---

## REST API Reference

### `POST /api/capsules` — Create a capsule

**Request body:**

```json
{
  "title":      "Letter to future me",
  "message":    "Hello 2030! How are things?",
  "author":     "Alice",
  "unlockDate": "2030-01-01T00:00:00.000Z"
}
```

`title`, `author` are optional. `message` and `unlockDate` (ISO 8601, must be future) are required.

**Response `201`:**

```json
{
  "success": true,
  "data": {
    "id":          "64f1a2b3c4d5e6f7a8b9c0d1",
    "title":       "Letter to future me",
    "author":      "Alice",
    "unlockDate":  "2030-01-01T00:00:00.000Z",
    "createdAt":   "2026-03-05T12:00:00.000Z",
    "capsuleLink": "http://localhost:5173/capsule/64f1a2b3c4d5e6f7a8b9c0d1"
  }
}
```

---

### `GET /api/capsules/:id` — Fetch a capsule

Returns metadata. `message` is `null` while locked; populated after unlock.

**Response (locked):**

```json
{
  "success": true,
  "data": {
    "id":         "64f1a2b3c4d5e6f7a8b9c0d1",
    "title":      "Letter to future me",
    "author":     "Alice",
    "unlockDate": "2030-01-01T00:00:00.000Z",
    "createdAt":  "2026-03-05T12:00:00.000Z",
    "isUnlocked": false,
    "message":    null
  }
}
```

**Response (unlocked):**

```json
{
  "success": true,
  "data": {
    "id":         "64f1a2b3c4d5e6f7a8b9c0d1",
    "isUnlocked": true,
    "message":    "Hello 2030! How are things?"
  }
}
```

---

### `GET /api/capsules/:id/status` — Lightweight lock check

Same shape as above but skips decryption; `message` is never included.

---

## MongoDB Schema

```js
Capsule {
  _id:              ObjectId   // auto-generated unique ID
  title:            String     // max 100 chars, default "Untitled Capsule"
  encryptedMessage: {          // AES-256-GCM cipher payload (never returned to clients)
    iv:        String
    encrypted: String
    authTag:   String
  }
  author:     String           // max 50 chars, default "Anonymous"
  unlockDate: Date             // must be in the future at creation time
  createdAt:  Date             // immutable, set on creation
}
```

---

## Security Design

| Concern | Measure |
|---|---|
| Message confidentiality | AES-256-GCM encryption; plaintext never written to the DB |
| Pre-unlock access | Server decrypts **only** after `Date.now() >= unlockDate`; client cannot bypass this |
| Immutability | No `PATCH`/`PUT`/`DELETE` endpoints — capsules cannot be modified after creation |
| Injection | `express-validator` sanities all inputs before they reach the controller |
| HTTP headers | `helmet` sets Content-Security-Policy, X-Frame-Options, etc. |
| Rate limiting | 100 requests per 15 min per IP on all `/api` routes |
| CORS | Restricted to the configured frontend origin |
| Error leakage | Internal error messages are suppressed in `production` mode |

---

## Available Scripts

### Backend

| Command       | Description                         |
|---------------|-------------------------------------|
| `npm run dev` | Start with nodemon (hot-reload)     |
| `npm start`   | Start without hot-reload            |

### Frontend

| Command         | Description                      |
|-----------------|----------------------------------|
| `npm run dev`   | Vite development server          |
| `npm run build` | Production build to `dist/`      |
| `npm run preview` | Preview the production build   |
