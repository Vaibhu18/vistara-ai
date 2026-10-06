import mongoose from "mongoose";
import Conversation from "../models/conversation.model.js";
import Lead from "../models/lead.model.js";
import { leadScopeFilter, canAccessLead } from "../utils/leadScope.js";
import { sanitizeConversationForRole } from "../utils/privacySanitizer.js";
import { safeRegex } from "../utils/regex.js";
import { analyzeAndStoreConversation } from "../ai/conversationAnalysis.js";
import { successResponse, errorResponse } from "../utils/response.js";

/** Ids of leads the caller may see. Employees & Builders only ever see conversations of leads they may access. */
async function visibleLeadIds(user) {
  const scope = await leadScopeFilter(user);
  if (Object.keys(scope).length === 0) return null; // admin: no restriction
  return Lead.find(scope).distinct("_id");
}

export async function getAllConversations(req, res) {
  try {
    const q = req.validQuery;
    const filter = {};

    const scopedIds = await visibleLeadIds(req.user);
    let leadIdConstraint = scopedIds ? { $in: scopedIds } : null;

    if (q.search) {
      const matching = await Lead.find({ $or: [{ name: safeRegex(q.search) }, { phone: safeRegex(q.search) }] }).distinct("_id");
      const set = new Set(matching.map(String));
      const allowed = scopedIds ? matching.filter((id) => scopedIds.some((s) => String(s) === String(id))) : matching;
      leadIdConstraint = { $in: allowed.filter((id) => set.has(String(id))) };
    }
    if (q.leadId) {
      const ok = !scopedIds || scopedIds.some((s) => String(s) === q.leadId);
      leadIdConstraint = { $in: ok ? [new mongoose.Types.ObjectId(q.leadId)] : [] };
    }
    if (leadIdConstraint) filter.leadId = leadIdConstraint;

    if (q.propertyId) filter.propertyId = new mongoose.Types.ObjectId(q.propertyId);
    if (q.status) filter.status = q.status;
    if (q.direction) filter.direction = q.direction;
    if (q.temperature) filter.leadTemperature = q.temperature;
    if (q.dateFrom || q.dateTo) {
      filter.createdAt = {};
      if (q.dateFrom) filter.createdAt.$gte = q.dateFrom;
      if (q.dateTo) filter.createdAt.$lte = new Date(q.dateTo.getTime() + 24 * 60 * 60 * 1000 - 1);
    }

    const [totalCount, conversations] = await Promise.all([
      Conversation.countDocuments(filter),
      Conversation.find(filter)
        .select("-messages") // list view does not need full transcripts
        .populate("leadId", "name phone email gender language configuration status leadScore leadTemperature")
        .populate("propertyId", "siteName city address")
        .sort({ createdAt: -1 })
        .skip((q.page - 1) * q.limit)
        .limit(q.limit)
        .lean(),
    ]);

    const sanitizedConversations = conversations.map((c) => sanitizeConversationForRole(c, req.user.role));

    return successResponse(res, 200, "Conversations retrieved.", {
      conversations: sanitizedConversations,
      totalCount,
      page: q.page,
      totalPages: Math.max(1, Math.ceil(totalCount / q.limit)),
    });
  } catch (error) {
    console.error("Get Conversations Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve conversations.");
  }
}

export async function getConversationById(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id).populate("leadId").populate("propertyId", "siteName city address").lean();
    const canAccess = await canAccessLead(req.user, conversation?.leadId);
    if (!conversation || !canAccess) {
      return errorResponse(res, 404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
    }
    const sanitized = sanitizeConversationForRole(conversation, req.user.role);
    return successResponse(res, 200, "Conversation details retrieved.", { conversation: sanitized });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve conversation.");
  }
}

/** Re-run the AI summary + lead scoring (e.g. if the automatic run failed). */
export async function regenerateSummary(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id).lean();
    const lead = conversation && (await Lead.findById(conversation.leadId).lean());
    if (!conversation || !canAccessLead(req.user, lead)) {
      return errorResponse(res, 404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
    }
    if (!["COMPLETED"].includes(conversation.status)) {
      return errorResponse(res, 409, "CONVERSATION_NOT_COMPLETED", "Only completed conversations can be summarized.");
    }
    const result = await analyzeAndStoreConversation(conversation._id);
    const updated = await Conversation.findById(conversation._id).populate("leadId").populate("propertyId", "siteName city address").lean();
    return successResponse(res, 200, result.ok ? "Summary regenerated." : "Summary could not be generated.", { conversation: updated, ok: result.ok });
  } catch (error) {
    console.error("Regenerate summary error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to regenerate summary.");
  }
}
