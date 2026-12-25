/* انحدار: كان الموقع والهاتف والملاحظات واسم العميل تُحفظ أثناء الكتابة، وكمية المخزون مع كل ضغطة، فيمتلئ سجل التغييرات. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const app = read("src/pages/project-window.js"), modal = read("src/ui/modal.js"), stock = read("src/pages/inventory.js"), kit = read("src/ui/form-kit.js");

assert.ok(!/setTimeout/.test(app + stock), "لا مؤقت يحفظ أثناء الكتابة");
assert.ok(app.includes("h(formKit.DraftBar") && read("src/ui/contact-card.js").includes("h(DraftBar"), "شريط حفظ للمشروع وآخر للعميل والمورد");
for (const k of ["location", "phone", "notes"]) assert.ok(app.includes("editDraft({ " + k + ": "), "مسودة: " + k);
assert.ok(!stock.includes("onBlur"), "كمية المخزون لا تُحفظ عند الخروج من الحقل");
assert.ok(/SAVE\.hasDraft\(\) \? setAsking\(true\) : (onClose|finishClose)\(\)/.test(modal), "كل طرق إغلاق النافذة تسأل عن غير المحفوظ");

// الأرقام العربية والفواصل من لوحة المفاتيح
const ctx = { FactoryDomain: { money: require("../src/domain/money.js") } };
new Function("window", kit)(ctx);
const n = ctx.FactoryUI.cleanNumber;
assert.deepEqual(["١٢٥٫٥", "1,250", "12.5.3", "-5", "abc", null].map(n), ["125.5", "1250", "12.53", "5", "", ""]);
console.log("no-autosave tests: ok");
