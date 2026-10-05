import ENV, { getAllGeminiKeys } from "../config/env.js";

/**
 * Minimal Gemini text client (generateContent over REST) used for post-call analysis.
 * Tries the configured model first, then each fallback, across all provided API keys, and returns parsed JSON.
 */
export class GeminiUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = "GeminiUnavailableError";
  }
}

function extractText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts.map((p) => p?.text || "").join("").trim();
}

function parseJsonLoose(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}

export async function generateJson({ system, prompt, schema, timeoutMs = 25_000 }) {
  const keys = getAllGeminiKeys();
  if (!keys.length) throw new GeminiUnavailableError("GEMINI_API_KEY is not configured.");

  const models = [...new Set([
    ENV.GEMINI_MODEL,
    ...ENV.GEMINI_MODEL_FALLBACKS,
    "gemini-2.5-flash",
    "gemini-3-flash-preview",
    "gemini-3.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-2.5-pro",
  ].filter(Boolean))];

  let lastError = null;

  for (const model of models) {
    for (const key of keys) {
      try {
        const response = await fetch(`${ENV.GEMINI_API_BASE}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
              ...(schema ? { responseSchema: schema } : {}),
            },
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (!response.ok) {
          const body = await response.text().catch(() => "");
          throw new Error(`HTTP ${response.status} ${body.slice(0, 160)}`);
        }
        const text = extractText(await response.json());
        if (!text) throw new Error("Empty response");
        return parseJsonLoose(text);
      } catch (err) {
        lastError = err;
        console.warn(`[gemini-text] model "${model}" with key (...${key.slice(-6)}) failed: ${String(err?.message).slice(0, 160)}. Retrying with fallback...`);
      }
    }
  }
  throw new GeminiUnavailableError(lastError?.message || "All Gemini models and API keys failed.");
}
