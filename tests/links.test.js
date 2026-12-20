/* ربط المشاريع والواردات بالعملاء: المزامنة عند تغيير الاسم، وفحص الروابط المكسورة. */
const assert = require("node:assert/strict");
const P = require("../src/domain/projects.js");
const L = require("../src/domain/links.js");
const CH = require("../src/domain/changes.js");
const done = (id, o) => ({ id, status: "مكتمل", measurements: [{ id: "m" + id, totalAmount: 100 }], payments: [], ...o });
const ali = { id: "c1", name: "علي", phone: "091", transactions: [] };
const projects = [done("a", { customerId: "c1", customerName: "علي", phone: "091" }), done("b", { customerName: " علي ", phone: "092" }), done("x", { customerId: "gone", customerName: "محذوف" })];
const income = [{ id: "i1", customerName: "علي", amount: 30 }, { id: "i2", projectId: "a", paymentId: "i2", customerName: "اسم قديم", amount: 10 }];

// ربط الاسم القديم يتجاهل الفراغات، ومعرّف عميل آخر لا يُطابق بالاسم أبدًا
assert.deepEqual(P.customerProjects(ali, projects).map((p) => p.id), ["a", "b"]);
assert.deepEqual(P.customerProjects(ali, [{ id: "z", customerId: "c2", customerName: "علي" }]), []);

// انحدار: تغيير اسم العميل كان يفصل عنه الواردات العامة القديمة (المربوطة بالاسم) فيرتفع المستحق عليه
const renamed = { ...ali, name: "علي محمد", phone: "094" };
const before = P.customerOutstanding(ali, projects, income).total;
const ops = L.customerSync(ali, renamed, projects, income);
const apply = (col, list) => list.map((x) => (ops.find((o) => o.collection === col && o.record.id === x.id) || { record: x }).record);
const P2 = apply("projects", projects), I2 = apply("income", income);
assert.equal(P.customerOutstanding(renamed, P2, I2).total, before, "المستحق لا يتغير بتغيير الاسم");
assert.deepEqual(P2.map((p) => [p.customerId, p.customerName, p.phone]), [["c1", "علي محمد", "094"], ["c1", "علي محمد", "092"], ["gone", "محذوف", undefined]]);
assert.deepEqual(L.customerSync(ali, { ...ali, notes: "جديد" }, projects, income), [], "ملاحظة العميل لا تلمس مشاريعه");
// الوارد يعرض اسم المشروع الحالي لا النسخة القديمة
assert.equal(P.allProjectIncome(P2, I2).find((x) => x.id === "i2").customerName, "علي محمد");

assert.deepEqual(L.supplierSync({ id: "s", name: "أ" }, { id: "s", name: "ب" }, [{ id: "1", supplierId: "s", supplierName: "أ" }, { id: "2", supplierName: "أ" }]).map((o) => [o.record.id, o.record.supplierName]), [["1", "ب"]]);

// الفحص: آمن / يدوي / مكرر، والمبلغ الغائب عن مستحقات العملاء
let r = L.check([ali], projects, income);
assert.deepEqual(r.fixes.map((f) => [f.kind, f.record.id, f.record.customerId]), [["link", "b", "c1"], ["income", "i1", "c1"]]);
assert.deepEqual(r.manual.map((m) => m.id), ["x"]);
assert.equal(r.lostAmount, 100);
assert.deepEqual(r.keys, ["link:b", "income:i1", "manual:x"]);
assert.equal(r.fixes[0].from, " علي ", "المعاينة تعرض الاسم المكتوب قبل الربط");
r = L.check([ali, { id: "c9", name: "علي " }], projects, income);
assert.equal(r.fixes.length, 0, "اسم مكرر: لا ربط تلقائي بالتخمين");
assert.deepEqual(r.duplicates, ["علي"]);
assert.equal(L.check([ali], [projects[0]], []).count, 0);

// سجل التغييرات: تغيير اسم العميل بطاقة واحدة بلا تكرار لكل مشروع
const row = (id, collection, b, a) => ({ id, tx: 1, changed_at: "t", action: "edit", collection, record_id: "r" + id, label: "", before: b, after: a });
const g = CH.group([row(1, "customers", { name: "علي" }, { name: "سالم" }), row(2, "projects", { customerName: "علي" }, { customerName: "سالم" }), row(3, "projects", { customerName: "علي", location: "أ" }, { customerName: "سالم", location: "ب" })]);
assert.deepEqual(g[0].entries.map((e) => e.id), [1, 3]);
// منع حذف المورد: قيد الفاتورة لا يُعدّ حركة ثانية
const SUP = require("../src/domain/suppliers.js");
assert.deepEqual(SUP.supplierDeleteBlockers({ id: "s" }, [{ id: "v", supplierId: "other" }]), []);
assert.deepEqual(SUP.supplierDeleteBlockers({ id: "s", transactions: [{ id: "d" }, { id: "m" }] }, [{ id: "v", supplierId: "s", debtTransactionId: "d" }]), ["1 فاتورة", "1 حركة في سجل الحساب"]);

console.log("links tests: ok");
