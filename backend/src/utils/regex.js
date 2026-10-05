/** Escape user input before using it inside a RegExp (prevents regex injection / ReDoS / 500s). */
export function escapeRegex(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function safeRegex(value) {
  return new RegExp(escapeRegex(String(value).slice(0, 100)), "i");
}
