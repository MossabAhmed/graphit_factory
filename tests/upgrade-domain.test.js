/* وحدات ترقية ديسمبر 2026: الدمج، الفترات، التنبيهات، البحث، الاستيراد، وسجل التغييرات. */
const assert = require("node:assert/strict");
const M = require("../src/domain/merge.js"), P = require("../src/domain/period.js"), A = require("../src/domain/attention.js");
const S = require("../src/domain/search.js"), I = require("../src/domain/importer.js"), C = require("../src/domain/changes.js");
const money = require("../src/domain/suppliers.js");

/* ===== الدمج ===== */
const base = { id: "p", notes: "أ", status: "جديد", measurements: [{ id: "m1", t: 1 }, { id: "m2", t: 2 }] };
// جهازان يضيف كل منهما كيلًا: يبقى الاثنان
let r = M.merge(base, { ...base, measurements: [{ id: "mine", t: 9 }, ...base.measurements] }, { ...base, measurements: [{ id: "other", t: 8 }, ...base.measurements] });
assert.deepEqual(r.measurements.map((x) => x.id).sort(), ["m1", "m2", "mine", "other"]);
// أحذف m1 وهو يعدّل m2
r = M.merge(base, { ...base, measurements: [{ id: "m2", t: 2 }] }, { ...base, measurements: [{ id: "m1", t: 1 }, { id: "m2", t: 5 }] });
assert.deepEqual(r.measurements, [{ id: "m2", t: 5 }]);
// حُذف هناك ولم ألمسه: لا يعود. عدّلته أنا: لا يضيع تعديلي
assert.deepEqual(M.merge(base, { ...base, notes: "ب" }, { ...base, measurements: [{ id: "m1", t: 1 }] }).measurements, [{ id: "m1", t: 1 }]);
assert.equal(M.merge(base, { ...base, measurements: [{ id: "m1", t: 1 }, { id: "m2", t: 7 }] }, { ...base, measurements: [{ id: "m1", t: 1 }] }).measurements.length, 2);
// حقول مختلفة تبقى معًا، والحقل نفسه لآخر من حفظ
r = M.merge(base, { ...base, notes: "مني" }, { ...base, status: "مكتمل" });
assert.deepEqual([r.notes, r.status], ["مني", "مكتمل"]);
assert.equal(M.merge(base, { ...base, notes: "مني" }, { ...base, notes: "منه" }).notes, "مني");
// لا تغيير عند غيري: النتيجة هي تعديلي كما هو، وترتيب المفاتيح لا يهم
const mine = { ...base, notes: "x" };
assert.equal(M.merge(base, mine, { measurements: base.measurements, status: "جديد", notes: "أ", id: "p" }), mine);
// التراجع = دمج عكسي: يعيد المحذوف ويبقي ما أضيف بعده
const after = { ...base, measurements: [{ id: "m2", t: 2 }] };
r = M.merge(after, base, { ...after, measurements: [{ id: "new", t: 3 }, { id: "m2", t: 2 }] });
assert.deepEqual(r.measurements.map((x) => x.id).sort(), ["m1", "m2", "new"]);
// قوائم بلا معرّفات تُعامل كقيمة واحدة
assert.deepEqual(M.merge({ e: [1] }, { e: [1, 2] }, { e: [1, 3] }).e, [1, 2]);
// سجل قديم بلا القائمة أصلًا
assert.deepEqual(M.merge({ id: "p" }, { id: "p", payments: [{ id: "a" }] }, { id: "p", payments: [{ id: "b" }] }).payments.map((x) => x.id).sort(), ["a", "b"]);

