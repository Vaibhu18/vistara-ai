/**
 * Privacy & Contact Masking Sanitizer
 *
 * Enforces strict lead privacy so builders / property owners can see buyer demand,
 * interest, configurations, budgets, and conversation transcripts, but NEVER the raw
 * direct contact credentials (phone number or full email).
 *
 * This ensures the Vistara AI platform handles customer follow-up and verified site visits.
 */

export function maskPhone(phone) {
  if (!phone || typeof phone !== "string") return "Protected";
  const cleaned = phone.replace(/\s+/g, "");
  if (cleaned.length < 7) return "Protected";
  // Show first 4 characters and last 2 characters
  const start = cleaned.slice(0, 4);
  const end = cleaned.slice(-2);
  return `${start}*****${end}`;
}

export function maskEmail(email) {
  if (!email || typeof email !== "string") return "";
  const parts = email.split("@");
  if (parts.length !== 2) return "Protected";
  const [name, domain] = parts;
  if (name.length <= 2) return `${name[0] || "*"}***@${domain}`;
  return `${name[0]}***${name[name.length - 1]}@${domain}`;
}

export function sanitizeLeadForRole(lead, role) {
  if (!lead) return lead;
  if (role !== "BUILDER") return lead;

  const raw = typeof lead.toObject === "function" ? lead.toObject() : { ...lead };

  return {
    ...raw,
    phone: maskPhone(raw.phone),
    email: raw.email ? maskEmail(raw.email) : "",
    isContactMasked: true,
    // Builders should not see internal CRM staff notes or unverified operational remarks
    notes: [],
    // Assigned employee contact info should not be leaked to third-party builders
    assignedEmployee: raw.assignedEmployee
      ? {
          _id: raw.assignedEmployee._id || raw.assignedEmployee,
          name: raw.assignedEmployee.name || "Vistara Concierge",
        }
      : null,
  };
}

export function sanitizeConversationForRole(conversation, role) {
  if (!conversation) return conversation;
  if (role !== "BUILDER") return conversation;

  const raw = typeof conversation.toObject === "function" ? conversation.toObject() : { ...conversation };

  if (raw.leadId && typeof raw.leadId === "object") {
    raw.leadId = sanitizeLeadForRole(raw.leadId, role);
  }

  if (raw.customerContext) {
    raw.customerContext = {
      ...raw.customerContext,
      phone: undefined,
      email: undefined,
    };
  }

  raw.isContactMasked = true;
  return raw;
}
