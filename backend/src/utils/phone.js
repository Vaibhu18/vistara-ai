export function normalizePhone(input) {
  if (input === undefined || input === null) return null;
  let digits = String(input).replace(/[\s\-().]/g, "");
  const hasPlus = digits.startsWith("+");
  digits = digits.replace(/^\+/, "");
  if (!/^\d+$/.test(digits)) return null;

  if (/^0?[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(-10)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;

  if (hasPlus && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}
