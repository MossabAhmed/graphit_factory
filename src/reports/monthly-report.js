/* التقرير المالي الشهري للطباعة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, num, plain, doc } = base;

  /** مقارنة بالشهر السابق. higherIsGood: هل الزيادة جيدة (الواردات والصافي) أم لا. */
  const compare = (cur, prev, higherIsGood, prevLabel) => {
    if (!prev) return `<em>${cur ? "لا بيانات في " + esc(prevLabel) : ""}</em>`;
    const pct = Math.round(((cur - prev) / Math.abs(prev)) * 100);
    if (!pct) return `<em>مثل ${esc(prevLabel)}</em>`;
    return `<em class="${pct > 0 === higherIsGood ? "pos" : "neg"}">${pct > 0 ? "▲" : "▼"} ${plain(pct)}% عن ${esc(prevLabel)}</em>`;
  };

  /** تجميع السجلات حسب النوع من الأكبر إلى الأصغر. */
  const groupByType = (rows = []) => {
    const map = new Map();
    rows.forEach((r) => {
      const key = r.type || "غير مصنف";
      const g = map.get(key) || { label: key, count: 0, total: 0 };
      g.count += 1;
      g.total = Math.round((g.total + Number(r.amount || 0)) * 1e3) / 1e3;
      map.set(key, g);
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  };

  const typeTable = (title, note, groups, total, empty) => `<section class="keep"><h2>${title}<small>${note}</small></h2><table><thead><tr><th class="name">النوع</th><th>العدد</th><th>المبلغ</th><th>النسبة</th></tr></thead><tbody>${
    groups.length
      ? groups
          .map((g) => {
            const pct = total ? (g.total / total) * 100 : 0;
            return `<tr><td class="name">${esc(g.label)}</td><td>${g.count}</td><td><b>${num(g.total)}</b></td><td class="share"><i style="width:${Math.max(2, pct).toFixed(1)}%"></i><span>${pct > 0 && pct < 1 ? "أقل من 1" : Math.round(pct)}%</span></td></tr>`;
          })
          .join("") + `<tr class="total"><td class="name">الإجمالي</td><td>${groups.reduce((s, g) => s + g.count, 0)}</td><td>${num(total)}</td><td></td></tr>`
      : `<tr><td colspan="4" class="empty">${empty}</td></tr>`
  }</tbody></table></section>`;

  const debtTable = (title, list, total, empty) => {
    const top = list.slice(0, 5);
    const rest = list.slice(5);
    const restTotal = Math.round(rest.reduce((s, r) => s + r.total, 0) * 1e3) / 1e3;
    return `<section class="keep"><h2>${title}</h2><table><tbody>${
      list.length
        ? top.map((r) => `<tr><td class="name">${esc(r.name)}</td><td><b>${num(r.total)}</b></td></tr>`).join("") +
          (rest.length ? `<tr><td class="name other">آخرون (${rest.length})</td><td>${num(restTotal)}</td></tr>` : "")
        : `<tr><td colspan="2" class="empty">${empty}</td></tr>`
    }<tr class="total"><td class="name">الإجمالي</td><td>${num(total)}</td></tr></tbody></table></section>`;
  };

  /** current / previous: { income, expenses, invoices, paidInvoices, net }. customers / suppliers: [{ name, total }] مرتبة تنازليًا. */
  function createMonthlyReportHtml({ monthLabel, prevLabel, current, previous, incomeCount, expenses, invoices, customers, suppliers, companyName, companyDesc, logoUrl, generatedAt }) {
    const sumOf = (list) => Math.round(list.reduce((s, r) => s + r.total, 0) * 1e3) / 1e3;
    const card = (label, key, good, sub) => `<div><span>${label}</span><strong>${num(current[key])}</strong>${compare(current[key], previous[key], good, prevLabel)}<small>${sub}</small></div>`;
    return doc({
      title: "التقرير المالي الشهري - " + monthLabel,
      heading: "التقرير المالي الشهري",
      sub: monthLabel,
      meta: "تاريخ الطباعة: " + generatedAt,
      companyName,
      companyDesc,
      companySub: "ملخص الحركة المالية والمستحقات",
      logoUrl,
      style: `.net{display:flex;align-items:center;justify-content:space-between;gap:16px;background:var(--dark);color:#fff;padding:12px 18px}.net.loss{background:#7d261f}
        .net span{display:block;font-size:12px}.net strong{font-size:29px;line-height:1.25;font-weight:800}.net em{font-style:normal;font-size:11px;color:#fff;font-weight:600}.net p{margin:0;font-size:10.5px;text-align:left;color:#e4eeec}
        .kpis{display:grid;grid-template-columns:repeat(3,1fr);background:var(--soft);margin-bottom:16px}.kpis div{padding:10px 16px}.kpis div+div{border-right:1px solid var(--line)}.kpis span,.kpis small{display:block;color:var(--muted);font-size:10.5px}.kpis strong{display:block;font-size:20px;color:var(--dark);line-height:1.35}.kpis em{font-style:normal;font-size:10.5px;color:var(--muted);min-height:16px;display:block}.kpis em.pos{color:var(--good)}.kpis em.neg{color:var(--bad)}
        section.keep{margin-bottom:16px}.share{width:38%;text-align:right}.share i{display:inline-block;vertical-align:middle;height:8px;background:#0f8a6d;border-radius:4px 0 0 4px;max-width:74%}.share span{margin-right:6px;font-size:10.5px}
        .two{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}.other{font-weight:600;color:var(--muted)}`,
      body: `<section class="net ${current.net < 0 ? "loss" : ""}"><div><span>صافي الحركة النقدية</span><strong>${num(current.net)}</strong></div><p>الواردات − المصاريف − الفواتير المدفوعة<br/>${compare(current.net, previous.net, true, prevLabel).replace(/ class="[^"]*"/, "")}</p></section>
      <section class="kpis">${card("الواردات", "income", true, incomeCount + " عملية")}${card("المصاريف", "expenses", false, expenses.length + " عملية")}${card("الفواتير المدفوعة", "paidInvoices", false, "النقدية + سداد الموردين")}</section>
      ${typeTable("المصاريف حسب النوع", "", groupByType(expenses), current.expenses, "لا توجد مصاريف في هذا الشهر")}
      ${typeTable("فواتير الشهر حسب النوع", "قيمة كل الفواتير المؤرخة في الشهر، المدفوعة والآجلة", groupByType(invoices), current.invoices, "لا توجد فواتير في هذا الشهر")}
      <div class="two">${debtTable("أعلى مستحقاتنا على العملاء", customers, sumOf(customers), "لا توجد مستحقات على العملاء")}${debtTable("أعلى مستحقات الموردين علينا", suppliers, sumOf(suppliers), "لا توجد مستحقات للموردين")}</div>
      <div class="note">المستحقات محسوبة حتى تاريخ الطباعة، وليست خاصة بهذا الشهر وحده.</div>`,
    });
  }
  return { createMonthlyReportHtml, groupByType, compare };
});
