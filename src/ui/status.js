/* حالة الموقع أمام المستخدم: هيكل التحميل، وشارة انقطاع الإنترنت، وحالة الحفظ العامة، وشريط تقدم الاستيراد. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.status = ({ React, Icon }) => {
    const { useState, useEffect } = React;
    const h = React.createElement;

    /* هيكل رمادي بشكل الصفحة الحقيقية مكان «جارٍ التحميل»: لا تقفز الصفحة عند وصول البيانات */
    function AppSkeleton({ label = "جارٍ تحميل البيانات" }) {
      const block = (cls, key) => h("span", { key, className: "sk " + cls });
      return h(
        "div",
        { className: "app-skeleton", dir: "rtl", "aria-busy": "true", role: "status" },
        h("span", { className: "sr-only" }, label),
        h(
          "div",
          { className: "sk-side" },
          h("div", { className: "sk-brand" }, block("sk-logo"), block("sk-line sk-w60")),
          Array.from({ length: 8 }, (_, i) => block("sk-nav", i)),
        ),
        h(
          "div",
          { className: "sk-main" },
          h("div", { className: "sk-mhead" }, block("sk-logo"), block("sk-line sk-w50"), block("sk-btn")),
          h("div", { className: "sk-title" }, block("sk-line sk-h1 sk-w30"), block("sk-line sk-w45")),
          block("sk-tabs"),
          h("div", { className: "sk-stats" }, Array.from({ length: 4 }, (_, i) => h("div", { key: i, className: "sk-card" }, block("sk-line sk-w50"), block("sk-line sk-num sk-w30")))),
          h("div", { className: "sk-list" }, Array.from({ length: 3 }, (_, i) => h("div", { key: i, className: "sk-card sk-row" }, block("sk-line sk-w40"), block("sk-line sk-w70")))),
          h("div", { className: "sk-caption" }, label, "…"),
        ),
      );
    }

    /* شارة ظاهرة طوال انقطاع الإنترنت، ورسالة قصيرة عند عودته */
    function ConnectionBadge() {
      const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine !== false),
        [back, setBack] = useState(false);
      useEffect(() => {
        let timer = 0;
        const up = () => {
          setOnline(true);
          setBack(true);
          clearTimeout(timer);
          timer = setTimeout(() => setBack(false), 2800);
        };
        const down = () => {
          clearTimeout(timer);
          setBack(false);
          setOnline(false);
        };
        window.addEventListener("online", up);
        window.addEventListener("offline", down);
        return () => {
          clearTimeout(timer);
          window.removeEventListener("online", up);
          window.removeEventListener("offline", down);
        };
      }, []);
      if (online && !back) return null;
      return h(
        "div",
        { className: "net-badge" + (online ? " is-back" : ""), role: "status", "aria-live": "polite", dir: "rtl" },
        h(Icon, { name: online ? "check" : "alert", size: 15 }),
        h("span", null, online ? "عاد الاتصال، تُزامَن البيانات" : "لا يوجد اتصال بالإنترنت — ما تحفظه سيُعاد إرساله عند عودته"),
      );
    }

    /* شريط تقدم أعلى الشاشة: يُرسَل إليه بالحدث factory:progress { done, total, label }، وtotal = 0 يخفيه */
    const progress = (done, total, label) => window.dispatchEvent(new CustomEvent("factory:progress", { detail: { done, total, label } }));

    function ProgressStrip() {
      const [state, setState] = useState(null);
      useEffect(() => {
        let timer = 0;
        const on = (ev) => {
          const d = ev.detail || {};
          clearTimeout(timer);
          if (!d.total) {
            setState((cur) => (cur ? { ...cur, done: cur.total } : cur));
            timer = setTimeout(() => setState(null), 500);
          } else setState(d);
        };
        window.addEventListener("factory:progress", on);
        return () => {
          clearTimeout(timer);
          window.removeEventListener("factory:progress", on);
        };
      }, []);
      if (!state) return null;
      const pct = Math.max(4, Math.min(100, Math.round((state.done / state.total) * 100)));
      return h(
        "div",
        { className: "progress-strip", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, dir: "rtl" },
        h("div", { className: "progress-bar" }, h("span", { style: { width: pct + "%" } })),
        state.label && h("div", { className: "progress-label" }, state.label, " — ", pct, "%"),
      );
    }

    return { AppSkeleton, ConnectionBadge, ProgressStrip, progress };
  };
})();
