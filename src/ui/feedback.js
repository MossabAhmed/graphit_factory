/* ما يراه المستخدم عن الحفظ: الإشعارات، ومؤشر الحفظ في رأس النافذة، وشريط إعادة المحاولة.
   الإشعارات على الهاتف تظهر أسفل الشاشة ولا تحجب اللمس، فلا تعيق زر الإغلاق. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.feedback = ({ React, D, store }) => {
    const { useState, useEffect, useRef } = React, h = React.createElement;
    const isPhone = () => !!(window.matchMedia && window.matchMedia("(max-width: 639px)").matches);
    let seq = 0;

    function useSaveState() {
      const [, tick] = useState(0);
      useEffect(() => store.subscribe(() => tick((n) => n + 1)), []);
      return store.get();
    }

    function Toasts() {
      const [items, setItems] = useState([]);
      const host = useRef(null);
      const drop = (id) => setItems((cur) => cur.filter((x) => x.id !== id));
      useEffect(() => {
        const on = (ev) => {
          const d = ev.detail || {}, id = ++seq, type = d.type || "error";
          const item = { id, type, message: d.message || "حدث أمر غير متوقع", action: d.action || null };
          /* رسالة النجاح الجديدة تحل محل السابقة، والرسالة نفسها لا تتكرر */
          setItems((cur) => cur.filter((x) => x.message !== item.message && !(x.type === "success" && type === "success")).concat([item]).slice(-3));
          window.setTimeout(() => drop(id), d.ms || (item.action ? 8000 : type === "success" ? (isPhone() ? 1600 : 2800) : 5500));
        };
        window.addEventListener("factory:toast", on);
        return () => window.removeEventListener("factory:toast", on);
      }, []);
      /* لوحة مفاتيح الهاتف تغطي أسفل الشاشة: ارفع الإشعار فوقها */
      useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return undefined;
        const place = () => host.current && host.current.style.setProperty("--kb", Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + "px");
        vv.addEventListener("resize", place);
        vv.addEventListener("scroll", place);
        return () => { vv.removeEventListener("resize", place); vv.removeEventListener("scroll", place); };
      }, []);
      return h("div", { className: "toast-host", dir: "rtl", ref: host, "aria-live": "polite" },
        items.map((t) =>
          h("div", { key: t.id, role: t.type === "error" ? "alert" : "status", className: "toast toast-" + t.type + (t.action ? " has-action" : ""), onClick: () => !t.action && drop(t.id) },
            h(D, { name: t.type === "success" ? "check" : "alert", size: 16 }),
            h("span", { className: "toast-text" }, t.message),
            t.action && h("button", { type: "button", className: "toast-action", onClick: () => { drop(t.id); t.action.run(); } }, t.action.label))));
    }

    /** «جارٍ الحفظ / حُفظ / لم يُحفظ» بجانب عنوان النافذة. */
    function SaveChip() {
      const s = useSaveState(), openedAt = useRef(Date.now()), [, tick] = useState(0);
      const recent = s.savedAt > openedAt.current && Date.now() - s.savedAt < 2500;
      useEffect(() => {
        if (!recent) return undefined;
        const t = window.setTimeout(() => tick((n) => n + 1), 2600);
        return () => window.clearTimeout(t);
      }, [s.savedAt]);
      const [cls, text] = s.failed.length ? ["is-bad", "لم يُحفظ"] : s.pending || s.dirty ? ["is-busy", "جارٍ الحفظ…"] : recent ? ["is-ok", "✓ حُفظ"] : ["", ""];
      return h("span", { className: "save-chip " + cls, role: "status", "aria-live": "polite" }, text);
    }

    function SaveBar({ onRetry, onDiscard }) {
      const s = useSaveState(), [busy, setBusy] = useState(false), n = s.failed.length;
      if (!n && !busy) return null;
      return h("div", { className: "save-bar", role: "alert", dir: "rtl" },
        h(D, { name: "alert", size: 18 }),
        h("div", { className: "save-bar-text" },
          h("b", null, busy ? "جارٍ إعادة المحاولة…" : n === 1 ? "تعديل لم يُحفظ" : n + " تعديلات لم تُحفظ"),
          !busy && h("span", null, "لا تغلق الصفحة قبل إعادة المحاولة.", s.failed[n - 1] && s.failed[n - 1].error ? " السبب: " + s.failed[n - 1].error : "")),
        h("div", { className: "save-bar-actions" },
          h("button", { type: "button", className: "save-bar-retry", disabled: busy, onClick: async () => { setBusy(true); try { await onRetry(); } finally { setBusy(false); } } }, "إعادة المحاولة"),
          h("button", { type: "button", className: "save-bar-drop", disabled: busy, onClick: () => { if (window.confirm("سيُهمل ما لم يُحفظ ويعود آخر ما حُفظ فعلًا. متأكد؟")) onDiscard(); } }, "تجاهل")));
    }

    return { Toasts, SaveChip, SaveBar, useSaveState };
  };
})();
