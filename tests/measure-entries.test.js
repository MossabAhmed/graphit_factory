/* انحدار: بند كيل ينقصه الاسم أو السعر كان يُحذف عند الحفظ بلا رسالة. */
const assert = require("node:assert/strict");
const { measureEntries } = require("../src/domain/projects.js");
const line = (label, quantity, unitPrice, total) => ({ label, quantity, unitPrice, total });
const ok = line("تكس", "10", "100", "1000"), empty = line("", "", "", "");

assert.deepEqual(measureEntries([ok, empty]), { entries: [{ label: "تكس", quantity: 10, unitPrice: 100, total: 1000 }], error: null });
assert.equal(measureEntries([line(" مرمات ", "", "", "50")]).entries[0].label, "مرمات", "مجموع بلا كمية مقبول كما كان");
const err = (...lines) => { const r = measureEntries(lines); assert.deepEqual(r.entries, []); return [r.error.line, r.error.field]; };
assert.deepEqual(err(ok, line("", "5", "100", "500")), [1, "label"]);
assert.deepEqual(err(ok, line("  ", "", "", "500")), [1, "label"]);
assert.deepEqual(err(ok, line("جوتن", "5", "", "")), [1, "unitPrice"]);
assert.deepEqual(err(ok, line("جوتن", "", "", "")), [1, "quantity"]);
assert.deepEqual(err(ok, line("جوتن", "5", "0", "0")), [1, "total"]);
assert.deepEqual(err(empty), [0, "label"]);
assert.ok(measureEntries([ok, line("", "5", "1", "5")]).error.text.startsWith("البند 2 بلا اسم"));
console.log("measure-entries tests: ok");
