/* حسابات الموردين والفواتير المدفوعة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.suppliers = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";
  const { isPositive, monthKey, normalizeName, round3, positiveAmount } = money;

  /** فواتير المورد الآجلة (المرتبطة بقيد دين) مرتبة بالأقدم. */
  const debtInvoices = (supplierId, invoices = []) =>
    invoices
      .filter((i) => i.supplierId === supplierId && i.debtTransactionId && isPositive(i.amount))
      .sort(
        (a, b) => (a.date || "").localeCompare(b.date || "") || String(a.id).localeCompare(String(b.id)),
      );

  /** كشف حساب المورد: المدفوع والمتبقي لكل فاتورة، والمستحق علينا أو لنا. */
  const supplierStatement = (supplier, invoices = []) => {
    const list = debtInvoices(supplier.id, invoices);
    const transactions = supplier.transactions || [];
    const paidByInvoice = new Map();
    transactions
      .filter((t) => t.supplierPayment && Array.isArray(t.allocations))
      .forEach((t) => {
        t.allocations.forEach((a) => {
          const amount = positiveAmount(a.amount);
          if (!amount || !list.some((inv) => inv.id === a.invoiceId)) return;
          paidByInvoice.set(a.invoiceId, (paidByInvoice.get(a.invoiceId) || 0) + amount);
        });
      });
    const rows = list.map((invoice) => {
      const amount = positiveAmount(invoice.amount);
      const paid = Math.min(amount, round3(paidByInvoice.get(invoice.id) || 0));
      return { invoice, paid, remaining: round3(Math.max(0, amount - paid)) };
    });
    const supplierPaymentsTotal = round3(
      transactions.filter((t) => t.supplierPayment).reduce((s, t) => s + positiveAmount(t.amount), 0),
    );
    const allocatedTotal = round3(rows.reduce((s, r) => s + r.paid, 0));
    let credits = round3(
      transactions
        .filter((t) => t.type === "credit" && !t.supplierPayment)
        .reduce((s, t) => s + positiveAmount(t.amount), 0) +
        Math.max(0, supplierPaymentsTotal - allocatedTotal),
    );
    rows.forEach((row) => {
      const extra = Math.min(row.remaining, credits);
      row.paid = round3(row.paid + extra);
      row.remaining = round3(row.remaining - extra);
      credits = round3(credits - extra);
    });
    const invoiceDebt = round3(rows.reduce((s, r) => s + Number(r.remaining || 0), 0));
    const invoicePaid = round3(rows.reduce((s, r) => s + Number(r.paid || 0), 0));
    const debtIds = new Set(list.map((inv) => inv.debtTransactionId));
    const manualBalance = round3(
      transactions
        .filter((t) => !debtIds.has(t.id) && !t.supplierPayment && t.type === "debit")
        .reduce((s, t) => s + positiveAmount(t.amount), 0),
    );
    /* الرصيد اليدوي: الحركات المسجّلة من بطاقة المورد فقط، بلا قيود الفواتير ولا السدادات (موجب = علينا). */
    const manualNet = round3(
      transactions
        .filter((t) => !debtIds.has(t.id) && !t.supplierPayment)
        .reduce((s, t) => s + (t.type === "debit" ? 1 : -1) * positiveAmount(t.amount), 0),
    );
    const paymentExcess = credits;
    const net = round3(invoiceDebt + manualBalance - paymentExcess);
    return {
      rows,
      invoiceDebt,
      invoicePaid,
      manualBalance,
      manualNet,
      paymentExcess,
      owed: Math.max(0, net),
      credit: Math.max(0, -net),
      totalInvoices: round3(list.reduce((s, inv) => s + positiveAmount(inv.amount), 0)),
    };
  };

  /** أسباب منع حذف مورد: فواتير مربوطة به، أو حركات يدوية وسدادات في حسابه (قيود الفواتير لا تُعدّ مرتين). */
  const supplierDeleteBlockers = (supplier, invoices = []) => {
    const own = invoices.filter((v) => v.supplierId === supplier.id), debts = new Set(own.map((v) => v.debtTransactionId).filter(Boolean));
    const tx = (supplier.transactions || []).filter((t) => !debts.has(t.id)).length;
    return [own.length && own.length + " فاتورة", tx && tx + " حركة في سجل الحساب"].filter(Boolean);
  };

  /** توزيع مبلغ سداد على أقدم الفواتير غير المسددة. */
  const allocatePayment = (supplier, invoices, amount) => {
    const statement = supplierStatement(supplier, invoices);
    let left = round3(positiveAmount(amount));
    return statement.rows
      .filter((row) => row.remaining > 0)
      .map((row) => {
        const allocated = Math.min(row.remaining, left);
        left = round3(left - allocated);
        return allocated > 0 ? { invoiceId: row.invoice.id, amount: allocated } : null;
      })
      .filter(Boolean);
  };

  /** المدفوع فعليًا في الشهر: فواتير نقدية (بلا دين) + دفعات الموردين. */
  const paidInvoicesForMonth = (invoices = [], suppliers = [], month) => {
    const cashInvoices = (invoices || [])
      .filter((i) => monthKey(i.date) === month && !i.debtTransactionId)
      .reduce((s, i) => s + positiveAmount(i.amount), 0);
    const supplierPayments = (suppliers || [])
      .flatMap((s) => s.transactions || [])
      .filter((t) => t.supplierPayment && monthKey(t.date) === month)
      .reduce((s, t) => s + positiveAmount(t.amount), 0);
    return round3(cashInvoices + supplierPayments);
  };


  const SUPPLIER_PALETTE_SIZE = 16;

  /**
   * خريطة ألوان الموردين: كل مورد (حسب اسمه المطبّع) يأخذ رقم لون مختلفًا بترتيب أول ظهور له (أقدم فاتورة)،
   * فلا يتكرر لون بين موردين حتى 16 موردًا. المورد الجديد (الأحدث) لا يغيّر ألوان القدامى.
   */
  const supplierColorMap = (invoices = []) => {
    const first = new Map();
    invoices.forEach((inv) => {
      const key = normalizeName(inv.supplierName);
      if (!key) return;
      const date = inv.date || "";
      if (!first.has(key) || date < first.get(key)) first.set(key, date);
    });
    const ordered = [...first.entries()].sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
    return new Map(ordered.map(([key], i) => [key, i % SUPPLIER_PALETTE_SIZE]));
  };

  /** رقم لون المورد من الخريطة، أو -1 (لون محايد) إن لم يكن له اسم. */
  const supplierColorIndex = (name, map) => {
    const key = normalizeName(name);
    return key && map && map.has(key) ? map.get(key) : -1;
  };

  return { SUPPLIER_PALETTE_SIZE, supplierColorMap, supplierColorIndex, debtInvoices, supplierStatement, allocatePayment,
    supplierDeleteBlockers, paidInvoicesForMonth };
});