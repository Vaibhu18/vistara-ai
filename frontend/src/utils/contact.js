const digits = (phone) => String(phone || "").replace(/\D/g, "");

export const isDialable = (phone) => !String(phone || "").includes("*") && digits(phone).length >= 8;

export const whatsappUrl = (phone, text = "") =>
  `https://wa.me/${digits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const telUrl = (phone) => `tel:+${digits(phone)}`;

export const mailUrl = (email, { subject = "", body = "" } = {}) => {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
  return `mailto:${email}${q ? `?${q}` : ""}`;
};
