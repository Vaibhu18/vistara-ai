import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const isProd = (process.env.NODE_ENV || "development") === "production";
const warnings = [];

function secret(name, devFallback) {
  const value = process.env[name];
  if (value && value.trim()) return value.trim();
  if (isProd) {
    throw new Error(`Missing required environment variable ${name} (required when NODE_ENV=production).`);
  }
  warnings.push(`${name} is not set - using an insecure development-only default.`);
  return devFallback;
}

export function list(value, fallback = []) {
  if (!value) return fallback;
  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function num(name, fallback, { min = -Infinity, max = Infinity } = {}) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const clientUrls = list(process.env.CLIENT_URL, [
  ...list(process.env.CLIENT_URL_DEV),
  ...list(process.env.CLIENT_URL_PROD),
]);

if (!isProd) {
  for (const u of [...clientUrls]) {
    if (u.includes("//localhost")) clientUrls.push(u.replace("//localhost", "//127.0.0.1"));
    else if (u.includes("//127.0.0.1")) clientUrls.push(u.replace("//127.0.0.1", "//localhost"));
  }
}

const rawGeminiKeys = [
  ...list(process.env.GEMINI_API_KEYS),
  process.env.GEMINI_API_KEY,
  ...Array.from({ length: 10 }, (_, i) => process.env[`GEMINI_API_KEY_${i + 1}`]),
]
  .map((k) => (k || "").trim())
  .filter(Boolean);

export const geminiKeys = [...new Set(rawGeminiKeys)];

const liveModelPool = list(process.env.GEMINI_LIVE_MODELS, [
  process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live",
  process.env.GEMINI_LIVE_FALLBACK_MODEL || "gemini-3.1-flash-live-preview",
  "gemini-2.5-flash-native-audio-latest",
]);
const textModelPool = list(process.env.GEMINI_TEXT_MODELS, [
  process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
  ...list(process.env.GEMINI_MODEL_FALLBACKS, ["gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.5-flash", "gemini-3-flash-preview"]),
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
]);

const ENV = Object.freeze({
  PORT: num("PORT", 8000, { min: 1, max: 65535 }),
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: isProd,
  WEB_NAME: process.env.WEB_NAME || "Vistara AI",
  COMPANY_NAME: process.env.COMPANY_NAME || "Vistara AI",
  TRUST_PROXY: process.env.TRUST_PROXY || (isProd ? "1" : "0"),

  CLIENT_URLS: clientUrls.length ? clientUrls : ["http://localhost:5173", "http://127.0.0.1:5173"],
  API_URL: (process.env.API_URL || "").trim(),

  MONGO_URI: isProd
    ? secret("MONGO_URI", "")
    : process.env.MONGO_URI || "mongodb://localhost:27017/vistara_ai",

  BCRYPT_SALT_ROUNDS: num("BCRYPT_SALT_ROUNDS", 10, { min: 8, max: 15 }),
  BCRYPT_SECRET_PEPPER: secret("BCRYPT_SECRET_PEPPER", "dev-only-pepper-change-me"),

  JWT_ACCESS_SECRET: secret("JWT_ACCESS_SECRET", "dev-only-access-secret-change-me"),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
  JWT_REFRESH_SECRET: secret("JWT_REFRESH_SECRET", "dev-only-refresh-secret-change-me"),
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  CALL_TOKEN_SECRET:
    process.env.CALL_TOKEN_SECRET ||
    crypto
      .createHash("sha256")
      .update(`call:${process.env.JWT_ACCESS_SECRET || "dev-only-access-secret-change-me"}`)
      .digest("hex"),

  COOKIE_SAME_SITE: (process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")).toLowerCase(),

  GEMINI_API_KEYS: geminiKeys,
  GEMINI_API_KEY: geminiKeys[0] || "",
  GEMINI_API_BASE: (process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com").replace(/\/$/, ""),
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
  GEMINI_MODEL_FALLBACKS: list(process.env.GEMINI_MODEL_FALLBACKS, [
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
  ]),
  GEMINI_LIVE_MODELS: [...new Set(liveModelPool)],
  GEMINI_TEXT_MODELS: [...new Set(textModelPool)],
  GEMINI_LIVE_MODEL: process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live",
  GEMINI_LIVE_FALLBACK_MODEL: process.env.GEMINI_LIVE_FALLBACK_MODEL || "gemini-3.1-flash-live-preview",
  GEMINI_LIVE_URL:
    process.env.GEMINI_LIVE_URL ||
    "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent",
  GEMINI_VOICE: process.env.GEMINI_VOICE || "Aoede",

  RATE_GLOBAL_PER_15MIN: num("RATE_GLOBAL_PER_15MIN", 2000, { min: 50 }),
  RATE_INQUIRIES_PER_HOUR: num("RATE_INQUIRIES_PER_HOUR", 20, { min: 1 }),
  RATE_CALLS_PER_HOUR: num("RATE_CALLS_PER_HOUR", 30, { min: 1 }),

  CALL_RING_DELAY_MS: num("CALL_RING_DELAY_MS", 4000, { min: 0, max: 60_000 }),
  CALL_RING_TIMEOUT_MS: num("CALL_RING_TIMEOUT_MS", 30_000, { min: 1000, max: 120_000 }),
  CALL_MAX_DURATION_SEC: num("CALL_MAX_DURATION_SEC", 600, { min: 30, max: 3600 }),
  CALL_MAX_PER_PHONE_PER_DAY: num("CALL_MAX_PER_PHONE_PER_DAY", 500, { min: 1, max: 10000 }),
  VAD_SILENCE_MS: num("VAD_SILENCE_MS", 700, { min: 200, max: 3000 }),
  VAD_PREFIX_MS: num("VAD_PREFIX_MS", 60, { min: 0, max: 500 }),
  VAD_START_SENSITIVITY: (process.env.VAD_START_SENSITIVITY || "LOW").toUpperCase() === "HIGH" ? "HIGH" : "LOW",
  VAD_END_SENSITIVITY: (process.env.VAD_END_SENSITIVITY || "LOW").toUpperCase() === "HIGH" ? "HIGH" : "LOW",
});

if (!isProd && warnings.length) {
  console.warn(`[env] ${[...new Set(warnings)].join("\n[env] ")}`);
}

export default ENV;