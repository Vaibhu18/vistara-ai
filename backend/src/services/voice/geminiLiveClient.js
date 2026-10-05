import { EventEmitter } from "events";
import { WebSocket } from "ws";
import ENV, { getGeminiKey } from "../../config/env.js";

/**
 * Upstream adapter for the Gemini Live API (BidiGenerateContent over WebSocket).
 *
 * Events emitted:
 *   audio(Buffer)            - 24 kHz, 16-bit little-endian PCM from the model
 *   inputTranscription(text) - what the customer said (server-side transcription)
 *   outputTranscription(text)- what the assistant said
 *   interrupted()            - customer barged in; playback should be cleared
 *   turnComplete()
 *   resumptionHandle(string)
 *   goAway()
 *   close(code, reason)
 *   error(Error)
 */
export class GeminiLiveClient extends EventEmitter {
  constructor({ model, systemInstruction, voice = ENV.GEMINI_VOICE, resumptionHandle = null, setupTimeoutMs = 12_000, apiKey = null }) {
    super();
    this.apiKey = apiKey || getGeminiKey();
    this.model = model;
    this.systemInstruction = systemInstruction;
    this.voice = voice;
    this.resumptionHandle = resumptionHandle;
    this.setupTimeoutMs = setupTimeoutMs;
    this.ws = null;
    this.ready = false;
    this.closed = false;
  }

  buildSetup() {
    return {
      setup: {
        model: `models/${this.model}`,
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.voice } } },
        },
        systemInstruction: { parts: [{ text: this.systemInstruction }] },
        realtimeInputConfig: {
          // Server-side VAD does turn-taking AND barge-in. 500-800ms silence is the documented sweet spot;
          // LOW start-sensitivity avoids the assistant cutting itself off on speaker echo / background noise.
          automaticActivityDetection: {
            disabled: false,
            startOfSpeechSensitivity: `START_SENSITIVITY_${ENV.VAD_START_SENSITIVITY}`,
            endOfSpeechSensitivity: `END_SENSITIVITY_${ENV.VAD_END_SENSITIVITY}`,
            prefixPaddingMs: ENV.VAD_PREFIX_MS,
            silenceDurationMs: ENV.VAD_SILENCE_MS,
          },
        },
        // Transcripts are produced by Gemini and stored server-side. They are never sent to the customer's screen.
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        // Audio sessions are capped (~15 min) - compression + resumption lets calls run longer / reconnect.
        contextWindowCompression: { slidingWindow: {} },
        sessionResumption: this.resumptionHandle ? { handle: this.resumptionHandle } : {},
      },
    };
  }

  /** Resolves once Gemini acknowledges setup; rejects on any failure so the caller can fall back. */
  connect() {
    return new Promise((resolve, reject) => {
      let settled = false;
      const fail = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.close();
        reject(err);
      };

      const timer = setTimeout(() => fail(new Error("Gemini Live setup timed out")), this.setupTimeoutMs);

      // The key goes in the query string as documented; the URL is never logged.
      const keyToUse = this.apiKey || getGeminiKey();
      const url = `${ENV.GEMINI_LIVE_URL}${ENV.GEMINI_LIVE_URL.includes("?") ? "&" : "?"}key=${encodeURIComponent(keyToUse)}`;
      this.ws = new WebSocket(url);

      this.ws.on("open", () => this.ws.send(JSON.stringify(this.buildSetup())));

      this.ws.on("message", (data) => {
        let msg;
        try {
          msg = JSON.parse(data.toString());
        } catch {
          return;
        }

        if (msg.setupComplete !== undefined) {
          this.ready = true;
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve();
          }
          return;
        }
        this.handleServerMessage(msg);
      });

      this.ws.on("error", (err) => {
        if (!settled) fail(new Error(`Gemini Live connection error: ${err.message}`));
        else this.emit("error", err);
      });

      this.ws.on("close", (code, reason) => {
        const text = reason?.toString?.() || "";
        if (!settled) return fail(new Error(`Gemini Live closed during setup (${code}) ${text.slice(0, 160)}`));
        this.ready = false;
        this.closed = true;
        this.emit("close", code, text);
      });
    });
  }

  // A single server message can carry several things at once (audio parts + transcript + flags) - handle all of them.
  handleServerMessage(msg) {
    const sc = msg.serverContent;
    if (sc) {
      if (sc.interrupted) this.emit("interrupted");

      const parts = sc.modelTurn?.parts;
      if (Array.isArray(parts)) {
        for (const part of parts) {
          const inline = part?.inlineData;
          if (inline?.data && String(inline.mimeType || "").startsWith("audio/")) {
            this.emit("audio", Buffer.from(inline.data, "base64"));
          }
        }
      }
      if (sc.inputTranscription?.text) this.emit("inputTranscription", sc.inputTranscription.text);
      if (sc.outputTranscription?.text) this.emit("outputTranscription", sc.outputTranscription.text);
      if (sc.turnComplete) this.emit("turnComplete");
    }

    const update = msg.sessionResumptionUpdate;
    if (update?.newHandle && update.resumable !== false) {
      this.resumptionHandle = update.newHandle;
      this.emit("resumptionHandle", update.newHandle);
    }
    if (msg.goAway) this.emit("goAway", msg.goAway);
  }

  get isOpen() {
    return this.ws?.readyState === WebSocket.OPEN && this.ready;
  }

  #send(obj) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(obj));
  }

  /** @param {Buffer} pcm16k raw 16-bit little-endian mono PCM at 16 kHz */
  sendAudio(pcm16k) {
    if (!this.isOpen) return;
    this.#send({ realtimeInput: { audio: { data: pcm16k.toString("base64"), mimeType: "audio/pcm;rate=16000" } } });
  }

  /** Flushes cached audio when the customer's microphone is muted. */
  sendAudioStreamEnd() {
    if (this.isOpen) this.#send({ realtimeInput: { audioStreamEnd: true } });
  }

  /** A text turn from the "user" role - used only for the opening cue that makes the assistant speak first. */
  sendUserText(text) {
    if (this.isOpen) this.#send({ clientContent: { turns: [{ role: "user", parts: [{ text }] }], turnComplete: true } });
  }

  close() {
    this.closed = true;
    this.ready = false;
    try {
      this.ws?.removeAllListeners("message");
      if (this.ws && this.ws.readyState <= WebSocket.OPEN) this.ws.close();
    } catch {
      /* already closed */
    }
  }
}
