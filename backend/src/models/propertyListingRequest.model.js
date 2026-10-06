import mongoose from "mongoose";

export const PROJECT_TYPES = [
  "Residential Towers",
  "Plotted Development",
  "Luxury Villas",
  "Commercial",
  "Mixed-Use",
];

export const REQUEST_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

const propertyListingRequestSchema = new mongoose.Schema(
  {
    developerName: {
      type: String,
      required: [true, "Developer / Company name is required."],
      trim: true,
      maxlength: [100, "Developer name cannot exceed 100 characters."],
    },
    contactPerson: {
      type: String,
      required: [true, "Authorized representative name is required."],
      trim: true,
      maxlength: [80, "Contact person name cannot exceed 80 characters."],
    },
    email: {
      type: String,
      required: [true, "Official email address is required."],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."],
      index: true,
    },
    phone: {
      type: String,
      required: [true, "Contact phone number is required."],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "Primary project city is required."],
      trim: true,
      index: true,
    },
    projectType: {
      type: String,
      enum: {
        values: PROJECT_TYPES,
        message: "'{VALUE}' is not a valid project category.",
      },
      default: "Residential Towers",
    },
    reraNumber: {
      type: String,
      trim: true,
      default: "",
    },
    projectName: {
      type: String,
      trim: true,
      default: "",
    },
    estimatedStartingPrice: {
      type: Number,
      default: 0,
    },
    unitsOverview: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, "Message cannot exceed 1000 characters."],
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: "'{VALUE}' is not a valid request status.",
      },
      default: "PENDING",
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    createdUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdProperty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

propertyListingRequestSchema.index({ createdAt: -1 });
propertyListingRequestSchema.index({ status: 1, createdAt: -1 });

const PropertyListingRequest =
  mongoose.models.PropertyListingRequest ||
  mongoose.model("PropertyListingRequest", propertyListingRequestSchema);

export default PropertyListingRequest;
