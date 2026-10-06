import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      required: [true, "Site name is required."],
      trim: true,
      index: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      required: [true, "Address is required."],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required."],
      trim: true,
      index: true,
    },
    district: {
      type: String,
      trim: true,
      default: "",
    },
    state: {
      type: String,
      trim: true,
      default: "Maharashtra",
    },
    pincode: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    totalUnits: {
      type: Number,
      default: 0,
    },
    availableUnits: {
      type: Number,
      default: 0,
    },
    // No fabricated default - the AI treats an empty value as "not provided".
    possessionDate: {
      type: String,
      trim: true,
      default: "",
    },
    startingPrice: {
      type: Number,
      default: 0,
      index: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    brochure: {
      type: String,
      trim: true,
      default: "",
    },
    reraNumber: {
      type: String,
      trim: true,
      default: "",
    },
    bankPartners: {
      type: [String],
      default: [],
    },
    financeDetails: {
      loanAvailablePercent: {
        type: Number,
        default: 80,
      },
      downPaymentPercent: {
        type: Number,
        default: 20,
      },
      emiStartingFrom: {
        type: String,
        trim: true,
        default: "",
      },
      pmayEligible: {
        type: Boolean,
        default: false,
      },
      specialOffers: {
        type: String,
        trim: true,
        default: "",
      },
    },
    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "INACTIVE", "SOLD_OUT"],
        message: "'{VALUE}' is not a valid property status.",
      },
      default: "ACTIVE",
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    builder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ createdAt: -1 });
propertySchema.index({ status: 1, createdAt: -1 });

const Property = mongoose.models.Property || mongoose.model("Property", propertySchema);

export default Property;
