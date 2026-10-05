import mongoose from "mongoose";

const propertyConfigurationSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property ID is required."],
      index: true,
    },
    type: {
      type: String,
      required: [true, "Configuration type is required (e.g. 1 BHK, 2 BHK)."],
      trim: true,
    },
    area: {
      type: String,
      required: [true, "Area is required (e.g. 950 sq.ft)."],
      trim: true,
    },
    carpetArea: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      index: true,
    },
    priceDisplay: {
      type: String,
      trim: true,
      default: "",
    },
    totalUnits: {
      type: Number,
      default: 1,
    },
    availableUnits: {
      type: Number,
      default: 1,
    },
    facing: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const PropertyConfiguration =
  mongoose.models.PropertyConfiguration ||
  mongoose.model("PropertyConfiguration", propertyConfigurationSchema);

export default PropertyConfiguration;
