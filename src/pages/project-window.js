/* نافذة المشروع: المعلومات والدفعات والتغاضي، وتجمع تبويبي البضاعة والمكاييل. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.projectWindow = ({
    React,
    FD,
    Badge,
    Changes,
    ConfirmInline,
    GoodsTab,
    Icon,
    MeasureTab,
    Modal,
    PRODUCT_TILES,
    PrimaryButton,
    SecondaryButton,
    TextInput,
    formKit,
    printProjectInvoice,
    submitOnEnter,
    toast,
  }) => {
    const { useState, useEffect, useRef } = React;
    const h = React.createElement;
    const { formatNumber } = FD.text;
    const { isPositive } = FD.money;
    const { newId } = FD.records;
    const { now, today } = FD.dates;
    const { projectPayments, projectSummary } = FD.projects;
    const { PROJECT_STATUSES, statusKey } = FD.lists;

    function WaiveForm({ remaining, waived, onApply, onReset }) {
      const [amount, setAmount] = useState(""),
        [reason, setReason] = useState("");
      if (remaining <= 0 && waived <= 0) return null;
      const submit = () => {
        if (!isPositive(amount) || Number(amount) > remaining) {
          toast("أدخل مبلغًا موجبًا لا يتجاوز الباقي.");
          return;
        }
        onApply(Number(amount), reason.trim());
        setAmount("");
        setReason("");
      };
      return h(
        "div",
        { className: "rounded-xl border p-3 flex flex-col gap-2", style: { borderColor: "var(--card-border)" } },
        h("div", { className: "text-sm font-medium", style: { color: "var(--text-body)" } }, "التغاضي عن جزء من المبلغ"),
        remaining > 0 &&
          h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "flex gap-2" },
              h(formKit.Amount, {
                label: "المبلغ المتغاضى عنه",
                placeholder: `المبلغ (الباقي ${formatNumber(remaining)})`,
                value: amount,
                onChange: setAmount,
              }),
              h(TextInput, { placeholder: "سبب (اختياري)", value: reason, onChange: (ev) => setReason(ev.target.value) }),
            ),
            h(
              "div",
              { className: "flex gap-2 flex-wrap" },
              h(SecondaryButton, { onClick: submit }, "تغاضي عن المبلغ"),
              h(SecondaryButton, { onClick: () => setAmount(String(remaining)) }, "كامل الباقي"),
            ),
          ),
        waived > 0 &&
          h(
            "div",
            { className: "flex items-center justify-between text-xs", style: { color: "var(--text-muted)" } },
            h("span", null, "إجمالي المتغاضى عنه: ", formatNumber(waived)),
            h("button", { onClick: onReset, style: { color: "var(--danger)" } }, "إلغاء التغاضي"),
          ),
      );
    }

    function PaymentForm({ remaining = 0, onAdd }) {
      const [open, setOpen] = useState(false),
        [amount, setAmount] = useState(""),
        [note, setNote] = useState(""),
        [date, setDate] = useState(now()),
        [counted, setCounted] = useState(true),
        errors = formKit.useErrors();
      formKit.useDraft(open && !!amount);
      if (!open)
        return h(
          "button",
          { type: "button", className: "fk-open", onClick: () => (setDate(now()), setOpen(true)) },
          h(Icon, { name: "wallet", size: 18 }),
          h("span", null, "تسجيل دفعة من الزبون"),
          h(Icon, { name: "plus", size: 16 }),
        );
      const add = () => {
        if (!isPositive(amount)) return errors.fail("pay", "اكتب مبلغ الدفعة.");
        onAdd({
          id: newId(),
          date: date || now(),
          amount: Number(amount),
          includeInIncome: counted,
          description: note.trim() || "دفعة من الزبون",
        });
        setAmount("");
        setNote("");
        setCounted(true);
        setOpen(false);
      };
      return h(
        "div",
        { className: "fk-inline", ref: errors.box, onKeyDown: (ev) => submitOnEnter(ev, "project-payment") },
        h("div", { className: "fk-inline-title" }, "دفعة من الزبون"),
        h(
          formKit.Field,
          { name: "pay", error: errors.err.pay },
          h(formKit.Amount, {
            big: true,
            autoFocus: true,
            label: "المبلغ المستلم",
            value: amount,
            onChange: (value) => (setAmount(value), errors.clear("pay")),
          }),
          remaining > 0 &&
            String(remaining) !== amount &&
            h(
              "button",
              { type: "button", className: "fk-link", onClick: () => setAmount(String(remaining)) },
              "كامل الباقي ",
              formatNumber(remaining),
            ),
        ),
        h(
          "div",
          { className: "fk-grid" },
          h(formKit.When, { time: true, label: "التاريخ والساعة", value: date, onChange: setDate }),
          h(
            formKit.Field,
            { label: "ملاحظة", optional: true },
            h(formKit.Input, { value: note, "aria-label": "ملاحظة الدفعة", onChange: (ev) => setNote(ev.target.value) }),
          ),
        ),
        h(formKit.Switch, { checked: counted, onChange: setCounted, title: "احتسابها ضمن الواردات" }),
        h(
          "div",
          { className: "fk-actions" },
          h(PrimaryButton, { onClick: add, enter: "project-payment" }, h(Icon, { name: "check", size: 16 }), "حفظ الدفعة"),
          h(SecondaryButton, { onClick: () => (setAmount(""), setNote(""), setOpen(false)) }, "إلغاء"),
        ),
      );
    }

    function ProjectWindow({ project, onClose, onSave, onDelete, onDeletePayment, onAddPayment, customers, income = [], fetchChanges }) {
      const [tab, setTab] = useState("info"),
        [current, setCurrent] = useState(project),
        [confirmDelete, setConfirmDelete] = useState(false),
        [paymentToDelete, setPaymentToDelete] = useState(null),
        /* ما كُتب في تبويب المعلومات ولم يُحفظ بعد. لا يُرسل إلا بزر «حفظ التعديلات»، فالتعديل كله سطر واحد في سجل التغييرات. */
        [draft, setDraft] = useState({}),
        [newCustomer, setNewCustomer] = useState(null),
        [saving, setSaving] = useState(false),
        currentRef = useRef(project),
        /* النسخة التي بُنيت عليها تعديلات هذه النافذة؛ يُدمج عليها كل ما يصل من جهاز آخر */
        baseRef = useRef(project),
        putCurrent = (next) => ((currentRef.current = next), setCurrent(next), next);
      useEffect(() => {
        const old = baseRef.current;
        if (old === project) return;
        baseRef.current = project;
        putCurrent(FD.merge.merge(old, currentRef.current, project));
      }, [project]);
      const deleteBlockers = FD.projects.projectDeleteBlockers(current, income);
      const shown = { ...current, ...draft },
        labels = {
          customerId: "العميل",
          phone: "الهاتف",
          location: "الموقع",
          productType: "نوع المنتج",
          dateCreated: "تاريخ الإنشاء",
          status: "الحالة",
          notes: "الملاحظات",
        },
        changedFields = Object.keys(labels).filter((item) => item in draft),
        editDraft = (patch) =>
          setDraft((cur) => {
            const next = { ...cur, ...patch };
            /* عاد الحقل كما كان: لا تعديل فيه */
            Object.keys(next).forEach(
              (item) =>
                String(next[item] == null ? "" : next[item]) === String(currentRef.current[item] == null ? "" : currentRef.current[item]) &&
                delete next[item],
            );
            return next;
          }),
        resetDraft = () => (setDraft({}), setNewCustomer(null)),
        saveDraft = async () => {
          if (!changedFields.length) return true;
          const values = { ...draft };
          ["phone", "location", "notes"].forEach((item) => typeof values[item] === "string" && (values[item] = values[item].trim()));
          setSaving(true);
          const ok = await onSave(
            { ...currentRef.current, ...values, __base: baseRef.current },
            { retry: false },
            newCustomer ? [{ collection: "customers", record: newCustomer }] : [],
          );
          setSaving(false);
          if (ok) {
            putCurrent({ ...currentRef.current, ...values });
            resetDraft();
          }
          return !!ok;
        },
        /* كيل، بضاعة، تغاضٍ، إنهاء: أزرار صريحة تُحفظ فورًا */
        saveNow = (patch, opts) => {
          const next = putCurrent({ ...currentRef.current, ...patch });
          setDraft((cur) => {
            const rest = { ...cur };
            Object.keys(patch).forEach((item) => delete rest[item]);
            return rest;
          });
          onSave({ ...next, __base: baseRef.current }, opts);
        },
        summary = projectSummary(current, income),
        payments = projectPayments(current, income),
        addPayment = (payment) => {
          const next = { ...current, payments: [payment, ...(current.payments || [])] };
          putCurrent(next);
          onAddPayment({ ...next, __base: baseRef.current }, payment);
        },
        removePayment = (removed) => {
          const paymentId = removed.paymentId || removed.id,
            next = { ...current, payments: (current.payments || []).filter((payment) => (payment.paymentId || payment.id) !== paymentId) };
          putCurrent(next);
          onDeletePayment(removed, { ...next, __base: baseRef.current });
          setPaymentToDelete(null);
        },
        applyWaive = (amount, reason) =>
          saveNow(
            {
              waivedAmount: Math.min(summary.cost, Number(current.waivedAmount || 0) + amount),
              waiveNote: reason || current.waiveNote || "",
            },
            {},
          ),
        balanceLabel =
          summary.remaining > 0 ? "الباقي" : summary.surplus > 0 ? "رصيد للزبون" : summary.advance > 0 ? "مقدّم زائد" : "الحالة",
        balanceText =
          summary.remaining > 0
            ? formatNumber(summary.remaining)
            : summary.surplus > 0
              ? formatNumber(summary.surplus)
              : summary.advance > 0
                ? formatNumber(summary.advance)
                : summary.settled
                  ? "خالص"
                  : "بانتظار الكيل",
        balanceColor = summary.remaining > 0 ? "var(--danger)" : "var(--success)",
        balanceBackground = summary.remaining > 0 ? "var(--warn-bg)" : "var(--good-bg)";
      formKit.useDraft(changedFields.length > 0);
      return h(
        Modal,
        {
          title: current.customerName || "مشروع",
          sub: [current.location, current.productType, current.status].filter(Boolean).join("، "),
          icon: "factory",
          onClose,
          onSaveClose: changedFields.length ? saveDraft : undefined,
          wide: true,
          status: true,
        },
        h(
          "div",
          { className: "fk-tabs", role: "tablist" },
          [
            ["info", "المعلومات", "user"],
            ["items", "البضاعة", "truck"],
            ["measure", "المكاييل", "ruler"],
            ["log", "السجل", "rotate"],
          ].map(([key, label, icon]) =>
            h(
              "button",
              { key, type: "button", role: "tab", "aria-selected": tab === key, onClick: () => setTab(key) },
              h(Icon, { name: icon, size: 15 }),
              label,
            ),
          ),
        ),
        tab === "info" &&
          h(
            "div",
            { className: "flex flex-col gap-3" },
            h(
              formKit.Field,
              { label: "العميل" },
              h(formKit.CustomerField, {
                customers,
                customerId: shown.customerId,
                customerName: shown.customerName,
                pending: newCustomer,
                onPick: (customer) => {
                  /* هاتف المشروع يتبع العميل ما لم يكن رقمًا خاصًا بالمشروع */
                  const previous = customers.find((customer) => customer.id === current.customerId);
                  editDraft({
                    customerId: customer.id,
                    customerName: customer.name,
                    ...(!shown.phone || (previous && shown.phone === previous.phone) ? { phone: customer.phone || "" } : {}),
                  });
                },
                onNew: (customer) => {
                  setNewCustomer(customer);
                  editDraft(
                    customer
                      ? { customerId: customer.id, customerName: customer.name }
                      : { customerId: current.customerId, customerName: current.customerName },
                  );
                },
              }),
            ),
            h(
              "div",
              {
                className: "fk-grid",
                onKeyDown: (ev) =>
                  ev.key === "Enter" && ev.target.tagName === "INPUT" && changedFields.length && !ev.defaultPrevented && saveDraft(),
              },
              h(
                formKit.Field,
                { label: "الموقع" },
                h(formKit.Input, {
                  icon: "mappin",
                  value: shown.location || "",
                  "aria-label": "الموقع",
                  onChange: (ev) => editDraft({ location: ev.target.value }),
                }),
              ),
              h(
                formKit.Field,
                { label: "هاتف المشروع" },
                h(formKit.Input, {
                  icon: "phone",
                  type: "tel",
                  inputMode: "tel",
                  value: shown.phone || "",
                  "aria-label": "هاتف المشروع",
                  onChange: (ev) => editDraft({ phone: ev.target.value }),
                }),
              ),
            ),
            h(
              formKit.Field,
              { label: "نوع المنتج" },
              h(formKit.Tiles, {
                options: PRODUCT_TILES,
                value: shown.productType,
                onChange: (productType) => editDraft({ productType }),
                label: "نوع المنتج",
              }),
            ),
            h(
              "div",
              { className: "fk-grid" },
              h(
                formKit.Field,
                { label: "الحالة", hint: "تتغير تلقائيًا عند أول حركة بضاعة وأول كيل." },
                h(formKit.Tiles, {
                  compact: true,
                  label: "الحالة",
                  options: PROJECT_STATUSES.map((item) => ({ value: item, label: item, tone: "var(--st-" + statusKey(item) + ")" })),
                  value: shown.status,
                  onChange: (status) => editDraft({ status, completedAt: status === "مكتمل" ? current.completedAt || today() : null }),
                }),
              ),
              h(formKit.When, {
                label: "تاريخ الإنشاء",
                value: shown.dateCreated || "",
                onChange: (dateCreated) => editDraft({ dateCreated }),
              }),
            ),
            h(
              formKit.Field,
              { label: "ملاحظات" },
              h(formKit.Area, {
                value: shown.notes || "",
                "aria-label": "ملاحظات",
                onChange: (ev) => editDraft({ notes: ev.target.value }),
              }),
            ),
            h(
              "div",
              { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm mt-1" },
              h(
                "div",
                { className: "rounded-xl p-3", style: { background: "var(--divider)" } },
                h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, "التكلفة الإجمالية"),
                h("div", { className: "font-bold mt-1", style: { color: "var(--text-strong)" } }, formatNumber(summary.cost)),
              ),
              h(
                "div",
                { className: "rounded-xl p-3", style: { background: "var(--good-bg)" } },
                h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, "الواصل"),
                h("div", { className: "font-bold mt-1", style: { color: "var(--success)" } }, formatNumber(summary.paid)),
              ),
              summary.waived > 0 &&
                h(
                  "div",
                  { className: "rounded-xl p-3", style: { background: "var(--divider)" } },
                  h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, "متغاضى عنه"),
                  h("div", { className: "font-bold mt-1", style: { color: "var(--text-strong)" } }, formatNumber(summary.waived)),
                ),
              h(
                "div",
                { className: "rounded-xl p-3", style: { background: balanceBackground } },
                h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, balanceLabel),
                h("div", { className: "font-bold mt-1", style: { color: balanceColor } }, balanceText),
              ),
            ),
            h(
              "div",
              { className: "rounded-xl border p-3 flex flex-col gap-2", style: { borderColor: "var(--card-border)" } },
              h("div", { className: "text-sm font-medium", style: { color: "var(--text-body)" } }, "دفعات المشروع"),
              payments.length === 0
                ? h("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, "لا توجد دفعات مسجّلة لهذا المشروع.")
                : payments.map((item) => {
                    const paymentId = item.paymentId || item.id;
                    return h(
                      "div",
                      {
                        key: paymentId,
                        className: "flex items-center justify-between gap-2 py-2 border-b last:border-b-0",
                        style: { borderColor: "var(--divider)" },
                      },
                      h(
                        "div",
                        { className: "min-w-0" },
                        h("div", { className: "text-sm font-medium", style: { color: "var(--text-body)" } }, formatNumber(item.amount)),
                        h(
                          "div",
                          { className: "text-xs", style: { color: "var(--text-muted)" } },
                          String(item.date || "بدون تاريخ").replace("T", " "),
                          item.description ? " · " + item.description : "",
                        ),
                      ),
                      h(
                        "div",
                        { className: "flex items-center gap-2 shrink-0" },
                        item.includeInIncome === false
                          ? h(Badge, { bg: "var(--divider)", fg: "var(--text-muted)" }, "غير محتسب كـوارد")
                          : h(Badge, { bg: "var(--good-bg)", fg: "var(--success)" }, "محتسب كـوارد"),
                        paymentToDelete === paymentId
                          ? h(ConfirmInline, {
                              label: "حذف الدفعة؟",
                              onConfirm: () => removePayment(item),
                              onCancel: () => setPaymentToDelete(null),
                            })
                          : h(
                              "button",
                              {
                                onClick: () => setPaymentToDelete(paymentId),
                                className: "text-xs flex items-center gap-1",
                                style: { color: "var(--danger)" },
                              },
                              h(Icon, { name: "trash", size: 13 }),
                              " حذف",
                            ),
                      ),
                    );
                  }),
            ),
            h(
              "div",
              { className: "flex gap-2 items-center flex-wrap" },
              FD.invoiceNumber.formatInvoiceNumber(current.invoiceSerial) &&
                h(
                  "span",
                  { className: "text-xs", style: { color: "var(--text-muted)" } },
                  "رقم الفاتورة: " + FD.invoiceNumber.formatInvoiceNumber(current.invoiceSerial),
                ),
              h(
                SecondaryButton,
                { onClick: () => printProjectInvoice(current, income), tone: "invoice" },
                h(Icon, { name: "printer", size: 14 }),
                " طباعة فاتورة القياس",
              ),
            ),
            current.status !== "مكتمل" &&
              h(
                PrimaryButton,
                { full: true, onClick: () => saveNow({ status: "مكتمل", completedAt: today() }, {}) },
                h(Icon, { name: "check", size: 16 }),
                " إنهاء المشروع يدويًا",
              ),
            h(PaymentForm, { remaining: summary.remaining, onAdd: addPayment }),
            h(WaiveForm, {
              remaining: summary.remaining,
              waived: summary.waived,
              onApply: applyWaive,
              onReset: () => saveNow({ waivedAmount: 0, waiveNote: "" }, { undo: "أُلغي التغاضي" }),
            }),
            h(
              "div",
              { className: "pt-3 border-t flex justify-end", style: { borderColor: "var(--card-border)" } },
              deleteBlockers.length
                ? h(
                    "div",
                    { className: "text-xs text-right", style: { color: "var(--danger)" } },
                    "لا يمكن حذف هذا المشروع لأن فيه: " +
                      deleteBlockers.join("، ") +
                      ". احذف الدفعات أولًا (كل واحدة بتأكيدها) إن كان الحذف مقصودًا.",
                  )
                : confirmDelete
                  ? h(ConfirmInline, { label: "حذف المشروع نهائيًا؟", onConfirm: onDelete, onCancel: () => setConfirmDelete(false) })
                  : h(
                      "button",
                      {
                        onClick: () => setConfirmDelete(true),
                        className: "text-xs flex items-center gap-1",
                        style: { color: "var(--danger)" },
                      },
                      h(Icon, { name: "trash", size: 13 }),
                      " حذف المشروع",
                    ),
            ),
          ) /* التبويبان يبقيان مركّبين فلا يضيع كيل كُتب نصفه عند الانتقال بينهما */,
        h("div", { hidden: tab !== "items" }, h(GoodsTab, { project: current, update: saveNow })),
        h("div", { hidden: tab !== "measure" }, h(MeasureTab, { project: current, update: saveNow })),
        tab === "log" && h(Changes.RecordChanges, { fetchChanges, collection: "projects", recordId: current.id }),
        h(formKit.DraftBar, { fields: changedFields.map((item) => labels[item]), busy: saving, onSave: saveDraft, onReset: resetDraft }),
      );
    }

    return { ProjectWindow };
  };
})();
