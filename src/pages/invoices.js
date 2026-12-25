/* الفواتير. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.invoices = ({
    React,
    FD,
    ConfirmInline,
    EmptyState,
    Icon,
    InvoiceForm,
    Modal,
    MonthNav,
    PageHead,
    Pager,
    PrimaryButton,
    StatCard,
    Tabs,
    TextInput,
    TypeBars,
    useOpenRequest,
    usePaged,
    Highlight,
    FilterChips,
    ViewToggle,
    useStoredView,
    useSort,
    SortHead,
    useMedia,
  }) => {
    const { useState, useMemo } = React,
      useDeferredValue = React.useDeferredValue || ((value) => value);
    const h = React.createElement;
    const { round3, monthKey, normalizeName, searchKey } = FD.money;
    const { today, monthLabel, dayMonthYear } = FD.dates;
    const { formatNumber, signedNumber } = FD.text;
    const { paidInvoicesForMonth, supplierStatement } = FD.suppliers;
    const { withTransaction } = FD.records;

    function InvoicesPage({ types, onAddType, typeRecord, invoices, projects, suppliers, transact, remove, openReq, onOpened }) {
      const [creating, setCreating] = useState(false),
        [editing, setEditing] = useState(null),
        [type, setType] = useState("الكل"),
        [supplierQuery, setSupplierQuery] = useState(""),
        [numberQuery, setNumberQuery] = useState(""),
        [month, setMonth] = useState(""),
        [view, setView] = useState("all"),
        [sumMonth, setSumMonth] = useState(() => monthKey(today())),
        [detailTab, setDetailTab] = useState("info"),
        [invoiceToDelete, setInvoiceToDelete] = useState(null),
        [openId, setOpenId] = useState(null),
        /* البحث يُطبَّق بعد رسم الحرف المكتوب: الحقل يبقى سريعًا والقائمة تلحق به */
        deferredSupplier = useDeferredValue(supplierQuery),
        deferredNumber = useDeferredValue(numberQuery),
        supplierNeedle = searchKey(deferredSupplier),
        _opened = useOpenRequest(openReq, ["invoice"], setOpenId, onOpened),
        colorMap = useMemo(() => FD.suppliers.supplierColorMap(invoices), [invoices]),
        supplierColor = (name) => {
          const index = FD.suppliers.supplierColorIndex(name, colorMap);
          return index >= 0 ? "var(--sup-" + index + ")" : "var(--divider)";
        },
        supplierNames = useMemo(() => {
          const seen = new Map();
          invoices.forEach((invoice) => {
            const key = normalizeName(invoice.supplierName);
            if (key && !seen.has(key)) seen.set(key, invoice.supplierName);
          });
          return [...seen.values()].sort(
            (left, right) => FD.suppliers.supplierColorIndex(left, colorMap) - FD.suppliers.supplierColorIndex(right, colorMap),
          );
        }, [invoices, colorMap]),
        numberNeedle = searchKey(deferredNumber),
        /* مفاتيح البحث تُحسب مرة لكل فاتورة، لا مع كل حرف */
        searching = !!(supplierNeedle || numberNeedle),
        searchIndex = useMemo(() => {
          /* لا يُبنى إلا عند أول بحث، فلا يتأخر فتح القسم */
          if (!searching) return null;
          const index = new Map();
          invoices.forEach((invoice) => index.set(invoice.id, [searchKey(invoice.supplierName), searchKey(invoice.invoiceNumber)]));
          return index;
        }, [invoices, searching]),
        /* المتبقي لكل فاتورة آجلة من كشوف حساب الموردين */
        debtRows = useMemo(() => {
          const byInvoice = new Map();
          suppliers.forEach((supplier) => supplierStatement(supplier, invoices).rows.forEach((row) => byInvoice.set(row.invoice.id, row)));
          return byInvoice;
        }, [suppliers, invoices]),
        /* الترتيب بالأحدث لا يتغير مع البحث: يُحسب مرة لكل تغيير في الفواتير */
        byDate = useMemo(
          () =>
            [...invoices].sort(
              (left, right) => (right.date || "").localeCompare(left.date || "") || String(right.id).localeCompare(String(left.id)),
            ),
          [invoices],
        ),
        sorted = useMemo(
          () =>
            byDate.filter((invoice) => {
              const keys = (searchIndex && searchIndex.get(invoice.id)) || ["", ""],
                matchesType = type === "الكل" || invoice.type === type,
                matchesMonth = !month || monthKey(invoice.date) === month,
                matchesSupplier = !supplierNeedle || keys[0].includes(supplierNeedle),
                matchesNumber = !numberNeedle || keys[1].includes(numberNeedle);
              return (
                (view !== "open" || (debtRows.get(invoice.id) || {}).remaining > 0) &&
                matchesType &&
                matchesMonth &&
                matchesSupplier &&
                matchesNumber
              );
            }),
          [byDate, searchIndex, type, month, supplierNeedle, numberNeedle, view, debtRows],
        ),
        filtered = sorted,
        /* عدد الفواتير لكل نوع، بعد البحث والشهر وحالة السداد */
        typeCounts = useMemo(() => {
          const counts = { الكل: 0 };
          byDate.forEach((invoice) => {
            const keys = (searchIndex && searchIndex.get(invoice.id)) || ["", ""];
            if (month && monthKey(invoice.date) !== month) return;
            if (supplierNeedle && !keys[0].includes(supplierNeedle)) return;
            if (numberNeedle && !keys[1].includes(numberNeedle)) return;
            if (view === "open" && !((debtRows.get(invoice.id) || {}).remaining > 0)) return;
            counts.الكل++;
            counts[invoice.type] = (counts[invoice.type] || 0) + 1;
          });
          return counts;
        }, [byDate, searchIndex, month, supplierNeedle, numberNeedle, view, debtRows]),
        /* الجدول على الشاشات العريضة فقط، وترتيبه بالضغط على عنوان العمود */
        wide = useMedia("(min-width: 900px)"),
        [layout, setLayout] = useStoredView("invoices"),
        asTable = wide && layout === "table",
        [sort, toggleSort] = useSort({ key: "date", dir: -1 }),
        ordered = useMemo(() => {
          if (!asTable || (sort.key === "date" && sort.dir === -1)) return sorted;
          const value = {
            date: (item) => item.date || "",
            supplier: (item) => item.supplierName || "",
            number: (item) => String(item.invoiceNumber || ""),
            type: (item) => item.type || "",
            amount: (item) => Number(item.amount || 0),
          }[sort.key];
          return [...sorted].sort((a, b) => {
            const x = value(a),
              y = value(b);
            return (typeof x === "number" ? x - y : String(x).localeCompare(String(y), "ar", { numeric: true })) * sort.dir;
          });
        }, [sorted, sort, asTable]),
        filteredTotal = useMemo(() => filtered.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0), [filtered]),
        pager = usePaged(ordered, asTable ? 25 : 12, [view, type, deferredSupplier, deferredNumber, month, asTable, sort.key, sort.dir].join("|")),
        statMonth = sumMonth,
        monthStats = useMemo(() => {
          const monthInvoices = invoices.filter((invoice) => monthKey(invoice.date) === statMonth);
          return {
            monthInvoices,
            monthTotal: monthInvoices.reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
            byType: FD.types.totals("invoices", typeRecord, monthInvoices),
            monthDebtCount: monthInvoices.filter((item) => item.debtTransactionId).length,
            paidThisMonth: paidInvoicesForMonth(invoices, suppliers, statMonth),
          };
        }, [invoices, suppliers, statMonth, typeRecord]),
        { monthInvoices, monthTotal, byType, monthDebtCount, paidThisMonth } = monthStats,
        debtTotals = useMemo(() => {
          const rows = [...debtRows.values()];
          return {
            debtLeft: rows.reduce((sum, item) => round3(sum + Number(item.remaining || 0)), 0),
            debtOpen: rows.filter((item) => item.remaining > 0).length,
          };
        }, [debtRows]),
        { debtLeft, debtOpen } = debtTotals,
        detail = openId ? invoices.find((invoice) => invoice.id === openId) : null,
        payPill = (invoice) => {
          if (!invoice.debtTransactionId) return { cls: "pill-good", text: "نقدية" };
          const row = debtRows.get(invoice.id);
          if (row && row.remaining > 0) return { cls: "pill-bad", text: "آجلة · باقي " + formatNumber(row.remaining) };
          return { cls: "pill-good", text: "آجلة · مسددة" };
        },
        deleteInvoice = async (invoice) => {
          const upserts = [],
            deletes = [{ collection: "invoices", id: invoice.id }];
          if (invoice.supplierId && invoice.debtTransactionId) {
            const supplier = suppliers.find((supplier) => supplier.id === invoice.supplierId);
            if (supplier) {
              upserts.push({
                collection: "suppliers",
                record: { ...supplier, transactions: (supplier.transactions || []).filter((tx) => tx.id !== invoice.debtTransactionId) },
              });
            }
          }
          await transact({ upserts, deletes });
        },
        saveInvoice = async (next) => {
          /* تنبيه عند تكرار رقم الفاتورة لنفس المورد (خطأ إدخال شائع) */
          const number = normalizeName(next.invoiceNumber);
          if (number) {
            const dup = invoices.find(
              (invoice) =>
                invoice.id !== next.id &&
                normalizeName(invoice.invoiceNumber) === number &&
                ((next.supplierId && invoice.supplierId === next.supplierId) ||
                  normalizeName(invoice.supplierName) === normalizeName(next.supplierName)),
            );
            if (
              dup &&
              !window.confirm(
                "يوجد فاتورة أخرى للمورد «" +
                  (next.supplierName || "") +
                  "» بنفس الرقم #" +
                  next.invoiceNumber +
                  " بتاريخ " +
                  dayMonthYear(dup.date) +
                  " وبمبلغ " +
                  formatNumber(dup.amount) +
                  ".\nهل تريد حفظ هذه الفاتورة رغم ذلك؟",
              )
            )
              return false;
          }
          const upserts = [{ collection: "invoices", record: next }];
          if (
            editing != null &&
            editing.supplierId &&
            editing.debtTransactionId &&
            (editing.supplierId !== next.supplierId || !next.debtTransactionId)
          ) {
            const previousSupplier = suppliers.find((supplier) => supplier.id === editing.supplierId);
            if (previousSupplier) {
              upserts.push({
                collection: "suppliers",
                record: {
                  ...previousSupplier,
                  transactions: (previousSupplier.transactions || []).filter((tx) => tx.id !== editing.debtTransactionId),
                },
              });
            }
          }
          if (next.supplierId && next.debtTransactionId) {
            const supplier = suppliers.find((supplier) => supplier.id === next.supplierId);
            if (supplier) {
              const debt = {
                  id: next.debtTransactionId,
                  date: next.date,
                  type: "debit",
                  amount: next.amount,
                  note: "فاتورة " + (next.invoiceNumber ? "#" + next.invoiceNumber : next.type),
                },
                supplierRecord =
                  upserts.find((item) => item.collection === "suppliers" && item.record.id === supplier.id)?.record || supplier;
              upserts.push({ collection: "suppliers", record: withTransaction(supplierRecord, debt) });
            }
          }
          const saved = await transact({ upserts }, { retry: false });
          if (saved) {
            setEditing(null);
          }
          return saved;
        };
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          PageHead,
          { title: "الفواتير", sub: "مواد خام، مواد بناء، كهرباء وغيرها — مع تفاصيل البنود" },
          h(PrimaryButton, { fab: true, onClick: () => setCreating(true) }, h(Icon, { name: "plus", size: 16 }), " فاتورة جديدة"),
        ),
        h(Tabs, {
          label: "أقسام الفواتير",
          value: view,
          onChange: setView,
          tabs: [
            { key: "all", label: "كل الفواتير", icon: "receipt", count: invoices.length },
            { key: "open", label: "غير المسددة", icon: "alert", count: debtOpen },
            { key: "sum", label: "الملخص", icon: "barChart" },
          ],
        }),
        view === "sum" &&
          h(
            React.Fragment,
            null,
            h(MonthNav, { value: statMonth, onChange: setSumMonth }),
            h(
              "div",
              { className: "stat-grid cols-4" },
              h(StatCard, {
                icon: "receipt",
                label: "فواتير " + monthLabel(statMonth),
                value: formatNumber(monthTotal),
                sub: monthInvoices.length + " فاتورة",
                accent: "var(--accent)",
              }),
              h(StatCard, {
                icon: "alert",
                label: "الفواتير الآجلة",
                value: formatNumber(debtLeft),
                sub: debtOpen ? debtOpen + " فاتورة غير مسددة" : "كل الفواتير الآجلة مسددة",
                accent: "var(--danger)",
              }),
              h(StatCard, {
                icon: "check",
                label: "الفواتير المدفوعة",
                value: formatNumber(paidThisMonth),
                sub: "نقدية + سداد الموردين في الشهر",
                accent: "var(--success)",
              }),
              h(StatCard, {
                icon: "barChart",
                label: "عدد الفواتير",
                value: monthInvoices.length,
                sub: monthInvoices.length - monthDebtCount + " نقدية · " + monthDebtCount + " آجلة",
                accent: "var(--progress-fg)",
              }),
            ),
            h(
              "div",
              { className: "ui-card rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
              h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "حسب النوع"),
              byType.length ? h(TypeBars, { rows: byType }) : h(EmptyState, { icon: "receipt", title: "لا توجد فواتير في هذا الشهر" }),
            ),
          ),
        view !== "sum" &&
          h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "list-toolbar flex items-center gap-3 flex-wrap" },
              h(FilterChips, {
                label: "نوع الفاتورة",
                value: type,
                onChange: setType,
                options: ["الكل", ...types].map((item) => ({ key: item, count: typeCounts[item] || 0 })),
              }),
              h(
                "div",
                { className: "relative min-w-[180px] flex-1" },
                h(
                  "span",
                  { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } },
                  h(Icon, { name: "search", size: 15 }),
                ),
                h(TextInput, {
                  value: supplierQuery,
                  onChange: (ev) => setSupplierQuery(ev.target.value),
                  placeholder: "بحث باسم المورد...",
                  className: "pr-9",
                }),
              ),
              h(
                "div",
                { className: "relative min-w-[150px] flex-1" },
                h("span", { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } }, "#"),
                h(TextInput, {
                  value: numberQuery,
                  onChange: (ev) => setNumberQuery(ev.target.value),
                  placeholder: "بحث برقم الفاتورة...",
                  className: "pr-8",
                }),
              ),
              h(
                "div",
                { className: "min-w-[150px] flex-1" },
                h(TextInput, {
                  type: "month",
                  value: month,
                  onChange: (ev) => setMonth(ev.target.value),
                  "aria-label": "فلترة الفواتير حسب الشهر",
                }),
              ),
              h(
                "div",
                { className: "mr-auto rounded-lg px-4 py-2 text-sm", style: { background: "var(--divider)" } },
                h("span", { className: "ml-1", style: { color: "var(--text-muted)" } }, "الإجمالي:"),
                h("span", { className: "font-bold", style: { color: "var(--text-strong)" } }, formatNumber(filteredTotal)),
              ),
              wide && h(ViewToggle, { value: layout, onChange: setLayout }),
            ),
            supplierNames.length > 1 &&
              h(
                "div",
                { className: "sup-legend", role: "group", "aria-label": "ألوان الموردين" },
                supplierNames.map((name) =>
                  h(
                    "button",
                    {
                      key: name,
                      type: "button",
                      className: "sup-chip" + (searchKey(name) === supplierNeedle ? " is-active" : ""),
                      style: { "--sup": supplierColor(name) },
                      title: "عرض فواتير هذا المورد فقط",
                      onClick: () => setSupplierQuery(searchKey(name) === supplierNeedle ? "" : name),
                    },
                    h("i", null),
                    name,
                  ),
                ),
              ),
            sorted.length === 0
              ? h(EmptyState, {
                  icon: "receipt",
                  title: invoices.length ? "لا توجد فواتير مطابقة" : "لا توجد فواتير",
                  sub: invoices.length ? "جرّب تصفية أخرى" : "أضف أول فاتورة لتبدأ",
                  action: invoices.length
                    ? { label: "مسح التصفية", run: () => (setType("الكل"), setSupplierQuery(""), setNumberQuery(""), setMonth("")) }
                    : { label: "فاتورة جديدة", icon: "plus", run: () => setCreating(true) },
                })
              : h(
                  React.Fragment,
                  null,
                  asTable &&
                    h(
                      "div",
                      { ref: pager.anchor, className: "data-table-wrap" },
                      h(
                        "table",
                        { className: "data-table" },
                        h(
                          "thead",
                          null,
                          h(
                            "tr",
                            null,
                            h(SortHead, { label: "التاريخ", k: "date", sort, onSort: toggleSort }),
                            h(SortHead, { label: "المورّد", k: "supplier", sort, onSort: toggleSort }),
                            h(SortHead, { label: "الرقم", k: "number", sort, onSort: toggleSort }),
                            h(SortHead, { label: "النوع", k: "type", sort, onSort: toggleSort }),
                            h("th", null, "الدفع"),
                            h(SortHead, { label: "المبلغ", k: "amount", sort, onSort: toggleSort, num: true }),
                          ),
                        ),
                        h(
                          "tbody",
                          null,
                          pager.items.map((item) => {
                            const pill = payPill(item),
                              open = () => (setDetailTab("info"), setOpenId(item.id));
                            return h(
                              "tr",
                              {
                                key: item.id,
                                tabIndex: 0,
                                style: { "--edge": supplierColor(item.supplierName) },
                                onClick: open,
                                onKeyDown: (ev) => (ev.key === "Enter" || ev.key === " ") && (ev.preventDefault(), open()),
                              },
                              h("td", { className: "td-date" }, dayMonthYear(item.date)),
                              h("td", { className: "td-strong" }, h(Highlight, { text: item.supplierName || "بدون اسم مورّد", needle: supplierNeedle })),
                              h("td", null, item.invoiceNumber ? h(Highlight, { text: "#" + item.invoiceNumber, needle: numberNeedle }) : "—"),
                              h("td", null, h("span", { className: "pill pill-warn" }, item.type)),
                              h("td", null, h("span", { className: "pill " + pill.cls }, pill.text)),
                              h("td", { className: "is-num td-strong" }, formatNumber(item.amount)),
                            );
                          }),
                        ),
                      ),
                    ),
                  !asTable && h(
                    "div",
                    { ref: pager.anchor, className: "list-grid" },
                    pager.items.map((item) => {
                      const pill = payPill(item),
                        project = item.projectId ? projects.find((project) => project.id === item.projectId)?.customerName || "" : "";
                      return h(
                        "button",
                        {
                          key: item.id,
                          type: "button",
                          className: "item-card",
                          style: { "--edge": supplierColor(item.supplierName) },
                          onClick: () => (setDetailTab("info"), setOpenId(item.id)),
                        },
                        h(
                          "div",
                          { className: "item-card-top" },
                          h(
                            "div",
                            { className: "min-w-0" },
                            h("div", { className: "item-card-title" }, h(Highlight, { text: item.supplierName || "بدون اسم مورّد", needle: supplierNeedle })),
                            h(
                              "div",
                              { className: "item-card-sub mt-1" },
                              h(Icon, { name: "calendar", size: 12 }),
                              dayMonthYear(item.date),
                              item.invoiceNumber ? h(React.Fragment, null, " · ", h(Highlight, { text: "#" + item.invoiceNumber, needle: numberNeedle })) : "",
                            ),
                          ),
                          h("span", { className: "pill pill-warn" }, item.type),
                        ),
                        h("div", { className: "item-card-amount" }, formatNumber(item.amount)),
                        h(
                          "div",
                          { className: "item-card-foot" },
                          h("span", { className: "pill " + pill.cls }, pill.text),
                          h(
                            "span",
                            { className: "truncate" },
                            project ? project : "",
                            project && (item.items || []).length ? " · " : "",
                            (item.items || []).length ? item.items.length + " بند" : "",
                          ),
                        ),
                      );
                    }),
                  ),
                  h(Pager, { pg: pager, unit: "فاتورة" }),
                ),
          ),
        detail &&
          (() => {
            const invoice = detail,
              pill = payPill(invoice),
              project = invoice.projectId ? (projects.find((project) => project.id === invoice.projectId) || {}).customerName || "" : "",
              row = debtRows.get(invoice.id),
              info = (label, val) =>
                val || val === 0
                  ? h(
                      "div",
                      {
                        className: "flex items-center justify-between gap-3 text-sm py-1.5",
                        style: { borderBottom: "1px dashed var(--divider)" },
                      },
                      h("span", { style: { color: "var(--text-muted)" } }, label),
                      h("span", { className: "font-medium", style: { color: "var(--text-strong)" } }, val),
                    )
                  : null;
            return h(
              Modal,
              {
                title: "تفاصيل الفاتورة",
                onClose: () => {
                  setOpenId(null);
                  setInvoiceToDelete(null);
                },
              },
              h(
                "div",
                { className: "flex flex-col gap-3" },
                h(
                  "div",
                  { className: "item-card", style: { "--edge": supplierColor(invoice.supplierName), boxShadow: "none" } },
                  h(
                    "div",
                    { className: "item-card-top" },
                    h("div", { className: "item-card-title" }, invoice.supplierName || "بدون اسم مورّد"),
                    h("span", { className: "pill " + pill.cls }, pill.text),
                  ),
                  h("div", { className: "item-card-amount" }, formatNumber(invoice.amount)),
                ),
                (invoice.items || []).length > 0 &&
                  h(Tabs, {
                    label: "أقسام الفاتورة",
                    value: detailTab,
                    onChange: setDetailTab,
                    tabs: [
                      { key: "info", label: "البيانات", icon: "receipt" },
                      { key: "items", label: "البنود", icon: "package", count: invoice.items.length },
                    ],
                  }),
                (detailTab === "info" || !(invoice.items || []).length) &&
                  h(
                    React.Fragment,
                    null,
                    h(
                      "div",
                      null,
                      info("النوع", invoice.type),
                      info("التاريخ", dayMonthYear(invoice.date)),
                      info("رقم الفاتورة", invoice.invoiceNumber ? "#" + invoice.invoiceNumber : ""),
                      info("المشروع", project),
                      row ? info("المسدد", formatNumber(row.paid)) : null,
                      row ? info("المتبقي", formatNumber(row.remaining)) : null,
                    ),
                    invoice.description && h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, invoice.description),
                    Number(invoice.discountAmount || 0) > 0 &&
                      h(
                        "div",
                        {
                          className: "rounded-lg px-3 py-2 text-xs flex flex-wrap gap-x-4 gap-y-1",
                          style: { background: "var(--divider)", color: "var(--text-body)" },
                        },
                        h(
                          "span",
                          null,
                          "الإجمالي قبل الخصم: ",
                          formatNumber(invoice.grossAmount ?? Number(invoice.amount || 0) + Number(invoice.discountAmount || 0)),
                        ),
                        h("span", { style: { color: "var(--warning)" } }, "الخصم: ", signedNumber(false, invoice.discountAmount)),
                        h("strong", { style: { color: "var(--text-strong)" } }, "الصافي: ", formatNumber(invoice.amount)),
                      ),
                  ),
                detailTab === "items" &&
                  (invoice.items || []).length > 0 &&
                  h(
                    "div",
                    { className: "rounded-lg p-2.5 flex flex-col gap-1", style: { background: "var(--divider)" } },
                    invoice.items.map((item, i) =>
                      h(
                        "div",
                        { key: i, className: "flex items-center justify-between text-xs", style: { color: "var(--text-body)" } },
                        h(
                          "span",
                          null,
                          item.name,
                          " ",
                          item.quantity ? `(${formatNumber(item.quantity)} ${item.unit || ""} × ${formatNumber(item.unitPrice)})` : "",
                        ),
                        h("span", { className: "font-medium" }, formatNumber(item.total)),
                      ),
                    ),
                  ),
                h(
                  "div",
                  { className: "flex items-center justify-end gap-3 pt-2" },
                  invoiceToDelete === invoice.id
                    ? h(ConfirmInline, {
                        onConfirm: () => {
                          deleteInvoice(invoice);
                          setInvoiceToDelete(null);
                          setOpenId(null);
                        },
                        onCancel: () => setInvoiceToDelete(null),
                      })
                    : h(
                        React.Fragment,
                        null,
                        h(
                          "button",
                          {
                            type: "button",
                            onClick: () => setInvoiceToDelete(invoice.id),
                            className: "text-sm flex items-center gap-1 px-3 py-2 rounded-lg",
                            style: { color: "var(--danger)" },
                          },
                          h(Icon, { name: "trash", size: 14 }),
                          " حذف",
                        ),
                        h(
                          PrimaryButton,
                          {
                            onClick: () => {
                              setOpenId(null);
                              setEditing(invoice);
                            },
                          },
                          "تعديل الفاتورة",
                        ),
                      ),
                ),
              ),
            );
          })(),
        creating &&
          h(
            Modal,
            {
              title: "فاتورة جديدة",
              sub: "المورّد والمبلغ يكفيان، والبنود المفصّلة اختيارية",
              icon: "receipt",
              form: true,
              onClose: () => setCreating(false),
              wide: true,
            },
            h(InvoiceForm, {
              types,
              onAddType,
              projects,
              suppliers,
              onAdd: async (invoice) => {
                if (await saveInvoice(invoice)) {
                  setCreating(false);
                }
              },
            }),
          ),
        editing &&
          h(
            Modal,
            { title: "تعديل الفاتورة", icon: "receipt", form: true, onClose: () => setEditing(null), wide: true },
            h(InvoiceForm, { types, onAddType, initialInvoice: editing, projects, suppliers, onAdd: saveInvoice }),
          ),
      );
    }

    return { InvoicesPage };
  };
})();
