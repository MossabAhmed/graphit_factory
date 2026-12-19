/* الشريط الجانبي: قائمة الثلاث نقاط على الشاشات المتوسطة، بلا نصوص توضيحية، ويبقى ظاهرًا من 480px. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const app = read("app.js");
const css = read("styles.css");

// قائمة الثلاث نقاط تضم العناصر الخمسة (داخل كتلة القائمة فقط)
const menuStart = app.indexOf('role: "menu"');
const menuEnd = app.indexOf('className: "side-toggle"', menuStart);
assert.ok(menuStart > 0 && menuEnd > menuStart, "كتلة القائمة موجودة");
const menuBlock = app.slice(menuStart, menuEnd);
assert.equal((menuBlock.match(/__menuItem\(/g) || []).length, 5, "خمسة عناصر");
for (const label of ["الوضع الفاتح", "الوضع الليلي", "تقرير Excel (ملخص)", "نسخة احتياطية كاملة (JSON)", "استيراد نسخة JSON", "بيانات الشركة"]) {
  assert.ok(menuBlock.includes(label), "عنصر القائمة: " + label);
}
assert.ok(app.includes('className: "side-more"') && app.includes('role: "menu"'));
// النصوص التوضيحية ورمز الشركة حُذفت من الشريط (والمعلومة صارت تلميحًا عند التمرير)
assert.ok(!app.includes("الاستيراد يدمج البيانات ويحدّث السجلات ذات المعرف نفسه."), "حُذف النص التوضيحي");
assert.ok(!app.includes("نسخة JSON تحفظ بيانات التطبيق وحقولها"), "حُذف النص التوضيحي");
assert.ok(!app.includes("رمز مشاركة الشركة"), "حُذف رمز الشركة");
assert.ok(!app.includes('"تسجيل الخروج (",'), "بريد المستخدم لم يعد جزءًا من نص الزر");
assert.ok(app.includes('title: t, className: "side-logout"'), "البريد صار تلميحًا للزر");
// نقطة التحويل: الشريط الجانبي ظاهر من 480px، والشريط السفلي لما دون ذلك فقط
assert.match(css, /@media \(min-width: 480px\) and \(max-width: 639px\)\s*\{[^}]*\.app-sidebar \{ display: flex !important; \}/);
assert.match(css, /\.mobile-bottom-nav, \.mobile-more-menu, \.mobile-header-card \{ display: none !important; \}/);
assert.match(css, /@media \(max-width: 1023px\)\s*\{[^}]*\.side-actions-full \{ display: none; \}/);
for (const cls of ["mobile-more-menu", "mobile-header-card", "app-main"]) assert.ok(app.includes(cls), cls);
// تصميم ديسمبر 2026: التبويبات في ملفها، والخلفية المنزلقة تعتمد ارتفاعًا واحدًا للصفوف، وطي الشريط يُحفظ
const nav = read("src/ui/side-nav.js");
assert.ok(read("index.html").includes("src/ui/side-nav.js") && app.includes("React.createElement(__SideNav"));
assert.ok(nav.includes('"aria-current"') && nav.includes('"--i"'));
assert.match(css, /\.side-link \{[^}]*height: var\(--h\)/);
assert.ok(app.includes("factory_side_collapsed") && css.includes(".app-sidebar.is-collapsed"));
console.log("sidebar-wiring tests: ok");