/* «يحتاج انتباهك»: ما تأخر أو نقص، محسوبًا من البيانات الحالية بلا تخزين. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./projects.js"), require("./suppliers.js"), require("./workers.js"), require("./period.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.attention = factory(root.FactoryDomain.money, root.FactoryDomain.projects, root.FactoryDomain.suppliers, root.FactoryDomain.workers, root.FactoryDomain.period);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, projects, suppliers, workers, period) {
  "use strict";

  const { round3 } = money;
  const SETTINGS_ID = "app-settings";
  const DEFAULT_DAYS = 30;
  /** مدة التأخير تُحفظ في سجل واحد بمجموعة meta فتصل لكل الأجهزة. */
  const overdueDaysOf = (meta = []) => {
    const r = (meta || []).find((x) => x && x.id === SETTINGS_ID), n = Number(r && r.overdueDays);
    return Number.isInteger(n) && n >= 1 && n <= 730 ? n : DEFAULT_DAYS;
  };
  const day = (v) => String(v || "").slice(0, 10);
  const ageOf = (date, today) => (period.isDay(day(date)) ? period.daysBetween(day(date), today) : null);

  const build = ({ projects: list = [], income = [], inventory = [], workers: staff = [], suppliers: sups = [], invoices = [], today, days = DEFAULT_DAYS }) => {
    const overdueProjects = list
      .map((p) => ({ p, s: projects.projectSummary(p, income), age: ageOf(p.completedAt || p.dateCreated, today) }))
      .filter((x) => x.s.completed && x.s.remaining > 0 && x.age !== null && x.age >= days)
      .map((x) => ({ id: x.p.id, name: x.p.customerName || "", location: x.p.location || "", amount: x.s.remaining, age: x.age }))
      .sort((a, b) => b.age - a.age);
    const overdueInvoices = sups
      .flatMap((s) => suppliers.supplierStatement(s, invoices).rows.filter((r) => r.remaining > 0)
        .map((r) => ({ id: r.invoice.id, supplierId: s.id, name: s.name || "", number: r.invoice.invoiceNumber || "", amount: r.remaining, age: ageOf(r.invoice.date, today) })))
      .filter((x) => x.age !== null && x.age >= days)
      .sort((a, b) => b.age - a.age);
    const lowStock = inventory
      .filter((i) => Number(i.quantity) <= Number(i.minThreshold || 0))
      .map((i) => ({ id: i.id, name: i.name || "", quantity: Number(i.quantity || 0), min: Number(i.minThreshold || 0), unit: i.unit || "" }));
    const owedWorkers = staff
      .map((w) => ({ id: w.id, name: w.name || "", amount: workers.workerBalance(w) }))
      .filter((w) => w.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const total = (rows) => round3(rows.reduce((s, r) => s + r.amount, 0));
    return {
      overdueProjects, overdueInvoices, lowStock, owedWorkers,
      totals: { projects: total(overdueProjects), invoices: total(overdueInvoices), workers: total(owedWorkers) },
      count: overdueProjects.length + overdueInvoices.length + lowStock.length + owedWorkers.length,
    };
  };

  return { SETTINGS_ID, DEFAULT_DAYS, overdueDaysOf, build };
});
