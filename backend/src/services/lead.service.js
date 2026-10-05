import Lead from "../models/lead.model.js";

const DEDUPE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const blank = (v) => v === undefined || v === null || String(v).trim() === "";

/**
 * Create a lead from customer-supplied details, or re-use the existing one when the same person
 * (same phone number + same property) already enquired recently. Prevents duplicate leads when a
 * customer submits the enquiry form and then also asks for an AI call.
 */
export async function upsertLeadFromCustomer(data, { source = "WEBSITE_INQUIRY" } = {}) {
  const existing = await Lead.findOne({
    propertyId: data.propertyId,
    phone: data.phone,
    createdAt: { $gte: new Date(Date.now() - DEDUPE_WINDOW_MS) },
  }).sort({ createdAt: -1 });

  if (existing) {
    // Fill gaps / refresh with the newest customer-provided details without clobbering good data.
    const assignIfProvided = (field, value, { overwrite = true } = {}) => {
      if (blank(value) || value === "Not Specified" || value === "Not Disclosed") return;
      if (overwrite || blank(existing[field]) || existing[field] === "Not Specified" || existing[field] === "Not Disclosed") {
        existing[field] = value;
      }
    };
    assignIfProvided("gender", data.gender);
    assignIfProvided("language", data.language);
    assignIfProvided("email", data.email, { overwrite: false });
    assignIfProvided("configuration", data.configuration);
    assignIfProvided("budget", data.budget);
    assignIfProvided("purpose", data.purpose);
    assignIfProvided("preferredContactTime", data.preferredContactTime);
    if (!blank(data.message) && data.message !== existing.message) {
      existing.notes.push({ note: `Customer message (repeat enquiry): ${data.message}`, addedAt: new Date() });
    }
    await existing.save();
    return { lead: existing, duplicate: true };
  }

  const lead = await Lead.create({
    propertyId: data.propertyId,
    name: data.name,
    phone: data.phone,
    email: data.email || "",
    gender: data.gender || "Not Specified",
    language: data.language || "mr",
    configuration: data.configuration || "",
    budget: data.budget || "",
    purpose: data.purpose || "Not Disclosed",
    preferredContactTime: data.preferredContactTime || "",
    message: data.message || "",
    source,
    status: "NEW",
  });
  return { lead, duplicate: false };
}
