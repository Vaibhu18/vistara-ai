import { Router } from "express";
import { createCall, getAiStatus } from "../controllers/ai.controller.js";
import { validateRequestBody, validateSchema } from "../middlewares/validation.middleware.js";
import { callRequestLimiter } from "../middlewares/rateLimit.middleware.js";
import { createCallSchema } from "../validations/call.schema.js";

const router = Router();

// The old unauthenticated /chat, /summarize and /tts endpoints were removed: they were open proxies and fed the
// canned "rule engine". Calls now run over the authenticated-by-token WebSocket at /api/v1/ai/live.
router.get("/status", getAiStatus);
router.post("/calls", callRequestLimiter, validateRequestBody(), validateSchema(createCallSchema), createCall);

export default router;
