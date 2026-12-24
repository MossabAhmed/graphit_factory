/* التقارير. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.reports = ({
    React,
    FD,
    Badge,
    EmptyState,
    Icon,
    PageHead,
    Period,
    PrimaryButton,
    SecondaryButton,
    StatCard,
    Tabs,
    TextInput,
    TypeBars,
    downloadBlob,
    loadXlsx,
    printAnnualReport,
    printMonthlyReport,
    toast,
  }) => {
    const { useState } = React;
    const h = React.createElement;
    const { round3, monthKey } = FD.money;
    const { today, monthLabel, shiftMonth, excelDate } = FD.dates;
    const { formatNumber } = FD.text;
    const { customerOutstanding, projectPayments, projectCost, countedIncome } = FD.projects;
    const { paidInvoicesForMonth, supplierStatement } = FD.suppliers;

    function ReportsPage({
      month,
      setMonth,
      projects,
      invoices,
      expenses,
      income,
      attendance,
      workers,
      customers,
      suppliers,
      downloadsNs,
      typeRecord,
    }) {
      const [mode, setMode] = useState("month"),
        inMonth = (list, dateField) => list.filter((item) => monthKey(item[dateField || "date"]) === month),
        allIncome = countedIncome(projects, income),
        monthIncome = inMonth(allIncome),
        monthExpenses = inMonth(expenses),
        monthInvoices = inMonth(invoices),
        incomeTotal = monthIncome.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        expensesTotal = monthExpenses.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        invoicesTotal = monthInvoices.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        paidInvoices = paidInvoicesForMonth(invoices, suppliers, month),
        net = round3(incomeTotal - expensesTotal - paidInvoices),
        /* الشهر السابق للمقارنة */
        previousMonth = shiftMonth(month, -1),
        sumOfMonth = (list, monthOf) =>
          list.filter((item) => monthKey(item.date) === monthOf).reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        previousIncome = sumOfMonth(allIncome, previousMonth),
        previousExpenses = sumOfMonth(expenses, previousMonth),
        previousInvoices = sumOfMonth(invoices, previousMonth),
        previousPaid = paidInvoicesForMonth(invoices, suppliers, previousMonth),
        previousNet = round3(previousIncome - previousExpenses - previousPaid),
        /* سهم المقارنة: higherIsGood = هل الزيادة جيدة (الواردات والصافي) أم سيئة (المصاريف والفواتير) */
        delta = (cur, prev, higherIsGood, extra) => {
          const name = monthLabel(previousMonth).split(" ")[0];
          let el;
          if (!prev && !cur) el = null;
          else if (!prev) el = h("span", { className: "delta flat" }, "لا بيانات في ", name);
          else {
            const pct = Math.round(((cur - prev) / Math.abs(prev)) * 100);
            el =
              pct === 0
                ? h("span", { className: "delta flat" }, "= مثل ", name)
                : h(
                    "span",
                    {
                      className: "delta " + (pct > 0 ? (higherIsGood ? "up-good" : "up-bad") : higherIsGood ? "down-bad" : "down-good"),
                      title: "الشهر السابق: " + formatNumber(prev),
                    },
                    pct > 0 ? "▲ " : "▼ ",
                    Math.abs(pct),
                    "% عن ",
                    name,
                  );
          }
          return h("span", { className: "flex items-center gap-1.5 flex-wrap" }, el, extra ? h("span", null, extra) : null);
        },
        completedProjects = projects.filter((project) => project.completedAt && monthKey(project.completedAt) === month),
        newProjects = projects.filter((project) => monthKey(project.dateCreated) === month),
        expensesByType = FD.types.totals("expenses", typeRecord, monthExpenses),
        invoicesByType = FD.types.totals("invoices", typeRecord, monthInvoices),
        monthAttendance = attendance.filter((mark) => monthKey(mark.date) === month),
        attendanceSummary = workers
          .map((worker) => ({
            name: worker.name,
            present: monthAttendance.filter((item) => item.workerId === worker.id && item.status === "حاضر").length,
            half: monthAttendance.filter((item) => item.workerId === worker.id && item.status === "نصف يوم").length,
            absent: monthAttendance.filter((item) => item.workerId === worker.id && item.status === "غائب").length,
          }))
          .filter((item) => item.present + item.half + item.absent > 0),
        customerDebts = customers
          .map((customer) => {
            const due = customerOutstanding(customer, projects, income);
            return {
              name: customer.name,
              phone: customer.phone,
              ledger: due.ledger,
              projectsRemaining: due.projectsRemaining,
              projectsSurplus: due.projectsSurplus,
              directPaid: due.directPaid,
              total: due.total,
            };
          })
          .filter((item) => item.total > 0)
          .sort((left, right) => right.total - left.total),
        supplierDebts = suppliers
          .map((supplier) => {
            const statement = supplierStatement(supplier, invoices);
            return { name: supplier.name, phone: supplier.phone, total: statement.owed, credit: statement.credit };
          })
          .filter((item) => item.total > 0)
          .sort((left, right) => right.total - left.total),
        customersTotal = customerDebts.reduce((sum, item) => round3(sum + item.total), 0),
        suppliersTotal = supplierDebts.reduce((sum, item) => round3(sum + item.total), 0),
        creditFromSuppliers = suppliers.reduce((sum, supplier) => round3(sum + supplierStatement(supplier, invoices).credit), 0);
      const modeTabs = h(Tabs, {
        label: "أقسام التقارير",
        value: mode,
        onChange: setMode,
        tabs: [
          { key: "month", label: "الخلاصة", icon: "barChart" },
          { key: "types", label: "المصاريف والفواتير", icon: "receipt" },
          { key: "debts", label: "المستحقات", icon: "users" },
          { key: "work", label: "المشاريع والعمال", icon: "factory" },
          { key: "period", label: "فترة محددة", icon: "calendar" },
        ],
      });
      if (mode === "period")
        return h(
          "div",
          { className: "flex flex-col gap-5" },
          h(PageHead, { title: "تقرير فترة", sub: "الواردات والمصاريف والفواتير المدفوعة بين أي تاريخين" }),
          modeTabs,
          h(Period.PeriodReport, { income: allIncome, expenses, invoices, suppliers, today: today() }),
        );
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          "div",
          { className: "flex items-center justify-between flex-wrap gap-3" },
          h(
            "div",
            null,
            h(
              "h1",
              { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
              "التقارير الشهرية",
            ),
            h(
              "p",
              { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } },
              "الصافي = الواردات − المصاريف − الفواتير المدفوعة (النقدية وسداد الموردين)",
            ),
          ),
          h(
            "div",
            { className: "reports-actions flex items-center gap-2 flex-wrap w-full sm:w-auto" },
            h(TextInput, {
              type: "month",
              value: month,
              onChange: (ev) => ev.target.value && setMonth(ev.target.value),
              className: "max-w-[170px]",
            }),
            h(
              PrimaryButton,
              {
                onClick: async () => {
                  try {
                    await loadXlsx();
                  } catch {
                    toast("تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.");
                    return;
                  }
                  const workbook = XLSX.utils.book_new();
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet([
                      {
                        الشهر: month,
                        الواردات: incomeTotal,
                        المصاريف: expensesTotal,
                        الفواتير: invoicesTotal,
                        "الفواتير المدفوعة": paidInvoices,
                        الصافي: net,
                      },
                    ]),
                    "ملخص",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      monthIncome.map((item) => {
                        return {
                          الزبون: item.customerName,
                          المشروع: projects.find((project) => project.id === item.projectId)?.customerName || "",
                          "معرف المشروع": item.projectId || "",
                          المبلغ: item.amount,
                          التاريخ: excelDate(item.date),
                          الوصف: item.description,
                        };
                      }),
                    ),
                    "الواردات",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      monthExpenses.map((item) => ({ النوع: item.type, المبلغ: item.amount, التاريخ: excelDate(item.date) })),
                    ),
                    "المصاريف",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      monthInvoices.map((item) => ({
                        النوع: item.type,
                        المورد: item.supplierName,
                        المبلغ: item.amount,
                        التاريخ: excelDate(item.date),
                      })),
                    ),
                    "الفواتير",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      completedProjects.map((item) => ({
                        الزبون: item.customerName,
                        الموقع: item.location,
                        الحالة: item.status,
                        "تاريخ المشروع": excelDate(item.dateCreated),
                        "تاريخ الإكمال": excelDate(item.completedAt),
                        الإجمالي: projectCost(item),
                      })),
                    ),
                    "مشاريع مكتملة",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      Array.from(
                        new Map(
                          projects.flatMap((project) =>
                            projectPayments(project, income)
                              .filter((item) => monthKey(item.date) === month)
                              .map((item) => [
                                item.paymentId || item.id,
                                {
                                  الزبون: project.customerName,
                                  "معرف المشروع": project.id,
                                  "تاريخ الدفعة": excelDate(item.date),
                                  المبلغ: item.amount,
                                  "وصف الدفعة": item.description || "",
                                },
                              ]),
                          ),
                        ).values(),
                      ),
                    ),
                    "دفعات المشاريع",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      workers.map((worker) => {
                        const workerMarks = monthAttendance.filter((item) => item.workerId === worker.id);
                        return {
                          العامل: worker.name,
                          حاضر: workerMarks.filter((item) => item.status === "حاضر").length,
                          "نصف يوم": workerMarks.filter((item) => item.status === "نصف يوم").length,
                          غائب: workerMarks.filter((item) => item.status === "غائب").length,
                        };
                      }),
                    ),
                    "حضور العمال",
                  );
                  (() => {
                    const workersSheet = FD.workers.monthlySheet(workers, month, attendance);
                    XLSX.utils.book_append_sheet(
                      workbook,
                      XLSX.utils.json_to_sheet(
                        workersSheet.rows.length
                          ? workersSheet.rows.map((row) => ({
                              العامل: row.name,
                              "الرصيد في بداية الشهر": row.previous,
                              "أُضيف لرصيده": row.added,
                              "صُرف له": row.paid,
                              "الرصيد في نهاية الشهر": row.final,
                              الحالة: FD.workers.balanceLabel(row.final),
                            }))
                          : [{ "لا يوجد عمال": "" }],
                      ),
                      "أرصدة العمال",
                    );
                    const movements = FD.workers.monthMovements(workers, month);
                    XLSX.utils.book_append_sheet(
                      workbook,
                      XLSX.utils.json_to_sheet(
                        movements.length
                          ? movements.map((item) => ({
                              التاريخ: excelDate(String(item.date || "").slice(0, 10)),
                              العامل: item.worker,
                              النوع: FD.workers.isOpening(item)
                                ? "رصيد افتتاحي " + (item.type === FD.workers.ADD ? "(له)" : "(عليه)")
                                : item.type === FD.workers.ADD
                                  ? "إضافة لرصيده"
                                  : "صرف للعامل",
                              المبلغ: Number(item.amount || 0),
                              ملاحظة: item.note || "",
                            }))
                          : [{ "لا توجد حركات للعمال هذا الشهر": "" }],
                      ),
                      "حركات العمال",
                    );
                  })();
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      customerDebts.length
                        ? customerDebts.map((item) => ({
                            العميل: item.name,
                            الهاتف: item.phone || "",
                            "رصيد يدوي": item.ledger,
                            "باقي مشاريع": item.projectsRemaining,
                            "رصيد فائض المشاريع": item.projectsSurplus || 0,
                            "دفعات مباشرة": item.directPaid || 0,
                            "الإجمالي المستحق": item.total,
                          }))
                        : [{ "لا توجد مستحقات": "" }],
                    ),
                    "مستحقات العملاء",
                  );
                  XLSX.utils.book_append_sheet(
                    workbook,
                    XLSX.utils.json_to_sheet(
                      supplierDebts.length
                        ? supplierDebts.map((item) => ({ المورد: item.name, الهاتف: item.phone || "", "المبلغ المستحق": item.total }))
                        : [{ "لا توجد مستحقات": "" }],
                    ),
                    "مستحقات للموردين",
                  );
                  const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx" }),
                    blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
                    filename = `تقرير-${month}.xlsx`;
                  if (downloadsNs)
                    try {
                      await downloadsNs.save({ filename, data: blob });
                    } catch (error) {
                      console.error(error);
                    }
                  else downloadBlob(blob, filename);
                },
              },
              h(Icon, { name: "download", size: 16 }),
              " تصدير التقرير",
            ),
            h(
              SecondaryButton,
              { tone: "monthly", onClick: () => printMonthlyReport({ month, projects, invoices, expenses, income, customers, suppliers }) },
              h(Icon, { name: "printer", size: 16 }),
              " طباعة التقرير",
            ),
            h(
              SecondaryButton,
              {
                tone: "annual",
                onClick: () => printAnnualReport({ year: month.slice(0, 4), invoices, expenses, income: allIncome, suppliers }),
              },
              h(Icon, { name: "printer", size: 16 }),
              " طباعة السنة كاملة",
            ),
          ),
        ),
        modeTabs,
        mode === "month" &&
          h(
            "div",
            { className: "reports-summary-grid grid grid-cols-2 lg:grid-cols-4 gap-3" },
            h(StatCard, {
              icon: "trendUp",
              label: "واردات الشهر",
              value: formatNumber(incomeTotal),
              sub: delta(incomeTotal, previousIncome, true),
              accent: "var(--success)",
            }),
            h(StatCard, {
              icon: "trendDown",
              label: "مصاريف الشهر",
              value: formatNumber(expensesTotal),
              sub: delta(expensesTotal, previousExpenses, false),
              accent: "var(--danger)",
            }),
            h(StatCard, {
              icon: "receipt",
              label: "فواتير الشهر",
              value: formatNumber(invoicesTotal),
              sub: delta(invoicesTotal, previousInvoices, false, "المدفوع فعليًا: " + formatNumber(paidInvoices)),
              accent: "var(--warning)",
            }),
            h(StatCard, {
              icon: net >= 0 ? "trendUp" : "trendDown",
              label: "صافي الحركة النقدية",
              value: formatNumber(net),
              sub: delta(net, previousNet, true),
              accent: net >= 0 ? "var(--success)" : "var(--danger)",
            }),
          ),
        mode === "debts" &&
          h(
            "div",
            null,
            h(
              "h2",
              { className: "text-sm font-semibold mb-3", style: { color: "var(--text-body)" } },
              "المستحقات حتى اليوم، ولا تتغير بتغيير الشهر",
            ),
            h(
              "div",
              { className: "reports-debt-grid grid grid-cols-2 lg:grid-cols-3 gap-3 mb-3" },
              h(StatCard, {
                icon: "users",
                label: "إجمالي مستحق على العملاء (لنا)",
                value: formatNumber(customersTotal),
                sub: customerDebts.length + " عميل مدين",
                accent: "var(--accent)",
              }),
              h(StatCard, {
                icon: "briefcase",
                label: "إجمالي مستحق للموردين (علينا)",
                value: formatNumber(suppliersTotal),
                sub: supplierDebts.length + " مورّد له مستحقات",
                accent: "var(--complete-fg)",
              }),
              h(StatCard, {
                icon: "wallet",
                label: "إجمالي مستحق لنا من الموردين",
                value: formatNumber(creditFromSuppliers),
                sub: "دفعات زائدة أو أرصدة دائنة",
                accent: "var(--success)",
              }),
              (() => {
                const workersTotals = FD.workers.workersTotals(workers);
                return h(
                  React.Fragment,
                  null,
                  h(StatCard, {
                    icon: "user",
                    label: "مستحقات العمال (لهم)",
                    value: formatNumber(workersTotals.owedToWorkers),
                    sub: workers.filter((worker) => FD.workers.workerBalance(worker) > 0).length + " عامل له رصيد",
                    accent: "var(--progress-fg)",
                  }),
                  h(StatCard, {
                    icon: "user",
                    label: "مستحقاتنا من العمال (عليهم)",
                    value: formatNumber(workersTotals.owedByWorkers),
                    sub: workers.filter((worker) => FD.workers.workerBalance(worker) < 0).length + " عامل عليه رصيد",
                    accent: "var(--danger)",
                  }),
                );
              })(),
            ),
            h(
              "div",
              { className: "grid lg:grid-cols-2 gap-4" },
              h(
                "div",
                { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
                h(
                  "h3",
                  { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } },
                  "تفصيل مستحقات العملاء (حتى اليوم)",
                ),
                customerDebts.length === 0
                  ? h(EmptyState, { icon: "users", title: "لا توجد مستحقات على العملاء حاليًا" })
                  : h(
                      "div",
                      { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                      customerDebts.map((item) =>
                        h(
                          "div",
                          {
                            key: item.name,
                            className: "flex items-center justify-between py-2 text-sm",
                            style: { borderColor: "var(--divider)" },
                          },
                          h(
                            "div",
                            null,
                            h("div", { style: { color: "var(--text-body)" } }, item.name),
                            item.phone && h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, item.phone),
                          ),
                          h("span", { className: "font-semibold", style: { color: "var(--danger)" } }, formatNumber(item.total)),
                        ),
                      ),
                    ),
              ),
              h(
                "div",
                { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
                h(
                  "h3",
                  { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } },
                  "تفصيل مستحقات الموردين (حتى اليوم)",
                ),
                supplierDebts.length === 0
                  ? h(EmptyState, { icon: "briefcase", title: "لا توجد مستحقات للموردين حاليًا" })
                  : h(
                      "div",
                      { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                      supplierDebts.map((item) =>
                        h(
                          "div",
                          {
                            key: item.name,
                            className: "flex items-center justify-between py-2 text-sm",
                            style: { borderColor: "var(--divider)" },
                          },
                          h(
                            "div",
                            null,
                            h("div", { style: { color: "var(--text-body)" } }, item.name),
                            item.phone && h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, item.phone),
                          ),
                          h("span", { className: "font-semibold", style: { color: "var(--danger)" } }, formatNumber(item.total)),
                        ),
                      ),
                    ),
              ),
            ),
            h(
              "div",
              { className: "text-xs mt-2", style: { color: "var(--text-muted)" } },
              "مستحقات العملاء تشمل الرصيد اليدوي + باقي كل مشاريعهم غير المسددة بالكامل. هذه الأرقام لحظية (حتى اليوم) وليست خاصة بالشهر المختار فقط.",
            ),
          ),
        mode === "month" &&
          h(Period.MonthlyChart, { endMonth: month, income: allIncome, expenses, invoices, suppliers, onMonth: setMonth }),
        mode === "types" &&
          h(
            "div",
            { className: "grid lg:grid-cols-2 gap-4" },
            h(
              "div",
              { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
              h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "المصاريف حسب النوع"),
              expensesByType.length === 0
                ? h(EmptyState, { icon: "wallet", title: "لا توجد مصاريف هذا الشهر" })
                : h(TypeBars, { rows: expensesByType }),
            ),
            h(
              "div",
              { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
              h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "الفواتير حسب النوع"),
              invoicesByType.length === 0
                ? h(EmptyState, { icon: "receipt", title: "لا توجد فواتير هذا الشهر" })
                : h(TypeBars, { rows: invoicesByType }),
            ),
          ),
        mode === "work" &&
          h(
            "div",
            { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
            h(
              "h3",
              { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } },
              "مشاريع اكتملت هذا الشهر (",
              completedProjects.length,
              ")",
            ),
            completedProjects.length === 0
              ? h(EmptyState, { icon: "factory", title: "لا توجد مشاريع مكتملة هذا الشهر" })
              : h(
                  "div",
                  { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                  completedProjects.map((item) =>
                    h(
                      "div",
                      { key: item.id, className: "flex items-center justify-between py-2.5", style: { borderColor: "var(--divider)" } },
                      h(
                        "div",
                        null,
                        h("div", { className: "text-sm", style: { color: "var(--text-body)" } }, item.customerName),
                        h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, item.location),
                      ),
                      h(
                        "span",
                        { className: "font-semibold", style: { color: "var(--text-strong)" } },
                        formatNumber((item.measurements || []).reduce((sum, measure) => round3(sum + Number(measure.totalAmount || 0)), 0)),
                      ),
                    ),
                  ),
                ),
            h(
              "div",
              { className: "text-xs mt-3", style: { color: "var(--text-muted)" } },
              "مشاريع جديدة بدأت هذا الشهر: ",
              newProjects.length,
            ),
          ),
        mode === "work" &&
          attendanceSummary.length > 0 &&
          h(
            "div",
            { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
            h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "أيام حضور العمال هذا الشهر"),
            h(
              "div",
              { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
              attendanceSummary.map((item) =>
                h(
                  "div",
                  {
                    key: item.name,
                    className: "flex items-center justify-between py-2 text-sm",
                    style: { color: "var(--text-body)", borderColor: "var(--divider)" },
                  },
                  h("span", null, item.name),
                  h(
                    "span",
                    { className: "flex items-center gap-2" },
                    h(Badge, { bg: "var(--good-bg)", fg: "var(--success)" }, "حاضر ", item.present),
                    h(Badge, { bg: "var(--warn-bg)", fg: "var(--warning)" }, "نصف يوم ", item.half),
                    h(Badge, { bg: "var(--divider)", fg: "var(--text-muted)" }, "غائب ", item.absent),
                  ),
                ),
              ),
            ),
          ),
      );
    }

    return { ReportsPage };
  };
})();
