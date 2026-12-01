/* استيراد النسخ الاحتياطية: التحقق، وخطة التغييرات (جديد / محدَّث / بلا تغيير)، والتقسيم إلى دفعات. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./money.js"), require("./invoice-number.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.backup = factory(root.FactoryDomain.money, root.FactoryDomain.invoiceNumber);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money, invoiceNumber) {
  "use strict";
  const { isPositive, isNonNegative } = money;
  const AMOUNT_COLLECTIONS = ["invoices", "expenses", "income", "personalLog"];
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

  /** تمثيل نصي ثابت (مفاتيح مرتبة) لمقارنة سجلين بصرف النظر عن ترتيب الحقول. */
  const canon = (v) => {
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (isObj(v))
      return "{" + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
    const s = JSON.stringify(v);
    return s === undefined ? "null" : s;
  };

  /**
   * يفحص النسخة. errors تمنع الاستيراد، وwarnings تُعرض للمراجعة فقط (ارتباطات مفقودة).
   * collections: أسماء المجموعات المدعومة.
   */
  const validateBackup = (backup, collections) => {
    const errors = [];
    const warnings = [];
    const fail = (m) => ({ errors: [m], warnings });
    if (!isObj(backup)) return fail("ملف النسخة يجب أن يحتوي على كائن JSON.");
    if (backup.schemaVersion !== 1) return fail("إصدار النسخة غير مدعوم.");
    if (!isObj(backup.collections)) return fail("قسم collections غير موجود أو غير صالح.");
    const unknown = Object.keys(backup.collections).filter((c) => !collections.includes(c));
    if (unknown.length) return fail("النسخة تحتوي مجموعات لا يدعمها هذا الإصدار: " + unknown.join(", ") + ".");

    for (const name of collections) {
      const rows = backup.collections[name];
      if (!Array.isArray(rows)) return fail("مجموعة " + name + " غير موجودة أو ليست مصفوفة.");
      const ids = new Set();
      for (const row of rows) {
        if (!isObj(row)) return fail("يوجد سجل تالف في مجموعة " + name + ".");
        if (typeof row.id !== "string" || !row.id.trim()) return fail("يوجد سجل بلا معرف في مجموعة " + name + ".");
        if (ids.has(row.id)) return fail("المعرف " + row.id + " مكرر داخل مجموعة " + name + ".");
        ids.add(row.id);
        if (AMOUNT_COLLECTIONS.includes(name) && !isPositive(row.amount))
          return fail("المبلغ في مجموعة " + name + " يجب أن يكون موجبًا (السجل " + row.id + ").");
        if (name === "projects") {
          for (const p of row.payments || [])
            if (!p || !isPositive(p.amount)) return fail("دفعة غير صالحة في المشروع " + row.id + ".");
          for (const m of row.measurements || [])
            if (!m || !isNonNegative(m.totalAmount)) return fail("قيمة كيل غير صالحة في المشروع " + row.id + ".");
          if (row.waivedAmount != null && !isNonNegative(row.waivedAmount))
            return fail("مبلغ التغاضي غير صالح في المشروع " + row.id + ".");
        }
        for (const t of row.transactions || []) {
          if (!t || !isPositive(t.amount)) return fail("معاملة غير صالحة في السجل " + row.id + ".");
          for (const a of t.allocations || [])
            if (!a || !isNonNegative(a.amount)) return fail("توزيع سداد غير صالح في السجل " + row.id + ".");
        }
      }
    }

    const dup = invoiceNumber.findDuplicateSerials(backup.collections.projects || []);
    if (dup.length) return fail("أرقام فواتير مكررة بين مشاريع في النسخة: " + dup.join("، "));

    // تحذيرات الارتباط (لا تمنع الاستيراد)
    const c = backup.collections;
    const idsOf = (n) => new Set((c[n] || []).map((r) => r.id));
    const projects = idsOf("projects"), customers = idsOf("customers"), suppliers = idsOf("suppliers");
    const invoices = idsOf("invoices");
    const supplierTx = new Set((c.suppliers || []).flatMap((s) => (s.transactions || []).map((t) => t.id)));
    const warn = (n, label) => n && warnings.push(n + " " + label);
    warn((c.income || []).filter((r) => r.projectId && !projects.has(r.projectId)).length, "وارد مرتبط بمشروع غير موجود في النسخة");
    warn((c.projects || []).filter((r) => r.customerId && !customers.has(r.customerId)).length, "مشروع مرتبط بعميل غير موجود في النسخة");
    warn((c.invoices || []).filter((r) => r.supplierId && !suppliers.has(r.supplierId)).length, "فاتورة مرتبطة بمورد غير موجود في النسخة");
    warn((c.invoices || []).filter((r) => r.debtTransactionId && !supplierTx.has(r.debtTransactionId)).length, "فاتورة آجلة بلا قيد دين في المورد");
    warn(
      (c.suppliers || []).flatMap((s) => (s.transactions || []).flatMap((t) => t.allocations || [])).filter((a) => !invoices.has(a.invoiceId)).length,
      "توزيع سداد يشير إلى فاتورة غير موجودة",
    );
    return { errors, warnings };
  };

  /**
   * خطة الاستيراد: لا تُرسل إلا السجلات الجديدة أو المتغيرة.
   * current: البيانات الحالية { collection: [records] }. المشروع المستورد بلا رقم فاتورة يحتفظ برقم نسخته الحالية.
   */
  const planImport = (backup, current, collections) => {
    const changes = [];
    let added = 0, updated = 0, unchanged = 0;
    collections.forEach((name) => {
      const existing = new Map((current[name] || []).map((r) => [r.id, r]));
      (backup.collections[name] || []).forEach((incoming) => {
        let record = incoming;
        const old = existing.get(incoming.id);
        if (name === "projects" && old && !incoming.invoiceSerial && old.invoiceSerial)
          record = { ...incoming, invoiceSerial: old.invoiceSerial };
        if (!old) { added++; changes.push({ collection: name, record }); }
        else if (canon(old) !== canon(record)) { updated++; changes.push({ collection: name, record }); }
        else unchanged++;
      });
    });
    return { changes, added, updated, unchanged, total: added + updated + unchanged };
  };

  /** تقسيم القائمة إلى دفعات بحجم محدد. */
  const chunk = (list, size = 200) => {
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  };

  return { validateBackup, planImport, chunk, canon };
});
