/* قائمة المشاريع وفلاترها. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.projects = ({ React, FD, EmptyState, Icon, Pager, PrimaryButton, SettleMark, StatusPill, usePaged, Highlight, FilterChips }) => {
    const { useState, useMemo } = React,
      useDeferredValue = React.useDeferredValue || ((value) => value);
    const h = React.createElement;
    const { PROJECT_STATUSES, statusKey, PROJECTS_FILTER_KEY } = FD.lists;
    const { formatNumber } = FD.text;
    const { searchKey } = FD.money;

    const PROJECT_FILTERS = [FD.projects.FILTER_ALL, ...PROJECT_STATUSES, FD.projects.FILTER_SETTLED, FD.projects.FILTER_OPEN];

    function ProjectsPage({ projects, income = [], onOpen, onNew }) {
      const [query, setQuery] = useState(""),
        [filter, setFilter] = useState(() => {
          try {
            const saved = sessionStorage.getItem(PROJECTS_FILTER_KEY);
            if (saved) {
              sessionStorage.removeItem(PROJECTS_FILTER_KEY);
              if (PROJECT_FILTERS.includes(saved)) return saved;
            }
          } catch {}
          return "الكل";
        }),
        /* البحث يُطبَّق بعد رسم الحرف المكتوب، والمفاتيح تُحسب مرة لكل مشروع */
        deferredQuery = useDeferredValue(query),
        needle = searchKey(deferredQuery),
        keys = useMemo(
          () =>
            new Map(
              projects.map((project) => [
                project.id,
                [project.customerName, project.location, ...(project.measurements || []).map((measure) => (measure && measure.workerName) || "")].map(searchKey),
              ]),
            ),
          [projects],
        ),
        visible = useMemo(() => projects
          .filter((project) => {
            const haystack = keys.get(project.id) || [],
              matchesText = !needle || haystack.some((item) => item.includes(needle)),
              matchesFilter = FD.projects.matchesProjectFilter(project, filter, income);
            return matchesText && matchesFilter;
          })
          .sort(
            (left, right) =>
              (right.dateCreated || "").localeCompare(left.dateCreated || "") || String(right.id).localeCompare(String(left.id)),
          ), [projects, keys, needle, filter, income]),
        /* عدد المشاريع في كل فلتر، بعد البحث المكتوب */
        counts = useMemo(() => {
          const matched = needle ? projects.filter((project) => (keys.get(project.id) || []).some((item) => item.includes(needle))) : projects;
          return Object.fromEntries(PROJECT_FILTERS.map((item) => [item, matched.filter((project) => FD.projects.matchesProjectFilter(project, item, income)).length]));
        }, [projects, keys, needle, income]),
        pager = usePaged(visible, 12, deferredQuery + "|" + filter);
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
              "المشاريع",
            ),
            h("p", { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } }, "إدارة الزبائن، البضاعة المرسلة، والمكاييل"),
          ),
          h(PrimaryButton, { fab: true, onClick: onNew }, h(Icon, { name: "plus", size: 16 }), " مشروع جديد"),
        ),
        h(
          "div",
          { className: "list-toolbar flex items-center gap-3 flex-wrap" },
          h(
            "div",
            { className: "relative flex-1 min-w-[180px]" },
            h(
              "span",
              { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } },
              h(Icon, { name: "search", size: 15 }),
            ),
            h("input", {
              value: query,
              onChange: (ev) => setQuery(ev.target.value),
              placeholder: "بحث باسم الزبون أو الموقع أو العامل...",
              className: "fk-in pr-9 text-sm",
            }),
          ),
          h(FilterChips, {
            label: "تصفية المشاريع",
            value: filter,
            onChange: setFilter,
            options: PROJECT_FILTERS.map((item) => ({ key: item, count: counts[item] })),
          }),
        ),
        visible.length === 0
          ? h(EmptyState, {
              icon: "factory",
              title: projects.length ? "لا توجد مشاريع مطابقة" : "لا توجد مشاريع بعد",
              sub: projects.length ? "جرّب كلمة أخرى أو فلترًا آخر" : "أضف أول مشروع لتبدأ",
              action: projects.length
                ? (query || filter !== "الكل") && { label: "مسح البحث والفلتر", run: () => (setQuery(""), setFilter("الكل")) }
                : { label: "مشروع جديد", icon: "plus", run: onNew },
            })
          : h(
              React.Fragment,
              null,
              h(
                "div",
                { ref: pager.anchor, className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-3" },
                pager.items.map((item) => {
                  const summary = FD.projects.projectSummary(item, income),
                    cost = summary.cost;
                  return h(
                    "button",
                    {
                      key: item.id,
                      type: "button",
                      onClick: () => onOpen(item.id),
                      className:
                        "project-card status-edge-" +
                        statusKey(item.status) +
                        (summary.completed ? (summary.settled ? " is-settled" : " is-unsettled") : "") +
                        " text-right rounded-2xl border p-4 flex flex-col gap-3",
                      style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
                    },
                    h(
                      "div",
                      { className: "flex items-start justify-between" },
                      h(
                        "div",
                        null,
                        h("div", { className: "font-semibold", style: { color: "var(--text-strong)" } }, h(Highlight, { text: item.customerName, needle })),
                        h(
                          "div",
                          { className: "text-xs flex items-center gap-1 mt-1", style: { color: "var(--text-muted)" } },
                          h(Icon, { name: "mappin", size: 11 }),
                          " ",
                          item.location ? h(Highlight, { text: item.location, needle }) : "بدون موقع",
                        ),
                      ),
                      h(
                        "div",
                        { className: "flex flex-col items-end gap-1.5 shrink-0" },
                        h(StatusPill, { status: item.status }),
                        h(SettleMark, { summary }),
                      ),
                    ),
                    h(
                      "div",
                      {
                        className: "flex items-center justify-between text-xs pt-2 border-t",
                        style: { color: "var(--text-muted)", borderColor: "var(--divider)" },
                      },
                      h("span", null, item.productType),
                      h(
                        "span",
                        null,
                        cost > 0 ? formatNumber(cost) + " إجمالي" : FD.dates.dayMonthYear(item.dateCreated),
                        summary.completed && summary.remaining > 0
                          ? h("span", { className: "card-remaining" }, " · باقي " + formatNumber(summary.remaining))
                          : null,
                      ),
                    ),
                  );
                }),
              ),
              h(Pager, { pg: pager, unit: "مشروع" }),
            ),
      );
    }

    return { ProjectsPage };
  };
})();
