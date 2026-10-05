import { Router } from "express";
import { getAllConversations, getConversationById, regenerateSummary } from "../controllers/conversation.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validateQuery, validateIdParams } from "../middlewares/validation.middleware.js";
import { conversationListQuery } from "../validations/conversation.schema.js";

const router = Router();

// Transcripts and AI summaries are sensitive: staff only. (Calls are created via /api/v1/ai/calls.)
router.use(authenticate, authorize("ADMIN", "EMPLOYEE"));
router.get("/", validateQuery(conversationListQuery), getAllConversations);
router.get("/:id", validateIdParams("id"), getConversationById);
router.post("/:id/summarize", validateIdParams("id"), regenerateSummary);

export default router;
