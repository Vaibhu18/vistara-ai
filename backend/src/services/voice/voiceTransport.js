import { EventEmitter } from "events";
import { WebSocket } from "ws";

/**
 * Voice transport abstraction (AGENTS.md §21 / §49).
 *
 * The call engine (CallSession) talks ONLY to this interface, so the conversation logic, property context,
 * transcript storage and lead scoring are independent of how audio reaches the customer.
 *
 *   V1 : BrowserWebSocketTransport  - customer's browser mic/speaker over a WebSocket
 *   V2 : a telephony provider transport (Exotel / Twilio / ...) implementing the same interface
 *
 * Emits:  "json"(object)  "audio"(Buffer 16 kHz PCM)  "close"()
 * Methods: sendJson(obj)  sendAudio(Buffer 24 kHz PCM)  close(code?, reason?)  isOpen
 */
export class VoiceTransport extends EventEmitter {
  get isOpen() {
    throw new Error("isOpen must be implemented by the transport");
  }
  sendJson() {
    throw new Error("sendJson() must be implemented by the transport");
  }
  sendAudio() {
    throw new Error("sendAudio() must be implemented by the transport");
  }
  close() {
    throw new Error("close() must be implemented by the transport");
  }
}

export class BrowserWebSocketTransport extends VoiceTransport {
  static channel = "BROWSER";

  constructor(ws) {
    super();
    this.ws = ws;
    ws.on("message", (data, isBinary) => {
      if (isBinary) {
        // Mic audio from the browser: raw PCM16 @16 kHz. Cap frame size defensively.
        if (data.length > 0 && data.length <= 64 * 1024) this.emit("audio", Buffer.from(data));
        return;
      }
      try {
        const obj = JSON.parse(data.toString());
        if (obj && typeof obj === "object") this.emit("json", obj);
      } catch {
        /* ignore malformed frame */
      }
    });
    ws.on("close", () => this.emit("close"));
    ws.on("error", () => {});
  }

  get isOpen() {
    return this.ws.readyState === WebSocket.OPEN;
  }

  sendJson(obj) {
    if (this.isOpen) this.ws.send(JSON.stringify(obj));
  }

  sendAudio(buf) {
    if (this.isOpen) this.ws.send(buf, { binary: true });
  }

  close(code = 1000, reason = "") {
    try {
      if (this.ws.readyState <= WebSocket.OPEN) this.ws.close(code, reason);
    } catch {
      /* ignore */
    }
  }
}

/** Placeholder for V2 (real phone calls). Intentionally not implemented in V1. */
export class FutureTelephonyTransport extends VoiceTransport {
  constructor() {
    super();
    throw new Error("Telephony transport is not available in V1.");
  }
}
