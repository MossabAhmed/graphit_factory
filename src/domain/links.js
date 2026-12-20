/* ربط السجلات ببعضها (مشروع ← عميل، وارد ← عميل، فاتورة ← مورد): المزامنة عند تغيير الاسم، وفحص الروابط المكسورة وإصلاحها. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./projects.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.links = factory(root.FactoryDomain.money, root.FactoryDomain.projects);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, projectsDomain) {
  "use strict";
  const { normalizeName, round3 } = money;

  /**
   * ما يجب حفظه مع العميل عند تغيير اسمه أو هاتفه، وفي العملية نفسها.
   * - مشاريعه ووارداته العامة تأخذ الاسم الجديد، وما كان مربوطًا بالاسم فقط يُربط بالمعرّف فلا ينفصل عنه.
   * - هاتف المشروع يتبع هاتف العميل إن كان نسخة منه، ولا يُمس إن كان رقمًا خاصًا بالمشروع.
   */
  const customerSync = (before, after, projects = [], income = []) => {
    const renamed = before.name !== after.name, oldPhone = before.phone || "", phoneMoved = oldPhone !== (after.phone || "");
    if (!renamed && !phoneMoved) return [];
    const out = [];
    projectsDomain.customerProjects(before, projects).forEach((p) => {
      const next = { ...p, customerId: before.id, customerName: after.name };
      if (phoneMoved && oldPhone && p.phone === oldPhone) next.phone = after.phone || "";
      if (next.customerName !== p.customerName || next.customerId !== p.customerId || next.phone !== p.phone) out.push({ collection: "projects", record: next });
    });
    if (renamed)
      income
        .filter((e) => !e.projectId && (e.customerId ? e.customerId === before.id : e.customerName && normalizeName(e.customerName) === normalizeName(before.name)))
        .forEach((e) => out.push({ collection: "income", record: { ...e, customerId: before.id, customerName: after.name } }));
    return out;
  };

  /** عند تغيير اسم المورد: فواتيره المربوطة به تأخذ الاسم الجديد (الاسم نسخة مخزّنة داخل الفاتورة). */
  const supplierSync = (before, after, invoices = []) =>
    before.name === after.name
      ? []
      : invoices.filter((v) => v.supplierId === before.id && v.supplierName !== after.name).map((v) => ({ collection: "invoices", record: { ...v, supplierName: after.name } }));

  /**
   * فحص الروابط. fixes = تعديلات آمنة (اسم مطابق لعميل واحد فقط، أو اسم قديم مخزّن)، وmanual = مشاريع لا يُعرف عميلها وتحتاج قرارك.
   * lostAmount = باقي المشاريع غير المربوطة: لا يدخل في «مستحقات العملاء» ما دامت بلا عميل.
   */
  const check = (customers = [], projects = [], income = []) => {
    const byId = new Map(customers.map((c) => [c.id, c])), byName = new Map();
    customers.forEach((c) => { const k = normalizeName(c.name); byName.set(k, (byName.get(k) || []).concat([c])); });
    const only = (name) => { const list = byName.get(normalizeName(name)) || []; return list.length === 1 ? list[0] : null; };
    const fixes = [], manual = [];
    let lost = 0;
    projects.forEach((p) => {
      const own = p.customerId ? byId.get(p.customerId) : null;
      if (own) {
        if (p.customerName !== own.name) fixes.push({ kind: "name", from: p.customerName || "", collection: "projects", record: { ...p, customerName: own.name } });
        return;
      }
      const match = p.customerName ? only(p.customerName) : null;
      if (p.customerId && match) lost = round3(lost + projectsDomain.projectSummary(p, income).remaining); /* معرّفه لعميل غير موجود */
      if (match) fixes.push({ kind: "link", from: p.customerName, collection: "projects", record: { ...p, customerId: match.id, customerName: match.name } });
      else {
        const remaining = projectsDomain.projectSummary(p, income).remaining;
        lost = round3(lost + remaining);
        manual.push({ id: p.id, name: p.customerName || "بلا اسم", location: p.location || "", remaining });
      }
    });
    income.filter((e) => !e.projectId && (!e.customerId || !byId.has(e.customerId)) && e.customerName).forEach((e) => {
      const match = only(e.customerName);
      if (match) fixes.push({ kind: "income", from: e.customerName, collection: "income", record: { ...e, customerId: match.id, customerName: match.name } });
    });
    const duplicates = [...byName.entries()].filter(([k, list]) => k && list.length > 1).map(([, list]) => list[0].name);
    /* مفتاح ثابت لكل ملاحظة: من أخفى التنبيه يعود له فقط إن ظهرت ملاحظة جديدة */
    const keys = fixes.map((f) => f.kind + ":" + f.record.id).concat(manual.map((m) => "manual:" + m.id), duplicates.map((d) => "dup:" + normalizeName(d)));
    return { fixes, manual, duplicates, keys, lostAmount: lost, count: fixes.length + manual.length + duplicates.length };
  };

  return { customerSync, supplierSync, check };
});
