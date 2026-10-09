# Vistara AI — Where Real Estate Meets AI

Real-estate lead management with a **voice assistant that talks like a person** (Marathi, Hindi, English).
Customers browse verified projects, then either **talk to the AI** or **get a call from the AI** (they accept or decline).
When a call ends it is saved automatically; Gemini writes the summary and an explainable lead score for your sales team.

```
backend/   Node + Express + MongoDB (Mongoose) + WebSocket voice gateway
frontend/  React 19 + Vite + Tailwind 4
AGENTS.md  Engineering rules for this repo (unchanged)
```

## Quick start

```bash
# 1. Backend
cd backend && cp .env.example .env      # add GEMINI_API_KEY, set MONGO_URI
npm install
npm run seed                            # demo data + admin@vistara.ai / Admin@123, employee@vistara.ai / Employee@123 (DEV ONLY)
npm run dev                             # http://localhost:8000

# 2. Frontend (new terminal)
cd frontend && cp .env.example .env
npm install
npm run dev                             # http://localhost:5173  (proxies /api and the call WebSocket to :8000)
```
Without `GEMINI_API_KEY` the site works, but the voice assistant is hidden/disabled (there are **no canned fallback answers**).
Use headphones when testing on one laptop (speaker echo can make the assistant interrupt itself).

## How the call works

| Flow | What the customer sees | What happens |
|---|---|---|
| **Talk to AI Assistant** | Form (project, name, phone, language, consent) → call screen, AI greets first | Browser streams mic audio → your server → Gemini Live, using a **random API key + live model per call** (see below) |
| **Get a call from AI** | Same form → "Vistara AI is about to call you…" → **incoming call** with Accept / Decline | Nothing is sent to Gemini until the customer accepts. Decline / no answer is recorded as DECLINED / MISSED and the lead is flagged for follow-up |

* The call screen never shows a transcript. Closing the tab, hanging up, or losing signal all **save the call automatically**; there is no submit step.
* Transcripts, summaries and scores are visible to staff only. Employees only see leads assigned to them or in the unassigned pool.
* The assistant may only use data from the Properties screen. Anything missing is "NOT PROVIDED" and it says so honestly instead of guessing. It cannot book a visit; it notes the preferred time for the team.
* V1 limitation (per AGENTS.md): AI-initiated calls ring **in the browser** while the page is open. The transport layer (`services/voice/voiceTransport.js`) is separated so a telephony provider can be added later.

## Gemini key & model rotation, daily call limit
* Put any number of keys in `GEMINI_API_KEYS=k1,k2,k3,k4,k5` (backend `.env`). Each new call (and each post-call summary) picks a random key + model from `GEMINI_LIVE_MODELS` / `GEMINI_TEXT_MODELS`. Rate-limited, quota-exhausted, revoked or missing key/model pairs are put on a cool-down and skipped automatically (`backend/src/ai/geminiPool.js`).
* Visitors get **3 AI calls per day**, counted in the browser (`localStorage`, resets at local midnight, no visitor data stored server-side). The remaining count is shown in the navbar, on property pages, in the call form, on the call screen and after the call. A call counts once the AI connects; change the limit with `VITE_DAILY_CALL_LIMIT`. This is a courtesy limit that a visitor can clear - the server keeps its own per-phone (`CALL_MAX_PER_PHONE_PER_DAY`) and per-IP (`RATE_CALLS_PER_HOUR`) caps.

## Tests
```bash
cd backend && npm test        # 35 tests: API/security, call flows (mock Gemini), prompt + analysis units
```
Uses `TEST_MONGO_URI` if set, otherwise downloads an in-memory MongoDB (`mongodb-memory-server`). No Gemini key needed.
Frontend: `npm run lint && npm run build`.

## Production checklist
* Set **all** secrets (`JWT_*`, `BCRYPT_SECRET_PEPPER`, `MONGO_URI`) — the server refuses to start in production without them. Never run `npm run seed` in production.
* Serve frontend and API on the **same site** (e.g. `/api` reverse-proxied) so cookies are `SameSite=Lax`; reverse proxy must forward WebSocket upgrades on `/api/v1/ai/live` and set `TRUST_PROXY=1`.
* Host the backend on a long-running service (Dockerfile included), **not** serverless.
* Tell customers calls are recorded (the form includes a consent checkbox that is stored with each call).
* Review `CALL_*`, `VAD_*`, `RATE_*` variables in `backend/.env.example`.

## Notes
* Voice quality and Marathi accuracy depend on Google's model; tune wording in `backend/src/ai/prompt.js` and VAD in `.env`.
* Removed on purpose: public `POST /auth/register` (anyone could self-register as ADMIN), unauthenticated `/ai/chat`, `/ai/tts`, `/ai/summarize`, `/conversations/start`, the rule-based fake-answer engine, and `vercel.json`.
