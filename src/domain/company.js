/* هوية الشركة (الاسم والوصف والشعار): مصدر واحد لكل الصفحات والمطبوعات. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.company = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  /** سجل الهوية يُحفظ في مجموعة meta، فيصل إلى كل الأجهزة بالمزامنة العادية بلا تغيير في قاعدة البيانات. */
  const COMPANY_ID = "company-profile";
  const DEFAULT_NAME = "شركة الشرق الكبرى للطلاء الخارجي";
  const DEFAULT_LOGO = "Earthlog.jpeg";
  const MAX_NAME = 80;
  const MAX_DESC = 120;
  /** الشعار نص data URL. الحد يحمي المزامنة من صورة ضخمة (الواجهة تصغّر الصورة قبل الحفظ). */
  const MAX_LOGO = 700000;

  const clean = (v, max) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, max);
  /** لا يُقبل إلا صورة نقطية مضمّنة؛ أي رابط أو SVG يُرفض. */
  const validLogo = (v) =>
    typeof v === "string" && v.length <= MAX_LOGO && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) ? v : "";

  /** يطبّع أي سجل (أو لا شيء) إلى هوية صالحة للعرض. logo فارغ = الشعار الأصلي. */
  const profileOf = (record) => ({
    name: clean(record && record.name, MAX_NAME) || DEFAULT_NAME,
    desc: clean(record && record.desc, MAX_DESC),
    logo: validLogo(record && record.logo),
  });

  const findRecord = (meta = []) => (meta || []).find((r) => r && r.id === COMPANY_ID) || null;
  const companyRecord = (values) => ({ id: COMPANY_ID, ...profileOf(values) });

  return { COMPANY_ID, DEFAULT_NAME, DEFAULT_LOGO, MAX_NAME, MAX_DESC, MAX_LOGO, validLogo, profileOf, findRecord, companyRecord };
});
