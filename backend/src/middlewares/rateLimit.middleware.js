import rateLimit from "express-rate-limit";
import ENV from "../config/env.js";

const make = ({ windowMs, max, message, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs,
    max,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, errorType: "TOO_MANY_REQUESTS", message },
  });

export const globalLimiter = make({
  windowMs: 15 * 60 * 1000,
  max: ENV.RATE_GLOBAL_PER_15MIN,
  message: "Too many requests. Please slow down and try again shortly.",
});

// Brute-force protection: only failed logins count.
export const loginLimiter = make({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  message: "Too many failed login attempts. Please try again in a few minutes.",
});

export const authLimiter = make({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many authentication requests. Please try again later.",
});

// Public write endpoints (customer enquiry / AI call requests)
export const inquiryLimiter = make({
  windowMs: 60 * 60 * 1000,
  max: ENV.RATE_INQUIRIES_PER_HOUR,
  message: "Too many enquiries from this network. Please try again later.",
});

export const callRequestLimiter = make({
  windowMs: 60 * 60 * 1000,
  max: ENV.RATE_CALLS_PER_HOUR,
  message: "Too many call requests from this network. Please try again later.",
});
