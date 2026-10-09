import { WebSocketServer } from "ws";
import ENV from "../../config/env.js";
import Conversation from "../../models/conversation.model.js";
import Lead from "../../models/lead.model.js";
import Property from "../../models/property.model.js";
import PropertyConfiguration from "../../models/propertyConfiguration.model.js";
import { verifyCallToken } from "../../utils/jwt.js";
import { BrowserWebSocketTransport } from "./voiceTransport.js";
import { CallSession } from "./callSession.js";

export const LIVE_PATH = "/api/v1/ai/live";

export const CLOSE = { BAD_TOKEN: 4401, CALL_UNAVAILABLE: 4409, FORBIDDEN_ORIGIN: 4403 };

function originAllowed(origin, host) {
  if (!origin) return true;
  if (ENV.CLIENT_URLS.includes(origin)) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function initLiveGateway(httpServer, { liveClientFactory } = {}) {
  const wss = new WebSocketServer({
    server: httpServer,
    path: LIVE_PATH,
    maxPayload: 128 * 1024,
    verifyClient: ({ origin, req }, done) => {
      if (originAllowed(origin, req.headers.host)) return done(true);
      return done(false, 403, "Origin not allowed");
    },
  });

  const sessions = new Set();

  wss.on("connection", async (ws, req) => {
    ws.isAlive = true;
    ws.on("pong", () => (ws.isAlive = true));
    const transport = new BrowserWebSocketTransport(ws);
    let closedEarly = false;
    transport.once("close", () => (closedEarly = true));

    try {
      const token = new URL(req.url, "http://localhost").searchParams.get("token");
      let payload;
      try {
        payload = verifyCallToken(token || "");
      } catch {
        transport.sendJson({ type: "error", code: "BAD_TOKEN", message: "This call link is invalid or has expired." });
        return transport.close(CLOSE.BAD_TOKEN, "bad token");
      }

      const existing = await Conversation.findById(payload.cid).select("direction").lean();
      const nextStatus = existing?.direction === "OUTBOUND" ? "RINGING" : "IN_PROGRESS";
      const conversation = existing
        ? await Conversation.findOneAndUpdate({ _id: payload.cid, status: "INITIATED" }, { $set: { status: nextStatus } }, { new: true }).lean()
        : null;
      if (!conversation) {
        transport.sendJson({ type: "error", code: "CALL_UNAVAILABLE", message: "This call has already been used or has expired." });
        return transport.close(CLOSE.CALL_UNAVAILABLE, "call unavailable");
      }

      const [lead, property, configurations] = await Promise.all([
        Lead.findById(conversation.leadId),
        Property.findById(conversation.propertyId).lean(),
        PropertyConfiguration.find({ propertyId: conversation.propertyId }).sort({ price: 1 }).lean(),
      ]);

      if (!lead || !property) {
        await Conversation.updateOne({ _id: conversation._id }, { $set: { status: "FAILED", endReason: "ERROR", endedAt: new Date(), summaryStatus: "SKIPPED" } });
        transport.sendJson({ type: "error", code: "CALL_UNAVAILABLE", message: "This call is no longer available." });
        return transport.close(CLOSE.CALL_UNAVAILABLE, "records missing");
      }

      const session = new CallSession({ conversation, lead, property, configurations, transport, liveClientFactory });
      sessions.add(session);
      session.once("finished", () => sessions.delete(session));

      if (closedEarly || !transport.isOpen) {
        session.onTransportClosed();
        if (session.phase === "init") await session.finalize("DISCONNECTED");
        return;
      }
      await session.start();
    } catch (err) {
      console.error("[live-gateway] session error:", err?.message);
      transport.sendJson({ type: "error", code: "INTERNAL", message: "Something went wrong. Please try again." });
      transport.close(1011, "internal error");
    }
  });

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      try {
        ws.ping();
      } catch {}
    }
  }, 20_000);
  heartbeat.unref();

  return {
    wss,
    get activeSessions() {
      return sessions.size;
    },
    async closeAll() {
      clearInterval(heartbeat);
      await Promise.allSettled([...sessions].map((s) => s.finalize("DISCONNECTED")));
      await new Promise((resolve) => wss.close(resolve));
    },
  };
}
