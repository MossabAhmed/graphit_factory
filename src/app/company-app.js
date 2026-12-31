/* التطبيق بعد الدخول: يحمّل البيانات، ويعرض القسم المفتوح، ويفتح النوافذ التي تصل إليها من أكثر من قسم. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};
  window.FactoryApp.companyApp = (app) => {
    const { React, FD, SAVE, Icon, feedback, modalStack, brandStore, applyBrand, rememberBrand } = app;
    const {
      PrimaryButton,
      SecondaryButton,
      BackupReminder,
      AttentionPanel,
      QuickSearch,
      Changes,
      ProjectForm,
      ProjectWindow,
      CompanySettings,
    } = app;
    const { DashboardPage, ProjectsPage, InvoicesPage, FinancePage, AccountsPage, WorkersPage, InventoryPage, ReportsPage, PersonalPage } =
      app;
    const {
      Sidebar,
      MobileHeader,
      MobileNav,
      MobileTools,
      CenteredCard,
      useTheme,
      useSection,
      useBackNavigation,
      useInvoiceSerials,
      useWindowEvent,
      useInstall,
      InstallHelp,
      toast,
      ErrorBoundary,
      AppSkeleton,
      useShortcuts,
      ShortcutsHelp,
      PrintPreview,
    } = app;
    const { useStore, exportSummaryExcel, downloadBackup, importBackupFile } = app;
    const { useState, useEffect, useMemo, useRef } = React,
      h = React.createElement;
    const { round3, monthKey } = FD.money,
      { countedIncome, customerOutstanding, incomeEntry, projectDeleteBlockers } = FD.projects;
    const { supplierStatement, paidInvoicesForMonth } = FD.suppliers,
      { today } = FD.dates;

    const PAGES = [
      { key: "dashboard", label: "لوحة التحكم", icon: "dashboard" },
      { key: "projects", label: "المشاريع", icon: "factory" },
      { key: "invoices", label: "الفواتير", icon: "receipt" },
      { key: "finance", label: "المصاريف والواردات", icon: "wallet" },
      { key: "accounts", label: "الحسابات والديون", icon: "users" },
      { key: "workers", label: "العمال", icon: "user" },
      { key: "inventory", label: "المخزون", icon: "package" },
      { key: "reports", label: "التقارير الشهرية", icon: "barChart" },
      { key: "personal", label: "سجلي الشخصي", icon: "wallet" },
      { key: "changes", label: "سجل التغييرات", icon: "rotate" },
    ];

    /** أرقام لوحة التحكم: حركة الشهر الحالي، والمستحقات حتى اليوم. */
    function useTotals({ projects, invoices, expenses, income, customers, suppliers, workers }) {
      const month = monthKey(today());
      const monthTotal = (rows) =>
        rows.filter((row) => monthKey(row.date) === month).reduce((sum, row) => round3(sum + Number(row.amount || 0)), 0);
      const owedTotal = (rows, owed) => rows.reduce((sum, row) => round3(sum + Math.max(0, owed(row))), 0);
      return {
        monthIncome: useMemo(() => monthTotal(countedIncome(projects, income)), [projects, income, month]),
        monthExpense: useMemo(() => monthTotal(expenses), [expenses, month]),
        monthInvoices: useMemo(() => paidInvoicesForMonth(invoices, suppliers, month), [invoices, suppliers, month]),
        customerDebt: useMemo(
          () => owedTotal(customers, (customer) => customerOutstanding(customer, projects, income).total),
          [customers, projects, income],
        ),
        supplierDebt: useMemo(() => owedTotal(suppliers, (supplier) => supplierStatement(supplier, invoices).owed), [suppliers, invoices]),
        workersTotals: useMemo(() => FD.workers.workersTotals(workers), [workers]),
        /* صافي آخر 6 أشهر لخط الاتجاه في لوحة التحكم (نفس حساب الرسم الشهري في التقارير) */
        netSeries: useMemo(
          () =>
            FD.period
              .monthlySeries({ endMonth: month, count: 6, income: countedIncome(projects, income), expenses, invoices, suppliers })
              .map((row) => round3(row.income - row.spent)),
          [projects, income, expenses, invoices, suppliers, month],
        ),
      };
    }

    const LoadError = ({ error, onRetry, onSignOut }) =>
      h(
        CenteredCard,
        { title: "تعذر تحميل بيانات الشركة" },
        h(
          "p",
          { className: "text-sm", style: { color: "var(--text-body)" } },
          "لم تكتمل مزامنة البيانات من السحابة، لذلك أوقفنا التعديل لتجنب الكتابة فوق بيانات غير محمّلة.",
        ),
        h("p", { className: "text-xs break-words", style: { color: "var(--danger)" } }, error),
        h(
          "div",
          { className: "flex gap-2" },
          h(PrimaryButton, { onClick: onRetry }, h(Icon, { name: "rotate", size: 14 }), " إعادة المحاولة"),
          h(SecondaryButton, { onClick: onSignOut }, "تسجيل الخروج"),
        ),
      );

    const Loading = () => h(AppSkeleton, { label: "جارٍ تحميل بيانات الشركة" });

    function CompanyApp({ organizationId, email, onSignOut }) {
      const store = useStore(organizationId);
      const { ready, dataLoaded, usingLocal, data, error, upsert, transact, remove, fetchChanges } = store;
      const { projects, invoices, expenses, income, inventory, customers, suppliers, workers, attendance, personalLog } = data;
      const loaded = dataLoaded || usingLocal;

      const [theme, toggleTheme] = useTheme();
      const { section, setSection: showSection, subSection, setSubSection } = useSection();
      /* مكتوب في صفحة ولم يُحفظ (كمية المخزون): سؤال قبل مغادرتها. يرجع هل تمت المغادرة. */
      const setSection = (key) => {
        if (key !== section && SAVE.get().dirty > 0 && !window.confirm("عدّلت كمية ولم تحفظها. إن غادرت القسم ستعود كما كانت. هل تغادر؟"))
          return false;
        showSection(key);
        return true;
      };
      const [openProjectId, setOpenProjectId] = useState(null),
        [creatingProject, setCreatingProject] = useState(false);
      const [moreOpen, setMoreOpen] = useState(false),
        [searchOpen, setSearchOpen] = useState(false),
        [companyOpen, setCompanyOpen] = useState(false),
        [installHelp, setInstallHelp] = useState(false);
      const app = useInstall();
      const [reportMonth, setReportMonth] = useState(monthKey(today()));
      /* يتغير عند تجاهل تعديل فشل حفظه، فتُفتح النوافذ من جديد بآخر ما حُفظ فعلًا */
      const [revision, setRevision] = useState(0);
      const importInput = useRef(null);
      const lastSerial = FD.invoiceNumber.lastIssuedSerial(data.meta || []);
      useInvoiceSerials({ active: ready && loaded && !error, projects, lastSerial, transact });

      /* الهوية: من السجل المحفوظ متى اكتمل التحميل، وقبله من نسخة هذا المتصفح. */
      const brandRecord = FD.company.findRecord(data.meta);
      const brand = useMemo(() => (loaded ? FD.company.profileOf(brandRecord) : brandStore.current), [brandRecord, dataLoaded, usingLocal]);
      useEffect(() => {
        applyBrand(brand);
        if (loaded) rememberBrand(brand);
      }, [brand]);

      /* فتح سجل من البحث أو التنبيهات: ينتقل للتبويب ويطلب من الصفحة فتح البطاقة مرة واحدة */
      const [openRequest, setOpenRequest] = useState(null),
        openSequence = useRef(0);
      const openAccounts = (kind) => {
        setSubSection(kind);
        setSection("accounts");
      };
      const openRecord = ({ kind, id }) => {
        if (kind === "page") return setSection(id);
        if (kind === "project") return setOpenProjectId(id);
        setOpenRequest({ kind, id, n: ++openSequence.current });
        if (kind === "customer" || kind === "supplier") openAccounts(kind + "s");
        else setSection({ worker: "workers", invoice: "invoices", inventory: "inventory" }[kind]);
      };
      const opening = { openReq: openRequest, onOpened: () => setOpenRequest(null) };

      const overdueDays = FD.attention.overdueDaysOf(data.meta);
      const attention = useMemo(
        () =>
          section === "dashboard"
            ? FD.attention.build({ projects, income, inventory, workers, suppliers, invoices, today: today(), days: overdueDays })
            : null,
        [section, projects, income, inventory, workers, suppliers, invoices, overdueDays],
      );
      const totals = useTotals(data);
      const activeProjects = useMemo(() => projects.filter((project) => project.status === "قيد التنفيذ").length, [projects]);
      const lowStock = useMemo(() => inventory.filter((stock) => Number(stock.quantity) <= Number(stock.minThreshold || 0)), [inventory]);

      useWindowEvent("keydown", (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.code === "KeyK") {
          ev.preventDefault();
          if (!modalStack.length) setSearchOpen(true);
        }
      });
      /* لا تُغلق الصفحة وفيها ما لم يُحفظ */
      useWindowEvent("beforeunload", (ev) => {
        if (!SAVE.mustWarn()) return;
        ev.preventDefault();
        ev.returnValue = "";
      });
      useBackNavigation({ section, setSection, moreOpen, setMoreOpen });
      useEffect(() => {
        const release = window.FactoryUI && window.FactoryUI.releaseSteady;
        if (release) release();
      }, [section]);
      const [shortcutsOpen, setShortcutsOpen] = useState(false);
      useShortcuts({ onHelp: () => setShortcutsOpen(true) });

      if (!ready) return h(Loading);
      if (!dataLoaded && error && !usingLocal) return h(LoadError, { error, onRetry: store.reload, onSignOut });

      /* أنواع المصاريف والفواتير: الأصلية والمضافة. onAddType يحفظ النوع الجديد ويرجع اسمه، أو false. */
      const typeRecord = FD.types.findRecord(data.meta),
        typesOf = (kind) => ({
          types: FD.types.all(kind, typeRecord, data[kind]),
          typeRecord,
          typeIcons: FD.types.icons(kind, typeRecord),
          onAddType: async (name, icon) => {
            const result = FD.types.add(kind, typeRecord, name, data[kind], icon);
            if (result.error) {
              toast(result.error);
              return false;
            }
            return (await upsert("meta", result.record, { retry: false })) ? result.name : false;
          },
        });

      const tools = [
        /* keepOpen: قائمة الهاتف تبقى مفتوحة بعد تبديل الوضع */
        {
          icon: theme === "dark" ? "sun" : "moon",
          label: theme === "dark" ? "الوضع الفاتح" : "الوضع الليلي",
          run: toggleTheme,
          keepOpen: true,
        },
        { icon: "download", label: "تقرير Excel (ملخص)", disabled: !dataLoaded, run: () => exportSummaryExcel(store.downloadsNs, data) },
        {
          icon: "download",
          label: "نسخة احتياطية كاملة (JSON)",
          hint: "تحفظ بيانات التطبيق فقط، ولا تشمل حسابات المستخدمين أو إعدادات Supabase",
          disabled: !dataLoaded,
          run: () => downloadBackup(data),
        },
        {
          icon: "upload",
          label: "استيراد نسخة JSON",
          hint: "يدمج البيانات ويحدّث السجلات ذات المعرف نفسه",
          disabled: !dataLoaded,
          run: () => importInput.current?.click(),
        },
        {
          icon: "settings",
          label: "بيانات الشركة",
          hint: "الشعار والاسم والهواتف، وأنواع المصاريف والفواتير",
          disabled: !dataLoaded,
          run: () => setCompanyOpen(true),
        },
        /* الحاسوب فقط: لا يظهر في «المزيد» على الهاتف */
        {
          icon: "keyboard",
          label: "اختصارات لوحة المفاتيح",
          hint: "اضغط ? في أي وقت",
          desktopOnly: true,
          run: () => setShortcutsOpen(true),
        },
        !app.installed && {
          icon: "download",
          label: "تثبيت التطبيق",
          hint: "أيقونة على شاشة الهاتف أو الحاسوب",
          run: () => app.install() || setInstallHelp(true),
        },
      ].filter(Boolean);

      const renderDashboard = () =>
        h(DashboardPage, {
          projects,
          invoices,
          income,
          lowStock,
          ...totals,
          onOpenProject: setOpenProjectId,
          goProjects: () => setSection("projects"),
          goReports: () => setSection("reports"),
          goInventory: () => setSection("inventory"),
          goWorkers: () => setSection("workers"),
          goCustomers: () => openAccounts("customers"),
          goSuppliers: () => openAccounts("suppliers"),
          attentionCount: attention ? attention.count : 0,
          attention: h(AttentionPanel, {
            data: attention,
            days: overdueDays,
            onOpen: openRecord,
            onDays: (days) => {
              const id = FD.attention.SETTINGS_ID,
                saved = (data.meta || []).find((record) => record.id === id);
              return upsert("meta", { ...(saved || {}), id, overdueDays: days });
            },
          }),
        });

      const renderPage = {
        projects: () => h(ProjectsPage, { projects, income, onOpen: setOpenProjectId, onNew: () => setCreatingProject(true) }),
        invoices: () => h(InvoicesPage, { ...typesOf("invoices"), invoices, projects, suppliers, transact, remove, ...opening }),
        finance: () =>
          h(FinancePage, { ...typesOf("expenses"), expenses, income, projects, invoices, suppliers, customers, upsert, transact, remove }),
        accounts: () =>
          h(AccountsPage, {
            sub: subSection,
            setSub: setSubSection,
            customers,
            suppliers,
            invoices,
            projects,
            income,
            upsert,
            transact,
            remove,
            onOpenProject: setOpenProjectId,
            onOpenInvoice: (id) => openRecord({ kind: "invoice", id }),
            rev: revision,
            ...opening,
          }),
        workers: () => h(WorkersPage, { workers, attendance, upsert, transact, remove, ...opening }),
        inventory: () => h(InventoryPage, { inventory, upsert, transact, remove }),
        reports: () =>
          h(ReportsPage, {
            month: reportMonth,
            setMonth: setReportMonth,
            projects,
            invoices,
            expenses,
            income,
            attendance,
            workers,
            customers,
            suppliers,
            downloadsNs: store.downloadsNs,
            typeRecord,
          }),
        personal: () => h(PersonalPage, { data: personalLog, upsert, remove }),
        changes: () =>
          h(Changes.ChangesPage, { fetchChanges, fetchUsers: store.fetchChangeUsers, clearChanges: store.clearChanges }),
      };

      const openedProject = projects.find((project) => project.id === openProjectId);
      const incomeOf = (project) => income.filter((entry) => entry.projectId === project.id);
      const incomeRef = (entry) => ({ collection: "income", id: entry.id });
      const projectOp = (record) => ({ collection: "projects", record });
      const paymentOp = (project, payment) => ({ collection: "income", record: incomeEntry(project, payment) });

      const renderProjectWindow = () =>
        h(ProjectWindow, {
          key: openedProject.id + "|" + revision,
          project: openedProject,
          customers,
          income,
          fetchChanges,
          onClose: () => setOpenProjectId(null),
          /* extra: عميل جديد اختير للمشروع، يُحفظ معه في عملية واحدة */
          onSave: (project, options, extra = []) => transact({ upserts: [...extra, projectOp(project)] }, options),
          /* الدفعة محفوظة في المشروع وفي الواردات: تُضاف وتُحذف من المكانين معًا */
          onAddPayment: (nextProject, payment) => transact({ upserts: [projectOp(nextProject), paymentOp(nextProject, payment)] }),
          onDeletePayment: (payment, nextProject) => {
            const paymentId = payment.paymentId || payment.id;
            const linked = incomeOf(openedProject).filter((entry) => (entry.paymentId || entry.id) === paymentId);
            transact({ upserts: [projectOp(nextProject)], deletes: linked.map(incomeRef) }, { undo: "حُذفت الدفعة" });
          },
          onDelete: () => {
            if (projectDeleteBlockers(openedProject, income).length) return;
            transact({ deletes: [{ collection: "projects", id: openedProject.id }, ...incomeOf(openedProject).map(incomeRef)] });
            setOpenProjectId(null);
          },
        });

      const createProject = async (draft, newCustomer) => {
        const project = { ...draft, invoiceSerial: FD.invoiceNumber.nextInvoiceSerial(projects, lastSerial) };
        const upserts = [
          ...(newCustomer ? [{ collection: "customers", record: newCustomer }] : []),
          projectOp(project),
          { collection: "meta", record: FD.invoiceNumber.counterRecord(project.invoiceSerial) },
          ...(project.payments || []).map((payment) => paymentOp(project, payment)),
        ];
        if (!(await transact({ upserts }, { retry: false }))) return;
        setCreatingProject(false);
        setOpenProjectId(project.id);
      };

      const hasData = [projects, invoices, expenses, income, customers, suppliers, workers].some((rows) => rows.length > 0);
      const search = () => setSearchOpen(true);
      return h(
        "div",
        { dir: "rtl", className: "w-full min-h-screen flex", style: { background: "var(--bg)", fontFamily: "'Cairo', sans-serif" } },
        h(
          Sidebar,
          {
            brand,
            pages: PAGES,
            section,
            tools,
            email,
            usingLocal,
            onPick: setSection,
            onSearch: search,
            onSignOut,
            status: h(feedback.SaveChip),
            badges: {
              projects: { n: activeProjects, tone: "info", title: "مشاريع قيد التنفيذ" },
              inventory: { n: lowStock.length, tone: "warn", title: "مواد عند الحد الأدنى أو تحته" },
            },
          },
          h("input", {
            ref: importInput,
            type: "file",
            accept: ".json,application/json",
            onChange: (ev) => importBackupFile(ev.target, store.importBackup),
            className: "hidden",
          }),
        ),
        h(MobileNav, {
          pages: PAGES,
          section,
          moreOpen,
          onMore: () => setMoreOpen((current) => !current),
          onPick: (key) => {
            if (setSection(key)) setMoreOpen(false);
          },
        }),
        moreOpen &&
          h(MobileTools, {
            tools,
            pages: PAGES,
            section,
            email,
            onSignOut,
            onClose: () => setMoreOpen(false),
            onPick: (key) => {
              if (setSection(key)) setMoreOpen(false);
            },
          }),
        h(
          "main",
          { className: "app-main flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6 pb-24 sm:pb-6" },
          h(MobileHeader, { brand, email, theme, onTheme: toggleTheme, onSearch: search, status: h(feedback.SaveChip) }),
          error &&
            h(
              "div",
              { className: "mb-4 rounded-lg px-3 py-2 text-xs", style: { background: "var(--warn-bg)", color: "var(--danger)" } },
              "تعذر مزامنة البيانات: ",
              error,
            ),
          h(BackupReminder, { onBackup: () => downloadBackup(data), hasData: dataLoaded && hasData }),
          /* لا حركة ظهور للوحة التحكم، وبقية الأقسام داخل tab-view */
          h(
            ErrorBoundary,
            { key: section },
            section === "dashboard" ? renderDashboard() : h("div", { className: "tab-view" }, renderPage[section]()),
          ),
        ),
        openedProject && h(ErrorBoundary, { key: "project-" + openedProject.id, window: true, onClose: () => setOpenProjectId(null) }, renderProjectWindow()),
        companyOpen &&
          h(ErrorBoundary, { window: true, onClose: () => setCompanyOpen(false) }, h(CompanySettings, {
            record: brandRecord,
            types: { record: typeRecord, rows: { expenses, invoices } },
            onSaveTypes: (record) => upsert("meta", record, { retry: false }),
            onClose: () => setCompanyOpen(false),
            onSave: (record) => upsert("meta", record, { retry: false }),
          })),
        installHelp && h(InstallHelp, { onClose: () => setInstallHelp(false) }),
        shortcutsOpen && h(ShortcutsHelp, { onClose: () => setShortcutsOpen(false) }),
        h(ErrorBoundary, { window: true }, h(PrintPreview)),
        creatingProject &&
          h(ErrorBoundary, { window: true, onClose: () => setCreatingProject(false) }, h(ProjectForm, { customers, projects, onClose: () => setCreatingProject(false), onCreate: createProject })),
        searchOpen &&
          h(ErrorBoundary, { window: true, onClose: () => setSearchOpen(false) }, h(QuickSearch, { data, pages: PAGES, onOpen: openRecord, onClose: () => setSearchOpen(false) })),
        h(feedback.SaveBar, {
          onRetry: store.retryFailed,
          onDiscard: () => {
            SAVE.takeFailed();
            setRevision((current) => current + 1);
          },
        }),
      );
    }

    return { CompanyApp };
  };
})();
