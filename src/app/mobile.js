/* هيكل الهاتف: بطاقة الترويسة، والشريط السفلي، وقائمة الأدوات. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.mobile = ({ React, BrandLogo, Icon }) => {
    const h = React.createElement;
    const NAV_BUTTON = "flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 min-w-[64px] min-h-[58px] shrink-0";
    const navColor = (active) => (active ? "var(--accent)" : "#aaa69e");

    function MobileHeader({ brand, email, organizationCode, theme, onTheme, onSearch, onSignOut }) {
      return h(
        "div",
        {
          className: "mobile-header-card sm:hidden mb-4 rounded-xl border px-3 py-3 flex items-center gap-3",
          style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
        },
        h(BrandLogo, { logo: brand.logo }),
        h(
          "div",
          { className: "min-w-0 flex-1" },
          h(
            "div",
            { className: "text-sm font-bold truncate", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
            brand.name,
          ),
          brand.desc && h("div", { className: "text-xs truncate", style: { color: "var(--text-body)" } }, brand.desc),
          h(
            "div",
            { className: "text-[10px] truncate", style: { color: "var(--text-muted)" } },
            email || "حساب الشركة",
            organizationCode ? " · رمز الشركة: " + organizationCode : "",
          ),
        ),
        h(
          "button",
          { type: "button", onClick: onSearch, className: "header-search shrink-0 p-2 rounded-lg border", "aria-label": "بحث سريع" },
          h(Icon, { name: "search", size: 15 }),
        ),
        h(
          "button",
          {
            onClick: onTheme,
            className: "header-theme shrink-0 p-2 rounded-lg border",
            "aria-label": theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الليلي",
            style: { color: "var(--text-body)", borderColor: "var(--card-border)" },
          },
          h(Icon, { name: theme === "dark" ? "sun" : "moon", size: 15 }),
        ),
        email &&
          h(
            "button",
            {
              onClick: onSignOut,
              className: "shrink-0 text-xs px-2.5 py-1.5 rounded-lg border",
              style: { color: "var(--text-body)", borderColor: "var(--card-border)" },
            },
            "تسجيل الخروج",
          ),
      );
    }

    function MobileNav({ pages, section, moreOpen, onPick, onMore }) {
      return h(
        "div",
        {
          className: "mobile-bottom-nav sm:hidden fixed bottom-0 inset-x-0 z-40 flex justify-start gap-1 px-2 py-1 overflow-x-auto",
          style: { background: "var(--sidebar-bg)" },
        },
        pages.map((page) =>
          h(
            "button",
            { key: page.key, onClick: () => onPick(page.key), className: NAV_BUTTON },
            h(Icon, { name: page.icon, size: 20, color: navColor(section === page.key) }),
            h("span", { className: "text-[9px] whitespace-nowrap", style: { color: navColor(section === page.key) } }, page.label),
          ),
        ),
        h(
          "button",
          { onClick: onMore, className: NAV_BUTTON, "aria-label": "المزيد" },
          h(Icon, { name: "more", size: 20, color: navColor(moreOpen) }),
          h("span", { className: "text-[9px]", style: { color: navColor(moreOpen) } }, "المزيد"),
        ),
      );
    }

    function MobileTools({ tools, onClose }) {
      return h(
        "div",
        {
          className:
            "mobile-more-menu sm:hidden fixed bottom-[68px] left-3 z-50 w-[min(300px,calc(100vw-24px))] rounded-2xl border p-3 shadow-xl flex flex-col gap-2",
          style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
        },
        h("div", { className: "text-xs font-semibold px-1", style: { color: "var(--text-body)" } }, "الأدوات"),
        tools.map((tool, i) =>
          h(
            "button",
            {
              key: i,
              disabled: tool.disabled,
              onClick: () => {
                if (!tool.keepOpen) onClose();
                tool.run();
              },
              className: "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border" + (tool.keepOpen ? "" : " disabled:opacity-50"),
              style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
            },
            h(Icon, { name: tool.icon, size: 15 }),
            " ",
            tool.label,
          ),
        ),
        h(
          "div",
          { className: "text-[10px] leading-relaxed px-1", style: { color: "var(--text-muted)" } },
          "النسخة تحفظ بيانات التطبيق ولا تشمل حسابات المستخدمين أو إعدادات Supabase.",
        ),
      );
    }

    return { MobileHeader, MobileNav, MobileTools };
  };
})();
