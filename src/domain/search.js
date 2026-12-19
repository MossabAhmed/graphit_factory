/* البحث السريع: مشاريع وعملاء وموردون وعمال وفواتير ومواد في قائمة واحدة. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./invoice-number.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.search = factory(root.FactoryDomain.money, root.FactoryDomain.invoiceNumber);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, invoiceNumber) {
  "use strict";

  /* توحيد الهمزات والتاء المربوطة والأرقام العربية، فيطابق «احمد» «أحمد» و«١٢» «12». */
  const norm = (v) =>
    String(v == null ? "" : v)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .toLowerCase().replace(/\s+/g, " ").trim();

  const build = ({ projects = [], customers = [], suppliers = [], workers = [], invoices = [], inventory = [] }) => {
    const out = [];
    const add = (kind, id, label, hint, fields, date) => out.push({ kind, id, label: label || "بدون اسم", hint, date: date || "", text: norm([label, ...fields].filter(Boolean).join(" ")) });
    customers.forEach((x) => add("customer", x.id, x.name, ["عميل", x.phone].filter(Boolean).join(" · "), [x.phone]));
    suppliers.forEach((x) => add("supplier", x.id, x.name, ["مورد", x.phone].filter(Boolean).join(" · "), [x.phone]));
    workers.forEach((x) => add("worker", x.id, x.name, ["عامل", x.phone].filter(Boolean).join(" · "), [x.phone]));
    projects.forEach((x) => {
      const no = invoiceNumber.formatInvoiceNumber(x.invoiceSerial);
      add("project", x.id, x.customerName, ["مشروع", x.location, x.status, no].filter(Boolean).join(" · "), [x.location, no, x.phone], x.dateCreated);
    });
    invoices.forEach((x) =>
      add("invoice", x.id, (x.supplierName || "فاتورة") + (x.invoiceNumber ? " #" + x.invoiceNumber : ""), ["فاتورة", x.type, x.date, Number(x.amount || 0).toLocaleString("en-US")].filter(Boolean).join(" · "), [x.invoiceNumber, x.description, x.date], x.date));
    inventory.forEach((x) => add("inventory", x.id, x.name, "مخزون · " + Number(x.quantity || 0).toLocaleString("en-US") + " " + (x.unit || ""), []));
    return out;
  };

  /** كل كلمات البحث مطلوبة. ما يبدأ بالنص يأتي أولًا ثم الأحدث. */
  const query = (index, q, limit = 12) => {
    const words = norm(q).split(" ").filter(Boolean);
    if (!words.length) return [];
    const first = words.join(" ");
    const score = (x) => (norm(x.label).startsWith(first) ? 0 : 1);
    return index.filter((x) => words.every((w) => x.text.includes(w)))
      .sort((a, b) => score(a) - score(b) || b.date.localeCompare(a.date))
      .slice(0, limit);
  };

  return { norm, build, query };
});
