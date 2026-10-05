import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { bootstrap, Client, seedBasics } from "./helpers/bootstrap.js";

const ctx = await bootstrap("vistara_test_api");
test.after(() => ctx.stop());
const S = await seedBasics(ctx.models);
const login = async (email, password) => {
  const c = new Client(ctx.baseUrl);
  const r = await c.post("/auth/login", { email, password });
  return { c, r };
};

test("auth: login, cookies, /me, logout", async () => {
  const { c, r } = await login("admin@test.io", "Admin@1234");
  assert.equal(r.status, 200);
  assert.equal(r.body.data.user.role, "ADMIN");
  assert.equal(r.body.data.user.password, undefined);
  const raw = c.lastSetCookie.join("\n");
  assert.match(raw, /accessToken=.*HttpOnly/i);
  assert.match(raw, /refreshToken=.*HttpOnly/i);
  assert.equal((await c.get("/auth/me")).body.data.user.email, "admin@test.io");
  assert.equal((await c.post("/auth/logout")).status, 200);
  assert.equal((await c.get("/auth/me")).status, 401);
});

test("auth: invalid credentials, validation, no token body leak", async () => {
  const c = new Client(ctx.baseUrl);
  assert.equal((await c.post("/auth/login", { email: "admin@test.io", password: "wrong" })).status, 401);
  assert.equal((await c.post("/auth/login", { email: "nobody@test.io", password: "whatever1" })).status, 401);
  assert.equal((await c.post("/auth/login", { email: "not-an-email", password: "x" })).status, 400);
  const ok = await c.post("/auth/login", { email: "emp1@test.io", password: "Employee1" });
  assert.ok(!JSON.stringify(ok.body).includes("eyJ"), "JWT must not appear in the response body");
});

test("auth: public register no longer exists (privilege escalation closed)", async () => {
  const c = new Client(ctx.baseUrl);
  const r = await c.post("/auth/register", { name: "Mallory", email: "m@evil.io", password: "abcdef12", role: "ADMIN" });
  assert.equal(r.status, 404);
  assert.equal(await ctx.models.User.countDocuments({ email: "m@evil.io" }), 0);
});

test("auth: expired and tampered tokens are rejected; disabled user blocked", async () => {
  const secret = process.env.JWT_ACCESS_SECRET || "dev-only-access-secret-change-me";
  const expired = jwt.sign({ id: String(S.admin._id), role: "ADMIN" }, secret, { expiresIn: -10, issuer: "Vistara AI" });
  const r1 = await new Client(ctx.baseUrl).get("/auth/me", { Authorization: `Bearer ${expired}` });
  assert.equal(r1.status, 401);
  assert.equal(r1.body.errorType, "TOKEN_EXPIRED");
  const forged = jwt.sign({ id: String(S.admin._id), role: "ADMIN" }, "wrong-secret", { issuer: "Vistara AI" });
  assert.equal((await new Client(ctx.baseUrl).get("/auth/me", { Authorization: `Bearer ${forged}` })).status, 401);

  const { c } = await login("emp2@test.io", "Employee2");
  await ctx.models.User.updateOne({ email: "emp2@test.io" }, { isActive: false });
  assert.equal((await c.get("/auth/me")).status, 403);
  assert.equal((await new Client(ctx.baseUrl).post("/auth/login", { email: "emp2@test.io", password: "Employee2" })).status, 403);
  await ctx.models.User.updateOne({ email: "emp2@test.io" }, { isActive: true });
});

test("auth: role authorization on the backend", async () => {
  const { c: emp } = await login("emp1@test.io", "Employee1");
  assert.equal((await emp.get("/users")).status, 403);
  assert.equal((await emp.post("/users", { name: "X Y", email: "x@y.io", password: "Passw0rdx" })).status, 403);
  assert.equal((await emp.delete(`/properties/${S.property._id}`)).status, 403);
  assert.equal((await new Client(ctx.baseUrl).get("/leads")).status, 401);
  assert.equal((await new Client(ctx.baseUrl).get("/conversations")).status, 401);
  assert.equal((await new Client(ctx.baseUrl).get("/dashboard/stats")).status, 401);
});

