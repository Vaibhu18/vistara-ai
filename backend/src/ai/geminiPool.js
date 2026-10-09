import ENV from "../config/env.js";

const COOLDOWN_MS = {
  RATE_LIMIT: 60_000,
  QUOTA: 15 * 60_000,
  AUTH: 10 * 60_000,
  MODEL_MISSING: 30 * 60_000,
  TRANSIENT: 10_000,
};

const pairCooldown = new Map();
const keyCooldown = new Map();
const modelCooldown = new Map();

const keyIndex = (key) => ENV.GEMINI_API_KEYS.indexOf(key);
export const maskKey = (key) => (key ? `...${String(key).slice(-4)}` : "none");

export function classifyError(err) {
  const text = `${err?.status ?? ""} ${err?.code ?? ""} ${err?.message ?? err ?? ""}`.toLowerCase();
  if (/\b(401|403)\b|api key|api_key|permission_denied|unauthenticated|forbidden/.test(text)) return "AUTH";
  if (/\b404\b|not found|not supported|is not found|unsupported model/.test(text)) return "MODEL_MISSING";
  if (/per.?minute|requests per minute/.test(text) && /429|resource_exhausted|quota/.test(text)) return "RATE_LIMIT";
  if (/per day|daily|billing|exceeded your current quota|quota/.test(text) && /429|resource_exhausted|quota/.test(text)) return "QUOTA";
  if (/\b429\b|resource_exhausted|rate.?limit|too many requests|overloaded|\b503\b/.test(text)) return "RATE_LIMIT";
  return "TRANSIENT";
}

const now = () => Date.now();

function coolingUntil(key, model) {
  const idx = keyIndex(key);
  return Math.max(pairCooldown.get(`${idx}|${model}`) || 0, keyCooldown.get(idx) || 0, modelCooldown.get(model) || 0);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function modelsFor(kind) {
  if (kind === "live") return ENV.GEMINI_LIVE_MODELS;
  return ENV.GEMINI_TEXT_MODELS;
}

export function planAttempts(kind, { max = 6 } = {}) {
  const keys = ENV.GEMINI_API_KEYS;
  const models = modelsFor(kind);
  const t = now();
  const healthy = [];
  const cooling = [];
  for (const key of keys) {
    for (const model of models) {
      const until = coolingUntil(key, model);
      (until > t ? cooling : healthy).push({ key, model, until });
    }
  }
  cooling.sort((a, b) => a.until - b.until);

  const ordered = shuffle(healthy);
  const diversified = [];
  const usedKeys = new Set();
  for (const a of ordered) {
    if (!usedKeys.has(a.key)) {
      usedKeys.add(a.key);
      diversified.push(a);
    }
  }
  for (const a of ordered) if (!diversified.includes(a)) diversified.push(a);

  return [...diversified, ...cooling].slice(0, max).map(({ key, model }) => ({ key, model }));
}

export function reportSuccess(key, model) {
  pairCooldown.delete(`${keyIndex(key)}|${model}`);
}

export function reportFailure(key, model, err) {
  const kind = classifyError(err);
  const until = now() + COOLDOWN_MS[kind];
  const idx = keyIndex(key);
  if (kind === "AUTH") keyCooldown.set(idx, until);
  else if (kind === "MODEL_MISSING") modelCooldown.set(model, until);
  else pairCooldown.set(`${idx}|${model}`, until);
  return kind;
}

export function poolStatus() {
  const t = now();
  const live = [];
  const text = [];
  for (const [kind, out] of [["live", live], ["text", text]]) {
    for (const key of ENV.GEMINI_API_KEYS) {
      for (const model of modelsFor(kind)) if (coolingUntil(key, model) <= t) out.push(1);
    }
  }
  return {
    keys: ENV.GEMINI_API_KEYS.length,
    liveModels: ENV.GEMINI_LIVE_MODELS.length,
    textModels: ENV.GEMINI_TEXT_MODELS.length,
    healthyLivePairs: live.length,
    healthyTextPairs: text.length,
  };
}

export function resetPool() {
  pairCooldown.clear();
  keyCooldown.clear();
  modelCooldown.clear();
}
