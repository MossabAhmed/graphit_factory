/* بطاقة العميل والمورد: الرصيد، ثم السداد والحركات، ثم المشاريع أو الفواتير، ثم البيانات.
   الحساب كله من src/domain (projects / suppliers)، والحفظ يمر من onSave / onApplyBatch إلى src/data/store.js. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.contactCard = ({ React, D, N, FD, Modal, Tabs, kit, store, toast, words, newId, today, now, toLocal, nameTaken, useLock, useMore, MoreBar, Confirm, StatusPill, SettleMark, submitOnEnter, printStatement }) => {
    const { useState } = React, h = React.createElement, M = FD.money, P = FD.projects, S = FD.suppliers;
    const { useDraft, useErrors, Field, Input, Area, Amount, Tiles, When, DraftBar } = kit;
    const LABELS = { name: "الاسم", phone: "الهاتف", notes: "الملاحظات" };
    const day = (v) => FD.dates.dayMonthYear(v) || "بلا تاريخ";
    const Empty = ({ text }) => h("div", { className: "cc-empty" }, text);
    const Btn = ({ main, icon, children, ...rest }) => h("button", { type: "button", ...rest, className: "fk-btn" + (main ? " is-main" : "") }, icon && h(D, { name: icon, size: 16 }), children);
    const Trash = ({ label, onClick }) => h("button", { type: "button", className: "fk-x", "aria-label": label, onClick }, h(D, { name: "trash", size: 15 }));

    /** سداد عميل: يُوزَّع على المشاريع المختارة بترتيب الاختيار، وما يزيد رصيد له. */
    function CustomerPay({ contact, projects, income, onApplyBatch, onDone }) {
      const [amount, setAmount] = useState(""), [date, setDate] = useState(now()), [note, setNote] = useState(""), [sel, setSel] = useState([]);
      const { box, err, fail, clear } = useErrors();
      useDraft(!!amount);
      const open = P.payableProjects(contact, projects, income), ids = sel.filter((id) => open.some((x) => x.project.id === id));
      const alloc = M.isPositive(amount) ? P.allocateGeneralPayment({ amount, projectIds: ids, projects, income }) : null;
      const [save, busy] = useLock(async () => {
        if (!M.isPositive(amount)) return fail("amount", "اكتب المبلغ.");
        if (!date) return fail("date", "اختر التاريخ.");
        const out = P.buildGeneralPayment({ customer: contact, amount, date: toLocal(date), note, projectIds: ids, projects, income, newId });
        if (!(await onApplyBatch({ upserts: out.upserts }, { retry: false }))) return;
        toast("سُجّل السداد " + N(out.total) + (out.parts.length ? " على " + out.parts.length + " مشروع" : ""), "success");
        onDone();
      });
      return h("div", { className: "fk-inline", ref: box, onKeyDown: (ev) => submitOnEnter(ev, "customer-payment") },
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: true, label: "مبلغ السداد", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } })),
        open.length > 0 && h(Field, { label: "يُخصم من", optional: true },
          h("div", { className: "gp-list" }, open.map(({ project: p, summary: s }) => {
            const at = ids.indexOf(p.id), part = alloc && alloc.parts.find((x) => x.projectId === p.id);
            return h("button", { key: p.id, type: "button", className: "gp-option" + (at >= 0 ? " is-selected" : ""), "aria-pressed": at >= 0, onClick: () => setSel(at >= 0 ? ids.filter((x) => x !== p.id) : [...ids, p.id]) },
              h("span", { className: "gp-order" }, at >= 0 ? at + 1 : ""),
              h("span", { className: "gp-main" }, h("b", null, p.location || "بدون موقع"), h("small", null, FD.dates.dayMonthYear(p.dateCreated))),
              h("span", { className: "gp-amount" }, part && h("em", null, FD.text.signedNumber(false, part.amount)), h("span", null, "باقي " + N(s.remaining))));
          }))),
        alloc && alloc.surplus > 0 && h("div", { className: "cc-note" }, "رصيد للعميل دون مشروع", h("b", null, N(alloc.surplus))),
        h("div", { className: "fk-grid" },
          h(When, { time: true, name: "date", error: err.date, value: date, onChange: setDate }),
          h(Field, { label: "ملاحظة", optional: true }, h(Input, { value: note, "aria-label": "ملاحظة السداد", onChange: (e) => setNote(e.target.value) }))),
        h("div", { className: "fk-actions" }, h(Btn, { main: true, icon: "check", disabled: busy, "data-enter": "customer-payment", onClick: save }, "حفظ السداد"), h(Btn, { disabled: busy, onClick: onDone }, "إلغاء")));
    }

    /** سداد مورد: يُوزَّع تلقائيًا على أقدم الفواتير، وما يزيد رصيد لنا. */
    function SupplierPay({ contact, invoices, owed, addTx, onDone }) {
      const [amount, setAmount] = useState(""), [date, setDate] = useState(today()), [note, setNote] = useState("");
      const { box, err, fail, clear } = useErrors();
      useDraft(!!amount);
      const parts = M.isPositive(amount) ? S.allocatePayment(contact, invoices, Number(amount)) : [];
      const extra = M.isPositive(amount) ? M.round3(Number(amount) - owed) : 0;
      const [save, busy] = useLock(async () => {
        if (!M.isPositive(amount)) return fail("amount", "اكتب المبلغ.");
        if (!date) return fail("date", "اختر التاريخ.");
        const ok = await addTx({ id: newId(), date, type: "credit", amount: Number(amount), note: note.trim() || "سداد عام للمورد", supplierPayment: true, allocations: S.allocatePayment(contact, invoices, Number(amount)) });
        if (!ok) return;
        toast("سُجّل السداد " + N(amount), "success");
        onDone();
      });
      return h("div", { className: "fk-inline", ref: box, onKeyDown: (ev) => submitOnEnter(ev, "supplier-payment") },
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: true, label: "مبلغ السداد", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } }),
          owed > 0 && String(owed) !== amount && h("button", { type: "button", className: "fk-link", onClick: () => { (setAmount(String(owed)), clear("amount")); } }, "كامل المستحق ", N(owed))),
        parts.length > 0 && h("div", { className: "cc-note" }, "يُخصم من أقدم الفواتير", h("b", null, parts.length + " فاتورة")),
        extra > 0 && h("div", { className: "cc-note" }, "رصيد لنا عند المورد", h("b", null, N(extra))),
        h("div", { className: "fk-grid" },
          h(When, { name: "date", error: err.date, value: date, onChange: setDate }),
          h(Field, { label: "ملاحظة", optional: true }, h(Input, { value: note, "aria-label": "ملاحظة السداد", onChange: (e) => setNote(e.target.value) }))),
        h("div", { className: "fk-actions" }, h(Btn, { main: true, icon: "check", disabled: busy, "data-enter": "supplier-payment", onClick: save }, "حفظ السداد"), h(Btn, { disabled: busy, onClick: onDone }, "إلغاء")));
    }

    /** حركة يدوية: دين قديم أو تسوية، بلا مشروع ولا فاتورة. */
    function MoveForm({ supplier, addTx, onDone }) {
      const [type, setType] = useState("debit"), [amount, setAmount] = useState(""), [date, setDate] = useState(today()), [note, setNote] = useState("");
      const { box, err, fail, clear } = useErrors();
      useDraft(!!amount);
      const [save, busy] = useLock(async () => {
        if (!M.isPositive(amount)) return fail("amount", "اكتب المبلغ.");
        if (!date) return fail("date", "اختر التاريخ.");
        if (!(await addTx({ id: newId(), date, type, amount: Number(amount), note: note.trim() }))) return;
        toast("سُجّلت الحركة", "success");
        onDone();
      });
      return h("div", { className: "fk-inline", ref: box, onKeyDown: (ev) => submitOnEnter(ev, "contact-tx") },
        h(Tiles, { compact: true, label: "نوع الحركة", value: type, onChange: setType, options: [
          { value: "debit", label: supplier ? "دين علينا" : "دين عليه", icon: "trendUp", tone: "var(--st-bad)" },
          { value: "credit", label: supplier ? "رصيد لنا" : "رصيد له", icon: "trendDown", tone: "var(--st-complete)" }] }),
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: true, label: "مبلغ الحركة", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } })),
        h("div", { className: "fk-grid" },
          h(When, { name: "date", error: err.date, value: date, onChange: setDate }),
          h(Field, { label: "ملاحظة", optional: true }, h(Input, { value: note, "aria-label": "ملاحظة الحركة", onChange: (e) => setNote(e.target.value) }))),
        h("div", { className: "fk-actions" }, h(Btn, { main: true, icon: "check", disabled: busy, "data-enter": "contact-tx", onClick: save }, "حفظ الحركة"), h(Btn, { disabled: busy, onClick: onDone }, "إلغاء")));
    }

    return function ContactCard({ contact, supplier, icon, invoices = [], projects = [], income = [], existing = [], onClose, onSave, onDelete, onApplyBatch, onDeleteIncome, onOpenProject, onOpenInvoice }) {
      const [tab, setTab] = useState("main"), [form, setForm] = useState(""), [ask, setAsk] = useState(""), [draft, setDraft] = useState({}), [saving, setSaving] = useState(false);
      const txs = contact.transactions || [];
      const st = supplier ? S.supplierStatement(contact, invoices) : null, due = supplier ? null : P.customerOutstanding(contact, projects, income);
      const net = supplier ? M.round3(st.owed - st.credit) : due.total, manual = supplier ? st.manualNet : due.ledger;
      const sums = supplier ? [] : projects.map((p) => ({ p, s: P.projectSummary(p, income) }));
      const total = (k) => M.round3(sums.reduce((t, x) => t + x.s[k], 0));
      const stats = (supplier
        ? [["الفواتير الآجلة", st.totalInvoices], ["المسدد منها", st.invoicePaid]]
        : [["تكلفة المشاريع", total("cost")], ["الواصل", M.round3(total("paid") + due.directPaid)], total("waived") > 0 && ["المتغاضى عنه", total("waived")]]
      ).concat([manual !== 0 && ["حركات يدوية", FD.text.signedNumber(manual > 0, manual)]]).filter((x) => x && x[1] !== 0);

      /* البيانات: تُحفظ مرة واحدة بزر «حفظ التعديلات» */
      const val = { name: contact.name || "", phone: contact.phone || "", notes: contact.notes || "", ...draft }, fields = Object.keys(LABELS).filter((k) => k in draft);
      const edit = (k, v) => setDraft((cur) => { const next = { ...cur, [k]: v }; if (v === (contact[k] || "")) delete next[k]; return next; });
      const nameErr = !val.name.trim() ? "الاسم فارغ" : "name" in draft && nameTaken(existing, val.name) ? "الاسم مسجّل لجهة أخرى" : "";
      useDraft(fields.length > 0);
      const saveInfo = async () => {
        if (!fields.length) return true;
        if (nameErr) { toast(nameErr + "."); return false; }
        setSaving(true);
        const ok = await onSave({ ...contact, ...Object.fromEntries(fields.map((k) => [k, draft[k].trim()])), __base: contact }, { retry: false });
        setSaving(false);
        if (ok) setDraft({});
        return !!ok;
      };
      const addTx = (t) => onSave({ ...contact, transactions: [t, ...txs], __base: contact }, { retry: false });
      const removeTx = (id) => { (onSave({ ...contact, transactions: txs.filter((t) => t.id !== id), __base: contact }, { undo: "حُذفت الحركة" }), setAsk("")); };
      const leave = (go) => (store.hasDraft() ? toast("احفظ ما كتبته أو تراجع عنه أولًا.") : go());

      /* سجل واحد بالأحدث: الحركات، والسداد العام للعميل المحفوظ في الواردات */
      const debtIds = new Map(invoices.filter((v) => v.debtTransactionId).map((v) => [v.debtTransactionId, v]));
      const moves = txs
        .map((t) => {
          const inv = supplier ? debtIds.get(t.id) : null, plus = t.type === "debit";
          return { id: t.id, date: t.date, amount: t.amount, plus, inv, title: inv ? "فاتورة" + (inv.invoiceNumber ? " #" + inv.invoiceNumber : " " + inv.type) : t.supplierPayment ? "سداد" : plus ? (supplier ? "دين علينا" : "دين عليه") : supplier ? "رصيد لنا" : "رصيد له", note: inv || t.note === "سداد عام للمورد" ? "" : t.note, drop: () => removeTx(t.id) };
        })
        .concat(supplier ? [] : P.customerDirectPayments(contact, income).map((e) => ({ id: e.id, date: e.date, amount: e.amount, plus: false, title: "سداد", note: e.description === "سداد عام من العميل" ? "" : e.description, drop: () => { (onDeleteIncome(e.id), setAsk("")); } })))
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.id).localeCompare(String(a.id)));
      const bills = supplier ? invoices.filter((v) => v.supplierId === contact.id).map((v) => ({ v, left: ((st.rows.find((r) => r.invoice.id === v.id) || {}).remaining) || 0 })).sort((a, b) => (b.left > 0) - (a.left > 0) || String(b.v.date || "").localeCompare(String(a.v.date || ""))) : [];
      const works = sums.slice().sort((a, b) => (b.s.remaining > 0) - (a.s.remaining > 0) || String(b.p.dateCreated || "").localeCompare(String(a.p.dateCreated || "")));
      const moreMain = useMore(supplier ? bills : works, contact.id), moreMoves = useMore(moves, contact.id);
      const blocks = supplier ? S.supplierDeleteBlockers(contact, invoices) : P.customerDeleteBlockers(contact, projects, income);
      const [remove, removing] = useLock(onDelete);

      const tone = net === 0 ? "is-zero" : net > 0 ? "is-bad" : "is-good";
      const side = net === 0 ? "لا يوجد رصيد" : supplier ? (net > 0 ? "علينا له" : "لنا عنده") : net > 0 ? "عليه لنا" : "له عندنا";
      const row = (key, onClick, title, sub, end) => h("button", { key, type: "button", className: "cc-row", onClick }, h("span", { className: "fk-row-text" }, h("b", null, title), h("small", null, sub)), h("span", { className: "cc-end" }, end));
      const tabs = [
        { key: "main", label: supplier ? "الفواتير" : "المشاريع", icon: supplier ? "receipt" : "factory", count: supplier ? bills.length : works.length },
        { key: "moves", label: "الحركات", icon: "wallet", count: moves.length },
        { key: "info", label: "البيانات", icon: "user" },
      ];

      return h(Modal, { title: contact.name, sub: supplier ? "مورّد" : "عميل", icon, onClose, onSaveClose: fields.length ? saveInfo : undefined, wide: true, size: "lg", status: true },
        h(
          "div",
          { className: "cc-side" },
          h("section", { className: "cc-hero " + tone },
          h("div", { className: "cc-net" }, h("span", null, side), net !== 0 && h("strong", null, N(Math.abs(net)), h("small", null, " د.ل"))),
          stats.length > 0 && h("dl", null, stats.map(([k, v]) => h("div", { key: k }, h("dt", null, k), h("dd", null, typeof v === "number" ? N(v) : v)))),
        ),
        h("div", { className: "cc-actions" },
          h(Btn, { main: true, icon: "wallet", "aria-expanded": form === "pay", onClick: () => setForm(form === "pay" ? "" : "pay") }, supplier ? "سداد للمورد" : "استلام سداد"),
          h(Btn, { icon: "plus", "aria-expanded": form === "move", onClick: () => setForm(form === "move" ? "" : "move") }, "حركة يدوية"),
          h(Btn, { icon: "printer", onClick: () => printStatement(supplier ? "supplier" : "customer", contact, { invoices, projects, income }) }, "كشف حساب"),
          contact.phone && h("a", { className: "fk-btn", href: "tel:" + contact.phone.replace(/[^\d+]/g, "") }, h(D, { name: "phone", size: 16 }), h("bdi", { dir: "ltr" }, contact.phone))),
        ),
        form === "pay" && (supplier ? h(SupplierPay, { contact, invoices, owed: st.owed, addTx, onDone: () => setForm("") }) : h(CustomerPay, { contact, projects, income, onApplyBatch, onDone: () => setForm("") })),
        form === "move" && h(MoveForm, { supplier, addTx, onDone: () => setForm("") }),
        h(Tabs, { label: "أقسام البطاقة", value: tab, onChange: setTab, tabs }),

        tab === "main" && h("div", { className: "cc-list", ref: moreMain.anchor },
          supplier
            ? moreMain.items.map(({ v, left }) => row(v.id, () => leave(() => onOpenInvoice(v.id)), v.invoiceNumber ? "#" + v.invoiceNumber : v.type, day(v.date) + (left > 0 && left < Number(v.amount) ? "، باقي " + N(left) : ""),
                h(React.Fragment, null, h("span", { className: "pill " + (left > 0 ? "pill-bad" : "pill-good") }, left > 0 ? "غير مسددة" : "مسددة"), h("b", null, N(v.amount)))))
            : moreMain.items.map(({ p, s }) => row(p.id, () => leave(() => { (onOpenProject(p.id), onClose()); }), p.location || "بدون موقع", day(p.dateCreated) + (s.remaining > 0 ? "، باقي " + N(s.remaining) : ""),
                h(React.Fragment, null, s.completed ? h(SettleMark, { summary: s }) : h(StatusPill, { status: p.status }), h("b", null, s.cost ? N(s.cost) : "—")))),
          h(MoreBar, { m: moreMain }),
          !(supplier ? bills : works).length && h(Empty, { text: supplier ? "لا توجد فواتير" : "لا توجد مشاريع" })),

        tab === "moves" && h("div", { className: "cc-list", ref: moreMoves.anchor },
          moreMoves.items.map((t) =>
            h("div", { key: t.id, className: "cc-row" },
              h("span", { className: "cc-mark " + (t.plus ? "is-bad" : "is-good") }, h(D, { name: t.plus ? "trendUp" : "trendDown", size: 15 })),
              h("span", { className: "fk-row-text" }, h("b", null, t.title), h("small", null, day(t.date) + (t.note ? "، " + t.note : ""))),
              ask === t.id ? h(Confirm, { onConfirm: t.drop, onCancel: () => setAsk("") }) : h("span", { className: "cc-end" }, h("b", { dir: "ltr", className: t.plus ? "is-bad" : "is-good" }, FD.text.signedNumber(t.plus, t.amount)),
                /* قيد الفاتورة يُحذف بحذف الفاتورة نفسها */
                t.inv ? h("button", { type: "button", className: "fk-x", "aria-label": "فتح الفاتورة", onClick: () => leave(() => onOpenInvoice(t.inv.id)) }, h(D, { name: "receipt", size: 15 })) : h(Trash, { label: "حذف الحركة", onClick: () => setAsk(t.id) })))),
          h(MoreBar, { m: moreMoves }),
          !moves.length && h(Empty, { text: "لا توجد حركات" })),

        tab === "info" && h("div", { className: "cc-info" },
          h("div", { className: "fk-grid", onKeyDown: (ev) => ev.key === "Enter" && ev.target.tagName === "INPUT" && saveInfo() },
            h(Field, { label: "الاسم", error: nameErr }, h(Input, { value: val.name, "aria-label": "الاسم", onChange: (e) => edit("name", e.target.value) })),
            h(Field, { label: "الهاتف" }, h(Input, { icon: "phone", type: "tel", inputMode: "tel", value: val.phone, "aria-label": "الهاتف", onChange: (e) => edit("phone", e.target.value) }))),
          h(Field, { label: "ملاحظات" }, h(Area, { value: val.notes, "aria-label": "ملاحظات", onChange: (e) => edit("notes", e.target.value) })),
          h("div", { className: "cc-delete" },
            blocks.length
              ? h("span", null, h(D, { name: "alert", size: 15 }), "لا يمكن حذفه، لأن له ", blocks.join(" و"))
              : ask === "contact"
                ? h(React.Fragment, null, h("span", null, "حذف «", contact.name, "» نهائيًا؟"), h(Btn, { disabled: removing, onClick: () => setAsk("") }, "إلغاء"), h("button", { type: "button", className: "fk-btn is-danger", disabled: removing, onClick: remove }, removing ? "جارٍ الحذف…" : "تأكيد الحذف"))
                : h("button", { type: "button", className: "cc-del-btn", onClick: () => setAsk("contact") }, h(D, { name: "trash", size: 15 }), supplier ? "حذف المورد" : "حذف العميل"))),
        h(DraftBar, { fields: fields.map((k) => LABELS[k]), error: nameErr, busy: saving, onSave: saveInfo, onReset: () => setDraft({}) }));
    };
  };
})();
