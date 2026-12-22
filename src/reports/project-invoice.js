/* فاتورة القياس النهائي للمشروع. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, num, dash, dmy, doc } = base;

  /** summary: ناتج projectSummary. net: الصافي بعد الخصم. items: بنود القياس. contacts: [{ name, phone }]. */
  function createProjectInvoiceHtml({ project, summary, net, netWords, statusLabel, isSettled, items, invoiceNumber, today, companyName, companyDesc, address = "", contacts = [], logoUrl }) {
    const rows = items
      .map((r, i) => `<tr><td class="idx">${i + 1}</td><td class="name">${esc(r.label)}</td><td>${dash(r.quantity)}</td><td>${dash(r.unitPrice)}</td><td class="amount">${num(r.total)}</td></tr>`)
      .join("");
    const balance = summary.surplus > 0 ? ["رصيد للزبون", summary.surplus, "ok"] : summary.advance > 0 ? ["دفعة مقدمة", summary.advance, "ok"] : ["الباقي", summary.remaining, summary.remaining > 0 ? "due" : "ok"];
    const line = (label, value, cls = "") => `<div class="sum ${cls}"><span>${label}</span><strong>${value}</strong></div>`;
    return doc({
      title: "فاتورة قياس نهائي - " + (project.customerName || ""),
      heading: "فاتورة قياس نهائي",
      sub: "رقم " + invoiceNumber,
      meta: "التاريخ: " + dmy(today),
      companyName,
      companyDesc,
      companySub: [
        address && esc(address),
        contacts.map((c) => `<span class="tel">${c.name ? esc(c.name) + " " : ""}<bdi dir="ltr">${esc(c.phone)}</bdi></span>`).join(""),
      ].filter(Boolean).join("<br/>"),
      logoUrl,
      style: `.tel{white-space:nowrap;margin-left:12px;color:var(--ink);font-weight:600}
        .info{display:grid;grid-template-columns:1.4fr 1.4fr 1fr;gap:0;margin-bottom:12px;background:var(--soft)}.info div{padding:8px 12px}.info div+div{border-right:1px solid var(--line)}.info span{display:block;font-size:10px;color:var(--muted)}.info b{font-size:14px;font-weight:800;overflow-wrap:anywhere}
        .idx{width:9mm;color:var(--muted)}th:nth-child(2){width:44%}.amount{font-weight:800;color:var(--dark)}
        .close{display:grid;grid-template-columns:1fr 78mm;gap:18px;margin-top:14px;align-items:start}
        .words span{display:block;font-size:10.5px;color:var(--muted)}.words b{font-size:13px;line-height:1.8}
        .state{display:inline-block;margin-top:8px;border-radius:4px;padding:3px 12px;font-weight:800;font-size:11px}.state.ok{background:#e2f1e8;color:var(--good)}.state.due{background:#fdeeda;color:#875008}
        .sum{display:flex;justify-content:space-between;align-items:center;padding:6px 12px;border-bottom:1px solid var(--line)}.sum strong{font-size:13px}
        .sum.main{background:var(--dark);color:#fff;font-weight:700;font-size:13px;border:0;padding:8px 12px}.sum.main strong{font-size:20px}
        .sum.final{font-weight:800;font-size:13px;border:0;padding:8px 12px}.sum.final strong{font-size:17px}.sum.final.due{background:#fcece9;color:var(--bad)}.sum.final.ok{background:#e2f1e8;color:var(--good)}
        .signs{display:grid;grid-template-columns:1fr 1fr;gap:60px;margin:26px 20px 0;text-align:center;color:var(--muted);font-size:10.5px}.signs i{display:block;height:30px;border-bottom:1px solid #8fa1a4;margin-bottom:4px}`,
      body: `<section class="info"><div><span>اسم الزبون</span><b>${esc(project.customerName || "غير محدد")}</b></div><div><span>موقع المشروع</span><b>${esc(project.location || "غير محدد")}</b></div><div><span>تاريخ إنشاء المشروع</span><b>${project.dateCreated ? dmy(project.dateCreated) : "غير محدد"}</b></div></section>
      <table><thead><tr><th>#</th><th class="name">البند / القياس النهائي</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty">لا توجد قياسات نهائية مسجلة</td></tr>'}</tbody></table>
      <div class="keep"><section class="close"><div class="words"><span>صافي الفاتورة بالحروف</span><b>${esc(netWords)} ليبي فقط لا غير</b><br/><div class="state ${isSettled ? "ok" : "due"}">الحالة: ${esc(statusLabel)}</div></div>
      <div>${summary.waived > 0 ? line("الإجمالي قبل الخصم", num(summary.cost)) + line("الخصم", num(-summary.waived)) : ""}${line("صافي الفاتورة", num(net), "main")}${line("المدفوع", num(summary.paid))}${line(balance[0], num(balance[1]), "final " + balance[2])}</div></section>
      <div class="signs"><div>إعداد الفاتورة<i></i>التوقيع</div><div>اعتماد الإدارة<i></i>التوقيع والختم</div></div>
      <div class="note">شكرا لتعاملكم معنا</div></div>`,
    });
  }
  return { createProjectInvoiceHtml };
});
