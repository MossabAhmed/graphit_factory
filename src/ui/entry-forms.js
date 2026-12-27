/* نوافذ الإضافة والتعديل: مشروع، فاتورة، مصروف، وارد، عميل/مورد/عامل، حركة شخصية، مادة مخزون.
   كل نموذج يجمع الحقول ويتحقق منها ثم يسلّم سجلًا جاهزًا إلى onAdd / onCreate. الحفظ نفسه في src/data/store.js، والحساب في src/domain. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.entryForms = ({ React, D, N, FD, Modal, kit, useLock, lists, words, newId, today, now, toLocal, nameTaken, recalcLine, TypeIconButton }) => {
    const { useState, useMemo, useRef } = React, h = React.createElement, M = FD.money, P = FD.projects;
    const { useDraft, useErrors, Field, Input, Area, Amount, Tiles, Switch, When, Combo, CustomerField, Section, Sheet } = kit;
    const opts = (names, map) => names.map((n) => ({ value: n, label: n, ...(map[n] || {}) }));
    const PRODUCT = opts(lists.products, { تكس: { tex: "rough" }, سيليكات: { tex: "fine" }, كلاهما: { tex: "both" } });
    const EXPENSE_ICONS = { نفط: { icon: "fuel" }, حوالات: { icon: "send" }, رواتب: { icon: "users" }, إيجار: { icon: "home" }, "أجرة سيارة": { icon: "truck" }, أخرى: { icon: "more" } };
    const INVOICE_ICONS = { "مواد خام": { icon: "package" }, "مواد بناء": { icon: "bricks" }, كهرباء: { icon: "bolt" }, أخرى: { icon: "more" } };
    const UNITS = ["كيس", "لتر", "م", "قطعة"];
    /** اختيار النوع، وآخر خانة تضيف نوعًا جديدًا يبقى للمرات القادمة ويظهر في التقارير. onAdd(name, icon) ← الاسم المعتمد أو false.
        custom: أيقونات رفعها المستخدم. لوحة الإضافة تطفو فوق ما تحتها (أو فوق الأنواع إن ضاق المكان) فلا يتحرك النموذج. */
    function TypeTiles({ types, icons, custom = {}, value, onChange, onAdd, label }) {
      const [name, setName] = useState(null), [icon, setIcon] = useState(""), [up, setUp] = useState(false), root = useRef(null);
      const close = () => { (setName(null), setIcon("")); };
      const [add, busy] = useLock(async () => {
        const ok = await onAdd(name, icon);
        if (ok) { onChange(ok); close(); }
      });
      const start = () => {
        const form = root.current.closest(".fk-form"), foot = form && form.querySelector(".fk-foot");
        setUp(!!foot && foot.getBoundingClientRect().top - root.current.getBoundingClientRect().bottom < 150);
        setName("");
      };
      const look = (t) => (custom[t] ? { img: custom[t] } : icons[t] || { icon: "circleDot" });
      const options = opts(types.includes(value) ? types : [...types, value], Object.fromEntries(types.map((t) => [t, look(t)])));
      return h("div", { className: "type-pick", ref: root },
        h(Tiles, { options: onAdd ? [...options, { value: "+", label: "نوع جديد", icon: "plus" }] : options, value, label, onChange: (v) => (v === "+" ? (name === null ? start() : close()) : onChange(v)) }),
        name !== null && h("div", { className: "type-pop" + (up ? " is-up" : ""), role: "group", "aria-label": "إضافة نوع جديد", onKeyDown: (e) => {
          if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); if (name.trim()) add(); }
          if (e.key === "Escape") { e.stopPropagation(); e.nativeEvent.stopPropagation(); close(); }
        } },
          h("div", { className: "type-pop-row" },
            h(TypeIconButton, { value: icon, onChange: setIcon, label: icon ? "تغيير الأيقونة" : "رفع أيقونة" }),
            h(Input, { value: name, autoFocus: true, maxLength: FD.types.MAX_NAME, placeholder: "اسم النوع، مثال: صيانة", "aria-label": "اسم النوع الجديد", onChange: (e) => setName(e.target.value) })),
          h("div", { className: "type-pop-row" },
            h("small", null, icon ? h("button", { type: "button", className: "fk-link", onClick: () => setIcon("") }, "إزالة الأيقونة") : "الأيقونة اختيارية: أي صورة من جهازك"),
            h("button", { type: "button", className: "fk-btn", onClick: close }, "إلغاء"),
            h("button", { type: "button", className: "fk-btn is-main", disabled: busy || !name.trim(), onClick: add }, "إضافة النوع"))));
    }

    const line = (label, value) => h("div", { className: "fk-slip-line" }, h("span", null, label), h("b", null, value));

    /* ورقة المعاينة: ما سيُحفظ كما كُتب، تتحدث مع كل حقل (الشاشات الواسعة فقط) */
    const Slip = ({ title, sub, children, total, totalLabel, note }) =>
      h("div", { className: "fk-slip" }, h("div", { className: "fk-slip-head" }, h("b", null, title), sub && h("span", null, sub)), h("div", { className: "fk-slip-body" }, children),
        total != null && h("div", { className: "fk-slip-total" }, h("span", null, totalLabel), h("strong", null, total), note && h("small", null, note)));

    function ProjectForm({ onClose, onCreate, customers, projects = [] }) {
      const [customer, setCustomer] = useState(null), [pending, setPending] = useState(null);
      const [phone, setPhone] = useState(""), [created, setCreated] = useState(today()), [location, setLocation] = useState("");
      const [type, setType] = useState(lists.products[0]), [notes, setNotes] = useState("");
      const [paid, setPaid] = useState(false), [amount, setAmount] = useState(""), [payDate, setPayDate] = useState(now()), [payNote, setPayNote] = useState(""), [counted, setCounted] = useState(true);
      const { box, err, fail, clear } = useErrors(), [send, busy] = useLock(onCreate);
      const who = pending || customer;
      useDraft(!!(who || phone || location || notes || amount));
      const places = useMemo(() => [...new Set(projects.map((p) => (p.location || "").trim()).filter(Boolean))], [projects]);
      const count = useMemo(() => { const m = new Map(); projects.forEach((p) => p.customerId && m.set(p.customerId, (m.get(p.customerId) || 0) + 1)); return (c) => m.get(c.id) || 0; }, [projects]);
      const submit = () => {
        if (!who) return fail("customer", "اختر العميل، أو اكتب اسمه لإضافته.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(created)) return fail("created", "اختر تاريخ إنشاء المشروع.");
        if (paid && !M.isPositive(amount)) return fail("amount", "اكتب مبلغ الدفعة، أو أغلق خيار الدفعة الأولى.");
        if (paid && !payDate) return fail("payDate", "اختر تاريخ الدفعة.");
        if (paid && payDate.slice(0, 10) < created) return fail("payDate", "الدفعة قبل تاريخ إنشاء المشروع.");
        const pay = paid ? { id: newId(), date: payDate, amount: Number(amount), includeInIncome: counted, description: payNote.trim() || "دفعة عند إنشاء المشروع" } : null;
        return send({
          id: newId(), customerId: who.id, customerName: who.name, phone: phone.trim() || who.phone || "", location: location.trim(), productType: type, status: "جديد",
          dateCreated: created, notes: notes.trim(), items: [], measurements: [], payments: pay ? [pay] : [], completedAt: null,
        }, pending);
      };
      const tex = (PRODUCT.find((o) => o.value === type) || {}).tex;
      return h(Modal, { title: "مشروع جديد", sub: "العميل ثم بيانات الموقع، والدفعة الأولى إن وُجدت", icon: "factory", onClose, wide: true, form: true },
        h(Sheet, {
          boxRef: box, enter: "project", button: "إنشاء المشروع", icon: "plus", busy, onSubmit: submit,
          total: paid && M.isPositive(amount) ? N(amount) + " د.ل" : null, totalLabel: "الدفعة الأولى",
          side: h(Slip, { title: who ? who.name : "اسم العميل", sub: location.trim() || "موقع المشروع", total: paid && M.isPositive(amount) ? N(amount) : null, totalLabel: "الواصل", note: paid && M.isPositive(amount) ? words(Number(amount)) : "" },
            h("i", { className: "fk-tex fk-slip-tex tex-" + tex, "aria-hidden": "true" }), line("نوع المنتج", type), line("تاريخ الإنشاء", FD.dates.dayMonthYear(created) || "—"), line("الهاتف", phone.trim() || (who && who.phone) || "—")),
          steps: [
            { key: "who", label: "العميل", icon: "user", body: h(Section, { title: "العميل" },
            h(Field, { name: "customer", error: err.customer }, h(CustomerField, {
              customers, customerId: customer && customer.id, pending, count,
              onPick: (c) => { (setCustomer(c), clear("customer")); }, onNew: (c) => { (setPending(c), setCustomer(null), clear("customer")); },
            }))) },
            { key: "work", label: "المشروع", icon: "factory", body: h(Section, { title: "المشروع" },
            h(Field, { label: "موقع المشروع" }, h(Input, { icon: "mappin", value: location, list: "fk-places", placeholder: "الحي أو المنطقة", "aria-label": "موقع المشروع", onChange: (e) => setLocation(e.target.value) }), h("datalist", { id: "fk-places" }, places.map((p) => h("option", { key: p, value: p })))),
            h(Field, { label: "نوع المنتج المطلوب" }, h(Tiles, { options: PRODUCT, value: type, onChange: setType, label: "نوع المنتج" })),
            h("div", { className: "fk-grid" },
              h(When, { label: "تاريخ الإنشاء", name: "created", error: err.created, value: created, onChange: (v) => { (setCreated(v), clear("created")); } }),
              h(Field, { label: "هاتف خاص بالمشروع", optional: true }, h(Input, { icon: "phone", type: "tel", inputMode: "tel", value: phone, "aria-label": "هاتف المشروع", placeholder: (who && who.phone) || "هاتف العميل", onChange: (e) => setPhone(e.target.value) }))),
            h(Field, { label: "ملاحظات", optional: true }, h(Area, { value: notes, "aria-label": "ملاحظات", onChange: (e) => setNotes(e.target.value) }))) },
            { key: "pay", label: "الدفعة الأولى", icon: "wallet", body: h(Section, { title: "الدفعة الأولى" },
            h(Switch, { icon: "wallet", checked: paid, onChange: setPaid, title: "استلمت دفعة من الزبون", sub: "تُسجَّل على المشروع وفي الواردات" }),
            paid && h("div", { className: "fk-reveal" },
              h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: true, label: "مبلغ الدفعة الأولى", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } })),
              h("div", { className: "fk-grid" },
                h(When, { time: true, label: "وقت الدفعة", name: "payDate", error: err.payDate, value: payDate, onChange: (v) => { (setPayDate(v), clear("payDate")); } }),
                h(Field, { label: "ملاحظة الدفعة", optional: true }, h(Input, { value: payNote, "aria-label": "ملاحظة الدفعة", onChange: (e) => setPayNote(e.target.value) }))),
              h(Switch, { checked: counted, onChange: setCounted, title: "احتسابها ضمن الواردات" }))) },
          ],
        }));
    }

    const blankLine = () => ({ name: "", quantity: "", unit: "قطعة", unitPrice: "", total: "" });
    const str = (v) => (v == null ? "" : String(v));
    function InvoiceForm({ types, typeIcons, onAddType, onAdd, projects, suppliers, initialInvoice: r = null }) {
      const gross0 = r ? Number(r.grossAmount != null ? r.grossAmount : Number(r.amount || 0) + Number(r.discountAmount || 0)) : 0;
      const [type, setType] = useState((r && r.type) || types[0]), [no, setNo] = useState((r && r.invoiceNumber) || ""), [date, setDate] = useState((r && r.date) || today());
      const [supplierId, setSupplierId] = useState((r && r.supplierId) || ""), [supplierName, setSupplierName] = useState((r && r.supplierName) || "");
      const [debt, setDebt] = useState(!!(r && r.debtTransactionId)), [projectId, setProjectId] = useState((r && r.projectId) || "");
      const [gross, setGross] = useState(gross0 ? String(gross0) : ""), [discount, setDiscount] = useState(r && r.discountAmount ? String(r.discountAmount) : ""), [desc, setDesc] = useState((r && r.description) || "");
      const start = useMemo(() => (r && r.items && r.items.length ? r.items.map((x) => ({ ...x, quantity: str(x.quantity), unitPrice: str(x.unitPrice), total: str(x.total) })) : []), []);
      const [items, setItems] = useState(start);
      const { box, err, fail, clear } = useErrors(), [send, busy] = useLock(onAdd);
      const supplier = suppliers.find((s) => s.id === supplierId), name = supplier ? supplier.name : supplierName;
      const fromItems = M.itemsTotal(items, "name"), sum = items.length ? fromItems : Number(gross || 0), sums = M.applyDiscount(sum, discount);
      const used = (x) => !!(x.name.trim() || x.quantity || x.unitPrice || x.total);
      const snap = JSON.stringify([type, no, date, supplierId, name, debt, projectId, gross, discount, desc, items.filter(used)]), [first] = useState(snap);
      useDraft(snap !== first);
      const setLine = (i, patch) => { (setItems(items.map((x, j) => (j === i ? recalcLine(x, patch) : x))), clear("items")); };
      const submit = () => {
        const bad = items.findIndex((x) => used(x) && (!x.name.trim() || !M.isPositive(x.total) || !M.isNonNegative(x.quantity || 0) || !M.isNonNegative(x.unitPrice || 0)));
        if (bad >= 0) return fail("items", "البند " + (bad + 1) + (items[bad].name.trim() ? " بلا إجمالي صحيح." : " بلا اسم مادة."));
        if (!M.isPositive(sum)) return fail(items.length ? "items" : "gross", items.length ? "اكتب بندًا واحدًا على الأقل، أو احذف البنود واكتب الإجمالي." : "اكتب إجمالي الفاتورة.");
        if (!M.isNonNegative(discount || 0) || Number(discount || 0) >= sum) return fail("discount", "الخصم يجب أن يكون أقل من الإجمالي.");
        if (!date) return fail("date", "اختر تاريخ الفاتورة.");
        return send({
          id: (r && r.id) || newId(), invoiceNumber: no.trim(), type, supplierId: supplierId || null, supplierName: name.trim(),
          amount: sums.netAmount, grossAmount: sums.grossAmount, discountAmount: sums.discountAmount, date, description: desc.trim(),
          projectId: (type === "مواد بناء" && projectId) || null,
          items: items.filter(used).map((x) => ({ name: x.name.trim(), quantity: Number(x.quantity || 0), unit: x.unit, unitPrice: Number(x.unitPrice || 0), total: Number(x.total) })),
          debtTransactionId: debt && supplierId ? (r && r.debtTransactionId) || newId() : null,
        });
      };
      const net = Math.max(0, sums.netAmount);
      return h(Sheet, {
        boxRef: box, enter: "invoice", button: r ? "حفظ تعديل الفاتورة" : "حفظ الفاتورة", busy, onSubmit: submit, total: N(net) + " د.ل", totalLabel: "الصافي",
        side: h(Slip, { title: name.trim() || "اسم المورّد", sub: [no.trim() && "#" + no.trim(), FD.dates.dayMonthYear(date)].filter(Boolean).join("  "), total: N(net), totalLabel: "الصافي", note: net > 0 ? words(net) : "" },
          line("النوع", type), items.filter((x) => x.name.trim()).map((x, i) => h("div", { key: i, className: "fk-slip-item" }, h("span", null, x.name, M.isPositive(x.quantity) && h("small", null, N(x.quantity), " ", x.unit, " × ", N(x.unitPrice))), h("b", null, N(x.total)))),
          sums.discountAmount > 0 && line("قبل الخصم", N(sums.grossAmount)), sums.discountAmount > 0 && line("الخصم", FD.text.signedNumber(false, sums.discountAmount)),
          line("الدفع", debt && supplierId ? "آجلة، دين علينا" : "مدفوعة")),
          steps: [
            { key: "who", label: "المورّد", icon: "briefcase", body: h(React.Fragment, null, h(Section, { title: "المورّد" },
          !supplierId && supplierName
            ? h("div", { className: "fk-picked" }, h(kit.Avatar, { name: supplierName }), h("span", { className: "fk-row-text" }, h("b", null, supplierName), h("small", null, "اسم فقط، غير مربوط بحساب مورّد")), h("button", { type: "button", className: "fk-change", onClick: () => setSupplierName("") }, "تغيير"))
            : h(Combo, {
                items: suppliers, value: supplierId, label: "المورّد", placeholder: "اكتب اسم المورّد أو الجهة",
                view: (s) => ({ title: s.name, sub: s.phone || "مورّد مسجّل" }), search: (s) => s.name + " " + (s.phone || ""),
                onSelect: (id) => { (setSupplierId(id), setSupplierName("")); },
                createLabel: (t) => "كتابة «" + t + "» دون تسجيله مورّدًا", onCreate: (t) => { (setSupplierId(""), setSupplierName(t), setDebt(false)); },
              }),
          supplierId
            ? h(Tiles, { compact: true, label: "حالة الدفع", value: debt ? "debt" : "paid", onChange: (v) => setDebt(v === "debt"), options: [{ value: "paid", label: "مدفوعة نقدًا", icon: "check", tone: "var(--st-complete)" }, { value: "debt", label: "آجلة، دين علينا", icon: "alert", tone: "var(--st-bad)" }] })
            : h("div", { className: "fk-hint" }, "الفاتورة الآجلة تحتاج مورّدًا مسجّلًا حتى تدخل في حسابه.")),
h(Section, { title: "نوع الفاتورة" },
          h(TypeTiles, { types, icons: INVOICE_ICONS, custom: typeIcons, onAdd: onAddType, value: type, onChange: setType, label: "نوع الفاتورة" }),
          type === "مواد بناء" && h(Field, { label: "تحميل التكلفة على مشروع", optional: true },
            h(Combo, {
              items: projects, value: projectId, onSelect: setProjectId, icon: "factory", label: "المشروع", placeholder: "اكتب اسم الزبون أو الموقع",
              view: (p) => ({ title: p.customerName, sub: p.location || "بدون موقع" }), search: (p) => [p.customerName, p.location, p.phone].join(" "),
            }),
            projectId && h("button", { type: "button", className: "fk-link", onClick: () => setProjectId("") }, "إلغاء ربط المشروع")))) },
            { key: "sum", label: "المبلغ والبنود", icon: "wallet", body: h(Section, { title: "المبلغ", aside: h("span", { className: "fk-days" }, [[false, "إجمالي فقط"], [true, "بنود مفصّلة"]].map(([on, lb]) => h("button", { key: lb, type: "button", "aria-pressed": !!items.length === on, onClick: () => on !== !!items.length && (!on && items.some(used) && !window.confirm("ستُحذف البنود المكتوبة ويبقى إجماليها. متابعة؟") ? null : (on ? setItems([blankLine()]) : (setGross(fromItems ? String(fromItems) : gross), setItems([])), clear("items"))) }, lb))) },
          items.length
            ? h(Field, { name: "items", error: err.items },
                h("div", { className: "fk-lines" },
                  h("div", { className: "fk-line-head", "aria-hidden": "true" }, ["المادة", "الكمية", "الوحدة", "السعر", "الإجمالي", ""].map((t, i) => h("span", { key: i }, t))),
                  items.map((x, i) =>
                    h("div", { key: i, className: "fk-line" },
                      h("label", { className: "is-name" }, h("small", null, "المادة"), h(Input, { value: x.name, "aria-label": "اسم المادة " + (i + 1), onChange: (e) => setLine(i, { name: e.target.value }) })),
                      h("label", null, h("small", null, "الكمية"), h(Amount, { label: "الكمية " + (i + 1), value: x.quantity, onChange: (v) => setLine(i, { quantity: v }) })),
                      h("label", null, h("small", null, "الوحدة"), h(Input, { value: x.unit, list: "fk-units", "aria-label": "الوحدة " + (i + 1), onChange: (e) => setLine(i, { unit: e.target.value }) })),
                      h("label", null, h("small", null, "السعر"), h(Amount, { label: "السعر " + (i + 1), value: x.unitPrice, onChange: (v) => setLine(i, { unitPrice: v }) })),
                      h("label", null, h("small", null, "الإجمالي"), h(Amount, { label: "إجمالي البند " + (i + 1), value: x.total, onChange: (v) => setLine(i, { total: v }) })),
                      h("button", { type: "button", className: "fk-x", "aria-label": "حذف البند " + (i + 1), disabled: items.length === 1, onClick: () => setItems(items.filter((z, j) => j !== i)) }, h(D, { name: "x", size: 15 })))),
                  h("datalist", { id: "fk-units" }, UNITS.map((u) => h("option", { key: u, value: u }))),
                  h("button", { type: "button", className: "fk-add", onClick: () => setItems([...items, blankLine()]) }, h(D, { name: "plus", size: 15 }), "إضافة بند")))
            : h(Field, { name: "gross", error: err.gross }, h(Amount, { big: true, label: "إجمالي الفاتورة قبل الخصم", value: gross, onChange: (v) => { (setGross(v), clear("gross")); } })),
            h(Field, { label: "الخصم", optional: true, name: "discount", error: err.discount }, h(Amount, { label: "الخصم", unit: "د.ل", value: discount, onChange: (v) => { (setDiscount(v), clear("discount")); } }))) },
            { key: "more", label: "التاريخ والرقم", icon: "calendar", body: h("div", { className: "fk-grid" },
            h(When, { label: "تاريخ الفاتورة", name: "date", error: err.date, value: date, onChange: (v) => { (setDate(v), clear("date")); } }),
            h(Field, { label: "رقم الفاتورة", optional: true }, h(Input, { value: no, "aria-label": "رقم الفاتورة", onChange: (e) => setNo(e.target.value) })),
            h(Field, { label: "وصف", optional: true }, h(Input, { value: desc, "aria-label": "وصف الفاتورة", onChange: (e) => setDesc(e.target.value) }))) },
          ],
      });
    }

    function ExpenseForm({ types, typeIcons, onAddType, onAdd, initialExpense: a = null }) {
      const [type, setType] = useState((a && a.type) || types[0]), [amount, setAmount] = useState(a && a.amount ? String(a.amount) : ""), [date, setDate] = useState(toLocal(a && a.date)), [desc, setDesc] = useState((a && a.description) || "");
      const { box, err, fail, clear } = useErrors();
      useDraft(amount !== (a && a.amount ? String(a.amount) : "") || desc !== ((a && a.description) || "") || (!!a && (type !== a.type || date !== toLocal(a.date))));
      const submit = () => {
        if (!M.isPositive(amount)) return fail("amount", "اكتب مبلغ المصروف.");
        if (!date) return fail("date", "اختر تاريخ المصروف.");
        return onAdd({ id: (a && a.id) || newId(), type, amount: Number(amount), date, description: desc.trim() });
      };
      return h(Sheet, { boxRef: box, enter: "expense", button: a ? "حفظ تعديل المصروف" : "حفظ المصروف", onSubmit: submit },
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: !a, label: "مبلغ المصروف", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } })),
        h(Field, { label: "نوع المصروف" }, h(TypeTiles, { types, icons: EXPENSE_ICONS, custom: typeIcons, onAdd: onAddType, value: type, onChange: setType, label: "نوع المصروف" })),
        h(When, { time: true, label: "التاريخ والساعة", name: "date", error: err.date, value: date, onChange: (v) => { (setDate(v), clear("date")); } }),
        h(Field, { label: "وصف", optional: true }, h(Input, { value: desc, "aria-label": "وصف المصروف", placeholder: "مثال: وقود المولّد", onChange: (e) => setDesc(e.target.value) })));
    }

    function IncomeForm({ onAdd, projects, customers = [], income = [], initialIncome: r = null }) {
      const byName = r && !r.customerId && !r.projectId && r.customerName ? customers.find((c) => M.normalizeName(c.name) === M.normalizeName(r.customerName)) : null;
      const [projectId, setProjectId] = useState((r && r.projectId) || ""), [customerId, setCustomerId] = useState((r && r.customerId) || (byName && byName.id) || ""), [name, setName] = useState((r && r.customerName) || "");
      const [mode, setMode] = useState(!r || r.projectId ? "project" : customerId ? "customer" : "free");
      const [amount, setAmount] = useState(r && r.amount ? String(r.amount) : ""), [date, setDate] = useState(toLocal(r && r.date)), [desc, setDesc] = useState((r && r.description) || ""), [counted, setCounted] = useState(!r || r.includeInIncome !== false);
      const { box, err, fail, clear } = useErrors(), [send, busy] = useLock(onAdd);
      const snap = JSON.stringify([projectId, customerId, name, mode, amount, desc, counted, r ? date : ""]), [first] = useState(snap);
      useDraft(snap !== first);
      const project = mode === "project" ? projects.find((p) => p.id === projectId) : null, customer = mode === "customer" ? customers.find((c) => c.id === customerId) : null;
      const left = project && !r ? P.projectSummary(project, income).remaining : 0;
      const submit = () => {
        if (mode === "project" && !project) return fail("link", "اختر المشروع، أو غيّر الربط في الأعلى.");
        if (mode === "customer" && !customer) return fail("link", "اختر الزبون.");
        if (!M.isPositive(amount)) return fail("amount", "اكتب المبلغ المستلم.");
        if (!date) return fail("date", "اختر تاريخ الوارد.");
        return send({
          ...r, id: (r && r.id) || newId(), paymentId: r ? r.paymentId : undefined, projectId: project ? project.id : null, customerId: customer ? customer.id : null,
          customerName: project ? project.customerName : customer ? customer.name : name.trim(), paymentScope: project ? "project" : "customer", amount: Number(amount), date, includeInIncome: counted, description: desc.trim(),
        });
      };
      return h(Sheet, { boxRef: box, enter: "income", button: r ? "حفظ تعديل الوارد" : "حفظ الوارد", busy, onSubmit: submit },
        h(Field, { label: "هذا الوارد", name: "link", error: err.link },
          h(Tiles, { compact: true, label: "ربط الوارد", value: mode, onChange: (v) => { (setMode(v), clear("link")); }, options: [{ value: "project", label: "دفعة مشروع", icon: "factory" }, { value: "customer", label: "سداد زبون", icon: "user" }, { value: "free", label: "بلا حساب", icon: "wallet" }] }),
          mode === "project" && h(Combo, {
            items: projects, value: projectId, onSelect: (id) => { (setProjectId(id), clear("link")); }, icon: "factory", label: "المشروع", placeholder: "اكتب اسم الزبون أو موقع المشروع",
            view: (p) => { const s = P.projectSummary(p, income); return { title: p.customerName, sub: p.location || "بدون موقع", side: s.remaining > 0 ? "باقي " + N(s.remaining) : s.settled ? "خالص" : p.status }; },
            search: (p) => [p.customerName, p.location, p.phone, p.dateCreated].join(" "),
          }),
          mode === "customer" && h(Combo, { items: customers, value: customerId, onSelect: (id) => { (setCustomerId(id), clear("link")); }, label: "الزبون", placeholder: "اكتب اسم الزبون أو هاتفه", view: (c) => ({ title: c.name, sub: c.phone || "بلا هاتف" }), search: (c) => c.name + " " + (c.phone || ""), empty: "لا يوجد زبائن مسجّلون. أضفهم من الحسابات." }),
          mode === "free" && h(Input, { value: name, "aria-label": "اسم الدافع", placeholder: "اسم الدافع (اختياري)", onChange: (e) => setName(e.target.value) }),
          h("div", { className: "fk-hint" }, mode === "project" ? "يُسجَّل دفعة داخل المشروع ويُخصم من الباقي عليه." : mode === "customer" ? "يُخصم من المستحق على الزبون دون تحديد مشروع." : "يدخل في الواردات فقط ولا يؤثر في حساب أي زبون.")),
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, label: "المبلغ المستلم", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } }),
          left > 0 && String(left) !== amount && h("button", { type: "button", className: "fk-link", onClick: () => { (setAmount(String(left)), clear("amount")); } }, "كامل الباقي ", N(left))),
        h("div", { className: "fk-grid" },
          h(When, { time: true, label: "التاريخ والساعة", name: "date", error: err.date, value: date, onChange: (v) => { (setDate(v), clear("date")); } }),
          h(Field, { label: "وصف", optional: true }, h(Input, { value: desc, "aria-label": "وصف الوارد", onChange: (e) => setDesc(e.target.value) }))),
        h(Switch, { checked: counted, onChange: setCounted, title: "احتسابه ضمن الواردات", sub: "أغلقه إن كان المبلغ محتسبًا في مكان آخر" }));
    }

    function ContactForm({ onAdd, existing = [], withOpening = false, single = "الجهة" }) {
      const [name, setName] = useState(""), [phone, setPhone] = useState(""), [notes, setNotes] = useState(""), [side, setSide] = useState("credit"), [amount, setAmount] = useState(""), [date, setDate] = useState(today());
      const { box, err, fail, clear } = useErrors(), taken = nameTaken(existing, name);
      useDraft(!!(name || phone || notes || amount));
      const submit = () => {
        if (!name.trim()) return fail("name", "اكتب الاسم.");
        if (taken) return fail("name", "هذا الاسم مسجّل مسبقًا.");
        if (amount && Number(amount) && !date) return fail("date", "اختر تاريخ الرصيد الافتتاحي.");
        return onAdd({ id: newId(), name: name.trim(), phone: phone.trim(), notes: notes.trim(), transactions: withOpening && M.isPositive(amount) ? FD.workers.withOpening([], { id: newId(), date, type: side, amount: Number(amount), note: "" }) : [] });
      };
      return h(Sheet, { boxRef: box, enter: "contact", button: "إضافة " + single, icon: "plus", onSubmit: submit },
        h("div", { className: "fk-person" }, h(kit.Avatar, { name: name.trim() || "؟" }),
          h(Field, { label: "الاسم", name: "name", error: err.name || (name.trim() && taken ? "هذا الاسم مسجّل مسبقًا." : "") }, h(Input, { value: name, "aria-label": "الاسم", onChange: (e) => { (setName(e.target.value), clear("name")); } }))),
        h(Field, { label: "رقم الهاتف", optional: true }, h(Input, { icon: "phone", type: "tel", inputMode: "tel", value: phone, "aria-label": "رقم الهاتف", onChange: (e) => setPhone(e.target.value) })),
        h(Field, { label: "ملاحظات", optional: true }, h(Area, { value: notes, "aria-label": "ملاحظات", onChange: (e) => setNotes(e.target.value) })),
        withOpening && h(Section, { title: "الرصيد الافتتاحي" },
          h(Tiles, { compact: true, label: "اتجاه الرصيد", value: side, onChange: setSide, options: [{ value: "credit", label: "له على الشركة", icon: "trendUp", tone: "var(--st-complete)" }, { value: "debit", label: "عليه للشركة", icon: "trendDown", tone: "var(--st-bad)" }] }),
          h("div", { className: "fk-grid" }, h(Field, { label: "المبلغ", optional: true }, h(Amount, { label: "مبلغ الرصيد الافتتاحي", unit: "د.ل", value: amount, onChange: setAmount })), h(When, { name: "date", error: err.date, value: date, onChange: setDate }))));
    }

    function PersonalForm({ onAdd }) {
      const [type, setType] = useState("واصل"), [amount, setAmount] = useState(""), [date, setDate] = useState(today()), [desc, setDesc] = useState("");
      const { box, err, fail, clear } = useErrors();
      useDraft(!!(amount || desc));
      const submit = () => {
        if (!M.isPositive(amount)) return fail("amount", "اكتب المبلغ.");
        if (!date) return fail("date", "اختر التاريخ.");
        return onAdd({ id: newId(), type, amount: Number(amount), date, description: desc.trim() });
      };
      return h(Sheet, { boxRef: box, enter: "personal", button: "حفظ الحركة", onSubmit: submit },
        h(Tiles, { compact: true, label: "نوع الحركة", value: type, onChange: setType, options: [{ value: "واصل", label: "استلمت مبلغًا", icon: "trendUp", tone: "var(--st-complete)" }, { value: "مصروف", label: "صرفت مبلغًا", icon: "trendDown", tone: "var(--st-bad)" }] }),
        h(Field, { name: "amount", error: err.amount }, h(Amount, { big: true, autoFocus: true, label: "المبلغ", value: amount, onChange: (v) => { (setAmount(v), clear("amount")); } })),
        h("div", { className: "fk-grid" }, h(When, { name: "date", error: err.date, value: date, onChange: setDate }), h(Field, { label: "وصف", optional: true }, h(Input, { value: desc, "aria-label": "وصف", onChange: (e) => setDesc(e.target.value) }))));
    }

    function StockForm({ onAdd, existing = [] }) {
      const [name, setName] = useState(""), [quantity, setQuantity] = useState(""), [unit, setUnit] = useState(UNITS[0]), [min, setMin] = useState("");
      const { box, err, fail, clear } = useErrors();
      useDraft(!!(name || quantity || min));
      const submit = () => {
        if (!name.trim()) return fail("name", "اكتب اسم المادة.");
        if (nameTaken(existing, name)) return fail("name", "هذه المادة موجودة في المخزون.");
        return onAdd({ id: newId(), name: name.trim(), quantity: Number(quantity || 0), unit, minThreshold: Number(min || 0) });
      };
      const rest = lists.materials.filter((m) => !nameTaken(existing, m));
      return h(Sheet, { boxRef: box, enter: "inventory", button: "إضافة إلى المخزون", icon: "plus", onSubmit: submit },
        h(Field, { label: "اسم المادة", name: "name", error: err.name }, h(Input, { icon: "package", value: name, "aria-label": "اسم المادة", onChange: (e) => { (setName(e.target.value), clear("name")); } }),
          rest.length > 0 && h("div", { className: "fk-chips" }, rest.map((m) => h("button", { key: m, type: "button", "aria-pressed": name === m, onClick: () => { (setName(m), clear("name")); } }, m)))),
        h(Field, { label: "الوحدة" }, h(Tiles, { compact: true, label: "الوحدة", value: unit, onChange: setUnit, options: UNITS.map((u) => ({ value: u, label: u })) })),
        h("div", { className: "fk-grid" },
          h(Field, { label: "الكمية الحالية" }, h(Amount, { label: "الكمية الحالية", unit, value: quantity, onChange: setQuantity })),
          h(Field, { label: "نبّهني عند", hint: "يظهر تنبيه إذا وصلت الكمية إلى هذا الحد." }, h(Amount, { label: "حد التنبيه", unit, value: min, onChange: setMin }))));
    }

    return { ProjectForm, InvoiceForm, ExpenseForm, IncomeForm, ContactForm, PersonalForm, StockForm, PRODUCT };
  };
})();
