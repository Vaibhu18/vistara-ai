import ENV from "../config/env.js";
import { createCallSession } from "../services/voice/callService.js";
import { HttpError } from "../utils/httpError.js";
import { successResponse, errorResponse } from "../utils/response.js";

/** Tells the public site whether to offer the voice assistant at all. */
export function getAiStatus(req, res) {
  return successResponse(res, 200, "AI status.", {
    voiceAvailable: Boolean(ENV.GEMINI_API_KEY),
    languages: ["mr", "hi", "en"],
    ringTimeoutMs: ENV.CALL_RING_TIMEOUT_MS,
  });
}

/** POST /api/v1/ai/calls - create an INBOUND (customer -> AI) or OUTBOUND (AI -> customer) call session. */
export async function createCall(req, res) {
  try {
    // Honeypot: bots fill hidden fields. Pretend success without doing anything.
    if (req.body.website) return successResponse(res, 201, "Call created.", {});

    const call = await createCallSession(req.body);
    return successResponse(res, 201, req.body.mode === "OUTBOUND" ? "Callback requested." : "Call ready.", call);
  } catch (error) {
    if (error instanceof HttpError) return errorResponse(res, error.status, error.errorType, error.message);
    console.error("Create call error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to start the call.");
  }
}
