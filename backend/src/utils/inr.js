/** "₹42,00,000" style display (Indian digit grouping). */
export function formatInr(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "";
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

/**
 * Human friendly spoken form used inside the AI's verified context so it says
 * "forty two lakh" rather than reading out digits: 4200000 -> "42 lakh", 25000000 -> "2.5 crore".
 */
export function spokenInr(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return "";
  const trim = (x) => String(Number(x.toFixed(2)));
  if (n >= 1e7) return `${trim(n / 1e7)} crore`;
  if (n >= 1e5) return `${trim(n / 1e5)} lakh`;
  if (n >= 1e3) return `${trim(n / 1e3)} thousand`;
  return String(Math.round(n));
}
