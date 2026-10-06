import { Router } from "express";
import { getAllConversations, getConversationById, regenerateSummary } from "../controllers/conversation.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validateQuery, validateIdParams } from "../middlewares/validation.middleware.js";
import { conversationListQuery } from "../validations/conversation.schema.js";

const router = Router();

// Transcripts and AI summaries are sensitive: staff only. (Calls are created via /api/v1/ai/calls.)
const viewAuthorized = [authenticate, authorize("ADMIN", "EMPLOYEE", "BUILDER")];
const staffOnly = [authenticate, authorize("ADMIN", "EMPLOYEE")];

router.get("/", ...viewAuthorized, validateQuery(conversationListQuery), getAllConversations);
router.get("/:id", ...viewAuthorized, validateIdParams("id"), getConversationById);
router.post("/:id/summarize", ...staffOnly, validateIdParams("id"), regenerateSummary);

export default router;
