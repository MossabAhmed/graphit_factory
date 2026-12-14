/* حسابات العمال والكشف الأسبوعي (الجمعة → الخميس). */
const assert = require("node:assert/strict");
const W = require("../src/domain/workers.js");

// الأسبوع: الجمعة إلى الخميس
assert.deepEqual(W.weekRange("2026-12-14"), { start: "2026-12-11", end: "2026-12-17" }); // الاثنين
assert.deepEqual(W.weekRange("2026-12-11"), { start: "2026-12-11", end: "2026-12-17" }); // الجمعة نفسها
assert.deepEqual(W.weekRange("2026-12-17"), { start: "2026-12-11", end: "2026-12-17" }); // الخميس
assert.deepEqual(W.weekRange("2026-12-18"), { start: "2026-12-18", end: "2026-12-24" });
assert.deepEqual(W.weekRange("2027-01-01"), { start: "2027-01-01", end: "2027-01-07" }); // عبر السنة
assert.equal(W.weekDays("2026-12-11").length, 7);

// الرصيد: إضافة تزيد ما له، الصرف ينقصه، والسالب = عليه
const ahmed = {
  id: "a",
  name: "أحمد",
  transactions: [
    { id: "1", type: "credit", amount: 200, date: "2026-12-05" },
    { id: "2", type: "credit", amount: 600, date: "2026-12-12" },
    { id: "3", type: "debit", amount: 100, date: "2026-12-13" },
    { id: "4", type: "debit", amount: 500, date: "2026-12-17" },
    { id: "5", type: "credit", amount: 50, date: "2026-12-18" }, // الأسبوع التالي
  ],
};
const ali = { id: "b", name: "علي", transactions: [{ id: "6", type: "debit", amount: 400, date: "2026-12-15" }, { id: "7", type: "credit", amount: 300, date: "2026-12-16" }] };
const idle = { id: "c", name: "سالم", transactions: [{ id: "8", type: "debit", amount: 150, date: "2026-11-01" }] };
assert.equal(W.workerBalance(ahmed), 250);
assert.equal(W.workerBalance(ahmed, "2026-12-11"), 200);
assert.equal(W.workerBalance(ali), -100);
assert.equal(W.balanceLabel(250), "له");
assert.equal(W.balanceLabel(-1), "عليه");
assert.equal(W.balanceLabel(0), "لا يوجد رصيد");
// مبلغ سالب أو غير رقمي لا يؤثر
assert.equal(W.workerBalance({ transactions: [{ type: "credit", amount: -5, date: "2026-01-01" }, { type: "debit", amount: "x", date: "2026-01-01" }] }), 0);

const att = [
  { workerId: "a", date: "2026-12-12", status: "حاضر" },
  { workerId: "a", date: "2026-12-13", status: "نصف يوم" },
  { workerId: "a", date: "2026-12-10", status: "حاضر" }, // الأسبوع السابق
];
const sheet = W.weeklySheet([ahmed, ali, idle], "2026-12-11", att);
assert.equal(sheet.end, "2026-12-17");
assert.equal(sheet.rows.length, 3, "كل العمال في الكشف حتى بلا حركة");
const r = Object.fromEntries(sheet.rows.map((x) => [x.id, x]));
assert.deepEqual([r.a.previous, r.a.added, r.a.paid, r.a.final], [200, 600, 600, 200]);
assert.deepEqual([r.a.present, r.a.half], [1, 1]);
assert.deepEqual([r.b.previous, r.b.added, r.b.paid, r.b.final], [0, 300, 400, -100]);
assert.deepEqual([r.c.previous, r.c.final, r.c.movements], [-150, -150, 0]);
assert.deepEqual(sheet.totals, { added: 900, paid: 1000, owedToWorkers: 200, owedByWorkers: 250 });
// التسلسل: نهائي هذا الأسبوع = سابق الأسبوع التالي
const next = W.weeklySheet([ahmed], "2026-12-18");
assert.equal(next.rows[0].previous, 200);
assert.equal(next.rows[0].final, 250);

assert.deepEqual(W.workersTotals([ahmed, ali, idle]), { owedToWorkers: 250, owedByWorkers: 250 });
// كشف الشهر وحركاته
assert.equal(W.monthEnd("2026-02"), "2026-02-28");
assert.equal(W.monthEnd("2026-12"), "2026-12-31");
const ms = W.monthlySheet([ahmed, ali, idle], "2026-12");
const mr = Object.fromEntries(ms.rows.map((x) => [x.id, x]));
assert.deepEqual([mr.a.previous, mr.a.added, mr.a.paid, mr.a.final], [0, 850, 600, 250]);
assert.deepEqual([mr.c.previous, mr.c.final], [-150, -150]);
const mv = W.monthMovements([ahmed, ali, idle], "2026-12");
assert.equal(mv.length, 7);
assert.equal(mv[0].date, "2026-12-05");
assert.equal(mv[0].worker, "أحمد");
console.log("workers tests: ok");
