import Property from "../models/property.model.js";
import Lead from "../models/lead.model.js";
import Conversation from "../models/conversation.model.js";
import { leadScopeFilter } from "../utils/leadScope.js";
import { successResponse, errorResponse } from "../utils/response.js";

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id ?? "unscored", r.count]));

export async function getDashboardStats(req, res) {
  try {
    const isEmployee = req.user?.role === "EMPLOYEE";
    const scope = leadScopeFilter(req.user);
    const leadFilter = scope; // employees: assigned to them + unassigned pool (same rule as the leads list)
    const myOnly = isEmployee ? { assignedEmployee: req.user._id } : {};

    const leadIds = isEmployee ? await Lead.find(scope).distinct("_id") : null;
    const convFilter = isEmployee ? { leadId: { $in: leadIds } } : {};

    const [
      totalProperties, activeProperties, totalLeads, newLeads, hotLeads, followUps, siteVisits, assignedToMe,
      aiConversations, completedConversations, inbound, outbound, declined, missed,
      statusAgg, tempAgg, recentLeads, recentConversations,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: "ACTIVE" }),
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

    return successResponse(res, 200, "Dashboard stats fetched.", {
      scope: isEmployee ? "EMPLOYEE" : "ADMIN",
      stats: {
        totalProperties, activeProperties, totalLeads, newLeads, hotLeads, followUps, siteVisits, assignedToMe,
        aiConversations, completedConversations,
      },
      callOutcomes: { inbound, outbound, declined, missed },
      leadsByStatus: toMap(statusAgg),
      leadsByTemperature: toMap(tempAgg),
      recentLeads,
      recentConversations,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve dashboard stats.");
  }
}
