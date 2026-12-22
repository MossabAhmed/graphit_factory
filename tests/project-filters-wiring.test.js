/* يتأكد أن لوحة التحكم وصفحة المشاريع يستخدمان تعريف الفلاتر نفسه. */
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const dashboard = read("src/pages/dashboard.js"), projects = read("src/pages/projects.js");

assert.ok(projects.includes("[FD.projects.FILTER_ALL, ...PROJECT_STATUSES, FD.projects.FILTER_SETTLED, FD.projects.FILTER_OPEN]"));
for (const page of [dashboard, projects]) assert.ok(page.includes("FD.projects.matchesProjectFilter("), "التعريف نفسه في الشاشتين");
// زر «عرض الكل» يفتح الفلتر المطابق لا «مكتمل» العام
assert.ok(dashboard.includes("list: doneOpen, status: FD.projects.FILTER_OPEN") && dashboard.includes("list: doneSettled, status: FD.projects.FILTER_SETTLED"));
// الفلتر القادم من اللوحة يُقبل فقط إن كان ضمن القائمة
assert.ok(projects.includes("PROJECT_FILTERS.includes("));
console.log("project-filters-wiring tests: ok");
