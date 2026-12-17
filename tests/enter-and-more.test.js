/* Enter لكل نموذج، السجل المختصر، قفل الحفظ، والرصيد اليدوي للمورد. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../src/domain/suppliers.js");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

// كل نموذج يستدعي submitOnEnter بمفتاح له زر واحد مطابق
for (const k of ["login", "quick-customer", "project", "project-payment", "item", "measure", "contact", "supplier-payment", "customer-payment", "contact-tx", "worker-info", "worker-tx", "personal", "inventory"]) {
  assert.equal(app.split('submitOnEnter(ev, "' + k + '")').length, 2, "معالج Enter: " + k);
  assert.equal(app.split('enter: "' + k + '"').length, 2, "زر Enter: " + k);
}

// submitOnEnter يضغط زر النموذج نفسه، ويتجاهل التكرار وما عالجه نموذج داخلي
const a = app.indexOf("function submitOnEnter"), b = app.indexOf("const __modalStack");
const submitOnEnter = new Function(app.slice(a, b) + "\nreturn submitOnEnter;")();
const btn = (key) => ({ textContent: "إضافة", getAttribute: () => key, n: 0, click() { this.n++; } });
const fire = (over, buttons) => submitOnEnter({ key: "Enter", target: { tagName: "INPUT" }, currentTarget: { querySelectorAll: () => buttons }, preventDefault() {}, ...over }, "outer");
let inner = btn("inner"), outer = btn("outer");
fire({}, [inner, outer]);
assert.deepEqual([inner.n, outer.n], [0, 1]);
fire({ repeat: true }, [inner, outer]);
fire({ defaultPrevented: true }, [inner, outer]);
assert.equal(outer.n, 1);

// السجل: 7 ثم المزيد، وقفل الحفظ، والتحديث على أحدث نسخة
assert.ok(app.includes("const __MORE_STEP = 7;"));
assert.equal((app.match(/createElement\(MoreBar/g) || []).length, 3, "العامل، حركات الجهة، الفواتير الآجلة");
assert.equal((app.match(/= __useLock\(/g) || []).length, 4, "الفاتورة والوارد والمشروع وبيانات الشركة");
assert.ok(app.includes("M.record.__update(cur)"), "حركات العامل تُبنى على أحدث سجل");

// الرصيد اليدوي: لا يتأثر بالفواتير ولا السداد، والإجمالي = الفواتير + اليدوي − السداد
const invoices = [1, 2].map((i) => ({ id: "i" + i, supplierId: "s", amount: 100, date: "2026-01-0" + i, debtTransactionId: "d" + i }));
const base = [
  { id: "d1", type: "debit", amount: 100 },
  { id: "d2", type: "debit", amount: 100 },
  { id: "p", type: "credit", amount: 100, supplierPayment: true, allocations: [{ invoiceId: "i1", amount: 100 }] },
];
let st = S.supplierStatement({ id: "s", transactions: base }, invoices);
assert.equal(st.manualNet, 0);
assert.equal(st.owed, 100);
st = S.supplierStatement({ id: "s", transactions: [...base, { id: "m1", type: "debit", amount: 50 }, { id: "m2", type: "credit", amount: 20 }] }, invoices);
assert.equal(st.manualNet, 30);
assert.equal(st.owed, 130);

console.log("enter-and-more tests: ok");
