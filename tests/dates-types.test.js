/* صيغة التاريخ الواحدة، والإشارة قبل الرقم، والأنواع المضافة، ورصيد العملاء في Excel. */
const assert = require("node:assert/strict");
const { FD, read, list } = require("./helpers.js");
const { dates: D, text: T, types: Y, money: M, records: R } = FD;

assert.equal(D.formatDateTime("2026-12-24T09:05"), "24/12/2026 9:05 ص");
assert.equal(D.formatDateTime("2026-12-24T00:30"), "24/12/2026 12:30 ص");
assert.equal(D.formatDateTime("2026-12-24T13:00"), "24/12/2026 1:00 م");
assert.equal(D.formatDateTime("2026-12-24"), "24/12/2026", "بلا وقت مخترع");
assert.equal(D.formatDateTime(""), "");
assert.equal(D.formatLongDate("2026-12-24"), "الخميس 24/12/2026");
assert.equal(D.localStamp("2026-12-24T22:30:00Z"), "2026-12-25T00:30", "بتوقيت طرابلس");
assert.deepEqual(D.excelDate("2026-01-01"), { t: "n", v: 46023, z: "dd/mm/yyyy" });
assert.equal(D.excelDate("2026-01-01T12:00").v, 46023.5);
assert.equal(D.excelDate(null), "");
/* لا تاريخ خام في الواجهة: كل الملفات تمر من dates.js */
["src/pages", "src/ui", "src/reports"].flatMap(list).forEach((f) => assert.ok(!/toLocaleDateString\((?!"ar-LY", { month: "long" })|DateTimeFormat|replace\("T", " "\)/.test(read(f)), f));

assert.equal(T.formatNumber(-1250.5), "\u200E−1,250.5");
assert.equal(T.formatNumber(-0.0001), "0");
assert.deepEqual([T.signedNumber(true, 5), T.signedNumber(false, -5)], ["\u200E+5", "\u200E−5"]);

assert.ok(R.nameTaken([{ id: 1, name: "أحمد فاطمة" }], "احمد  فاطمه"));
assert.notEqual(M.normalizeName("أحمد"), M.normalizeName("احمد"), "مطابقة الحسابات القديمة لم تتغير");

const base = Y.all("expenses", null, []);
assert.equal(base.at(-1), "أخرى");
const added = Y.add("expenses", { id: "custom-types", invoiceTypes: ["نقل"] }, "  صيانة ", []);
assert.deepEqual(added.record, { id: "custom-types", invoiceTypes: ["نقل"], expenseTypes: ["صيانة"] });
assert.deepEqual(Y.all("expenses", added.record, []).slice(-2), ["صيانة", "أخرى"]);
assert.ok(Y.add("expenses", added.record, "صيانه").error && Y.add("expenses", null, "ايجار").error && Y.add("expenses", null, " ").error, "المكرر مرفوض");
assert.ok(Y.all("expenses", null, [{ type: "ضيافة" }]).includes("ضيافة"), "نوع مستعمل لا يختفي ولو ضاع سجل الأنواع");
const rows = [{ type: "صيانة", amount: 10 }, { type: "نفط", amount: 5 }, { amount: 2 }];
assert.equal(Y.totals("expenses", null, rows).reduce((s, x) => s + x.total, 0), 17, "لا يسقط أي مبلغ من التقرير");
assert.deepEqual(Y.remove("expenses", added.record, "صيانة").expenseTypes, []);

const excel = read("src/reports/excel.js");
assert.ok(excel.includes("customerOutstanding(customer, data.projects, data.income).total") && !excel.includes("ledgerBalance"), "رصيد العميل يشمل باقي مشاريعه");
console.log("dates-types tests: ok");
