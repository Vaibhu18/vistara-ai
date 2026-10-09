import ENV from "../config/env.js";
import { createCallSession } from "../services/voice/callService.js";
import { HttpError } from "../utils/httpError.js";
import { successResponse, errorResponse } from "../utils/response.js";

export function getAiStatus(req, res) {
  return successResponse(res, 200, "AI status.", {
    voiceAvailable: ENV.GEMINI_API_KEYS.length > 0,
    languages: ["mr", "hi", "en"],
    ringTimeoutMs: ENV.CALL_RING_TIMEOUT_MS,
  });
}

export async function createCall(req, res) {
  try {
    if (req.body.website) return successResponse(res, 201, "Call created.", {});

    const call = await createCallSession(req.body);
    return successResponse(res, 201, req.body.mode === "OUTBOUND" ? "Callback requested." : "Call ready.", call);
  } catch (error) {
    if (error instanceof HttpError) return errorResponse(res, error.status, error.errorType, error.message);
    console.error("Create call error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to start the call.");
  }
}