test("auth: change password + profile update", async () => {
  const { c } = await login("emp1@test.io", "Employee1");
  assert.equal((await c.put("/auth/change-password", { currentPassword: "nope", newPassword: "Another123" })).status, 400);
  assert.equal((await c.put("/auth/change-password", { currentPassword: "Employee1", newPassword: "short" })).status, 400);
  assert.equal((await c.put("/auth/change-password", { currentPassword: "Employee1", newPassword: "Employee1b" })).status, 200);
  assert.equal((await new Client(ctx.baseUrl).post("/auth/login", { email: "emp1@test.io", password: "Employee1b" })).status, 200);
  assert.equal((await c.put("/auth/me", { name: "Emp Renamed" })).body.data.user.name, "Emp Renamed");
  await c.put("/auth/change-password", { currentPassword: "Employee1b", newPassword: "Employee1" });
});

test("employees: admin CRUD, password policy, pagination, disable kills access", async () => {
  const { c: admin } = await login("admin@test.io", "Admin@1234");
  assert.equal((await admin.post("/users", { name: "New Emp", email: "new@test.io", password: "weak" })).status, 400);
  const created = await admin.post("/users", { name: "New Emp", email: "new@test.io", password: "Strong123" });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.employee.password, undefined);
  assert.equal((await admin.post("/users", { name: "Dup", email: "new@test.io", password: "Strong123" })).status, 409);
  const list = await admin.get("/users?limit=2&page=1");
  assert.equal(list.body.data.employees.length, 2);
  assert.ok(list.body.data.totalPages >= 2);
  const id = created.body.data.employee.id;
  const emp = new Client(ctx.baseUrl);
  await emp.post("/auth/login", { email: "new@test.io", password: "Strong123" });
  assert.equal((await emp.get("/auth/me")).status, 200);
  assert.equal((await admin.patch(`/users/${id}/status`)).body.data.employee.isActive, false);
  assert.equal((await emp.get("/auth/me")).status, 403);
  assert.equal((await admin.put(`/users/${id}`, { password: "Reset1234" })).status, 200);
  assert.equal((await admin.get("/users?isActive=%5B%24ne%5D")).status, 400);
});

test("properties: public browsing hides inactive + staff data; filters/pagination safe", async () => {
  const pub = new Client(ctx.baseUrl);
  const list = await pub.get("/properties");
  assert.equal(list.status, 200);
  const names = list.body.data.properties.map((p) => p.siteName);
  assert.ok(names.includes("Green Valley Residency"));
  assert.ok(!names.includes("Hidden Heights"));
  assert.equal(list.body.data.properties[0].createdBy, undefined);
  assert.equal(list.body.data.properties[0].configurations.length, 1);
  assert.equal((await pub.get(`/properties/${S.hidden._id}`)).status, 404);
  const detail = await pub.get(`/properties/${S.property._id}`);
  assert.equal(detail.body.data.property.createdBy, undefined);
  assert.equal((await pub.get("/properties/not-an-id")).status, 400);
  // regex special chars must not 500
  assert.equal((await pub.get("/properties?search=%28%28")).status, 200);
  assert.equal((await pub.get("/properties?search[$ne]=x")).status, 400);
  assert.equal((await pub.get("/properties?status=INACTIVE")).body.data.properties.some((p) => p.status === "INACTIVE"), false);
  assert.equal((await pub.get("/properties?configuration=2%20BHK")).body.data.totalCount, 1);
  assert.equal((await pub.get("/properties?configuration=9%20BHK")).body.data.totalCount, 0);
  const { c: adm } = await login("admin@test.io", "Admin@1234");
  assert.ok((await adm.get("/properties?status=INACTIVE")).body.data.properties.some((p) => p.siteName === "Hidden Heights"));
});

