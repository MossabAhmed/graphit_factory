/* هيكل الهاتف: بطاقة الترويسة، والشريط السفلي، وقائمة «المزيد». */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.mobile = ({ React, BrandLogo, Icon }) => {
    const { useState, useEffect } = React;
    const h = React.createElement;

    /* أربعة أقسام في الشريط، والباقي في «المزيد». الأسماء القصيرة للشريط فقط؛ عنوان القسم الكامل يبقى في رأس الصفحة. */
    const PRIMARY = ["dashboard", "projects", "invoices", "finance"];
    const SHORT = { dashboard: "الرئيسية", finance: "المالية", accounts: "الحسابات", reports: "التقارير", personal: "سجلي", changes: "السجل" };
    const shortLabel = (page) => SHORT[page.key] || page.label;

    /**
     * هل نزل المستخدم في الصفحة؟ حدّان لا حد واحد: تصغر بعد 32px ولا تعود إلا قرب الأعلى،
     * فلا تتردد الترويسة بين الحالتين عند التوقف حول الحد.
     */
    function useScrolled(down = 32, up = 12) {
      const [scrolled, setScrolled] = useState(false);
      useEffect(() => {
        let frame = 0;
        const read = () => {
          frame = 0;
          const y = window.scrollY;
          setScrolled((current) => (current ? y > up : y > down));
        };
        const onScroll = () => {
          if (!frame) frame = requestAnimationFrame(read);
        };
        read();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
          window.removeEventListener("scroll", onScroll);
          if (frame) cancelAnimationFrame(frame);
        };
      }, []);
      return scrolled;
    }

    /* الإطار الخارجي يحجز ارتفاعًا ثابتًا في الصفحة، والشريط داخله وحده يصغر: لا يتغير طول الصفحة فلا يقفز التمرير. */
    function MobileHeader({ brand, email, theme, onTheme, onSearch, status }) {
      const compact = useScrolled();
      return h(
        "div",
        { className: "mobile-header-card sm:hidden" + (brand.desc ? " has-desc" : "") + (compact ? " is-compact" : "") },
        h(
          "div",
          { className: "mh-bar" },
          h(BrandLogo, { logo: brand.logo }),
          h(
            "div",
            { className: "min-w-0 flex-1" },
            h("div", { className: "mh-name" }, brand.name),
            h(
              "div",
              { className: "mh-meta" },
              brand.desc && h("div", { className: "mh-desc" }, brand.desc),
              h("div", { className: "mh-mail" }, email || "حساب الشركة"),
            ),
          ),
          /* حالة الحفظ: «جارٍ الحفظ…» ثم «✓ حُفظ» ثم تختفي */
          status,
          h(
            "button",
            { type: "button", onClick: onSearch, className: "mh-btn header-search", "aria-label": "بحث سريع" },
            h(Icon, { name: "search", size: 17 }),
          ),
          h(
            "button",
            {
              type: "button",
              onClick: onTheme,
              className: "mh-btn header-theme",
              "aria-label": theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الليلي",
            },
            h(Icon, { name: theme === "dark" ? "sun" : "moon", size: 17 }),
          ),
        ),
      );
    }

    function MobileNav({ pages, section, moreOpen, onPick, onMore }) {
      const main = pages.filter((page) => PRIMARY.includes(page.key)),
        inMore = !PRIMARY.includes(section);
      const item = (key, icon, label, active, onClick, extra) =>
        h(
          "button",
          { key, type: "button", onClick, className: "mnav-btn" + (active ? " is-active" : ""), "aria-current": active ? "page" : undefined, ...extra },
          h("span", { className: "mnav-pill" }, h(Icon, { name: icon, size: 21 })),
          h("span", { className: "mnav-label" }, label),
        );
      return h(
        "nav",
        { className: "mobile-bottom-nav sm:hidden", "aria-label": "الأقسام" },
        main.map((page) => item(page.key, page.icon, shortLabel(page), section === page.key && !moreOpen, () => onPick(page.key))),
        item("more", "more", "المزيد", moreOpen || inMore, onMore, { "aria-expanded": moreOpen ? "true" : "false", "aria-label": "المزيد" }),
      );
    }

    /* «المزيد»: بقية الأقسام كشبكة، ثم الأدوات، ثم الخروج بتأكيد على الزر نفسه حتى لا يحدث بلمسة خاطئة. */
    function MobileTools({ tools, onClose, pages = [], section, onPick, onSignOut, email }) {
      const [confirmOut, setConfirmOut] = useState(false),
        rest = pages.filter((page) => !PRIMARY.includes(page.key));
      useEffect(() => {
        if (!confirmOut) return undefined;
        const t = setTimeout(() => setConfirmOut(false), 4000);
        return () => clearTimeout(t);
      }, [confirmOut]);
      return h(
        React.Fragment,
        null,
        h("div", { className: "mobile-more-backdrop sm:hidden", onClick: onClose, "aria-hidden": "true" }),
        h(
          "div",
          { className: "mobile-more-menu sm:hidden", role: "dialog", "aria-label": "المزيد" },
          h("span", { className: "mm-grip", "aria-hidden": "true" }),
          rest.length > 0 &&
            h(
              "div",
              { className: "mm-sections" },
              rest.map((page) =>
                h(
                  "button",
                  {
                    key: page.key,
                    type: "button",
                    className: "mm-section" + (section === page.key ? " is-active" : ""),
                    onClick: () => onPick(page.key),
                  },
                  h("span", { className: "mm-icon" }, h(Icon, { name: page.icon, size: 20 })),
                  h("span", null, page.label),
                ),
              ),
            ),
          h("div", { className: "mm-title" }, "الأدوات"),
          h(
            "div",
            { className: "mm-tools" },
            tools.filter((tool) => !tool.desktopOnly).map((tool, i) =>
              h(
                "button",
                {
                  key: i,
                  type: "button",
                  disabled: tool.disabled,
                  onClick: () => {
                    if (!tool.keepOpen) onClose();
                    tool.run();
                  },
                  className: "mm-tool",
                },
                h(Icon, { name: tool.icon, size: 16 }),
                h("span", null, tool.label),
              ),
            ),
          ),
          email &&
            onSignOut &&
            h(
              "button",
              {
                type: "button",
                className: "mm-signout" + (confirmOut ? " is-confirm" : ""),
                onClick: () => (confirmOut ? (onClose(), onSignOut()) : setConfirmOut(true)),
              },
              h(Icon, { name: "logout", size: 16 }),
              h("span", null, confirmOut ? "اضغط مرة أخرى لتسجيل الخروج" : "تسجيل الخروج"),
              h("small", null, email),
            ),
        ),
      );
    }

    return { MobileHeader, MobileNav, MobileTools };
  };
})();
