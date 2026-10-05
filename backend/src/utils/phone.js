/**
 * Normalise Indian-style phone numbers to a canonical "+91XXXXXXXXXX" form.
 * Returns null when the input is not a plausible phone number.
 */
export function normalizePhone(input) {
  if (input === undefined || input === null) return null;
  let digits = String(input).replace(/[\s\-().]/g, "");
  const hasPlus = digits.startsWith("+");
  digits = digits.replace(/^\+/, "");
  if (!/^\d+$/.test(digits)) return null;

  // Indian formats: 10 digits (6-9 start), 0 + 10 digits, 91 + 10 digits
  if (/^0?[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(-10)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;

  // Other international numbers (explicit "+" country code), E.164 length 8..15
  if (hasPlus && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}
