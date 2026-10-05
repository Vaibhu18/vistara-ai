import mongoose from "mongoose";

/**
 * Which leads may this staff member see?
 *  - ADMIN: everything
 *  - EMPLOYEE: leads assigned to them, plus the unassigned pool (so they can pick work up)
 * Returned as a Mongo filter fragment that can be safely combined with `$and`.
 */
export function leadScopeFilter(user) {
  if (!user || user.role === "ADMIN") return {};
  const id = new mongoose.Types.ObjectId(String(user._id));
  return { $or: [{ assignedEmployee: id }, { assignedEmployee: null }] };
}

export function canAccessLead(user, lead) {
  if (!user || !lead) return false;
  if (user.role === "ADMIN") return true;
  const assigned = lead.assignedEmployee?._id ?? lead.assignedEmployee;
  return !assigned || String(assigned) === String(user._id);
}

export function andFilters(...parts) {
  const real = parts.filter((p) => p && Object.keys(p).length > 0);
  if (real.length === 0) return {};
  return real.length === 1 ? real[0] : { $and: real };
}
