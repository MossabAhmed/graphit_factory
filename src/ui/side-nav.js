/* تبويبات الشريط الجانبي: خلفية تنزلق إلى التبويب النشط، شارات عددية، أسهم لوحة المفاتيح، وتلميحات عند الطي. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.sideNav = ({ React, D }) => {
    const { useState, useEffect } = React, h = React.createElement;

    /* items: [{ key, label, icon, badge?: { n, tone: "warn" | "info", title } }] */
    return function SideNav({ items, active, onPick, onSearch, collapsed }) {
      const [tip, setTip] = useState(null);
      useEffect(() => setTip(null), [collapsed, active]);
      const index = items.findIndex((x) => x.key === active);
      /* الشريط المطوي يخفي الأسماء؛ التلميح fixed حتى لا يقصّه تمرير القائمة */
      const tipFor = (text) => !collapsed ? {} : {
        onMouseEnter: (ev) => show(ev, text), onFocus: (ev) => show(ev, text), onMouseLeave: () => setTip(null), onBlur: () => setTip(null),
      };
      const show = (ev, text) => {
        const r = ev.currentTarget.getBoundingClientRect();
        setTip({ text, top: r.top + r.height / 2, left: r.left - 10 });
      };
      const onKeyDown = (ev) => {
        const all = Array.from(ev.currentTarget.querySelectorAll(".side-link")), at = all.indexOf(document.activeElement);
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[ev.key];
        if (at < 0 || to === undefined) return;
        ev.preventDefault();
        all[(to + all.length) % all.length].focus();
      };
      const pick = (key) => (key === active ? window.scrollTo({ top: 0, behavior: "smooth" }) : onPick(key));
      return h(React.Fragment, null,
        h("button", { type: "button", className: "side-search", onClick: onSearch, title: collapsed ? undefined : "Ctrl+K", "aria-label": "بحث سريع", ...tipFor("بحث سريع (Ctrl K)") },
          h(D, { name: "search", size: 15 }), h("span", null, "بحث سريع"), h("kbd", null, "Ctrl K")),
        h("nav", { className: "side-nav", "aria-label": "أقسام الموقع", onKeyDown, onScroll: () => tip && setTip(null) },
          h("div", { className: "side-nav-in", style: { "--i": Math.max(0, index) } },
            index >= 0 && h("span", { className: "side-pill", "aria-hidden": true }),
            items.map(({ key, label, icon, badge }) =>
              h("button", { key, type: "button", className: "side-link" + (key === active ? " is-active" : ""), "aria-current": key === active ? "page" : undefined, "aria-label": collapsed ? label : undefined, onClick: () => pick(key), ...tipFor(label) },
                h("span", { className: "side-icon" }, h(D, { name: icon, size: 18 })),
                h("span", { className: "side-label" }, label),
                badge && badge.n > 0 && h("span", { className: "side-badge is-" + badge.tone, title: badge.title }, badge.n > 99 ? "99+" : badge.n))))),
        tip && h("div", { className: "side-tip", role: "tooltip", style: { top: tip.top, left: tip.left } }, tip.text));
    };
  };
})();
