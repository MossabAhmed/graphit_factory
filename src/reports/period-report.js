/* كشف فترة محددة للطباعة: الخلاصة، والمصاريف والفواتير حسب النوع، ثم الحركات إن طُلب التفصيل. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"), require("./monthly-report.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base, root.FactoryReports));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base, monthly) {
  "use strict";
  const { esc, num, dmy, doc } = base;

  /** columns: [العنوان، محتوى الخلية (مهرَّب مسبقًا)، الصنف]. المبلغ دائمًا في العمود الأخير. */
  const table = (title, columns, rows, total) =>
    `<section class="list"><h2>${title}<small>العدد: ${rows.length}</small></h2><table><thead><tr>${columns.map((c) => `<th class="${c[2] || ""}">${c[0]}</th>`).join("")}</tr></thead><tbody>${
      rows.length
        ? rows.map((r) => `<tr>${columns.map((c) => `<td class="${c[2] || ""}">${c[1](r)}</td>`).join("")}</tr>`).join("") +
          `<tr class="total"><td class="name" colspan="${columns.length - 1}">الإجمالي</td><td>${num(total)}</td></tr>`
        : `<tr><td class="empty" colspan="${columns.length}">لا شيء في هذه الفترة</td></tr>`
    }</tbody></table></section>`;

  const types = (title, list) =>
    `<section class="keep"><h2>${title}</h2><table><tbody>${
      list.map((t) => `<tr><td class="name">${esc(t.label)}</td><td><b>${num(t.total)}</b></td></tr>`).join("") ||
      `<tr><td class="empty">لا شيء في هذه الفترة</td></tr>`
    }</tbody></table></section>`;

  const style = `.kpis{display:grid;grid-template-columns:repeat(4,1fr);background:var(--soft);margin-bottom:6px}.kpis div{padding:10px 14px}.kpis div+div{border-right:1px solid var(--line)}.kpis span{display:block;color:var(--muted);font-size:10.5px}.kpis strong{display:block;font-size:19px;color:var(--dark)}.kpis .net{background:var(--dark)}.kpis .net span,.kpis .net strong{color:#fff}.kpis .loss{background:#7d261f}
        .how{margin:0 0 16px;font-size:10px;color:var(--muted)}section.keep,section.list{margin-bottom:16px}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}.day{width:80px;white-space:nowrap}.money{width:110px}`;

  const date = ["التاريخ", (r) => dmy(r.date), "day"];
  const amount = ["المبلغ", (r) => `<b>${num(r.amount)}</b>`, "money"];
  const text = (label, get) => [label, (r) => esc(get(r) || "—"), "name"];
  const invoiceName = (r) => (r.settlement ? "سداد مورد" : [r.type, r.invoiceNumber && "#" + r.invoiceNumber].filter(Boolean).join(" "));

  const balance = (v) => (v > 0 ? "له " + num(v) : v < 0 ? "عليه " + num(-v) : "—");

  const debtsTable = (d) =>
    `<section class="list"><h2>ديون المشاريع المكتملة في الفترة<small>العدد: ${d.rows.length}</small></h2><table><thead><tr><th class="name">الزبون</th><th>اكتمل في</th><th>التكلفة</th><th>المتغاضى</th><th>الواصل</th><th>الدين</th></tr></thead><tbody>${
      d.rows.length
        ? d.rows.map((r) => `<tr><td class="name">${esc(r.name)}${r.location ? `<br/><small>${esc(r.location)}</small>` : ""}</td><td>${dmy(r.date)}</td><td>${num(r.cost)}</td><td>${num(r.waived)}</td><td>${num(r.paid)}</td><td><b>${num(r.debt)}</b></td></tr>`).join("") +
          `<tr class="total"><td class="name" colspan="2">الإجمالي</td><td>${num(d.cost)}</td><td>${num(d.waived)}</td><td>${num(d.paid)}</td><td>${num(d.debt)}</td></tr>`
        : `<tr><td class="empty" colspan="6">لم يكتمل مشروع في هذه الفترة</td></tr>`
    }</tbody></table><p class="how">الدين = التكلفة − المتغاضى − كل ما وصل من المشروع حتى تاريخ الطباعة. لا يُطرح منه سداد عام لم يُوزَّع على المشروع، ولا يدخل في الصافي.</p></section>`;

  const staffTable = (s) =>
    `<section class="list"><h2>العمال في الفترة<small>العدد: ${s.rows.length}</small></h2><table><thead><tr><th class="name">العامل</th><th>حاضر</th><th>نصف يوم</th><th>الرصيد السابق</th><th>أُضيف له</th><th>صُرف له</th><th>الرصيد في نهاية الفترة</th></tr></thead><tbody>${
      s.rows.length
        ? s.rows.map((r) => `<tr><td class="name">${esc(r.name)}</td><td>${r.present}</td><td>${r.half}</td><td>${balance(r.previous)}</td><td>${num(r.added)}</td><td>${num(r.paid)}</td><td><b>${balance(r.final)}</b></td></tr>`).join("") +
          `<tr class="total"><td class="name" colspan="4">الإجمالي</td><td>${num(s.added)}</td><td>${num(s.paid)}</td><td>لهم ${num(s.owedToWorkers)}<br/>عليهم ${num(s.owedByWorkers)}</td></tr>`
        : `<tr><td class="empty" colspan="7">لا يوجد عمال</td></tr>`
    }</tbody></table></section>`;

  /** كل حركات الفترة بتاريخها. */
  const movements = (s) =>
    table("الواردات", [date, text("من", (r) => r.customerName), text("البيان", (r) => r.description), amount], s.incomeRows, s.income) +
        table("المصاريف", [date, text("النوع", (r) => r.type), text("البيان", (r) => r.description), amount], s.expenseRows, s.expenses) +
        table("الفواتير المدفوعة", [date, text("المورّد", (r) => r.supplierName), text("البيان", invoiceName), amount], s.paidRows, s.paidInvoices) +
        (s.creditRows.length ? table("فواتير آجلة (لا تدخل في الصافي)", [date, text("المورّد", (r) => r.supplierName), text("البيان", invoiceName), amount], s.creditRows, s.creditTotal) : "");

  /** statement: ناتج FactoryDomain.period.statement، وdues: ناتج period.dues. */
  function createPeriodReportHtml({ statement: s, dues, range, days, detailed, companyName, companyDesc, logoUrl, generatedAt }) {
    const span = `من ${dmy(range.from)} إلى ${dmy(range.to)}`;
    const card = (label, value, cls = "") => `<div class="${cls}"><span>${label}</span><strong>${num(value)}</strong></div>`;
    const lists = detailed ? movements(s) : "";
    return doc({
      title: "كشف فترة " + span,
      heading: "كشف فترة محددة",
      sub: span,
      meta: "تاريخ الطباعة: " + generatedAt,
      companyName,
      companyDesc,
      companySub: "عدد الأيام: " + num(days),
      logoUrl,
      style,
      body: `<section class="kpis">${card("الواردات", s.income)}${card("المصاريف", s.expenses)}${card("الفواتير المدفوعة", s.paidInvoices)}${card("الصافي", s.net, s.net < 0 ? "net loss" : "net")}</section>
      <p class="how">الصافي = الواردات − المصاريف − الفواتير المدفوعة (النقدية وسداد الموردين).${s.creditTotal ? ` فواتير آجلة في الفترة: ${num(s.creditTotal)}، لا تدخل في الصافي حتى تُسدَّد.` : ""}</p>
      <div class="two">${types("المصاريف حسب النوع", s.expensesByType)}${types("الفواتير حسب النوع (المدفوعة والآجلة)", s.invoicesByType)}</div>
      ${debtsTable(dues.debts)}${staffTable(dues.staff)}
      ${lists}`,
    });
  }
  const names = (title, list, empty) => {
    const rest = list.slice(10);
    return `<section class="keep"><h2>${title}<small>العدد: ${list.length}</small></h2><table><tbody>${
      list.slice(0, 10).map((r) => `<tr><td class="name">${esc(r.name)}</td><td><b>${num(r.total)}</b></td></tr>`).join("") +
      (rest.length ? `<tr><td class="name">آخرون (${rest.length})</td><td>${num(sumOf(rest))}</td></tr>` : "") +
      (list.length ? `<tr class="total"><td class="name">الإجمالي</td><td>${num(sumOf(list))}</td></tr>` : `<tr><td class="empty" colspan="2">${empty}</td></tr>`)
    }</tbody></table></section>`;
  };
  const sumOf = (list) => Math.round(list.reduce((s, r) => s + r.total, 0) * 1e3) / 1e3;

  /**
   * تقرير المدير: الخلاصة مع المقارنة، ثم الديون والمستحقات، ثم المشاريع، ثم أين ذهب المال.
   * months (للسنة): [{ label, income, spent }]. appendix: العمال وكل الحركات.
   */
  function createManagerReportHtml({ kind, label, statement: s, previous, partial, dues, started, customers, suppliers, workers, months, appendix, companyName, companyDesc, logoUrl, generatedAt }) {
    const before = kind === "month" ? "الشهر السابق" : kind === "year" ? "السنة السابقة" : "المدة السابقة";
    const card = (title, key, good, cls = "") => `<div class="${cls}"><span>${title}</span><strong>${num(s[key])}</strong>${monthly.compare(s[key], previous[key], good, before)}</div>`;
    const yearTable = months && months.length
      ? `<section class="list"><h2>الأشهر</h2><table><thead><tr><th class="name">الشهر</th><th>الواردات</th><th>المنصرف</th><th>الصافي</th></tr></thead><tbody>${months
          .map((m) => `<tr><td class="name">${esc(m.label)}</td><td>${num(m.income)}</td><td>${num(m.spent)}</td><td class="${m.income < m.spent ? "neg" : ""}">${num(Math.round((m.income - m.spent) * 1e3) / 1e3)}</td></tr>`)
          .join("")}<tr class="total"><td class="name">الإجمالي</td><td>${num(s.income)}</td><td>${num(Math.round((s.expenses + s.paidInvoices) * 1e3) / 1e3)}</td><td>${num(s.net)}</td></tr></tbody></table></section>`
      : "";
    return doc({
      title: "تقرير المدير - " + label,
      heading: "تقرير المدير",
      sub: label,
      meta: "تاريخ الطباعة: " + generatedAt,
      companyName,
      companyDesc,
      logoUrl,
      style: style + `.kpis em{display:block;font-style:normal;font-size:10px;color:var(--muted);min-height:15px}.kpis em.pos{color:var(--good)}.kpis em.neg{color:var(--bad)}.kpis .net em{color:#fff}.part{margin:18px 0 10px;padding:4px 10px;background:var(--soft);border-right:4px solid var(--gold);font-size:13.5px}`,
      body: `<section class="kpis">${card("الواردات", "income", true)}${card("المصاريف", "expenses", false)}${card("الفواتير المدفوعة", "paidInvoices", false)}${card("الصافي", "net", true, s.net < 0 ? "net loss" : "net")}</section>
      <p class="how">الصافي حركة نقدية (الواردات − المصاريف − الفواتير المدفوعة) وليس ربحًا.${partial ? " المدة لم تنتهِ: المقارنة بالأيام نفسها من السابق." : ""}${s.creditTotal ? ` فواتير آجلة في المدة: ${num(s.creditTotal)}.` : ""}</p>
      <h2 class="part">الديون والمستحقات حتى تاريخ الطباعة</h2>
      <div class="two">${names("لنا على الزبائن", customers, "لا توجد ديون")}${names("علينا للموردين", suppliers, "لا توجد مستحقات")}</div>
      <p class="how">العمال: لهم علينا <b>${num(workers.owedToWorkers)}</b>، ولنا عليهم <b>${num(workers.owedByWorkers)}</b>.</p>
      <h2 class="part">المشاريع</h2>
      <p class="how">مشاريع جديدة: <b>${started}</b>. مشاريع مكتملة: <b>${dues.debts.rows.length}</b>.</p>
      ${debtsTable(dues.debts)}
      <h2 class="part">أين ذهب المال</h2>
      <div class="two">${types("المصاريف حسب النوع", s.expensesByType)}${types("الفواتير حسب النوع (المدفوعة والآجلة)", s.invoicesByType)}</div>
      ${yearTable}
      ${appendix ? `<h2 class="part">الملحق</h2>${staffTable(dues.staff)}${movements(s)}` : ""}`,
    });
  }
  return { createPeriodReportHtml, createManagerReportHtml };
});
