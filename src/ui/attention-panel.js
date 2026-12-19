/* لوحة «يحتاج انتباهك» في لوحة التحكم. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.attentionPanel = ({ React, D, N }) => {
    const { useState } = React, h = React.createElement;
    const LIMIT = 4;

    return function AttentionPanel({ data, days, onDays, onOpen }) {
      const [open, setOpen] = useState({});
      const age = (n) => "منذ " + n + " يومًا";
      const blocks = [
        { key: "projects", icon: "factory", tone: "bad", title: "مشاريع مكتملة عليها باقٍ", total: data.totals.projects, kind: "project",
          rows: data.overdueProjects.map((x) => ({ id: x.id, label: x.name, sub: [x.location, age(x.age)].filter(Boolean).join(" · "), value: N(x.amount) })) },
        { key: "invoices", icon: "receipt", tone: "bad", title: "فواتير آجلة لم نسددها", total: data.totals.invoices, kind: "invoice",
          rows: data.overdueInvoices.map((x) => ({ id: x.id, label: x.name + (x.number ? " #" + x.number : ""), sub: age(x.age), value: N(x.amount) })) },
        { key: "stock", icon: "package", tone: "warn", title: "مواد عند الحد الأدنى أو تحته", kind: "inventory",
          rows: data.lowStock.map((x) => ({ id: x.id, label: x.name, sub: "الحد الأدنى " + N(x.min), value: N(x.quantity) + " " + x.unit })) },
        { key: "workers", icon: "user", tone: "info", title: "مستحقات للعمال", total: data.totals.workers, kind: "worker",
          rows: data.owedWorkers.map((x) => ({ id: x.id, label: x.name, sub: "له على الشركة", value: N(x.amount) })) },
      ].filter((b) => b.rows.length);
      return h("section", { className: "attention ui-card dash-anim rounded-2xl border p-4" },
        h("div", { className: "attention-head" },
          h("h3", null, "يحتاج انتباهك", data.count > 0 && h("span", { className: "attention-count" }, data.count)),
          h("label", { className: "attention-days" }, "يُعدّ متأخرًا بعد",
            h("select", { value: days, onChange: (e) => onDays(Number(e.target.value)) },
              [...new Set([7, 14, 30, 45, 60, 90, days])].sort((a, b) => a - b).map((n) => h("option", { key: n, value: n }, n + " يومًا"))))),
        blocks.length === 0
          ? h("p", { className: "attention-ok" }, h(D, { name: "check", size: 16 }), " لا شيء متأخر ولا مادة ناقصة.")
          : h("div", { className: "attention-grid" },
              blocks.map((b) =>
                h("div", { key: b.key, className: "attention-block tone-" + b.tone },
                  h("div", { className: "attention-title" }, h(D, { name: b.icon, size: 15 }), h("span", null, b.title, " (", b.rows.length, ")"), b.total != null && h("b", null, N(b.total))),
                  (open[b.key] ? b.rows : b.rows.slice(0, LIMIT)).map((r) =>
                    h("button", { key: r.id, type: "button", className: "attention-row", onClick: () => onOpen({ kind: b.kind, id: r.id }) },
                      h("span", { className: "attention-name" }, r.label, h("small", null, r.sub)),
                      h("span", { className: "attention-value" }, r.value))),
                  b.rows.length > LIMIT && h("button", { type: "button", className: "attention-more", onClick: () => setOpen((o) => ({ ...o, [b.key]: !o[b.key] })) }, open[b.key] ? "إظهار أقل" : "إظهار الكل (" + b.rows.length + ")")))));
    };
  };
})();
