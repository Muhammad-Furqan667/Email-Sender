# Email Sender API — Complete Walkthrough

A backend-only REST API that sends emails using **Node.js**, **Express.js**, and **Resend**.
Built with ES Modules, clean folder structure, and beginner-friendly comments throughout.

---

## Quick Start

```bash
# 1. Clone / download the project
cd email-sender

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Then open .env and paste your Resend API key

# 4. Run the server
npm run dev       # development (auto-restarts on file change)
npm start         # production
```

---

## Project Structure Explained

```
email-sender/
│
├── server.js                  ← Entry point. Starts Express, mounts routes.
│
├── routes/
│   └── emailRoutes.js         ← Defines POST /send-email + wires middleware chain
│
├── controllers/
│   └── emailController.js     ← Handles req/res. Calls service, returns JSON.
│
├── services/
│   └── emailService.js        ← ONLY file that talks to Resend API
│
├── middleware/
│   ├── rateLimiter.js         ← Blocks abuse (max 10 requests / 15 min per IP)
│   └── validateEmail.js       ← Validates body fields before controller runs
│
├── .env.example               ← Template for your environment variables
├── package.json               ← Dependencies + npm scripts
└── WALKTHROUGH.md             ← You are here
```

### Why this structure?

Each folder has ONE job:
- **routes/** — URL definitions only. No logic.
- **controllers/** — Request/response handling only. No business logic.
- **services/** — Business logic and external API calls only.
- **middleware/** — Reusable request processing (validation, rate limiting).

This is called **Separation of Concerns**. If Resend changes their API tomorrow,
you only touch `services/emailService.js` — nothing else breaks.

---

## Environment Variables

```env
RESEND_API_KEY=re_your_key_here   # From https://resend.com/api-keys
PORT=3000                          # Server port (optional, defaults to 3000)
```

**Never commit your `.env` file.** It's already in `.gitignore` if you use git.

---

## API Reference

### POST `/api/send-email`

Sends an email to the specified recipient.

**Request Body (JSON):**
```json
{
  "to": "recipient@example.com",
  "subject": "Hello from the API",
  "message": "This is the email body."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Email sent successfully!",
  "emailId": "email_abc123xyz"
}
```

**Error Responses:**

| Status | When |
|--------|------|
| 400    | Missing fields or invalid email format |
| 429    | Rate limit exceeded (10 req / 15 min) |
| 500    | Resend API failure or server error |

```json
// 400 example
{
  "success": false,
  "error": "All fields are required: 'to', 'subject', and 'message'."
}

// 429 example
{
  "success": false,
  "error": "Too many requests from this IP. Please try again after 15 minutes."
}
```

---

## Testing with Postman

1. Open Postman → New Request
2. Method: `POST`
3. URL: `http://localhost:3000/api/send-email`
4. Go to **Body** tab → select **raw** → select **JSON**
5. Paste this:

```json
{
  "to": "yourname@gmail.com",
  "subject": "Test from my API",
  "message": "Hello! This email was sent from my Node.js backend."
}
```

6. Click **Send**

---

## Testing with curl

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "yourname@gmail.com",
    "subject": "Test Email",
    "message": "Hello from curl!"
  }'
```

---

## How the Request Flows

```
Client (Postman/curl)
        │
        ▼
  Express Server (server.js)
        │
        ▼
  CORS Middleware         ← checks request origin
        │
        ▼
  JSON Parser             ← parses req.body
        │
        ▼
  Rate Limiter            ← blocks if too many requests
        │
        ▼
  Validation Middleware   ← checks to/subject/message exist
        │
        ▼
  Email Controller        ← calls the service
        │
        ▼
  Email Service           ← calls Resend API
        │
        ▼
  Resend API              ← delivers the email
        │
        ▼
  JSON Response back to client
```

---

## Key Concepts Used

### ES Modules (`"type": "module"` in package.json)
Uses `import`/`export` instead of `require()`. Modern JavaScript standard.

```js
// ES Module style (what this project uses)
import express from "express";
export default router;

// CommonJS style (older Node.js — NOT used here)
const express = require("express");
module.exports = router;
```

### Middleware Chain
Express middleware runs in sequence. Each piece calls `next()` to pass to the next:

```js
router.post("/send-email",
  rateLimiter,         // runs 1st
  validateRequest,     // runs 2nd
  controller           // runs 3rd
);
```

If `rateLimiter` returns early (too many requests), `validateRequest` never runs.

### Async/Await
Every operation that waits (API calls, DB queries) uses `async/await`:

```js
const sendEmailController = async (req, res) => {
  try {
    const data = await sendEmail(to, subject, message); // waits for Resend
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};
```

### Service Layer Pattern
The service layer isolates external dependencies:

```js
// controller doesn't know HOW email is sent — just calls service
const data = await sendEmail(to, subject, message);

// service knows HOW — it calls Resend
const { data, error } = await resend.emails.send({ ... });
```

---

## Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Missing API key` | `.env` not set up | Copy `.env.example` to `.env`, add your key |
| `Cannot use import statement` | Wrong Node version or missing `"type":"module"` | Use Node 18+, check `package.json` |
| `EADDRINUSE` | Port 3000 already in use | Change `PORT` in `.env` or kill the other process |
| `401 Unauthorized` from Resend | Invalid API key | Double-check key at resend.com/api-keys |
| `You can only send to your own email` | Free Resend account | Verify a domain or only test with your signup email |

---

## What to Build Next

Now that you have a working email API, here's how to extend it:

1. **HTML email templates** — Use a template engine like Handlebars to send beautiful HTML emails
2. **Nodemailer fallback** — If Resend fails, retry with a second provider
3. **Database logging** — Save every sent email to MongoDB for audit trail
4. **Authentication** — Add an API key header check so only your apps can use it
5. **Queue system** — Use Bull/Redis to queue emails instead of sending instantly
6. **Bulk email endpoint** — Accept an array of recipients
7. **Webhook endpoint** — Resend can notify you when emails are opened/clicked

---

## Resend Free Tier Limits

- 3,000 emails/month free
- 100 emails/day
- Must verify a domain to send to anyone (or use your own signup email for testing)
- Get API key at: https://resend.com/api-keys

---

*Built for learning. Every line has a comment explaining the why, not just the what.*
