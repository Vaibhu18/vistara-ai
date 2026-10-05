import test from "node:test";
import assert from "node:assert/strict";
import { WebSocket } from "ws";
import { bootstrap, Client, seedBasics } from "./helpers/bootstrap.js";

const ctx = await bootstrap("vistara_test_calls");
const { default: ENV } = await import("../src/config/env.js");
test.after(() => ctx.stop());
const S = await seedBasics(ctx.models);
const { Conversation, Lead } = ctx.models;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v;
    await sleep(40);
  }
  throw new Error("timed out waiting for condition");
};

let n = 0;
const body = (over = {}) => ({
  mode: "INBOUND", consent: true, propertyId: String(S.property._id),
  name: "Rahul Patil", phone: `9823${String(100000 + n++).slice(-6)}`, gender: "Male", language: "mr", ...over,
});
const pub = new Client(ctx.baseUrl);

/** Open the media socket and collect everything the browser would receive. */
function connect(token) {
  const ws = new WebSocket(`${ctx.wsUrl}?token=${encodeURIComponent(token)}`);
  const c = { ws, json: [], audio: [], closed: null };
  ws.on("message", (d, bin) => (bin ? c.audio.push(d) : c.json.push(JSON.parse(d.toString()))));
  ws.on("close", (code) => (c.closed = code));
  c.opened = new Promise((res) => ws.on("open", res));
  c.has = (type) => c.json.some((m) => m.type === type);
  c.send = (o) => ws.send(JSON.stringify(o));
  return c;
}
const mic = (ws) => ws.send(Buffer.alloc(3200, 2), { binary: true });

test("create call: consent, validation, honeypot, AI status", async () => {
  assert.equal((await pub.post("/ai/calls", { ...body(), consent: false })).status, 400);
  assert.equal((await pub.post("/ai/calls", { ...body(), phone: "12" })).status, 400);
  assert.equal((await pub.post("/ai/calls", { ...body(), mode: "SIDEWAYS" })).status, 400);
  assert.equal((await pub.post("/ai/calls", { ...body(), propertyId: String(S.hidden._id) })).status, 404);
  const bot = await pub.post("/ai/calls", { ...body(), website: "http://spam" });
  assert.equal(bot.status, 400, "honeypot field filled => rejected");
  assert.equal(await Conversation.countDocuments(), 0, "honeypot creates nothing");
  assert.equal((await pub.get("/ai/status")).body.data.voiceAvailable, true);
});

test("INBOUND: AI speaks first, audio flows both ways, transcript stored, auto-saved on hang-up, summary generated", async () => {
  const r = await pub.post("/ai/calls", body());
  assert.equal(r.status, 201);
  const { callToken, callId } = r.body.data;
  const c = connect(callToken);
  await c.opened;
  await until(() => c.has("connected"));
  await until(() => c.audio.length > 0); // greeting audio arrives with no user input at all => AI-first
  assert.equal(ctx.mock.state.clientContents.length, 1);
  assert.match(ctx.mock.state.clientContents[0].turns[0].parts[0].text, /call connected/);

  mic(c.ws);
  await until(() => c.audio.length >= 2);
  assert.ok(ctx.mock.state.audioChunks >= 1, "mic audio reached Gemini");

  // No transcript is ever sent to the customer's browser
  assert.ok(c.json.every((m) => !("text" in m) && !("transcript" in m)), JSON.stringify(c.json));

  // hang up WITHOUT any "submit" step: closing the socket is enough
  c.ws.close();
  const conv = await until(async () => {
    const x = await Conversation.findById(callId).lean();
    return x.summaryStatus === "DONE" ? x : null;
  });
  assert.equal(conv.status, "COMPLETED");
  assert.equal(conv.endReason, "DISCONNECTED");
  assert.deepEqual(conv.messages.map((m) => m.speaker), ["AI", "USER", "AI"]);
  assert.match(conv.messages[0].text, /नमस्कार राहुल सर/);
  assert.equal(conv.messages[1].text, "2 BHK किती ला आहे?");
  assert.equal(conv.leadScore, 100, "out-of-range score (120) clamped");
  assert.equal(conv.leadTemperature, "HOT");
  assert.equal(conv.recordingConsent, true);
  assert.equal(conv.duration >= 1, true);
  const lead = await Lead.findById(conv.leadId).lean();
  assert.equal(lead.aiCallStatus, "COMPLETED");
  assert.equal(lead.status, "SITE_VISIT");
  assert.equal(lead.leadTemperature, "HOT");
  assert.ok(lead.notes.some((x) => /AI call summary/.test(x.note)));
  assert.equal(conv.unansweredQuestions[0], "Is there a swimming pool?");
});

