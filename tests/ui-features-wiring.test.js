/* يتأكد من ربط ألوان الموردين والظهور التدريجي والسداد العام الموزَّع في الأقسام وstyles.css. */
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const css = read("styles.css"), app = read("src/app/company-app.js"), invoices = read("src/pages/invoices.js");

// الظهور التدريجي: غلاف لكل الأقسام عدا لوحة التحكم (لها تحريكها الخاص)، وCSS يحترم تقليل الحركة
assert.ok(app.includes('className: "tab-view"'));
assert.ok(css.includes(".tab-view > * > *") && css.includes("@keyframes tab-in"));
assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.tab-view/);
assert.ok(!/\.tab-view[^{]*\{[^}]*animation:[^}]*infinite/.test(css), "لا حركة لا نهائية");

// ألوان الموردين: خريطة من كل الفواتير (لا تتغير بالتصفية)، شريط للصف، ولون لكل رقم من 0 إلى 15
assert.ok(invoices.includes("supplierColorMap(invoices)"));
assert.ok(/"--edge": supplierColor\(\w+\.supplierName\)/.test(invoices), "حافة بطاقة الفاتورة بلون المورد");
for (let i = 0; i < 16; i++) assert.ok(css.includes("--sup-" + i + ":"), "اللون " + i);
assert.ok((css.match(/:root\[data-theme="dark"\] \{\s*--sup-0/g) || []).length === 1, "نسخة مظلمة للألوان");

// السداد العام: اختيار المشاريع المكتملة فقط ومعاينة
const card = read("src/ui/contact-card.js");
assert.ok(card.includes("P.payableProjects(contact, projects, income)"));
assert.ok(card.includes("gp-option") && css.includes(".gp-option.is-selected"));
console.log("ui-features-wiring tests: ok");