import { z } from "zod";
import mongoose from "mongoose";
import { normalizePhone } from "../utils/phone.js";

export const objectId = (label = "ID") =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be a string.` })
    .refine((v) => mongoose.Types.ObjectId.isValid(v) && String(new mongoose.Types.ObjectId(v)) === v, {
      message: `Invalid ${label}.`,
    });

export const phoneField = z
  .string({ required_error: "Phone number is required." })
  .trim()
  .transform((v, ctx) => {
    const normalized = normalizePhone(v);
    if (!normalized) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please enter a valid phone number (e.g. 98234 56789)." });
      return z.NEVER;
    }
    return normalized;
  });

export const emailField = z.string().trim().toLowerCase().email("Please enter a valid email address.").max(120);

export const optionalEmail = z
  .union([emailField, z.literal("")])
  .optional()
  .default("");

// Query-string numbers arrive as strings.
export const pageQuery = {
  page: z.coerce.number().int().min(1).max(100000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
};

/** Strong-enough password policy for staff accounts. */
export const passwordField = z
  .string({ required_error: "Password is required." })
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be at most 72 characters.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Password must contain at least one letter and one number.");