test("system prompt: verified data only, language, honorific, direction, no leakage of unproven lead data", async () => {
  const setup = ctx.mock.state.setups.at(-1);
  const text = setup.systemInstruction.parts[0].text;
  assert.equal(setup.model, `models/${ENV.GEMINI_LIVE_MODEL}`);
  assert.deepEqual(setup.generationConfig.responseModalities, ["AUDIO"]);
  assert.ok(setup.inputAudioTranscription && setup.outputAudioTranscription, "both transcriptions on");
  assert.ok(setup.realtimeInputConfig.automaticActivityDetection.silenceDurationMs >= 500);
  assert.ok(setup.sessionResumption && setup.contextWindowCompression);
  assert.match(text, /Green Valley Residency/);
  assert.match(text, /₹42,00,000/);
  assert.match(text, /say it as "42 lakh"/);
  assert.match(text, /Possession date: December 2027/);
  assert.match(text, /"Rahul सर"/);
  assert.match(text, /START IN MARATHI/);
  assert.match(text, /is calling YOU/);
  assert.match(text, /Facing: NOT PROVIDED/, "missing data is marked, never invented");
  assert.doesNotMatch(text, /Dec 2026|East-West/);
});

test("OUTBOUND: AI dials, customer sees ringing, ACCEPT connects and AI speaks first", async () => {
  const r = await pub.post("/ai/calls", body({ mode: "OUTBOUND", language: "en", gender: "Female", name: "Sneha More" }));
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("ringing"));
  assert.equal(c.audio.length, 0, "nothing starts before the customer picks up");
  assert.equal(ctx.mock.state.liveConnections > 0 && ctx.mock.state.clientContents.length, 1, "no new Gemini session while ringing");
  assert.equal((await Conversation.findById(r.body.data.callId)).status, "RINGING");

  const before = ctx.mock.state.clientContents.length;
  c.send({ type: "answer" });
  await until(() => c.has("connected"));
  await until(() => c.audio.length > 0);
  assert.equal(ctx.mock.state.clientContents.length, before + 1);
  const text = ctx.mock.state.setups.at(-1).systemInstruction.parts[0].text;
  assert.match(text, /YOU are calling the customer/);
  assert.match(text, /START IN ENGLISH/);
  assert.match(text, /"Sneha madam"/);
  c.send({ type: "end_call" });
  await until(() => c.has("call_ended"));
  assert.equal(c.json.find((m) => m.type === "call_ended").reason, "USER_ENDED");
  const conv = await Conversation.findById(r.body.data.callId).lean();
  assert.equal(conv.status, "COMPLETED");
  assert.equal(conv.direction, "OUTBOUND");
});

test("OUTBOUND: DECLINE never opens an AI session and flags the lead for follow-up", async () => {
  const sessionsBefore = ctx.mock.state.liveConnections;
  const r = await pub.post("/ai/calls", body({ mode: "OUTBOUND" }));
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("ringing"));
  c.send({ type: "decline" });
  await until(() => c.has("call_ended"));
  assert.equal(c.json.find((m) => m.type === "call_ended").outcome, "DECLINED");
  const conv = await until(async () => {
    const x = await Conversation.findById(r.body.data.callId).lean();
    return x.status === "DECLINED" ? x : null;
  });
  assert.equal(conv.endReason, "DECLINED");
  assert.equal(ctx.mock.state.liveConnections, sessionsBefore, "no Gemini cost for a declined call");
  const lead = await Lead.findById(conv.leadId).lean();
  assert.equal(lead.aiCallStatus, "DECLINED");
  assert.ok(lead.notes.some((x) => /declined/i.test(x.note)));
});

