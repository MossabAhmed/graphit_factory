/* التقرير المالي السنوي للطباعة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, num, dash, doc } = base;
  const r3 = (value) => Math.round(Number(value || 0) * 1e3) / 1e3;
  const IN = "#0f8a6d", OUT = "#d97a2b";

  const monthLabel = (month) => new Date(`${month}-01T12:00:00`).toLocaleDateString("ar-LY", { month: "long" });

  /** سقف مريح للمحور: 1 أو 2 أو 2.5 أو 5 × قوة عشرة. */
  const niceStep = (max) => {
    const raw = max / 3, p = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw);
  };
  /** رسم أعمدة: الوارد مقابل الخارج لكل شهر، من اليمين (يناير) إلى اليسار كترتيب القراءة. */
  const chart = (rows) => {
    const data = rows.map((r) => ({ label: monthLabel(r.month), in: r.income, out: r3(r.expenses + r.paidInvoices) }));
    const max = Math.max(...data.map((d) => Math.max(d.in, d.out)));
    if (!(max > 0)) return "";
    const W = 1000, H = 150, top = 10, bottom = 22, right = 66, plot = H - top - bottom, slot = (W - right) / 12, bw = 20;
    const step = niceStep(max), ticks = Math.ceil(max / step - 1e-9), y = (v) => top + plot - (v / (step * ticks)) * plot;
    const grid = Array.from({ length: ticks + 1 }, (_, i) => `<line x1="0" x2="${W - right}" y1="${y(i * step)}" y2="${y(i * step)}" stroke="${i ? "#e3eaea" : "#8fa1a4"}"/><text x="${W - right + 8}" y="${y(i * step) + 3.5}" direction="ltr" text-anchor="start">${num(i * step)}</text>`).join("");
    const bar = (x, v, c) => {
      if (!(v > 0)) return "";
      const h = Math.max(1.5, top + plot - y(v)), r = Math.min(4, h), b = top + plot;
      return `<path fill="${c}" d="M${x} ${b}V${b - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${b}z"/>`;
    };
    const bars = data.map((d, i) => {
      const cx = W - right - slot * (i + 0.5);
      return bar(cx + 1, d.in, IN) + bar(cx - bw - 1, d.out, OUT) + `<text x="${cx}" y="${H - 6}" text-anchor="middle" class="m">${esc(d.label)}</text>`;
    }).join("");
    return `<section class="chart keep"><h2>الوارد والخارج لكل شهر<small class="legend"><i style="background:${IN}"></i>الواردات<i style="background:${OUT}"></i>الخارج (المصاريف + الفواتير المدفوعة)</small></h2><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="الوارد والخارج لكل شهر">${grid}${bars}</svg></section>`;
  };

  function createAnnualReportHtml({ year, rows, companyName, companyDesc, logoUrl, generatedAt }) {
    const KEYS = ["income", "expenses", "paidInvoices", "invoices", "net"];
    const totals = Object.fromEntries(KEYS.map((k) => [k, r3(rows.reduce((s, r) => s + Number(r[k] || 0), 0))]));
    const cell = (v) => (v < 0 ? `<span class="neg">${num(v)}</span>` : dash(v));
    const body = rows
      .map((r, i) => {
        const idle = KEYS.every((k) => !r[k]);
        return `<tr class="${idle ? "idle" : r.net < 0 ? "loss" : ""}"><td class="idx">${i + 1}</td><td class="name">${esc(monthLabel(r.month))}</td><td>${dash(r.income)}</td><td>${dash(r.expenses)}</td><td>${dash(r.paidInvoices)}</td><td class="n">${cell(r.net)}</td><td class="side">${dash(r.invoices)}</td></tr>`;
      })
      .join("");
    const card = (label, v, cls = "") => `<div class="${cls}"><span>${label}</span><strong>${num(v)}</strong></div>`;
    return doc({
      title: "التقرير المالي السنوي " + year,
      heading: "التقرير المالي السنوي",
      sub: "سنة " + year,
      meta: "تاريخ الطباعة: " + generatedAt,
      companyName,
      companyDesc,
      companySub: "الواردات والمصاريف والفواتير وصافي الحركة النقدية",
      logoUrl,
      landscape: true,
      style: `header{padding-bottom:5px}.logo{width:50px;height:50px}.rule{margin-bottom:8px}
        .cards{display:grid;grid-template-columns:1.25fr repeat(4,1fr);background:var(--soft);margin-bottom:8px}.cards div{padding:6px 14px}.cards div+div{border-right:1px solid var(--line)}.cards span{display:block;font-size:10.5px;color:var(--muted)}.cards strong{font-size:18px;color:var(--dark);line-height:1.35}
        .cards .net{background:var(--dark)}.cards .net.loss{background:#7d261f}.cards .net span,.cards .net strong{color:#fff}.cards .net strong{font-size:22px}
        .chart{margin-bottom:8px}.chart h2{margin-bottom:2px}.chart svg{display:block;width:100%;height:auto}.chart text{font:600 10.5px Cairo,Tahoma,Arial,sans-serif;fill:#5c6a74}.chart .m{fill:#17212b}
        .legend{display:inline-flex;align-items:center;font-size:10.5px!important}.legend i{width:10px;height:10px;border-radius:2px;margin:0 14px 0 5px}
        th{padding:4px 8px}td{padding:2.2px 8px;font-size:11px;line-height:1.4}.idx{width:10mm;color:var(--muted)}td.n{font-weight:800;color:var(--dark)}tr.idle td.name{color:#8b989f;font-weight:600}tr.loss td{background:#fcf0ee!important}.side{color:var(--muted)}tr.total .side{color:var(--dark)}.note{margin-top:5px}`,
      body: `<section class="cards">${card("صافي الحركة النقدية", totals.net, "net" + (totals.net < 0 ? " loss" : ""))}${card("الواردات", totals.income)}${card("المصاريف", totals.expenses)}${card("الفواتير المدفوعة", totals.paidInvoices)}${card("قيمة كل الفواتير", totals.invoices)}</section>
      ${chart(rows)}
      <table><thead><tr><th>#</th><th class="name">الشهر</th><th>الواردات</th><th>المصاريف</th><th>الفواتير المدفوعة</th><th>صافي الحركة النقدية</th><th>قيمة كل الفواتير</th></tr></thead><tbody>${body}
      <tr class="total"><td colspan="2" class="name">إجمالي السنة</td><td>${num(totals.income)}</td><td>${num(totals.expenses)}</td><td>${num(totals.paidInvoices)}</td><td>${cell(totals.net)}</td><td class="side">${num(totals.invoices)}</td></tr></tbody></table>
      <div class="note">الصافي = الواردات − المصاريف − الفواتير المدفوعة. «قيمة كل الفواتير» تشمل الآجلة ولا تدخل في الصافي.</div>`,
    });
  }
  return { createAnnualReportHtml };
});
