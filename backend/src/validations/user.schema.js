import { z } from "zod";
import { emailField, passwordField, pageQuery } from "./common.js";

export const createEmployeeSchema = z.object({
  name: z.string({ required_error: "Name is required." }).trim().min(2, "Name must be at least 2 characters.").max(60),
  email: emailField,
  password: passwordField,
  phone: z.string().trim().max(20).optional().default(""),
});

export const updateEmployeeSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    phone: z.string().trim().max(20).optional(),
    // Admin may reset an employee's password.
    password: passwordField.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." });

export const employeeListQuery = z.object({
  ...pageQuery,
  search: z.string().trim().max(100).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});
