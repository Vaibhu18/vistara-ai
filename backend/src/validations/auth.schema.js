import { z } from "zod";
import { emailField, passwordField } from "./common.js";

export const loginSchema = z.object({
  email: emailField,
  // Do not enforce complexity on login (would leak policy); just bound the size.
  password: z.string({ required_error: "Password is required." }).min(1, "Password is required.").max(200),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60).optional(),
    phone: z.string().trim().max(20).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." });

export const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: "Current password is required." }).min(1).max(200),
  newPassword: passwordField,
});