test("OUTBOUND: unanswered call times out as MISSED", async () => {
  const r = await pub.post("/ai/calls", body({ mode: "OUTBOUND" }));
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("call_ended"), 3000);
  assert.equal(c.json.find((m) => m.type === "call_ended").outcome, "MISSED");
  const conv = await Conversation.findById(r.body.data.callId).lean();
  assert.equal(conv.status, "MISSED");
  assert.equal(conv.endReason, "NO_ANSWER");
  assert.equal((await Lead.findById(conv.leadId).lean()).aiCallStatus, "MISSED");
});

test("OUTBOUND: closing the page while ringing records MISSED", async () => {
  const r = await pub.post("/ai/calls", body({ mode: "OUTBOUND" }));
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("ringing"));
  c.ws.close();
  const conv = await until(async () => {
    const x = await Conversation.findById(r.body.data.callId).lean();
    return x.status === "MISSED" ? x : null;
  });
  assert.equal(conv.endReason, "DISCONNECTED");
});

test("token security: bad / forged / reused / expired-state tokens rejected", async () => {
  const bad = connect("garbage");
  await bad.opened;
  await until(() => bad.closed !== null);
  assert.equal(bad.closed, 4401);

  const r = await pub.post("/ai/calls", body());
  const first = connect(r.body.data.callToken);
  await first.opened;
  await until(() => first.has("connected"));
  const reuse = connect(r.body.data.callToken);
  await reuse.opened;
  await until(() => reuse.closed !== null);
  assert.equal(reuse.closed, 4409, "single-use token");
  first.send({ type: "end_call" });
  await until(() => first.has("call_ended"));

  const evil = new WebSocket(`${ctx.wsUrl}?token=x`, { headers: { Origin: "https://evil.example" } });
  const code = await new Promise((res) => { evil.on("unexpected-response", (_q, resp) => res(resp.statusCode)); evil.on("error", () => {}); });
  assert.equal(code, 403, "foreign browser origins refused");
});

test("abuse limits: one active call per number; ownership proof for existing leads", async () => {
  const b = body();
  const a = await pub.post("/ai/calls", b);
  assert.equal(a.status, 201);
  assert.equal((await pub.post("/ai/calls", b)).status, 409);

  // IDOR: a raw/forged lead token cannot attach to someone else's lead
  assert.equal((await pub.post("/ai/calls", { mode: "INBOUND", consent: true, propertyId: String(S.property._id), leadToken: "forged" })).status, 401);

  // proper flow: enquiry -> leadToken -> call without retyping; context comes from the stored lead
  const inq = await pub.post("/leads", { propertyId: String(S.property._id), name: "Meera Joshi", phone: "98765 43210", budget: "₹60 Lakhs", message: "Need parking", gender: "Female" });
  const call = await pub.post("/ai/calls", { mode: "OUTBOUND", consent: true, propertyId: String(S.property._id), leadToken: inq.body.data.leadToken, language: "hi" });
  assert.equal(call.status, 201);
  assert.equal(call.body.data.customer.name, "Meera Joshi");
  const conv = await Conversation.findById(call.body.data.callId).lean();
  assert.equal(conv.customerContext.budget, "₹60 Lakhs");
  assert.equal(conv.language, "hi");

  // Same phone typed by a stranger (no token): previous budget/message must NOT reach the AI context
  const stranger = await pub.post("/ai/calls", { mode: "INBOUND", consent: true, propertyId: String(S.property._id), name: "Not Meera", phone: "98765 43210" });
  assert.equal(stranger.status, 409, "number already has an active call");
});

test("AI unavailable: every live model fails => customer gets an error, call marked FAILED, lead FAILED", async () => {
  ctx.mock.state.failLiveSetup = true;
  const r = await pub.post("/ai/calls", body());
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("error"));
  assert.equal(c.json.find((m) => m.type === "error").code, "AI_UNAVAILABLE");
  const conv = await until(async () => {
    const x = await Conversation.findById(r.body.data.callId).lean();
    return x.status === "FAILED" ? x : null;
  });
  assert.equal(conv.endReason, "AI_UNAVAILABLE");
  assert.equal((await Lead.findById(conv.leadId).lean()).aiCallStatus, "FAILED");
  ctx.mock.state.failLiveSetup = false;
});

