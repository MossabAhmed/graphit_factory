/* فترات التقارير والمصاريف: آخر 7 أيام، 30، 90، هذه السنة، أو من تاريخ إلى تاريخ. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./projects.js"), require("./workers.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.period = factory(root.FactoryDomain.money, root.FactoryDomain.projects, root.FactoryDomain.workers);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, projectRules, workerRules) {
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

  /** كشف الفترة للطباعة: أرقام summary نفسها، ومعها حركاتها من الأقدم إلى الأحدث. */
  const statement = ({ range, income = [], expenses = [], invoices = [], suppliers = [] }) => {
    const pick = (rows) => rows.filter((r) => inRange(r.date, range) && positiveAmount(r.amount) > 0)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const payments = suppliers.flatMap((s) => (s.transactions || []).filter((t) => t.supplierPayment).map((t) => ({ ...t, supplierName: s.name, settlement: true })));
    const creditRows = pick(invoices.filter((i) => i.debtTransactionId));
    return {
      ...summary({ range, income, expenses, invoices, suppliers }),
      incomeRows: pick(income),
      expenseRows: pick(expenses),
      paidRows: pick(invoices.filter((i) => !i.debtTransactionId).concat(payments)),
      creditRows,
      creditTotal: sum(creditRows),
    };
  };

  /**
   * ديون المشاريع وحساب العمال للفترة.
   * الدين: المشاريع التي اكتملت داخل الفترة، تكلفتها − المتغاضى عنه − كل ما وصل منها حتى الآن (قاعدة «الباقي» نفسها).
   * الزائد في مشروع لا يُنقص دين مشروع آخر.
   */
  const dues = ({ range, projects = [], income = [], workers = [], attendance = [] }) => {
    const rows = projects
      .filter((p) => p.status === "مكتمل" && inRange(p.completedAt, range))
      .map((p) => {
        const s = projectRules.projectSummary(p, income);
        return { id: p.id, name: p.customerName || "", location: p.location || "", date: p.completedAt, cost: s.cost, waived: s.waived, paid: s.paid, debt: s.remaining };
      })
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const total = (list, key) => round3(list.reduce((s, r) => s + r[key], 0));
    /* العامل يظهر إن كان له رصيد أو حركة أو حضور */
    const staff = workerRules.periodSheet(workers, range.from, range.to, attendance).rows
      .filter((r) => r.previous || r.added || r.paid || r.final || r.present || r.half);
    return {
      debts: { rows, cost: total(rows, "cost"), waived: total(rows, "waived"), paid: total(rows, "paid"), debt: total(rows, "debt") },
      staff: {
        rows: staff,
        added: total(staff, "added"),
        paid: total(staff, "paid"),
        owedToWorkers: total(staff.filter((r) => r.final > 0), "final"),
        owedByWorkers: Math.abs(total(staff.filter((r) => r.final < 0), "final")),
      },
    };
  };

  const lastDay = (month) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).toISOString().slice(0, 10);

  /**
   * مدة تقرير المدير ومدة المقارنة. kind: month (value = YYYY-MM) | year (value = YYYY) | custom (value = { from, to }).
   * الشهر أو السنة غير المنتهيين يُقارنان بالأيام نفسها من السابق (partial).
   */
  const managerRange = (kind, value, today) => {
    if (kind === "custom") {
      const range = rangeOf("custom", today, value), before = addDays(range.from, -1);
      return { range, previous: { from: addDays(before, -daysBetween(range.from, range.to)), to: before }, partial: false };
    }
    if (kind === "year") {
      const y = String(value).slice(0, 4), last = String(+y - 1), partial = today.slice(0, 4) === y && today < y + "-12-31";
      const cut = today.slice(5) === "02-29" ? "02-28" : today.slice(5);
      return { range: { from: y + "-01-01", to: y + "-12-31" }, previous: { from: last + "-01-01", to: last + "-" + (partial ? cut : "12-31") }, partial };
    }
    const month = String(value).slice(0, 7), prev = shiftMonth(month, -1), to = lastDay(month), end = lastDay(prev);
    const partial = today.slice(0, 7) === month && today < to, same = prev + today.slice(7, 10);
    return { range: { from: month + "-01", to }, previous: { from: prev + "-01", to: partial && same < end ? same : end }, partial };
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

  return { PERIODS, isDay, addDays, daysBetween, rangeOf, inRange, summary, statement, dues, managerRange, monthlySeries, shiftMonth };
});
