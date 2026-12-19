/* فترات التقارير والمصاريف: آخر 7 أيام، 30، 90، هذه السنة، أو من تاريخ إلى تاريخ. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.period = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";

  const { round3, positiveAmount } = money;
  const DAY = 86400000;
  const PERIODS = [
    { key: "7d", label: "7 أيام" },
    { key: "30d", label: "30 يومًا" },
    { key: "90d", label: "90 يومًا" },
    { key: "year", label: "هذه السنة" },
    { key: "custom", label: "من – إلى" },
  ];
  const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
  const toUtc = (day) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
  const addDays = (day, n) => new Date(toUtc(day) + n * DAY).toISOString().slice(0, 10);
  const daysBetween = (a, b) => Math.round((toUtc(b) - toUtc(a)) / DAY);

  /** { from, to } شاملان لليومين. اليوم الحالي محسوب ضمن الفترة. */
  const rangeOf = (key, today, custom = {}) => {
    if (key === "year") return { from: today.slice(0, 4) + "-01-01", to: today };
    if (key === "custom") {
      const a = isDay(custom.from) ? custom.from : today, b = isDay(custom.to) ? custom.to : today;
      return a <= b ? { from: a, to: b } : { from: b, to: a };
    }
    const n = { "7d": 7, "30d": 30, "90d": 90 }[key] || 30;
    return { from: addDays(today, 1 - n), to: today };
  };
  const inRange = (date, range) => {
    const d = String(date || "").slice(0, 10);
    return isDay(d) && d >= range.from && d <= range.to;
  };
  const sum = (rows) => round3(rows.reduce((s, r) => s + positiveAmount(r.amount), 0));

  /** المدفوع فعلًا في الفترة: فواتير نقدية + سداد الموردين (نفس تعريف التقرير الشهري). */
  const paidRows = (invoices = [], suppliers = []) =>
    invoices.filter((i) => !i.debtTransactionId).concat(suppliers.flatMap((s) => (s.transactions || []).filter((t) => t.supplierPayment)));

  const byType = (rows) => {
    const m = new Map();
    rows.forEach((r) => m.set(r.type || "أخرى", round3((m.get(r.type || "أخرى") || 0) + positiveAmount(r.amount))));
    return [...m].map(([label, total]) => ({ label, total })).filter((x) => x.total > 0).sort((a, b) => b.total - a.total);
  };

  /** income = الواردات المحتسبة (countedIncome). الصافي = الواردات − المصاريف − المدفوع من الفواتير. */
  const summary = ({ range, income = [], expenses = [], invoices = [], suppliers = [] }) => {
    const pick = (rows) => rows.filter((r) => inRange(r.date, range));
    const inc = pick(income), exp = pick(expenses), inv = pick(invoices), paid = pick(paidRows(invoices, suppliers));
    const out = { income: sum(inc), expenses: sum(exp), invoices: sum(inv), paidInvoices: sum(paid) };
    out.net = round3(out.income - out.expenses - out.paidInvoices);
    return { ...out, expensesByType: byType(exp), invoicesByType: byType(inv), counts: { income: inc.length, expenses: exp.length, invoices: inv.length } };
  };

  const shiftMonth = (month, n) => {
    const i = +month.slice(0, 4) * 12 + +month.slice(5, 7) - 1 + n;
    return Math.floor(i / 12) + "-" + String((i % 12) + 1).padStart(2, "0");
  };
  /** آخر count شهرًا حتى endMonth: [{ month, income, spent }]، وspent = المصاريف + المدفوع من الفواتير. */
  const monthlySeries = ({ endMonth, count = 12, income = [], expenses = [], invoices = [], suppliers = [] }) => {
    const rows = Array.from({ length: count }, (_, i) => ({ month: shiftMonth(endMonth, i - count + 1), income: 0, spent: 0 }));
    const at = new Map(rows.map((r) => [r.month, r]));
    const add = (list, key) => list.forEach((x) => { const r = at.get(String(x.date || "").slice(0, 7)); if (r) r[key] = round3(r[key] + positiveAmount(x.amount)); });
    add(income, "income");
    add(expenses, "spent");
    add(paidRows(invoices, suppliers), "spent");
    return rows;
  };

  return { PERIODS, isDay, addDays, daysBetween, rangeOf, inRange, summary, monthlySeries, shiftMonth };
});
