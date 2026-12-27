/* عدّاد بضاعة المشروع، وأيقونات الأنواع. */
const assert = require("node:assert/strict");
const P = require("../src/domain/projects.js"), T = require("../src/domain/types.js"), C = require("../src/domain/changes.js");

const move = (direction, name, quantity, unit = "كيس", date = "2026-12-01") => ({ id: name + quantity + direction, direction, name, quantity, unit, date });
const items = [move("إرسال", "اسمنت", 10), move("إضافة", "اسمنت", 5, "كيس", "2026-12-20"), move("إرسال", "إسمنت", 2.5), move("مرتجع", "اسمنت", 4), move("إرسال", "اسمنت", 7, "لتر"), move("مرتجع", "تكس", 3)];
const copy = JSON.stringify(items), totals = P.goodsTotals(items), of = (n, u = "كيس") => totals.find((r) => r.key === P.goodsKey(n, u));
assert.equal(JSON.stringify(items), copy, "الحركات لا تتغير");
assert.deepEqual([of("اسمنت").sent, of("اسمنت").added, of("اسمنت").returned, of("اسمنت").net, of("اسمنت").moves], [12.5, 5, 4, 13.5, 4], "المرسل والمضاف يُجمعان والمرتجع يُخصم");
assert.equal(of("اسمنت", "لتر").net, 7, "وحدة أخرى عدّاد آخر");
assert.equal(of("تكس").net, -3, "مرتجع أكثر من المرسل يظهر سالبًا ولا يُخفى");
assert.equal(totals[0].name, "اسمنت", "الأحدث حركة أولًا");
assert.deepEqual(P.goodsTotals(), []);
assert.equal(P.goodsTotals([{ name: "قديم", quantity: "2" }])[0].net, 2, "سجل قديم بلا اتجاه يُعدّ إرسالًا");
assert.equal(P.projectCost({ items, measurements: [] }), 0, "البضاعة لا تدخل في التكلفة");

const png = "data:image/png;base64,AAAA", other = "data:image/webp;base64,BBBB";
let r = T.add("expenses", null, "صيانة", [], png);
assert.deepEqual([r.record.expenseTypes, r.record.expenseIcons], [["صيانة"], { صيانة: png }]);
assert.equal(T.add("expenses", null, "نظافة").record.expenseIcons, undefined, "الأيقونة اختيارية");
["https://x.y/a.png", "data:image/svg+xml;base64,AAAA", "javascript:1", "data:image/png;base64," + "A".repeat(40000)].forEach((bad) => assert.equal(T.add("expenses", null, "س", [], bad).record.expenseIcons, undefined));
const changed = T.setIcon("expenses", r.record, "صيانة", other);
assert.equal(T.icons("expenses", changed).صيانة, other);
assert.deepEqual(changed.expenseTypes, ["صيانة"]);
assert.deepEqual(T.icons("invoices", changed), {}, "أيقونات المصاريف لا تظهر في الفواتير");
const gone = T.remove("expenses", changed, "صيانة");
assert.deepEqual([gone.expenseTypes, gone.expenseIcons], [[], {}], "حذف النوع يحذف أيقونته");
const log = C.describe({ id: 1, action: "edit", collection: "meta", record_id: "custom-types", before: r.record, after: changed });
assert.deepEqual(log.lines.map((l) => l.text), ["أيقونة جديدة للنوع: صيانة"], "السجل يذكر الاسم لا نص الصورة");
console.log("goods-types tests: ok");
