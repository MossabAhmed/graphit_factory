/* الشريط الجانبي للشاشات الواسعة: الشعار والتبويبات والأدوات. التبويبات نفسها في src/ui/side-nav.js.
   tools: قائمة الأدوات [{ icon, label, hint, disabled, run }]، وهي نفسها في الشريط وقائمة النقاط الثلاث وقائمة الهاتف. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.sidebar = ({ React, BrandLogo, Icon, SideNav, useStored }) => {
    const { useState, useEffect } = React,
      h = React.createElement;

    /** زر النقاط الثلاث وقائمته: يظهر حين لا تتسع الشاشة لأزرار الأدوات كاملة. */
    function ToolsMenu({ tools }) {
      const [position, setPosition] = useState(null),
        close = () => setPosition(null);
      useEffect(() => {
        if (!position) return undefined;
        const onDown = (ev) => {
          if (!(ev.target.closest && (ev.target.closest(".side-menu") || ev.target.closest(".side-more")))) close();
        };
        const onKey = (ev) => {
          if (ev.key === "Escape") close();
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        window.addEventListener("resize", close);
        return () => {
          document.removeEventListener("mousedown", onDown);
          document.removeEventListener("keydown", onKey);
          window.removeEventListener("resize", close);
        };
      }, [position]);
      const toggle = (ev) => {
        if (position) return close();
        const button = ev.currentTarget.getBoundingClientRect(),
          side = ev.currentTarget.closest(".app-sidebar").getBoundingClientRect();
        setPosition({
          right: document.documentElement.getBoundingClientRect().width - side.right + 10,
          bottom: window.innerHeight - button.top + 8,
          width: 244,
        });
      };
      return h(
        "div",
        { className: "side-menu-wrap" },
        h(
          "button",
          {
            type: "button",
            className: "side-more",
            "aria-haspopup": "menu",
            "aria-expanded": position != null,
            title: "المزيد",
            "aria-label": "المزيد",
            onClick: toggle,
          },
          h(Icon, { name: "more", size: 18 }),
        ),
        position &&
          h(
            "div",
            { className: "side-menu", role: "menu", style: position },
            tools.map((tool, i) =>
              h(
                "button",
                {
                  key: i,
                  type: "button",
                  role: "menuitem",
                  disabled: tool.disabled,
                  title: tool.hint,
                  className: "side-menu-item",
                  onClick: () => {
                    close();
                    tool.run();
                  },
                },
                h(Icon, { name: tool.icon, size: 15 }),
                tool.label,
              ),
            ),
          ),
      );
    }

    function Sidebar({ brand, pages, section, badges, tools, email, usingLocal, onPick, onSearch, onSignOut, status, children }) {
      /* طي الشريط إلى أيقونات، ويُحفظ الاختيار في هذا المتصفح */
      const [collapsed, setCollapsed] = useStored(
        "factory_side_collapsed",
        (saved) => saved === "1",
        (value) => (value ? "1" : "0"),
      );
      const toggleLabel = collapsed ? "توسيع الشريط" : "طي الشريط";
      return h(
        "aside",
        {
          className: "app-sidebar w-[220px] shrink-0 hidden sm:flex sticky top-0 h-screen flex-col" + (collapsed ? " is-collapsed" : ""),
          style: { background: "var(--sidebar-bg)" },
        },
        h(
          "div",
          { className: "side-brand" },
          h(BrandLogo, { logo: brand.logo, size: 38 }),
          h("div", { className: "side-brand-text" }, h("b", null, brand.name), h("small", null, brand.desc || "إدارة المحاسبة")),
        ),
        /* حالة الحفظ العامة تحت الشعار */
        h("div", { className: "side-status" }, status),
        h(SideNav, {
          active: section,
          collapsed,
          onPick,
          onSearch,
          items: pages.map((page) => (badges[page.key] ? { ...page, badge: badges[page.key] } : page)),
        }),
        h(
          "div",
          { className: "side-bottom" },
          h(
            "div",
            { className: "side-actions-full" },
            tools.map((tool, i) =>
              h(
                "button",
                { key: i, disabled: tool.disabled, onClick: tool.run, title: tool.hint, className: "side-action" },
                h(Icon, { name: tool.icon, size: 14 }),
                " ",
                tool.label,
              ),
            ),
          ),
          children,
          usingLocal &&
            h(
              "div",
              { className: "side-local text-[10px] leading-relaxed text-stone-400" },
              "يعمل التطبيق حاليًا بتخزين محلي على هذا المتصفح فقط.",
            ),
          h(
            "div",
            { className: "side-foot" },
            email &&
              h(
                "button",
                { type: "button", onClick: onSignOut, title: email, className: "side-logout", "aria-label": "تسجيل الخروج" },
                h(Icon, { name: "logout", size: 16 }),
                h("span", null, "تسجيل الخروج"),
              ),
            h(ToolsMenu, { tools }),
            h(
              "button",
              {
                type: "button",
                className: "side-toggle",
                onClick: () => setCollapsed((current) => !current),
                "aria-expanded": !collapsed,
                title: toggleLabel,
                "aria-label": toggleLabel,
              },
              h(Icon, { name: "sidebar", size: 17 }),
            ),
          ),
        ),
      );
    }

    return { Sidebar };
  };
})();
