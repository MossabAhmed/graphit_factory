/* العمال. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.workers = ({
    React,
    FD,
    AttendancePanel,
    ContactForm,
    EmptyState,
    Icon,
    ImportButton,
    Modal,
    PageHead,
    Pager,
    PrimaryButton,
    SHEET_KINDS,
    SumLine,
    Tabs,
    TextInput,
    WorkerCard,
    WorkersSheetDialog,
    balancePill,
    useOpenRequest,
    usePaged,
    Highlight,
  }) => {
    const { useState, useMemo } = React,
      useLayoutEffect = React.useLayoutEffect || React.useEffect,
      useDeferredValue = React.useDeferredValue || ((value) => value);
    const h = React.createElement;
    const { today, formatLongDate, dayMonthYear } = FD.dates;
    const { formatNumber } = FD.text;
    const { searchKey } = FD.money;

    /* تبويب العمال: بطاقات العمال وأرصدتهم + الحضور + الكشوفات */
    const WORKERS_SECTION_KEY = "factory_workers_section";

    function WorkersPage({ workers, attendance, upsert, transact, remove, openReq, onOpened }) {
      const domain = FD.workers,
        [sec, setSec] = useState(() => {
          try {
            const saved = sessionStorage.getItem(WORKERS_SECTION_KEY);
            return ["attendance", "sheets"].includes(saved) ? saved : "list";
          } catch {
            return "list";
          }
        }),
        [query, setQuery] = useState(""),
        [adding, setAdding] = useState(false),
        [openId, setOpenId] = useState(null),
        [sheetKind, setSheetKind] = useState(null),
        todayDate = today(),
        balances = useMemo(() => new Map(workers.map((worker) => [worker.id, domain.workerBalance(worker)])), [workers]),
        totals = useMemo(() => domain.workersTotals(workers), [workers]),
        todayAtt = new Map(attendance.filter((mark) => mark.date === todayDate).map((mark) => [mark.workerId, mark.status])),
        presentToday = [...todayAtt.values()].filter((item) => item === "حاضر" || item === "نصف يوم").length,
        deferredQuery = useDeferredValue(query),
        needle = searchKey(deferredQuery),
        list = useMemo(
          () =>
            workers
              .filter((worker) => !needle || searchKey(worker.name).includes(needle))
              .sort((left, right) => String(left.name || "").localeCompare(String(right.name || ""), "ar")),
          [workers, needle],
        ),
        pager = usePaged(list, 12, deferredQuery),
        open = workers.find((worker) => worker.id === openId);
      useOpenRequest(openReq, ["worker"], (id) => (setSec("list"), setOpenId(id)), onOpened);
      useLayoutEffect(() => {
        try {
          sessionStorage.setItem(WORKERS_SECTION_KEY, sec);
        } catch {}
        window.scrollTo(0, 0);
      }, [sec]);
      const lastMove = (worker) =>
        (worker.transactions || [])
          .filter((tx) => !domain.isOpening(tx))
          .reduce((sum, tx) => (String(tx.date || "") > sum ? String(tx.date || "") : sum), "");
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          PageHead,
          { title: "العمال", sub: "أرصدة العمال (له / عليه) والحضور اليومي والكشوفات" },
          /* يبقى مكان الزر محجوزًا في التبويبين الآخرين فلا تقفز التبويبات على الهاتف */
          h("span", { className: sec === "list" ? "keep-place" : "keep-place is-held", "aria-hidden": sec !== "list" }, h(ImportButton, { kind: "workers", existing: workers, transact })),
          sec === "list" && h(PrimaryButton, { fab: true, onClick: () => setAdding(true) }, h(Icon, { name: "plus", size: 16 }), " إضافة عامل"),
        ),
        h(Tabs, {
          label: "أقسام العمال",
          value: sec,
          onChange: setSec,
          tabs: [
            { key: "list", label: "العمال", icon: "user", count: workers.length },
            { key: "attendance", label: "الحضور", icon: "calendar" },
            { key: "sheets", label: "الكشوفات", icon: "printer" },
          ],
        }),
        sec === "list" &&
          h(SumLine, {
            items: [
              { label: "للعمال على الشركة", value: formatNumber(totals.owedToWorkers), tone: "good" },
              { label: "على العمال للشركة", value: formatNumber(totals.owedByWorkers), tone: "bad" },
            ],
          }),
        sec === "attendance" &&
          h(SumLine, { items: [{ label: "حاضرون اليوم، " + formatLongDate(todayDate), value: presentToday + " من " + workers.length }] }),
        sec === "sheets" &&
          h(
            "div",
            { className: "sheet-list", role: "group", "aria-label": "كشوفات العمال" },
            Object.keys(SHEET_KINDS).map((item) =>
              h(
                "button",
                { key: item, type: "button", className: "sheet-btn sheet-" + item, onClick: () => setSheetKind(item) },
                h(Icon, { name: SHEET_KINDS[item].icon, size: 22 }),
                h("b", null, SHEET_KINDS[item].name),
                h("small", null, SHEET_KINDS[item].hint),
              ),
            ),
          ),
        sec === "attendance" && h(AttendancePanel, { workers, attendance, upsert, remove, embedded: true }),
        sec === "list" &&
          h(
            "div",
            { className: "list-toolbar" },
            /* الأيقونة تُقاس من الحقل نفسه، لا من الشريط الذي يمتد إلى حافة الشاشة */
            h(
              "div",
              { className: "relative" },
              h(
                "span",
                { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } },
                h(Icon, { name: "search", size: 15 }),
              ),
              h(TextInput, {
                value: query,
                onChange: (ev) => setQuery(ev.target.value),
                placeholder: "بحث باسم العامل...",
                className: "pr-9",
              }),
            ),
          ),
        sec === "list" &&
          (list.length === 0
            ? h(EmptyState, {
                icon: "user",
                title: query ? "لا توجد نتائج مطابقة" : "لا يوجد عمال مسجّلون بعد",
                sub: query ? undefined : "أضف أول عامل لتبدأ",
                action: query ? { label: "مسح البحث", run: () => setQuery("") } : { label: "إضافة عامل", icon: "plus", run: () => setAdding(true) },
              })
            : h(
                React.Fragment,
                null,
                h(
                  "div",
                  { ref: pager.anchor, className: "list-grid" },
                  pager.items.map((item) => {
                    const balance = balances.get(item.id) || 0,
                      attendanceToday = todayAtt.get(item.id),
                      lastDate = lastMove(item);
                    return h(
                      "button",
                      {
                        key: item.id,
                        type: "button",
                        className: "item-card " + (balance > 0 ? "edge-good" : balance < 0 ? "edge-bad" : "edge-neutral"),
                        onClick: () => setOpenId(item.id),
                      },
                      h(
                        "div",
                        { className: "item-card-top" },
                        h(
                          "div",
                          { className: "min-w-0" },
                          h("div", { className: "item-card-title" }, h(Highlight, { text: item.name, needle })),
                          item.phone && h("div", { className: "item-card-sub mt-1" }, h(Icon, { name: "phone", size: 11 }), item.phone),
                        ),
                        attendanceToday &&
                          h(
                            "span",
                            {
                              className:
                                "pill " +
                                (attendanceToday === "حاضر" ? "pill-good" : attendanceToday === "نصف يوم" ? "pill-warn" : "pill-neutral"),
                            },
                            attendanceToday,
                          ),
                      ),
                      h(
                        "div",
                        {
                          className: "item-card-amount",
                          style: { color: balance > 0 ? "var(--success)" : balance < 0 ? "var(--danger)" : "var(--text-muted)" },
                        },
                        balance ? formatNumber(Math.abs(balance)) : "0",
                      ),
                      h(
                        "div",
                        { className: "item-card-foot" },
                        balancePill(balance),
                        h("span", null, lastDate ? "آخر حركة " + dayMonthYear(lastDate) : "لا حركات"),
                      ),
                    );
                  }),
                ),
                h(Pager, { pg: pager, unit: "عامل" }),
              )),
        adding &&
          h(
            Modal,
            { title: "إضافة عامل", icon: "user", form: true, onClose: () => setAdding(false) },
            h(ContactForm, {
              single: "العامل",
              existing: workers,
              withOpening: true,
              onAdd: (rec) => {
                upsert("workers", rec);
                setAdding(false);
              },
            }),
          ),
        open &&
          h(WorkerCard, {
            key: open.id,
            worker: open,
            balance: balances.get(open.id) || 0,
            existing: workers.filter((worker) => worker.id !== open.id),
            onClose: () => setOpenId(null),
            onSave: (rec, opts) => upsert("workers", rec, { retry: false, ...opts }),
            onDelete: () => {
              remove("workers", open.id);
              setOpenId(null);
            },
          }),
        sheetKind && h(WorkersSheetDialog, { key: sheetKind, kind: sheetKind, workers, attendance, onClose: () => setSheetKind(null) }),
      );
    }

    return { WorkersPage };
  };
})();