test("properties: staff create/update/validate/deactivate + configuration management", async () => {
  const { c: emp } = await login("emp1@test.io", "Employee1");
  assert.equal((await emp.post("/properties", { siteName: "X", address: "a", city: "c" })).status, 400);
  assert.equal((await emp.post("/properties", { siteName: "Sky Towers", address: "Baner Rd", city: "Pune", totalUnits: 5, availableUnits: 9 })).status, 400);
  assert.equal((await emp.post("/properties", { siteName: "Sky Towers", address: "Baner Rd", city: "Pune", images: ["javascript:alert(1)"] })).status, 400);
  const p = await emp.post("/properties", { siteName: "Sky Towers", address: "Baner Rd", city: "Pune", totalUnits: 50, availableUnits: 20 });
  assert.equal(p.status, 201);
  assert.equal(p.body.data.property.possessionDate, "", "no fabricated possession date");
  const id = p.body.data.property._id;

  assert.equal((await emp.post(`/properties/${id}/configurations`, { type: "2 BHK", area: "900 sq.ft", price: -5 })).status, 400);
  const c1 = await emp.post(`/properties/${id}/configurations`, { type: "3 BHK", area: "1300 sq.ft", price: 7000000, totalUnits: 10, availableUnits: 4 });
  assert.equal(c1.body.data.configuration.priceDisplay, "₹70,00,000");
  const c2 = await emp.post(`/properties/${id}/configurations`, { type: "2 BHK", area: "950 sq.ft", price: 4500000 });
  assert.equal((await emp.get(`/properties/${id}`)).body.data.property.startingPrice, 4500000);
  await emp.put(`/properties/${id}/configurations/${c2.body.data.configuration._id}`, { price: 3900000 });
  assert.equal((await emp.get(`/properties/${id}`)).body.data.property.startingPrice, 3900000);
  // a config id from a different property must not be editable through this property
  assert.equal((await emp.put(`/properties/${id}/configurations/${(await ctx.models.Config.findOne({ propertyId: S.property._id }))._id}`, { price: 1 })).status, 404);
  assert.equal((await emp.put(`/properties/${id}`, { startingPrice: 1, tagline: "Skyline living" })).body.data.property.startingPrice, 3900000, "derived field can't be forced");
  assert.equal((await emp.put(`/properties/${id}`, { availableUnits: 999 })).status, 400);

  const { c: adm } = await login("admin@test.io", "Admin@1234");
  await adm.delete(`/properties/${id}/configurations/${c2.body.data.configuration._id}`);
  assert.equal((await emp.get(`/properties/${id}`)).body.data.property.startingPrice, 7000000);
  assert.equal((await adm.delete(`/properties/${id}`)).body.data.property.status, "INACTIVE");
  assert.equal((await new Client(ctx.baseUrl).get(`/properties/${id}`)).status, 404);
});

const inquiry = (over = {}) => ({ propertyId: String(S.property._id), name: "Santosh Kulkarni", phone: "98221 98765", gender: "Male", language: "mr", configuration: "2 BHK", ...over });

test("leads: public inquiry validation, normalisation, dedupe, no internal data leaked", async () => {
  const pub = new Client(ctx.baseUrl);
  assert.equal((await pub.post("/leads", { ...inquiry(), phone: "123" })).status, 400);
  assert.equal((await pub.post("/leads", { ...inquiry(), propertyId: "bad" })).status, 400);
  assert.equal((await pub.post("/leads", { ...inquiry(), propertyId: String(S.hidden._id) })).status, 404);
  assert.equal((await pub.post("/leads", { ...inquiry(), gender: "Robot" })).status, 400);
  const r = await pub.post("/leads", inquiry());
  assert.equal(r.status, 201);
  assert.equal(r.body.data.lead.phone, "+919822198765");
  assert.ok(r.body.data.leadToken);
  assert.equal(r.body.data.lead.leadScore, undefined);
  const again = await pub.post("/leads", inquiry({ phone: "+91 98221-98765", budget: "₹50L" }));
  assert.equal(again.status, 200);
  assert.equal(again.body.data.duplicate, true);
  assert.equal(await ctx.models.Lead.countDocuments({ phone: "+919822198765" }), 1);
  const lead = await ctx.models.Lead.findOne({ phone: "+919822198765" }).lean();
  assert.equal(lead.leadScore, null, "no fake pre-call score");
  assert.equal(lead.budget, "₹50L");
});

