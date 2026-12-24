/* كشوفات العمال: أسبوعي وشهري وسنوي ويوم أو فترة، مع الطباعة وExcel. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.workersSheet = ({
    React,
    FD,
    Icon,
    Modal,
    PrimaryButton,
    StatCard,
    TextInput,
    brandStore,
    formKit,
    loadXlsx,
    logoUrl,
    openPrint,
    reportTemplates,
    toast,
  }) => {
    const { useState, useMemo } = React;
    const h = React.createElement;
    const { formatLongDate, monthLabel, dayMonthYear, now, formatDateTime, today } = FD.dates;
    const { formatNumber } = FD.text;

    /* أنواع كشوفات العمال: نافذة واحدة وقالب واحد، والفرق في الفترة فقط. */
    const SHEET_KINDS = {
      week: {
        name: "الكشف الأسبوعي",
        hint: "من الجمعة إلى الخميس",
        icon: "calendarWeek",
        unit: "الأسبوع",
        now: "هذا الأسبوع",
        prev: "الأسبوع السابق",
        next: "الأسبوع التالي",
        label: (sheet) => "الجمعة " + dayMonthYear(sheet.start) + " ← الخميس " + dayMonthYear(sheet.end),
      },
      month: {
        name: "الكشف الشهري",
        hint: "شهر كامل",
        icon: "calendarMonth",
        unit: "الشهر",
        now: "هذا الشهر",
        prev: "الشهر السابق",
        next: "الشهر التالي",
        label: (sheet) => monthLabel(sheet.start.slice(0, 7)),
      },
      year: {
        name: "الكشف السنوي",
        hint: "من يناير إلى ديسمبر",
        icon: "calendarYear",
        unit: "السنة",
        now: "هذه السنة",
        prev: "السنة السابقة",
        next: "السنة التالية",
        label: (sheet) => "سنة " + sheet.start.slice(0, 4),
      },
      /* يوم واحد أو من تاريخ إلى تاريخ: start = end يعني كشف يوم */
      custom: {
        name: "كشف يوم أو فترة",
        hint: "يوم واحد أو من تاريخ إلى تاريخ",
        icon: "calendar",
        unit: "الفترة",
        label: (sheet) =>
          sheet.start === sheet.end ? formatLongDate(sheet.start) : "من " + dayMonthYear(sheet.start) + " إلى " + dayMonthYear(sheet.end),
      },
    };

    function printWorkersSheet(kind, sheet) {
      const templates = reportTemplates();
      openPrint(
        templates.createWorkersSheetHtml &&
          templates.createWorkersSheetHtml({
            kind,
            sheet,
            periodLabel: kind === "week" || kind === "custom" ? "" : SHEET_KINDS[kind].label(sheet),
            companyName: brandStore.current.name,
            companyDesc: brandStore.current.desc,
            logoUrl: logoUrl(),
            generatedAt: formatDateTime(now()),
          }),
        "الكشف",
      );
    }

    async function exportWorkersSheet(kind, sheet) {
      try {
        await loadXlsx();
      } catch {
        toast("تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.");
        return;
      }
      const info =
          kind === "custom" ? { ...SHEET_KINDS.custom, name: sheet.start === sheet.end ? "كشف يوم" : "كشف فترة" } : SHEET_KINDS[kind],
        bal = (value) => (value > 0 ? "له " + value : value < 0 ? "عليه " + -value : "0");
      const aoa = [
        [brandStore.current.name],
        ...(brandStore.current.desc ? [[brandStore.current.desc]] : []),
        [info.name + " للعمال"],
        [
          kind === "week"
            ? "من الجمعة " + dayMonthYear(sheet.start) + " إلى الخميس " + dayMonthYear(sheet.end)
            : kind === "custom"
              ? info.label(sheet)
              : info.label(sheet) + " (من " + dayMonthYear(sheet.start) + " إلى " + dayMonthYear(sheet.end) + ")",
        ],
        [],
        ["#", "العامل", "الرصيد السابق", "أُضيف لرصيده", "صُرف له", "الرصيد النهائي"],
        ...sheet.rows.map((row, i) => [i + 1, row.name, bal(row.previous), row.added, row.paid, bal(row.final)]),
        ["", "الإجمالي", "", sheet.totals.added, sheet.totals.paid, ""],
        [],
        ["", "مستحقات العمال (لهم)", sheet.totals.owedToWorkers],
        ["", "مستحقاتنا منهم (عليهم)", sheet.totals.owedByWorkers],
      ];
      const worksheet = XLSX.utils.aoa_to_sheet(aoa);
      worksheet["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 16 }];
      worksheet["!merges"] = (brandStore.current.desc ? [0, 1, 2, 3] : [0, 1, 2]).map((item) => ({
        s: { r: item, c: 0 },
        e: { r: item, c: 5 },
      }));
      const workbook = XLSX.utils.book_new();
      workbook.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(workbook, worksheet, info.name);
      XLSX.writeFile(
        workbook,
        info.name.replace(" ", "-") +
          "-للعمال-" +
          (kind === "week"
            ? sheet.start
            : kind === "custom"
              ? sheet.start + (sheet.start === sheet.end ? "" : "_" + sheet.end)
              : kind === "month"
                ? sheet.start.slice(0, 7)
                : sheet.start.slice(0, 4)) +
          ".xlsx",
      );
    }

    function WorkersSheetDialog({ kind, workers, attendance, onClose }) {
      const domain = FD.workers,
        info = SHEET_KINDS[kind],
        todayDate = today(),
        free = kind === "custom",
        cur = free ? todayDate : domain.sheetRange(kind, todayDate).start,
        [start, setStart] = useState(cur),
        [mode, setMode] = useState("day"),
        [span, setSpan] = useState({ from: todayDate.slice(0, 7) + "-01", to: todayDate }),
        /* تاريخان معكوسان يُرتَّبان تلقائيًا كما في تقرير الفترة */
        range = !free
          ? { from: start, to: domain.sheetRange(kind, start).end }
          : mode === "day"
            ? { from: start, to: start }
            : FD.period.rangeOf("custom", todayDate, span),
        sheet = useMemo(() => domain.periodSheet(workers, range.from, range.to, attendance), [workers, range.from, range.to, attendance]),
        shift = (step) => setStart(free ? domain.addDays(start, step) : domain.shiftSheet(kind, start, step)),
        nav = { prev: free ? "اليوم السابق" : info.prev, next: free ? "اليوم التالي" : info.next },
        dateBox = (label, value, set) =>
          h(
            formKit.Field,
            { label },
            h(TextInput, { type: "date", value, "aria-label": label, onChange: (ev) => ev.target.value && set(ev.target.value) }),
          ),
        cell = (value) =>
          value > 0
            ? h("span", { style: { color: "var(--success)", fontWeight: 700 } }, "له ", formatNumber(value))
            : value < 0
              ? h("span", { style: { color: "var(--danger)", fontWeight: 700 } }, "عليه ", formatNumber(-value))
              : h("span", { style: { color: "var(--text-muted)" } }, "—"),
        headStyle = {
          padding: "8px 6px",
          fontSize: 12,
          color: "var(--text-muted)",
          fontWeight: 600,
          textAlign: "center",
          whiteSpace: "nowrap",
        },
        cellStyle = { padding: "8px 6px", fontSize: 13, textAlign: "center", borderTop: "1px solid var(--divider)", whiteSpace: "nowrap" };
      return h(
        Modal,
        { title: info.name + " للعمال", onClose, wide: true },
        h(
          "div",
          { className: "flex flex-col gap-4" },
          h(
            "div",
            { className: "flex items-center justify-between flex-wrap gap-3" },
            free &&
              h(
                "div",
                { className: "seg", role: "group", "aria-label": "نوع الكشف" },
                [
                  ["day", "يوم معيّن"],
                  ["span", "فترة معيّنة"],
                ].map(([key, label]) =>
                  h(
                    "button",
                    {
                      key,
                      type: "button",
                      className: "seg-btn" + (mode === key ? " is-active" : ""),
                      "aria-pressed": mode === key,
                      onClick: () => setMode(key),
                    },
                    label,
                  ),
                ),
              ),
            (!free || mode === "day") &&
              h(
                "div",
                { className: "month-nav" },
                h(
                  "button",
                  { type: "button", onClick: () => shift(-1), "aria-label": nav.prev },
                  h(Icon, { name: "arrowRight", size: 16 }),
                ),
                h("span", { style: { minWidth: kind === "week" || free ? 190 : 130 } }, info.label(sheet)),
                h(
                  "button",
                  { type: "button", onClick: () => shift(1), "aria-label": nav.next },
                  h(Icon, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } }),
                ),
              ),
            !free && start !== cur && h("button", { type: "button", className: "dash-chip", onClick: () => setStart(cur) }, info.now),
          ),
          free &&
            (mode === "day"
              ? h(formKit.When, { label: "اليوم", value: start, onChange: (value) => value && setStart(value) })
              : h(
                  "div",
                  { className: "sheet-span" },
                  dateBox("من تاريخ", span.from, (value) => setSpan({ ...span, from: value })),
                  dateBox("إلى تاريخ", span.to, (value) => setSpan({ ...span, to: value })),
                )),
          h(
            "div",
            { className: "stat-grid" },
            h(StatCard, {
              icon: "trendUp",
              label: "مستحقات العمال في نهاية " + (free && mode === "day" ? "اليوم" : info.unit),
              value: formatNumber(sheet.totals.owedToWorkers),
              accent: "var(--success)",
            }),
            h(StatCard, {
              icon: "trendDown",
              label: "مستحقاتنا منهم",
              value: formatNumber(sheet.totals.owedByWorkers),
              accent: "var(--danger)",
            }),
          ),
          h(
            "div",
            { className: "rounded-xl border overflow-x-auto", style: { borderColor: "var(--card-border)" } },
            h(
              "table",
              { className: "sheet-table w-full", style: { borderCollapse: "collapse" } },
              h(
                "thead",
                null,
                h(
                  "tr",
                  { style: { background: "var(--divider)" } },
                  ["العامل", "الرصيد السابق", "أُضيف لرصيده", "صُرف له", "الرصيد النهائي"].map((item) =>
                    h("th", { key: item, style: headStyle }, item),
                  ),
                ),
              ),
              h(
                "tbody",
                null,
                sheet.rows.length === 0
                  ? h("tr", null, h("td", { colSpan: 5, style: cellStyle }, "لا يوجد عمال مسجّلون"))
                  : sheet.rows.map((row) =>
                      h(
                        "tr",
                        { key: row.id },
                        h("td", { style: { ...cellStyle, textAlign: "start", fontWeight: 700, color: "var(--text-strong)" } }, row.name),
                        h("td", { style: cellStyle }, cell(row.previous)),
                        h("td", { style: cellStyle }, row.added ? formatNumber(row.added) : "—"),
                        h("td", { style: cellStyle }, row.paid ? formatNumber(row.paid) : "—"),
                        h("td", { style: cellStyle }, cell(row.final)),
                      ),
                    ),
                sheet.rows.length > 0 &&
                  h(
                    "tr",
                    { style: { background: "var(--divider)", fontWeight: 800 } },
                    h("td", { style: { ...cellStyle, textAlign: "start" } }, "الإجمالي"),
                    h("td", { style: cellStyle }),
                    h("td", { style: cellStyle }, formatNumber(sheet.totals.added)),
                    h("td", { style: cellStyle }, formatNumber(sheet.totals.paid)),
                    h("td", { style: cellStyle }),
                  ),
              ),
            ),
          ),
          h(
            "div",
            { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" },
            h(
              PrimaryButton,
              { onClick: () => printWorkersSheet(kind, sheet), full: true },
              h(Icon, { name: "printer", size: 16 }),
              " طباعة الكشف / حفظ PDF",
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => exportWorkersSheet(kind, sheet),
                className: "inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium border transition",
                style: { borderColor: "var(--accent)", color: "var(--accent)", background: "var(--card-bg)" },
              },
              h(Icon, { name: "download", size: 16 }),
              " تنزيل Excel",
            ),
          ),
        ),
      );
    }

    return { SHEET_KINDS, WorkersSheetDialog };
  };
})();
