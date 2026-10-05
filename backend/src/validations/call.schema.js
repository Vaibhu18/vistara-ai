import { z } from "zod";
import { objectId } from "./common.js";
import { customerFields } from "./lead.schema.js";

/**
 * Create a voice-call session.
 *  - mode INBOUND  : customer talks to the AI (the call connects as soon as the socket opens)
 *  - mode OUTBOUND : the AI rings the customer, who chooses to accept or decline
 * Either a leadToken (e.g. right after an enquiry) or full customer details are required.
 */
export const createCallSchema = z
  .object({
    mode: z.enum(["INBOUND", "OUTBOUND"]),
    consent: z.literal(true, { errorMap: () => ({ message: "Please accept the call recording notice to continue." }) }),
    // Proof of ownership of a lead created earlier by this browser (returned by POST /leads).
    leadToken: z.string().max(1500).optional(),
    ...Object.fromEntries(Object.entries(customerFields).map(([k, v]) => [k, v.optional()])),
    propertyId: objectId("property ID"),
    cancelPrevious: z.boolean().optional(),
    // honeypot - real users never fill this in
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.leadToken) {
      if (!v.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Please enter your full name." });
      if (!v.phone) ctx.addIssue({ code: "custom", path: ["phone"], message: "Please enter your phone number." });
    }
  });
