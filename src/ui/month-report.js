/* واجهة التقرير الشهري: «الخلاصة» و«المصاريف والفواتير»، و«الملخص» في قسمي المصاريف والواردات والفواتير. الأرقام كلها من src/domain/month-report.js. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.monthReport = ({ React, D, N, FD, Empty, Chart, monthLabel }) => {
    const { useState } = React, h = React.createElement;
    const nameOf = (m) => monthLabel(m).split(" ")[0], dm = (d) => String(d || "").slice(8, 10) + "/" + String(d || "").slice(5, 7);
    const times = (n) => (n === 1 ? "عملية واحدة" : n === 2 ? "عمليتان" : n + (n < 11 ? " عمليات" : " عملية"));
    const signed = (v) => FD.text.signedNumber(v > 0, v), KIND = { expenses: "مصروف", invoices: "فاتورة" };
    const since = (r) => nameOf(r.previous) + (r.uptoDay ? " (حتى يوم " + r.uptoDay + ")" : "");

    /** فرق عن الشهر السابق. good: هل الزيادة جيدة. */
    function Change({ cur, prev, good, tail, before }) {
      if (!prev) return cur ? h("span", { className: "mr-chg" }, before ? "ليس في " + before : "جديد") : null;
      const pct = Math.round(((cur - prev) / Math.abs(prev)) * 100);
      if (!pct) return h("span", { className: "mr-chg" }, "بلا تغيير", tail);
      return h("span", { className: "mr-chg " + (pct > 0 === !!good ? "is-good" : "is-bad") }, h("b", null, pct > 0 ? "▲ " : "▼ ", Math.abs(pct), "%"), tail);
    }
    const Trend = ({ values, tone, label }) => {
      const max = Math.max(...values, 1);
      return h("span", { className: "mr-trend is-" + tone, role: "img", "aria-label": label }, values.map((v, i) => h("i", { key: i, title: N(v), style: { height: Math.max(v ? 8 : 3, (v / max) * 100) + "%" } })));
    };

    /** scope "expenses": الواردات ناقص المصاريف وحدها (قسم المصاريف والواردات). وإلا فالصافي الكامل. */
    function Hero({ r, scope }) {
      const only = scope === "expenses", w = only ? r.expenseWall : r.wall, c = r.current, gain = w.net >= 0;
      const before = only ? r.before.expenses : r.before.spent, up = FD.money.round3(w.spent - before), top = (only ? r.expenseMovers : r.movers).find((m) => m.diff > 0);
      const what = only ? "المصاريف" : "المنصرف", paidName = "فواتير مدفوعة";
      if (!c.income && !w.spent) return h("section", { className: "mr-hero" }, h("div", { className: "mr-hero-main" }, h("h2", null, monthLabel(r.month)), h("p", null, "لا واردات ولا ", only ? "مصاريف" : "منصرف", " في هذا الشهر.")));
      /* عند العجز: ما غطّته الواردات وما لم تغطّه فقط */
      const cells = Array.from({ length: 100 }, (_, i) => (!gain ? (i < w.covered ? "w-l" : "x") : i < w.expenses ? "w-e" : i < w.expenses + w.paid ? "w-p" : "w-l"));
      return h("section", { className: "mr-hero" },
        h("div", { className: "mr-hero-main" },
          h("h2", null, gain ? (only ? "الواردات ناقص المصاريف في " : "ما بقي من واردات ") : only ? "المصاريف زادت على الواردات في " : "عجز شهر ", nameOf(r.month)),
          h("strong", { className: gain ? "" : "is-loss" }, N(Math.abs(w.net))),
          h("p", null, "دخل ", h("b", null, N(c.income)), " وصُرف ", h("b", null, N(w.spent)), ". ",
            before > 0 && up !== 0 && h(React.Fragment, null, what, " ", up > 0 ? "أعلى" : "أقل", " بـ", h("b", null, N(Math.abs(up))), " من ", since(r), ". "),
            top && h(React.Fragment, null, "أكبر زيادة في «", top.label, "»: ", h("b", null, N(top.diff)), ". "),
            only && c.paid > 0 && h(React.Fragment, null, "الفواتير المدفوعة ", h("b", null, N(c.paid)), " غير محسوبة هنا."))),
        h("div", { className: "mr-wall-box" },
          h("h3", null, gain ? "من كل 100 دينار دخلت" : "من كل 100 دينار صُرفت"),
          h("div", { className: "mr-wall", role: "img", "aria-label": gain ? "مصاريف " + w.expenses + (only ? "" : "، " + paidName + " " + w.paid) + "، بقي " + w.left : "غطّت الواردات " + w.covered + " من 100" }, cells.map((k, i) => h("i", { key: i, className: k }))),
          h("ul", null, (gain ? [["w-e", w.expenses, "مصاريف"], !only && ["w-p", w.paid, paidName], ["w-l", w.left, "بقي"]] : [["w-l", w.covered, "غطّتها الواردات"], ["x", 100 - w.covered, "لم تغطّها"]]).filter(Boolean).map(([k, v, label]) => h("li", { key: k }, h("i", { className: k }), h("b", null, v), " ", label)))));
    }

    function Figure({ r, label, field, tone, good, onClick }) {
      const cur = r.current[field], avg = r.average[field], gap = avg ? Math.round(((cur - avg) / avg) * 100) : null;
      return h(onClick ? "button" : "div", { className: "mr-figure", type: onClick ? "button" : undefined, onClick },
        h("div", null, h("span", { className: "mr-label" }, label), h("strong", null, N(cur)), h(Change, { cur, prev: r.before[field], good, tail: " عن " + nameOf(r.previous) }),
          gap !== null && h("small", null, "المتوسط الشهري ", N(Math.round(avg)))),
        h(Trend, { values: r.history.map((x) => x[field]), tone, label: label + " آخر 6 أشهر" }));
    }

    function Movers({ r, rows = r.movers }) {
      const max = Math.max(...rows.map((m) => Math.abs(m.diff)), 1);
      return h("section", { className: "mr-card" }, h("header", null, h("h3", null, "ما الذي تغيّر عن ", nameOf(r.previous), "؟"), h("small", null, r.uptoDay ? "الأيام 1–" + r.uptoDay + " من الشهرين" : "الشهر كاملًا")),
        rows.length ? h("ul", { className: "mr-movers" }, rows.map((m) => h("li", { key: m.kind + m.label },
          h("span", { className: "mr-mv-name" }, m.label, " ", h("small", null, m.kind === "expenses" ? "مصاريف" : "فواتير")),
          h("span", { className: "mr-mv-bar " + (m.diff > 0 ? "is-up" : "is-down") }, h("i", { style: { width: (Math.abs(m.diff) / max) * 50 + "%" } })),
          h("b", null, signed(m.diff))))) : h(Empty, { icon: "barChart", title: "لا فرق يُذكر" }));
    }

    function Work({ r }) {
      const w = r.work, max = Math.max(w.value, r.current.income, 1);
      const line = (label, v, cls) => h("div", { className: "mr-pair" }, h("span", null, label), h("b", null, N(v)), h("div", null, h("i", { className: cls, style: { width: (v / max) * 100 + "%" } })));
      return h("section", { className: "mr-card" }, h("header", null, h("h3", null, "إنجاز الشهر"), h("small", null, w.completed, " مكتمل · ", w.started, " جديد")),
        line("قيمة الأعمال المكيّلة", w.value, "is-work"), line("المحصَّل من العملاء", r.current.income, "is-in"),
        h("div", { className: "mr-qty" }, w.quantities.slice(0, 3).map((q) => h("div", { key: q.label }, h("strong", null, N(q.quantity)), h("span", null, "متر ", q.label)))));
    }

    function Summary({ r, chart }) {
      return h("div", { className: "mr" }, h(Hero, { r }),
        h("section", { className: "mr-figures" }, h(Figure, { r, label: "الواردات", field: "income", tone: "in", good: true }), h(Figure, { r, label: "المصاريف", field: "expenses", tone: "e" }), h(Figure, { r, label: "الفواتير المدفوعة", field: "paid", tone: "p" })),
        h("div", { className: "mr-two" }, h(Movers, { r }), h(Work, { r })), chart);
    }

    function TypeRow({ t, max, whole, open, onToggle, r }) {
      const tone = t.kind === "expenses" ? "e" : "p", pct = whole ? (t.total / whole) * 100 : 0, id = "mr-" + t.kind + "-" + t.label.replace(/\s/g, "-");
      return h("li", { className: open ? "is-open" : "" },
        h("button", { type: "button", className: "mr-type", "aria-expanded": open, "aria-controls": id, disabled: !t.count, onClick: onToggle },
          h("span", { className: "mr-t-name" }, h("b", null, t.label), h("small", null, t.count ? times(t.count) : "لا شيء هذا الشهر")),
          h("span", { className: "mr-t-bar" }, h("i", { className: "is-" + tone, style: { width: ((t.total - t.credit) / max) * 100 + "%" } }), t.credit > 0 && h("i", { className: "is-credit", style: { width: (t.credit / max) * 100 + "%" } })),
          h("span", { className: "mr-t-pct" }, pct > 0 && pct < 1 ? "أقل من 1" : Math.round(pct), "%"),
          h("strong", null, N(t.total)), h(Change, { cur: t.total, prev: t.prev, before: nameOf(r.previous) }),
          h(Trend, { values: t.history, tone, label: t.label + " آخر 6 أشهر" }), h("span", { className: "mr-caret" }, h("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" }, h("path", { d: "m6 9 6 6 6-6" })))),
        open && h("div", { className: "mr-rows", id }, t.rows.map((x) => h("div", { key: x.id }, h("time", null, dm(x.date)), h("span", null, x.supplierName || x.description || "—", " ", x.supplierName && x.description && h("small", null, x.description)),
          t.kind === "invoices" && h("em", { className: x.debtTransactionId ? "is-debt" : "" }, x.debtTransactionId ? "آجلة" : "نقدية"), h("b", null, N(x.amount))))));
    }

    /** أنواع مرتبة من الأكبر بمقياس واحد. groups: [{ title, note, total, rows }]. */
    function TypeList({ r, groups, whole, title = "أين ذهب المال؟" }) {
      const all = groups.flatMap((g) => g.rows), key = (t) => t.kind + t.label, max = Math.max(...all.map((t) => t.total), 1);
      const last = groups.filter((g) => g.rows.length).pop(), [open, setOpen] = useState(last ? key(last.rows[0]) : "");
      return h("section", { className: "mr-card mr-types" }, h("header", null, h("h3", null, title), h("small", null, "اضغط أي نوع لترى عملياته")),
        h("div", { className: "mr-cols", "aria-hidden": "true" }, h("span", null, "النوع"), h("span", null), h("span", null, "النسبة"), h("span", null, "المبلغ"), h("span", null, "عن ", nameOf(r.previous)), h("span", null, "6 أشهر"), h("span", null)),
        groups.map((g) => g.rows.length > 0 && h("div", { key: g.title, className: "mr-group" }, h("div", { className: "mr-group-head" }, h("h4", null, g.title), h("small", null, g.note), h("strong", null, N(g.total))),
          h("ul", null, g.rows.map((t) => h(TypeRow, { key: key(t), t, max, whole, r, open: open === key(t), onToggle: () => setOpen(open === key(t) ? "" : key(t)) }))))));
    }
    const expenseGroup = (r) => ({ title: "المصاريف", note: times(r.expenseTypes.reduce((s, t) => s + t.count, 0)), total: r.current.expenses, rows: r.expenseTypes });
    const invoiceGroup = (r) => ({ title: "الفواتير", note: r.current.credit > 0 ? h(React.Fragment, null, h("i", { className: "is-p" }), "نقدية ", h("i", { className: "is-credit" }), "آجلة") : "كلها نقدية", total: r.current.invoices, rows: r.invoiceTypes });

    const Suppliers = ({ r }) => r.suppliers.length > 0 && h("section", { className: "mr-card" }, h("header", null, h("h3", null, "الموردون هذا الشهر")),
      h("table", { className: "mr-sup" }, h("thead", null, h("tr", null, ["المورّد", "اشترينا", "دفعنا", "باقٍ له"].map((x) => h("th", { key: x }, x)))),
        h("tbody", null, r.suppliers.slice(0, 8).map((s) => h("tr", { key: s.key }, h("td", null, s.name), h("td", null, N(s.bought)), h("td", null, N(s.paid)), h("td", { className: s.owed ? "is-owed" : "" }, s.owed ? N(s.owed) : "—"))))),
      h("small", { className: "mr-foot" }, r.suppliers.length > 8 ? "أكبر 8 من " + r.suppliers.length + ". " : "", "«باقٍ له» كل ما علينا للمورّد حتى اليوم."));

    const Largest = ({ rows }) => rows.length > 0 && h("section", { className: "mr-card" }, h("header", null, h("h3", null, "أكبر المبالغ")),
      h("ol", { className: "mr-top" }, rows.map((x) => h("li", { key: x.kind + x.id }, h("i", { className: x.kind === "expenses" ? "w-e" : "w-p" }), h("span", null, x.type || "أخرى", h("small", null, x.supplierName || x.description || KIND[x.kind])), h("time", null, dm(x.date)), h("b", null, N(x.amount))))));

    /** تقسيم مبلغ: شريط واحد وتحته أجزاؤه. parts: [صنف اللون، الاسم، المبلغ]. */
    const Split = ({ parts, children }) => h("div", { className: "mr-spent-split" },
      h("div", { className: "mr-split", role: "img", "aria-label": parts.map(([, label, v]) => label + " " + N(v)).join("، ") }, parts.map(([k, , v]) => v > 0 && h("i", { key: k, className: k, style: { flexGrow: v } }))),
      h("div", { className: "mr-parts" }, parts.map(([k, label, v]) => h("div", { key: k, className: "mr-part" }, h("i", { className: k }), h("span", null, label), h("strong", null, N(v))))), children);

    function Spend({ r, onPrint }) {
      const c = r.current;
      if (!r.expenseTypes.length && !r.invoiceTypes.length && !c.settled) return h(Empty, { icon: "receipt", title: "لا مصاريف ولا فواتير في " + monthLabel(r.month) });
      const dayMax = Math.max(...r.days.map((d) => d.expenses + d.paid), 1), peak = r.days.reduce((a, b) => (b.expenses + b.paid > a.expenses + a.paid ? b : a));
      return h("div", { className: "mr" },
        h("section", { className: "mr-spent" },
          h("div", { className: "mr-spent-total" }, h("h2", null, "خرج من الشركة في ", nameOf(r.month)), h("strong", null, N(c.spent)), h(Change, { cur: c.spent, prev: r.before.spent, tail: " عن " + since(r) })),
          h(Split, { parts: [["w-e", "مصاريف", c.expenses], ["w-p", "فواتير نقدية", c.cash], ["w-s", "سداد موردين", c.settled]] },
            c.credit > 0 && h("p", null, h("i", { className: "is-credit" }), "وسُجّلت فواتير آجلة بقيمة ", h("b", null, N(c.credit)), " لا تدخل في المنصرف حتى تُسدَّد.")),
          h("button", { type: "button", className: "mr-print", onClick: onPrint }, h(D, { name: "printer", size: 16 }), "طباعة هذا التقرير")),
        h("div", { className: "mr-main" }, h(TypeList, { r, groups: [expenseGroup(r), invoiceGroup(r)], whole: c.expenses + c.invoices }), h("div", { className: "mr-side" }, h(Suppliers, { r }), h(Largest, { rows: r.largest }))),
        peak.expenses + peak.paid > 0 && h("section", { className: "mr-card" }, h("header", null, h("h3", null, "المنصرف يومًا بيوم"), h("small", null, "أعلى يوم ", peak.day, " ", nameOf(r.month), ": ", N(peak.expenses + peak.paid))),
          h("div", { className: "mr-legend" }, h("span", null, h("i", { className: "w-e" }), "مصاريف"), h("span", null, h("i", { className: "w-p" }), "فواتير نقدية وسداد موردين")),
          h("div", { className: "mr-days" }, r.days.map((d) => { const v = d.expenses + d.paid; return h("div", { key: d.day, tabIndex: v ? 0 : undefined, title: v ? d.day + " " + nameOf(r.month) + ": مصاريف " + N(d.expenses) + "، فواتير " + N(d.paid) : undefined, className: d === peak && v ? "is-peak" : "" },
            h("span", null, d.paid > 0 && h("i", { className: "w-p", style: { height: (d.paid / dayMax) * 100 + "%" } }), d.expenses > 0 && h("i", { className: "w-e", style: { height: (d.expenses / dayMax) * 100 + "%" } })), h("small", null, d.day)); }))));
    }

    /** «الملخص» في قسم المصاريف والواردات. */
    function FinanceSummary({ r, income, expenses, onMonth, onOpen }) {
      const c = r.current, max = Math.max(...r.incomeSources.map((s) => s.total), 1), shown = r.incomeSources.slice(0, 7), rest = r.incomeSources.slice(7);
      return h("div", { className: "mr" }, h(Hero, { r, scope: "expenses" }),
        h("section", { className: "mr-figures is-two" }, h(Figure, { r, label: "الواردات", field: "income", tone: "in", good: true, onClick: () => onOpen("income") }), h(Figure, { r, label: "المصاريف", field: "expenses", tone: "e", onClick: () => onOpen("expenses") })),
        h("div", { className: "mr-main" },
          r.expenseTypes.length ? h(TypeList, { r, groups: [expenseGroup(r)], whole: c.expenses }) : h("section", { className: "mr-card" }, h(Empty, { icon: "wallet", title: "لا مصاريف في " + monthLabel(r.month) })),
          h("div", { className: "mr-side" },
            h("section", { className: "mr-card" }, h("header", null, h("h3", null, "من أين جاءت الواردات؟"), shown.length > 0 && h("small", null, N(c.income))),
              shown.length ? h("ul", { className: "mr-sources" }, shown.map((s) => h("li", { key: s.key }, h("span", null, s.name, " ", h("small", null, s.count === 1 ? "دفعة واحدة" : s.count === 2 ? "دفعتان" : s.count + (s.count < 11 ? " دفعات" : " دفعة"))), h("b", null, N(s.total)), h("div", null, h("i", { className: "is-in", style: { width: (s.total / max) * 100 + "%" } })))),
                rest.length > 0 && h("li", null, h("span", null, "آخرون (", rest.length, ")"), h("b", null, N(FD.money.round3(rest.reduce((t, s) => t + s.total, 0)))))) : h(Empty, { icon: "trendUp", title: "لا واردات في هذا الشهر" })),
            h(Movers, { r, rows: r.expenseMovers }))),
        h(Chart, { endMonth: r.month, income, expenses, invoices: [], suppliers: [], onMonth, title: "الواردات والمصاريف — آخر 12 شهرًا", spentLabel: "المصاريف", openLabel: "افتح ملخصه" }));
    }

    /** «الملخص» في قسم الفواتير. debt: { left, open } لكل الفواتير الآجلة حتى اليوم. */
    function InvoicesSummary({ r, debt, onOpenDebt }) {
      const c = r.current, rows = r.invoiceTypes.flatMap((t) => t.rows), credit = rows.filter((i) => i.debtTransactionId).length, max = Math.max(...r.history.map((x) => x.invoices), 1);
      const largest = rows.map((x) => ({ ...x, kind: "invoices" })).sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 7);
      const bills = (n) => (n === 1 ? "فاتورة واحدة" : n === 2 ? "فاتورتان" : n + (n > 2 && n < 11 ? " فواتير" : " فاتورة"));
      const history = r.history.some((x) => x.invoices) && h("section", { className: "mr-card" }, h("header", null, h("h3", null, "الفواتير في آخر 6 أشهر")),
          h("div", { className: "mr-legend" }, h("span", null, h("i", { className: "is-p" }), "نقدية"), h("span", null, h("i", { className: "is-credit" }), "آجلة")),
          h("div", { className: "mr-days is-months" }, r.history.map((x) => h("div", { key: x.month, title: nameOf(x.month) + ": نقدية " + N(x.cash) + "، آجلة " + N(x.credit), className: x.month === r.month ? "is-peak" : "" }, h("b", null, x.invoices ? N(x.invoices) : ""),
            h("span", null, x.credit > 0 && h("i", { className: "is-credit", style: { height: (x.credit / max) * 100 + "%" } }), x.cash > 0 && h("i", { className: "w-p", style: { height: (x.cash / max) * 100 + "%" } })), h("small", null, nameOf(x.month))))));
      return h("div", { className: "mr" },
        h("section", { className: "mr-spent is-bills" },
          h("div", { className: "mr-spent-total" }, h("h2", null, "فواتير ", nameOf(r.month)), h("strong", null, N(c.invoices)), h(Change, { cur: c.invoices, prev: r.before.invoices, tail: " عن " + since(r) }), h("small", { className: "mr-block" }, rows.length ? bills(rows.length) : "لا فواتير", credit > 0 && ": " + (rows.length - credit) + " نقدية و" + credit + " آجلة")),
          h(Split, { parts: [["w-p", "نقدية", c.cash], ["is-credit", "آجلة", c.credit]] },
            h("p", { className: "is-text" }, "المدفوع فعلًا هذا الشهر ", h("b", null, N(c.paid)), c.settled > 0 && h(React.Fragment, null, "، منه ", h("b", null, N(c.settled)), " سداد موردين"), "."))),
        h("section", { className: "mr-debt" + (debt.left > 0 ? "" : " is-clear") }, h(D, { name: debt.left > 0 ? "alert" : "check", size: 20 }),
          debt.left > 0 ? h("p", null, "باقٍ علينا من الفواتير الآجلة حتى اليوم ", h("b", null, N(debt.left)), " في ", bills(debt.open), ".") : h("p", null, "كل الفواتير الآجلة مسددة."),
          debt.left > 0 && h("button", { type: "button", className: "mr-print", onClick: onOpenDebt }, "عرض غير المسددة")),
        rows.length || r.suppliers.length ? h("div", { className: "mr-main" }, h("div", { className: "mr-side is-main" }, r.invoiceTypes.length ? h(TypeList, { r, groups: [invoiceGroup(r)], whole: c.invoices, title: "ماذا اشترينا؟" }) : h("section", { className: "mr-card" }, h(Empty, { icon: "receipt", title: "لا فواتير في " + monthLabel(r.month) })), history), h("div", { className: "mr-side" }, h(Suppliers, { r }), h(Largest, { rows: largest })))
          : h(Empty, { icon: "receipt", title: "لا فواتير في " + monthLabel(r.month) }));
    }

    return { Summary, Spend, FinanceSummary, InvoicesSummary };
  };
})();
