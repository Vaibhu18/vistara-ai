import ENV from "../config/env.js";
import { planAttempts, reportFailure, reportSuccess, maskKey } from "./geminiPool.js";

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

export async function generateJson({ system, prompt, schema, timeoutMs = 25_000, maxAttempts = 6 }) {
  if (!ENV.GEMINI_API_KEYS.length) throw new GeminiUnavailableError("GEMINI_API_KEY is not configured.");

  let lastError = null;

  for (const { key, model } of planAttempts("text", { max: maxAttempts })) {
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
        const err = new Error(`HTTP ${response.status} ${body.slice(0, 160)}`);
        err.status = response.status;
        throw err;
      }
      const text = extractText(await response.json());
      if (!text) throw new Error("Empty response");
      const parsed = parseJsonLoose(text);
      reportSuccess(key, model);
      return parsed;
    } catch (err) {
      lastError = err;
      const kind = reportFailure(key, model, err);
      console.warn(`[gemini-text] model "${model}" with key (${maskKey(key)}) failed [${kind}]: ${String(err?.message).slice(0, 160)}. Trying another pair...`);
    }
  }
  throw new GeminiUnavailableError(lastError?.message || "All Gemini models and API keys failed.");
}
