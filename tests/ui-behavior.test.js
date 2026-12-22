/* يختبر منطق الواجهة الصغير (Enter للحفظ، قفل التمرير للنوافذ) بتشغيل src/ui/modal.js وحده. */
const assert = require("node:assert/strict");
const { load, read, list } = require("./helpers.js");

const bodyBg = { style: { overflow: "" } };
const modal = (env) => load("src/ui/modal.js", "FactoryParts", "modal", {}, env);
const ui = modal({ document: { body: bodyBg } });

function makeEvent({ key = "Enter", tag = "INPUT", buttons, shift = false, noEnter = false, composing = false }) {
  const calls = { prevented: false };
  return {
    calls,
    e: {
      key, shiftKey: shift, nativeEvent: { isComposing: composing },
      target: { tagName: tag, closest: (sel) => (noEnter && sel === "[data-no-enter]" ? {} : null) },
      currentTarget: { querySelectorAll: () => buttons },
      preventDefault: () => { calls.prevented = true; },
    },
  };
}
const btn = (text, disabled = false) => { const o = { textContent: text, disabled, clicked: 0, click() { o.clicked++; } }; return o; };

// Enter في حقل نص يضغط زر «حفظ …»
let add = btn(" + إضافة بند"), save = btn(" حفظ الفاتورة");
let t = makeEvent({ buttons: [add, save] });
ui.submitOnEnter(t.e, "حفظ الفاتورة");
assert.equal(save.clicked, 1);
assert.equal(add.clicked, 0);
assert.ok(t.calls.prevented);

// وضع التعديل: «حفظ تعديل الفاتورة» يعمل أيضًا (كان لا يعمل سابقًا)
save = btn(" حفظ تعديل الفاتورة");
t = makeEvent({ buttons: [btn("× حذف"), save] });
ui.submitOnEnter(t.e, "حفظ الفاتورة");
assert.equal(save.clicked, 1);

// Enter وهو على زر لا يحفظ ولا يلغي عمل الزر
save = btn("حفظ المصروف");
t = makeEvent({ tag: "BUTTON", buttons: [save] });
ui.submitOnEnter(t.e, "حفظ المصروف");
assert.equal(save.clicked, 0);
assert.equal(t.calls.prevented, false);

// textarea وShift+Enter وحقل البحث (data-no-enter) وكتابة IME لا تحفظ
for (const over of [{ tag: "TEXTAREA" }, { shift: true }, { noEnter: true }, { composing: true }, { key: "a" }]) {
  save = btn("حفظ الوارد");
  t = makeEvent({ buttons: [save], ...over });
  ui.submitOnEnter(t.e, "حفظ الوارد");
  assert.equal(save.clicked, 0, JSON.stringify(over));
}

// الزر المعطّل لا يُضغط (مبلغ فارغ)
save = btn("حفظ المصروف", true);
t = makeEvent({ buttons: [save] });
ui.submitOnEnter(t.e, "حفظ المصروف");
assert.equal(save.clicked, 0);

// قفل التمرير للنوافذ المتداخلة: يُعاد التمرير فقط بعد إغلاق آخر نافذة
bodyBg.style.overflow = "";
ui.lockScroll(); ui.lockScroll();
assert.equal(bodyBg.style.overflow, "hidden");
ui.unlockScroll();
assert.equal(bodyBg.style.overflow, "hidden", "ما زالت نافذة مفتوحة");
ui.unlockScroll();
assert.equal(bodyBg.style.overflow, "");

// عرض شريط التمرير يُعوَّض أثناء فتح النافذة ثم يعود كما كان
const body2 = { style: { overflow: "", paddingRight: "" } };
const ui2 = modal({ document: { body: body2, documentElement: { clientWidth: 1358, clientLeft: 0 } }, innerWidth: 1366 });
ui2.lockScroll();
assert.equal(body2.style.paddingRight, "8px");
ui2.unlockScroll();
assert.equal(body2.style.paddingRight, "");

// كل المطبوعات تمر من openPrint، والسداد الموزّع يُحفظ في عملية واحدة
const src = ["pages", "reports", "data", "app", "ui"].flatMap((d) => list("src/" + d)).map(read).join("\n");
assert.equal((src.match(/window\.open\(/g) || []).length, 1, "نافذة الطباعة تُفتح من مكان واحد");
assert.ok(read("src/reports/print.js").includes("if (printed || view.closed) return;"), "لا تُطبع أي ورقة مرتين");
const card = read("src/ui/contact-card.js");
assert.ok(card.includes("P.buildGeneralPayment(") && card.includes("onApplyBatch({ upserts: out.upserts }"));
assert.ok(read("src/ui/modal.js").includes("return portal("), "النوافذ تُرسم خارج .tab-view حتى لا ترث حركته");
const css = read("styles.css");
assert.ok(css.includes("--sidebar-border") && css.includes(".mobile-bottom-nav"), "الشريط له تباين وحدود ثابتة");

console.log("ui-behavior tests: ok");
