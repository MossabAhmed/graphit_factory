/* قوالب الطباعة: الأعمدة المطلوبة، التهريب، والأرقام السالبة. */
const assert = require("node:assert/strict");
const W = require("../src/domain/workers.js");
const { createWorkersSheetHtml } = require("../src/reports/workers-sheet.js");
const { createProjectInvoiceHtml } = require("../src/reports/project-invoice.js");
const { createMonthlyReportHtml, groupByType } = require("../src/reports/monthly-report.js");
const { createAnnualReportHtml } = require("../src/reports/annual-report.js");
const { buildAnnualRows } = require("../src/finance/metrics.js");
const common = { companyName: "شركة", logoUrl: "x.jpeg", generatedAt: "اليوم" };
const evil = "<img src=x onerror=alert(1)>";

// كشوفات العمال: بلا «أيام العمل» ولا «التوقيع»
const workers = [{ id: "a", name: evil, transactions: [{ id: "1", type: "credit", amount: 300, date: "2026-12-12" }] }];
for (const kind of ["week", "month", "year"]) {
  const range = W.sheetRange(kind, "2026-12-16");
  const html = createWorkersSheetHtml({ kind, sheet: W.periodSheet(workers, range.start, range.end), periodLabel: "", ...common });
  assert.ok(!html.includes("أيام العمل") && !html.includes("التوقيع"), kind);
  assert.equal((html.match(/<th[ >]/g) || []).length, 6);
  assert.ok(html.includes("له 300") && !html.includes(evil) && html.includes("&lt;img"));
}

// كشف يوم معيّن أو فترة: العنوان والتاريخ، وحركة خارج المدة تدخل في الرصيد السابق فقط
const dayHtml = createWorkersSheetHtml({ kind: "custom", sheet: W.periodSheet(workers, "2026-12-12", "2026-12-12"), periodLabel: "", ...common });
assert.ok(dayHtml.includes("كشف العمال اليومي") && dayHtml.includes("اليوم<b>") && !dayHtml.includes("إلى <b>"));
const spanHtml = createWorkersSheetHtml({ kind: "custom", sheet: W.periodSheet(workers, "2026-12-10", "2026-12-14"), periodLabel: "", ...common });
assert.ok(spanHtml.includes("كشف العمال لفترة محددة") && spanHtml.includes("10/12/2026") && spanHtml.includes("14/12/2026"));
const after = W.periodSheet(workers, "2026-12-13", "2026-12-13").rows[0];
assert.deepEqual([after.previous, after.added, after.paid, after.final], [300, 0, 0, 300]);

// فاتورة المشروع: التوقيع باقٍ، والخصم يظهر فقط إن وُجد
const inv = (summary) => createProjectInvoiceHtml({ project: { customerName: evil, location: "" }, summary: { cost: 100, waived: 0, paid: 40, remaining: 60, surplus: 0, advance: 0, ...summary }, net: 100, netWords: "مئة دينار", statusLabel: "غير خالص", isSettled: false, items: [{ label: "بند", quantity: 2, unitPrice: 50, total: 100 }], invoiceNumber: "0000551", today: "2026-12-16", address: "", contacts: [], ...common });
assert.ok(inv({}).includes("التوقيع والختم") && inv({}).includes("0000551") && !inv({}).includes(evil));
assert.ok(!inv({}).includes("الخصم") && inv({ waived: 10 }).includes("الخصم"));
assert.ok(inv({ remaining: 0, surplus: 5 }).includes("رصيد للزبون"));

// الشهري: تجميع حسب النوع، والصافي السالب بإشارة معزولة الاتجاه
assert.deepEqual(groupByType([{ type: "أ", amount: 1 }, { type: "ب", amount: 5 }, { type: "أ", amount: 2 }]), [{ label: "ب", count: 1, total: 5 }, { label: "أ", count: 2, total: 3 }]);
const t = { income: 10, expenses: 30, invoices: 0, paidInvoices: 0, net: -20 };
const monthly = createMonthlyReportHtml({ monthLabel: "ديسمبر 2026", prevLabel: "نوفمبر", current: t, previous: { ...t, income: 0 }, incomeCount: 1, expenses: [{ type: evil, amount: 30 }], invoices: [], customers: Array.from({ length: 7 }, (_, i) => ({ name: "ز" + i, total: 10 })), suppliers: [], ...common });
assert.ok(monthly.includes('<bdi dir="ltr">−20</bdi>') && !monthly.includes(evil));
assert.ok(monthly.includes("آخرون (2)") && !/NaN|undefined|Infinity/.test(monthly));

