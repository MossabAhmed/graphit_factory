const assert = require("node:assert/strict");
const m = require("../src/domain/money.js");

// الخصم: الصافي = الإجمالي − الخصم، بتقريب ثلاث خانات
assert.deepEqual(m.applyDiscount(1000, 150.5), { grossAmount: 1000, discountAmount: 150.5, netAmount: 849.5 });
assert.equal(m.applyDiscount(0.3, 0.1).netAmount, 0.2, "لا فروق عشرية (0.3 − 0.1)");
assert.equal(m.applyDiscount(100.1, 0.2).netAmount, 99.9);
assert.equal(m.applyDiscount(500, 0).netAmount, 500);
assert.equal(m.applyDiscount("250", "50").netAmount, 200, "النصوص الرقمية تُقبل");

// التحقق من الأرقام
assert.equal(m.isPositive(1), true);
assert.equal(m.isPositive(0), false);
assert.equal(m.isPositive(-5), false);
assert.equal(m.isPositive("abc"), false);
assert.equal(m.isNonNegative(0), true);
assert.equal(m.isNonNegative(-0.001), false);

// مجموع بنود الفاتورة: يتجاهل البند بلا اسم أو بقيمة غير صالحة
assert.equal(
  m.itemsTotal([{ name: "أ", total: 5 }, { name: " ", total: 3 }, { name: "ب", total: "x" }, { name: "ج", total: "2.5" }], "name"),
  7.5,
);

assert.equal(m.monthKey("2026-03-15T10:00"), "2026-03");
assert.equal(m.monthKey(undefined), "");
assert.equal(m.normalizeName("  أحمد   علي "), m.normalizeName("أحمد علي"));
assert.equal(m.round3(1.00049), 1);
assert.equal(m.round3(0.1 + 0.2), 0.3);

console.log("money tests: ok");

// الجمع العائم والقيم السالبة (الخطوة 3)
{
  const M2 = require("../src/domain/money.js");
  const P2 = require("../src/domain/projects.js");
  const S2 = require("../src/domain/suppliers.js");
  const F2 = require("../src/finance/metrics.js");
  assert.equal(M2.positiveAmount(-5), 0);
  assert.equal(M2.positiveAmount("abc"), 0);
  assert.equal(M2.positiveAmount("2.5"), 2.5);
  const pr = { id: "p", status: "مكتمل", measurements: [{ totalAmount: 0.1 }, { totalAmount: 0.2 }], payments: [{ id: "x", amount: 0.3 }] };
  const sm = P2.projectSummary(pr, []);
  assert.equal(sm.cost, 0.3);
  assert.equal(sm.remaining, 0);
  assert.ok(sm.settled);
  // دفعة سالبة لا تزيد الباقي
  const neg = P2.projectSummary({ id: "q", status: "مكتمل", measurements: [{ totalAmount: 100 }], payments: [{ id: "z", amount: -50 }] }, []);
  assert.equal(neg.paid, 0);
  assert.equal(neg.remaining, 100);
  // حركة سالبة في حساب العميل لا تنعكس
  assert.equal(P2.ledgerBalance({ transactions: [{ type: "debit", amount: -40 }, { type: "debit", amount: 10 }] }), 10);
  // رصيد العميل بلا بقايا عائمة
  const co = P2.customerOutstanding({ id: "c", name: "a", transactions: [{ type: "debit", amount: 0.1 }, { type: "debit", amount: 0.2 }] }, [], []);
  assert.equal(co.total, 0.3);
  // المورد: باقٍ دقيق بعد سداد جزئي
  const sup = { id: "s", transactions: [{ id: "t1", type: "debit", amount: 0.3 }, { id: "t2", type: "credit", supplierPayment: true, amount: 0.1, allocations: [{ invoiceId: "i1", amount: 0.1 }] }] };
  const st = S2.supplierStatement(sup, [{ id: "i1", supplierId: "s", debtTransactionId: "t1", amount: 0.3, date: "2026-01-01" }]);
  assert.equal(st.invoiceDebt, 0.2);
  assert.equal(S2.allocatePayment({ id: "s", transactions: [] }, [{ id: "i1", supplierId: "s", debtTransactionId: "t1", amount: 0.3, date: "2026-01-01" }], -10).length, 0);
  // التقرير: مجاميع بلا بقايا، والسالب يُهمل
  const rows = F2.buildAnnualRows({ year: "2026", expenses: [{ date: "2026-01-01", amount: 0.1 }, { date: "2026-01-02", amount: 0.2 }, { date: "2026-01-03", amount: -9 }] });
  assert.equal(rows[0].expenses, 0.3);
  assert.equal(rows[0].net, -0.3);
  console.log("float/negative tests: ok");
}
