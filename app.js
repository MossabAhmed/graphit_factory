/* نقطة البداية: يجمع الأجزاء ويشغّل التطبيق. لا حساب هنا ولا واجهة قسم.
   كل ملف يعلن ما يحتاجه في سطره الأول، ويأخذه من الكائن app، ويضيف إليه ما يقدّمه؛ لذلك الترتيب أدناه مهم. */
(() => {
  "use strict";
  const DOMAIN =
    "money projects suppliers invoiceNumber backup workers company links merge period monthReport attention search importer changes dates text lists records types".split(
      " ",
    );
  const loaded =
    DOMAIN.every((name) => window.FactoryDomain && window.FactoryDomain[name]) &&
    window.FactorySaveState &&
    window.FactoryBack &&
    window.FactoryUI &&
    window.FactoryParts &&
    window.FactoryPages &&
    window.FactoryApp;
  if (!loaded) {
    const box = document.getElementById("root");
    if (box) box.textContent = "تعذر تحميل ملفات الموقع. تأكد من رفع مجلد src كاملًا مع الموقع.";
    throw new Error("Factory modules are missing");
  }

  /* الوضع الليلي قبل أول رسم، فلا تومض الصفحة بيضاء */
  try {
    const saved = localStorage.getItem("factory_theme");
    const dark = saved === "dark" || (!saved && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  } catch {}
  /* كل أوزان الخط تُحمَّل من البداية، فلا يتبدل الخط (وتقفز المقاسات) عند أول فتح لتبويب يستعمل وزنًا جديدًا */
  try {
    [400, 500, 600, 700, 800]
      .map((weight) => weight + " 1em Cairo")
      .concat(["600 1em 'El Messiri'", "700 1em 'El Messiri'"])
      .forEach((font) => document.fonts.load(font, "ا1").catch(() => {}));
  } catch {}

  const FD = window.FactoryDomain,
    UI = window.FactoryUI,
    Parts = window.FactoryParts,
    Pages = window.FactoryPages,
    Shell = window.FactoryApp;
  const app = { React, FD, SAVE: window.FactorySaveState.store };
  const use = (...makers) => makers.forEach((make) => Object.assign(app, make(app)));

  /* 1) الأساس: الأيقونات والهوية والعناصر المشتركة والنافذة */
  use(Parts.icons, Parts.brand, Parts.shared, Parts.pager, Parts.typeIcon, Parts.status, Parts.listKit);
  app.feedback = UI.feedback({ React, D: app.Icon, store: app.SAVE });
  use(Parts.modal);

  /* 2) البيانات والمطبوعات */
  use(Parts.excel, Parts.backupFile, Parts.cloud, Parts.store, Parts.print, Parts.contactStatement, Parts.extras);

  /* 3) النماذج والبطاقات في src/ui. أسماؤها المختصرة: D الأيقونة، E حقل النص، K الزر الرئيسي، N عرض الرقم */
  const { formatNumber, amountToWords } = FD.text,
    { today, now, toLocalDateTime, monthLabel } = FD.dates,
    { newId, nameTaken, recalcLine } = FD.records;
  const { PRODUCT_TYPES, MATERIALS } = FD.lists;
  const base = {
    React,
    FD,
    D: app.Icon,
    E: app.TextInput,
    K: app.PrimaryButton,
    N: formatNumber,
    Select: app.SelectInput,
    Modal: app.Modal,
    Empty: app.EmptyState,
    store: app.SAVE,
    toast: app.toast,
    words: amountToWords,
    newId,
    today,
    now,
    toLocal: toLocalDateTime,
    nameTaken,
    submitOnEnter: app.submitOnEnter,
    useLock: app.useLock,
    DateInput: app.DateInput,
    DayButtons: app.DayButtons,
    Tabs: app.Tabs,
  };
  const kit = (app.formKit = UI.formKit({ ...base, normalize: FD.money.searchKey }));
  const { PRODUCT, ...forms } = UI.entryForms({
    ...base,
    kit,
    recalcLine,
    TypeIconButton: app.TypeIconButton,
    lists: { products: PRODUCT_TYPES, materials: MATERIALS },
  });
  Object.assign(app, forms, {
    PRODUCT_TILES: PRODUCT,
    ContactCard: UI.contactCard({
      ...base,
      kit,
      useMore: app.useMore,
      MoreBar: app.MoreBar,
      Confirm: app.ConfirmInline,
      StatusPill: app.StatusPill,
      SettleMark: app.SettleMark,
      printStatement: app.printContactStatement,
    }),
    QuickSearch: UI.quickSearch(base),
    AttentionPanel: UI.attentionPanel(base),
    Period: UI.periodReport({ ...base, Stat: app.StatCard, Bars: app.TypeBars, monthLabel, printPeriodReport: app.printPeriodReport }),
    ImportDialog: UI.importDialog({ ...base, loadXlsx: app.loadXlsx }),
    Changes: UI.changes({ ...base, PageHead: app.PageHead, Pager: app.Pager, usePagerHold: app.usePagerHold, Tiles: kit.Tiles }),
    SideNav: UI.sideNav(base),
  });
  app.MonthReport = UI.monthReport({ ...base, monthLabel, Chart: app.Period.MonthlyChart });

  /* 4) الأقسام */
  use(Parts.importButton, Pages.login, Pages.dashboard, Pages.projects, Pages.projectGoods, Pages.projectMeasure, Pages.projectWindow);
  use(Pages.invoices, Pages.finance, Pages.accounts, Pages.attendance, Pages.workersSheet, Pages.workerCard, Pages.workers);
  use(Pages.reports, Pages.personal, Pages.inventory, Pages.companySettings);

  /* 5) الهيكل العام */
  use(Shell.install, Shell.hooks, Shell.sidebar, Shell.mobile, Shell.screens, Shell.companyApp, Shell.root);

  /* حاجز أخير: لو تعطّل الهيكل نفسه تظهر رسالة بزر تحديث بدل صفحة بيضاء */
  ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(app.ErrorBoundary, null, React.createElement(app.Root)));
})();
