import { startMockGemini } from "./mockGemini.js";
const m = await startMockGemini();
console.log(`mock gemini on ${m.port}`);
process.on("SIGTERM", () => process.exit(0));
