import mongoose from "mongoose";
import { hashPassword, validatePassword } from "../utils/bcrypt.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long."],
      maxlength: [60, "Name cannot exceed 60 characters."],
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."],
      index: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ["ADMIN", "EMPLOYEE", "BUILDER"],
        message: "'{VALUE}' is not a valid role.",
      },
      default: "EMPLOYEE",
      index: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: "",
    },
    reraNumber: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    // SHA-256 hash of the current refresh token (never the token itself).
    refreshToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }
  this.password = await hashPassword(this.password);
});

userSchema.methods.comparePassword = async function (password) {
  return validatePassword(password, this.password);
};

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
