// Standalone mock Gemini for manual / browser end-to-end runs:  node tests/helpers/runMock.js [port]
import { startMockGemini } from "./mockGemini.js";
const m = await startMockGemini();
console.log(`mock gemini on ${m.port}`);
process.on("SIGTERM", () => process.exit(0));
