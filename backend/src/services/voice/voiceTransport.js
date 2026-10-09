import { EventEmitter } from "events";
import { WebSocket } from "ws";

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
        if (data.length > 0 && data.length <= 64 * 1024) this.emit("audio", Buffer.from(data));
        return;
      }
      try {
        const obj = JSON.parse(data.toString());
        if (obj && typeof obj === "object") this.emit("json", obj);
      } catch {}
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
    } catch {}
  }
}

export class FutureTelephonyTransport extends VoiceTransport {
  constructor() {
    super();
    throw new Error("Telephony transport is not available in V1.");
  }
}
