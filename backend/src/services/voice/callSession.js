import { EventEmitter } from "events";
import ENV from "../../config/env.js";
import { planAttempts, reportFailure, reportSuccess, maskKey } from "../../ai/geminiPool.js";
import Conversation from "../../models/conversation.model.js";
import Lead from "../../models/lead.model.js";
import { buildSystemInstruction, openingCue } from "../../ai/prompt.js";
import { analyzeAndStoreConversation } from "../../ai/conversationAnalysis.js";
import { GeminiLiveClient } from "./geminiLiveClient.js";

const MAX_MESSAGE_CHARS = 2000;

export class TranscriptBuffer {
  constructor(onCommit) {
    this.onCommit = onCommit;
    this.reset();
  }

  reset() {
    this.userText = "";
    this.userStart = 0;
    this.aiText = "";
    this.aiStart = 0;
  }

  user(text) {
    if (!text) return;
    if (!this.userText) this.userStart = Date.now();
    this.userText += text;
  }

  ai(text) {
    if (!text) return;
    if (!this.aiText) this.aiStart = Date.now();
    this.aiText += text;
  }

  flush() {
    const clean = (t) => t.replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE_CHARS);
    const entries = [];
    const user = clean(this.userText);
    const ai = clean(this.aiText);
    if (user) entries.push({ speaker: "USER", text: user, timestamp: new Date(this.userStart || Date.now()), _t: this.userStart });
    if (ai) entries.push({ speaker: "AI", text: ai, timestamp: new Date(this.aiStart || Date.now()), _t: this.aiStart });
    entries.sort((a, b) => a._t - b._t);
    this.reset();
    if (entries.length) this.onCommit(entries.map(({ _t, ...rest }) => rest));
  }
}

export class CallSession extends EventEmitter {
  constructor({ conversation, lead, property, configurations, transport, liveClientFactory }) {
    super();
    this.conversationId = conversation._id;
    this.direction = conversation.direction;
    this.language = conversation.language;
    this.customer = conversation.customerContext || {};
    this.leadId = conversation.leadId;
    this.lead = lead;
    this.property = property;
    this.configurations = configurations;
    this.transport = transport;
    this.liveClientFactory = liveClientFactory || ((opts) => new GeminiLiveClient(opts));

    this.phase = "init";
    this.upstream = null;
    this.startedAt = null;
    this.reconnecting = false;
    this.resumedOnce = false;
    this.muted = false;
    this.timers = {};
    this.pendingWrites = Promise.resolve();
    this.transcript = new TranscriptBuffer((entries) => this.persistMessages(entries));

    transport.on("json", (msg) => this.onClientMessage(msg));
    transport.on("audio", (buf) => this.onClientAudio(buf));
    transport.on("close", () => this.onTransportClosed());
  }

  async start() {
    if (this.direction === "OUTBOUND") {
      this.phase = "ringing_wait";
      this.transport.sendJson({ type: "state", state: "DIALING" });
      this.timers.ringDelay = setTimeout(() => this.beginRinging(), ENV.CALL_RING_DELAY_MS);
    } else {
      await this.connectUpstream();
    }
  }

  beginRinging() {
    if (this.phase !== "ringing_wait") return;
    this.phase = "ringing";
    this.transport.sendJson({ type: "ringing", timeoutMs: ENV.CALL_RING_TIMEOUT_MS });
    this.timers.ringTimeout = setTimeout(() => this.endUnanswered("MISSED", "NO_ANSWER"), ENV.CALL_RING_TIMEOUT_MS);
  }

  clearTimers() {
    for (const key of Object.keys(this.timers)) clearTimeout(this.timers[key]);
    this.timers = {};
  }

