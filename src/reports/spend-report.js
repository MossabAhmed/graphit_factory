/* تقرير المصاريف والفواتير للطباعة: ورقة للمدير. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, num, plain, doc } = base;
  const change = (cur, prev) => {
    if (!prev) return cur ? "لم يكن" : "—";
    const p = Math.round(((cur - prev) / prev) * 100);
    return p ? `<span class="${p > 0 ? "neg" : "pos"}">${p > 0 ? "▲" : "▼"} ${plain(p)}%</span>` : "بلا تغيير";
  };
  function createSpendReportHtml({ report: r, monthLabel, prevLabel, companyName, companyDesc, logoUrl, generatedAt }) {
    const c = r.current, types = r.expenseTypes.concat(r.invoiceTypes), max = Math.max(...types.map((t) => t.total), 1), whole = c.expenses + c.invoices || 1;
    const rows = (title, list, total, cls) => (list.length ? `<tr class="grp"><td class="name" colspan="3">${title}</td><td>${num(total)}</td><td></td><td></td></tr>` + list.map((t) => `<tr><td class="name">${esc(t.label)}</td><td>${t.count}</td><td class="bar"><i class="${cls}" style="width:${((t.total - t.credit) / max) * 100}%"></i>${t.credit ? `<i class="cr" style="width:${(t.credit / max) * 100}%"></i>` : ""}</td><td><b>${num(t.total)}</b></td><td>${Math.round((t.total / whole) * 100)}%</td><td>${change(t.total, t.prev)}</td></tr>`).join("") : "");
    const seg = (k, v) => (v > 0 ? `<i class="${k}" style="flex-grow:${v}"></i>` : "");
    return doc({
      title: "تقرير المصاريف والفواتير - " + monthLabel, heading: "تقرير المصاريف والفواتير", sub: monthLabel, meta: "تاريخ الطباعة: " + generatedAt, companyName, companyDesc, logoUrl,
      style: `.top{display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:center;padding:14px 18px;margin-bottom:16px;background:var(--soft)}.top strong{display:block;font-size:34px;line-height:1.25;font-weight:800;color:var(--dark)}.top small{color:var(--muted);font-size:11px}
        .split{display:flex;gap:2px;height:18px}.parts{display:flex;justify-content:space-between;margin-top:8px}.parts b{display:block;font-size:15px;color:var(--dark)}.parts i,.lg i{display:inline-block;width:9px;height:9px;margin-left:5px}
        .e{background:#b5562b}.p{background:#1f74a8}.s{background:#7fb0cf}.cr{background:repeating-linear-gradient(135deg,#1f74a8 0 1.5px,#d3e4ee 1.5px 4px)}
        .bar{width:34%;text-align:right;white-space:nowrap;font-size:0}.bar i{display:inline-block;height:9px;vertical-align:middle}.grp td{background:#e3efed!important;font-weight:800;color:var(--dark)}.lg{margin:6px 0 16px;font-size:10.5px;color:var(--muted)}.lg span{margin-left:14px}
        .two{display:grid;grid-template-columns:1.25fr 1fr;gap:18px;align-items:start}`,
      body: `<section class="top"><div><small>خرج من الشركة</small><strong>${num(c.spent)}</strong><small>${change(c.spent, r.before.spent)} عن ${esc(prevLabel)}</small></div><div><div class="split">${seg("e", c.expenses)}${seg("p", c.cash)}${seg("s", c.settled)}</div><div class="parts"><span><i class="e"></i>مصاريف<b>${num(c.expenses)}</b></span><span><i class="p"></i>فواتير نقدية<b>${num(c.cash)}</b></span><span><i class="s"></i>سداد موردين<b>${num(c.settled)}</b></span></div></div></section>
      <h2>أين ذهب المال؟</h2><table><thead><tr><th class="name">النوع</th><th>العدد</th><th></th><th>المبلغ</th><th>النسبة</th><th>عن ${esc(prevLabel.split(" ")[0])}</th></tr></thead><tbody>${rows("المصاريف", r.expenseTypes, c.expenses, "e")}${rows("الفواتير", r.invoiceTypes, c.invoices, "p")}</tbody></table>
      <div class="lg"><span><i class="p"></i>فاتورة نقدية</span><span><i class="cr"></i>فاتورة آجلة (${num(c.credit)})، لا تدخل في المنصرف حتى تُسدَّد</span></div>
      <div class="two"><section class="keep"><h2>الموردون هذا الشهر</h2><table><thead><tr><th class="name">المورّد</th><th>اشترينا</th><th>دفعنا</th><th>باقٍ له</th></tr></thead><tbody>${r.suppliers.slice(0, 8).map((s) => `<tr><td class="name">${esc(s.name)}</td><td>${num(s.bought)}</td><td>${num(s.paid)}</td><td><b>${s.owed ? num(s.owed) : "—"}</b></td></tr>`).join("") || `<tr><td class="empty" colspan="4">لا فواتير</td></tr>`}</tbody></table></section>
      <section class="keep"><h2>أكبر المبالغ</h2><table><tbody>${r.largest.slice(0, 5).map((x) => `<tr><td class="name">${esc(x.type)}<br/><small>${esc(x.supplierName || x.description || "")}</small></td><td>${esc(x.date.slice(8, 10) + "/" + x.date.slice(5, 7))}</td><td><b>${num(x.amount)}</b></td></tr>`).join("")}</tbody></table></section></div>`,
    });
  }
  return { createSpendReportHtml };
});
