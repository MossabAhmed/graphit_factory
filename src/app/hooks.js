/* خطافات الهيكل العام: الوضع الليلي، والقسم المفتوح، وزر الرجوع، وترقيم فواتير المشاريع. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.hooks = ({ React, FD, backGuard, modalStack }) => {
    const { useState, useEffect, useRef } = React,
      useLayoutEffect = React.useLayoutEffect || React.useEffect;
    const THEME_KEY = "factory_theme";
    const UI_STATE_KEY = "factory_ui_state_v1";
    const SECTIONS = ["dashboard", "projects", "invoices", "finance", "accounts", "workers", "inventory", "reports", "personal", "changes"];

    /** قيمة تُقرأ من المتصفح عند الفتح وتُحفظ فيه عند تغيّرها. التخزين قد يكون ممنوعًا، فلا يعتمد عليه شيء مهم. */
    function useStored(key, read, write) {
      const [value, setValue] = useState(() => {
        try {
          return read(localStorage.getItem(key));
        } catch {
          return read(null);
        }
      });
      useEffect(() => {
        try {
          localStorage.setItem(key, write(value));
        } catch {}
      }, [value]);
      return [value, setValue];
    }

    const prefersDark = () => !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;

    /** الوضع الحالي ودالة تبديله. */
    function useTheme() {
      const [theme, setTheme] = useStored(THEME_KEY, (saved) => saved || (prefersDark() ? "dark" : "light"), String);
      useEffect(() => document.documentElement.setAttribute("data-theme", theme), [theme]);
      return [theme, () => setTheme(theme === "dark" ? "light" : "dark")];
    }

    function readUiState() {
      try {
        const saved = JSON.parse(localStorage.getItem(UI_STATE_KEY) || "{}");
        /* تبويب الحضور القديم صار ضمن «العمال» */
        if (saved.section === "attendance") saved.section = "workers";
        return {
          section: SECTIONS.includes(saved.section) ? saved.section : "dashboard",
          subSection: ["customers", "suppliers", "workers"].includes(saved.subSection) ? saved.subSection : "customers",
        };
      } catch {
        return { section: "dashboard", subSection: "customers" };
      }
    }

    /** القسم المفتوح والقسم الفرعي في «الحسابات»، ويبقيان بعد تحديث الصفحة. */
    function useSection() {
      const [section, setSection] = useState(() => readUiState().section),
        [subSection, setSubSection] = useState(() => readUiState().subSection);
      useEffect(() => {
        try {
          localStorage.setItem(UI_STATE_KEY, JSON.stringify({ section, subSection }));
        } catch {}
      }, [section, subSection]);
      /* كل تبويب (وكل قسم فرعي) يُفتح من أعلى الصفحة، وكذلك بعد تحديث الصفحة. */
      useLayoutEffect(() => {
        try {
          if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        } catch {}
        /* قبل الرسم: وإلا ظهر التبويب الجديد لحظةً من موضع تمرير التبويب السابق */
        window.scrollTo(0, 0);
      }, [section, subSection]);
      return { section, setSection, subSection, setSubSection };
    }

    /** زر الرجوع: النافذة العليا، ثم قائمة «المزيد»، ثم التبويب السابق (src/ui/back-button.js). */
    function useBackNavigation({ section, setSection, moreOpen, setMoreOpen }) {
      const navigation = useRef({ list: [], cur: section, back: false }),
        moreOpenRef = useRef(false),
        goRef = useRef(setSection);
      goRef.current = setSection;
      moreOpenRef.current = moreOpen;
      useEffect(() => {
        const backButton = window.FactoryBack.create(window, {
          canGoBack: () => modalStack.length > 0 || moreOpenRef.current || navigation.current.list.length > 0,
          goBack: () => {
            if (modalStack.length) return modalStack[modalStack.length - 1].close();
            if (moreOpenRef.current) return setMoreOpen(false);
            const { list } = navigation.current;
            navigation.current.back = true;
            /* رفض المغادرة (كمية لم تُحفظ): يبقى التاريخ كما هو */
            if (goRef.current(list[list.length - 1]) === false) navigation.current.back = false;
            else list.pop();
          },
        });
        backGuard.arm = backButton.arm;
        return () => {
          backGuard.arm = () => {};
          backButton.stop();
        };
      }, []);
      useEffect(() => {
        const nav = navigation.current;
        if (nav.cur !== section) {
          if (!nav.back) nav.list = nav.list.concat([nav.cur]).slice(-20);
          nav.back = false;
          nav.cur = section;
        }
        backGuard.arm();
      }, [section, moreOpen]);
    }

    /** يرقّم المشاريع القديمة مرة واحدة، ويُبقي العدّاد عند أعلى رقم صدر. active: اكتمل التحميل والمستخدم يملك التعديل. */
    function useInvoiceSerials({ active, projects, lastSerial, transact }) {
      const done = useRef(false),
        { assignMissingSerials, maxSerial, counterRecord } = FD.invoiceNumber;
      const save = (upserts) => transact({ upserts }, { retry: false, silent: true });
      useEffect(() => {
        if (!active || done.current) return;
        done.current = true;
        const missing = assignMissingSerials(projects, lastSerial),
          top = Math.max(maxSerial(projects), maxSerial(missing));
        const upserts = missing.map((record) => ({ collection: "projects", record }));
        if (top > lastSerial) upserts.push({ collection: "meta", record: counterRecord(top) });
        if (upserts.length) save(upserts);
      }, [active, projects]);
      /* العدّاد لا ينزل أبدًا: يلحق بأعلى رقم موجود (بعد استيراد مثلًا) فلا يُعاد رقم حُذف مشروعه. */
      useEffect(() => {
        if (!active || !done.current) return;
        const top = maxSerial(projects);
        if (top > lastSerial) save([{ collection: "meta", record: counterRecord(top) }]);
      }, [active, projects, lastSerial]);
    }

    /** مستمع على مستوى الصفحة ما دام المكوّن ظاهرًا. */
    function useWindowEvent(name, handler) {
      useEffect(() => {
        window.addEventListener(name, handler);
        return () => window.removeEventListener(name, handler);
      }, []);
    }

    return { useStored, useTheme, useSection, useBackNavigation, useInvoiceSerials, useWindowEvent };
  };
})();
