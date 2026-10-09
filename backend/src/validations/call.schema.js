import { z } from "zod";
import { objectId } from "./common.js";
import { customerFields } from "./lead.schema.js";

export const createCallSchema = z
  .object({
    mode: z.enum(["INBOUND", "OUTBOUND"]),
    consent: z.literal(true, { errorMap: () => ({ message: "Please accept the call recording notice to continue." }) }),
    leadToken: z.string().max(1500).optional(),
    ...Object.fromEntries(Object.entries(customerFields).map(([k, v]) => [k, v.optional()])),
    propertyId: objectId("property ID"),
    cancelPrevious: z.boolean().optional(),
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.leadToken) {
      if (!v.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Please enter your full name." });
      if (!v.phone) ctx.addIssue({ code: "custom", path: ["phone"], message: "Please enter your phone number." });
    }
  });