/* ===== الفترات ===== */
assert.deepEqual(P.rangeOf("7d", "2026-03-03"), { from: "2026-02-25", to: "2026-03-03" });
assert.deepEqual(P.rangeOf("year", "2026-12-19"), { from: "2026-01-01", to: "2026-12-19" });
assert.deepEqual(P.rangeOf("custom", "2026-12-19", { from: "2026-12-10", to: "2026-12-01" }), { from: "2026-12-01", to: "2026-12-10" });
assert.ok(P.inRange("2026-12-10T22:15", { from: "2026-12-01", to: "2026-12-10" }), "تاريخ بساعة يُحسب بيومه");
const inv = [{ id: "c", date: "2026-12-02", amount: 100, type: "كهرباء" }, { id: "d", date: "2026-12-03", amount: 300, type: "أخرى", debtTransactionId: "t1" }];
const sup = [{ id: "s", name: "مورد", transactions: [{ id: "t1", type: "debit", amount: 300 }, { id: "t2", type: "credit", amount: 50, supplierPayment: true, date: "2026-12-05" }] }];
const exp = [{ id: "e", date: "2026-12-04", amount: 20, type: "نفط" }, { id: "e2", date: "2026-11-30", amount: 999, type: "نفط" }], inc = [{ id: "i", date: "2026-12-06", amount: 500 }];
const sum = P.summary({ range: { from: "2026-12-01", to: "2026-12-31" }, income: inc, expenses: exp, invoices: inv, suppliers: sup });
assert.deepEqual([sum.income, sum.expenses, sum.invoices, sum.paidInvoices, sum.net], [500, 20, 400, 150, 330]);
assert.equal(sum.paidInvoices, money.paidInvoicesForMonth(inv, sup, "2026-12"), "شهر كامل يطابق التقرير الشهري");
const ser = P.monthlySeries({ endMonth: "2026-02", count: 3, income: inc, expenses: [{ date: "2025-12-31", amount: 7 }] });
assert.deepEqual(ser.map((x) => x.month), ["2025-12", "2026-01", "2026-02"]);
assert.equal(ser[0].spent, 7);
assert.equal(P.monthlySeries({ endMonth: "2026-12", income: inc, expenses: exp, invoices: inv, suppliers: sup })[11].spent, 170);

/* ===== يحتاج انتباهك ===== */
const proj = (id, completedAt, paid, status = "مكتمل") => ({ id, customerName: id, status, completedAt, measurements: [{ id: "m", totalAmount: 100 }], payments: paid ? [{ id: id + "p", amount: paid }] : [] });
const at = A.build({
  projects: [proj("old", "2026-11-01", 40), proj("edge", "2026-11-19", 0), proj("fresh", "2026-12-18", 0), proj("paid", "2026-01-01", 100), proj("open", "2026-01-01", 0, "جديد")],
  inventory: [{ id: "a", name: "أ", quantity: 2, minThreshold: 5 }, { id: "b", name: "ب", quantity: 9, minThreshold: 5 }],
  workers: [{ id: "w", name: "ع", transactions: [{ id: "1", type: "credit", amount: 70 }] }], suppliers: sup, invoices: [{ ...inv[1], supplierId: "s", date: "2026-10-01" }], today: "2026-12-19", days: 30,
});
assert.deepEqual(at.overdueProjects.map((x) => [x.id, x.amount, x.age]), [["old", 60, 48], ["edge", 100, 30]]);
assert.equal(at.overdueInvoices.length, 1);
assert.deepEqual([at.lowStock.length, at.owedWorkers.length, at.totals.projects], [1, 1, 160]);
assert.equal(A.overdueDaysOf([]), 30);
assert.equal(A.overdueDaysOf([{ id: "app-settings", overdueDays: 45 }]), 45);
assert.equal(A.overdueDaysOf([{ id: "app-settings", overdueDays: -1 }]), 30);

/* ===== البحث ===== */
const idx = S.build({ projects: [{ id: "p1", customerName: "أحمد علي", location: "طرابلس", invoiceSerial: 1 }], workers: [{ id: "w", name: "سالم أحمد" }], invoices: [{ id: "v", supplierName: "النور", invoiceNumber: "12", date: "2026-01-01" }] });
assert.deepEqual(S.query(idx, "احمد").map((x) => x.id), ["p1", "w"], "الهمزة لا تمنع التطابق ومن يبدأ بالنص أولًا");
assert.equal(S.query(idx, "0000551")[0].id, "p1");
assert.equal(S.query(idx, "النور ١٢")[0].id, "v");
assert.deepEqual(S.query(idx, "  "), []);

