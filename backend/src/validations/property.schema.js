import { z } from "zod";
import { pageQuery } from "./common.js";

const url = z.string().trim().url("Must be a valid URL.").max(500).refine((u) => /^https?:\/\//i.test(u), "Only http(s) URLs are allowed.");

const basePropertyShape = {
  siteName: z.string({ required_error: "Site name is required." }).trim().min(2, "Site name is too short.").max(120),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(4000).optional().default(""),
  address: z.string({ required_error: "Address is required." }).trim().min(2).max(250),
  city: z.string({ required_error: "City is required." }).trim().min(2).max(80),
  district: z.string().trim().max(80).optional().default(""),
  state: z.string().trim().max(80).optional().default("Maharashtra"),
  pincode: z.string().trim().regex(/^(\d{6})?$/, "Pincode must be 6 digits.").optional().default(""),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  totalUnits: z.number().int().min(0).max(100000).optional().default(0),
  availableUnits: z.number().int().min(0).max(100000).optional().default(0),
  possessionDate: z.string().trim().max(60).optional().default(""),
  amenities: z.array(z.string().trim().min(1).max(80)).max(40).optional().default([]),
  images: z.array(url).max(12).optional().default([]),
  brochure: z.union([url, z.literal("")]).optional().default(""),
  reraNumber: z.string().trim().max(60).optional().default(""),
  bankPartners: z.array(z.string().trim().max(80)).optional().default([]),
  financeDetails: z
    .object({
      loanAvailablePercent: z.number().min(0).max(100).optional().default(80),
      downPaymentPercent: z.number().min(0).max(100).optional().default(20),
      emiStartingFrom: z.string().trim().max(60).optional().default(""),
      pmayEligible: z.boolean().optional().default(false),
      specialOffers: z.string().trim().max(500).optional().default(""),
    })
    .optional()
    .default({}),
  status: z.enum(["ACTIVE", "INACTIVE", "SOLD_OUT"]).optional().default("ACTIVE"),
};

const unitsCheck = (v) => v.availableUnits === undefined || v.totalUnits === undefined || v.availableUnits <= v.totalUnits;
const unitsMsg = { message: "Available units cannot exceed total units.", path: ["availableUnits"] };

export const propertySchema = z.object(basePropertyShape).refine(unitsCheck, unitsMsg);

// Partial update: no defaults (so omitted fields are not overwritten).
export const propertyUpdateSchema = z
  .object(
    Object.fromEntries(Object.entries(basePropertyShape).map(([k, v]) => [k, (v._def.innerType ?? v).optional()]))
  )
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." })
  .refine(unitsCheck, unitsMsg);

const configShape = {
  type: z.string({ required_error: "Type is required (e.g. 1 BHK, 2 BHK)." }).trim().min(1).max(30),
  area: z.string({ required_error: "Area is required (e.g. 950 sq.ft)." }).trim().min(1).max(40),
  carpetArea: z.string().trim().max(40).optional().default(""),
  price: z.number({ required_error: "Price is required." }).min(1, "Price must be greater than zero.").max(10_000_000_000),
  priceDisplay: z.string().trim().max(40).optional().default(""),
  totalUnits: z.number().int().min(0).max(100000).optional().default(1),
  availableUnits: z.number().int().min(0).max(100000).optional().default(1),
  facing: z.string().trim().max(40).optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
};

export const propertyConfigurationSchema = z.object(configShape).refine(unitsCheck, unitsMsg);
export const propertyConfigurationUpdateSchema = z
  .object(Object.fromEntries(Object.entries(configShape).map(([k, v]) => [k, (v._def.innerType ?? v).optional()])))
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update." })
  .refine(unitsCheck, unitsMsg);

export const propertyListQuery = z.object({
  ...pageQuery,
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
  search: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SOLD_OUT"]).optional(),
  configuration: z.string().trim().max(30).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional().default("newest"),
  scope: z.enum(["all", "mine"]).optional(),
});
