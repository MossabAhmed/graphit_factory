/* ورقة كشف العمال الأسبوعي (الجمعة → الخميس) للطباعة أو الحفظ PDF. تُحمَّل بعد annual-report.js. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory());
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
  const num = (v) => Number(v || 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
  const dmy = (ymd) => {
    const [y, m, d] = String(ymd || "").split("-");
    return d && m && y ? `${d}/${m}/${y}` : esc(ymd);
  };
  const bal = (v) =>
    v > 0 ? `<span class="pos">له ${num(v)}</span>` : v < 0 ? `<span class="neg">عليه ${num(-v)}</span>` : `<span class="zero">—</span>`;
  const days = (r) => {
    const n = r.present + r.half * 0.5;
    return n ? num(n) : "—";
  };

  function createWeeklyWorkersHtml({ sheet, companyName, logoUrl, generatedAt }) {
    const { rows, totals, start, end } = sheet;
    const body = rows
      .map(
        (r, i) => `<tr><td>${i + 1}</td><td class="name">${esc(r.name)}</td><td>${days(r)}</td><td>${bal(r.previous)}</td>
        <td>${r.added ? num(r.added) : "—"}</td><td>${r.paid ? num(r.paid) : "—"}</td><td class="final">${bal(r.final)}</td><td class="sign"></td></tr>`,
      )
      .join("");
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>كشف العمال الأسبوعي ${esc(start)} - ${esc(end)}</title><style>
      @page{size:A4 portrait;margin:10mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{margin:0;background:#eef2f1;color:#17212b;font-family:Cairo,Arial,Tahoma,sans-serif;font-size:12px}
      .page{width:190mm;margin:0 auto;background:#fff;padding:9mm 10mm 11mm}.topline{height:5mm;margin:-9mm -10mm 7mm;background:linear-gradient(90deg,#0b3e42,#125b5f,#d8a84e)}
      .header{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #dce6e7;padding-bottom:10px}.identity{display:flex;align-items:center;gap:12px}.logo{width:58px;height:58px;border-radius:12px;object-fit:cover}.company{font-size:19px;font-weight:800;color:#0b3e42}.subtitle{font-size:11px;color:#64727d}.meta{font-size:11px;color:#64727d;text-align:left}
      .title{font-size:20px;font-weight:800;color:#0b3e42;margin:14px 0 8px;text-align:center}
      .week{display:flex;justify-content:center;gap:10px;margin-bottom:12px}.week div{border:1px solid #dce6e7;border-radius:10px;padding:7px 16px;background:#f8fbfa;text-align:center}.week span{display:block;font-size:10px;color:#64727d}.week strong{font-size:14px;color:#0b3e42}
      table{width:100%;border-collapse:collapse;border:1px solid #dce6e7}th{background:#0b3e42;color:#fff;padding:8px 5px;font-size:11px}td{padding:8px 5px;border-top:1px solid #dce6e7;text-align:center}td.name{text-align:right;font-weight:700}
      tbody tr:nth-child(even) td{background:#f8fbfa}td.sign{width:26mm}.pos{color:#047857;font-weight:800}.neg{color:#b91c1c;font-weight:800}.zero{color:#94a3b8}.final{background:#f1f7f6!important}
      .total td{background:#e6f1ef!important;font-weight:800;color:#0b3e42;border-top:2px solid #125b5f}
      .cards{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:12px}.card{border:1px solid #dce6e7;border-radius:10px;padding:8px 10px}.card span{display:block;color:#64727d;font-size:10px}.card strong{font-size:15px}
      .footer{margin-top:16px;text-align:center;color:#64727d;font-size:10px}@media print{body{background:#fff}.page{width:auto;margin:0;padding:0}.topline{margin:0 0 7mm}}
      </style></head><body><main class="page"><div class="topline"></div>
      <header class="header"><div class="identity"><img class="logo" src="${esc(logoUrl)}" alt="الشعار" onerror="this.style.display='none'" /><div><div class="company">${esc(companyName)}</div><div class="subtitle">كشف حسابات العمال</div></div></div><div class="meta">تاريخ الطباعة<br/><strong>${esc(generatedAt)}</strong></div></header>
      <h1 class="title">كشف العمال الأسبوعي</h1>
      <div class="week"><div><span>بداية الأسبوع (الجمعة)</span><strong>${dmy(start)}</strong></div><div><span>نهاية الأسبوع (الخميس)</span><strong>${dmy(end)}</strong></div></div>
      <table><thead><tr><th>#</th><th>العامل</th><th>أيام العمل</th><th>الرصيد السابق</th><th>أُضيف لرصيده</th><th>صُرف له</th><th>الرصيد النهائي</th><th>التوقيع</th></tr></thead>
      <tbody>${body || '<tr><td colspan="8">لا يوجد عمال مسجّلون</td></tr>'}
      <tr class="total"><td colspan="4" class="name">الإجمالي</td><td>${num(totals.added)}</td><td>${num(totals.paid)}</td><td colspan="2"></td></tr></tbody></table>
      <section class="cards"><div class="card"><span>مستحقات العمال (لهم)</span><strong class="pos">${num(totals.owedToWorkers)}</strong></div><div class="card"><span>مستحقاتنا منهم (عليهم)</span><strong class="neg">${num(totals.owedByWorkers)}</strong></div></section>
      <div class="footer">الرصيد النهائي = الرصيد السابق + ما أُضيف لرصيده − ما صُرف له · ${esc(companyName)}</div></main></body></html>`;
  }

  return { createWeeklyWorkersHtml };
});
