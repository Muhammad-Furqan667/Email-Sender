// routes/emailRoutes.js
// Defines all routes related to email functionality
// Each route is wired to its middleware chain + controller

import { Router } from "express";
import emailRateLimiter    from "../middleware/rateLimiter.js";
import validateEmailRequest from "../middleware/validateEmail.js";
import sendEmailController  from "../controllers/emailController.js";

const router = Router();

// POST /send-email
// Middleware chain: rateLimiter → validateEmail → controller
// If any middleware calls next() with an error or returns early, the chain stops
router.post(
  "/send-email",
  emailRateLimiter,        // 1st: check rate limit
  validateEmailRequest,    // 2nd: validate body fields
  sendEmailController      // 3rd: send the email
);

export default router;
