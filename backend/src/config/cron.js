import cron from "cron";
import ENV from "./env.js";

function getTargetUrl() {
    const url = ENV.API_URL || process.env.API_URL;
    if (!url) return null;
    const trimmed = url.trim().replace(/\/$/, "");
    return trimmed.endsWith("/health") ? trimmed : `${trimmed}/health`;
}

export async function sendPing() {
    const targetUrl = getTargetUrl();
    if (!targetUrl) {
        console.warn("⚠️ [PingJob] Skipped ping: API_URL is not configured in .env");
        return;
    }

    console.log(`📡 [PingJob] Sending keep-alive ping to ${targetUrl}...`);

    try {
        const res = await fetch(targetUrl, {
            signal: AbortSignal.timeout(15_000),
            headers: { "user-agent": "VistaraAI-KeepAlive/1.0" },
        });
        if (res.ok) {
            console.log(`✅ [PingJob] Ping succeeded with status ${res.status}`);
        } else {
            console.warn(`⚠️ [PingJob] Ping returned non-success status: ${res.status}`);
        }
    } catch (error) {
        console.error("❌ [PingJob] Error while sending ping:", error.message);
    }
}

// Keep-alive ping job (every 14 minutes by default to prevent free-tier hosting spin-down)
const cronSchedule = process.env.PING_CRON || "*/14 * * * *";

const pingJob = new cron.CronJob(cronSchedule, () => {
    sendPing().catch(() => { });
});

const jobManager = {
    start: () => {
        const targetUrl = getTargetUrl();
        if (!targetUrl) {
            console.warn("⚠️ [PingJob] API_URL is not set. Keep-alive ping is disabled.");
            return;
        }
        pingJob.start();
        console.log(
            `⏰ [PingJob] Scheduled keep-alive ping to ${targetUrl} (${cronSchedule}). Next run: ${pingJob.nextDate().toISO()}`
        );
        sendPing().catch(() => { });
    },
    stop: () => {
        try {
            pingJob.stop();
        } catch { }
    },
    pingJob,
    sendPing,
};

export default jobManager;