  onClientMessage(msg) {
    if (this.phase === "ended") return;
    switch (msg.type) {
      case "answer":
        if (this.phase === "ringing") {
          this.clearTimers();
          this.connectUpstream();
        }
        break;
      case "decline":
        if (this.phase === "ringing" || this.phase === "ringing_wait") this.endUnanswered("DECLINED", "DECLINED");
        break;
      case "end_call":
        if (this.phase === "connecting" || this.phase === "live") this.finalize("USER_ENDED");
        else if (this.phase === "ringing" || this.phase === "ringing_wait") this.endUnanswered("DECLINED", "DECLINED");
        break;
      case "mute": {
        const muted = msg.muted === true;
        if (muted !== this.muted) {
          this.muted = muted;
          if (muted) this.upstream?.sendAudioStreamEnd();
        }
        break;
      }
      default:
        break;
    }
  }

  onClientAudio(buf) {
    if (this.phase !== "live" || this.muted || !this.upstream) return;
    this.upstream.sendAudio(buf);
  }

  onTransportClosed() {
    if (this.phase === "ended") return;
    if (this.phase === "ringing" || this.phase === "ringing_wait") {
      this.endUnanswered("MISSED", "DISCONNECTED");
    } else {
      this.finalize("DISCONNECTED");
    }
  }

  async connectUpstream() {
    this.phase = "connecting";
    this.transport.sendJson({ type: "state", state: "CONNECTING" });
    await this.writeConversation({ status: "IN_PROGRESS" });
    await this.writeLead({ aiCallStatus: "IN_PROGRESS" });

    const systemInstruction = buildSystemInstruction({
      property: this.property,
      configurations: this.configurations,
      customer: this.customer,
      direction: this.direction,
      language: this.language,
    });

    let client = null;
    for (const { key, model } of planAttempts("live", { max: 4 })) {
      if (this.phase === "ended") return;
      const candidate = this.liveClientFactory({ model, systemInstruction, apiKey: key });
      try {
        await candidate.connect();
        client = candidate;
        reportSuccess(key, model);
        this.liveModel = model;
        console.log(`[call ${this.conversationId}] connected using live model "${model}" with key (${maskKey(key)})`);
        break;
      } catch (err) {
        const kind = reportFailure(key, model, err);
        console.warn(`[call ${this.conversationId}] live model "${model}" with key (${maskKey(key)}) failed [${kind}]: ${String(err.message).slice(0, 140)}`);
      }
    }

    if (this.phase === "ended") {
      client?.close();
      return;
    }
    if (!client) return this.failUnavailable();

    this.attachUpstream(client);
    this.phase = "live";
    this.startedAt = new Date();
    await this.writeConversation({ startedAt: this.startedAt, aiModel: this.liveModel || "" });
    this.transport.sendJson({ type: "connected" });
    client.sendUserText(openingCue(this.direction));
    this.timers.maxDuration = setTimeout(() => this.onTimeLimit(), ENV.CALL_MAX_DURATION_SEC * 1000);
  }

  attachUpstream(client) {
    this.upstream = client;
    client.on("audio", (pcm) => this.transport.sendAudio(pcm));
    client.on("inputTranscription", (t) => this.transcript.user(t));
    client.on("outputTranscription", (t) => this.transcript.ai(t));
    client.on("turnComplete", () => this.transcript.flush());
    client.on("interrupted", () => {
      this.transport.sendJson({ type: "interrupted" });
      this.transcript.flush();
    });
    client.on("goAway", () => console.log(`[call ${this.conversationId}] Gemini goAway received`));
    client.on("close", () => this.onUpstreamClosed(client));
    client.on("error", (e) => console.warn(`[call ${this.conversationId}] upstream error: ${e.message}`));
  }

  async onUpstreamClosed(client) {
    if (this.phase !== "live" || client !== this.upstream) return;
    if (!this.reconnecting && !this.resumedOnce && client.resumptionHandle) {
      this.reconnecting = true;
      this.resumedOnce = true;
      try {
        const next = this.liveClientFactory({
          model: client.model,
          systemInstruction: client.systemInstruction,
          resumptionHandle: client.resumptionHandle,
          apiKey: client.apiKey,
        });
        await next.connect();
        if (this.phase === "live") this.attachUpstream(next);
        else next.close();
        this.reconnecting = false;
        return;
      } catch (err) {
        console.warn(`[call ${this.conversationId}] resume failed: ${err.message}`);
      }
      this.reconnecting = false;
    }
    this.finalize("ERROR");
  }

