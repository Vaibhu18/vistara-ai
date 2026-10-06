import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import ENV from "./config/env.js";
import { errorResponse, successResponse } from "./utils/response.js";
import { globalLimiter } from "./middlewares/rateLimit.middleware.js";

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import propertyRoutes from "./routes/property.route.js";
import leadRoutes from "./routes/lead.route.js";
import conversationRoutes from "./routes/conversation.route.js";
import aiRoutes from "./routes/ai.route.js";
import dashboardRoutes from "./routes/dashboard.route.js";
import propertyRequestRoutes from "./routes/propertyListingRequest.route.js";

const app = express();

// Behind a proxy / load balancer, trust it so rate limiting sees the real client IP.
const trustProxy = ENV.TRUST_PROXY;
app.set("trust proxy", /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy === "true" ? true : trustProxy === "0" ? false : trustProxy);
app.disable("x-powered-by");

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Strict allow-list CORS (credentials are enabled, so a wildcard would be unsafe).
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      try {
        const parsed = new URL(origin);
        const isAllowed =
          ENV.CLIENT_URLS.some((allowed) => allowed.replace(/\/$/, "") === normalized) ||
          parsed.hostname.endsWith(".vercel.app") ||
          parsed.hostname === "localhost" ||
          parsed.hostname === "127.0.0.1";
        if (isAllowed) return callback(null, true);
      } catch {
        // Ignore parsing errors for non-standard origins
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

if (ENV.NODE_ENV === "development") app.use(morgan("dev"));

app.use(express.json({ limit: "50kb" }));
app.use(cookieParser());
app.use(globalLimiter);

app.get("/", (_req, res) => successResponse(res, 200, `${ENV.WEB_NAME} API is running`));
app.get("/health", (_req, res) => successResponse(res, 200, "ok", { uptime: process.uptime() }));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/properties", propertyRoutes);
app.use("/api/v1/leads", leadRoutes);
app.use("/api/v1/conversations", conversationRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/property-requests", propertyRequestRoutes);

app.use((req, res) => errorResponse(res, 404, "ROUTE_NOT_FOUND", `Route ${req.method} ${req.originalUrl} not found`));

// Centralised error handler - never leaks stack traces or internals.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") return errorResponse(res, 413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  if (err instanceof SyntaxError && "body" in err) return errorResponse(res, 400, "INVALID_REQUEST_BODY", "Malformed JSON body.");
  console.error("Unhandled Application Error:", err?.message);
  return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Something went wrong.");
});

export default app;
