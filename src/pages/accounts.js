/* الحسابات والديون: العملاء والموردون، وفحص ربط السجلات. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.accounts = ({
    React,
    FD,
    Badge,
    ContactCard,
    ContactForm,
    EmptyState,
    Icon,
    ImportButton,
    Modal,
    PageHead,
    Pager,
    PrimaryButton,
    SumLine,
    Tabs,
    useLock,
    useOpenRequest,
    usePaged,
    Highlight,
  }) => {
    const { useState, useMemo } = React,
      useDeferredValue = React.useDeferredValue || ((value) => value);
    const h = React.createElement;
    const { formatNumber } = FD.text;
    const { projectCost, ledgerBalance, customerProjects, customerOutstanding } = FD.projects;
    const { supplierStatement } = FD.suppliers;
    const { round3, searchKey } = FD.money;

    /* فحص ربط المشاريع والواردات بالعملاء. لا يظهر إلا عند وجود خلل، ويعرض كل سجل قبل ربطه، ولا يُصلح إلا المحدد.
   الإخفاء محفوظ في هذا المتصفح لما ظهر فقط: أي ملاحظة جديدة تعيد التنبيه. */
    const LINK_HIDE_KEY = "factory_links_hidden";

    function LinkCheck({ customers, projects, income, transact, onOpenProject }) {
      const result = useMemo(() => FD.links.check(customers, projects, income), [customers, projects, income]),
        [open, setOpen] = useState(false),
        [skip, setSkip] = useState([]),
        [hidden, setHidden] = useState(() => {
          try {
            const saved = JSON.parse(localStorage.getItem(LINK_HIDE_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
          } catch {
            return [];
          }
        }),
        hide = (keys) => {
          setHidden(keys);
          try {
            localStorage.setItem(LINK_HIDE_KEY, JSON.stringify(keys));
          } catch {}
        },
        picked = result.fixes.filter((item) => !skip.includes(item.record.id)),
        [fix, busy] = useLock(() =>
          transact(
            { upserts: picked.map(({ collection, record }) => ({ collection, record })) },
            { retry: false, undo: "رُبط " + picked.length + " سجل بعميله" },
          ),
        );
      if (!result.count) return null;
      if (result.keys.every((key) => hidden.includes(key)))
        return h(
          "button",
          { type: "button", className: "link-mini", onClick: () => hide([]) },
          h(Icon, { name: "alert", size: 14 }),
          result.count,
          " سجل يحتاج مراجعة الربط",
          h("b", null, "إظهار"),
        );
      const what = { link: "مشروع غير مربوط", name: "مشروع باسم قديم", income: "وارد غير مربوط" };
      return h(
        "section",
        { className: "link-check", "aria-label": "فحص الربط" },
        h(
          "header",
          null,
          h(Icon, { name: "alert", size: 18 }),
          h("b", null, "سجلات تحتاج ربطًا بعملائها"),
          result.lostAmount > 0 && h("span", null, "خارج حساب المستحقات: ", h("strong", null, formatNumber(result.lostAmount))),
          h("button", { type: "button", className: "fk-change", onClick: () => hide(result.keys) }, "إخفاء"),
        ),
        result.fixes.length > 0 &&
          h(
            "div",
            { className: "link-row" },
            h("span", null, result.fixes.length, " سجل يطابق اسمه عميلًا مسجّلًا"),
            h(
              "button",
              { type: "button", className: "fk-btn" + (open ? "" : " is-main"), "aria-expanded": open, onClick: () => setOpen(!open) },
              open ? "إغلاق القائمة" : "عرض السجلات",
            ),
          ),
        open &&
          result.fixes.length > 0 &&
          h(
            "div",
            { className: "link-list" },
            result.fixes.map((item) => {
              const record = item.record,
                selected = !skip.includes(record.id),
                info =
                  item.kind === "income"
                    ? [formatNumber(record.amount), FD.dates.dayMonthYear(record.date), record.description]
                    : [
                        record.location || "بدون موقع",
                        FD.dates.dayMonthYear(record.dateCreated),
                        formatNumber(projectCost(record)) !== "0" && "التكلفة " + formatNumber(projectCost(record)),
                      ];
              return h(
                "label",
                { key: item.kind + record.id, className: "link-item" + (selected ? "" : " is-off") },
                h("input", {
                  type: "checkbox",
                  checked: selected,
                  disabled: busy,
                  onChange: () => setSkip(selected ? skip.concat(record.id) : skip.filter((item) => item !== record.id)),
                }),
                h("span", { className: "link-what" }, h("b", null, what[item.kind]), h("small", null, info.filter(Boolean).join("، "))),
                h(
                  "span",
                  { className: "link-to" },
                  h("small", null, "المكتوب: ", item.from || "فارغ"),
                  h("b", null, "العميل: ", record.customerName),
                ),
              );
            }),
            h(
              "div",
              { className: "link-foot" },
              h(
                "button",
                { type: "button", className: "fk-btn is-main", disabled: busy || !picked.length, onClick: fix },
                busy ? "جارٍ الربط…" : "ربط المحدد (" + picked.length + ")",
              ),
            ),
          ),
        result.manual.map((item) =>
          h(
            "div",
            { key: item.id, className: "link-row" },
            h(
              "span",
              null,
              "مشروع «",
              item.name,
              "»",
              item.location ? " في " + item.location : "",
              " بلا عميل مسجّل",
              item.remaining > 0 ? "، وباقي عليه " + formatNumber(item.remaining) : "",
              ".",
            ),
            h("button", { type: "button", className: "fk-btn", onClick: () => onOpenProject(item.id) }, "اختيار العميل"),
          ),
        ),
        result.duplicates.map((item) =>
          h(
            "div",
            { key: item, className: "link-row" },
            h("span", null, "الاسم «", item, "» مسجّل لأكثر من عميل. غيّر أحد الاسمين حتى لا تختلط حساباتهما."),
          ),
        ),
      );
    }

    function ContactList({
      kind,
      label,
      single,
      icon,
      collection,
      data,
      invoices,
      upsert,
      transact,
      remove,
      projects,
      income,
      onOpenProject,
      onOpenInvoice,
      openReq,
      onOpened,
      rev = 0,
    }) {
      const [query, setQuery] = useState(""),
        [creating, setCreating] = useState(false),
        [openId, setOpenId] = useState(null),
        _opened = useOpenRequest(openReq, [kind.slice(0, -1)], setOpenId, onOpened),
        deferredQuery = useDeferredValue(query),
        needle = searchKey(deferredQuery),
        visible = useMemo(
          () =>
            data
              .filter((item) => !needle || searchKey(item.name + " " + (item.phone || "")).includes(needle))
              .sort((left, right) => String(left.name || "").localeCompare(String(right.name || ""), "ar")),
          [data, needle],
        ),
        pager = usePaged(visible, 12, deferredQuery),
        opened = data.find((item) => item.id === openId),
        openedProjects = kind === "customers" && opened ? customerProjects(opened, projects) : null,
        /* تغيير الاسم أو الهاتف ينتقل إلى السجلات المربوطة في العملية نفسها (src/domain/links.js) */
        saveContact = (contact, options) =>
          transact(
            {
              upserts: [
                { collection, record: contact },
                ...(!opened
                  ? []
                  : kind === "customers"
                    ? FD.links.customerSync(opened, contact, projects, income)
                    : FD.links.supplierSync(opened, contact, invoices)),
              ],
            },
            options,
          );
      return h(
        "div",
        { className: "flex flex-col gap-4" },
        h(
          "div",
          { className: "list-toolbar flex items-center gap-3 flex-wrap" },
          h(
            "div",
            { className: "relative flex-1 min-w-[180px]" },
            h(
              "span",
              { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } },
              h(Icon, { name: "search", size: 15 }),
            ),
            h("input", {
              value: query,
              onChange: (ev) => setQuery(ev.target.value),
              placeholder: `بحث بالاسم أو الهاتف بين ${label}...`,
              className: "fk-in pr-9 text-sm",
            }),
          ),
          h(ImportButton, { kind: collection, existing: data, transact }),
          h(PrimaryButton, { fab: true, onClick: () => setCreating(true) }, h(Icon, { name: "plus", size: 16 }), " إضافة ", single),
        ),
        kind === "customers" && h(LinkCheck, { customers: data, projects, income, transact, onOpenProject }),
        visible.length === 0
          ? h(EmptyState, {
              icon,
              title: query ? "لا توجد نتائج مطابقة" : `لا يوجد ${label} مسجّلون بعد`,
              action: query ? { label: "مسح البحث", run: () => setQuery("") } : { label: "إضافة " + single, icon: "plus", run: () => setCreating(true) },
            })
          : h(
              React.Fragment,
              null,
              h(
                "div",
                { ref: pager.anchor, className: "list-grid" },
                pager.items.map((item) => {
                  /* الموردون: نفس رصيد كشف الحساب المعروض داخل صفحة المورد ولوحة التحكم */
                  const statement = kind === "suppliers" ? supplierStatement(item, invoices) : null,
                    balance =
                      kind === "customers"
                        ? customerOutstanding(item, projects, income).total
                        : statement
                          ? statement.owed > 0
                            ? statement.owed
                            : -statement.credit
                          : ledgerBalance(item);
                  return h(
                    "button",
                    {
                      key: item.id,
                      type: "button",
                      onClick: () => setOpenId(item.id),
                      className: "item-card " + (balance > 0 ? "edge-bad" : balance < 0 ? "edge-good" : "edge-neutral"),
                    },
                    h(
                      "div",
                      { className: "flex items-center justify-between" },
                      h("div", { className: "font-semibold", style: { color: "var(--text-strong)" } }, h(Highlight, { text: item.name, needle })),
                      h(Icon, { name: icon, size: 16, color: "var(--text-muted)" }),
                    ),
                    item.phone &&
                      h(
                        "div",
                        { className: "text-xs flex items-center gap-1", style: { color: "var(--text-muted)" } },
                        h(Icon, { name: "phone", size: 11 }),
                        " ",
                        item.phone,
                      ),
                    h(
                      "div",
                      { className: "pt-2 border-t", style: { borderColor: "var(--divider)" } },
                      balance > 0 &&
                        h(
                          Badge,
                          { bg: "var(--warn-bg)", fg: "var(--danger)" },
                          kind === "suppliers" ? "علينا" : "عليه",
                          " ",
                          formatNumber(balance),
                        ),
                      balance < 0 &&
                        h(
                          Badge,
                          { bg: "var(--good-bg)", fg: "var(--success)" },
                          kind === "suppliers" ? "لنا" : "له",
                          " ",
                          formatNumber(-balance),
                        ),
                      balance === 0 && h(Badge, { bg: "var(--divider)", fg: "var(--text-muted)" }, "لا يوجد رصيد"),
                    ),
                  );
                }),
              ),
              h(Pager, { pg: pager, unit: single === "عميل" ? "عميل" : "مورد" }),
            ),
        creating &&
          h(
            Modal,
            { title: `إضافة ${single}`, icon, form: true, onClose: () => setCreating(false) },
            h(ContactForm, {
              single,
              existing: data,
              onAdd: (contact) => {
                upsert(collection, contact);
                setCreating(false);
              },
            }),
          ),
        opened &&
          h(ContactCard, {
            key: opened.id + "|" + rev,
            contact: opened,
            supplier: kind === "suppliers",
            icon,
            invoices,
            projects: openedProjects || [],
            income,
            existing: data.filter((item) => item.id !== opened.id),
            onClose: () => setOpenId(null),
            onSave: saveContact,
            onDelete: async () => (await remove(collection, opened.id, { retry: false })) && setOpenId(null),
            onApplyBatch: transact,
            onDeleteIncome: (id) => remove("income", id),
            onOpenProject,
            onOpenInvoice,
          }),
      );
    }

    function AccountsPage({
      sub,
      setSub,
      customers,
      suppliers,
      workers,
      invoices,
      upsert,
      transact,
      remove,
      projects,
      income,
      onOpenProject,
      onOpenInvoice,
      openReq,
      onOpened,
      rev = 0,
    }) {
      const kinds = {
          customers: { label: "عملاء", single: "عميل", icon: "users", collection: "customers", data: customers },
          suppliers: { label: "موردون", single: "مورد", icon: "briefcase", collection: "suppliers", data: suppliers },
        },
        activeKind = kinds[sub] ? sub : "customers",
        active = kinds[activeKind],
        customersTotal = useMemo(
          () => customers.reduce((sum, customer) => round3(sum + Math.max(0, customerOutstanding(customer, projects, income).total)), 0),
          [customers, projects, income],
        ),
        suppliersTotal = useMemo(
          () => suppliers.reduce((sum, supplier) => round3(sum + Math.max(0, supplierStatement(supplier, invoices).owed)), 0),
          [suppliers, invoices],
        );
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(PageHead, { title: "الحسابات والديون", sub: "العملاء والموردون — مع متابعة المستحقات" }),
        h(Tabs, {
          label: "أقسام الحسابات",
          value: activeKind,
          onChange: setSub,
          tabs: Object.entries(kinds).map(([key, info]) => ({ key, label: info.label, icon: info.icon, count: info.data.length })),
        }),
        h(SumLine, {
          items: [
            activeKind === "customers"
              ? { label: "المستحق لنا على العملاء", value: formatNumber(customersTotal), tone: "bad" }
              : { label: "المستحق علينا للموردين", value: formatNumber(suppliersTotal), tone: "bad" },
          ],
        }),
        h(ContactList, {
          key: activeKind,
          kind: activeKind,
          label: active.label,
          single: active.single,
          icon: active.icon,
          collection: active.collection,
          data: active.data,
          invoices,
          upsert,
          transact,
          remove,
          projects,
          income,
          onOpenProject,
          onOpenInvoice,
          openReq,
          onOpened,
          rev,
        }),
      );
    }

    return { AccountsPage };
  };
})();
