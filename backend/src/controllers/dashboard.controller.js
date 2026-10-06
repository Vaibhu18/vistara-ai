import Property from "../models/property.model.js";
import Lead from "../models/lead.model.js";
import Conversation from "../models/conversation.model.js";
import { leadScopeFilter } from "../utils/leadScope.js";
import { sanitizeLeadForRole, sanitizeConversationForRole } from "../utils/privacySanitizer.js";
import { successResponse, errorResponse } from "../utils/response.js";

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id ?? "unscored", r.count]));

export async function getDashboardStats(req, res) {
  try {
    const role = req.user?.role;
    const isEmployee = role === "EMPLOYEE";
    const isBuilder = role === "BUILDER";
    const scope = await leadScopeFilter(req.user);
    const leadFilter = scope;
    const myOnly = isEmployee ? { assignedEmployee: req.user._id } : {};

    const builderPropFilter = isBuilder ? { $or: [{ builder: req.user._id }, { createdBy: req.user._id }] } : {};

    const leadIds = isEmployee || isBuilder ? await Lead.find(scope).distinct("_id") : null;
    const convFilter = leadIds ? { leadId: { $in: leadIds } } : {};

    const [
      totalProperties, activeProperties, totalLeads, newLeads, hotLeads, followUps, siteVisits, assignedToMe,
      aiConversations, completedConversations, inbound, outbound, declined, missed,
      statusAgg, tempAgg, recentLeads, recentConversations,
    ] = await Promise.all([
      Property.countDocuments(builderPropFilter),
      Property.countDocuments({ ...builderPropFilter, status: "ACTIVE" }),
      Lead.countDocuments(leadFilter),
      Lead.countDocuments({ ...leadFilter, status: "NEW" }),
      Lead.countDocuments({ ...leadFilter, leadTemperature: "HOT" }),
      Lead.countDocuments({ ...leadFilter, status: "FOLLOW_UP" }),
      Lead.countDocuments({ ...leadFilter, status: "SITE_VISIT" }),
      isEmployee ? Lead.countDocuments(myOnly) : Promise.resolve(null),
      Conversation.countDocuments({ ...convFilter, status: { $in: ["IN_PROGRESS", "COMPLETED"] } }),
      Conversation.countDocuments({ ...convFilter, status: "COMPLETED" }),
      Conversation.countDocuments({ ...convFilter, direction: "INBOUND", status: "COMPLETED" }),
      Conversation.countDocuments({ ...convFilter, direction: "OUTBOUND", status: "COMPLETED" }),
      Conversation.countDocuments({ ...convFilter, status: "DECLINED" }),
      Conversation.countDocuments({ ...convFilter, status: "MISSED" }),
      Lead.aggregate([{ $match: leadFilter }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $match: leadFilter }, { $group: { _id: "$leadTemperature", count: { $sum: 1 } } }]),
      Lead.find(leadFilter).populate("propertyId", "siteName city").sort({ createdAt: -1 }).limit(6).lean(),
      Conversation.find({ ...convFilter, status: { $in: ["IN_PROGRESS", "COMPLETED", "DECLINED", "MISSED"] } })
        .select("-messages")
        .populate("leadId", "name phone leadScore leadTemperature")
        .populate("propertyId", "siteName")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const sanitizedLeads = recentLeads.map((l) => sanitizeLeadForRole(l, role));
    const sanitizedConversations = recentConversations.map((c) => sanitizeConversationForRole(c, role));

    return successResponse(res, 200, "Dashboard stats fetched.", {
      scope: role,
      stats: {
        totalProperties, activeProperties, totalLeads, newLeads, hotLeads, followUps, siteVisits, assignedToMe,
        aiConversations, completedConversations,
      },
      callOutcomes: { inbound, outbound, declined, missed },
      leadsByStatus: toMap(statusAgg),
      leadsByTemperature: toMap(tempAgg),
      recentLeads: sanitizedLeads,
      recentConversations: sanitizedConversations,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve dashboard stats.");
  }
}