test("leads: employee scoping can't be bypassed by search; assignment rules", async () => {
  const L = ctx.models.Lead;
  const mk = (name, extra = {}) => L.create({ propertyId: S.property._id, name, phone: `+9198000${Math.floor(10000 + Math.random() * 89999)}`, ...extra });
  const mine = await mk("Alpha Mine", { assignedEmployee: S.emp1._id });
  const pool = await mk("Alpha Pool");
  const theirs = await mk("Alpha Theirs", { assignedEmployee: S.emp2._id });

  const { c: emp } = await login("emp1@test.io", "Employee1");
  const names = async (q = "") => (await emp.get(`/leads?limit=100${q}`)).body.data.leads.map((l) => l.name);
  for (const q of ["", "&search=Alpha", "&search=Theirs", "&status=NEW"]) {
    const n = await names(q);
    assert.ok(!n.includes("Alpha Theirs"), `leaked with query "${q}"`);
  }
  assert.ok((await names("&search=Alpha")).includes("Alpha Mine"));
  assert.ok((await names("&search=Alpha")).includes("Alpha Pool"));
  assert.equal((await emp.get(`/leads/${theirs._id}`)).status, 404);
  assert.equal((await emp.put(`/leads/${theirs._id}`, { status: "LOST" })).status, 404);
  assert.equal((await emp.get(`/leads?employeeId=${S.emp2._id}`)).body.data.leads.some((l) => l.name === "Alpha Theirs"), false);
  assert.equal((await emp.get("/leads?status[$ne]=NEW")).status, 400);

  // claim, can't assign to someone else
  assert.equal((await emp.put(`/leads/${pool._id}`, { assignedEmployee: String(S.emp2._id) })).status, 403);
  assert.equal((await emp.put(`/leads/${pool._id}`, { assignedEmployee: String(S.emp1._id) })).status, 200);
  // status + notes; score/temperature are not editable
  const upd = await emp.put(`/leads/${mine._id}`, { status: "FOLLOW_UP", note: "Called, will revisit", leadScore: 100 });
  assert.equal(upd.status, 200);
  assert.equal(upd.body.data.lead.status, "FOLLOW_UP");
  assert.equal(upd.body.data.lead.notes.at(-1).note, "Called, will revisit");
  assert.equal(upd.body.data.lead.leadScore, null);
  assert.equal((await emp.put(`/leads/${mine._id}`, { status: "NOPE" })).status, 400);
  assert.equal((await emp.delete(`/leads/${mine._id}`)).status, 403);

  const { c: adm } = await login("admin@test.io", "Admin@1234");
  assert.ok((await adm.get("/leads?limit=100&search=Alpha")).body.data.leads.some((l) => l.name === "Alpha Theirs"));
  assert.equal((await adm.put(`/leads/${theirs._id}`, { assignedEmployee: String(S.emp1._id) })).status, 200);
  assert.equal((await adm.put(`/leads/${theirs._id}`, { assignedEmployee: String(S.admin._id) })).status, 200);
  const unassigned = await adm.get("/leads?employeeId=unassigned&limit=100");
  assert.ok(unassigned.body.data.leads.every((l) => !l.assignedEmployee));
  const paged = await adm.get("/leads?limit=2&page=2");
  assert.equal(paged.body.data.page, 2);
  assert.ok((await adm.get("/leads?sort=score")).body.data.leads.length > 0);
  assert.equal((await adm.get("/leads?search=%28%28%5B")).status, 200);

  await ctx.models.Conversation.create({ leadId: mine._id, propertyId: S.property._id });
  assert.equal((await adm.delete(`/leads/${mine._id}`)).status, 200);
  assert.equal(await ctx.models.Conversation.countDocuments({ leadId: mine._id }), 0, "conversations cascade-deleted");
});

test("dashboard: scoped stats, real aggregates", async () => {
  const { c: adm } = await login("admin@test.io", "Admin@1234");
  const a = await adm.get("/dashboard/stats");
  assert.equal(a.status, 200);
  assert.ok(a.body.data.stats.totalLeads >= 3);
  assert.equal(typeof a.body.data.leadsByStatus, "object");
  const { c: emp } = await login("emp1@test.io", "Employee1");
  const e = await emp.get("/dashboard/stats");
  assert.equal(e.body.data.scope, "EMPLOYEE");
  assert.ok(e.body.data.stats.totalLeads <= a.body.data.stats.totalLeads);
});

test("hardening: 404 shape, malformed JSON, oversize body, CORS allow-list", async () => {
  const c = new Client(ctx.baseUrl);
  const nf = await c.get("/nope");
  assert.equal(nf.status, 404);
  assert.equal(nf.body.success, false);
  const bad = await fetch(`${ctx.baseUrl}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
  assert.equal(bad.status, 400);
  const big = await fetch(`${ctx.baseUrl}/leads`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ x: "a".repeat(80_000) }) });
  assert.equal(big.status, 413);
  const evil = await fetch(`${ctx.baseUrl}/properties`, { headers: { Origin: "https://evil.example" } });
  assert.equal(evil.headers.get("access-control-allow-origin"), null);
  const good = await fetch(`${ctx.baseUrl}/properties`, { headers: { Origin: "http://localhost:5173" } });
  assert.equal(good.headers.get("access-control-allow-origin"), "http://localhost:5173");
});
