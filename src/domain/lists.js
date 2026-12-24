/* القوائم الثابتة: أنواع المنتجات والمصاريف والفواتير، والحالات، وأسماء المجموعات المحفوظة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.lists = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const PRODUCT_TYPES = ["تكس", "سيليكات", "كلاهما"];

  const PROJECT_STATUSES = ["جديد", "قيد التنفيذ", "مكتمل"];

  const MATERIALS = ["تكس", "سيليكات", "اسمنت", "كولة", "لصقة", "جوتن", "نايلون", "شروطي"];

  const EXPENSE_TYPES = ["نفط", "حوالات", "رواتب", "إيجار", "أجرة سيارة", "أخرى"];

  const INVOICE_TYPES = ["مواد خام", "مواد بناء", "كهرباء", "أخرى"];

  const ATTENDANCE_STATUSES = ["حاضر", "نصف يوم", "غائب"];

  const ATTENDANCE_COLORS = {
    حاضر: { bg: "var(--good-bg)", fg: "var(--success)" },
    "نصف يوم": { bg: "var(--new-bg)", fg: "var(--warning)" },
    غائب: { bg: "var(--warn-bg)", fg: "var(--danger)" },
  };

  const COLLECTIONS = [
    "projects",
    "invoices",
    "expenses",
    "income",
    "inventory",
    "customers",
    "suppliers",
    "workers",
    "attendance",
    "personalLog",
  ];

  /* مجموعة meta داخلية (عدّاد الفواتير): تُحمَّل وتُزامَن لكنها ليست ضمن النسخ الاحتياطي ولا الواجهة. */
  const SYNCED_COLLECTIONS = COLLECTIONS.concat(["meta"]);

  /* شارة حالة المشروع: لون مميز ونقطة لكل حالة. */
  const statusKey = (status) =>
    status === "جديد" ? "new" : status === "قيد التنفيذ" ? "progress" : status === "مكتمل" ? "complete" : "unknown";

  const PROJECTS_FILTER_KEY = "factory_projects_filter";

  return {
    PRODUCT_TYPES,
    PROJECT_STATUSES,
    MATERIALS,
    EXPENSE_TYPES,
    INVOICE_TYPES,
    ATTENDANCE_STATUSES,
    ATTENDANCE_COLORS,
    COLLECTIONS,
    SYNCED_COLLECTIONS,
    statusKey,
    PROJECTS_FILTER_KEY,
  };
});
