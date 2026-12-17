/* هوية الشركة: القيم الافتراضية، رفض الشعارات غير الآمنة، وعدم بقاء اسم أو شعار مكتوب يدويًا في الواجهة. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("../src/domain/company.js");
const png = "data:image/png;base64,iVBORw0KGgo=";

assert.deepEqual(C.profileOf(null), { name: C.DEFAULT_NAME, desc: "", logo: "" });
assert.equal(C.profileOf({ name: "   " }).name, C.DEFAULT_NAME);
assert.deepEqual(C.companyRecord({ name: " شركة  النور ", desc: "دهانات", logo: png }), { id: C.COMPANY_ID, name: "شركة النور", desc: "دهانات", logo: png });
for (const bad of ["http://x/y.png", "javascript:alert(1)", "data:image/svg+xml;base64,AAAA", png + '" onerror="x', "data:image/png;base64," + "A".repeat(C.MAX_LOGO)])
  assert.equal(C.validLogo(bad), "", bad.slice(0, 40));
assert.equal(C.findRecord([{ id: "invoice-counter" }]), null);

const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
assert.ok(!app.includes(C.DEFAULT_NAME) && !app.includes(C.DEFAULT_LOGO), "الاسم والشعار من company.js فقط");
assert.equal((app.match(/companyName: __brand\.name, companyDesc: __brand\.desc/g) || []).length, 5, "كل المطبوعات الخمس");
console.log("company tests: ok");
