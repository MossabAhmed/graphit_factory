/* النافذة: فتحها وإغلاقها، وقفل تمرير الصفحة خلفها، وEnter للحفظ. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.modal = ({ React, SAVE, Icon, feedback }) => {
    const { useState, useRef } = React,
      useLayoutEffect = React.useLayoutEffect || React.useEffect;
    const h = React.createElement;

    /* action: قيمة enter على زر النموذج (data-enter)، أو جزء من نص الزر. كل نموذج يضغط زره هو فقط. */
    function submitOnEnter(ev, action) {
      /* عالجه نموذج داخلي */
      if (ev.defaultPrevented) return;
      if (ev.key !== "Enter" || ev.shiftKey || (ev.nativeEvent && ev.nativeEvent.isComposing)) return;
      const tag = ev.target.tagName;
      if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A" || (ev.target.closest && ev.target.closest("[data-no-enter]"))) return;
      const buttons = Array.from(ev.currentTarget.querySelectorAll("button"));
      const save =
        buttons.find((item) => item.getAttribute && item.getAttribute("data-enter") === action) ||
        buttons.find((item) => item.textContent.trim().startsWith("حفظ")) ||
        buttons.find((item) => item.textContent.includes(action));
      if (!save) return;
      ev.preventDefault();
      if (!save.disabled && !ev.repeat) save.click();
    }

    const modalStack = [];

    let scrollLocks = 0;

    let previousBody = null;

    /* إخفاء شريط التمرير يوسّع الصفحة فتقفز؛ لذلك يُعوَّض عرضه بحشوة في الجهة نفسها ما دامت النافذة مفتوحة. */
    const lockScroll = () => {
      if (scrollLocks++ === 0) {
        const style = document.body.style,
          root = document.documentElement,
          /* clientWidth لا يحسب المكان المحجوز في الصفحات القصيرة */
          bar =
            root && typeof window !== "undefined"
              ? Math.max(
                  0,
                  window.innerWidth - Math.round(root.getBoundingClientRect ? root.getBoundingClientRect().width : root.clientWidth),
                )
              : 0,
          side = root && root.clientLeft > 0 ? "paddingLeft" : "paddingRight";
        previousBody = { overflow: style.overflow, side, pad: style[side] };
        style.overflow = "hidden";
        /* المكان المحجوز في styles.css يحل محله التعويض التالي، فتغطي خلفية النافذة الشاشة كلها */
        if (root && root.style) root.style.scrollbarGutter = "auto";
        if (bar) style[side] = bar + "px";
      }
    };

    const unlockScroll = () => {
      if (--scrollLocks <= 0) {
        scrollLocks = 0;
        if (!previousBody) return;
        document.body.style.overflow = previousBody.overflow;
        document.body.style[previousBody.side] = previousBody.pad;
        if (document.documentElement && document.documentElement.style) document.documentElement.style.scrollbarGutter = "";
        previousBody = null;
      }
    };

    /* النوافذ تُرسم في body مباشرة: داخل .tab-view كانت ترث حركة ظهور التبويب فتتأخر وتنزلق. */
    const portal = (node) => (typeof ReactDOM !== "undefined" && ReactDOM.createPortal ? ReactDOM.createPortal(node, document.body) : node);

    /* يضبطها التطبيق: تُجهّز زر الرجوع عند فتح نافذة */
    const backGuard = { arm: () => {} };

    /* icon / sub: أيقونة وسطر توضيح في الرأس. form: النافذة نموذج (src/ui/form-kit.js) يدير تمريره وتذييله بنفسه.
   onSaveClose: يضيف «حفظ وإغلاق» لسؤال الإغلاق، ويرجع نجاح الحفظ. */
    function Modal({ title, onClose, children, wide, status, icon, sub, form, tone, onSaveClose }) {
      const [asking, setAsking] = useState(false),
        [saving, setSaving] = useState(false),
        /* كل طرق الإغلاق (الزر، الخلفية، Esc، زر الرجوع) تمر من هنا: لا يضيع ما كُتب بلا سؤال */
        requestClose = () => (SAVE && SAVE.hasDraft() ? setAsking(true) : onClose()),
        closeRef = useRef(requestClose);
      closeRef.current = requestClose;
      useLayoutEffect(() => {
        const token = { close: () => closeRef.current() };
        modalStack.push(token);
        lockScroll();
        backGuard.arm();
        const onKey = (ev) => {
          if (ev.key === "Escape" && modalStack[modalStack.length - 1] === token) closeRef.current();
        };
        window.addEventListener("keydown", onKey);
        return () => {
          window.removeEventListener("keydown", onKey);
          const index = modalStack.indexOf(token);
          if (index >= 0) modalStack.splice(index, 1);
          unlockScroll();
        };
      }, []);
      const choice = (label, run, main) =>
        h("button", { type: "button", className: "fk-btn" + (main ? " is-main" : ""), disabled: saving, onClick: run }, label);
      return portal(
        h(
          "div",
          { className: "modal-overlay", dir: "rtl", onMouseDown: (ev) => ev.target === ev.currentTarget && requestClose() },
          h(
            "div",
            {
              className: "modal-card" + (wide ? " is-wide" : "") + (form ? " is-form" : ""),
              style: tone ? { "--tone": tone } : undefined,
              role: "dialog",
              "aria-modal": "true",
              "aria-label": title,
              onMouseDown: (ev) => ev.stopPropagation(),
            },
            h(
              "div",
              { className: "modal-head" },
              icon && h("span", { className: "modal-icon", "aria-hidden": "true" }, h(Icon, { name: icon, size: 20 })),
              h("div", { className: "modal-title" }, h("h3", null, title), sub && h("p", null, sub)),
              status && h(feedback.SaveChip, null),
              h(
                "button",
                { type: "button", onClick: requestClose, className: "modal-close", "aria-label": "إغلاق" },
                h(Icon, { name: "x", size: 20 }),
              ),
            ),
            asking &&
              h(
                "div",
                { className: "modal-ask", role: "alertdialog", "aria-label": "تأكيد الإغلاق" },
                h("b", null, "كتبت بيانات ولم تحفظها"),
                h(
                  "div",
                  null,
                  choice("متابعة الكتابة", () => setAsking(false), !(onSaveClose && SAVE.get().drafts === 1)),
                  choice("إغلاق بلا حفظ", () => (SAVE.clearDrafts(), onClose())),
                  onSaveClose &&
                    SAVE.get().drafts === 1 /* كيل كُتب نصفه لا يُحفظ من هنا */ &&
                    choice(
                      "حفظ وإغلاق",
                      async () => {
                        setSaving(true);
                        const ok = await onSaveClose();
                        setSaving(false);
                        if (ok) {
                          SAVE.clearDrafts();
                          onClose();
                        } else {
                          setAsking(false);
                        }
                      },
                      true,
                    ),
                ),
              ),
            h("div", { className: "modal-body" }, children),
          ),
        ),
      );
    }

    return { submitOnEnter, modalStack, lockScroll, unlockScroll, backGuard, Modal };
  };
})();
