/* انحدار: كان التصميم يقفز عند الانتقال بين التبويبات (شريط تمرير يظهر ويختفي، وحركات متداخلة تترك الصفحة فارغة). */
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const css = read("styles.css"), ch = read("src/ui/changes-page.js");

assert.match(css, /html \{\s*scrollbar-gutter: stable;/, "مكان شريط التمرير محجوز");
assert.match(css, /\.app-main \{ overflow-x: clip; \}/);
assert.ok(!/\.tab-view \.(grid|divide-y)/.test(css), "لا حركة للبطاقات الداخلية");
assert.match(css, /@keyframes tab-fade \{ from \{ opacity: 0; \} to \{ opacity: 1; \} \}/, "شفافية فقط بلا إزاحة");
assert.match(read("src/app/hooks.js"), /useLayoutEffect\(\(\) => \{\s*try \{\s*if \("scrollRestoration"/, "العودة لأعلى الصفحة قبل الرسم");

// سجل التغييرات: ترقيم صفحات بالمكوّن نفسه، والتقسيم في قاعدة البيانات
assert.ok(ch.includes("h(Pager, { pg: data.pg") && !ch.includes("تحميل الأقدم"));
assert.match(read("src/data/store.js"), /count: "exact"[\s\S]*\.range\(offset, offset \+ limit - 1\)/);
console.log("tab-stability tests: ok");
