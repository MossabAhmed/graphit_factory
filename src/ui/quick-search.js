/* البحث السريع: زر في أعلى الصفحة على الهاتف وCtrl+K على الحاسوب. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.quickSearch = ({ React, D, E, Modal, FD }) => {
    const { useState, useMemo, useEffect, useRef } = React, h = React.createElement;
    const ICON = { project: "factory", customer: "users", supplier: "briefcase", worker: "user", invoice: "receipt", inventory: "package", page: "go" };

    return function QuickSearch({ data, pages, onOpen, onClose }) {
      const [q, setQ] = useState(""), [active, setActive] = useState(0), list = useRef(null);
      const index = useMemo(() => FD.search.build(data), [data]);
      const results = useMemo(() => {
        const nq = FD.search.norm(q);
        const pg = pages.filter((p) => !nq || FD.search.norm(p.label).includes(nq)).map((p) => ({ kind: "page", id: p.key, label: p.label, hint: "صفحة", icon: p.icon }));
        return nq ? FD.search.query(index, q, 20).concat(pg) : pg;
      }, [q, index, pages]);
      useEffect(() => setActive(0), [q]);
      useEffect(() => {
        const el = list.current && list.current.children[active];
        if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
      }, [active]);
      const choose = (r) => { onClose(); onOpen(r); };
      const onKey = (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
        else if (e.key === "Enter" && !(e.nativeEvent && e.nativeEvent.isComposing) && results[active]) { e.preventDefault(); choose(results[active]); }
      };
      return h(Modal, { title: "بحث سريع", onClose },
        h("div", { onKeyDown: onKey },
          h(E, { autoFocus: true, value: q, onChange: (e) => setQ(e.target.value), placeholder: "اسم زبون أو مورد أو عامل أو رقم فاتورة…", "aria-label": "بحث", autoComplete: "off" }),
          h("ul", { className: "qs-list", ref: list },
            results.length === 0
              ? h("li", { className: "qs-empty" }, "لا توجد نتائج مطابقة")
              : results.map((r, i) =>
                  h("li", { key: r.kind + r.id },
                    h("button", { type: "button", className: "qs-item" + (i === active ? " is-active" : ""), onMouseMove: () => i !== active && setActive(i), onClick: () => choose(r) },
                      h("span", { className: "qs-icon" }, h(D, { name: r.icon || ICON[r.kind], size: 16 })),
                      h("span", { className: "qs-text" }, h("b", null, r.label), h("small", null, r.hint)))))),
        ));
    };
  };
})();
