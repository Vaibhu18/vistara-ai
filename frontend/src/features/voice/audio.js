/** Pure audio helpers (kept free of browser globals so they are unit-testable). */

/** 16-bit little-endian PCM bytes -> Float32 [-1, 1] */
export function pcm16ToFloat32(arrayBuffer) {
  const view = new DataView(arrayBuffer, 0, arrayBuffer.byteLength - (arrayBuffer.byteLength % 2));
  const out = new Float32Array(view.byteLength / 2);
  for (let i = 0; i < out.length; i++) out[i] = view.getInt16(i * 2, true) / 32768;
  return out;
}

/** Wire url for the call socket, derived from the API base URL (works with the Vite proxy and in production). */
export function buildCallSocketUrl(token, { apiBase = import.meta.env.VITE_API_URL || "/api", wsPath = "/v1/ai/live", location = window.location } = {}) {
  const base = new URL(apiBase.replace(/\/$/, ""), location.href);
  base.protocol = base.protocol === "https:" ? "wss:" : "ws:";
  base.pathname = `${base.pathname.replace(/\/$/, "")}${wsPath}`;
  base.search = `?token=${encodeURIComponent(token)}`;
  return base.toString();
}
