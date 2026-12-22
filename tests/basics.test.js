/* التاريخ والنص وأدوات السجلات: كانت داخل app.js بلا اختبارات. */
const assert = require("node:assert/strict");
const { FD } = require("./helpers.js");
const { dates: D, text: T, records: R, projects: P, lists: L } = FD;

assert.match(D.today(), /^\d{4}-\d{2}-\d{2}$/);
assert.match(D.now(), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
assert.equal(D.toLocalDateTime("2026-12-05"), "2026-12-05T00:00");
assert.equal(D.toLocalDateTime("2026-12-05T10:30:59"), "2026-12-05T10:30");
assert.deepEqual([D.shiftMonth("2026-01", -1), D.shiftMonth("2026-12", 1)], ["2025-12", "2027-01"]);
assert.equal(D.dayMonthYear("2026-12-05T10:30"), "05/12/2026");
assert.equal(D.formatLongDate(""), "بدون تاريخ");
/* الأحدث يومًا أولًا، وداخل اليوم الواحد بترتيب الوقت */
const rows = [{ id: "a", date: "2026-01-01T09:00" }, { id: "b", date: "2026-01-02T12:00" }, { id: "c", date: "2026-01-02T08:00" }];
assert.deepEqual(rows.sort(D.compareEntriesByDate).map((x) => x.id), ["c", "b", "a"]);

assert.equal(T.formatNumber(1234.5), "1,234.5");
assert.equal(T.escapeHtml(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#039;&amp;");
const words = { 0: "صفر دينار", 1: "واحد دينار", 12: "اثنا عشر دينار", 125.5: "مائة وخمسة وعشرون دينار وخمسمائة درهم", 2000: "ألفان دينار", 3500: "ثلاثة آلاف وخمسمائة دينار", 0.25: "مئتان وخمسون درهم", "-7": "سالب سبعة دينار" };
for (const [n, w] of Object.entries(words)) assert.equal(T.amountToWords(Number(n)), w, n);

const ids = new Set(Array.from({ length: 500 }, R.newId));
assert.equal(ids.size, 500);
assert.ok(R.nameTaken([{ id: "1", name: "شركة  النور" }], " شركة النور ") && !R.nameTaken([{ id: "1", name: "س" }], "س", "1"));
assert.equal(R.recalcLine({ quantity: "2", unitPrice: "", total: "" }, { unitPrice: "3.5" }).total, "7");
assert.equal(R.recalcLine({ quantity: "2", unitPrice: "3", total: "6" }, { total: "5" }).total, "5", "المجموع المكتوب يدويًا يبقى");
const contact = { transactions: [{ id: "1", amount: 5, note: "ن" }] };
assert.deepEqual(R.withTransaction(contact, { id: "1", amount: 7 }).transactions, [{ id: "1", amount: 7, note: "ن" }]);
assert.deepEqual(R.withTransaction(contact, { id: "2" }).transactions.map((x) => x.id), ["2", "1"]);

/* الدفعة في المشروع والوارد المقابل لها: معرّف واحد فلا تُحسب مرتين */
const pay = { id: "y", date: "2026-12-01", amount: 50, description: "د" }, project = { id: "p", customerName: "س", payments: [pay] };
assert.deepEqual(P.incomeEntry(project, pay), { id: "y", paymentId: "y", projectId: "p", date: "2026-12-01", customerName: "س", amount: 50, includeInIncome: true, description: "د" });
assert.equal(P.incomeEntry(project, { ...pay, includeInIncome: false }).includeInIncome, false);
assert.equal(P.projectSummary(project, [P.incomeEntry(project, pay)]).paid, 50);
assert.deepEqual(L.PROJECT_STATUSES.concat("؟").map(L.statusKey), ["new", "progress", "complete", "unknown"]);
console.log("basics tests: ok");
