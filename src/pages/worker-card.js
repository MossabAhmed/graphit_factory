/* بطاقة العامل: رصيده وحركاته ورصيده الافتتاحي وكشف حسابه. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.workerCard = ({
    React,
    FD,
    ConfirmInline,
    FieldLabel,
    Icon,
    Modal,
    MoreBar,
    PrimaryButton,
    Tabs,
    TextInput,
    brandStore,
    focusIn,
    formKit,
    logoUrl,
    openPrint,
    reportTemplates,
    submitOnEnter,
    toast,
    useMore,
  }) => {
    const { useState, useEffect, useMemo, useRef } = React;
    const h = React.createElement;
    const { formatNumber, signedNumber, amountToWords } = FD.text;
    const { today, dayMonthYear } = FD.dates;
    const { newId, nameTaken } = FD.records;
    const { isPositive } = FD.money;

    function balancePill(balance) {
      return balance > 0
        ? h("span", { className: "pill pill-good" }, "له ", formatNumber(balance))
        : balance < 0
          ? h("span", { className: "pill pill-bad" }, "عليه ", formatNumber(-balance))
          : h("span", { className: "pill pill-neutral" }, "لا يوجد رصيد");
    }

    /* كشف حساب عامل واحد: معاينة ثم طباعة بالأرقام العربية والإنجليزية معًا. */
    function WorkerStatementDialog({ worker, onClose }) {
      const domain = FD.workers,
        todayDate = today(),
        [mode, setMode] = useState("all"),
        [from, setFrom] = useState(todayDate.slice(0, 7) + "-01"),
        [to, setTo] = useState(todayDate),
        range = mode === "all" ? { start: "", end: "" } : mode === "custom" ? { start: from, end: to } : domain.sheetRange(mode, todayDate),
        bad = mode === "custom" && !!from && !!to && from > to,
        statement = useMemo(() => domain.workerStatement(worker, range.start, range.end), [worker, range.start, range.end]),
        print = () => {
          const templates = reportTemplates(),
            words = amountToWords(Math.abs(statement.final)) + " ليبي";
          openPrint(
            templates.createWorkerStatementHtml &&
              templates.createWorkerStatementHtml({
                worker,
                statement,
                today: todayDate,
                finalWords: statement.final > 0 ? "له " + words : statement.final < 0 ? "عليه " + words : "",
                companyName: brandStore.current.name,
                companyDesc: brandStore.current.desc,
                logoUrl: logoUrl(),
              }),
            "كشف الحساب",
          );
        },
        bal = (value) =>
          h(
            "b",
            { style: { color: value > 0 ? "var(--success)" : value < 0 ? "var(--danger)" : "var(--text-muted)" } },
            value > 0 ? "له " + formatNumber(value) : value < 0 ? "عليه " + formatNumber(-value) : "0",
          ),
        LABEL = { opening: "رصيد افتتاحي", add: "إضافة لرصيده", pay: "صرف للعامل" };
      return h(
        Modal,
        { title: "كشف حساب — " + worker.name, onClose, wide: true },
        h(
          "div",
          { className: "flex flex-col gap-4" },
          h(
            "div",
            { className: "seg", role: "group", "aria-label": "فترة الكشف" },
            [
              ["all", "كل الحركات"],
              ["month", "هذا الشهر"],
              ["year", "هذه السنة"],
              ["custom", "فترة محددة"],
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
          mode === "custom" &&
            h(
              "div",
              { className: "grid grid-cols-2 gap-2" },
              h(formKit.When, { label: "من تاريخ", value: from, onChange: (day) => setFrom(day) }),
              h(formKit.When, { label: "إلى تاريخ", value: to, onChange: (day) => setTo(day) }),
            ),
          bad
            ? h("div", { className: "text-sm", style: { color: "var(--danger)" } }, "تاريخ البداية بعد تاريخ النهاية.")
            : h(
                "div",
                { className: "statement-box" },
                h(
                  "table",
                  null,
                  h(
                    "thead",
                    null,
                    h(
                      "tr",
                      null,
                      ["التاريخ", "البيان", "أُضيف", "صُرف", "الرصيد"].map((item) => h("th", { key: item }, item)),
                    ),
                  ),
                  h(
                    "tbody",
                    null,
                    !!range.start &&
                      h(
                        "tr",
                        { className: "is-sum" },
                        h("td", null),
                        h("td", null, "الرصيد السابق"),
                        h("td", null),
                        h("td", null),
                        h("td", null, bal(statement.previous)),
                      ),
                    statement.rows.length === 0 && h("tr", null, h("td", { colSpan: 5 }, "لا توجد حركات في هذه الفترة")),
                    statement.rows.map((row) =>
                      h(
                        "tr",
                        { key: row.id },
                        h("td", null, dayMonthYear(row.date) || "—"),
                        h("td", { className: "is-text" }, LABEL[row.kind], !!row.note && h("small", null, row.note)),
                        h("td", null, row.added ? formatNumber(row.added) : "—"),
                        h("td", null, row.paid ? formatNumber(row.paid) : "—"),
                        h("td", null, bal(row.balance)),
                      ),
                    ),
                    h(
                      "tr",
                      { className: "is-sum" },
                      h("td", null),
                      h("td", null, "الإجمالي"),
                      h("td", null, formatNumber(statement.added)),
                      h("td", null, formatNumber(statement.paid)),
                      h("td", null, bal(statement.final)),
                    ),
                  ),
                ),
              ),
          h(PrimaryButton, { onClick: print, full: true, disabled: bad }, h(Icon, { name: "printer", size: 16 }), " طباعة الكشف / حفظ PDF"),
          h(
            "div",
            { className: "text-xs text-center", style: { color: "var(--text-muted)" } },
            "تظهر كل الأرقام والتواريخ في الورقة بالأرقام العربية والإنجليزية معًا.",
          ),
        ),
      );
    }

    function WorkerCard({ worker, balance, existing, onClose, onSave, onDelete }) {
      const domain = FD.workers,
        [kind, setKind] = useState(domain.ADD),
        [amount, setAmount] = useState(""),
        [date, setDate] = useState(() => today()),
        [note, setNote] = useState(""),
        [editId, setEditId] = useState(null),
        [delTx, setDelTx] = useState(null),
        [tab, setTab] = useState("new"),
        [name, setName] = useState(worker.name || ""),
        [phone, setPhone] = useState(worker.phone || ""),
        [notes, setNotes] = useState(worker.notes || ""),
        [confirmDelete, setConfirmDelete] = useState(false),
        [statementOpen, setStatementOpen] = useState(false),
        opening = domain.openingOf(worker),
        moveName = (item) => {
          const add = item.type === domain.ADD;
          return domain.isOpening(item) ? "رصيد افتتاحي " + (add ? "(له)" : "(عليه)") : add ? "إضافة لرصيده" : "صرف للعامل";
        },
        moveAmount = (item) =>
          h(
            "span",
            { className: "font-semibold text-sm", style: { color: item.type === domain.ADD ? "var(--success)" : "var(--danger)" } },
            signedNumber(item.type === domain.ADD, item.amount),
          ),
        [pending, setPending] = useState(0),
        box = useRef(null),
        /* كل تعديل دالة تُطبَّق على أحدث سجل للعامل عند وصول دورها في الحفظ */
        [saved, setSaved] = useState(0),
        save = async (update, opts) => {
          setPending((count) => count + 1);
          try {
            return await onSave({ id: worker.id, __update: update }, opts);
          } finally {
            setPending((count) => count - 1);
          }
        },
        [openingForm, setOpeningForm] = useState(null),
        [delOp, setDelOp] = useState(false),
        openOp = () => {
          setDelOp(false);
          setOpeningForm({
            type: opening ? opening.type : domain.ADD,
            amount: opening ? String(opening.amount || "") : "",
            date: String((opening && opening.date) || today()).slice(0, 10),
            note: (opening && opening.note) || "",
          });
        },
        saveOp = () => {
          if (!isPositive(openingForm.amount)) return toast("أدخل مبلغًا صحيحًا أكبر من صفر.");
          if (!/^\d{4}-\d{2}-\d{2}$/.test(openingForm.date)) return toast("اختر تاريخ الرصيد الافتتاحي.");
          const record = {
            id: opening ? opening.id : newId(),
            date: openingForm.date,
            type: openingForm.type,
            amount: Number(openingForm.amount),
            note: openingForm.note.trim(),
          };
          save((cur) => ({ ...cur, transactions: domain.withOpening(cur.transactions, record) }));
          setOpeningForm(null);
        },
        txs = [...(worker.transactions || [])].sort(
          (left, right) =>
            String(right.date || "").localeCompare(String(left.date || "")) || String(right.id).localeCompare(String(left.id)),
        ),
        txMore = useMore(txs, worker.id),
        reset = () => {
          setEditId(null);
          setAmount("");
          setNote("");
          setDate(today());
          setKind(domain.ADD);
        },
        submit = () => {
          if (!isPositive(amount)) return toast("أدخل مبلغًا صحيحًا أكبر من صفر.");
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast("اختر تاريخ الحركة.");
          const record = { id: editId || newId(), date, type: kind, amount: Number(amount), note: note.trim() };
          const previousId = editId;
          reset();
          focusIn(box, "[data-f=amount]");
          save((cur) => {
            const old = cur.transactions || [];
            return {
              ...cur,
              transactions: previousId ? old.map((item) => (item.id === previousId ? { ...item, ...record } : item)) : [record, ...old],
            };
          }).then((ok) => {
            /* التأكيد على الزر نفسه وفي رأس النافذة، بلا إشعار يغطي زر الإغلاق */
            if (ok) return setSaved((count) => count + 1);
            /* فشل الحفظ: أعد ما كتبه المستخدم إن لم يبدأ حركة أخرى */
            const amountInput = box.current && box.current.querySelector("[data-f=amount]");
            if (amountInput && amountInput.value === "") {
              setEditId(previousId);
              setKind(record.type);
              setAmount(String(record.amount));
              setDate(record.date);
              setNote(record.note);
            }
          });
        },
        startEdit = (transaction) => {
          setEditId(transaction.id);
          setKind(transaction.type === domain.ADD ? domain.ADD : domain.PAY);
          setAmount(String(transaction.amount || ""));
          setDate(String(transaction.date || today()).slice(0, 10));
          setNote(transaction.note || "");
          setTab("new");
        },
        saveInfo = () => {
          if (!name.trim()) return toast("أدخل اسم العامل.");
          if (name.trim() !== worker.name && nameTaken(existing, name)) return toast("هذا الاسم مسجل مسبقًا.");
          save((cur) => ({ ...cur, name: name.trim(), phone: phone.trim(), notes: notes.trim() }));
        },
        kindBtn = (value, label, icon, color, cur = kind, set = setKind) =>
          h(
            "button",
            {
              type: "button",
              onClick: () => set(value),
              "aria-pressed": cur === value,
              className: "flex-1 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-semibold transition",
              style:
                cur === value
                  ? { background: color, borderColor: color, color: "#fff" }
                  : { background: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--text-body)" },
            },
            h(Icon, { name: icon, size: 15 }),
            label,
          );
      /* أي مكتوب في البطاقة ولم يُحفظ: تسأل النافذة قبل إغلاقها */
      formKit.useDraft(
        !!(amount || note.trim() || openingForm) ||
          name.trim() !== (worker.name || "") ||
          phone.trim() !== (worker.phone || "") ||
          notes.trim() !== (worker.notes || ""),
      );
      useEffect(() => {
        if (!saved) return undefined;
        const timer = window.setTimeout(() => setSaved(0), 1800);
        return () => window.clearTimeout(timer);
      }, [saved]);
      return h(
        Modal,
        { title: worker.name, sub: "عامل", icon: "user", onClose, wide: true, size: "lg", status: true },
        h(
          "div",
          { className: "cc-side" },
          h(
          "section",
          { className: "cc-hero " + (balance > 0 ? "is-good" : balance < 0 ? "is-bad" : "is-zero") },
          h(
            "div",
            { className: "cc-net" },
            h("span", null, balance > 0 ? "له على الشركة" : balance < 0 ? "عليه للشركة" : "لا يوجد رصيد"),
            balance !== 0 && h("strong", null, formatNumber(Math.abs(balance)), h("small", null, " د.ل")),
          ),
          opening &&
            h("dl", null, h("div", null, h("dt", null, "الرصيد الافتتاحي"), h("dd", null, balancePill(domain.signedAmount(opening))))),
        ),
        h(
          "div",
          { className: "cc-actions" },
          h(
            "button",
            { type: "button", className: "fk-btn", onClick: () => setStatementOpen(true) },
            h(Icon, { name: "printer", size: 16 }),
            "كشف حساب العامل",
          ),
          worker.phone &&
            h(
              "a",
              { className: "fk-btn", href: "tel:" + worker.phone.replace(/[^\d+]/g, "") },
              h(Icon, { name: "phone", size: 16 }),
              h("bdi", { dir: "ltr" }, worker.phone),
            ),
        ),
        ),
        statementOpen && h(WorkerStatementDialog, { worker, onClose: () => setStatementOpen(false) }),
        h(Tabs, {
          label: "أقسام بطاقة العامل",
          value: tab,
          onChange: setTab,
          tabs: [
            { key: "new", label: editId ? "تعديل حركة" : "حركة جديدة", icon: "plus" },
            { key: "moves", label: "الحركات", icon: "wallet", count: txs.length },
            { key: "info", label: "البيانات", icon: "user" },
          ],
        }),
        h(
          "div",
          { hidden: tab !== "new" },
          h(
            "div",
            { className: "flex flex-col gap-3" },
            h(
              "div",
              { className: "gp-block", ref: box, onKeyDown: (ev) => submitOnEnter(ev, "worker-tx") },
              h("div", { className: "gp-title" }, editId ? "تعديل حركة" : "حركة جديدة"),
              h(
                "div",
                { className: "flex gap-2" },
                kindBtn(domain.ADD, "إضافة لرصيده", "plus", "var(--success)"),
                kindBtn(domain.PAY, "صرف للعامل", "minus", "var(--danger)"),
              ),
              h(
                "div",
                { className: "grid grid-cols-2 gap-2" },
                h(
                  "div",
                  null,
                  h(FieldLabel, null, "المبلغ"),
                  h(formKit.Amount, { name: "amount", label: "مبلغ الحركة", value: amount, onChange: setAmount }),
                ),
                h(formKit.When, { label: "التاريخ", value: date, onChange: (day) => setDate(day) }),
              ),
              h(
                "div",
                null,
                h(FieldLabel, null, "ملاحظة (اختياري)"),
                h(TextInput, {
                  value: note,
                  onChange: (ev) => setNote(ev.target.value),
                  placeholder: kind === domain.ADD ? "مثال: أجرة الأسبوع" : "مثال: دفعة نقدًا",
                }),
              ),
              h(
                "div",
                { className: "flex gap-2" },
                h(
                  PrimaryButton,
                  { onClick: submit, full: true, disabled: !isPositive(amount), enter: "worker-tx", done: saved > 0 && amount === "" },
                  saved > 0 && amount === ""
                    ? "✓ تم حفظ الحركة"
                    : editId
                      ? "حفظ التعديل"
                      : kind === domain.ADD
                        ? "إضافة لرصيده"
                        : "صرف للعامل",
                ),
                editId &&
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: reset,
                      className: "text-sm px-3 rounded-lg border",
                      style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
                    },
                    "إلغاء",
                  ),
              ),
            ),
            !editId &&
              txs.length > 0 &&
              h(
                "div",
                null,
                h("div", { className: "text-xs font-semibold mb-1", style: { color: "var(--text-muted)" } }, "آخر الحركات"),
                txs
                  .slice(0, 3)
                  .map((item) =>
                    h(
                      "div",
                      { key: item.id, className: "type-row" },
                      h("span", null, moveName(item), " ", h("small", null, dayMonthYear(item.date))),
                      moveAmount(item),
                    ),
                  ),
              ),
          ),
        ),
        tab === "moves" &&
          h(
            "div",
            null,
            txs.length === 0
              ? h("div", { className: "text-xs py-3 text-center", style: { color: "var(--text-muted)" } }, "لا توجد حركات بعد")
              : h(
                  "div",
                  { className: "flex flex-col gap-1.5", ref: txMore.anchor },
                  txMore.items.map((item) => {
                    const add = item.type === domain.ADD;
                    return h(
                      "div",
                      {
                        key: item.id,
                        className: "flex items-center justify-between gap-2 rounded-lg px-3 py-2",
                        style: {
                          background: "var(--bg)",
                          borderInlineStart: "3px solid " + (add ? "var(--st-complete)" : "var(--st-bad)"),
                          outline: editId === item.id ? "2px solid var(--accent)" : "none",
                        },
                      },
                      h(
                        "div",
                        { className: "min-w-0" },
                        h("div", { className: "text-sm font-medium", style: { color: "var(--text-strong)" } }, moveName(item)),
                        h(
                          "div",
                          { className: "text-xs truncate", style: { color: "var(--text-muted)" } },
                          dayMonthYear(item.date),
                          item.note ? " · " + item.note : "",
                        ),
                      ),
                      h(
                        "div",
                        { className: "flex items-center gap-2 shrink-0" },
                        moveAmount(item),
                        delTx === item.id
                          ? h(ConfirmInline, {
                              onConfirm: () => {
                                save((cur) => ({ ...cur, transactions: (cur.transactions || []).filter((tx) => tx.id !== item.id) }), {
                                  undo: "حُذفت الحركة",
                                });
                                setDelTx(null);
                                if (editId === item.id) {
                                  reset();
                                }
                              },
                              onCancel: () => setDelTx(null),
                            })
                          : h(
                              React.Fragment,
                              null,
                              h(
                                "button",
                                {
                                  type: "button",
                                  className: "text-xs",
                                  style: { color: "var(--accent)" },
                                  onClick: () => (domain.isOpening(item) ? (setTab("info"), openOp()) : startEdit(item)),
                                },
                                "تعديل",
                              ),
                              h(
                                "button",
                                {
                                  type: "button",
                                  "aria-label": "حذف الحركة",
                                  style: { color: "var(--text-muted)" },
                                  onClick: () => setDelTx(item.id),
                                },
                                h(Icon, { name: "trash", size: 14 }),
                              ),
                            ),
                      ),
                    );
                  }),
                  h(MoreBar, { m: txMore }),
                ),
          ),
        tab === "info" &&
          h(
            "div",
            { className: "flex flex-col gap-4" },
            h(
              "div",
              { className: "gp-block", onKeyDown: (ev) => submitOnEnter(ev, "worker-info") },
              h("div", null, h(FieldLabel, null, "الاسم"), h(TextInput, { value: name, onChange: (ev) => setName(ev.target.value) })),
              h(
                "div",
                null,
                h(FieldLabel, null, "رقم الهاتف"),
                h(TextInput, { value: phone, onChange: (ev) => setPhone(ev.target.value) }),
              ),
              h("div", null, h(FieldLabel, null, "ملاحظات"), h(TextInput, { value: notes, onChange: (ev) => setNotes(ev.target.value) })),
              h(PrimaryButton, { onClick: saveInfo, full: true, enter: "worker-info" }, "حفظ البيانات"),
            ),
            !openingForm &&
              h(
                "button",
                { type: "button", className: "opening-btn", onClick: openOp },
                h(Icon, { name: "wallet", size: 17 }),
                h("span", null, "الرصيد الافتتاحي"),
                opening
                  ? h(React.Fragment, null, balancePill(domain.signedAmount(opening)), h("small", null, "تعديل"))
                  : h("small", null, "إضافة"),
              ),
            openingForm &&
              h(
                "div",
                { className: "gp-block", onKeyDown: (ev) => submitOnEnter(ev, "حفظ الرصيد الافتتاحي") },
                h("div", { className: "gp-title" }, "الرصيد الافتتاحي"),
                h(
                  "div",
                  { className: "flex gap-2" },
                  kindBtn(domain.ADD, "له", "trendUp", "var(--success)", openingForm.type, (type) =>
                    setOpeningForm({ ...openingForm, type: type }),
                  ),
                  kindBtn(domain.PAY, "عليه", "trendDown", "var(--danger)", openingForm.type, (type) =>
                    setOpeningForm({ ...openingForm, type: type }),
                  ),
                ),
                h(
                  "div",
                  { className: "grid grid-cols-2 gap-2" },
                  h(
                    "div",
                    null,
                    h(FieldLabel, null, "المبلغ"),
                    h(formKit.Amount, {
                      label: "مبلغ الرصيد الافتتاحي",
                      autoFocus: true,
                      value: openingForm.amount,
                      onChange: (amount) => setOpeningForm({ ...openingForm, amount: amount }),
                    }),
                  ),
                  h(formKit.When, {
                    label: "التاريخ",
                    value: openingForm.date,
                    onChange: (day) => setOpeningForm({ ...openingForm, date: day }),
                  }),
                ),
                h(
                  "div",
                  null,
                  h(FieldLabel, null, "ملاحظة (اختياري)"),
                  h(TextInput, { value: openingForm.note, onChange: (ev) => setOpeningForm({ ...openingForm, note: ev.target.value }) }),
                ),
                h("div", { className: "gp-empty" }, "يظهر في الكشوفات ضمن «الرصيد السابق» ابتداءً من هذا التاريخ."),
                h(
                  "div",
                  { className: "flex gap-2 items-center" },
                  h(PrimaryButton, { onClick: saveOp, full: true, disabled: !isPositive(openingForm.amount) }, "حفظ الرصيد الافتتاحي"),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => setOpeningForm(null),
                      className: "text-sm px-3 py-2 rounded-lg border",
                      style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
                    },
                    "إلغاء",
                  ),
                ),
                opening &&
                  (delOp
                    ? h(ConfirmInline, {
                        label: "حذف الرصيد الافتتاحي؟",
                        onConfirm: () => {
                          save((cur) => ({ ...cur, transactions: domain.withOpening(cur.transactions, null) }), {
                            undo: "حُذف الرصيد الافتتاحي",
                          });
                          setOpeningForm(null);
                        },
                        onCancel: () => setDelOp(false),
                      })
                    : h(
                        "button",
                        {
                          type: "button",
                          className: "text-xs flex items-center gap-1 self-start",
                          style: { color: "var(--danger)" },
                          onClick: () => setDelOp(true),
                        },
                        h(Icon, { name: "trash", size: 13 }),
                        " حذف الرصيد الافتتاحي",
                      )),
              ),
            h(
              "div",
              { className: "flex justify-end pt-1" },
              balance !== 0
                ? h("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, "لا يمكن حذف عامل رصيده غير صفر")
                : confirmDelete
                  ? h(ConfirmInline, { label: "حذف العامل؟", onConfirm: onDelete, onCancel: () => setConfirmDelete(false) })
                  : h(
                      "button",
                      {
                        type: "button",
                        className: "text-xs flex items-center gap-1",
                        style: { color: "var(--danger)" },
                        onClick: () => setConfirmDelete(true),
                      },
                      h(Icon, { name: "trash", size: 13 }),
                      " حذف العامل",
                    ),
            ),
          ),
      );
    }

    return { balancePill, WorkerCard };
  };
})();
