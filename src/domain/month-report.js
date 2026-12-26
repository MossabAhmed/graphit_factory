/* أرقام التقرير الشهري: الخلاصة، وأين ذهب المال، والموردون، وإنجاز الشهر. نقية بلا واجهة.
   المنصرف = المصاريف + الفواتير النقدية + سداد الموردين (التعريف نفسه في بقية الموقع). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"), require("./suppliers.js"), require("./period.js"), require("./types.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    const D = root.FactoryDomain;
    D.monthReport = factory(D.money, D.suppliers, D.period, D.types);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, suppliersDomain, period, types) {
  "use strict";
  const { round3, positiveAmount, searchKey, normalizeName } = money;
  const monthOf = (v) => String(v || "").slice(0, 7), dayOf = (v) => Number(String(v || "").slice(8, 10)) || 1;
  const sum = (rows) => round3(rows.reduce((s, r) => s + positiveAmount(r.amount), 0));
  const daysIn = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();

  /** نِسب صحيحة مجموعها 100 دائمًا (أكبر الكسور أولًا). */
  const shares = (values, base) => {
    if (!(base > 0)) return values.map(() => 0);
    const raw = values.map((v) => (v / base) * 100), out = raw.map(Math.floor);
    let left = Math.round(raw.reduce((a, b) => a + b, 0)) - out.reduce((a, b) => a + b, 0);
    raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => left > 0 && (out[i]++, left--));
    return out;
  };

  const build = ({ month, today, income = [], expenses = [], invoices = [], suppliers = [], projects = [], typeRecord }) => {
    const previous = period.shiftMonth(month, -1);
    /* الشهر الجاري لم ينتهِ: يُقارن بالأيام نفسها من الشهر السابق، لا بالشهر كاملًا */
    const uptoDay = monthOf(today) === month && dayOf(today) < daysIn(month) ? dayOf(today) : null;
    const payments = suppliers.flatMap((s) => (s.transactions || []).filter((t) => t.supplierPayment).map((t) => ({ ...t, supplierName: s.name, supplierId: s.id })));
    const pick = (rows, m, cut) => rows.filter((r) => monthOf(r.date) === m && (!cut || dayOf(r.date) <= cut));
    const totals = (m, cut) => {
      const inc = sum(pick(income, m, cut)), exp = sum(pick(expenses, m, cut)), inv = pick(invoices, m, cut);
      const cash = sum(inv.filter((i) => !i.debtTransactionId)), credit = sum(inv.filter((i) => i.debtTransactionId)), settled = sum(pick(payments, m, cut));
      const paid = round3(cash + settled), spent = round3(exp + paid);
      return { income: inc, expenses: exp, invoices: round3(cash + credit), cash, credit, settled, paid, spent, net: round3(inc - spent) };
    };
    const months = Array.from({ length: 6 }, (_, i) => period.shiftMonth(month, i - 5));
    const history = months.map((m) => ({ month: m, ...totals(m) }));

    const group = (kind, all) => {
      const cur = pick(all, month), prev = pick(all, previous, uptoDay), hit = (label) => (r) => searchKey(r.type || types.OTHER) === searchKey(label);
      const used = types.all(kind, typeRecord, cur.concat(prev));
      return used.map((label) => {
        const rows = cur.filter(hit(label)).sort((a, b) => positiveAmount(b.amount) - positiveAmount(a.amount));
        return { kind, label, total: sum(rows), count: rows.length, prev: sum(prev.filter(hit(label))), credit: sum(rows.filter((r) => r.debtTransactionId)), rows,
          history: months.map((m) => sum(pick(all, m).filter(hit(label)))) };
      }).filter((t) => t.total > 0 || t.prev > 0).sort((a, b) => b.total - a.total);
    };
    const expenseTypes = group("expenses", expenses), invoiceTypes = group("invoices", invoices);

    const paidRows = invoices.filter((i) => !i.debtTransactionId).concat(payments);
    const days = Array.from({ length: daysIn(month) }, (_, i) => {
      const on = (rows) => sum(pick(rows, month).filter((r) => dayOf(r.date) === i + 1));
      return { day: i + 1, expenses: on(expenses), paid: on(paidRows) };
    });

    const bySupplier = new Map(), seat = (id, name) => {
      const key = id || normalizeName(name) || "-";
      if (!bySupplier.has(key)) bySupplier.set(key, { key, name: name || "بلا مورّد", bought: 0, paid: 0, count: 0, owed: 0 });
      return bySupplier.get(key);
    };
    pick(invoices, month).forEach((i) => { const s = seat(i.supplierId, i.supplierName); s.bought = round3(s.bought + positiveAmount(i.amount)); s.count++; if (!i.debtTransactionId) s.paid = round3(s.paid + positiveAmount(i.amount)); });
    pick(payments, month).forEach((t) => { const s = seat(t.supplierId, t.supplierName); s.paid = round3(s.paid + positiveAmount(t.amount)); });
    suppliers.forEach((s) => { const row = bySupplier.get(s.id); if (row) row.owed = suppliersDomain.supplierStatement(s, invoices).owed; });

    const measures = projects.flatMap((p) => (p.measurements || []).filter((m) => monthOf(m.date) === month));
    const quantities = new Map();
    measures.forEach((m) => (m.entries || []).forEach((e) => { const k = e.label || e.name || "أخرى"; quantities.set(k, round3((quantities.get(k) || 0) + positiveAmount(e.quantity))); }));

    const current = totals(month), before = totals(previous, uptoDay), past = history.slice(0, 5).filter((x) => x.income || x.spent);
    const avg = (key) => (past.length ? round3(past.reduce((s, x) => s + x[key], 0) / past.length) : 0);
    /* مئة مربع: كم ذهب للمصاريف والفواتير وكم بقي، أو كم غطّت الواردات عند العجز */
    const wallOf = (paid) => {
      const spent = round3(current.expenses + paid), net = round3(current.income - spent), base = Math.max(current.income, spent);
      const [e, p, left] = shares([current.expenses, paid, Math.max(0, net)], base);
      return { expenses: e, paid: p, left, net, spent, covered: net < 0 && base ? Math.floor((current.income / base) * 100) : 100 };
    };
    const moversOf = (list) => list.map((t) => ({ kind: t.kind, label: t.label, diff: round3(t.total - t.prev) })).filter((t) => t.diff).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).slice(0, 5);
    const sources = new Map();
    pick(income, month).forEach((i) => {
      const p = i.projectId && projects.find((x) => x.id === i.projectId), name = i.customerName || (p && p.customerName) || "وارد بلا اسم", key = searchKey(name);
      const row = sources.get(key) || { key, name, total: 0, count: 0 };
      row.total = round3(row.total + positiveAmount(i.amount)); row.count++; sources.set(key, row);
    });
    return {
      month, previous, uptoDay, current, before, history, average: { income: avg("income"), expenses: avg("expenses"), paid: avg("paid"), spent: avg("spent") },
      wall: wallOf(current.paid), expenseWall: wallOf(0),
      incomeSources: [...sources.values()].sort((a, b) => b.total - a.total),
      expenseTypes, invoiceTypes, days,
      movers: moversOf(expenseTypes.concat(invoiceTypes)), expenseMovers: moversOf(expenseTypes), invoiceMovers: moversOf(invoiceTypes),
      suppliers: [...bySupplier.values()].sort((a, b) => b.bought - a.bought || b.paid - a.paid),
      largest: pick(expenses, month).map((r) => ({ ...r, kind: "expenses" })).concat(pick(invoices, month).map((r) => ({ ...r, kind: "invoices" }))).sort((a, b) => positiveAmount(b.amount) - positiveAmount(a.amount)).slice(0, 7),
      work: { value: round3(measures.reduce((s, m) => s + positiveAmount(m.totalAmount), 0)), quantities: [...quantities].map(([label, quantity]) => ({ label, quantity })).sort((a, b) => b.quantity - a.quantity),
        completed: projects.filter((p) => p.completedAt && monthOf(p.completedAt) === month).length, started: projects.filter((p) => monthOf(p.dateCreated) === month).length },
    };
  };
  return { build, shares };
});
