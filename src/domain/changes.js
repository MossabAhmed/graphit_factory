/* سجل التغييرات: يحوّل صفوف جدول record_changes إلى جمل عربية مفهومة. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./merge.js"), require("./invoice-number.js"), require("./dates.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.changes = factory(root.FactoryDomain.merge, root.FactoryDomain.invoiceNumber, root.FactoryDomain.dates);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (merge, invoiceNumber, dates) {
  "use strict";

  const ACTIONS = { add: "إضافة", edit: "تعديل", delete: "حذف" };
  const SECTIONS = {
    projects: { label: "المشاريع", one: "مشروع" },
    invoices: { label: "الفواتير", one: "فاتورة" },
    expenses: { label: "المصاريف", one: "مصروف" },
    income: { label: "الواردات", one: "وارد" },
    customers: { label: "العملاء", one: "عميل" },
    suppliers: { label: "الموردون", one: "مورد" },
    workers: { label: "العمال", one: "عامل" },
    attendance: { label: "الحضور", one: "حضور" },
    inventory: { label: "المخزون", one: "مادة" },
    personalLog: { label: "سجلي الشخصي", one: "حركة شخصية" },
    meta: { label: "الإعدادات", one: "إعداد" },
  };
  const FIELDS = {
    name: "الاسم", customerName: "اسم العميل", supplierName: "المورد", workerName: "العامل", phone: "الهاتف", location: "الموقع",
    productType: "نوع العمل", status: "الحالة", notes: "الملاحظات", description: "الوصف", type: "النوع", date: "التاريخ",
    dateCreated: "تاريخ الإنشاء", completedAt: "تاريخ الإكمال", amount: "المبلغ", grossAmount: "المبلغ قبل الخصم", discountAmount: "الخصم",
    waivedAmount: "المبلغ المتغاضى عنه", waiveNote: "سبب التغاضي", includeInIncome: "محتسب كوارد", invoiceNumber: "رقم الفاتورة",
    invoiceSerial: "رقم الفاتورة", quantity: "الكمية", unit: "الوحدة", address: "عنوان الشركة", minThreshold: "الحد الأدنى", desc: "وصف الشركة",
    overdueDays: "مدة التأخير بالأيام", expenseTypes: "أنواع المصاريف", invoiceTypes: "أنواع الفواتير", note: "الملاحظة", total: "المجموع", unitPrice: "سعر الوحدة", direction: "الاتجاه",
  };
  /* معرّفات داخلية لا معنى لها للقارئ */
  const HIDDEN = new Set(["id", "customerId", "supplierId", "projectId", "workerId", "paymentId", "batchId", "debtTransactionId", "paymentScope", "logoChanged"]);
  const MONEY = new Set(["amount", "grossAmount", "discountAmount", "waivedAmount", "quantity", "minThreshold", "total", "unitPrice", "totalAmount"]);

  const num = (v) => Number(v || 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
  const value = (k, v) => {
    if (v === null || v === undefined || v === "") return "فارغ";
    if (typeof v === "boolean") return v ? "نعم" : "لا";
    if (k === "invoiceSerial") return invoiceNumber.formatInvoiceNumber(v) || "فارغ";
    if (MONEY.has(k)) return num(v);
    if (Array.isArray(v)) return v.join("، ") || "فارغ";
    if (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?/.test(String(v))) return dates.formatDateTime(v);
    return String(v).slice(0, 160);
  };
  const dateOf = (x) => (x && x.date ? " بتاريخ " + dates.formatDateTime(x.date) : "");
  const noteOf = (x) => (x && (x.note || x.description) ? " — " + (x.note || x.description) : "");
  const sumOf = (m) => (m.totalAmount != null ? m.totalAmount : (m.entries || []).reduce((s, e) => s + Number(e.total || 0), 0));

  const movement = (collection, t) => {
    const credit = t.type === "credit", amt = num(t.amount);
    const base = t.opening ? "رصيد افتتاحي " + amt + (collection === "workers" ? (credit ? " (له)" : " (عليه)") : "")
      : collection === "workers" ? (credit ? "إضافة لرصيده " : "صرف للعامل ") + amt
      : collection === "suppliers" ? (t.supplierPayment ? "سداد للمورد " : credit ? "رصيد لنا " : "مستحق علينا ") + amt
      : (credit ? "تسديد منه " : "زيادة دين عليه ") + amt;
    return base + dateOf(t) + noteOf(t);
  };
  const LISTS = {
    measurements: (c, m) => "كيل " + (m.workerName || "") + ": " + num(sumOf(m)) + dateOf(m),
    payments: (c, p) => "دفعة " + num(p.amount) + dateOf(p) + noteOf(p),
    items: (c, i) => (i.direction ? i.direction + " " : "بند ") + (i.name || "") + " " + num(i.quantity) + " " + (i.unit || "") + (i.total ? " = " + num(i.total) : "") + dateOf(i),
    transactions: (c, t) => movement(c, t),
    contacts: (c, x) => "هاتف " + (x.name ? x.name + " " : "") + (x.phone || ""),
    entries: (c, e) => "بند " + (e.label || "") + " (" + num(e.quantity) + " × " + num(e.unitPrice) + ") = " + num(e.total),
  };

  const diffFields = (before, after, skip = {}) => {
    const out = [];
    new Set([...Object.keys(before), ...Object.keys(after)]).forEach((k) => {
      if (HIDDEN.has(k) || skip[k] || !FIELDS[k] || merge.same(before[k], after[k])) return;
      const x = value(k, before[k]), y = value(k, after[k]);
      if (x !== y) out.push({ kind: "edit", field: k, text: FIELDS[k] + ": من «" + x + "» إلى «" + y + "»" });
    });
    return out;
  };
  const diffList = (collection, key, before, after) => {
    const say = (x) => LISTS[key](collection, x);
    const B = before || [], A = after || [];
    /* قوائم بلا معرّفات (بنود الفاتورة والكيل): تُقارن بمحتواها */
    const keyOf = (x, i, all) => (all.every((z) => z && z.id != null) ? "id:" + x.id : "v:" + say(x));
    const b = new Map(B.map((x, i) => [keyOf(x, i, B), x])), a = new Map(A.map((x, i) => [keyOf(x, i, A), x]));
    const out = [];
    a.forEach((x, k) => {
      const old = b.get(k);
      if (!old) out.push({ kind: "add", text: "أُضيف " + say(x), ref: x });
      else if (!merge.same(old, x)) {
        const s1 = say(old), s2 = say(x);
        out.push({ kind: "edit", text: s1 === s2 ? "عُدّل " + s1 : "عُدّل من «" + s1 + "» إلى «" + s2 + "»", ref: x });
        if (key === "measurements") diffList(collection, "entries", old.entries, x.entries).forEach((l) => out.push({ ...l, sub: true }));
      }
    });
    b.forEach((x, k) => { if (!a.has(k)) out.push({ kind: "delete", text: "حُذف " + say(x), ref: x }); });
    return out;
  };

  const summaryOf = (collection, p) => {
    const bits = [];
    ["type", "invoiceNumber", "date", "status", "phone", "location", "quantity", "unit", "description", "notes", "overdueDays", "expenseTypes", "invoiceTypes"].forEach((k) => {
      if (p[k] !== undefined && p[k] !== null && p[k] !== "") bits.push({ kind: "info", text: FIELDS[k] + ": " + value(k, p[k]) });
    });
    if (p.amount !== undefined) bits.unshift({ kind: "info", text: "المبلغ: " + num(p.amount) });
    Object.keys(LISTS).forEach((k) => (p[k] || []).forEach((x) => bits.push({ kind: "info", text: LISTS[k](collection, x), ref: x })));
    return bits;
  };

  const metaName = (id) => (id === "company-profile" ? "بيانات الشركة" : id === "app-settings" ? "إعدادات التنبيهات" : id === "custom-types" ? "الأنواع المضافة" : id === "changes-log" ? "سجل التغييرات القديم" : "إعداد");

  /** صف واحد من الجدول → { id, at, user, action, section, title, lines }. */
  const describe = (row) => {
    const sec = SECTIONS[row.collection] || { label: row.collection, one: "سجل" };
    const before = row.before || {}, after = row.after || {};
    const name = row.collection === "meta" ? metaName(row.record_id) : row.label || "";
    let lines;
    if (row.action === "edit") {
      lines = Object.keys(LISTS).filter((k) => k in before || k in after).flatMap((k) => diffList(row.collection, k, before[k], after[k]));
      lines = lines.concat(diffFields(before, after, LISTS));
      ["expenseIcons", "invoiceIcons"].forEach((k) => {
        const a = before[k] || {}, b = after[k] || {};
        Object.keys({ ...a, ...b }).filter((name) => a[name] !== b[name]).forEach((name) => lines.push({ kind: "edit", text: (b[name] ? "أيقونة جديدة للنوع: " : "أُزيلت أيقونة النوع: ") + name }));
      });
      if (after.logoChanged) lines.push({ kind: "edit", text: "تغيّر الشعار" });
    } else lines = summaryOf(row.collection, row.action === "add" ? after : before);
    return {
      id: row.id, at: row.changed_at, tx: row.tx, user: row.user_email || "", action: row.action, collection: row.collection, recordId: row.record_id,
      section: sec.label, title: ACTIONS[row.action] + (row.collection === "meta" ? "" : " " + sec.one) + (name ? ": " + name : ""), lines,
    };
  };

  /**
   * يجمع صفوف العملية الواحدة (نفس tx) في بطاقة، ويخفي الصف المكرر لنفس الحدث:
   * الدفعة تُحفظ في المشروع وفي الواردات، والفاتورة الآجلة تُقيَّد أيضًا في حركات المورد.
   */
  const group = (rows = []) => {
    const cards = new Map();
    rows.forEach((r) => {
      const key = String(r.tx) + "|" + r.changed_at;
      if (!cards.has(key)) cards.set(key, { key, at: r.changed_at, user: r.user_email || "", entries: [] });
      cards.get(key).entries.push(describe(r));
    });
    return [...cards.values()].map((c) => {
      const pays = new Set(), inv = new Set(c.entries.filter((e) => e.collection === "invoices").map((e) => e.recordId));
      c.entries.filter((e) => e.collection === "projects").forEach((e) => e.lines.forEach((l) => l.ref && l.ref.amount !== undefined && pays.add(l.ref.paymentId || l.ref.id)));
      let list = c.entries.filter((e) => !(e.collection === "income" && pays.has(e.recordId)));
      if (inv.size) list = list.filter((e) => !(e.collection === "suppliers" && e.action === "edit" && e.lines.every((l) => l.ref && /^فاتورة /.test(l.ref.note || ""))));
      /* تغيير اسم العميل أو المورد ينتقل إلى مشاريعه ووارداته وفواتيره: يكفي ذكره مرة واحدة */
      const owner = (col) => list.some((e) => e.collection === col && e.action === "edit" && e.lines.some((l) => l.field === "name" || l.field === "phone"));
      const copied = [...(owner("customers") ? ["customerName", "phone"] : []), ...(owner("suppliers") ? ["supplierName"] : [])];
      if (copied.length) list = list.filter((e) => !(["projects", "income", "invoices"].includes(e.collection) && e.action === "edit" && e.lines.length && e.lines.every((l) => copied.includes(l.field))));
      list = list.filter((e) => e.action !== "edit" || e.lines.length);
      return { ...c, entries: list };
    }).filter((c) => c.entries.length);
  };

  return { ACTIONS, SECTIONS, describe, group };
});
