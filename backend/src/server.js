import http from "http";
import app from "./app.js";
import ENV from "./config/env.js";
import connectDB from "./config/db.js";
import mongoose from "mongoose";
import { initLiveGateway } from "./services/voice/liveGateway.js";
import { sweepStaleCalls } from "./services/voice/callService.js";
import job from "./config/cron.js";
const server = http.createServer(app);
const gateway = initLiveGateway(server);

async function startServer() {
  try {
    await connectDB();
    job.start();
    sweepStaleCalls().then((r) => (r.initiated || r.ringing || r.inProgress) && console.log("[sweeper] closed stale calls:", r)).catch(() => { });
    setInterval(() => sweepStaleCalls().catch(() => { }), 5 * 60 * 1000).unref();

    server.listen(ENV.PORT, () => {
      console.log(`🚀 [${ENV.WEB_NAME}] API listening on port ${ENV.PORT} (${ENV.NODE_ENV})`);
      if (!ENV.GEMINI_API_KEYS.length) console.warn("⚠️  No Gemini API key is set - the AI voice assistant is disabled.");
      else console.log(`🤖 Gemini pool: ${ENV.GEMINI_API_KEYS.length} key(s) × ${ENV.GEMINI_LIVE_MODELS.length} live model(s) [${ENV.GEMINI_LIVE_MODELS.join(", ")}]`);
    });
  } catch (error) {
    console.error("❌ Failed to initialize application:", error?.message);
    process.exit(1);
  }
}

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received - finishing active calls...`);
  try {
    job.stop();
    await gateway.closeAll();
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  } finally {
    process.exit(0);
  }
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
