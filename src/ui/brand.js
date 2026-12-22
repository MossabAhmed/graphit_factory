/* هوية الشركة في الواجهة: الاسم والشعار في الصفحات والمطبوعات. القيم نفسها في src/domain/company.js. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.brand = ({ React, FD }) => {
    const h = React.createElement;

    /* ===== هوية الشركة (الاسم والوصف والشعار) =====
     * المصدر: سجل company-profile في مجموعة meta. نسخة منه في هذا المتصفح تُستعمل قبل اكتمال التحميل وفي شاشة الدخول. */
    const BRAND_KEY = "factory_company_profile";

    const brandStore = { current: FD.company.profileOf(null) };

    const applyBrand = (next) => {
      brandStore.current = next;
      try {
        document.title = next.name;
        let link = document.querySelector("link[rel=icon]");
        if (!link) {
          link = document.createElement("link");
          link.rel = "icon";
          document.head.appendChild(link);
        }
        link.href = next.logo || FD.company.DEFAULT_LOGO;
      } catch {}
    };

    const rememberBrand = (profile) => {
      try {
        localStorage.setItem(BRAND_KEY, JSON.stringify(profile));
      } catch {}
    };

    /* key يتغير مع الشعار حتى لا يبقى مخفيًا بعد فشل تحميل شعار سابق. */
    function BrandLogo({ logo, size = 36, className = "" }) {
      return h("img", {
        key: logo || "default",
        src: logo || FD.company.DEFAULT_LOGO,
        alt: "شعار الشركة",
        className: "rounded-xl shrink-0 " + className,
        style: { width: size, height: size, ...(logo ? { objectFit: "contain", background: "#fff" } : { objectFit: "cover" }) },
        onError: (ev) => {
          ev.currentTarget.style.display = "none";
        },
      });
    }

    const logoUrl = () => brandStore.current.logo || new URL(FD.company.DEFAULT_LOGO, window.location.href).href;

    try {
      brandStore.current = FD.company.profileOf(JSON.parse(localStorage.getItem(BRAND_KEY) || "null"));
    } catch {}
    applyBrand(brandStore.current);

    return { BRAND_KEY, brandStore, applyBrand, rememberBrand, BrandLogo, logoUrl };
  };
})();
