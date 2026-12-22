/* انحدار: كانت الفاصلة تُحذف من المبلغ فتصبح 100,5 = 1005 (في الحقول وفي استيراد Excel). */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../src/domain/money.js"), I = require("../src/domain/importer.js");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

const cases = {
  "100,5": "100.5", "12,5": "12.5", "12,50": "12.50", "0,250": "0.250", "1250,500": "1250.500", "١٢٫٥": "12.5", "١٢،٥": "12.5", "12.5": "12.5",
  "1,250": "1250", "1,250,000": "1250000", "1,250.5": "1250.5", "1.250,5": "1250.5", "1,250,000.75": "1250000.75", "١٬٢٥٠٫٥": "1250.5", "1.250.000": "1250000",
  "12,": "12.", ",5": ".5", "": "", abc: "", "-50": "50", "250 د.ل": "250.",
};
for (const [typed, want] of Object.entries(cases)) assert.equal(M.cleanNumber(typed), want, typed);

let n = 0;
const qty = (v) => { const r = I.parse({ kind: "inventory", rows: [["المادة", "الكمية"], ["س", v]], newId: () => "i" + n++ }).rows[0]; return r.error ? "خطأ" : r.record.quantity; };
assert.deepEqual(["12,5", "1,250", "1,250.5", "١٢٫٥", 7.25, "-3", "-3,5", "5 كيس"].map(qty), [12.5, 1250, 1250.5, 12.5, 7.25, "خطأ", "خطأ", "خطأ"]);

/* حقل type="number" يحذف الفاصلة قبل أن تصل إلى الكود: كل الأرقام عبر Amount */
for (const f of ["ui", "pages", "app"].flatMap((d) => fs.readdirSync(path.join(__dirname, "../src", d)).map((x) => "src/" + d + "/" + x)))
  assert.ok(!/type: "number"/.test(read(f)), f + ": استعمل Amount بدل type=number");
console.log("number-input tests: ok");
