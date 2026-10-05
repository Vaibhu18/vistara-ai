import { z } from "zod";
import { objectId, pageQuery } from "./common.js";
import { CONVERSATION_STATUSES, CALL_DIRECTIONS } from "../models/conversation.model.js";
import { LEAD_TEMPERATURES } from "../models/lead.model.js";

export const conversationListQuery = z.object({
  ...pageQuery,
  leadId: objectId("lead ID").optional(),
  propertyId: objectId("property ID").optional(),
  status: z.enum(CONVERSATION_STATUSES).optional(),
  direction: z.enum(CALL_DIRECTIONS).optional(),
  temperature: z.enum(LEAD_TEMPERATURES).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  search: z.string().trim().max(100).optional(),
});
