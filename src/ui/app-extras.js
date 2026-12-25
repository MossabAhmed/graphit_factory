/* اختصارات لوحة المفاتيح ونافذتها، ومعاينة المطبوعات قبل فتح نافذة الطباعة. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.extras = ({ React, Modal, Icon, modalStack, openPrintNow }) => {
    const { useState, useEffect, useRef } = React;
    const h = React.createElement;

    const typing = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    const visible = (el) => !!el && el.offsetParent !== null;

    /* زر الحفظ في النافذة العليا: data-enter أولًا، ثم أول زر يبدأ بـ«حفظ» */
    const saveButtonOf = (dialog) => {
      const buttons = Array.from(dialog.querySelectorAll("button")).filter(visible);
      return buttons.find((b) => b.hasAttribute("data-enter")) || buttons.find((b) => b.textContent.trim().startsWith("حفظ"));
    };

    const SHORTCUTS = [
      ["N", "إضافة جديد في القسم المفتوح (مشروع، فاتورة، مصروف…)"],
      ["/", "الانتقال إلى حقل البحث في القسم"],
      ["Ctrl + K", "البحث السريع في كل الموقع"],
      ["Ctrl + S", "حفظ النافذة المفتوحة"],
      ["Esc", "إغلاق النافذة"],
      ["?", "عرض هذه القائمة"],
    ];

    /** اختصارات الحاسوب. تعمل بموضع المفتاح لا بحرفه، فتصلح مع لوحة المفاتيح العربية أيضًا. */
    function useShortcuts({ onHelp }) {
      const helpRef = useRef(onHelp);
      helpRef.current = onHelp;
      useEffect(() => {
        const onKey = (ev) => {
          if (ev.defaultPrevented || ev.isComposing) return;
          const mod = ev.ctrlKey || ev.metaKey;
          if (mod && !ev.altKey && !ev.shiftKey && ev.code === "KeyS") {
            ev.preventDefault();
            const dialogs = document.querySelectorAll("[role=dialog]"),
              top = dialogs[dialogs.length - 1],
              save = top && saveButtonOf(top);
            if (save && !save.disabled) save.click();
            return;
          }
          if (mod || ev.altKey || typing(ev.target)) return;
          if (ev.code === "Slash" && ev.shiftKey) {
            ev.preventDefault();
            helpRef.current();
            return;
          }
          if (modalStack.length) return;
          if (ev.code === "KeyN" && !ev.shiftKey) {
            const add = Array.from(document.querySelectorAll("main .fab-action")).find(visible);
            if (add) {
              ev.preventDefault();
              add.click();
            }
          } else if (ev.code === "Slash") {
            const search = Array.from(document.querySelectorAll('main input[type="text"], main input:not([type])')).find(visible);
            if (search) {
              ev.preventDefault();
              search.focus();
              search.select && search.select();
            }
          }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, []);
    }

    function ShortcutsHelp({ onClose }) {
      return h(
        Modal,
        { title: "اختصارات لوحة المفاتيح", sub: "على الحاسوب فقط", icon: "keyboard", onClose },
        h(
          "div",
          { className: "kbd-list" },
          SHORTCUTS.map(([keys, text]) =>
            h(
              "div",
              { key: keys, className: "kbd-row" },
              h("span", null, text),
              h("span", { className: "kbd-keys", dir: "ltr" }, keys.split(" + ").map((k, i) => h(React.Fragment, { key: k }, i > 0 && " + ", h("kbd", null, k)))),
            ),
          ),
        ),
      );
    }

    /* المعاينة: openPrint يرسل المستند إلى هنا، وزر الطباعة يفتح نافذة الطباعة المعتادة كما كانت */
    /* المعاينة بلا أي سطر برمجي (مثل onerror للشعار): الإطار معزول ولا يحتاجه للعرض */
    const previewHtml = (html) => String(html).replace(/\son[a-z]+="[^"]*"/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "");

    /* صفحة A4 تُعرض بعرضها الحقيقي ثم تُصغَّر لتتسع للنافذة، فلا تُقص أطرافها على الشاشات الضيقة */
    function ScaledFrame({ html, title }) {
      const box = useRef(null),
        [scale, setScale] = useState(1),
        pageWidth = /size:A4 landscape/.test(html) ? 1160 : 830;
      useEffect(() => {
        const el = box.current;
        if (!el) return undefined;
        const fit = () => setScale(Math.min(1, el.clientWidth / pageWidth));
        fit();
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
        ro ? ro.observe(el) : window.addEventListener("resize", fit);
        return () => (ro ? ro.disconnect() : window.removeEventListener("resize", fit));
      }, [pageWidth]);
      return h(
        "div",
        { ref: box, className: "print-frame" },
        h("iframe", {
          title,
          srcDoc: previewHtml(html),
          sandbox: "allow-same-origin allow-modals",
          style: { width: pageWidth + "px", height: 100 / scale + "%", transform: "scale(" + scale + ")" },
        }),
      );
    }

    function PrintPreview() {
      const [doc, setDoc] = useState(null);
      useEffect(() => {
        const on = (ev) => setDoc(ev.detail);
        window.addEventListener("factory:print-preview", on);
        window.__factoryPreview = true;
        return () => {
          window.removeEventListener("factory:print-preview", on);
          window.__factoryPreview = false;
        };
      }, []);
      if (!doc) return null;
      const close = () => setDoc(null);
      return h(
        Modal,
        { title: "معاينة: " + doc.what, sub: "راجعها ثم اطبعها أو احفظها PDF", icon: "printer", wide: true, onClose: close },
        h(
          "div",
          { className: "print-preview" },
          h(ScaledFrame, { html: doc.html, title: "معاينة " + doc.what }),
          h(
            "div",
            { className: "print-actions" },
            h(
              "button",
              { type: "button", className: "fk-btn is-main", "data-enter": "print", onClick: () => (openPrintNow(doc.html, doc.what), close()) },
              h(Icon, { name: "printer", size: 16 }),
              " طباعة / حفظ PDF",
            ),
            h("button", { type: "button", className: "fk-btn", onClick: close }, "إغلاق"),
          ),
        ),
      );
    }

    return { useShortcuts, ShortcutsHelp, PrintPreview };
  };
})();
