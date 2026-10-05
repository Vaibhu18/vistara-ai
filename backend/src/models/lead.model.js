import mongoose from "mongoose";

export const LEAD_STATUSES = ["NEW", "CONTACTED", "FOLLOW_UP", "SITE_VISIT", "CONVERTED", "LOST"];
export const LEAD_TEMPERATURES = ["HOT", "WARM", "COLD"];
export const AI_CALL_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "FAILED", "DECLINED", "MISSED"];
export const GENDERS = ["Male", "Female", "Other", "Not Specified"];
export const PURPOSES = ["Self Use", "Investment", "Not Disclosed"];
export const LANGUAGES = ["mr", "hi", "en"];
export const LEAD_SOURCES = ["WEBSITE_INQUIRY", "AI_ASSISTANT", "AI_CALLBACK"];

const leadSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property reference is required."],
      index: true,
    },
    name: { type: String, required: [true, "Customer name is required."], trim: true, maxlength: 100, index: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, required: [true, "Phone number is required."], trim: true, index: true },
    gender: { type: String, enum: GENDERS, default: "Not Specified" },
    language: { type: String, enum: LANGUAGES, default: "mr" },
    // Intentionally no fabricated default: empty means "customer has not told us yet".
    configuration: { type: String, trim: true, default: "" },
    budget: { type: String, trim: true, default: "" },
    purpose: { type: String, enum: PURPOSES, default: "Not Disclosed" },
    preferredContactTime: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, default: "" },
    source: { type: String, enum: LEAD_SOURCES, default: "WEBSITE_INQUIRY" },
    status: { type: String, enum: { values: LEAD_STATUSES, message: "'{VALUE}' is not a valid lead status." }, default: "NEW", index: true },
    // null until the AI has actually scored the lead (no fake/placeholder analytics).
    leadScore: { type: Number, min: 0, max: 100, default: null, index: true },
    scoreReasons: { type: [String], default: [] },
    leadTemperature: { type: String, enum: [...LEAD_TEMPERATURES, null], default: null, index: true },
    aiCallStatus: { type: String, enum: AI_CALL_STATUSES, default: "NOT_STARTED", index: true },
    lastAiCallAt: { type: Date, default: null },
    assignedEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    notes: {
      type: [
        {
          note: { type: String, maxlength: 2000 },
          addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          addedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ propertyId: 1, phone: 1, createdAt: -1 });
leadSchema.index({ assignedEmployee: 1, status: 1 });

const Lead = mongoose.models.Lead || mongoose.model("Lead", leadSchema);
export default Lead;
