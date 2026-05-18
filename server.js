// server.js
// Entry point of the application
// Sets up Express, mounts middleware and routes, starts the server

import express  from "express";
import cors     from "cors";
import dotenv   from "dotenv";
import emailRoutes from "./routes/emailRoutes.js";

// Load environment variables from .env file into process.env
dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Global Middleware ────────────────────────────────────────────────────────

// Parse incoming JSON request bodies (required for req.body to work)
app.use(express.json());

// Enable CORS — allows other origins (like a frontend or Postman) to call this API
// In production, replace "*" with your actual frontend domain
app.use(cors({
  origin: "*",                         // allow all origins (change in production)
  methods: ["GET", "POST"],            // only these HTTP methods are accepted
  allowedHeaders: ["Content-Type"],    // only JSON content type
}));

// ─── Routes ───────────────────────────────────────────────────────────────────

// Mount email routes — all routes inside emailRoutes are prefixed with /api
app.use("/api", emailRoutes);

// Health check route — useful to confirm the server is running
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Email Sender API is running.",
    endpoint: "POST /api/send-email",
  });
});

// 404 handler — catches any route that doesn't exist
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found.`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Catches any error passed via next(err) from routes or middleware
app.use((err, req, res, next) => {
  console.error("[Server] Unhandled error:", err.message);
  res.status(500).json({
    success: false,
    error: "Internal server error.",
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n  Email Sender API`);
    console.log(`  Running on: http://localhost:${PORT}`);
    console.log(`  Endpoint:   POST http://localhost:${PORT}/api/send-email\n`);
  });
}

export default app;
