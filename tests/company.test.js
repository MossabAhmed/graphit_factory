/* هوية الشركة: القيم الافتراضية، رفض الشعارات غير الآمنة، وعدم بقاء اسم أو شعار مكتوب يدويًا في الواجهة. */
const assert = require("node:assert/strict");
const C = require("../src/domain/company.js");
const png = "data:image/png;base64,iVBORw0KGgo=";

assert.deepEqual(C.profileOf(null), { name: C.DEFAULT_NAME, desc: "", logo: "", address: C.DEFAULT_ADDRESS, contacts: C.DEFAULT_CONTACTS });
assert.equal(C.profileOf({ name: "   " }).name, C.DEFAULT_NAME);
assert.deepEqual(C.companyRecord({ name: " شركة  النور ", desc: "دهانات", logo: png, address: " طرابلس ", contacts: [] }), { id: C.COMPANY_ID, name: "شركة النور", desc: "دهانات", logo: png, address: "طرابلس", contacts: [] });
for (const bad of ["http://x/y.png", "javascript:alert(1)", "data:image/svg+xml;base64,AAAA", png + '" onerror="x', "data:image/png;base64," + "A".repeat(C.MAX_LOGO)])
  assert.equal(C.validLogo(bad), "", bad.slice(0, 40));
assert.equal(C.findRecord([{ id: "invoice-counter" }]), null);

// العنوان والهواتف: السجل القديم بلا الحقلين يأخذ الأصلي، والمحفوظ فارغًا يبقى فارغًا، والهاتف بلا رقم لا يُحفظ
assert.deepEqual(C.profileOf({ name: "س" }).contacts, C.DEFAULT_CONTACTS);
assert.equal(C.profileOf({ address: "" }).address, "");
assert.deepEqual(C.profileOf({ contacts: [{ name: " علي ", phone: "٠٩١ 123<b>" }, { name: "", phone: "092" }, { name: "بلا رقم", phone: "" }, null] }).contacts, [{ name: "علي", phone: "091 123" }, { name: "", phone: "092" }]);
assert.equal(C.profileOf({ contacts: Array.from({ length: 20 }, () => ({ name: "", phone: "1" })) }).contacts.length, C.MAX_CONTACTS);

const { read, list } = require("./helpers.js");
const app = ["app.js", ...["app", "data", "pages", "reports", "ui"].flatMap((d) => list("src/" + d))].map(read).join("\n");
assert.ok(!app.includes(C.DEFAULT_NAME) && !app.includes(C.DEFAULT_LOGO), "الاسم والشعار من company.js فقط");
assert.equal((app.match(/companyName: brandStore\.current\.name,\s*companyDesc: brandStore\.current\.desc/g) || []).length, 8, "كل المطبوعات الثماني");
assert.ok(!app.includes(C.DEFAULT_ADDRESS) && !app.includes(C.DEFAULT_CONTACTS[0].phone), "العنوان والهواتف من company.js فقط");
const { createProjectInvoiceHtml } = require("../src/reports/project-invoice.js");
const page = (o) => createProjectInvoiceHtml({ project: {}, summary: { cost: 0, waived: 0, paid: 0, remaining: 0, surplus: 0, advance: 0 }, net: 0, netWords: "", statusLabel: "", items: [], invoiceNumber: "1", today: "2026-12-22", companyName: "س", logoUrl: "x", ...o });
assert.ok(page({ address: "عنوان جديد", contacts: [{ name: "<b>سعد", phone: "0911" }] }).includes("عنوان جديد<br/>") && page({ contacts: [{ name: "<b>سعد", phone: "0911" }] }).includes("&lt;b&gt;سعد <bdi dir=\"ltr\">0911"));
assert.ok(!page({}).includes('class="company-sub"'), "بلا عنوان ولا هواتف لا يبقى سطر فارغ");
console.log("company tests: ok");
