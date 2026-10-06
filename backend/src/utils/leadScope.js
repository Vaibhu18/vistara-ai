import mongoose from "mongoose";
import Property from "../models/property.model.js";

/**
 * Get all property IDs owned by or assigned to a builder user.
 */
export async function getBuilderPropertyIds(userId) {
  if (!userId) return [];
  const uId = new mongoose.Types.ObjectId(String(userId));
  return Property.find({ $or: [{ builder: uId }, { createdBy: uId }] }).distinct("_id");
}

/**
 * Which leads may this user see?
 *  - ADMIN: everything
 *  - BUILDER: leads for properties owned by or associated with this builder
 *  - EMPLOYEE: leads assigned to them, plus the unassigned pool
 * Returned as a Mongo filter fragment that can be safely combined with `$and`.
 */
export async function leadScopeFilter(user) {
  if (!user || user.role === "ADMIN") return {};

  if (user.role === "BUILDER") {
    const propIds = await getBuilderPropertyIds(user._id);
    return { propertyId: { $in: propIds } };
  }

  const id = new mongoose.Types.ObjectId(String(user._id));
  return { $or: [{ assignedEmployee: id }, { assignedEmployee: null }] };
}

/**
 * Determine if a user can access a specific lead record.
 */
export async function canAccessLead(user, lead) {
  if (!user || !lead) return false;
  if (user.role === "ADMIN") return true;

  if (user.role === "BUILDER") {
    const propIds = await getBuilderPropertyIds(user._id);
    const leadPropId = lead.propertyId?._id ?? lead.propertyId;
    return propIds.some((pId) => String(pId) === String(leadPropId));
  }

  const assigned = lead.assignedEmployee?._id ?? lead.assignedEmployee;
  return !assigned || String(assigned) === String(user._id);
}

export function andFilters(...parts) {
  const real = parts.filter((p) => p && Object.keys(p).length > 0);
  if (real.length === 0) return {};
  return real.length === 1 ? real[0] : { $and: real };
}
