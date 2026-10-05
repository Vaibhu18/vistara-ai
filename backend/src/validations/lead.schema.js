import { z } from "zod";
import { objectId, phoneField, optionalEmail, pageQuery } from "./common.js";
import { LEAD_STATUSES, LEAD_TEMPERATURES, GENDERS, PURPOSES, LANGUAGES, AI_CALL_STATUSES } from "../models/lead.model.js";

const text = (max) => z.string().trim().max(max).optional().default("");

/** Shared "who is the customer" block used by the inquiry form and the AI-assistant entry form. */
export const customerFields = {
  propertyId: objectId("property ID"),
  name: z.string({ required_error: "Full name is required." }).trim().min(2, "Please enter your full name.").max(100),
  phone: phoneField,
  email: optionalEmail,
  gender: z.enum(GENDERS).optional().default("Not Specified"),
  language: z.enum(LANGUAGES).optional().default("mr"),
  configuration: text(30),
  budget: text(60),
  purpose: z.enum(PURPOSES).optional().default("Not Disclosed"),
};

export const inquirySchema = z.object({
  ...customerFields,
  preferredContactTime: text(60),
  message: text(1000),
});

export const updateLeadSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    assignedEmployee: objectId("employee ID").nullable().optional(),
    note: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." });

export const leadListQuery = z.object({
  ...pageQuery,
  search: z.string().trim().max(100).optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  temperature: z.enum(LEAD_TEMPERATURES).optional(),
  propertyId: objectId("property ID").optional(),
  employeeId: z.union([objectId("employee ID"), z.literal("unassigned")]).optional(),
  configuration: z.string().trim().max(30).optional(),
  aiCallStatus: z.enum(AI_CALL_STATUSES).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  sort: z.enum(["newest", "oldest", "score"]).optional().default("newest"),
});
