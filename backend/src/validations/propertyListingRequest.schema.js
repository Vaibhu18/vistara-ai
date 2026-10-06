import { z } from "zod";
import { phoneField, emailField, pageQuery } from "./common.js";
import { PROJECT_TYPES, REQUEST_STATUSES } from "../models/propertyListingRequest.model.js";

export const createPropertyRequestSchema = z.object({
  developerName: z
    .string({ required_error: "Developer or company name is required." })
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(100, "Company name cannot exceed 100 characters."),
  contactPerson: z
    .string({ required_error: "Authorized representative name is required." })
    .trim()
    .min(2, "Contact person name must be at least 2 characters.")
    .max(80, "Contact person name cannot exceed 80 characters."),
  email: emailField,
  phone: phoneField,
  city: z
    .string({ required_error: "Project city is required." })
    .trim()
    .min(2, "City must be at least 2 characters.")
    .max(60, "City cannot exceed 60 characters."),
  projectType: z.enum(PROJECT_TYPES).default("Residential Towers"),
  reraNumber: z.string().trim().max(60).optional().default(""),
  projectName: z.string().trim().max(100).optional().default(""),
  estimatedStartingPrice: z.coerce.number().min(0).optional().default(0),
  unitsOverview: z.string().trim().max(500).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
});

export const approvePropertyRequestSchema = z.object({
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(72)
    .optional(),
  adminNotes: z.string().trim().max(500).optional().default(""),
});

export const rejectPropertyRequestSchema = z.object({
  reason: z
    .string({ required_error: "Rejection reason is required." })
    .trim()
    .min(3, "Please provide a reason with at least 3 characters.")
    .max(500, "Reason cannot exceed 500 characters."),
});

export const propertyRequestListQuery = z.object({
  ...pageQuery,
  search: z.string().trim().optional(),
  status: z.enum(REQUEST_STATUSES).optional(),
  city: z.string().trim().optional(),
});
