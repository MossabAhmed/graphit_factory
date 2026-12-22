/* حالة الحفظ، زر الرجوع، والأمان (CSP والملفات المخفية) بعد ترقية ديسمبر 2026. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const { create } = require("../src/ui/save-state.js");
const Back = require("../src/ui/back-button.js");

const s = create(), tok = {};
assert.equal(s.mustWarn(), false);
s.begin(); assert.ok(s.mustWarn()); s.end(true); assert.ok(!s.mustWarn() && s.get().savedAt > 0);
s.setDraft(tok, true); assert.ok(s.mustWarn() && s.hasDraft()); s.setDraft(tok, false);
s.begin(); s.end(false); s.fail({ ops: [1] });
assert.equal(s.get().savedAt, 0, "الفشل يمسح علامة «حُفظ»");
assert.deepEqual(s.takeFailed().map((x) => x.ops), [[1]]);
assert.equal(s.mustWarn(), false);

// زر الرجوع: خطوة حارسة واحدة، وآخرها يخرج من الموقع
let pop, stack = 1, left = 0;
const log = [], win = { history: { state: null, pushState: (st) => log.push(st), back: () => left++ }, addEventListener: (_, f) => (pop = f), removeEventListener() {}, setTimeout: (f) => f() };
const b = Back.create(win, { canGoBack: () => stack > 0, goBack: () => stack-- });
b.arm(); b.arm();
assert.equal(log.length, 1);
pop({ state: null }); assert.equal(stack, 0); assert.equal(log.length, 1, "لا حارس بلا شيء يُرجع إليه");
pop({ state: null }); assert.equal(left, 1);

// لا مصادر خارجية، وCSP يطابق مشروع Supabase المستخدم فعلًا
const html = read("index.html"), app = read("src/data/cloud.js"), toml = read("netlify.toml");
assert.ok(!/(src|href)="https?:/.test(html) && !read("src/reports/print-base.js").includes("googleapis"));
const host = app.match(/https:\/\/([a-z]+\.supabase\.co)/)[1];
assert.ok(toml.includes("https://" + host) && toml.includes("wss://" + host), "CSP يسمح بقاعدة البيانات نفسها");
["/plan.md", "/supabase-migration-2026-12.sql", "/supabase-migration-2026-12-changes.sql", "/supabase-migration-2026-12-links.sql"].forEach((f) => assert.ok(toml.includes(`from = "${f}"`), f));

// التأكيد لا يغطي زر الإغلاق: لا إشعار عائم لحركة العامل، وإشعار النجاح لا يمنع اللمس
const css = read("styles.css");
assert.ok(!read("src/pages/worker-card.js").includes('toast("تم حفظ الحركة'));
assert.match(css, /\.toast-success:not\(\.has-action\) \{ pointer-events: none/);
console.log("upgrade-ui tests: ok");
