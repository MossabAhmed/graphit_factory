/* أرقام التقرير الشهري: تطابق التقرير السنوي، والمقارنة بالأيام نفسها، والعجز، والشهر الفارغ. */
const assert = require("node:assert/strict");
const M = require("../src/domain/month-report.js");
const { buildAnnualRows } = require("../src/finance/metrics.js");
const { createSpendReportHtml } = require("../src/reports/spend-report.js");

const suppliers = [{ id: "s", name: "<b>مورد</b>", transactions: [{ id: "t1", type: "debit", amount: 500, date: "2026-12-05" }, { id: "p1", type: "credit", supplierPayment: true, amount: 200, date: "2026-12-10", allocations: [{ invoiceId: "v1", amount: 200 }] }] }];
const invoices = [
  { id: "v1", type: "مواد خام", supplierId: "s", supplierName: "<b>مورد</b>", amount: 500, date: "2026-12-05", debtTransactionId: "t1" },
  { id: "v2", type: "كهرباء", supplierName: "", amount: 100.5, date: "2026-12-06" },
];
const expenses = [{ id: "e1", type: "نفط", amount: 300, date: "2026-12-02" }, { id: "e2", type: "نفط", amount: 100, date: "2026-11-02" }, { id: "e3", type: "رواتب", amount: 900, date: "2026-11-28" }, { id: "e4", type: "نوع محذوف", amount: 50, date: "2026-12-03" }];
const income = [{ id: "i1", customerName: "أحمد", amount: 1000, date: "2026-12-01" }, { id: "i2", customerName: "احمد", amount: 500, date: "2026-12-02" }];
const at = (month, today, extra) => M.build({ month, today, income, expenses, invoices, suppliers, ...extra });

const r = at("2026-12", "2026-12-20");
const year = buildAnnualRows({ year: "2026", invoices, expenses, income, suppliers })[11];
assert.deepEqual([r.current.income, r.current.expenses, r.current.paid, r.current.net, r.current.invoices], [year.income, year.expenses, year.paidInvoices, year.net, year.invoices], "التعريف نفسه في التقرير السنوي");
assert.deepEqual([r.current.cash, r.current.settled, r.current.credit], [100.5, 200, 500]);
assert.equal(r.uptoDay, 20);
assert.equal(r.before.expenses, 100, "رواتب يوم 28 لا تدخل في مقارنة تنتهي يوم 20");
assert.equal(at("2026-12", "2026-12-31").uptoDay, null, "آخر يوم: الشهر كامل");
assert.equal(at("2026-11", "2026-12-20").uptoDay, null, "شهر مضى يُقارن كاملًا");
assert.equal(r.expenseTypes.reduce((s, t) => s + t.total, 0), r.current.expenses, "لا يسقط نوع محذوف من القائمة");
assert.equal(r.days.reduce((s, d) => s + d.expenses + d.paid, 0), r.current.spent);
assert.equal(r.suppliers.find((s) => s.key === "s").owed, 300);
assert.deepEqual(r.incomeSources.map((s) => [s.total, s.count]), [[1500, 2]], "أحمد واحمد عميل واحد");
assert.equal(r.wall.expenses + r.wall.paid + r.wall.left, 100);
assert.equal(r.expenseWall.net, 1150);
for (const v of [[1, 1, 1], [0.1, 99.8, 0.1], [7, 0, 0]]) assert.equal(M.shares(v, v[0] + v[1] + v[2]).reduce((a, b) => a + b, 0), 100);

const loss = at("2026-11", "2026-12-20");
assert.deepEqual([loss.current.net, loss.wall.covered, loss.wall.left], [-1000, 0, 0]);
const empty = at("2025-01", "2026-12-20");
assert.deepEqual([empty.current.net, empty.expenseTypes.length, empty.largest.length, empty.wall.left], [0, 0, 0, 0]);

const html = createSpendReportHtml({ report: r, monthLabel: "ديسمبر", prevLabel: "نوفمبر", companyName: "شركة", logoUrl: "x", generatedAt: "اليوم" });
assert.ok(html.includes("&lt;b&gt;مورد") && !html.includes("<b>مورد"), "الأسماء مهرّبة");
assert.ok(!createSpendReportHtml({ report: empty, monthLabel: "", prevLabel: "نوفمبر", companyName: "", logoUrl: "", generatedAt: "" }).includes("NaN"));
console.log("month-report tests: ok");
