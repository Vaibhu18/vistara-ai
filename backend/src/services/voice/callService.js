import ENV from "../../config/env.js";
import Lead from "../../models/lead.model.js";
import Property from "../../models/property.model.js";
import PropertyConfiguration from "../../models/propertyConfiguration.model.js";
import Conversation from "../../models/conversation.model.js";
import { upsertLeadFromCustomer } from "../lead.service.js";
import { createCallToken, verifyLeadToken } from "../../utils/jwt.js";
import { HttpError } from "../../utils/httpError.js";

const ACTIVE_STATES = ["INITIATED", "RINGING", "IN_PROGRESS"];
const ACTIVE_WINDOW_MS = 15 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const provided = (v) => v !== undefined && v !== null && v !== "" && v !== "Not Specified" && v !== "Not Disclosed";

/**
 * Create a voice-call session and return a short-lived, single-use token that lets the customer's browser
 * open the media WebSocket. Nothing is dialled here - the WebSocket handshake starts the call.
 */
export async function createCallSession(body) {
  if (!ENV.GEMINI_API_KEY) {
    throw new HttpError(503, "AI_NOT_CONFIGURED", "The AI voice assistant is not available right now. Please submit an enquiry and our team will call you.");
  }

  const property = await Property.findOne({ _id: body.propertyId, status: "ACTIVE" }).select("siteName").lean();
  if (!property) throw new HttpError(404, "PROPERTY_NOT_FOUND", "This property is not available for AI calls.");

  let lead;
  let ownershipProven = false;

  if (body.leadToken) {
    let payload;
    try {
      payload = verifyLeadToken(body.leadToken);
    } catch {
      throw new HttpError(401, "INVALID_LEAD_TOKEN", "Your session expired. Please enter your details again.");
    }
    lead = await Lead.findById(payload.lid);
    if (!lead || String(lead.propertyId) !== String(body.propertyId)) {
      throw new HttpError(404, "LEAD_NOT_FOUND", "We could not find your enquiry. Please enter your details again.");
    }
    ownershipProven = true;
    if (provided(body.gender)) lead.gender = body.gender;
    if (provided(body.language)) lead.language = body.language;
    await lead.save();
  } else {
    ({ lead } = await upsertLeadFromCustomer(body, { source: body.mode === "OUTBOUND" ? "AI_CALLBACK" : "AI_ASSISTANT" }));
  }

  // ---- abuse protection ----
  const sameNumberLeadIds = await Lead.find({ phone: lead.phone }).distinct("_id");

  // Invalidate any previous uncompleted or abandoned calls if requested (retry) or older than 25s
  const cleanupCutoff = body.cancelPrevious ? new Date() : new Date(Date.now() - 25_000);
  await Conversation.updateMany(
    { leadId: { $in: sameNumberLeadIds }, status: { $in: ["INITIATED", "RINGING"] }, createdAt: { $lt: cleanupCutoff } },
    { $set: { status: "FAILED", endedAt: new Date(), endReason: "DISCONNECTED", summaryStatus: "SKIPPED" } }
  );

  const [active, completedToday] = await Promise.all([
    Conversation.countDocuments({
      leadId: { $in: sameNumberLeadIds },
      status: { $in: ACTIVE_STATES },
      createdAt: { $gte: new Date(Date.now() - (body.cancelPrevious ? 0 : 25_000)) },
    }),
    Conversation.countDocuments({
      leadId: { $in: sameNumberLeadIds },
      status: "COMPLETED",
      duration: { $gte: 20 }, // Only count real completed conversations, not aborted or test attempts
      createdAt: { $gte: new Date(Date.now() - DAY_MS) },
    }),
  ]);

  if (active > 0) throw new HttpError(409, "CALL_IN_PROGRESS", "A call for this number is already in progress.");
  if (completedToday >= (ENV.CALL_MAX_PER_PHONE_PER_DAY || 500)) {
    throw new HttpError(429, "TOO_MANY_CALLS", "You have reached the daily limit for AI calls. Our team will contact you shortly.");
  }

  // What the assistant is told about the customer. Stored status quo data is only used once the caller
  // proved they own the lead; otherwise only what was typed in THIS request is used (no data leakage).
  const language = provided(body.language) ? body.language : lead.language || "mr";
  const customerContext = {
    name: ownershipProven ? lead.name : body.name,
    gender: provided(body.gender) ? body.gender : ownershipProven ? lead.gender : "Not Specified",
    language,
    configuration: provided(body.configuration) ? body.configuration : ownershipProven ? lead.configuration : "",
    budget: provided(body.budget) ? body.budget : ownershipProven ? lead.budget : "",
    purpose: provided(body.purpose) ? body.purpose : ownershipProven ? lead.purpose : "Not Disclosed",
    message: ownershipProven ? lead.message : "",
  };

  const conversation = await Conversation.create({
    leadId: lead._id,
    propertyId: property._id,
    direction: body.mode,
    language,
    recordingConsent: true,
    customerContext,
    status: "INITIATED",
    requestedAt: new Date(),
  });

  return {
    callId: String(conversation._id),
    callToken: createCallToken({ conversationId: conversation._id, ttlSeconds: 120 }),
    direction: body.mode,
    language,
    wsPath: "/api/v1/ai/live",
    property: { id: String(property._id), siteName: property.siteName },
    customer: { name: customerContext.name },
  };
}

/** Close out calls that never finished (server restart, crashed tab, abandoned token). */
export async function sweepStaleCalls() {
  const now = Date.now();
  const ago = (ms) => new Date(now - ms);
  const results = { initiated: 0, ringing: 0, inProgress: 0 };

  const abandoned = await Conversation.updateMany(
    { status: "INITIATED", createdAt: { $lt: ago(5 * 60 * 1000) } },
    { $set: { status: "FAILED", endedAt: new Date(), endReason: "DISCONNECTED", summaryStatus: "SKIPPED" } }
  );
  results.initiated = abandoned.modifiedCount ?? 0;

  const ringingCutoff = ago(ENV.CALL_RING_DELAY_MS + ENV.CALL_RING_TIMEOUT_MS + 60_000);
  const stuckRinging = await Conversation.find({ status: "RINGING", updatedAt: { $lt: ringingCutoff } }).select("_id leadId").lean();
  for (const c of stuckRinging) {
    await Conversation.updateOne({ _id: c._id }, { $set: { status: "MISSED", endedAt: new Date(), endReason: "NO_ANSWER", summaryStatus: "SKIPPED" } });
    await Lead.updateOne({ _id: c.leadId }, { $set: { aiCallStatus: "MISSED" } });
    results.ringing += 1;
  }

  const staleLive = await Conversation.find({ status: "IN_PROGRESS", updatedAt: { $lt: ago((ENV.CALL_MAX_DURATION_SEC + 120) * 1000) } })
    .select("_id leadId startedAt messages")
    .lean();
  const { analyzeAndStoreConversation } = await import("../../ai/conversationAnalysis.js");
  for (const c of staleLive) {
    const endedAt = new Date();
    const duration = c.startedAt ? Math.min(ENV.CALL_MAX_DURATION_SEC, Math.round((endedAt - c.startedAt) / 1000)) : 0;
    await Conversation.updateOne({ _id: c._id }, { $set: { status: "COMPLETED", endedAt, duration, endReason: "ERROR", summaryStatus: "PENDING" } });
    await Lead.updateOne({ _id: c.leadId }, { $set: { aiCallStatus: "COMPLETED", lastAiCallAt: endedAt } });
    analyzeAndStoreConversation(c._id).catch(() => {});
    results.inProgress += 1;
  }
  return results;
}
