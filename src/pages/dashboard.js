/* لوحة التحكم. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.dashboard = ({ React, FD, EmptyState, Icon, SettleMark, StatCard, StatusPill, Tabs, Sparkline }) => {
    const { useState, useMemo } = React;
    const h = React.createElement;
    const { formatLongDate, today } = FD.dates;
    const { formatNumber } = FD.text;
    const { statusKey, PROJECTS_FILTER_KEY } = FD.lists;

    function DashboardPage({
      projects,
      invoices,
      lowStock,
      customerDebt,
      monthIncome,
      monthExpense,
      monthInvoices,
      income = [],
      supplierDebt: supDebt = 0,
      onOpenProject,
      goProjects,
      goReports,
      goInventory,
      goCustomers: goCus,
      goSuppliers: goSup,
      workersTotals = { owedToWorkers: 0, owedByWorkers: 0 },
      goWorkers: goWk,
      attention,
      attentionCount = 0,
      netSeries = [],
    }) {
      const S_NEW = "جديد",
        S_PROG = "قيد التنفيذ",
        S_DONE = "مكتمل",
        activeList = projects.filter((project) => project.status === S_PROG),
        newList = projects.filter((project) => project.status === S_NEW),
        summaries = useMemo(() => {
          const map = new Map();
          projects.forEach((project) => map.set(project.id, FD.projects.projectSummary(project, income)));
          return map;
        }, [projects, income]),
        done = projects.filter((project) => project.status === S_DONE),
        doneSettled = done.filter((item) => FD.projects.matchesProjectFilter(item, FD.projects.FILTER_SETTLED, income)),
        doneOpen = done.filter((item) => FD.projects.matchesProjectFilter(item, FD.projects.FILTER_OPEN, income)),
        recentInvoices = [...invoices].sort((left, right) => (right.date || "").localeCompare(left.date || "")).slice(0, 5),
        monthNet = monthIncome - monthExpense - monthInvoices,
        [view, setView] = useState("over"),
        [tab, setTab] = useState(() => (newList.length ? "new" : activeList.length ? "progress" : "open")),
        openStatus = (status) => {
          try {
            sessionStorage.setItem(PROJECTS_FILTER_KEY, status);
          } catch {}
          goProjects();
        },
        total = projects.length,
        pct = (count) => (total ? Math.round((count / total) * 100) : 0),
        settledPct = done.length ? Math.round((doneSettled.length / done.length) * 100) : 0,
        tabs = [
          { key: "new", label: "جديدة", list: newList, status: S_NEW },
          { key: "progress", label: "قيد التنفيذ", list: activeList, status: S_PROG },
          { key: "open", label: "مكتملة غير خالصة", list: doneOpen, status: FD.projects.FILTER_OPEN },
          { key: "settled", label: "مكتملة خالصة", list: doneSettled, status: FD.projects.FILTER_SETTLED },
        ],
        activeTab = tabs.find((item) => item.key === tab) || tabs[0],
        todayLabel = formatLongDate(today()),
        panel = (extra, ...kids) =>
          h(
            "div",
            Object.assign(
              {
                className: "ui-card dash-anim rounded-2xl border p-4",
                style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
              },
              extra || {},
              extra && extra.className ? { className: "ui-card dash-anim rounded-2xl border p-4 " + extra.className } : {},
            ),
            ...kids,
          ),
        segments = [
          { key: "new", label: S_NEW, count: newList.length },
          { key: "progress", label: S_PROG, count: activeList.length },
          { key: "complete", label: S_DONE, count: done.length },
        ];
      return h(
        "div",
        { className: "dashboard-view flex flex-col gap-6" },
        h(
          "div",
          { className: "dash-hero dash-anim" },
          h(
            "div",
            null,
            h(
              "h1",
              { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
              "لوحة التحكم",
            ),
            h(
              "p",
              { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } },
              "نظرة عامة على المصنع اليوم",
              todayLabel ? " · " + todayLabel : "",
            ),
          ),
          h(
            "div",
            { className: "dash-quick" },
            h(
              "button",
              { type: "button", className: "dash-chip", onClick: goProjects },
              h(Icon, { name: "factory", size: 14 }),
              " المشاريع",
            ),
            goInventory &&
              h(
                "button",
                { type: "button", className: "dash-chip", onClick: goInventory },
                h(Icon, { name: "package", size: 14 }),
                " المخزون",
              ),
            h(
              "button",
              { type: "button", className: "dash-chip", onClick: goReports },
              h(Icon, { name: "barChart", size: 14 }),
              " التقارير",
            ),
          ),
        ),
        h(Tabs, {
          label: "أقسام لوحة التحكم",
          value: view,
          onChange: setView,
          tabs: [
            { key: "over", label: "نظرة عامة", icon: "dashboard" },
            { key: "alerts", label: "يحتاج انتباهك", icon: "alert", count: attentionCount },
            { key: "projects", label: "المشاريع", icon: "factory", count: total },
            { key: "invoices", label: "أحدث الفواتير", icon: "receipt" },
          ],
        }),
        view === "over" &&
          h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "dash-anim grid grid-cols-2 lg:grid-cols-4 gap-3" },
              h(StatCard, {
                icon: "hammer",
                label: "مشاريع جارية",
                value: activeList.length,
                accent: "var(--progress-fg)",
                onClick: () => openStatus(S_PROG),
              }),
              h(StatCard, {
                icon: "circleDot",
                label: "مشاريع قادمة",
                value: newList.length,
                accent: "var(--new-fg)",
                onClick: () => openStatus(S_NEW),
              }),
              h(StatCard, {
                icon: "truck",
                label: "مستحقات الموردين",
                value: formatNumber(supDebt),
                sub: "ما علينا للموردين",
                accent: "var(--danger)",
                onClick: goSup,
              }),
              h(StatCard, {
                icon: monthNet >= 0 ? "trendUp" : "trendDown",
                label: "صافي الحركة النقدية",
                value: formatNumber(monthNet),
                sub: "واردات − مصاريف − فواتير مدفوعة",
                accent: monthNet >= 0 ? "var(--success)" : "var(--danger)",
                onClick: goReports,
                extra: h(Sparkline, {
                  values: netSeries,
                  color: monthNet >= 0 ? "var(--success)" : "var(--danger)",
                  label: "صافي آخر 6 أشهر",
                }),
              }),
            ),
            h(
              "div",
              { className: "grid grid-cols-1 lg:grid-cols-3 gap-3" },
              panel(
                { className: "lg:col-span-2" },
                h(
                  "div",
                  { className: "flex items-center justify-between mb-3" },
                  h("h3", { className: "font-semibold text-sm", style: { color: "var(--text-body)" } }, "حالة المشاريع"),
                  h("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, total, " مشروع"),
                ),
                h(
                  "div",
                  { className: "status-bar", role: "img", "aria-label": segments.map((item) => item.label + " " + item.count).join("، ") },
                  total === 0
                    ? h("span", { className: "status-bar-empty" })
                    : segments
                        .filter((item) => item.count > 0)
                        .map((item) =>
                          h("span", {
                            key: item.key,
                            className: "status-bar-seg seg-" + item.key,
                            style: { width: pct(item.count) + "%" },
                            title: item.label + ": " + item.count,
                          }),
                        ),
                ),
                h(
                  "div",
                  { className: "status-legend" },
                  segments.map((item) =>
                    h(
                      "button",
                      {
                        key: item.key,
                        type: "button",
                        className: "status-legend-item legend-" + item.key,
                        onClick: () => openStatus(item.label),
                        title: "عرض المشاريع: " + item.label,
                      },
                      h("span", { className: "status-dot", "aria-hidden": "true" }),
                      h("span", { className: "legend-label" }, item.label),
                      h("strong", { className: "legend-count" }, item.count),
                      h("span", { className: "legend-pct" }, pct(item.count), "%"),
                    ),
                  ),
                ),
                h(
                  "div",
                  { className: "settle-summary" },
                  h(
                    "div",
                    { className: "settle-summary-row" },
                    h("span", null, "المشاريع المكتملة الخالصة"),
                    h(
                      "span",
                      { className: "settle-summary-nums" },
                      h("span", { className: "settle-mark is-settled compact" }, h("span", { className: "settle-icon" }, "✓")),
                      " ",
                      doneSettled.length,
                      "  ",
                      h("span", { className: "settle-mark is-unsettled compact" }, h("span", { className: "settle-icon" }, "✗")),
                      " ",
                      doneOpen.length,
                    ),
                  ),
                  h("div", { className: "settle-meter" }, h("span", { style: { width: settledPct + "%" } })),
                ),
              ),
              h(
                "div",
                { className: "flex flex-col gap-3" },
                h(StatCard, {
                  icon: "users",
                  label: "مستحقات على العملاء",
                  value: formatNumber(customerDebt),
                  sub: doneOpen.length ? doneOpen.length + " مشروع مكتمل غير خالص" : "كل المشاريع المكتملة خالصة",
                  accent: "#7c3aed",
                  onClick: goCus,
                }),
                h(StatCard, {
                  icon: "user",
                  label: "مستحقات العمال",
                  value: formatNumber(workersTotals.owedToWorkers),
                  sub:
                    workersTotals.owedByWorkers > 0
                      ? "لهم · وعليهم لنا " + formatNumber(workersTotals.owedByWorkers)
                      : "ما على الشركة للعمال",
                  accent: "var(--progress-fg)",
                  onClick: goWk,
                }),
              ),
            ),
          ),
        view === "alerts" && attention,
        view === "projects" &&
          panel(
            null,
            h(
              "div",
              { className: "flex items-center justify-between flex-wrap gap-2 mb-3" },
              h(
                "div",
                { className: "dash-tabs", role: "tablist" },
                tabs.map((item) =>
                  h(
                    "button",
                    {
                      key: item.key,
                      type: "button",
                      role: "tab",
                      "aria-selected": item.key === activeTab.key,
                      className: "dash-tab tab-" + item.key + (item.key === activeTab.key ? " active" : ""),
                      onClick: () => setTab(item.key),
                    },
                    item.label,
                    h("span", { className: "dash-tab-count" }, item.list.length),
                  ),
                ),
              ),
              h(
                "button",
                {
                  type: "button",
                  onClick: () => openStatus(activeTab.status),
                  className: "text-xs flex items-center gap-1",
                  style: { color: "var(--accent)" },
                },
                "عرض الكل ",
                h(Icon, { name: "arrowRight", size: 12 }),
              ),
            ),
            activeTab.list.length === 0
              ? h(EmptyState, {
                  icon: activeTab.key === "settled" || activeTab.key === "open" ? "check" : "circleDot",
                  title: "لا توجد مشاريع في هذا القسم",
                  sub: activeTab.key === "new" ? "أضف مشروعًا عند اتصال زبون" : undefined,
                })
              : h(
                  "div",
                  { className: "grid sm:grid-cols-2 gap-2", key: activeTab.key },
                  activeTab.list.slice(0, 6).map((item) => {
                    const summary = summaries.get(item.id);
                    return h(
                      "button",
                      {
                        key: item.id,
                        type: "button",
                        onClick: () => onOpenProject(item.id),
                        className:
                          "dash-row status-edge-" +
                          statusKey(item.status) +
                          " flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-right",
                        style: { borderColor: "var(--divider)" },
                      },
                      h(
                        "div",
                        { className: "min-w-0" },
                        h("div", { className: "text-sm font-medium truncate", style: { color: "var(--text-strong)" } }, item.customerName),
                        h(
                          "div",
                          { className: "text-xs flex items-center gap-1 mt-0.5", style: { color: "var(--text-muted)" } },
                          h(Icon, { name: "mappin", size: 11 }),
                          " ",
                          item.location || "بدون موقع",
                          item.productType ? " · " + item.productType : "",
                        ),
                      ),
                      h(
                        "div",
                        { className: "flex items-center gap-1.5 shrink-0" },
                        summary &&
                          summary.completed &&
                          summary.remaining > 0 &&
                          h(
                            "span",
                            { className: "text-xs font-semibold", style: { color: "var(--danger)" } },
                            formatNumber(summary.remaining),
                          ),
                        summary && summary.completed ? h(SettleMark, { summary }) : h(StatusPill, { status: item.status }),
                      ),
                    );
                  }),
                ),
          ),
        view === "invoices" &&
          h(
            "div",
            { className: "grid grid-cols-1 gap-3" },
            panel(
              null,
              h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "أحدث الفواتير"),
              recentInvoices.length === 0
                ? h(EmptyState, { icon: "receipt", title: "لا توجد فواتير مسجّلة بعد" })
                : h(
                    "div",
                    { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                    recentInvoices.map((item) =>
                      h(
                        "div",
                        {
                          key: item.id,
                          className: "dash-list-row flex items-center justify-between py-2.5",
                          style: { borderColor: "var(--divider)" },
                        },
                        h(
                          "div",
                          null,
                          h("div", { className: "text-sm", style: { color: "var(--text-body)" } }, item.supplierName || item.type),
                          h(
                            "div",
                            { className: "text-xs", style: { color: "var(--text-muted)" } },
                            item.type,
                            " · ",
                            FD.dates.dayMonthYear(item.date),
                          ),
                        ),
                        h("div", { className: "text-sm font-semibold", style: { color: "var(--text-strong)" } }, formatNumber(item.amount)),
                      ),
                    ),
                  ),
            ),
          ),
      );
    }

    return { DashboardPage };
  };
})();
