/* كشف حساب العامل: الرصيد بعد كل حركة، تطابقه مع الكشف الجماعي، والأرقام بالصيغتين. */
const assert = require("node:assert/strict");
const W = require("../src/domain/workers.js");
const { createWorkerStatementHtml, toArabicNumber } = require("../src/reports/worker-statement.js");

const evil = "<img src=x onerror=alert(1)>";
const worker = {
  id: "w", name: evil, phone: "0925551234",
  transactions: [
    { id: "4", type: "debit", amount: 2000.25, date: "2026-12-11" },
    { id: "3", type: "credit", amount: 1250, date: "2026-12-04", note: "أجرة 6 أيام" },
    { id: "1", type: "credit", amount: 350.5, date: "2026-10-30", opening: true },
    { id: "2", type: "debit", amount: 1500, date: "2026-11-10" },
  ],
};
const all = W.workerStatement(worker);
assert.deepEqual(all.rows.map((r) => r.balance), [350.5, -1149.5, 100.5, -1899.75]);
assert.deepEqual(all.rows.map((r) => r.kind), ["opening", "pay", "add", "pay"]);
assert.equal(all.final, W.workerBalance(worker), "النهائي = الرصيد الحالي");

// أي فترة تطابق الكشف الجماعي، بما فيها فترة يقع داخلها الرصيد الافتتاحي
for (const [a, b] of [["2026-12-01", "2026-12-31"], ["2026-10-01", "2026-10-31"], ["2026-01-01", "2026-12-31"]]) {
  const st = W.workerStatement(worker, a, b), row = W.periodSheet([worker], a, b).rows[0];
  assert.deepEqual([st.previous, st.added, st.paid, st.final], [row.previous, row.added, row.paid, row.final], a);
}
assert.equal(W.workerStatement({ name: "x" }).final, 0);

// الأرقام: كل مبلغ وتاريخ بالعربية والإنجليزية
assert.equal(toArabicNumber("1,250.5"), "١٬٢٥٠٫٥");
const html = createWorkerStatementHtml({ worker, statement: all, finalWords: "عليه ألف", companyName: evil, companyDesc: "وصف", logoUrl: "x.png", today: "2026-12-17" });
for (const t of ["٢٬٠٠٠٫٢٥", "2,000.25", "١٬٨٩٩٫٧٥", "1,899.75", "١١/١٢/٢٠٢٦", "11/12/2026", "٠٩٢٥٥٥١٢٣٤", "0925551234", "أجرة ٦ أيام", "أجرة 6 أيام", "الباقي عليه للشركة", "وصف"])
  assert.ok(html.includes(t), t);
assert.ok(!html.includes(evil) && !/NaN|undefined|Infinity/.test(html));
assert.ok(createWorkerStatementHtml({ worker: { name: "x" }, statement: W.workerStatement({}), companyName: "ش", logoUrl: "", today: "2026-12-17" }).includes("لا توجد حركات"));
console.log("worker-statement tests: ok");