/* ===== الاستيراد ===== */
let n = 0;
const newId = () => "n" + ++n;
const imp = I.parse({ kind: "inventory", newId, existing: [{ name: "جوتن" }], rows: [["تقرير"], ["المادة", "الكمية", "الوحدة", "الحد الأدنى"], ["تكس", "١٢٫٥", "كيس", ""], ["جوتن", 1], [], ["تكس", 3], ["كولة", "abc"], ["", 5]] });
assert.deepEqual(imp.rows.map((x) => x.error), ["", "موجود مسبقًا", "مكرر في الملف", "«الكمية» ليست رقمًا صحيحًا", "الاسم فارغ"]);
assert.deepEqual({ ...imp.rows[0].record, id: 0 }, { id: 0, name: "تكس", quantity: 12.5, unit: "كيس", minThreshold: 0 });
assert.equal(imp.rows[0].line, 3, "رقم السطر كما في Excel");
assert.ok(I.parse({ kind: "customers", newId, rows: [["x"]] }).fatal);
assert.deepEqual(I.parse({ kind: "customers", newId, rows: [["الاسم", "الهاتف"], ["علي", 910000000]] }).rows[0].record.transactions, []);
assert.ok(I.parse({ kind: "customers", newId, rows: I.template("customers") }).rows[0].error, "سطر المثال لا يُستورد");

/* ===== سجل التغييرات ===== */
const row = (o) => ({ id: 1, tx: 5, changed_at: "t", user_email: "a@b", label: "زبون", before: null, after: null, ...o });
let d = C.describe(row({ action: "edit", collection: "projects", record_id: "p", before: { measurements: [], status: "جديد" }, after: { measurements: [{ id: "m", workerName: "سعيد", totalAmount: 70, date: "2026-12-05" }], status: "مكتمل" } }));
assert.equal(d.title, "تعديل مشروع: زبون");
assert.deepEqual(d.lines.map((l) => l.text), ["أُضيف كيل سعيد: 70 بتاريخ 2026-12-05", "الحالة: من «جديد» إلى «مكتمل»"]);
d = C.describe(row({ action: "edit", collection: "workers", record_id: "w", before: { transactions: [{ id: "1", type: "debit", amount: 50 }] }, after: { transactions: [{ id: "1", type: "debit", amount: 80 }] } }));
assert.deepEqual(d.lines.map((l) => l.text), ["عُدّل من «صرف للعامل 50» إلى «صرف للعامل 80»"]);
d = C.describe(row({ action: "delete", collection: "invoices", record_id: "i", before: { amount: 1500, supplierName: "النور", items: [{ name: "اسمنت", quantity: 2, unit: "كيس", total: 10 }] } }));
assert.ok(d.lines.some((l) => l.text === "المبلغ: 1,500") && d.lines.some((l) => l.text.includes("اسمنت")));
// دفعة واحدة = بطاقة واحدة بسطر واحد، وفاتورة آجلة لا تكرر قيد المورد
let g = C.group([
  row({ action: "add", collection: "income", record_id: "pay1", after: { amount: 5 } }),
  row({ action: "edit", collection: "projects", record_id: "p", before: { payments: [] }, after: { payments: [{ id: "pay1", amount: 5 }] } }),
  row({ tx: 6, action: "add", collection: "invoices", record_id: "i", after: { amount: 9 } }),
  row({ tx: 6, action: "edit", collection: "suppliers", record_id: "s", before: { transactions: [] }, after: { transactions: [{ id: "t", type: "debit", amount: 9, note: "فاتورة #3" }] } }),
]);
assert.deepEqual(g.map((x) => x.entries.map((e) => e.collection)), [["projects"], ["invoices"]]);
// قيم غريبة لا تُسقط الصفحة
C.group([row({ action: "edit", collection: "؟", record_id: "x", before: { a: 1 }, after: { items: null } }), row({ action: "add", collection: "meta", record_id: "company-profile", after: {} })]);
console.log("upgrade-domain tests: ok");
