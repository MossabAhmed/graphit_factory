/* أنواع المصاريف والفواتير: الأصلية في lists.js، وما تضيفه أنت من الموقع. نقية بلا واجهة.
   المضاف يُحفظ في سجل custom-types بمجموعة meta، فيصل لكل الأجهزة بلا تغيير في قاعدة البيانات. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./lists.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.types = factory(root.FactoryDomain.money, root.FactoryDomain.lists);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, lists) {
  "use strict";
  const TYPES_ID = "custom-types";
  const OTHER = "أخرى";
  const MAX_NAME = 30;
  const MAX_TYPES = 30;
  const KINDS = {
    expenses: { field: "expenseTypes", base: lists.EXPENSE_TYPES, label: "أنواع المصاريف", one: "مصروف" },
    invoices: { field: "invoiceTypes", base: lists.INVOICE_TYPES, label: "أنواع الفواتير", one: "فاتورة" },
  };
  const clean = (v) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  const same = (a, b) => money.searchKey(a) === money.searchKey(b);

  const findRecord = (meta = []) => (meta || []).find((r) => r && r.id === TYPES_ID) || null;
  const added = (kind, record) => ((record && record[KINDS[kind].field]) || []).map(clean).filter(Boolean);

  /** كل الأنواع المتاحة: الأصلية، ثم المضافة، ثم أي نوع مستعمل في السجلات (نسخة قديمة مثلًا). «أخرى» دائمًا في الآخر. */
  const all = (kind, record, rows = []) => {
    const out = KINDS[kind].base.filter((t) => t !== OTHER);
    added(kind, record).concat(rows.map((r) => clean(r.type))).forEach((t) => t && t !== OTHER && !out.some((x) => same(x, t)) && out.push(t));
    return out.concat(OTHER);
  };

  /** يرجع { record, name } أو { error }. */
  const add = (kind, record, name, rows = []) => {
    const text = clean(name);
    if (!text) return { error: "اكتب اسم النوع." };
    if (all(kind, record, rows).some((t) => same(t, text))) return { error: "هذا النوع موجود." };
    if (added(kind, record).length >= MAX_TYPES) return { error: "وصلت إلى الحد: " + MAX_TYPES + " نوعًا مضافًا." };
    return { name: text, record: { ...(record || {}), id: TYPES_ID, [KINDS[kind].field]: added(kind, record).concat(text) } };
  };

  const remove = (kind, record, name) => ({ ...(record || {}), id: TYPES_ID, [KINDS[kind].field]: added(kind, record).filter((t) => t !== name) });

  /** عدد السجلات التي تستعمل النوع: المستعمل لا يُحذف، وإلا اختفى من الاختيارات وبقي في التقارير. */
  const usage = (name, rows = []) => rows.filter((r) => r.type === name).length;

  /** مجموع كل نوع له مبلغ، بترتيب القائمة. لا يسقط أي نوع، أصليًا كان أو مضافًا. */
  const totals = (kind, record, rows = []) =>
    all(kind, record, rows)
      .map((label) => ({ label, total: money.round3(rows.filter((r) => same(clean(r.type) || OTHER, label)).reduce((s, r) => s + money.positiveAmount(r.amount), 0)) }))
      .filter((x) => x.total > 0);

  return { TYPES_ID, KINDS, OTHER, MAX_NAME, findRecord, added, all, add, remove, usage, totals };
});
