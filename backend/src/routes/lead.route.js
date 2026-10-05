import { Router } from "express";
import { createInquiry, getAllLeads, getLeadById, updateLead, deleteLead } from "../controllers/lead.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validateRequestBody, validateSchema, validateQuery, validateIdParams } from "../middlewares/validation.middleware.js";
import { inquiryLimiter } from "../middlewares/rateLimit.middleware.js";
import { inquirySchema, updateLeadSchema, leadListQuery } from "../validations/lead.schema.js";

const router = Router();
const staff = [authenticate, authorize("ADMIN", "EMPLOYEE")];

// Public: customer enquiry submission
router.post("/", inquiryLimiter, validateRequestBody(), validateSchema(inquirySchema), createInquiry);

// Staff: lead CRM
router.get("/", ...staff, validateQuery(leadListQuery), getAllLeads);
router.get("/:id", ...staff, validateIdParams("id"), getLeadById);
router.put("/:id", ...staff, validateIdParams("id"), validateRequestBody(), validateSchema(updateLeadSchema), updateLead);
router.delete("/:id", authenticate, authorize("ADMIN"), validateIdParams("id"), deleteLead);

export default router;
