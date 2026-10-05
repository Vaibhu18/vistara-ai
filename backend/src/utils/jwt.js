import jwt from "jsonwebtoken";
import crypto from "crypto";
import ENV from "../config/env.js";

export function createAccessToken(payload) {
  return jwt.sign(payload, ENV.JWT_ACCESS_SECRET, {
    expiresIn: ENV.JWT_ACCESS_EXPIRES_IN,
    algorithm: "HS256",
    issuer: ENV.COMPANY_NAME,
  });
}

export function createRefreshToken(payload) {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, {
    expiresIn: ENV.JWT_REFRESH_EXPIRES_IN,
    algorithm: "HS256",
    issuer: ENV.COMPANY_NAME,
    jwtid: crypto.randomUUID(),
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, ENV.JWT_ACCESS_SECRET, { algorithms: ["HS256"], issuer: ENV.COMPANY_NAME });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET, { algorithms: ["HS256"], issuer: ENV.COMPANY_NAME });
}

/** Refresh tokens are stored hashed so a database leak cannot be replayed. */
export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Short-lived voice call token. Grants exactly one thing: opening the media socket for ONE conversation.
 * It is additionally single-use (the conversation must still be INITIATED when the socket connects).
 */
export function createCallToken({ conversationId, ttlSeconds = 300 }) {
  return jwt.sign({ cid: String(conversationId), typ: "call" }, ENV.CALL_TOKEN_SECRET, {
    expiresIn: ttlSeconds,
    algorithm: "HS256",
    issuer: ENV.COMPANY_NAME,
  });
}

export function verifyCallToken(token) {
  const payload = jwt.verify(token, ENV.CALL_TOKEN_SECRET, { algorithms: ["HS256"], issuer: ENV.COMPANY_NAME });
  if (payload.typ !== "call" || !payload.cid) throw new Error("Not a call token");
  return payload;
}

/**
 * Proves "this browser created this lead" so a public endpoint can safely re-use an existing lead
 * (ObjectIds are enumerable, so a raw leadId must never be accepted as proof of ownership).
 */
export function createLeadToken(leadId) {
  return jwt.sign({ lid: String(leadId), typ: "lead" }, ENV.CALL_TOKEN_SECRET, {
    expiresIn: "24h",
    algorithm: "HS256",
    issuer: ENV.COMPANY_NAME,
  });
}

export function verifyLeadToken(token) {
  const payload = jwt.verify(token, ENV.CALL_TOKEN_SECRET, { algorithms: ["HS256"], issuer: ENV.COMPANY_NAME });
  if (payload.typ !== "lead" || !payload.lid) throw new Error("Not a lead token");
  return payload;
}
