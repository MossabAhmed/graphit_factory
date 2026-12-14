/* حسابات العمال: الرصيد (له / عليه) والكشف الأسبوعي من الجمعة إلى الخميس. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.workers = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";
  const { round3, positiveAmount } = money;

  /**
   * حركتان فقط:
   *  - "credit" = إضافة قيمة لرصيد العامل (تزيد ما له أو تنقص ما عليه)
   *  - "debit"  = صرف للعامل (تنقص ما له أو تزيد ما عليه)
   * وهي نفس دلالة الحركات القديمة للعمال، فلا تتغير أي أرصدة سابقة.
   */
  const ADD = "credit";
  const PAY = "debit";

  /** أثر الحركة على رصيد العامل: موجب يزيد ما له. */
  const signedAmount = (t) => (t && t.type === ADD ? 1 : -1) * positiveAmount(t && t.amount);

  const dayOf = (t) => String((t && t.date) || "").slice(0, 10);

  /** رصيد العامل: موجب = له على الشركة، سالب = عليه للشركة. `before` (اختياري): الحركات قبل هذا اليوم فقط. */
  const workerBalance = (worker, before) =>
    round3(
      ((worker && worker.transactions) || [])
        .filter((t) => !before || (dayOf(t) && dayOf(t) < before))
        .reduce((s, t) => s + signedAmount(t), 0),
    );

  /** نص الرصيد بالعربية. */
  const balanceLabel = (balance) => (balance > 0 ? "له" : balance < 0 ? "عليه" : "لا يوجد رصيد");

  const toUtc = (ymd) => {
    const [y, m, d] = String(ymd).slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  const fromUtc = (ms) => new Date(ms).toISOString().slice(0, 10);
  const addDays = (ymd, n) => fromUtc(toUtc(ymd) + n * 86400000);

  /** حدود الأسبوع الذي يقع فيه اليوم: من الجمعة إلى الخميس. */
  const weekRange = (ymd) => {
    const dow = new Date(toUtc(ymd)).getUTCDay(); // 5 = الجمعة
    const start = addDays(ymd, -((dow - 5 + 7) % 7));
    return { start, end: addDays(start, 6) };
  };

  /** أيام الأسبوع السبعة من الجمعة. */
  const weekDays = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

  /**
   * كشف العمال لأي فترة (أسبوع أو شهر): لكل عامل
   * الرصيد السابق (قبل بداية الفترة) + ما أُضيف لرصيده − ما صُرف له = الرصيد النهائي.
   */
  const periodSheet = (workers = [], start, end, attendance = []) => {
    const inRange = (d) => d && d >= start && d <= end;
    const rows = (workers || [])
      .map((w) => {
        const tx = (w.transactions || []).filter((t) => inRange(dayOf(t)));
        const previous = workerBalance(w, start);
        const added = round3(tx.filter((t) => t.type === ADD).reduce((s, t) => s + positiveAmount(t.amount), 0));
        const paid = round3(tx.filter((t) => t.type !== ADD).reduce((s, t) => s + positiveAmount(t.amount), 0));
        const att = (attendance || []).filter((a) => a.workerId === w.id && inRange(dayOf(a)));
        return {
          id: w.id,
          name: w.name || "",
          previous,
          added,
          paid,
          final: round3(previous + added - paid),
          present: att.filter((a) => a.status === "حاضر").length,
          half: att.filter((a) => a.status === "نصف يوم").length,
          movements: tx.length,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "ar"));
    const sum = (k) => round3(rows.reduce((s, r) => s + r[k], 0));
    return {
      start,
      end,
      rows,
      totals: {
        added: sum("added"),
        paid: sum("paid"),
        owedToWorkers: round3(rows.reduce((s, r) => s + Math.max(0, r.final), 0)),
        owedByWorkers: round3(rows.reduce((s, r) => s + Math.max(0, -r.final), 0)),
      },
    };
  };

  /** الكشف الأسبوعي: من الجمعة إلى الخميس. */
  const weeklySheet = (workers = [], start, attendance = []) => periodSheet(workers, start, weekRange(start).end, attendance);

  /** آخر يوم في الشهر YYYY-MM. */
  const monthEnd = (month) => {
    const [y, m] = String(month).split("-").map(Number);
    return fromUtc(Date.UTC(y, m, 0));
  };

  /** كشف العمال لشهر كامل، وحركات الشهر مرتبة بالتاريخ. */
  const monthlySheet = (workers = [], month, attendance = []) => periodSheet(workers, month + "-01", monthEnd(month), attendance);
  const monthMovements = (workers = [], month) =>
    (workers || [])
      .flatMap((w) => (w.transactions || []).filter((t) => dayOf(t).slice(0, 7) === month).map((t) => ({ worker: w.name || "", ...t })))
      .sort((a, b) => dayOf(a).localeCompare(dayOf(b)) || String(a.id).localeCompare(String(b.id)));

  /** مجموع ما للعمال وما عليهم الآن. */
  const workersTotals = (workers = []) =>
    (workers || []).reduce(
      (acc, w) => {
        const b = workerBalance(w);
        if (b > 0) acc.owedToWorkers = round3(acc.owedToWorkers + b);
        if (b < 0) acc.owedByWorkers = round3(acc.owedByWorkers - b);
        return acc;
      },
      { owedToWorkers: 0, owedByWorkers: 0 },
    );

  return { ADD, PAY, signedAmount, workerBalance, balanceLabel, weekRange, weekDays, addDays, periodSheet, weeklySheet, monthEnd, monthlySheet, monthMovements, workersTotals };
});