  async failUnavailable() {
    if (this.phase === "ended") return;
    this.phase = "ended";
    this.clearTimers();
    this.transport.sendJson({ type: "error", code: "AI_UNAVAILABLE", message: "The AI assistant is unavailable right now. Please try again in a moment." });
    await this.writeConversation({ status: "FAILED", endedAt: new Date(), endReason: "AI_UNAVAILABLE", summaryStatus: "SKIPPED" });
    await this.writeLead({ aiCallStatus: "FAILED" });
    await this.pendingWrites;
    this.transport.close(1011, "AI unavailable");
    this.emit("finished", "AI_UNAVAILABLE");
  }

  async endUnanswered(status, reason) {
    if (this.phase === "ended") return;
    this.phase = "ended";
    this.clearTimers();

    await this.writeConversation({ status, endedAt: new Date(), endReason: reason, summaryStatus: "SKIPPED" });
    const lead = await Lead.findById(this.leadId);
    if (lead) {
      lead.aiCallStatus = status;
      lead.lastAiCallAt = new Date();
      lead.notes.push({
        note:
          status === "DECLINED"
            ? "Customer declined the AI callback. Follow up personally at their preferred time."
            : "AI callback was not answered. Follow up personally.",
        addedAt: new Date(),
      });
      await lead.save();
    }

    this.transport.sendJson({ type: "call_ended", reason, outcome: status });
    await this.pendingWrites;
    this.transport.close(1000, status);
    this.emit("finished", status);
  }

  onTimeLimit() {
    if (this.phase !== "live") return;
    this.transport.sendJson({ type: "time_limit" });
    setTimeout(() => this.finalize("TIME_LIMIT"), 1500);
  }

  async finalize(reason) {
    if (this.phase === "ended") return;
    const wasConnected = Boolean(this.startedAt);
    this.phase = "ended";
    this.clearTimers();

    this.transcript.flush();
    try {
      this.upstream?.close();
    } catch {}
    await this.pendingWrites;

    const endedAt = new Date();
    const duration = wasConnected ? Math.max(1, Math.round((endedAt - this.startedAt) / 1000)) : 0;

    if (!wasConnected) {
      await this.writeConversation({ status: "FAILED", endedAt, endReason: reason, summaryStatus: "SKIPPED" });
    } else {
      await this.writeConversation({ status: "COMPLETED", endedAt, duration, endReason: reason, summaryStatus: "PENDING" });
      await this.writeLead({ aiCallStatus: "COMPLETED", lastAiCallAt: endedAt });
    }

    this.transport.sendJson({ type: "call_ended", reason, duration, outcome: wasConnected ? "COMPLETED" : "FAILED" });
    this.transport.close(1000, "call ended");
    this.emit("finished", reason);

    if (wasConnected) {
      analyzeAndStoreConversation(this.conversationId)
        .then((r) => this.emit("analyzed", r))
        .catch((e) => console.error("[call] analysis error", e?.message));
    }
  }

  persistMessages(entries) {
    this.pendingWrites = this.pendingWrites
      .then(() => Conversation.updateOne({ _id: this.conversationId }, { $push: { messages: { $each: entries } } }))
      .catch((e) => console.error("[call] failed to persist transcript:", e?.message));
  }

  async writeConversation(set) {
    try {
      await Conversation.updateOne({ _id: this.conversationId }, { $set: set });
    } catch (e) {
      console.error("[call] failed to update conversation:", e?.message);
    }
  }

  async writeLead(set) {
    try {
      await Lead.updateOne({ _id: this.leadId }, { $set: set });
    } catch (e) {
      console.error("[call] failed to update lead:", e?.message);
    }
  }
}
