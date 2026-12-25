/* النافذة: فتحها وإغلاقها، وقفل تمرير الصفحة خلفها، وEnter للحفظ. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.modal = ({ React, SAVE, Icon, feedback }) => {
    const { useState, useRef } = React,
      reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
      isPhone = () => !!(window.matchMedia && window.matchMedia("(max-width: 639px)").matches),
      FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    /* size: "lg" للنوافذ الكبيرة (المشروع، العميل، العامل): على الشاشات العريضة يصير الملخص عمودًا جانبيًا ثابتًا. */
    function Modal({ title, onClose, children, wide, size, status, icon, sub, form, tone, onSaveClose }) {
      const [asking, setAsking] = useState(false),
        [saving, setSaving] = useState(false),
        [leaving, setLeaving] = useState(false),
        cardRef = useRef(null),
        leavingRef = useRef(false),
        drag = useRef(null),
        /* حركة خروج قصيرة قبل الإغلاق الفعلي، إلا لمن طلب تقليل الحركة */
        finishClose = () => {
          if (leavingRef.current) return;
          if (reduceMotion()) return onClose();
          leavingRef.current = true;
          setLeaving(true);
          setTimeout(onClose, 150);
        },
        /* كل طرق الإغلاق (الزر، الخلفية، Esc، زر الرجوع، السحب للأسفل) تمر من هنا: لا يضيع ما كُتب بلا سؤال */
        requestClose = () => (SAVE && SAVE.hasDraft() ? setAsking(true) : finishClose()),
        closeRef = useRef(requestClose);
      closeRef.current = requestClose;
      useLayoutEffect(() => {
        const token = { close: () => closeRef.current() },
          opener = document.activeElement;
        modalStack.push(token);
        lockScroll();
        backGuard.arm();
        const onKey = (ev) => {
          if (modalStack[modalStack.length - 1] !== token) return;
          if (ev.key === "Escape") closeRef.current();
          /* Tab لا يخرج من النافذة إلى الصفحة خلفها */
          if (ev.key === "Tab" && cardRef.current) {
            const items = Array.from(cardRef.current.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
            if (!items.length) return;
            const first = items[0],
              last = items[items.length - 1],
              inside = cardRef.current.contains(document.activeElement);
            if (ev.shiftKey && (document.activeElement === first || !inside)) {
              ev.preventDefault();
              last.focus();
            } else if (!ev.shiftKey && (document.activeElement === last || !inside)) {
              ev.preventDefault();
              first.focus();
            }
          }
        };
        window.addEventListener("keydown", onKey);
        /* التركيز داخل النافذة عند فتحها إن لم يأخذه حقل بنفسه */
        const focusTimer = setTimeout(() => {
          if (cardRef.current && !cardRef.current.contains(document.activeElement)) cardRef.current.focus({ preventScroll: true });
        }, 0);
        return () => {
          clearTimeout(focusTimer);
          window.removeEventListener("keydown", onKey);
          const index = modalStack.indexOf(token);
          if (index >= 0) modalStack.splice(index, 1);
          unlockScroll();
          /* يعود التركيز للزر الذي فتح النافذة */
          try {
            if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
          } catch {}
        };
      }, []);
      /* الهاتف: سحب الرأس للأسفل يغلق النافذة، وسحب قصير يعيدها مكانها */
      const dragHandlers = {
        onPointerDown: (ev) => {
          if (!isPhone() || ev.button > 0 || (ev.target.closest && ev.target.closest("button, a, input, select, textarea"))) return;
          drag.current = { y: ev.clientY, t: Date.now(), dy: 0, id: ev.pointerId };
          try {
            ev.currentTarget.setPointerCapture(ev.pointerId);
          } catch {}
        },
        onPointerMove: (ev) => {
          const d = drag.current;
          if (!d || !cardRef.current) return;
          d.dy = Math.max(0, ev.clientY - d.y);
          cardRef.current.style.transition = "none";
          cardRef.current.style.transform = d.dy ? "translateY(" + d.dy + "px)" : "";
        },
        onPointerUp: () => {
          const d = drag.current;
          drag.current = null;
          if (!d || !cardRef.current) return;
          const fast = d.dy > 40 && d.dy / Math.max(1, Date.now() - d.t) > 0.6,
            card = cardRef.current;
          card.style.transition = "transform 180ms cubic-bezier(.2,.8,.3,1)";
          if (d.dy > 110 || fast) {
            if (SAVE && SAVE.hasDraft()) {
              card.style.transform = "";
              setAsking(true);
            } else {
              card.style.transform = "translateY(100%)";
              leavingRef.current = true;
              setTimeout(onClose, 170);
            }
          } else card.style.transform = "";
        },
      };
      dragHandlers.onPointerCancel = dragHandlers.onPointerUp;
      const choice = (label, run, main) =>
        h("button", { type: "button", className: "fk-btn" + (main ? " is-main" : ""), disabled: saving, onClick: run }, label);
      return portal(
        h(
          "div",
          {
            className: "modal-overlay" + (leaving ? " is-leaving" : ""),
            dir: "rtl",
            onMouseDown: (ev) => ev.target === ev.currentTarget && requestClose(),
          },
          h(
            "div",
            {
              ref: cardRef,
              tabIndex: -1,
              className: "modal-card" + (wide ? " is-wide" : "") + (size === "lg" ? " is-lg" : "") + (form ? " is-form" : ""),
              style: tone ? { "--tone": tone } : undefined,
              role: "dialog",
              "aria-modal": "true",
              "aria-label": title,
              onMouseDown: (ev) => ev.stopPropagation(),
            },
            h("span", { className: "modal-grip", "aria-hidden": "true", ...dragHandlers }),
            h(
              "div",
              { className: "modal-head", ...dragHandlers },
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
