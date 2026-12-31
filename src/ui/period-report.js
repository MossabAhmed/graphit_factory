/* اختيار الفترة، وتقرير الفترة، ورسم الواردات والمنصرف لآخر 12 شهرًا (بلا مكتبة). */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.periodReport = ({ React, D, E, N, FD, Stat, Bars, Empty, monthLabel, printPeriodReport, Modal }) => {
    const { useState, useMemo } = React, h = React.createElement, P = FD.period;

    /** value = { key, from, to } */
    function PeriodPicker({ value, onChange, today }) {
      const set = (key) => onChange({ ...P.rangeOf(key, today, value), key });
      const custom = (patch) => onChange({ ...value, ...patch, key: "custom" });
      return h("div", { className: "period-picker" },
        h("div", { className: "seg", role: "group", "aria-label": "الفترة" },
          P.PERIODS.map((p) => h("button", { key: p.key, type: "button", "aria-pressed": value.key === p.key, className: "seg-btn" + (value.key === p.key ? " is-active" : ""), onClick: () => set(p.key) }, p.label))),
        value.key === "custom" && h("div", { className: "period-dates" },
          h("label", null, "من", h(E, { type: "date", value: value.from, onChange: (e) => e.target.value && custom({ from: e.target.value }) })),
          h("label", null, "إلى", h(E, { type: "date", value: value.to, onChange: (e) => e.target.value && custom({ to: e.target.value }) }))),
      );
    }

    function PeriodReport({ income, expenses, invoices, suppliers, projects, rawIncome, workers, attendance, today, onManager }) {
      const [value, setValue] = useState(() => ({ key: "30d", ...P.rangeOf("30d", today) }));
      const range = P.rangeOf("custom", today, value);
      const s = useMemo(() => P.summary({ range, income, expenses, invoices, suppliers }), [range.from, range.to, income, expenses, invoices, suppliers]);
      const { debts, staff } = useMemo(() => P.dues({ range, projects, income: rawIncome, workers, attendance }), [range.from, range.to, projects, rawIncome, workers, attendance]);
      const print = (detailed) => printPeriodReport({ range, income, expenses, invoices, suppliers, projects, rawIncome, workers, attendance, detailed });
      const balance = (v) => (v > 0 ? "له " + N(v) : v < 0 ? "عليه " + N(-v) : "—");
      /* أول عمود نص (الاسم وتحته توضيح)، والباقي أرقام. foot: خلايا سطر الإجمالي */
      const list = (title, note, heads, rows, foot, empty, icon) => h("div", { className: "ui-card rounded-2xl border p-4 period-card" },
        h("h3", null, title), note && h("p", { className: "period-how" }, note),
        rows.length ? h("div", { className: "statement-box" }, h("table", null,
          h("thead", null, h("tr", null, heads.map((t) => h("th", { key: t }, t)))),
          h("tbody", null,
            rows.map((r) => h("tr", { key: r.key }, h("td", { className: "is-text" }, r.name, r.sub && h("small", null, r.sub)), r.cells.map((c, i) => h("td", { key: i }, c)))),
            h("tr", { className: "is-sum" }, h("td", { className: "is-text" }, "الإجمالي"), foot.map((c, i) => h("td", { key: i }, c))))))
          : h(Empty, { icon, title: empty }));
      const card = (title, rows, icon) => h("div", { className: "ui-card rounded-2xl border p-4 period-card" }, h("h3", null, title), rows.length ? h(Bars, { rows }) : h(Empty, { icon, title: "لا شيء في هذه الفترة" }));
      return h("div", { className: "flex flex-col gap-4" },
        h(PeriodPicker, { value, onChange: setValue, today }),
        h("div", { className: "period-bar" },
          h("p", { className: "period-note" }, "من ", FD.dates.dayMonthYear(range.from), " إلى ", FD.dates.dayMonthYear(range.to), " · ", P.daysBetween(range.from, range.to) + 1, " يومًا"),
          h("div", { className: "period-prints" },
            h("button", { type: "button", className: "mr-print is-main", onClick: () => print(true) }, h(D, { name: "printer", size: 16 }), "طباعة كشف الفترة"),
            h("button", { type: "button", className: "mr-print", onClick: () => print(false) }, h(D, { name: "printer", size: 16 }), "الملخص فقط"),
            h("button", { type: "button", className: "mr-print", onClick: () => onManager(range) }, h(D, { name: "printer", size: 16 }), "تقرير المدير"))),
        h("div", { className: "stat-grid cols-4" },
          h(Stat, { icon: "trendUp", label: "الواردات", value: N(s.income), sub: s.counts.income + " دفعة", accent: "var(--success)" }),
          h(Stat, { icon: "trendDown", label: "المصاريف", value: N(s.expenses), sub: s.counts.expenses + " مصروف", accent: "var(--danger)" }),
          h(Stat, { icon: "receipt", label: "فواتير مدفوعة", value: N(s.paidInvoices), sub: "نقدية + سداد الموردين", accent: "var(--warning)" }),
          h(Stat, { icon: "wallet", label: "الصافي", value: N(s.net), sub: s.net >= 0 ? "فائض" : "عجز", accent: s.net >= 0 ? "var(--success)" : "var(--danger)" })),
        h("div", { className: "grid lg:grid-cols-2 gap-4" }, card("المصاريف حسب النوع", s.expensesByType, "wallet"), card("الفواتير حسب النوع", s.invoicesByType, "receipt")),
        list("ديون المشاريع المكتملة في الفترة" + (debts.rows.length ? ": " + N(debts.debt) : ""),
          "التكلفة − المتغاضى − كل ما وصل من المشروع حتى اليوم. لا يدخل في الصافي.",
          ["المشروع", "التكلفة", "المتغاضى", "الواصل", "الدين"],
          debts.rows.map((r) => ({ key: r.id, name: r.name, sub: [r.location, "اكتمل " + FD.dates.dayMonthYear(r.date)].filter(Boolean).join(" · "), cells: [N(r.cost), N(r.waived), N(r.paid), h("b", null, N(r.debt))] })),
          [N(debts.cost), N(debts.waived), N(debts.paid), N(debts.debt)], "لم يكتمل مشروع في هذه الفترة", "factory"),
        list("العمال في الفترة",
          staff.rows.length ? "في نهاية الفترة: لهم " + N(staff.owedToWorkers) + "، وعليهم " + N(staff.owedByWorkers) : "",
          ["العامل", "السابق", "أُضيف", "صُرف", "النهائي"],
          staff.rows.map((r) => ({ key: r.id, name: r.name, sub: "حاضر " + r.present + " · نصف يوم " + r.half, cells: [balance(r.previous), N(r.added), N(r.paid), h("b", null, balance(r.final))] })),
          ["", N(staff.added), N(staff.paid), ""], "لا يوجد عمال", "users"));
    }

    /** اختيار مدة تقرير المدير. range: يفتح على «فترة» بتاريخيها. مكان الحقول ثابت فلا يتغير حجم النافذة. */
    function ManagerDialog({ today, month, range, onClose, onPrint }) {
      const [kind, setKind] = useState(range ? "custom" : "month"),
        [ym, setYm] = useState(month),
        [year, setYear] = useState(+month.slice(0, 4)),
        [span, setSpan] = useState(() => range || { from: today.slice(0, 8) + "01", to: today }),
        [appendix, setAppendix] = useState(false);
      const date = (key, label) => h("label", null, label, h(E, { type: "date", value: span[key], onChange: (e) => e.target.value && setSpan({ ...span, [key]: e.target.value }) }));
      const step = (n, label, disabled) => h("button", { type: "button", className: "mr-print", disabled, onClick: () => setYear(year + n) }, label);
      return h(Modal, { title: "تقرير المدير", onClose },
        h("div", { className: "mgr" },
          h("div", { className: "seg", role: "group", "aria-label": "مدة التقرير" },
            [["month", "شهر"], ["year", "سنة"], ["custom", "فترة"]].map(([key, label]) => h("button", { key, type: "button", "aria-pressed": kind === key, className: "seg-btn" + (kind === key ? " is-active" : ""), onClick: () => setKind(key) }, label))),
          h("div", { className: "mgr-when" },
            kind === "month" ? h(E, { type: "month", value: ym, "aria-label": "شهر التقرير", onChange: (e) => e.target.value && setYm(e.target.value) })
              : kind === "year" ? h("div", { className: "mgr-year" }, step(-1, "السابقة"), h("b", null, year), step(1, "التالية", year >= +today.slice(0, 4)))
                : h("div", { className: "mgr-span" }, date("from", "من"), date("to", "إلى"))),
          h("label", { className: "mgr-check" }, h("input", { type: "checkbox", checked: appendix, onChange: (e) => setAppendix(e.target.checked) }), "أضف الملحق: العمال وكل الحركات"),
          h("button", { type: "button", className: "mr-print is-go", onClick: () => onPrint({ kind, value: kind === "month" ? ym : kind === "year" ? String(year) : span, appendix }) }, h(D, { name: "printer", size: 16 }), "عرض التقرير")));
    }

    const niceMax = (v) => {
      if (v <= 0) return 1;
      const p = Math.pow(10, Math.floor(Math.log10(v)));
      return [1, 2, 2.5, 5, 10].map((k) => k * p).find((x) => x >= v);
    };
    const short = (v) => (v >= 1e6 ? N(Math.round(v / 1e4) / 100) + " م" : v >= 1e3 ? N(Math.round(v / 100) / 10) + " ألف" : N(v));
    const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

    function MonthlyChart({ endMonth, income, expenses, invoices, suppliers, onMonth, title = "الواردات والمنصرف — آخر 12 شهرًا", spentLabel = "المنصرف (مصاريف + فواتير مدفوعة)", openLabel = "افتح تقريره" }) {
      const rows = useMemo(() => P.monthlySeries({ endMonth, income, expenses, invoices, suppliers }), [endMonth, income, expenses, invoices, suppliers]);
      const [sel, setSel] = useState(null), [table, setTable] = useState(false);
      const max = niceMax(Math.max(...rows.flatMap((r) => [r.income, r.spent]))), cur = rows.find((r) => r.month === sel) || rows[rows.length - 1];
      const empty = rows.every((r) => !r.income && !r.spent);
      const net = FD.money.round3(cur.income - cur.spent);
      return h("section", { className: "month-chart ui-card rounded-2xl border p-4" },
        h("div", { className: "mc-head" }, h("h3", null, title),
          !empty && h("button", { type: "button", className: "mc-toggle", onClick: () => setTable((t) => !t) }, table ? "عرض الرسم" : "عرض جدول")),
        empty ? h(Empty, { icon: "barChart", title: "لا توجد حركات في آخر 12 شهرًا" })
          : table
            ? h("div", { className: "statement-box" }, h("table", null,
                h("thead", null, h("tr", null, ["الشهر", "الواردات", spentLabel.split(" (")[0], "الفرق"].map((t) => h("th", { key: t }, t)))),
                h("tbody", null, rows.slice().reverse().map((r) => h("tr", { key: r.month }, h("td", null, monthLabel(r.month)), h("td", null, N(r.income)), h("td", null, N(r.spent)), h("td", { dir: "ltr" }, N(FD.money.round3(r.income - r.spent))))))))
            : h(React.Fragment, null,
                h("div", { className: "mc-legend" }, h("span", null, h("i", { className: "mc-in" }), "الواردات"), h("span", null, h("i", { className: "mc-out" }), spentLabel)),
                h("div", { className: "mc-plot" },
                  h("div", { className: "mc-axis", "aria-hidden": "true" }, [1, 0.5, 0].map((f) => h("span", { key: f }, short(max * f)))),
                  h("div", { className: "mc-bars" },
                    rows.map((r) => h("button", { key: r.month, type: "button", className: "mc-col" + (r.month === cur.month ? " is-active" : ""), "aria-pressed": r.month === cur.month, onMouseEnter: () => setSel(r.month), onFocus: () => setSel(r.month), onClick: () => setSel(r.month),
                      "aria-label": monthLabel(r.month) + ": واردات " + N(r.income) + "، منصرف " + N(r.spent) },
                      h("span", { className: "mc-pair" }, h("i", { className: "mc-in", style: { height: (r.income / max) * 100 + "%" } }), h("i", { className: "mc-out", style: { height: (r.spent / max) * 100 + "%" } })),
                      h("span", { className: "mc-label" }, h("span", { className: "mc-long" }, MONTHS[+r.month.slice(5) - 1]), h("span", { className: "mc-short" }, +r.month.slice(5))))))),
                h("div", { className: "mc-detail", "aria-live": "polite" },
                  h("b", null, monthLabel(cur.month)), h("span", null, "واردات ", h("b", null, N(cur.income))), h("span", null, spentLabel === "المصاريف" ? "مصاريف " : "منصرف ", h("b", null, N(cur.spent))),
                  h("span", null, net >= 0 ? "فائض " : "عجز ", h("b", null, N(Math.abs(net)))),
                  cur.month !== endMonth && h("button", { type: "button", className: "mc-toggle", onClick: () => onMonth(cur.month) }, openLabel))));
    }

    return { PeriodPicker, PeriodReport, ManagerDialog, MonthlyChart };
  };
})();