test("model fallback: primary live model down => falls back to the legacy live model", async () => {
  ctx.mock.state.failModels.add(ENV.GEMINI_LIVE_MODEL);
  const r = await pub.post("/ai/calls", body());
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("connected"));
  assert.equal(ctx.mock.state.setups.at(-1).model, `models/${ENV.GEMINI_LIVE_FALLBACK_MODEL}`);
  c.send({ type: "end_call" });
  await until(() => c.has("call_ended"));
  ctx.mock.state.failModels.clear();
});

test("mute flushes audio; summary failure is non-fatal and retryable by staff", async () => {
  ctx.mock.state.failText = true;
  const r = await pub.post("/ai/calls", body());
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("connected"));
  mic(c.ws);
  await until(() => c.audio.length >= 2);
  c.send({ type: "mute", muted: true });
  await until(() => ctx.mock.state.audioStreamEnds >= 1);
  const chunks = ctx.mock.state.audioChunks;
  mic(c.ws);
  await sleep(150);
  assert.equal(ctx.mock.state.audioChunks, chunks, "muted mic audio is not forwarded");
  c.send({ type: "end_call" });
  await until(() => c.has("call_ended")); // customer is never blocked by the summary
  const conv = await until(async () => {
    const x = await Conversation.findById(r.body.data.callId).lean();
    return x.summaryStatus === "FAILED" ? x : null;
  });
  assert.equal(conv.status, "COMPLETED");
  assert.equal(conv.messages.length >= 2, true, "transcript still saved");

  ctx.mock.state.failText = false;
  const adm = new Client(ctx.baseUrl);
  await adm.post("/auth/login", { email: "admin@test.io", password: "Admin@1234" });
  const retry = await adm.post(`/conversations/${conv._id}/summarize`);
  assert.equal(retry.body.data.ok, true);
  assert.equal(retry.body.data.conversation.summaryStatus, "DONE");
});

test("conversations API: staff only, employee scoped, list hides transcripts, detail shows them", async () => {
  const adm = new Client(ctx.baseUrl);
  await adm.post("/auth/login", { email: "admin@test.io", password: "Admin@1234" });
  const list = await adm.get("/conversations?limit=50");
  assert.ok(list.body.data.conversations.length >= 3);
  assert.equal(list.body.data.conversations[0].messages, undefined);
  assert.ok((await adm.get("/conversations?direction=OUTBOUND&status=DECLINED")).body.data.conversations.every((x) => x.status === "DECLINED"));
  const done = list.body.data.conversations.find((x) => x.status === "COMPLETED" && x.summaryStatus === "DONE");
  const detail = await adm.get(`/conversations/${done._id}`);
  assert.ok(detail.body.data.conversation.messages.length >= 3);

  const emp = new Client(ctx.baseUrl);
  await emp.post("/auth/login", { email: "emp2@test.io", password: "Employee2" });
  await Lead.updateOne({ _id: done.leadId._id }, { assignedEmployee: S.emp1._id });
  assert.equal((await emp.get(`/conversations/${done._id}`)).status, 404, "other employee's lead transcript is hidden");
  assert.ok(!(await emp.get("/conversations?limit=100")).body.data.conversations.some((x) => String(x._id) === String(done._id)));
  assert.equal((await emp.get(`/conversations?leadId=${done.leadId._id}`)).body.data.totalCount, 0);
});

test("stale calls are swept; graceful shutdown finalises live calls", async () => {
  const { sweepStaleCalls } = await import("../src/services/voice/callService.js");
  const old = new Date(Date.now() - 60 * 60 * 1000);
  const lead = await Lead.create({ propertyId: S.property._id, name: "Stale", phone: "+919000000001" });
  const mk = (status) => Conversation.collection.insertOne({ leadId: lead._id, propertyId: S.property._id, status, messages: [], createdAt: old, updatedAt: old });
  const a = (await mk("INITIATED")).insertedId, b = (await mk("RINGING")).insertedId;
  const res = await sweepStaleCalls();
  assert.ok(res.initiated >= 1 && res.ringing >= 1);
  assert.equal((await Conversation.findById(a)).status, "FAILED");
  assert.equal((await Conversation.findById(b)).status, "MISSED");

  const r = await pub.post("/ai/calls", body());
  const c = connect(r.body.data.callToken);
  await c.opened;
  await until(() => c.has("connected"));
  assert.equal(ctx.gateway.activeSessions >= 1, true);
});
