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
console.log("print-reports tests: ok");
