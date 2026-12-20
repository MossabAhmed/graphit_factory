/* كشف حسابات العمال للطباعة: أسبوعي أو شهري أو سنوي، أو يوم واحد، أو فترة محددة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, num, plain, dash, dmy, doc } = base;
  const TITLES = { week: "كشف العمال الأسبوعي", month: "كشف العمال الشهري", year: "كشف العمال السنوي" };
  const bal = (v) =>
    v > 0 ? `<span class="pos">له ${plain(v)}</span>` : v < 0 ? `<span class="neg">عليه ${plain(v)}</span>` : '<span class="zero">—</span>';

  /** kind: week | month | year | custom (يوم واحد إن تساوى طرفا الفترة). periodLabel: نص الفترة (مثل «ديسمبر 2026»). */
  function createWorkersSheetHtml({ kind = "week", sheet, periodLabel, companyName, companyDesc, logoUrl, generatedAt }) {
    const { rows, totals, start, end } = sheet, one = kind === "custom" && start === end;
    const title = one ? "كشف العمال اليومي" : kind === "custom" ? "كشف العمال لفترة محددة" : TITLES[kind];
    const body = rows
      .map(
        (r, i) => `<tr><td class="idx">${i + 1}</td><td class="name">${esc(r.name)}</td><td>${bal(r.previous)}</td><td>${dash(r.added)}</td><td>${dash(r.paid)}</td><td class="final">${bal(r.final)}</td></tr>`,
      )
      .join("");
    return doc({
      title: one ? `${title} ${start}` : `${title} ${start} - ${end}`,
      heading: title,
      sub: periodLabel,
      meta: "تاريخ الطباعة: " + generatedAt,
      companyName,
      companyDesc,
      companySub: "كشف حسابات العمال",
      logoUrl,
      style: `.range{display:flex;justify-content:center;gap:28px;margin-bottom:12px;padding:7px;background:var(--soft);font-size:11.5px;color:var(--muted)}.range b{color:var(--dark);font-size:13px;margin-right:5px}
        td{padding:7.5px 8px;font-size:12px}.idx{width:9mm;color:var(--muted)}th:nth-child(2){width:30%}.final{background:var(--soft)!important}
        .sums{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.sums div{border-top:2px solid var(--line);padding:7px 2px}.sums span{display:block;color:var(--muted);font-size:10.5px}.sums strong{font-size:18px}`,
      body: `<div class="range">${one ? `<span>اليوم<b>${dmy(start)}</b></span>` : `<span>من ${kind === "week" ? "الجمعة" : ""}<b>${dmy(start)}</b></span><span>إلى ${kind === "week" ? "الخميس" : ""}<b>${dmy(end)}</b></span>`}</div>
      <table><thead><tr><th>#</th><th class="name">العامل</th><th>الرصيد السابق</th><th>أُضيف لرصيده</th><th>صُرف له</th><th>الرصيد النهائي</th></tr></thead>
      <tbody>${body || '<tr><td colspan="6" class="empty">لا يوجد عمال مسجّلون</td></tr>'}
      <tr class="total"><td colspan="3" class="name">الإجمالي</td><td>${num(totals.added)}</td><td>${num(totals.paid)}</td><td></td></tr></tbody></table>
      <section class="sums keep"><div><span>مستحقات العمال (لهم)</span><strong class="pos">${num(totals.owedToWorkers)}</strong></div><div><span>مستحقاتنا منهم (عليهم)</span><strong class="neg">${num(totals.owedByWorkers)}</strong></div></section>
      <div class="note">الرصيد النهائي = الرصيد السابق + ما أُضيف لرصيده − ما صُرف له. الرصيد الافتتاحي محسوب ضمن الرصيد السابق.</div>`,
    });
  }
  return { createWorkersSheetHtml };
});