// السنوي: 12 شهرًا وإجمالي، ويعمل لسنة بلا بيانات
const annual = createAnnualReportHtml({ year: 2026, rows: buildAnnualRows({ year: 2026, expenses: [{ amount: 50, date: "2026-03-01" }] }), ...common });
assert.equal((annual.match(/<tr class="(idle|loss|)"/g) || []).length, 12);
assert.ok(annual.includes("<svg") && annual.includes('class="loss"') && !/NaN|undefined|Infinity/.test(annual));
const empty = createAnnualReportHtml({ year: 2027, rows: buildAnnualRows({ year: 2027 }), ...common });
assert.ok(!empty.includes("<svg") && !/NaN|undefined|Infinity/.test(empty));
// كشف الفترة: أرقامه أرقام الشاشة نفسها، والسداد يدخل والآجلة لا تدخل، وخارج الفترة لا يظهر
const P = require("../src/domain/period.js");
const { createPeriodReportHtml } = require("../src/reports/period-report.js");
const range = { from: "2026-12-01", to: "2026-12-10" };
const data = {
  range,
  income: [{ date: "2026-12-01", amount: 500, customerName: evil }, { date: "2026-12-11", amount: 999 }],
  expenses: [{ date: "2026-12-10T23:00", amount: 40, type: "نفط" }],
  invoices: [{ date: "2026-12-05", amount: 100, type: "مواد خام" }, { date: "2026-12-06", amount: 300, type: "مواد بناء", debtTransactionId: "d" }],
  suppliers: [{ name: "مورد", transactions: [{ date: "2026-12-07", amount: 60, supplierPayment: true }, { date: "2026-12-07", amount: 300, type: "debit" }] }],
};
const st = P.statement(data);
assert.deepEqual([st.income, st.expenses, st.paidInvoices, st.creditTotal, st.net], [500, 40, 160, 300, 300]);
assert.deepEqual([st.incomeRows.length, st.expenseRows.length, st.paidRows.length, st.creditRows.length], [1, 1, 2, 1]);
// ديون الفترة: المكتمل داخلها فقط، والدفعة السابقة للفترة تُطرح، والزائد لا ينقص دين غيره. والعمال برصيدهم
const job = (id, completedAt, cost, paid, more) => ({ id, customerName: "ز" + id, status: "مكتمل", completedAt, measurements: [{ totalAmount: cost }], payments: paid ? [{ id: "p" + id, date: "2026-11-01", amount: paid }] : [], ...more });
const due = P.dues({
  range,
  projects: [job("a", "2026-12-02", 1000, 300, { waivedAmount: 50 }), job("b", "2026-12-10", 200, 500), job("c", "2026-12-11", 900, 0), job("d", "2026-12-03", 700, 0, { status: "قيد التنفيذ" })],
  income: [{ id: "x", projectId: "a", paymentId: "x", date: "2026-12-20", amount: 100 }],
  workers: [{ id: "w", name: "حسن", transactions: [{ id: "1", type: "credit", amount: 80, date: "2026-11-20" }, { id: "2", type: "credit", amount: 100, date: "2026-12-04" }, { id: "3", type: "debit", amount: 30, date: "2026-12-05" }] }, { id: "z", name: "بلا حركة", transactions: [] }],
  attendance: [{ workerId: "w", date: "2026-12-04", status: "حاضر" }],
});
assert.deepEqual([due.debts.rows.map((r) => r.id), due.debts.cost, due.debts.waived, due.debts.paid, due.debts.debt], [["a", "b"], 1200, 50, 900, 550]);
assert.deepEqual([due.staff.rows.length, due.staff.rows[0].previous, due.staff.added, due.staff.paid, due.staff.owedToWorkers, due.staff.rows[0].present], [1, 80, 100, 30, 150, 1]);
assert.ok(createPeriodReportHtml({ dues: P.dues({ range }), statement: st, range, days: 10, ...common }).includes("لم يكتمل مشروع"));
const full = createPeriodReportHtml({ dues: due, statement: st, range, days: 10, detailed: true, ...common });
assert.ok(full.includes("01/12/2026") && full.includes("سداد مورد") && !full.includes("999") && !full.includes(evil) && !/NaN|undefined|Infinity/.test(full));
const brief = createPeriodReportHtml({ dues: due, statement: st, range, days: 10, detailed: false, ...common });
assert.ok(!brief.includes("سداد مورد") && brief.includes("المصاريف حسب النوع"));
// تقرير المدير: المقارنة بالأيام نفسها للمدة الجارية، وبالكامل للمنتهية
assert.deepEqual(P.managerRange("month", "2026-03", "2026-03-30"), { range: { from: "2026-03-01", to: "2026-03-31" }, previous: { from: "2026-02-01", to: "2026-02-28" }, partial: true });
assert.deepEqual(P.managerRange("month", "2026-01", "2026-03-30").previous, { from: "2025-12-01", to: "2025-12-31" });
assert.deepEqual(P.managerRange("year", "2026", "2026-05-10").previous, { from: "2025-01-01", to: "2025-05-10" });
assert.deepEqual(P.managerRange("custom", { from: "2026-12-11", to: "2026-12-20" }, "2026-12-31").previous, { from: "2026-12-01", to: "2026-12-10" });
const { createManagerReportHtml } = require("../src/reports/period-report.js");
const boss = { kind: "year", label: "سنة 2026", statement: st, previous: P.summary({ range }), partial: false, dues: due, started: 2, customers: [{ name: evil, total: 5 }], suppliers: [], workers: { owedToWorkers: 150, owedByWorkers: 0 }, months: [{ label: "ديسمبر", income: 1, spent: 2 }], ...common };
const short = createManagerReportHtml(boss);
assert.ok(short.includes("تقرير المدير") && short.includes("وليس ربحًا") && short.includes("الأشهر") && !short.includes("الملحق") && !short.includes(evil) && !/NaN|undefined|Infinity/.test(short));
assert.ok(createManagerReportHtml({ ...boss, appendix: true }).includes("الملحق"));
console.log("print-reports tests: ok");
