/* الشريط الجانبي: قائمة الثلاث نقاط على الشاشات المتوسطة، بلا نصوص توضيحية، ويبقى ظاهرًا من 480px. */
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const css = read("styles.css"), sidebar = read("src/app/sidebar.js"), mobile = read("src/app/mobile.js"), app = read("src/app/company-app.js");

// الأدوات الخمس قائمة واحدة تُعرض في الشريط، وقائمة النقاط الثلاث، وقائمة الهاتف
const tools = app.slice(app.indexOf("const tools = ["), app.indexOf("const renderDashboard"));
assert.equal((tools.match(/label:/g) || []).length, 7, "ست أدوات واختصارات لوحة المفاتيح للحاسوب");
assert.ok(tools.includes("desktopOnly: true") && mobile.includes("!tool.desktopOnly"), "الاختصارات لا تظهر في قائمة الهاتف");
for (const label of ["الوضع الفاتح", "الوضع الليلي", "تقرير Excel (ملخص)", "نسخة احتياطية كاملة (JSON)", "استيراد نسخة JSON", "بيانات الشركة", "تثبيت التطبيق"]) assert.ok(tools.includes(label), label);
assert.equal((sidebar.match(/tools\.map\(/g) || []).length + (mobile.match(/tools(\.filter\(\(tool\) => !tool\.desktopOnly\))?\.map\(/g) || []).length, 3);
assert.ok(sidebar.includes('title: email, className: "side-logout"'), "البريد تلميح للزر لا جزء من نصه");
// نقطة التحويل: الشريط الجانبي ظاهر من 480px، والشريط السفلي لما دون ذلك فقط
assert.match(css, /@media \(min-width: 480px\) and \(max-width: 639px\)\s*\{[^}]*\.app-sidebar \{ display: flex !important; \}/);
assert.match(css, /\.mobile-bottom-nav, \.mobile-more-menu, \.mobile-header-card \{ display: none !important; \}/);
assert.match(css, /@media \(max-width: 1023px\)\s*\{[^}]*\.side-actions-full \{ display: none; \}/);
for (const cls of ["mobile-more-menu", "mobile-header-card", "app-main"]) assert.ok((app + mobile).includes(cls), cls);
// تصميم ديسمبر 2026: التبويبات في ملفها، والخلفية المنزلقة تعتمد ارتفاعًا واحدًا للصفوف، وطي الشريط يُحفظ
const nav = read("src/ui/side-nav.js");
assert.ok(read("index.html").includes("src/ui/side-nav.js") && sidebar.includes("h(SideNav"));
assert.ok(nav.includes('"aria-current"') && nav.includes('"--i"'));
assert.match(css, /\.side-link \{[^}]*height: var\(--h\)/);
assert.ok(sidebar.includes("factory_side_collapsed") && css.includes(".app-sidebar.is-collapsed"));
console.log("sidebar-wiring tests: ok");