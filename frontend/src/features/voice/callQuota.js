import { useSyncExternalStore } from "react";

export const DAILY_CALL_LIMIT = Number(import.meta.env.VITE_DAILY_CALL_LIMIT) > 0 ? Number(import.meta.env.VITE_DAILY_CALL_LIMIT) : 3;
const STORAGE_KEY = "vistara.aiCalls.v1";
const EVENT = "vistara:call-quota";

let memory = null;

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function read() {
  const today = todayKey();
  let rec;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    rec = raw ? JSON.parse(raw) : null;
  } catch {
    rec = memory;
  }
  if (!rec || rec.date !== today || !Number.isFinite(rec.used) || rec.used < 0) rec = { date: today, used: 0 };
  return rec;
}

function write(rec) {
  memory = rec;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

let cached = null;
function snapshot() {
  const { date, used } = read();
  if (!cached || cached.date !== date || cached.used !== used) {
    cached = { date, used, limit: DAILY_CALL_LIMIT, remaining: Math.max(0, DAILY_CALL_LIMIT - used) };
  }
  return cached;
}

export const getCallQuota = snapshot;

export function consumeCall() {
  const rec = read();
  write({ date: rec.date, used: rec.used + 1 });
  return snapshot();
}

function subscribe(cb) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  window.addEventListener("focus", cb);
  document.addEventListener("visibilitychange", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("focus", cb);
    document.removeEventListener("visibilitychange", cb);
  };
}

const serverSnapshot = { date: "", used: 0, limit: DAILY_CALL_LIMIT, remaining: DAILY_CALL_LIMIT };

export function useCallQuota() {
  return useSyncExternalStore(subscribe, snapshot, () => serverSnapshot);
}
