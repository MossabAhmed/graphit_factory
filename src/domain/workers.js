/* حسابات العمال: الرصيد (له / عليه)، والرصيد الافتتاحي، والكشوفات: أسبوعي (الجمعة إلى الخميس) وشهري وسنوي. */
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

  /**
   * الرصيد الافتتاحي: حركة واحدة على الأكثر لكل عامل تحمل `opening: true`.
   * النوع "credit" = له على الشركة، و"debit" = عليه للشركة. تدخل في الرصيد كأي حركة،
   * لكنها في الكشوفات جزء من «الرصيد السابق» لا من «أُضيف لرصيده» أو «صُرف له».
   */
  const isOpening = (t) => !!(t && t.opening);
  const openingOf = (worker) => ((worker && worker.transactions) || []).find(isOpening) || null;
  /** يضع الرصيد الافتتاحي (أو يستبدل الموجود)، وnull يحذفه. لا يغيّر القائمة الأصلية. */
  const withOpening = (transactions = [], opening = null) => {
    const rest = (transactions || []).filter((t) => !isOpening(t));
    return opening ? [...rest, { ...opening, opening: true }] : rest;
  };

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
   * الرصيد الافتتاحي المؤرخ داخل الفترة يُحسب ضمن الرصيد السابق.
   */
  const periodSheet = (workers = [], start, end, attendance = []) => {
    const inRange = (d) => d && d >= start && d <= end;
    const rows = (workers || [])
      .map((w) => {
        const all = (w.transactions || []).filter((t) => inRange(dayOf(t)));
        const tx = all.filter((t) => !isOpening(t));
        const previous = round3(workerBalance(w, start) + all.filter(isOpening).reduce((s, t) => s + signedAmount(t), 0));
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

  /** كشف العمال لسنة كاملة YYYY. */
  const yearlySheet = (workers = [], year, attendance = []) => periodSheet(workers, year + "-01-01", year + "-12-31", attendance);

  /** حدود الفترة التي يقع فيها اليوم حسب نوع الكشف: week | month | year. */
  const sheetRange = (kind, ymd) => {
    const day = String(ymd).slice(0, 10);
    if (kind === "year") return { start: day.slice(0, 4) + "-01-01", end: day.slice(0, 4) + "-12-31" };
    if (kind === "month") return { start: day.slice(0, 7) + "-01", end: monthEnd(day.slice(0, 7)) };
    return weekRange(day);
  };
  /** بداية الفترة السابقة (n = −1) أو التالية (n = 1). */
  const shiftSheet = (kind, start, n) => {
    if (kind === "week") return addDays(start, 7 * n);
    const [y, m] = start.split("-").map(Number);
    return kind === "year" ? fromUtc(Date.UTC(y + n, 0, 1)) : fromUtc(Date.UTC(y, m - 1 + n, 1));
  };
  const monthMovements = (workers = [], month) =>
    (workers || [])
      .flatMap((w) => (w.transactions || []).filter((t) => dayOf(t).slice(0, 7) === month).map((t) => ({ worker: w.name || "", ...t })))
      .sort((a, b) => dayOf(a).localeCompare(dayOf(b)) || String(a.id).localeCompare(String(b.id)));

  /**
   * كشف حساب عامل واحد: حركاته من الأقدم إلى الأحدث مع الرصيد بعد كل حركة.
   * start و end (YYYY-MM-DD) اختياريان؛ بلا start يبدأ الكشف من الصفر ويشمل كل الحركات (حتى التي بلا تاريخ).
   * مع start: الرصيد الافتتاحي المؤرخ داخل الفترة يدخل في «الرصيد السابق»، كما في periodSheet، فتتطابق الأرقام.
   */
  const workerStatement = (worker, start = "", end = "") => {
    const all = ((worker && worker.transactions) || []).slice().sort(
      (a, b) => dayOf(a).localeCompare(dayOf(b)) || Number(isOpening(b)) - Number(isOpening(a)) || String(a.id).localeCompare(String(b.id)),
    );
    const inRange = all.filter((t) => (!start || dayOf(t) >= start) && (!end || dayOf(t) <= end));
    const shown = start ? inRange.filter((t) => !isOpening(t)) : inRange;
    const previous = start
      ? round3(workerBalance(worker, start) + inRange.filter(isOpening).reduce((s, t) => s + signedAmount(t), 0))
      : 0;
    let running = previous;
    const rows = shown.map((t) => {
      const value = positiveAmount(t.amount), add = t.type === ADD;
      running = round3(running + signedAmount(t));
      return { id: t.id, date: dayOf(t), kind: isOpening(t) ? "opening" : add ? "add" : "pay", note: t.note || "", added: add ? value : 0, paid: add ? 0 : value, balance: running };
    });
    const sum = (k) => round3(rows.reduce((s, r) => s + r[k], 0));
    return { start, end, previous, rows, added: sum("added"), paid: sum("paid"), final: running };
  };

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

  return { ADD, PAY, isOpening, openingOf, withOpening, yearlySheet, sheetRange, shiftSheet, signedAmount, workerBalance, balanceLabel, weekRange, weekDays, addDays, periodSheet, weeklySheet, monthEnd, monthlySheet, monthMovements, workersTotals, workerStatement };
});
