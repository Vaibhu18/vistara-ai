import { Router } from "express";
import { createCall, getAiStatus } from "../controllers/ai.controller.js";
import { validateRequestBody, validateSchema } from "../middlewares/validation.middleware.js";
import { callRequestLimiter } from "../middlewares/rateLimit.middleware.js";
import { createCallSchema } from "../validations/call.schema.js";

const router = Router();

router.get("/status", getAiStatus);
router.post("/calls", callRequestLimiter, validateRequestBody(), validateSchema(createCallSchema), createCall);

export default router;
