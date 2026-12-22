/* أدوات السجلات: معرّف جديد، وفحص تكرار الاسم، وحساب بند، وإضافة حركة. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.records = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";
  const { normalizeName, isNonNegative } = money;

  /* بادئة الوقت تُبقي المعرّفات مرتبة زمنيًا (يعتمد عليها ترتيب التعادل في الحسابات)، والجزء العشوائي من crypto. */
  const newId = () => {
    let random = "";
    try {
      if (typeof crypto != "undefined" && crypto.getRandomValues) {
        const bytes = crypto.getRandomValues(new Uint32Array(2));
        random = (bytes[0].toString(36) + bytes[1].toString(36)).slice(0, 7);
      }
    } catch {}
    if (random.length < 7) random = Math.random().toString(36).slice(2, 9);
    return Date.now().toString(36) + random;
  };

  const nameTaken = (list, name, exceptId = null) =>
    (list || []).some((item) => item.id !== exceptId && normalizeName(item.name) === normalizeName(name));

  const recalcLine = (line, patch) => {
    const next = { ...line, ...patch };
    if (Object.prototype.hasOwnProperty.call(patch, "quantity") || Object.prototype.hasOwnProperty.call(patch, "unitPrice")) {
      next.total =
        next.quantity !== "" && next.unitPrice !== "" && isNonNegative(next.quantity) && isNonNegative(next.unitPrice)
          ? String(Math.round(Number(next.quantity) * Number(next.unitPrice) * 1e3) / 1e3)
          : "";
    }
    return next;
  };

  const withTransaction = (contact, transaction) => {
    const list = contact.transactions || [],
      exists = list.some((item) => item.id === transaction.id);
    return {
      ...contact,
      transactions: exists ? list.map((item) => (item.id === transaction.id ? { ...item, ...transaction } : item)) : [transaction, ...list],
    };
  };

  return { newId, nameTaken, recalcLine, withTransaction };
});
