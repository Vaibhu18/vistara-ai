import http from "http";
import { WebSocketServer } from "ws";

/** In-process stand-in for Gemini (REST generateContent + Live WebSocket) so tests need no API key. */
export async function startMockGemini() {
  const state = {
    setups: [],
    clientContents: [],
    audioChunks: 0,
    audioStreamEnds: 0,
    liveConnections: 0,
    failLiveSetup: false,
    failModels: new Set(), // live model names that should fail setup
    textRequests: [],
    analysis: {
      summary: "Customer asked about 2 BHK pricing and wants a Sunday site visit.",
      interestedConfiguration: "2 BHK",
      budget: "₹40-45 Lakhs",
      purpose: "Self Use",
      buyingTimeline: "1-2 months",
      siteVisitInterested: true,
      preferredVisitDate: "Sunday 11 AM",
      unansweredQuestions: ["Is there a swimming pool?"],
      leadScore: 120, // deliberately out of range - server must clamp
      scoreReasons: ["+20 Specific configuration", "+20 Site visit requested"],
      nextAction: "Call to confirm Sunday visit.",
    },
    failText: false,
  };

  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      if (req.method === "POST" && /:generateContent$/.test(req.url)) {
        state.textRequests.push({ url: req.url, key: req.headers["x-goog-api-key"], body: JSON.parse(body || "{}") });
        if (state.failText) {
          res.writeHead(500).end("boom");
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(state.analysis) }] } }] }));
        return;
      }
      res.writeHead(404).end();
    });
  });

  const wss = new WebSocketServer({ server, path: "/live" });
  const pcm = (n) => Buffer.alloc(n, 1).toString("base64");

  wss.on("connection", (ws, req) => {
    state.liveConnections += 1;
    state.lastLiveUrl = req.url;
    let heardUser = false;
    ws.on("message", (raw) => {
      const msg = JSON.parse(raw.toString());
      if (msg.setup) {
        state.setups.push(msg.setup);
        const model = String(msg.setup.model).replace("models/", "");
        if (state.failLiveSetup || state.failModels.has(model)) return ws.close(1008, "model not found");
        ws.send(JSON.stringify({ setupComplete: {} }));
        ws.send(JSON.stringify({ sessionResumptionUpdate: { newHandle: "h-1", resumable: true } }));
      } else if (msg.clientContent) {
        state.clientContents.push(msg.clientContent);
        ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: pcm(960) } }] }, outputTranscription: { text: "नमस्कार " } } }));
        ws.send(JSON.stringify({ serverContent: { outputTranscription: { text: "राहुल सर, मी Vistara AI बोलतेय." }, turnComplete: true } }));
      } else if (msg.realtimeInput?.audio) {
        state.audioChunks += 1;
        if (!heardUser) {
          heardUser = true;
          ws.send(JSON.stringify({ serverContent: { inputTranscription: { text: "2 BHK " } } }));
          ws.send(JSON.stringify({ serverContent: { inputTranscription: { text: "किती ला आहे?" } } }));
          ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: pcm(960) } }] }, outputTranscription: { text: "42 लाखांपासून सुरू होतो." }, turnComplete: true } }));
        }
      } else if (msg.realtimeInput?.audioStreamEnd) {
        state.audioStreamEnds += 1;
      }
    });
    state.dropLive = () => ws.terminate();
  });

  await new Promise((r) => server.listen(Number(process.env.MOCK_PORT || 0), "127.0.0.1", r));
  const port = server.address().port;
  return {
    state,
    port,
    liveUrl: `ws://127.0.0.1:${port}/live`,
    httpUrl: `http://127.0.0.1:${port}`,
    async stop() {
      for (const c of wss.clients) c.terminate();
      await new Promise((r) => wss.close(r));
      await new Promise((r) => server.close(r));
    },
  };
}
