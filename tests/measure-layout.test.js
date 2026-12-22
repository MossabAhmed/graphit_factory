/* انحدار: في الهاتف كانت تسمية «اسم العامل» تلتف على سطرين فينزل حقلها تحت حقل «تاريخ الكيل». */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const app = read("src/pages/project-measure.js");
const css = read("styles.css");

assert.ok(app.includes('className: "measure-head"'), "صف الاسم والتاريخ له تنسيقه");
assert.match(css, /\.measure-head \{[^}]*align-items: end/, "الحقلان على خط واحد مهما طالت التسمية");
assert.match(css, /\.measure-head input \{[^}]*height:/, "ارتفاع واحد للحقلين");
assert.match(css, /max-width: 479px\) \{ \.measure-hint \{ display: none/, "التوضيح لا يلتف على الهاتف");
assert.match(css, /\.measure-when \{[^}]*white-space: nowrap/, "تاريخ الكيل المحفوظ لا ينكسر");
/* انحدار: حشوة .fk-in ألغت مكان أيقونة البحث فظهرت فوق النص (العمال والفواتير) */
assert.ok(css.indexOf(".fk-in.pr-9, .fk-in.pr-8 {") > css.indexOf(".fk-in {"), "مكان الأيقونة محجوز بعد التنسيق العام");
console.log("measure-layout tests: ok");
