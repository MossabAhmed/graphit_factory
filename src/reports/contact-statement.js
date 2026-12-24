/* كشف حساب العميل أو المورد للطباعة. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.contactStatement = ({ FD, brandStore, logoUrl, openPrint, reportTemplates }) => {
    const { round3 } = FD.money;
    const { today, dayMonthYear } = FD.dates;
    const { formatNumber, escapeHtml, integerToWords } = FD.text;
    const { ledgerBalance, customerDirectPayments, projectPayments, projectSummary } = FD.projects;
    const { supplierStatement } = FD.suppliers;

    function printContactStatement(kind, contact, { invoices = [], projects = [], income = [] } = {}) {
      const isSupplier = kind === "supplier",
        byDate = (left, right) => (left.date || "").localeCompare(right.date || ""),
        cell = (content, className = "") => `<td${className ? ` class="${className}"` : ""}>${content}</td>`,
        table = (headers, rows, emptyText) =>
          `<table><thead><tr>${headers.map((title) => `<th>${title}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.join("") : `<tr><td colspan="${headers.length}" class="empty">${emptyText}</td></tr>`}</tbody></table>`,
        section = (title, body) => `<h3 class="sec">${title}</h3>${body}`,
        summaryRow = (label, value, className = "") =>
          `<div class="sum-row ${className}"><span>${label}</span><strong>${value}</strong></div>`;
      let body = "",
        summaryHtml = "",
        closing = 0,
        reversed = false;
      if (isSupplier) {
        const statement = supplierStatement(contact, invoices),
          transactions = [...(contact.transactions || [])].sort(byDate),
          invoiceTxIds = new Set(statement.rows.map((row) => row.invoice.debtTransactionId)),
          title = transactions.filter((item) => item.supplierPayment),
          manual = transactions.filter((item) => !item.supplierPayment && !invoiceTxIds.has(item.id));
        body += section(
          "الفواتير الآجلة",
          table(
            ["التاريخ", "رقم الفاتورة", "النوع", "المبلغ", "المسدد", "المتبقي"],
            statement.rows.map(
              (row) =>
                `<tr>${cell(dayMonthYear(row.invoice.date))}${cell(escapeHtml(row.invoice.invoiceNumber || "—"))}${cell(escapeHtml(row.invoice.type || ""))}${cell(formatNumber(row.invoice.amount))}${cell(formatNumber(row.paid), "good")}${cell(row.remaining ? formatNumber(row.remaining) : "مسددة", row.remaining ? "bad" : "good")}</tr>`,
            ),
            "لا توجد فواتير آجلة",
          ),
        );
        body += section(
          "دفعات السداد",
          table(
            ["التاريخ", "البيان", "المبلغ"],
            title.map(
              (item) =>
                `<tr>${cell(dayMonthYear(item.date))}${cell(escapeHtml(item.note || "سداد"), "name")}${cell(formatNumber(item.amount), "good")}</tr>`,
            ),
            "لا توجد دفعات سداد",
          ),
        );
        if (manual.length) {
          body += section(
            "حركات يدوية",
            table(
              ["التاريخ", "البيان", "النوع", "المبلغ"],
              manual.map(
                (item) =>
                  `<tr>${cell(dayMonthYear(item.date))}${cell(escapeHtml(item.note || ""), "name")}${cell(item.type === "debit" ? "زيادة علينا" : "رصيد لنا / تسوية")}${cell(formatNumber(item.amount), item.type === "debit" ? "bad" : "good")}</tr>`,
              ),
              "",
            ),
          );
        }
        const net = statement.invoiceDebt + statement.manualBalance - statement.paymentExcess;
        closing = Math.abs(net);
        reversed = net <= 0;
        summaryHtml = net > 0 ? "المستحق للمورد (علينا)" : net < 0 ? "رصيد لنا عند المورد" : "الرصيد";
        body += `<div class="summary">${summaryRow("إجمالي الفواتير الآجلة", formatNumber(statement.totalInvoices))}${summaryRow("المسدد من الفواتير", formatNumber(statement.invoicePaid), "good")}${summaryRow("المتبقي من الفواتير", formatNumber(statement.invoiceDebt))}${summaryRow("حركات يدوية (علينا)", formatNumber(statement.manualBalance))}${statement.paymentExcess > 0 ? summaryRow("دفعات زائدة (رصيد لنا)", formatNumber(statement.paymentExcess), "good") : ""}${summaryRow(summaryHtml, formatNumber(closing), "main")}</div>`;
      } else {
        const transactions = [...(contact.transactions || [])].sort(byDate);
        let running = 0;
        const rows = transactions.map(
            (item) => (
              (running += item.type === "debit" ? Number(item.amount || 0) : -Number(item.amount || 0)),
              `<tr>${cell(dayMonthYear(item.date))}${cell(escapeHtml(item.note || (item.type === "debit" ? "زيادة دين" : "تسديد")), "name")}${cell(item.type === "debit" ? formatNumber(item.amount) : "", "bad")}${cell(item.type === "credit" ? formatNumber(item.amount) : "", "good")}${cell(formatNumber(running))}</tr>`
            ),
          ),
          title = ledgerBalance(contact),
          summaries = projects.map((project) => ({ p: project, m: projectSummary(project, income) })),
          projectsRemaining = summaries.reduce((sum, item) => round3(sum + item.m.remaining), 0),
          projectsSurplus = summaries.reduce((sum, item) => round3(sum + item.m.surplus), 0),
          projectRows = summaries.map(
            ({ p: project, m: summary }) =>
              `<tr>${cell(escapeHtml(project.location || "بدون موقع"), "name")}${cell(escapeHtml(project.status || ""))}${cell(formatNumber(summary.cost))}${cell(summary.waived ? formatNumber(summary.waived) : "—")}${cell(formatNumber(summary.paid), "good")}${cell(summary.remaining ? "باقي " + formatNumber(summary.remaining) : summary.surplus ? "رصيد له " + formatNumber(summary.surplus) : summary.advance ? "دفعة مقدمة " + formatNumber(summary.advance) : summary.settled ? "خالص" : "بانتظار الكيل", summary.remaining ? "bad" : "good")}</tr>`,
          ),
          payments = summaries
            .flatMap(({ p: project }) => projectPayments(project, income).map((item) => ({ ...item, project: project })))
            .sort(byDate)
            .map(
              (item) =>
                `<tr>${cell(dayMonthYear(item.date))}${cell(escapeHtml(item.project.location || item.project.customerName || ""), "name")}${cell(escapeHtml(item.description || "دفعة"))}${cell(formatNumber(item.amount), "good")}</tr>`,
            ),
          directPayments = customerDirectPayments(contact, income),
          directTotal = directPayments.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
          directRows = directPayments.map(
            (item) =>
              `<tr>${cell(dayMonthYear(item.date))}${cell(escapeHtml(item.description || "دفعة"), "name")}${cell(formatNumber(item.amount), "good")}</tr>`,
          );
        body += section("حركات الحساب اليدوية", table(["التاريخ", "البيان", "عليه", "له", "الرصيد"], rows, "لا توجد حركات يدوية"));
        body += section(
          "المشاريع",
          table(["الموقع", "الحالة", "التكلفة", "الخصم", "الواصل", "الموقف"], projectRows, "لا توجد مشاريع مرتبطة"),
        );
        body += section("دفعات المشاريع", table(["التاريخ", "المشروع", "البيان", "المبلغ"], payments, "لا توجد دفعات على المشاريع"));
        body += section("دفعات مباشرة (بدون مشروع)", table(["التاريخ", "البيان", "المبلغ"], directRows, "لا توجد دفعات مباشرة"));
        const due = title + projectsRemaining - projectsSurplus - directTotal;
        closing = Math.abs(due);
        reversed = due <= 0;
        summaryHtml = due > 0 ? "المستحق على الزبون" : due < 0 ? "رصيد للزبون" : "الرصيد";
        body += `<div class="summary">${summaryRow("الرصيد اليدوي", formatNumber(title))}${summaryRow("باقي المشاريع", formatNumber(projectsRemaining))}${projectsSurplus > 0 ? summaryRow("رصيد فائض مشاريع مكتملة (−)", formatNumber(projectsSurplus), "good") : ""}${directTotal > 0 ? summaryRow("دفعات مباشرة (−)", formatNumber(directTotal), "good") : ""}${summaryRow(summaryHtml, formatNumber(closing), "main")}</div>`;
      }
      const title = (isSupplier ? "كشف حساب مورّد" : "كشف حساب زبون") + " - " + (contact.name || ""),
        logo = logoUrl();
      const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${escapeHtml(title)}</title>${(reportTemplates().base || {}).FONT || ""}<style>
    @page{size:A4 portrait;margin:10mm}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    :root{--ink:#17212b;--muted:#64727d;--brand:#125b5f;--brand-dark:#0b3e42;--gold:#d8a84e;--line:#dce6e7;--soft:#f1f7f6}
    body{margin:0;background:#eef2f1;color:var(--ink);font-family:'Cairo',Arial,Tahoma,sans-serif;font-size:12px}
    .page{width:210mm;margin:0 auto;background:#fff;padding:8mm 12mm 10mm}
    .topline{height:5mm;margin:-8mm -12mm 6mm;background:linear-gradient(90deg,var(--brand-dark),var(--brand),var(--gold))}
    .header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:8px;border-bottom:1px solid var(--line)}
    .identity{display:flex;align-items:center;gap:12px}
    .logo{width:54px;height:54px;border-radius:12px;object-fit:contain}
    .company{font-size:19px;font-weight:800;color:var(--brand-dark)}
    .subtitle{font-size:11px;color:var(--muted);font-weight:600}
    .address{font-size:10px;color:var(--muted);margin-top:3px}
    .meta{font-size:11px;color:var(--muted);text-align:left}
    .meta b{color:var(--brand-dark)}
    .title-row{display:flex;align-items:center;justify-content:space-between;margin:10px 0 6px}
    .title{font-size:19px;font-weight:800;color:var(--brand-dark);margin:0}
    .badge{border-radius:999px;background:var(--brand);color:#fff;padding:5px 14px;font-size:10px;font-weight:700}
    .party{border:1px solid var(--line);border-radius:12px;padding:7px 12px;background:var(--soft);display:flex;gap:24px;flex-wrap:wrap}
    .party span{color:var(--muted);font-size:10px;display:block}
    .party strong{font-size:13px}
    .sec{font-size:13px;color:var(--brand-dark);margin:12px 0 5px}
    table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
    th{background:var(--brand-dark);color:#fff;padding:6px 5px;font-size:10.5px}
    td{padding:5px;border-top:1px solid var(--line);text-align:center;font-size:11px}
    td.name{text-align:right}
    td.empty{color:var(--muted);padding:12px}
    td.good{color:#267044;font-weight:700}td.bad{color:#a04336;font-weight:700}
    tbody tr:nth-child(even) td{background:#f8fbfa}
    tr{page-break-inside:avoid}
    .summary{margin:14px 0 0 auto;width:62%;border:1px solid var(--line);border-radius:12px;overflow:hidden;page-break-inside:avoid}
    .sum-row{display:flex;justify-content:space-between;padding:6px 11px;font-size:11px}
    .sum-row+.sum-row{border-top:1px solid var(--line)}
    .sum-row.good{color:#267044}
    .sum-row.main{background:${reversed ? "#267044" : "#a04336"};color:#fff;font-size:13px;font-weight:800}
    .words{margin-top:8px;font-size:11px;font-weight:700;color:var(--ink)}
    .signatures{display:grid;grid-template-columns:1fr 1fr;gap:45px;margin:22px 20px 0;text-align:center;color:var(--muted);font-size:10px;page-break-inside:avoid}
    .signature-line{border-top:1px solid #9daeb0;margin-top:20px;padding-top:4px}
    .footer{margin-top:14px;padding:7px;background:var(--brand-dark);color:#fff;text-align:center;font-size:10.5px;font-weight:700;border-radius:8px}
    @media print{body{background:#fff}.page{margin:0;width:auto;padding:0}.topline{margin:0 0 6mm}}
  </style></head><body><main class="page"><div class="topline"></div>
    <header class="header"><div class="identity"><img class="logo" onerror="this.style.display='none'" src="${logo}" alt="" /><div><div class="company">${escapeHtml(brandStore.current.name)}</div>${brandStore.current.desc ? `<div class="subtitle">${escapeHtml(brandStore.current.desc)}</div>` : ""}${brandStore.current.address ? `<div class="address">${escapeHtml(brandStore.current.address)}</div>` : ""}</div></div><div class="meta">تاريخ الكشف<br><b>${dayMonthYear(today())}</b></div></header>
    <div class="title-row"><h1 class="title">${isSupplier ? "كشف حساب مورّد" : "كشف حساب زبون"}</h1><span class="badge">${summaryHtml}: ${formatNumber(closing)} دينار</span></div>
    <div class="party"><div><span>${isSupplier ? "اسم المورّد" : "اسم الزبون"}</span><strong>${escapeHtml(contact.name || "")}</strong></div>${contact.phone ? `<div><span>الهاتف</span><strong>${escapeHtml(contact.phone)}</strong></div>` : ""}</div>
    ${body}
    <div class="words">${summaryHtml}: ${escapeHtml(integerToWords(closing))} دينار ليبي فقط لا غير</div>
    <div class="signatures"><div><div class="signature-line">توقيع المحاسب</div></div><div><div class="signature-line">توقيع ${isSupplier ? "المورّد" : "الزبون"}</div></div></div>
    <div class="footer">${escapeHtml(brandStore.current.name)}</div>
  </main></body></html>`;
      openPrint(html, "الكشف");
    }

    return { printContactStatement };
  };
})();
