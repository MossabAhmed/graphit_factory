/* يتحقق من المزامنة التدريجية: تحميل المجموعات بالتوازي مع ترقيم الصفحات، وتوقيع السجلات لتجاهل صدى كتابتي. */
const assert = require("node:assert/strict");
const { load, read } = require("./helpers.js");
const { signature, fetchAllRecords } = load("src/data/cloud.js", "FactoryParts", "cloud");

// التوقيع لا يتأثر بترتيب المفاتيح (jsonb يعيد ترتيبها) ويتأثر بتغيّر القيمة
assert.equal(signature({ a: 1, b: { x: [1, 2], y: "ن" } }), signature({ b: { y: "ن", x: [1, 2] }, a: 1 }));
assert.notEqual(signature({ a: 1 }), signature({ a: 2 }));
assert.equal(signature({ a: 1, u: undefined }), signature({ a: 1 }));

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
      range(a, b) { q.r = [a, b]; calls.push({ ...q.f, a, b }); const n = rows[q.f.collection] || 0;
        const data = []; for (let i = a; i <= Math.min(b, n - 1); i++) data.push({ collection: q.f.collection, id: String(i).padStart(5, "0"), payload: {} });
        return Promise.resolve({ data, error: null }); },
    };
    return c;
  },
};
(async () => {
  const out = await fetchAllRecords(client, "org1");
  assert.equal(out.length, 1203);
  assert.equal(new Set(calls.map((c) => c.collection)).size, 11, "عشر مجموعات وmeta");
  assert.ok(calls.every((c) => c.organization_id === "org1"));
  assert.equal(calls.filter((c) => c.collection === "projects").length, 3, "1200 سجل = 3 صفحات");
  assert.equal(out.filter((r) => r.collection === "projects").length, 1200);
  // الخطأ يُرفع ولا يُبتلع
  const bad = { from: () => ({ select() { return this; }, eq() { return this; }, order() { return this; }, range: () => Promise.resolve({ data: null, error: new Error("boom") }) }) };
  await assert.rejects(fetchAllRecords(bad, "o"), /boom/);
  // لا إعادة تحميل كاملة عند كل حدث
  assert.match(read("src/data/store.js"), /"postgres_changes",[\s\S]{0,200}onCloudEvent/, "كل حدث يمر بالمعالج التدريجي لا بالتحميل الكامل");
  console.log("realtime-sync tests: ok");
})();
