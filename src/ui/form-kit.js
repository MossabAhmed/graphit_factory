/* عناصر النماذج المشتركة: كل نافذة إضافة أو تعديل تُبنى منها فيبقى شكلها وسلوكها واحدًا.
   التنسيق في styles.css (قسم «النماذج»، كل الفئات تبدأ بـ fk-). يأخذ أدوات app.js كوسيط. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};

  /* قراءة الأرقام المكتوبة (عربية، فاصلة عشرية أو آلاف) في src/domain/money.js */
  const { cleanNumber } = window.FactoryDomain.money;
  const initials = (name) => String(name || "؟").trim().replace(/^(شركة|مؤسسة|محل|مصنع)\s+/, "").replace(/^ال(?=.{2})/, "").slice(0, 1);

  window.FactoryUI.formKit = ({ React, D, N, words, store, submitOnEnter, newId, nameTaken, normalize, DateInput, DayButtons, Tabs }) => {
    const { useState, useEffect, useRef } = React, h = React.createElement;

    /** نموذج فيه ما كُتب ولم يُحفظ: النافذة تسأل قبل الإغلاق، والصفحة تحذّر قبل المغادرة. */
    function useDraft(on, page) {
      /* page: المكتوب في صفحة لا في نافذة، فلا يدخل في سؤال إغلاق النوافذ */
      const token = useRef({}), set = page ? store.setDirty : store.setDraft;
      useEffect(() => set(token.current, !!on), [on]);
      useEffect(() => () => set(token.current, false), []);
    }

    /** أخطاء بجانب الحقل نفسه: fail(المفتاح، الرسالة) تنقل المؤشر إليه. الحقل يحمل data-f بالمفتاح نفسه. */
    function useErrors() {
      const [err, setErr] = useState({}), box = useRef(null);
      return {
        box, err,
        clear: (key) => err[key] && setErr({ ...err, [key]: "" }),
        fail: (key, text) => {
          setErr({ [key]: text });
          const el = box.current && box.current.querySelector('[data-f="' + key + '"]');
          if (!el) return;
          /* الحقل في تبويب مغلق: يُفتح تبويبه أولًا (Sheet يستمع لهذا الحدث) */
          el.dispatchEvent(new CustomEvent("fk-reveal", { bubbles: true }));
          el.scrollIntoView({ block: "center", behavior: "smooth" });
          const input = el.matches("input,textarea,button") ? el : el.querySelector("input,textarea,button");
          if (input) input.focus({ preventScroll: true });
        },
      };
    }

    function Field({ label, optional, error, hint, aside, name, children }) {
      return h("div", { className: "fk-field" + (error ? " has-error" : ""), "data-f": name, role: "group", "aria-label": label },
        (label || aside) && h("div", { className: "fk-label" }, h("span", null, label, optional && h("small", null, " اختياري")), aside),
        children,
        error ? h("div", { className: "fk-error", role: "alert" }, h(D, { name: "alert", size: 13 }), error) : hint ? h("div", { className: "fk-hint" }, hint) : null);
    }

    const Input = ({ className, icon, ...rest }) => {
      /* Enter يحفظ النموذج، فزر لوحة مفاتيح الهاتف يقول «تم» */
      const el = h("input", { enterKeyHint: "done", ...rest, className: "fk-in text-sm " + (className || "") });
      return icon ? h("div", { className: "fk-with-icon" }, h(D, { name: icon, size: 16 }), el) : el;
    };
    const Area = (props) => h("textarea", { rows: 2, ...props, className: "fk-in text-sm" });

    /** مبلغ أو كمية: حقل الأرقام الوحيد في الموقع. big = المبلغ الرئيسي في النافذة، وتحته قيمته بالحروف.
        لا تستعمل type="number": المتصفح يحذف منه الفاصلة بصمت فتصبح 12,5 = 125. */
    const grouped = (value) => {
      const text = String(value == null ? "" : value);
      if (!/^\d{4,}(\.\d+)?$/.test(text)) return text;
      const [whole, part] = text.split(".");
      return whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") + (part ? "." + part : "");
    };

    function Amount({ value, onChange, big, unit, label, disabled, placeholder = "0", autoFocus, name, className, onKeyDown }) {
      const ref = useRef(null), [typed, setTyped] = useState(null), [focused, setFocused] = useState(false);
      /* أثناء الكتابة يبقى النص كما كُتب (12,5) والقيمة المحسوبة 12.5. خارج الحقل تُجمَّع الآلاف بمسافة رفيعة (12 500) للقراءة فقط، لا بفاصلة حتى لا تُقرأ 1,250 على أنها 1.25:
         القيمة المحفوظة لا تتغير، وعند العودة للحقل يرجع الرقم بلا فواصل حتى لا تُقرأ الفاصلة عشرية. */
      const shown = typed !== null && cleanNumber(typed) === String(value == null ? "" : value) ? typed : focused ? value : grouped(value);
      useEffect(() => {
        /* على الهاتف لا نفتح لوحة المفاتيح من تلقاء أنفسنا */
        if (autoFocus && ref.current && window.matchMedia && window.matchMedia("(hover: hover)").matches) ref.current.focus();
      }, []);
      const input = h("input", { ref, type: "text", inputMode: "decimal", autoComplete: "off", value: shown, disabled, placeholder, "aria-label": label, "data-f": name, onKeyDown, enterKeyHint: "done", onFocus: () => setFocused(true), onBlur: () => (setTyped(null), setFocused(false)), onChange: (e) => { (setTyped(e.target.value.replace(/[^\d٠-٩۰-۹.,،٫٬]/g, "")), onChange(cleanNumber(e.target.value))); }, className: big ? "fk-big-in" : "fk-in text-sm fk-num " + (className || "") });
      if (!big) return unit ? h("div", { className: "fk-unit" }, input, h("span", null, unit)) : input;
      const n = Number(value);
      return h("div", { className: "fk-big" },
        h("div", { className: "fk-big-row" }, input, h("span", null, unit || "د.ل")),
        h("div", { className: "fk-words" }, n > 0 ? words(n) : "اكتب المبلغ وستظهر قيمته بالحروف هنا"));
    }

    /** اختيار واحد من عدد قليل: أزرار ظاهرة بدل قائمة منسدلة. tex = نقشة طلاء. */
    const Tiles = ({ options, value, onChange, label, compact }) =>
      h("div", { className: "fk-tiles" + (compact ? " is-compact" : ""), role: "radiogroup", "aria-label": label, "data-n": options.length },
        options.map((o) =>
          h("button", { key: o.value, type: "button", role: "radio", "aria-checked": value === o.value, className: "fk-tile" + (o.tex ? " has-tex" : ""), style: o.tone ? { "--tone": o.tone } : undefined, onClick: () => onChange(o.value) },
            o.tex ? h("i", { className: "fk-tex tex-" + o.tex, "aria-hidden": "true" }) : o.img ? h("img", { src: o.img, alt: "", className: "type-img", width: 28, height: 28 }) : o.icon && h(D, { name: o.icon, size: compact ? 15 : 19 }),
            h("span", null, o.label))));

    const Switch = ({ checked, onChange, title, sub, icon }) =>
      h("button", { type: "button", role: "switch", "aria-checked": !!checked, className: "fk-switch", onClick: () => onChange(!checked) },
        icon && h(D, { name: icon, size: 18 }),
        h("span", { className: "fk-switch-text" }, h("b", null, title), sub && h("small", null, sub)),
        h("i", { "aria-hidden": "true" }));

    /** تاريخ (أو تاريخ وساعة) مع اختصار «اليوم» و«أمس». تغيير اليوم يُبقي الساعة كما هي. */
    function When({ value, onChange, time, label = "التاريخ", error, name }) {
      const set = (d) => onChange(time ? d + "T" + (String(value || "").slice(11, 16) || "12:00") : d);
      return h(Field, { label, error, name, aside: h(DayButtons, { value, set }) },
        h(DateInput, { type: time ? "datetime-local" : "date", value, "aria-label": label, onChange: (e) => onChange(e.target.value) }));
    }

    const Avatar = ({ name, icon }) => h("span", { className: "fk-avatar", "aria-hidden": "true" }, icon ? h(D, { name: icon, size: 17 }) : initials(name));

    /**
     * بحث واختيار. القائمة داخل النافذة (لا تطفو فوقها) فلا تنقص على الهاتف، وتعمل بالأسهم وEnter.
     * view(item) = { title, sub, side }. onCreate(text) يضيف خيار «إضافة» عند عدم وجود الاسم نفسه.
     */
    function Combo({ items, value, onSelect, view, search, placeholder, label, icon, createLabel, onCreate, empty, locked }) {
      const [text, setText] = useState(""), [open, setOpen] = useState(false), [at, setAt] = useState(0), list = useRef(null), input = useRef(null);
      const picked = value ? items.find((x) => x.id === value) : null;
      const key = normalize(text), found = open ? items.filter((x) => !key || normalize(search(x)).includes(key)) : [];
      const rows = found.slice(0, 40).map((x) => ({ item: x }));
      if (open && onCreate && key && !items.some((x) => normalize(view(x).title) === key)) rows.push({ create: text.trim() });
      const choose = (r) => { (r.create ? onCreate(r.create) : onSelect(r.item.id), setText(""), setOpen(false)); };
      useEffect(() => {
        const el = open && list.current && list.current.querySelector(".is-at");
        if (el) el.scrollIntoView({ block: "nearest" });
      }, [at]);
      if (picked && !open) {
        const v = view(picked);
        return h("div", { className: "fk-picked" },
          h(Avatar, { name: v.title, icon }),
          h("span", { className: "fk-row-text" }, h("b", null, v.title), v.sub && h("small", null, v.sub)),
          v.side && h("span", { className: "fk-side" }, v.side),
          !locked && h("button", { type: "button", className: "fk-change", onClick: () => { (setOpen(true), setAt(0), window.setTimeout(() => input.current && input.current.focus(), 0)); } }, "تغيير"));
      }
      return h("div", { className: "fk-combo" + (open ? " is-open" : "") },
        h("div", { className: "fk-with-icon" }, h(D, { name: "search", size: 16 }),
          h("input", {
            ref: input, "data-no-enter": "1", className: "fk-in text-sm", value: text, placeholder, "aria-label": label, role: "combobox", "aria-expanded": open, autoComplete: "off",
            onFocus: () => setOpen(true), onClick: () => setOpen(true),
            onBlur: () => window.setTimeout(() => setOpen(false), 160),
            onChange: (e) => { (setText(e.target.value), setOpen(true), setAt(0)); },
            onKeyDown: (e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setAt((n) => Math.max(0, Math.min(rows.length - 1, n + (e.key === "ArrowDown" ? 1 : -1)))); }
              else if (e.key === "Enter") { e.preventDefault(); if (open && rows[at]) choose(rows[at]); }
              else if (e.key === "Escape" && open) { e.stopPropagation(); e.nativeEvent.stopPropagation(); setOpen(false); }
            },
          })),
        open && h("div", { className: "fk-list", role: "listbox", ref: list },
          rows.map((r, i) => {
            const v = r.create ? { title: createLabel(r.create) } : view(r.item);
            return h("button", { key: r.create ? "+" : r.item.id, type: "button", role: "option", "aria-selected": i === at, tabIndex: -1, className: "fk-row" + (i === at ? " is-at" : "") + (r.create ? " is-create" : ""), onMouseDown: (e) => e.preventDefault(), onClick: () => choose(r) },
              h(Avatar, { name: v.title, icon: r.create ? "plus" : icon }),
              h("span", { className: "fk-row-text" }, h("b", null, v.title), v.sub && h("small", null, v.sub)),
              v.side && h("span", { className: "fk-side" }, v.side));
          }),
          !rows.length && h("div", { className: "fk-none" }, key ? "لا توجد نتيجة مطابقة" : empty || "لا توجد سجلات بعد"),
          found.length > 40 && h("div", { className: "fk-none" }, "تظهر أول 40 نتيجة. اكتب جزءًا من الاسم.")));
    }

    /** اختيار عميل المشروع. العميل الجديد (pending) يُحفظ مع المشروع في عملية واحدة، فلا يبقى عميل بلا مشروع إن أُلغي. */
    function CustomerField({ customers, customerId, customerName, pending, onPick, onNew, count }) {
      const [form, setForm] = useState(null);
      const taken = form && nameTaken(customers, form.name);
      if (pending)
        return h("div", { className: "fk-picked is-new" },
          h(Avatar, { name: pending.name }),
          h("span", { className: "fk-row-text" }, h("b", null, pending.name), h("small", null, "عميل جديد، يُحفظ مع المشروع" + (pending.phone ? " · " + pending.phone : ""))),
          h("button", { type: "button", className: "fk-change", onClick: () => onNew(null) }, "تغيير"));
      if (form) {
        const ok = form.name.trim() && !taken;
        const add = () => { if (ok) (onNew({ id: newId(), name: form.name.trim(), phone: form.phone.trim(), notes: "", transactions: [] }), setForm(null)); };
        return h("div", { className: "fk-inline", onKeyDown: (ev) => submitOnEnter(ev, "quick-customer") },
          h("div", { className: "fk-grid" },
            h(Field, { label: "اسم العميل الجديد", error: taken ? "هذا الاسم مسجّل. اختره من القائمة." : "" }, h(Input, { value: form.name, "aria-label": "اسم العميل الجديد", onChange: (e) => setForm({ ...form, name: e.target.value }) })),
            h(Field, { label: "الهاتف", optional: true }, h(Input, { value: form.phone, type: "tel", inputMode: "tel", autoFocus: true, "aria-label": "هاتف العميل الجديد", onChange: (e) => setForm({ ...form, phone: e.target.value }) }))),
          h("div", { className: "fk-actions" },
            h("button", { type: "button", "data-enter": "quick-customer", className: "fk-btn is-main", disabled: !ok, onClick: add }, "اعتماد العميل"),
            h("button", { type: "button", className: "fk-btn", onClick: () => setForm(null) }, "إلغاء")));
      }
      const known = customers.some((c) => c.id === customerId);
      return h(React.Fragment, null,
        h(Combo, {
          items: customers, value: customerId, label: "العميل", placeholder: "اكتب اسم العميل أو هاتفه",
          view: (c) => ({ title: c.name, sub: c.phone || "بلا هاتف", side: count && count(c) ? count(c) + " مشروع" : "" }),
          search: (c) => c.name + " " + (c.phone || ""),
          onSelect: (id) => onPick(customers.find((c) => c.id === id)),
          createLabel: (t) => "إضافة «" + t + "» عميلًا جديدًا", onCreate: (t) => setForm({ name: t, phone: "" }),
          empty: "لا يوجد عملاء بعد. اكتب الاسم لإضافته.",
        }),
        !known && customerName && h("div", { className: "fk-hint is-warn" }, "المشروع مكتوب باسم «", customerName, "» وغير مربوط بعميل مسجّل، فلا يدخل في حسابات العملاء. اختر العميل لربطه."));
    }

    const Section = ({ title, children, aside }) => h("section", { className: "fk-sec" }, h("header", null, h("h4", null, title), aside), children);

    /** غلاف النموذج: المحتوى يُمرَّر، والتذييل (الإجمالي وزر الحفظ) ظاهر دائمًا. side = ورقة المعاينة على الشاشات الواسعة.
        steps: يقسّم النموذج إلى تبويبات [{ key, label, icon, body }]. كلها تبقى مركّبة فلا يضيع المكتوب، والحقل الناقص يفتح تبويبه. */
    function Sheet({ boxRef, enter, side, total, totalLabel, button, icon = "check", busy, onSubmit, steps, children }) {
      const [step, setStep] = useState(steps ? steps[0].key : ""), own = useRef(null), root = boxRef || own;
      useEffect(() => {
        const el = root.current;
        if (!steps || !el) return undefined;
        const reveal = (ev) => {
          const panel = ev.target.closest("[data-step]");
          /* فورًا وقبل إكمال fail: المؤشر لا يدخل حقلًا مخفيًا */
          if (panel) { panel.hidden = false; setStep(panel.getAttribute("data-step")); }
        };
        el.addEventListener("fk-reveal", reveal);
        return () => el.removeEventListener("fk-reveal", reveal);
      }, []);
      const at = steps ? steps.findIndex((s) => s.key === step) : -1, next = steps && steps[at + 1];
      return h("div", { className: "fk-form", ref: root, onKeyDown: (ev) => submitOnEnter(ev, enter) },
        steps && h("div", { className: "fk-steps" }, h(Tabs, { tabs: steps, value: step, onChange: setStep, label: "أقسام النموذج" })),
        h("div", { className: "fk-cols" + (side ? " has-side" : "") },
          h("div", { className: "fk-main" }, steps ? steps.map((s) => h("div", { key: s.key, className: "fk-step", role: "tabpanel", "data-step": s.key, hidden: s.key !== step }, s.body)) : children),
          side && h("aside", { className: "fk-aside" }, side)),
        h("div", { className: "fk-foot" },
          total != null && h("div", { className: "fk-total" }, h("small", null, totalLabel), h("b", null, total)),
          next && h("button", { type: "button", className: "fk-btn fk-next", onClick: () => setStep(next.key) }, "التالي: ", next.label),
          h("button", { type: "button", "data-enter": enter, className: "fk-btn is-main is-save", disabled: busy, "aria-busy": !!busy, onClick: onSubmit }, busy ? h("i", { className: "fk-spin", "aria-hidden": "true" }) : h(D, { name: icon, size: 17 }), busy ? "جارٍ الحفظ…" : button)));
    }

    /** شريط «تعديلات غير محفوظة»: يظهر فقط حين يختلف المكتوب عن المحفوظ. الحفظ مرة واحدة لكل الحقول. */
    function DraftBar({ fields, onSave, onReset, busy, error }) {
      if (!fields.length) return null;
      return h("div", { className: "fk-draft", role: "status" },
        h("div", { className: "fk-draft-text" }, h("b", null, error || "تعديلات غير محفوظة"), h("span", null, fields.join("، "))),
        h("button", { type: "button", className: "fk-btn", disabled: busy, onClick: onReset }, "تراجع"),
        h("button", { type: "button", className: "fk-btn is-main", disabled: busy || !!error, onClick: onSave }, busy ? "جارٍ الحفظ…" : "حفظ التعديلات"));
    }

    return { useDraft, useErrors, Field, Input, Area, Amount, Tiles, Switch, When, Combo, CustomerField, Section, Sheet, DraftBar, Avatar };
  };
  window.FactoryUI.cleanNumber = cleanNumber;
})();
