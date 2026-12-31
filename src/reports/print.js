/* فتح المطبوعات من مكان واحد، وتجهيز بيانات الفاتورة والتقريرين الشهري والسنوي لقوالبها. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.print = ({ FD, brandStore, logoUrl, toast }) => {
    const { round3, monthKey } = FD.money;
    const { today, now, formatDateTime, monthLabel, shiftMonth } = FD.dates;
    const { amountToWords } = FD.text;
    const { projectSummary, customerOutstanding, countedIncome } = FD.projects;
    const { paidInvoicesForMonth, supplierStatement } = FD.suppliers;

    /* فتح نافذة الطباعة: تنتظر الخط والشعار (بحد أقصى) ثم تطبع مرة واحدة. */
    function openPrintNow(html, what) {
      if (!html) return toast("تعذر تجهيز " + what + ".");
      const view = window.open("", "_blank", "width=1000,height=1000");
      if (!view) return toast("يرجى السماح بالنوافذ المنبثقة لطباعة " + what + ".");
      view.document.open();
      view.document.write(html);
      view.document.close();
      let printed = false;
      const print = () => {
          if (printed || view.closed) return;
          printed = true;
          try {
            view.focus();
            view.print();
          } catch (error) {
            console.error("Print failed:", error);
          }
        },
        ready = () => {
          const fonts = view.document.fonts;
          if (fonts && fonts.ready) {
            fonts.ready.then(print, print);
          } else {
            print();
          }
        };
      if (view.document.readyState === "complete") {
        ready();
      } else {
        view.onload = ready;
      }
      window.setTimeout(print, 3000);
    }

    /* كل المطبوعات تمر من هنا: تظهر معاينة داخل الموقع أولًا (src/ui/app-extras.js)، ومنها تُفتح نافذة الطباعة */
    function openPrint(html, what) {
      if (!html) return toast("تعذر تجهيز " + what + ".");
      if (window.__factoryPreview) window.dispatchEvent(new CustomEvent("factory:print-preview", { detail: { html, what } }));
      else openPrintNow(html, what);
    }

    const reportTemplates = () => window.FactoryReports || {};

    function printProjectInvoice(project, income = []) {
      const summary = projectSummary(project, income),
        net = Math.max(0, round3(summary.cost - summary.waived)),
        remaining = Math.max(0, summary.remaining),
        settled = summary.settled || (net > 0 && remaining === 0 && summary.surplus === 0),
        templates = reportTemplates();
      openPrint(
        templates.createProjectInvoiceHtml &&
          templates.createProjectInvoiceHtml({
            project,
            summary,
            net,
            netWords: amountToWords(net),
            statusLabel: summary.surplus > 0 ? "خالص — رصيد للزبون" : settled ? "خالص" : "غير خالص",
            isSettled: settled || summary.surplus > 0,
            items: (project.measurements || []).flatMap((measure) =>
              (measure.entries || []).map((entry) => ({
                label: entry.label || entry.name || "بند قياس نهائي",
                quantity: Number(entry.quantity || 0),
                unitPrice: Number(entry.unitPrice || 0),
                total: Number(entry.total || entry.totalAmount || 0),
              })),
            ),
            invoiceNumber: FD.invoiceNumber.formatInvoiceNumber(project.invoiceSerial) || "—",
            today: today(),
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            address: brandStore.current.address,
            contacts: brandStore.current.contacts,
            logoUrl: logoUrl(),
          }),
        "الفاتورة",
      );
    }

    function printMonthlyReport({
      month,
      projects = [],
      invoices = [],
      expenses: expensesProp = [],
      income = [],
      customers = [],
      suppliers = [],
    }) {
      const inc = countedIncome(projects, income),
        prev = shiftMonth(month, -1),
        /* الشهر الجاري يُقارن بالأيام نفسها من السابق، كما في الصفحة */
        upto = FD.monthReport.build({ month, today: today() }).uptoDay,
        inMonth = (list, month) => list.filter((item) => monthKey(item.date) === month && !(upto && month === prev && Number(String(item.date).slice(8, 10)) > upto)),
        sum = (list) => list.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        totals = (monthOf) => {
          const income = sum(inMonth(inc, monthOf)),
            expenses = sum(inMonth(expensesProp, monthOf)),
            paidInvoices = paidInvoicesForMonth(inMonth(invoices, monthOf), suppliers.map((item) => ({ transactions: inMonth(item.transactions || [], monthOf) })), monthOf);
          return {
            income,
            expenses,
            invoices: sum(inMonth(invoices, monthOf)),
            paidInvoices,
            net: round3(income - expenses - paidInvoices),
          };
        },
        ranked = (list) => list.filter((item) => item.total > 0).sort((left, right) => right.total - left.total),
        templates = reportTemplates();
      openPrint(
        templates.createMonthlyReportHtml &&
          templates.createMonthlyReportHtml({
            monthLabel: monthLabel(month),
            prevLabel: monthLabel(prev).split(" ")[0] + (upto ? " (حتى يوم " + upto + ")" : ""),
            current: totals(month),
            previous: totals(prev),
            incomeCount: inMonth(inc, month).length,
            expenses: inMonth(expensesProp, month),
            invoices: inMonth(invoices, month),
            customers: ranked(
              customers.map((customer) => ({ name: customer.name, total: customerOutstanding(customer, projects, income).total })),
            ),
            suppliers: ranked(suppliers.map((supplier) => ({ name: supplier.name, total: supplierStatement(supplier, invoices).owed }))),
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            logoUrl: logoUrl(),
            generatedAt: formatDateTime(now()),
          }),
        "التقرير الشهري",
      );
    }

    function printAnnualReport({ year, invoices = [], expenses = [], income = [], suppliers = [] }) {
      const templates = reportTemplates(),
        finance = window.FactoryFinance;
      openPrint(
        templates.createAnnualReportHtml &&
          finance &&
          templates.createAnnualReportHtml({
            year,
            rows: finance.buildAnnualRows({ year, invoices, expenses, income, suppliers }),
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            logoUrl: logoUrl(),
            generatedAt: formatDateTime(now()),
          }),
        "التقرير السنوي",
      );
    }

    function printSpendReport(report) {
      const templates = reportTemplates(), html = templates.createSpendReportHtml && templates.createSpendReportHtml({ report, monthLabel: monthLabel(report.month),
        prevLabel: monthLabel(report.previous).split(" ")[0] + (report.uptoDay ? " (حتى يوم " + report.uptoDay + ")" : ""), companyName: brandStore.current.name, companyDesc: brandStore.current.desc, logoUrl: logoUrl(), generatedAt: formatDateTime(now()) });
      openPrint(html, "تقرير المصاريف والفواتير");
    }

    function printPeriodReport({ range, income = [], expenses = [], invoices = [], suppliers = [], projects = [], rawIncome = [], workers = [], attendance = [], detailed = true }) {
      const templates = reportTemplates(), period = FD.period;
      openPrint(
        templates.createPeriodReportHtml &&
          templates.createPeriodReportHtml({
            statement: period.statement({ range, income, expenses, invoices, suppliers }),
            dues: period.dues({ range, projects, income: rawIncome, workers, attendance }),
            range,
            days: period.daysBetween(range.from, range.to) + 1,
            detailed,
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            logoUrl: logoUrl(),
            generatedAt: formatDateTime(now()),
          }),
        "كشف الفترة",
      );
    }

    function printManagerReport({ kind, value, appendix, projects = [], invoices = [], expenses = [], income = [], customers = [], suppliers = [], workers = [], attendance = [] }) {
      const templates = reportTemplates(), period = FD.period,
        { range, previous, partial } = period.managerRange(kind, value, today()),
        data = { income: countedIncome(projects, income), expenses, invoices, suppliers },
        ranked = (list) => list.filter((item) => item.total > 0).sort((left, right) => right.total - left.total),
        /* جدول الأشهر للسنة، حتى الشهر الحالي فقط */
        months = kind === "year"
          ? period.monthlySeries({ endMonth: range.to.slice(0, 7), ...data }).filter((m) => m.month <= today().slice(0, 7)).map((m) => ({ ...m, label: monthLabel(m.month) }))
          : null;
      openPrint(
        templates.createManagerReportHtml &&
          templates.createManagerReportHtml({
            kind,
            label: kind === "month" ? monthLabel(String(value)) : kind === "year" ? "سنة " + value : "من " + FD.dates.dayMonthYear(range.from) + " إلى " + FD.dates.dayMonthYear(range.to),
            statement: period.statement({ range, ...data }),
            previous: period.summary({ range: previous, ...data }),
            partial,
            dues: period.dues({ range, projects, income, workers, attendance }),
            started: projects.filter((p) => period.inRange(p.dateCreated, range)).length,
            customers: ranked(customers.map((c) => ({ name: c.name, total: customerOutstanding(c, projects, income).total }))),
            suppliers: ranked(suppliers.map((s) => ({ name: s.name, total: supplierStatement(s, invoices).owed }))),
            workers: FD.workers.workersTotals(workers),
            months,
            appendix,
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            logoUrl: logoUrl(),
            generatedAt: formatDateTime(now()),
          }),
        "تقرير المدير",
      );
    }

    return { printManagerReport, printPeriodReport, printSpendReport, openPrint, openPrintNow, reportTemplates, printProjectInvoice, printMonthlyReport, printAnnualReport };
  };
})();
