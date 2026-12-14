/* الحفظ الذري: دالة apply_app_records أولًا، والرجوع للطريقة القديمة فقط إن لم تكن الدالة موجودة. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const start = app.indexOf("  let __rpcMissing");
const end = app.indexOf("  function __canon(v) {");
assert.ok(start > 0 && end > start);
const load = () => new Function(app.slice(start, end) + "\nreturn { __applyRecords };")().__applyRecords;

function client({ rpcError = null } = {}) {
  const log = [];
  return {
    log,
    rpc: (name, args) => { log.push(["rpc", name, args]); return Promise.resolve({ error: rpcError }); },
    from: () => {
      const c = {
        upsert: (rows) => { log.push(["upsert", rows.length]); return Promise.resolve({ error: null }); },
        delete: () => c,
        eq: () => c,
        or: (q) => { log.push(["delete", q.split("and(").length - 1]); return Promise.resolve({ error: null }); },
      };
      return c;
    },
  };
}
const rows = [{ organization_id: "o", collection: "projects", id: "p1", payload: { id: "p1" } }];
const dels = Array.from({ length: 85 }, (_, i) => ({ collection: "income", id: "i" + i }));

(async () => {
  // 1) الدالة موجودة: طلب واحد ذري
  let apply = load(), c = client();
  assert.deepEqual(await apply(c, "o", rows, dels), { error: null });
  assert.equal(c.log.length, 1);
  assert.equal(c.log[0][1], "apply_app_records");
  assert.equal(c.log[0][2].p_upserts[0].id, "p1");
  assert.equal(c.log[0][2].p_deletes.length, 85);

  // 2) الدالة غير موجودة: رجوع للطريقة القديمة، والحذف على دفعات (40)
  apply = load(); c = client({ rpcError: { code: "PGRST202", message: "Could not find the function" } });
  assert.deepEqual(await apply(c, "o", rows, dels), { error: null });
  assert.deepEqual(c.log.slice(1).map((x) => x[0] + ":" + x[1]), ["upsert:1", "delete:40", "delete:40", "delete:5"]);
  // ولا تُجرَّب الدالة مرة ثانية في نفس الجلسة
  c.log.length = 0; c.rpc = () => { throw new Error("should not be called"); };
  await apply(c, "o", rows, []);
  assert.deepEqual(c.log, [["upsert", 1]]);

  // 3) خطأ آخر (صلاحيات مثلًا): يُعاد الخطأ ولا يُحفظ شيء بالطريقة القديمة
  apply = load(); c = client({ rpcError: { code: "42501", message: "Not a member" } });
  const r = await apply(c, "o", rows, dels);
  assert.equal(r.error.code, "42501");
  assert.equal(c.log.length, 1);

  // 4) لا شيء للحفظ: لا طلب
  apply = load(); c = client();
  assert.deepEqual(await apply(c, "o", [], []), { error: null });
  assert.equal(c.log.length, 0);
  console.log("apply-records tests: ok");
})().catch((e) => { console.error(e); process.exit(1); });
