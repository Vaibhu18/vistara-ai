import http from "http";
import { startMockGemini } from "./mockGemini.js";

/**
 * Boots the REAL app + live gateway in-process against a real MongoDB-compatible database and a mock Gemini.
 * Env must be set before the app modules are imported (config is frozen at import time).
 */
export async function bootstrap(dbName, extraEnv = {}) {
  const mock = await startMockGemini();
  let uri = process.env.TEST_MONGO_URI;
  let memory = null;
  if (!uri) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memory = await MongoMemoryServer.create();
    uri = memory.getUri();
  }
  const u = new URL(uri);
  u.pathname = `/${dbName}`;
  const dbUri = u.toString();
  Object.assign(process.env, {
    NODE_ENV: "test",
    MONGO_URI: dbUri,
    GEMINI_API_KEY: "test-key",
    GEMINI_API_KEYS: "test-key",
    GEMINI_LIVE_MODEL: "gemini-3.8-live",
    GEMINI_LIVE_FALLBACK_MODEL: "gemini-3.1-flash-live-preview",
    GEMINI_LIVE_URL: mock.liveUrl,
    GEMINI_API_BASE: mock.httpUrl,
    CLIENT_URL: "http://localhost:5173",
    CALL_RING_DELAY_MS: "80",
    CALL_RING_TIMEOUT_MS: "700",
    CALL_MAX_PER_PHONE_PER_DAY: "50",
    TRUST_PROXY: "0",
    RATE_CALLS_PER_HOUR: "1000",
    RATE_INQUIRIES_PER_HOUR: "1000",
    ...extraEnv,
  });

  const { default: app } = await import("../../src/app.js");
  const { initLiveGateway } = await import("../../src/services/voice/liveGateway.js");
  const mongoose = (await import("mongoose")).default;

  await mongoose.disconnect();
  await mongoose.connect(dbUri);
  await mongoose.connection.dropDatabase();
  const server = http.createServer(app);
  const gateway = initLiveGateway(server);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;

  return {
    mock,
    port,
    baseUrl: `http://127.0.0.1:${port}/api/v1`,
    wsUrl: `ws://127.0.0.1:${port}/api/v1/ai/live`,
    gateway,
    models: {
      User: (await import("../../src/models/user.model.js")).default,
      Property: (await import("../../src/models/property.model.js")).default,
      Config: (await import("../../src/models/propertyConfiguration.model.js")).default,
      Lead: (await import("../../src/models/lead.model.js")).default,
      Conversation: (await import("../../src/models/conversation.model.js")).default,
    },
    async stop() {
      await gateway.closeAll().catch(() => {});
      await new Promise((r) => server.close(r));
      await mongoose.disconnect();
      await mock.stop();
      if (memory) await memory.stop();
    },
  };
}

/** Tiny cookie-aware fetch client. */
export class Client {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookies = new Map();
  }
  async req(method, path, body, headers = {}) {
    const cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    const res = await fetch(this.baseUrl + path, {
      method,
      headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    this.lastSetCookie = res.headers.getSetCookie?.() || [];
    for (const c of this.lastSetCookie) {
      const [pair] = c.split(";");
      const [k, ...v] = pair.split("=");
      if (/Max-Age=0|Expires=Thu, 01 Jan 1970/i.test(c) || v.join("=") === "") this.cookies.delete(k);
      else this.cookies.set(k, v.join("="));
    }
    let json = null;
    try {
      json = await res.json();
    } catch {
      /* no body */
    }
    return { status: res.status, body: json };
  }
  get = (p, h) => this.req("GET", p, undefined, h);
  post = (p, b, h) => this.req("POST", p, b, h);
  put = (p, b, h) => this.req("PUT", p, b, h);
  patch = (p, b, h) => this.req("PATCH", p, b, h);
  delete = (p, h) => this.req("DELETE", p, undefined, h);
}

export async function seedBasics(models) {
  const { User, Property, Config } = models;
  const admin = await User.create({ name: "Admin One", email: "admin@test.io", password: "Admin@1234", role: "ADMIN" });
  const emp1 = await User.create({ name: "Emp One", email: "emp1@test.io", password: "Employee1", role: "EMPLOYEE" });
  const emp2 = await User.create({ name: "Emp Two", email: "emp2@test.io", password: "Employee2", role: "EMPLOYEE" });
  const property = await Property.create({
    siteName: "Green Valley Residency", address: "Survey 42, MIDC Bypass", city: "Baramati", district: "Pune", state: "Maharashtra",
    pincode: "413102", totalUnits: 96, availableUnits: 34, possessionDate: "December 2027", amenities: ["Covered Parking", "Lift"],
    status: "ACTIVE", createdBy: admin._id,
  });
  await Config.create({ propertyId: property._id, type: "2 BHK", area: "950 sq.ft", price: 4200000, priceDisplay: "₹42,00,000", totalUnits: 40, availableUnits: 12 });
  await Property.updateOne({ _id: property._id }, { startingPrice: 4200000 });
  const hidden = await Property.create({ siteName: "Hidden Heights", address: "Nowhere Rd", city: "Pune", status: "INACTIVE", createdBy: admin._id });
  return { admin, emp1, emp2, property, hidden };
}
