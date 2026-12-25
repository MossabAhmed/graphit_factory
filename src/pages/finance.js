/* المصاريف والواردات. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.finance = ({
    React,
    FD,
    Badge,
    ConfirmInline,
    EmptyState,
    ExpenseForm,
    Icon,
    IncomeForm,
    Modal,
    MonthNav,
    PageHead,
    Pager,
    Period,
    PrimaryButton,
    StatCard,
    Tabs,
    TypeBars,
    usePaged,
  }) => {
    const { useState } = React;
    const h = React.createElement;
    const { round3, monthKey } = FD.money;
    const { today, clockText, dayMonthYear, formatLongDate, compareEntriesByDate, monthLabel } = FD.dates;
    const { formatNumber, signedNumber } = FD.text;
    const { allProjectIncome, countedIncome } = FD.projects;

    function FinancePage({
      types,
      onAddType,
      typeRecord,
      expenses,
      income,
      projects,
      invoices = [],
      suppliers = [],
      customers = [],
      upsert,
      transact,
      remove,
    }) {
      const [tab, setTab] = useState("expenses"),
        [view, setView] = useState("expenses"),
        [creating, setCreating] = useState(false),
        [editingExpense, setEditingExpense] = useState(null),
        [editingIncome, setEditingIncome] = useState(null),
        [entryToDelete, setEntryToDelete] = useState(null),
        allIncome = allProjectIncome(projects, income),
        counted = countedIncome(projects, income),
        [month, setMonth] = useState(() => monthKey(today())),
        [scope, setScope] = useState("month"),
        [period, setPeriod] = useState(() => ({ key: "30d", ...FD.period.rangeOf("30d", today()) })),
        range = FD.period.rangeOf("custom", today(), period),
        visible = [...(tab === "expenses" ? expenses : allIncome)]
          .filter((item) => scope === "all" || (scope === "period" ? FD.period.inRange(item.date, range) : monthKey(item.date) === month))
          .sort(compareEntriesByDate),
        pager = usePaged(visible, 15, tab + "|" + month + "|" + scope + "|" + range.from + range.to),
        dayTotals = visible.reduce((sum, item) => {
          if (tab === "income" && item.includeInIncome === false) return sum;
          const day = String(item.date || "").slice(0, 10) || "unknown";
          sum.set(day, round3((sum.get(day) || 0) + Number(item.amount || 0)));
          return sum;
        }, new Map()),
        days = pager.items.reduce((sum, item) => {
          const day = String(item.date || "").slice(0, 10) || "unknown",
            group = sum.find((item) => item.day === day);
          if (group) {
            group.entries.push(item);
          } else {
            sum.push({ day, entries: [item] });
          }
          return sum;
        }, []),
        monthExpenses = expenses
          .filter((expense) => monthKey(expense.date) === month)
          .reduce((sum, expense) => round3(sum + Number(expense.amount || 0)), 0),
        byType = FD.types.totals(
          "expenses",
          typeRecord,
          expenses.filter((expense) => monthKey(expense.date) === month),
        ),
        monthIncome = counted
          .filter((item) => monthKey(item.date) === month)
          .reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        segBtn = (key, label, cur, set, count) =>
          h(
            "button",
            { key, type: "button", className: "seg-btn" + (cur === key ? " is-active" : ""), onClick: () => set(key) },
            label,
            count != null ? h("span", { className: "seg-count" }, count) : null,
          ),
        saveIncome = async (entry) => {
          const upserts = [],
            previousProjectId = editingIncome?.projectId;
          if (previousProjectId && previousProjectId !== entry.projectId) {
            const previousProject = projects.find((project) => project.id === previousProjectId);
            if (previousProject) {
              upserts.push({
                collection: "projects",
                record: {
                  ...previousProject,
                  payments: (previousProject.payments || []).filter(
                    (payment) => (payment.paymentId || payment.id) !== (editingIncome.paymentId || editingIncome.id),
                  ),
                },
              });
            }
          }
          if (entry.projectId) {
            const project = projects.find((project) => project.id === entry.projectId);
            if (project) {
              const payment = {
                  id: entry.paymentId || entry.id,
                  paymentId: entry.paymentId || entry.id,
                  date: entry.date,
                  amount: entry.amount,
                  includeInIncome: entry.includeInIncome !== false,
                  description: entry.description,
                },
                payments = project.payments || [],
                paymentId = payment.paymentId || payment.id,
                nextPayments = payments.some((item) => (item.paymentId || item.id) === paymentId)
                  ? payments.map((item) => ((item.paymentId || item.id) === paymentId ? { ...item, ...payment } : item))
                  : [payment, ...payments];
              upserts.push({ collection: "projects", record: { ...project, payments: nextPayments } });
            }
          }
          upserts.push({ collection: "income", record: entry });
          const saved = await transact({ upserts }, { retry: false });
          if (saved) {
            setEditingIncome(null);
            setCreating(false);
          }
          return saved;
        },
        deleteIncome = (entry) => {
          const upserts = [];
          if (entry.projectId) {
            const project = projects.find((project) => project.id === entry.projectId);
            if (project) {
              upserts.push({
                collection: "projects",
                record: {
                  ...project,
                  payments: (project.payments || []).filter(
                    (payment) => (payment.paymentId || payment.id) !== (entry.paymentId || entry.id),
                  ),
                },
              });
            }
          }
          return transact({ upserts, deletes: [{ collection: "income", id: entry.id }] }, { undo: "حُذف الوارد" });
        };
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          PageHead,
          { title: "المصاريف والواردات", sub: "مصاريف تشغيل المصنع، وواردات المشاريع" },
          h(
            PrimaryButton,
            { fab: true, onClick: () => setCreating(true) },
            h(Icon, { name: "plus", size: 16 }),
            " ",
            tab === "expenses" ? "مصروف جديد" : "وارد جديد",
          ),
        ),
        h(Tabs, {
          label: "أقسام المصاريف والواردات",
          value: view,
          onChange: (key) => (setView(key), key !== "sum" && setTab(key)),
          tabs: [
            { key: "expenses", label: "المصاريف", icon: "trendDown" },
            { key: "income", label: "الواردات", icon: "trendUp" },
            { key: "sum", label: "الملخص", icon: "barChart" },
          ],
        }),
        view !== "sum" &&
          h(
            "div",
            { className: "seg", role: "group", "aria-label": "الفترة" },
            segBtn("month", "شهر", scope, setScope),
            segBtn("period", "فترة", scope, setScope),
            segBtn("all", "كل الأشهر", scope, setScope),
          ),
        (view === "sum" || scope === "month") &&
          h(
            "div",
            { className: "flex items-center justify-between flex-wrap gap-3" },
            h(MonthNav, { value: month, onChange: setMonth }),
            month !== monthKey(today()) &&
              h(
                "button",
                { type: "button", className: "dash-chip", onClick: () => setMonth(monthKey(today())) },
                h(Icon, { name: "calendar", size: 14 }),
                " الشهر الحالي",
              ),
          ),
        view === "sum" &&
          h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "stat-grid cols-3" },
              h(StatCard, {
                icon: "trendDown",
                label: "مصاريف " + monthLabel(month),
                value: formatNumber(monthExpenses),
                accent: "var(--danger)",
                onClick: () => (setView("expenses"), setTab("expenses")),
              }),
              h(StatCard, {
                icon: "trendUp",
                label: "واردات " + monthLabel(month),
                value: formatNumber(monthIncome),
                accent: "var(--success)",
                onClick: () => (setView("income"), setTab("income")),
              }),
              h(StatCard, {
                icon: "wallet",
                label: "الفرق (واردات − مصاريف)",
                value: formatNumber(round3(monthIncome - monthExpenses)),
                sub: monthIncome - monthExpenses >= 0 ? "فائض هذا الشهر" : "عجز هذا الشهر",
                accent: monthIncome - monthExpenses >= 0 ? "var(--success)" : "var(--danger)",
              }),
            ),
            h(
              "div",
              { className: "ui-card rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
              h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "المصاريف حسب النوع"),
              byType.length ? h(TypeBars, { rows: byType }) : h(EmptyState, { icon: "wallet", title: "لا توجد مصاريف في هذا الشهر" }),
            ),
          ),
        view !== "sum" &&
          h(
            React.Fragment,
            null,
            scope === "period" && h(Period.PeriodPicker, { value: period, onChange: setPeriod, today: today() }),
            visible.length > 0 &&
              h(
                "div",
                { className: "period-total" },
                visible.length,
                tab === "expenses" ? " مصروف" : " وارد",
                " · المجموع ",
                h("b", null, formatNumber([...dayTotals.values()].reduce((sum, item) => round3(sum + item), 0))),
              ),
            visible.length === 0
              ? h(EmptyState, {
                  icon: "wallet",
                  title: tab === "expenses" ? "لا توجد مصاريف مسجّلة" : "لا توجد واردات مسجّلة",
                  sub: scope === "month" ? "في " + monthLabel(month) : undefined,
                  action:
                    scope === "month"
                      ? { label: "عرض كل الأشهر", run: () => setScope("all") }
                      : { label: tab === "expenses" ? "مصروف جديد" : "وارد جديد", icon: "plus", run: () => setCreating(true) },
                })
              : h(
                  React.Fragment,
                  null,
                  h(
                    "div",
                    {
                      ref: pager.anchor,
                      className: "ui-card rounded-2xl border overflow-hidden",
                      style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
                    },
                    h(
                      "div",
                      { className: "flex flex-col", style: { borderColor: "var(--divider)" } },
                      days.map((item) =>
                        h(
                          React.Fragment,
                          { key: item.day },
                          h(
                            "div",
                            {
                              className: "flex items-center justify-between px-4 py-2.5 border-b border-t",
                              style: { background: "var(--divider)", borderColor: "var(--card-border)" },
                            },
                            h(
                              "span",
                              { className: "text-xs font-semibold", style: { color: "var(--text-body)" } },
                              item.day === "unknown" ? "بدون تاريخ" : formatLongDate(item.day),
                            ),
                            h(
                              "span",
                              {
                                className: "text-xs font-semibold",
                                style: { color: tab === "expenses" ? "var(--danger)" : "var(--success)" },
                              },
                              "إجمالي ",
                              tab === "expenses" ? "المصاريف" : "الواردات",
                              ": ",
                              formatNumber(dayTotals.get(item.day) || 0),
                            ),
                          ),
                          h(
                            "div",
                            { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                            item.entries.map((entry) => {
                              return h(
                                "div",
                                {
                                  key: entry.id,
                                  className: "dash-list-row flex items-center justify-between px-4 py-3 gap-2",
                                  style: {
                                    borderColor: "var(--divider)",
                                    borderInlineStart:
                                      "4px solid " +
                                      (tab === "expenses"
                                        ? "var(--st-bad)"
                                        : entry.includeInIncome === false
                                          ? "var(--st-unknown)"
                                          : "var(--st-complete)"),
                                  },
                                },
                                h(
                                  "div",
                                  { className: "min-w-0" },
                                  h(
                                    "div",
                                    { className: "text-sm font-medium", style: { color: "var(--text-body)" } },
                                    tab === "expenses" ? entry.type : entry.customerName || "وارد",
                                    " ",
                                    tab === "income" &&
                                      entry.includeInIncome === false &&
                                      h(Badge, { bg: "var(--divider)", fg: "var(--text-muted)" }, "غير محتسب"),
                                  ),
                                  h(
                                    "div",
                                    { className: "text-xs mt-0.5", style: { color: "var(--text-muted)" } },
                                    clockText(entry.date) || dayMonthYear(entry.date),
                                    " ",
                                    entry.projectId
                                      ? "· " + (projects.find((project) => project.id === entry.projectId)?.customerName || "مشروع")
                                      : "",
                                    " ",
                                    entry.description ? "· " + entry.description : "",
                                  ),
                                ),
                                h(
                                  "div",
                                  { className: "flex items-center gap-3 shrink-0" },
                                  h(
                                    "span",
                                    {
                                      className: "font-semibold",
                                      style: {
                                        color:
                                          tab === "expenses"
                                            ? "var(--danger)"
                                            : entry.includeInIncome === false
                                              ? "var(--text-muted)"
                                              : "var(--success)",
                                      },
                                    },
                                    tab === "income" && entry.includeInIncome === false
                                      ? formatNumber(entry.amount)
                                      : signedNumber(tab === "income", entry.amount),
                                  ),
                                  entryToDelete === entry.id
                                    ? h(ConfirmInline, {
                                        onConfirm: () => {
                                          if (tab === "expenses") {
                                            remove("expenses", entry.id);
                                          } else {
                                            deleteIncome(entry);
                                          }
                                          setEntryToDelete(null);
                                        },
                                        onCancel: () => setEntryToDelete(null),
                                      })
                                    : h(
                                        "div",
                                        { className: "flex items-center gap-3" },
                                        h(
                                          "button",
                                          {
                                            onClick: () => (tab === "expenses" ? setEditingExpense(entry) : setEditingIncome(entry)),
                                            className: "text-xs",
                                            style: { color: "var(--accent)" },
                                          },
                                          "تعديل",
                                        ),
                                        h(
                                          "button",
                                          {
                                            "aria-label": "حذف",
                                            onClick: () => setEntryToDelete(entry.id),
                                            style: { color: "var(--text-muted)" },
                                          },
                                          h(Icon, { name: "trash", size: 14 }),
                                        ),
                                      ),
                                ),
                              );
                            }),
                          ),
                        ),
                      ),
                    ),
                  ),
                  h(Pager, { pg: pager, unit: tab === "expenses" ? "مصروف" : "وارد" }),
                ),
          ),
        creating &&
          tab === "expenses" &&
          h(
            Modal,
            { title: "مصروف جديد", icon: "trendDown", tone: "var(--st-bad)", form: true, onClose: () => setCreating(false) },
            h(ExpenseForm, {
              types,
              onAddType,
              onAdd: (expense) => {
                upsert("expenses", expense);
                setCreating(false);
              },
            }),
          ),
        creating &&
          tab === "income" &&
          h(
            Modal,
            { title: "وارد جديد", icon: "trendUp", tone: "var(--st-complete)", form: true, onClose: () => setCreating(false) },
            h(IncomeForm, { projects, customers, income, onAdd: saveIncome }),
          ),
        editingExpense &&
          h(
            Modal,
            { title: "تعديل المصروف", icon: "trendDown", tone: "var(--st-bad)", form: true, onClose: () => setEditingExpense(null) },
            h(ExpenseForm, {
              types,
              onAddType,
              initialExpense: editingExpense,
              onAdd: (expense) => {
                upsert("expenses", expense);
                setEditingExpense(null);
              },
            }),
          ),
        editingIncome &&
          h(
            Modal,
            { title: "تعديل الوارد", icon: "trendUp", tone: "var(--st-complete)", form: true, onClose: () => setEditingIncome(null) },
            h(IncomeForm, { initialIncome: editingIncome, projects, customers, income, onAdd: saveIncome }),
          ),
      );
    }

    return { FinancePage };
  };
})();
