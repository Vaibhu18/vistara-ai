import mongoose from "mongoose";

export const CONVERSATION_STATUSES = ["INITIATED", "RINGING", "IN_PROGRESS", "COMPLETED", "DECLINED", "MISSED", "FAILED"];
export const CALL_DIRECTIONS = ["INBOUND", "OUTBOUND"]; // INBOUND: customer calls the AI. OUTBOUND: AI calls the customer.
export const END_REASONS = ["USER_ENDED", "DISCONNECTED", "TIME_LIMIT", "DECLINED", "NO_ANSWER", "AI_UNAVAILABLE", "ERROR"];

const messageSchema = new mongoose.Schema(
  {
    speaker: { type: String, enum: ["AI", "USER"], required: true },
    text: { type: String, required: true, trim: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: [true, "Lead ID is required."], index: true },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: [true, "Property ID is required."], index: true },
    direction: { type: String, enum: CALL_DIRECTIONS, default: "INBOUND", index: true },
    language: { type: String, enum: ["mr", "hi", "en"], default: "mr" },
    channel: { type: String, enum: ["BROWSER"], default: "BROWSER" },
    recordingConsent: { type: Boolean, default: false },
    // Snapshot of exactly what the assistant was told about the customer (also an audit trail).
    customerContext: {
      type: new mongoose.Schema(
        {
          name: String, gender: String, language: String, configuration: String, budget: String, purpose: String, message: String,
        },
        { _id: false }
      ),
      default: () => ({}),
    },
    requestedAt: { type: Date, default: Date.now },
    startedAt: { type: Date, default: null }, // when the call was answered / connected
    endedAt: { type: Date, default: null },
    duration: { type: Number, default: 0 }, // seconds of connected time
    status: { type: String, enum: CONVERSATION_STATUSES, default: "INITIATED", index: true },
    endReason: { type: String, enum: [...END_REASONS, null], default: null },
    messages: { type: [messageSchema], default: [] },

    // ----- Structured AI output (generated automatically after the call) -----
    summaryStatus: { type: String, enum: ["PENDING", "DONE", "FAILED", "SKIPPED"], default: "PENDING" },
    summary: { type: String, default: "" },
    interestedConfiguration: { type: String, default: "" },
    budget: { type: String, default: "" },
    purpose: { type: String, default: "" },
    buyingTimeline: { type: String, default: "" },
    siteVisitInterested: { type: Boolean, default: false },
    preferredVisitDate: { type: String, default: "" },
    unansweredQuestions: { type: [String], default: [] },
    leadScore: { type: Number, min: 0, max: 100, default: null },
    scoreReasons: { type: [String], default: [] },
    leadTemperature: { type: String, enum: ["HOT", "WARM", "COLD", null], default: null },
    nextAction: { type: String, default: "" },
  },
  { timestamps: true }
);

conversationSchema.index({ createdAt: -1 });
conversationSchema.index({ leadId: 1, createdAt: -1 });

const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);
export default Conversation;
