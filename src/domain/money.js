/* أدوات الأرقام والنصوص الأساسية. بلا اعتماديات، وتعمل في المتصفح وفي Node. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.money = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  /** تقريب إلى ثلاث خانات عشرية (الدينار الليبي). */
  const round3 = (value) => Math.round(Number(value || 0) * 1e3) / 1e3;

  /** المبلغ كرقم: غير المنتهي (NaN أو نص غير رقمي) يُعدّ صفرًا. */
  const amountOf = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

  /** المبلغ المقبول في الحسابات: السالب وغير الرقمي يُعدّان صفرًا (التحقق في الدومين لا في الواجهة فقط). */
  const positiveAmount = (value) => Math.max(0, amountOf(value));

  /** رقم صالح وأكبر من صفر. */
  const isPositive = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

  /** رقم صالح وغير سالب. */
  const isNonNegative = (value) => Number.isFinite(Number(value)) && Number(value) >= 0;

  /** مجموع بنود لها اسم وقيمة إجمالية صالحة. `nameKey` اسم حقل الاسم في البند. */
  const itemsTotal = (items, nameKey) =>
    (items || [])
      .filter((item) => String(item[nameKey] || "").trim() && isPositive(item.total))
      .reduce((sum, item) => sum + Number(item.total || 0), 0);

  /** إجمالي قبل الخصم، والخصم، والصافي بعد التقريب. */
  const applyDiscount = (gross, discount) => {
    const grossAmount = round3(gross);
    const discountAmount = round3(discount);
    return { grossAmount, discountAmount, netAmount: Math.round((grossAmount - discountAmount) * 1e3) / 1e3 };
  };

  /**
   * يوحّد كتابة الرقم: الأرقام العربية، والفاصلة العشرية (٫ أو ,) وفاصلة الآلاف (٬ أو ,) ← صيغة تقبلها Number.
   * الفاصلة «,» عشرية (12,5 = 12.5) إلا إن قسمت الرقم إلى آلاف كاملة (1,250 = 1250 و1,250,000).
   * لا يحذف ما ليس رقمًا، فالنص الخاطئ يبقى خاطئًا ويكتشفه المستدعي.
   */
  const decimalText = (value) => {
    let s = String(value == null ? "" : value)
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
      .replace(/[٬\s]/g, "").replace(/٫/g, ".").replace(/،/g, ",");
    if (/^-?\d{1,3}(\.\d{3}){2,}$/.test(s)) return s.replace(/\./g, "");
    const comma = s.lastIndexOf(",");
    if (comma < 0) return s;
    const dot = s.lastIndexOf("."), one = s.indexOf(",") === comma;
    const thousands = dot >= 0 ? !(one && comma > dot) : /^-?[1-9]\d{0,2}(,\d{3})+$/.test(s);
    return thousands ? s.replace(/,/g, "") : s.slice(0, comma).replace(/[.,]/g, "") + "." + s.slice(comma + 1);
  };

  /** ما يُكتب في حقل مبلغ أو كمية ← رقم موجب نصي: يُهمل كل حرف ليس رقمًا، وتبقى نقطة عشرية واحدة. */
  const cleanNumber = (value) => {
    const s = decimalText(String(value == null ? "" : value).replace(/[^\d٠-٩۰-۹.,،٫٬]/g, ""));
    const at = s.indexOf(".");
    return at < 0 ? s : s.slice(0, at + 1) + s.slice(at + 1).replace(/\./g, "");
  };

  /** الشهر (YYYY-MM) من تاريخ نصي. */
  const monthKey = (value) => (value || "").slice(0, 7);

  /** تطبيع الاسم لمقارنة الأسماء العربية. */
  const normalizeName = (value) =>
    String(value || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLocaleLowerCase("ar");

  /** مفتاح البحث وفحص تكرار الاسم: يوحّد الهمزات والتاء المربوطة والألف المقصورة والأرقام، فيطابق «احمد» «أحمد» و«١٢» «12».
   * ليس للحسابات: مطابقة السجلات القديمة بالاسم تبقى على normalizeName حتى لا يختلط عميلان متشابهان. */
  const searchKey = (value) =>
    String(value == null ? "" : value)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .toLowerCase().replace(/\s+/g, " ").trim();

  return { searchKey, round3, amountOf, positiveAmount, isPositive, isNonNegative, itemsTotal, applyDiscount, decimalText, cleanNumber, monthKey, normalizeName };
});
