import mongoose from "mongoose";
import Lead from "../models/lead.model.js";
import Property from "../models/property.model.js";
import Conversation from "../models/conversation.model.js";
import User from "../models/user.model.js";
import { upsertLeadFromCustomer } from "../services/lead.service.js";
import { createLeadToken } from "../utils/jwt.js";
import { leadScopeFilter, canAccessLead, andFilters } from "../utils/leadScope.js";
import { sanitizeLeadForRole, sanitizeConversationForRole } from "../utils/privacySanitizer.js";
import { safeRegex } from "../utils/regex.js";
import { successResponse, errorResponse } from "../utils/response.js";

const LEAD_POPULATE = [
  { path: "propertyId", select: "siteName address city startingPrice status" },
  { path: "assignedEmployee", select: "name email phone" },
];

/** Public: customer enquiry. */
export async function createInquiry(req, res) {
  try {
    const property = await Property.findOne({ _id: req.body.propertyId, status: { $ne: "INACTIVE" } }).select("siteName").lean();
    if (!property) return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");

    const { lead, duplicate } = await upsertLeadFromCustomer(req.body, { source: "WEBSITE_INQUIRY" });

    return successResponse(res, duplicate ? 200 : 201, "Inquiry submitted successfully.", {
      duplicate,
      leadToken: createLeadToken(lead._id), // lets this browser request an AI call for this lead without re-typing details
      // Only echo back what the customer needs. No score / assignment / internal data to the public.
      lead: {
        id: lead._id,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        gender: lead.gender,
        language: lead.language,
        configuration: lead.configuration,
        propertyId: lead.propertyId,
        propertyName: property.siteName,
      },
    });
  } catch (error) {
    console.error("Create Inquiry Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to submit inquiry.");
  }
}

export async function getAllLeads(req, res) {
  try {
    const q = req.validQuery;
    const scope = await leadScopeFilter(req.user);
    const parts = [scope];
    const simple = {};

    if (q.status) simple.status = q.status;
    if (q.temperature) simple.leadTemperature = q.temperature;
    if (q.propertyId) simple.propertyId = new mongoose.Types.ObjectId(q.propertyId);
    if (q.aiCallStatus) simple.aiCallStatus = q.aiCallStatus;
    if (q.configuration) simple.configuration = safeRegex(q.configuration);
    if (q.dateFrom || q.dateTo) {
      simple.createdAt = {};
      if (q.dateFrom) simple.createdAt.$gte = q.dateFrom;
      if (q.dateTo) simple.createdAt.$lte = new Date(q.dateTo.getTime() + 24 * 60 * 60 * 1000 - 1);
    }
    if (q.employeeId && req.user.role === "ADMIN") {
      simple.assignedEmployee = q.employeeId === "unassigned" ? null : new mongoose.Types.ObjectId(q.employeeId);
    }
    parts.push(simple);

    if (q.search) {
      const rx = safeRegex(q.search);
      parts.push({ $or: [{ name: rx }, { phone: rx }, { email: rx }] });
    }

    const filter = andFilters(...parts); // role scope is AND-ed, so search/filters can never widen visibility
    const sort = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, score: { leadScore: -1, createdAt: -1 } }[q.sort];

    const [totalCount, leads] = await Promise.all([
      Lead.countDocuments(filter),
      Lead.find(filter).populate(LEAD_POPULATE).sort(sort).skip((q.page - 1) * q.limit).limit(q.limit).lean(),
    ]);

    const sanitizedLeads = leads.map((l) => sanitizeLeadForRole(l, req.user.role));

    return successResponse(res, 200, "Leads retrieved successfully.", {
      leads: sanitizedLeads,
      totalCount,
      page: q.page,
      totalPages: Math.max(1, Math.ceil(totalCount / q.limit)),
    });
  } catch (error) {
    console.error("Get Leads Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve leads.");
  }
}

export async function getLeadById(req, res) {
  try {
    const lead = await Lead.findById(req.params.id).populate("propertyId").populate("assignedEmployee", "name email phone").populate("notes.addedBy", "name").lean();
    const canAccess = await canAccessLead(req.user, lead);
    if (!lead || !canAccess) return errorResponse(res, 404, "LEAD_NOT_FOUND", "Lead not found.");

    const conversations = await Conversation.find({ leadId: lead._id }).sort({ createdAt: -1 }).lean();
    const sanitizedConversations = conversations.map((c) => sanitizeConversationForRole(c, req.user.role));
    const sanitizedLead = sanitizeLeadForRole({ ...lead, conversations: sanitizedConversations }, req.user.role);

    return successResponse(res, 200, "Lead details retrieved.", { lead: sanitizedLead });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve lead.");
  }
}

export async function updateLead(req, res) {
  try {
    const { status, assignedEmployee, note } = req.body;
    const lead = await Lead.findById(req.params.id);
    // Same 404 for "doesn't exist" and "not yours" so ids can't be probed.
    if (!lead || !canAccessLead(req.user, lead)) return errorResponse(res, 404, "LEAD_NOT_FOUND", "Lead not found.");

    if (assignedEmployee !== undefined) {
      const isAdmin = req.user.role === "ADMIN";
      if (!isAdmin) {
        // Employees may only claim an unassigned lead for themselves, or hand back one they own.
        const claimingForSelf = assignedEmployee && String(assignedEmployee) === String(req.user._id) && !lead.assignedEmployee;
        const releasing = assignedEmployee === null && String(lead.assignedEmployee) === String(req.user._id);
        if (!claimingForSelf && !releasing) {
          return errorResponse(res, 403, "FORBIDDEN", "Only an admin can assign leads to other employees.");
        }
      }
      if (assignedEmployee) {
        const target = await User.findOne({ _id: assignedEmployee, isActive: true, role: { $in: ["EMPLOYEE", "ADMIN"] } }).select("_id").lean();
        if (!target) return errorResponse(res, 400, "INVALID_ASSIGNEE", "Assignee must be an active staff member.");
      }
      lead.assignedEmployee = assignedEmployee;
    }

    if (status) lead.status = status;
    if (note) lead.notes.push({ note, addedBy: req.user._id, addedAt: new Date() });
    await lead.save();

    const populated = await Lead.findById(lead._id).populate(LEAD_POPULATE).populate("notes.addedBy", "name").lean();
    return successResponse(res, 200, "Lead updated successfully.", { lead: populated });
  } catch (error) {
    console.error("Update lead error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update lead.");
  }
}

export async function deleteLead(req, res) {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return errorResponse(res, 404, "LEAD_NOT_FOUND", "Lead not found.");
    await Conversation.deleteMany({ leadId: lead._id }); // no orphaned transcripts of a deleted customer
    return successResponse(res, 200, "Lead and related conversations deleted successfully.");
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete lead.");
  }
}
