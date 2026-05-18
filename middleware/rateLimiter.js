// middleware/rateLimiter.js
// Protects the API from abuse by limiting how many requests
// a single IP can make within a given time window

import rateLimit from "express-rate-limit";

// Allow max 10 email requests per 15 minutes per IP
const emailRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes in milliseconds
  max: 10,                   // max 10 requests per window
  message: {
    success: false,
    error: "Too many requests from this IP. Please try again after 15 minutes.",
  },
  standardHeaders: true,  // sends RateLimit-* headers in response
  legacyHeaders: false,   // disables the old X-RateLimit-* headers
});

export default emailRateLimiter;
