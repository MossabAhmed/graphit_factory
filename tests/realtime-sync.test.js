/* يتحقق من المزامنة التدريجية: تحميل المجموعات بالتوازي مع ترقيم الصفحات، وتوقيع السجلات لتجاهل صدى كتابتي. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

const start = app.indexOf("  function __canon(v) {");
const end = app.indexOf("  function It(e) {");
assert.ok(start > 0 && end > start, "وُجد كود المزامنة");
const __cols = ["projects", "invoices", "income"];
const { __sig, Lt } = new Function("__cols", app.slice(start, end) + "\nreturn { __sig, Lt };")(__cols);

// التوقيع لا يتأثر بترتيب المفاتيح (jsonb يعيد ترتيبها) ويتأثر بتغيّر القيمة
assert.equal(__sig({ a: 1, b: { x: [1, 2], y: "ن" } }), __sig({ b: { y: "ن", x: [1, 2] }, a: 1 }));
assert.notEqual(__sig({ a: 1 }), __sig({ a: 2 }));
assert.equal(__sig({ a: 1, u: undefined }), __sig({ a: 1 }));

// التحميل: طلب مستقل لكل مجموعة، مع الترقيم عند تجاوز 500 سجل
const rows = { projects: 1200, invoices: 3, income: 0 };
const calls = [];
const client = {
  from() {
    const q = { f: {}, r: null };
    const c = {
      select() { return c; },
      eq(k, v) { q.f[k] = v; return c; },
      order() { return c; },
      range(a, b) { q.r = [a, b]; calls.push({ ...q.f, a, b }); const n = rows[q.f.collection];
        const data = []; for (let i = a; i <= Math.min(b, n - 1); i++) data.push({ collection: q.f.collection, id: String(i).padStart(5, "0"), payload: {} });
        return Promise.resolve({ data, error: null }); },
    };
    return c;
  },
};
(async () => {
  const out = await Lt(client, "org1");
  assert.equal(out.length, 1203);
  assert.ok(calls.every((c) => c.organization_id === "org1"));
  assert.equal(calls.filter((c) => c.collection === "projects").length, 3, "1200 سجل = 3 صفحات");
  assert.equal(out.filter((r) => r.collection === "projects").length, 1200);
  // الخطأ يُرفع ولا يُبتلع
  const bad = { from: () => ({ select() { return this; }, eq() { return this; }, order() { return this; }, range: () => Promise.resolve({ data: null, error: new Error("boom") }) }) };
  await assert.rejects(Lt(bad, "o"), /boom/);
  // لا إعادة تحميل كاملة عند كل حدث
  assert.ok(app.includes("__onEvent"), "المعالج التدريجي موجود");
  assert.ok(!/postgres_changes[\s\S]{0,260}\},\s*M,\s*\)/.test(app), "لا يُربط M مباشرة بكل حدث");
  console.log("realtime-sync tests: ok");
})();
