const assert = require("node:assert/strict");
const B = require("../src/domain/backup.js");
const COLS = ["projects", "invoices", "expenses", "income", "inventory", "customers", "suppliers", "workers", "attendance", "personalLog"];
const empty = () => Object.fromEntries(COLS.map((c) => [c, []]));
const mk = (over = {}) => ({ schemaVersion: 1, exportedAt: "x", collections: { ...empty(), ...over } });

// نسخة سليمة
assert.deepEqual(B.validateBackup(mk(), COLS).errors, []);
// أخطاء قديمة بقيت
assert.ok(B.validateBackup(null, COLS).errors.length);
assert.ok(B.validateBackup({ schemaVersion: 2, collections: {} }, COLS).errors.length);
assert.ok(B.validateBackup(mk({ expenses: [{ id: "e1", amount: -1 }] }), COLS).errors[0].includes("موجبًا"));
assert.ok(B.validateBackup(mk({ expenses: [{ id: "e1", amount: 1 }, { id: "e1", amount: 2 }] }), COLS).errors[0].includes("مكرر"));
assert.ok(B.validateBackup(mk({ projects: [{ id: "p", payments: [{ amount: 0 }] }] }), COLS).errors[0].includes("دفعة"));
assert.ok(B.validateBackup(mk({ projects: [{ id: "a", invoiceSerial: 1 }, { id: "b", invoiceSerial: 1 }] }), COLS).errors[0].includes("مكررة"));
// أخطاء جديدة
assert.ok(B.validateBackup(mk({ projects: [{ id: "p", measurements: [{ totalAmount: -5 }] }] }), COLS).errors[0].includes("كيل"));
assert.ok(B.validateBackup(mk({ projects: [{ id: "p", waivedAmount: -1 }] }), COLS).errors[0].includes("التغاضي"));
assert.ok(B.validateBackup(mk({ suppliers: [{ id: "s", transactions: [{ id: "t", amount: 5, allocations: [{ invoiceId: "i", amount: -2 }] }] }] }), COLS).errors[0].includes("توزيع"));
assert.ok(B.validateBackup(mk({ projects: [{ id: "p", measurements: [{ totalAmount: 0 }] }] }), COLS).errors.length === 0, "كيل بقيمة صفر مقبول");
// تحذيرات الارتباط لا تمنع
const w = B.validateBackup(mk({ income: [{ id: "i", amount: 5, projectId: "ghost" }] }), COLS);
assert.deepEqual(w.errors, []);
assert.equal(w.warnings.length, 1);

// الخطة: جديد / محدّث / بلا تغيير، وتجاهل ترتيب الحقول
const current = { ...empty(), expenses: [{ id: "e1", amount: 5, note: "a" }, { id: "e2", amount: 7 }], projects: [{ id: "p1", invoiceSerial: 4, name: "x" }] };
const incoming = mk({
  expenses: [{ note: "a", amount: 5, id: "e1" }, { id: "e2", amount: 8 }, { id: "e3", amount: 1 }],
  projects: [{ id: "p1", name: "y" }],
});
const plan = B.planImport(incoming, current, COLS);
assert.deepEqual([plan.added, plan.updated, plan.unchanged], [1, 2, 1]);
assert.equal(plan.changes.length, 3, "لا يُرسل إلا الجديد والمتغير");
const p1 = plan.changes.find((c) => c.record.id === "p1").record;
assert.equal(p1.invoiceSerial, 4, "رقم الفاتورة الحالي يُحفظ إن غاب من النسخة");
assert.equal(B.planImport(incoming, { ...empty(), ...JSON.parse(JSON.stringify(incoming.collections)) }, COLS).changes.length, 0, "استيراد النسخة نفسها لا يغيّر شيئًا");

// الدفعات
assert.deepEqual(B.chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
assert.equal(B.chunk([], 200).length, 0);
assert.equal(B.chunk(new Array(1203).fill(0), 200).length, 7);
console.log("backup-import tests: ok");
