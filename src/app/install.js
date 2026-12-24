/* تثبيت الموقع كتطبيق: تسجيل sw.js، وزر «تثبيت التطبيق» في الأدوات. الاسم والأيقونة في manifest.webmanifest. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.install = ({ React, Icon, Modal }) => {
    const { useState, useEffect } = React,
      h = React.createElement;
    /* المتصفح يعلن إمكان التثبيت مرة واحدة وقد يسبق رسم الموقع، فيُحفظ هنا */
    let offer = null;
    const listeners = new Set(),
      announce = () => listeners.forEach((run) => run());
    window.addEventListener("beforeinstallprompt", (ev) => {
      ev.preventDefault();
      offer = ev;
      announce();
    });
    window.addEventListener("appinstalled", () => {
      offer = null;
      announce();
    });
    if (typeof navigator !== "undefined" && navigator.serviceWorker) navigator.serviceWorker.register("sw.js").catch(() => {});

    const isInstalled = () => !!(window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone);

    /** { installed, install }: install يفتح نافذة المتصفح إن أتاحها، وإلا يرجع false فتُعرض الخطوات. */
    function useInstall() {
      const [, refresh] = useState(0);
      useEffect(() => {
        const run = () => refresh((count) => count + 1);
        listeners.add(run);
        return () => listeners.delete(run);
      }, []);
      return {
        installed: isInstalled(),
        install: () => {
          if (!offer) return false;
          offer.prompt();
          offer = null;
          return true;
        },
      };
    }

    function InstallHelp({ onClose }) {
      const steps = [
        ["آيفون أو آيباد (Safari)", "اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»."],
        ["أندرويد (Chrome)", "افتح قائمة النقاط الثلاث، ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»."],
        ["الحاسوب (Chrome أو Edge)", "اضغط أيقونة التثبيت في آخر شريط العنوان."],
      ];
      return h(
        Modal,
        { title: "تثبيت التطبيق", sub: "يُفتح بعدها من أيقونته كأي تطبيق", icon: "download", onClose },
        h(
          "div",
          { className: "cc-list" },
          steps.map(([device, text]) =>
            h(
              "div",
              { key: device, className: "cc-row" },
              h("span", { className: "fk-row-text" }, h("b", null, device), h("small", { style: { whiteSpace: "normal" } }, text)),
            ),
          ),
        ),
      );
    }

    return { useInstall, InstallHelp };
  };
})();
