/* كشف حساب عامل واحد للطباعة. كل رقم وتاريخ يُكتب مرتين: بالأرقام العربية (٠١٢٣) وبالإنجليزية (0123). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./print-base.js"));
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, factory(root.FactoryReports.base));
})(typeof globalThis !== "undefined" ? globalThis : window, function (base) {
  "use strict";
  const { esc, plain, dmy, doc } = base;
  const AR = "٠١٢٣٤٥٦٧٨٩";

  /** 1,250.5 ← ١٬٢٥٠٫٥ (الفاصلتان العربيتان للآلاف والكسور). */
  const toArabicNumber = (s) => toArabicDigits(String(s).replace(/,/g, "٬").replace(/\./g, "٫"));
  /** تحويل الأرقام فقط داخل أي نص، دون لمس علاماته. */
  const toArabicDigits = (s) => String(s).replace(/[0-9]/g, (d) => AR[d]);
  const toEnglishDigits = (s) => String(s).replace(/[٠-٩]/g, (d) => AR.indexOf(d));

  const pair = (ar, en) => `<span class="dual"><bdi class="ar" dir="ltr">${ar}</bdi><bdi class="en" dir="ltr">${en}</bdi></span>`;
  const money = (v) => pair(toArabicNumber(plain(v)), plain(v));
  const day = (ymd) => (ymd ? pair(toArabicDigits(dmy(ymd)), dmy(ymd)) : '<span class="zero">بدون تاريخ</span>');
  const count = (n) => pair(toArabicDigits(n), n);
  const amount = (v) => (plain(v) === "0" ? '<span class="zero">—</span>' : money(v));
  const balance = (v) =>
    plain(v) === "0" ? `<span class="zero">${money(0)}</span>` : `<span class="bal ${v > 0 ? "pos" : "neg"}"><b>${v > 0 ? "له" : "عليه"}</b>${money(v)}</span>`;
  /** ملاحظة كتبها المستخدم: إن كان فيها أرقام تظهر بالصيغتين. */
  const note = (text) => {
    const en = toEnglishDigits(text || ""), ar = toArabicDigits(en);
    if (!en) return "";
    return `<small>${esc(ar)}</small>` + (ar === en ? "" : `<small class="alt">${esc(en)}</small>`);
  };

  /** statement: ناتج workers.workerStatement. finalWords: الرصيد النهائي بالحروف. */
  function createWorkerStatementHtml({ worker, statement, finalWords = "", companyName, companyDesc, logoUrl, today }) {
    const { rows, previous, added, paid, final, start, end } = statement;
    const LABEL = { opening: "رصيد افتتاحي", add: "إضافة لرصيده", pay: "صرف للعامل" };
    const body = rows
      .map(
        (r, i) =>
          `<tr><td class="idx">${count(i + 1)}</td><td>${day(r.date)}</td><td class="name">${LABEL[r.kind]}${note(r.note)}</td><td>${amount(r.added)}</td><td>${amount(r.paid)}</td><td class="run">${balance(r.balance)}</td></tr>`,
      )
      .join("");
    const prevRow = start
      ? `<tr class="prev"><td></td><td></td><td class="name">الرصيد السابق</td><td></td><td></td><td class="run">${balance(previous)}</td></tr>`
      : "";
    const period =
      start || end
        ? `${start ? `<span>من ${day(start)}</span>` : ""}${end ? `<span>إلى ${day(end)}</span>` : ""}`
        : "<span>كل الحركات المسجّلة</span>";
    const state = final > 0 ? "الباقي له على الشركة" : final < 0 ? "الباقي عليه للشركة" : "لا يوجد رصيد له أو عليه";
    return doc({
      title: "كشف حساب عامل - " + (worker.name || ""),
      heading: "كشف حساب عامل",
      meta: `تاريخ الطباعة: ${toArabicDigits(dmy(today))} — ${dmy(today)}`,
      companyName,
      companyDesc,
      logoUrl,
      style: `@page{@bottom-center{content:"صفحة " counter(page,arabic-indic) " من " counter(pages,arabic-indic) "  ·  " counter(page) " / " counter(pages)}}
        .dual{display:inline-flex;flex-direction:column;align-items:center;line-height:1.25;vertical-align:middle;white-space:nowrap}
        .dual .ar{font-size:16px;font-weight:700}.dual .en{font-size:11.5px;font-weight:600;opacity:.8}
        .who{display:flex;align-items:center;gap:30px;padding:10px 16px;margin-bottom:12px;background:var(--soft)}.who>div>small{display:block;color:var(--muted);font-size:10.5px}.who>div>b{font-size:18px;color:var(--dark)}
        .who .period{margin-right:auto;display:flex;gap:18px;font-size:12px;color:var(--muted)}.who .period>span{display:inline-flex;align-items:center;gap:6px}.who .period .dual{color:var(--ink)}
        td{padding:6px 8px;font-size:12.5px}.idx{width:11mm;color:var(--muted)}.idx .ar{font-size:13px}.idx .en{font-size:10px}
        th:nth-child(2){width:27mm}th:nth-child(n+4){width:30mm}th:last-child{width:36mm}
        td.name small{display:block;font-size:12px;font-weight:600;color:var(--ink);overflow-wrap:anywhere}td.name small.alt{font-size:10.5px;color:var(--muted)}
        .run{background:var(--soft)!important}.bal{display:inline-flex;align-items:center;gap:7px}.bal>b{font-size:12.5px}tr.prev td{background:#eef3f2!important}
        .end{display:grid;grid-template-columns:1fr 92mm;gap:18px;margin-top:16px;align-items:start}
        .lines>div{display:flex;align-items:center;justify-content:space-between;padding:5px 14px;border-bottom:1px solid var(--line);font-size:12.5px}
        .final{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 16px;color:#fff;background:var(--dark)}.final.is-pos{background:var(--good)}.final.is-neg{background:var(--bad)}
        .final>span:first-child{font-size:14px;font-weight:800}.final .ar{font-size:27px;font-weight:800}.final .en{font-size:16px;opacity:1}
        .words small{display:block;color:var(--muted);font-size:10.5px}.words b{font-size:14px;line-height:1.8}
        .signs{display:grid;grid-template-columns:1fr 1fr;gap:60px;margin:34px 20px 0;text-align:center;color:var(--muted);font-size:11px}.signs div{border-top:1px solid #8fa1a4;padding-top:5px}`,
      body: `<section class="who"><div><small>اسم العامل</small><b>${esc(worker.name || "")}</b></div>${worker.phone ? `<div><small>الهاتف</small>${pair(esc(toArabicDigits(toEnglishDigits(worker.phone))), esc(toEnglishDigits(worker.phone)))}</div>` : ""}<div class="period">${period}</div></section>
      <table><thead><tr><th>#</th><th>التاريخ</th><th class="name">البيان</th><th>أُضيف لرصيده</th><th>صُرف له</th><th>الرصيد بعد الحركة</th></tr></thead>
      <tbody>${prevRow}${body || '<tr><td colspan="6" class="empty">لا توجد حركات في هذه الفترة</td></tr>'}</tbody></table>
      <div class="keep"><section class="end"><div class="words">${finalWords ? `<small>الرصيد بالحروف</small><b>${esc(finalWords)}</b>` : ""}</div>
      <div><div class="lines">${start ? `<div><span>الرصيد السابق</span>${balance(previous)}</div>` : ""}<div><span>مجموع ما أُضيف لرصيده</span>${money(added)}</div><div><span>مجموع ما صُرف له</span>${money(paid)}</div></div>
      <div class="final ${final > 0 ? "is-pos" : final < 0 ? "is-neg" : ""}"><span>${state}</span>${money(final)}</div></div></section>
      <div class="signs"><div>توقيع العامل</div><div>توقيع المحاسب</div></div></div>`,
    });
  }
  return { createWorkerStatementHtml, toArabicDigits, toArabicNumber };
});
