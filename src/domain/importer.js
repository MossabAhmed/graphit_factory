/* استيراد العملاء والموردين والعمال والمخزون من Excel: قراءة الأعمدة والتحقق قبل الحفظ. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.importer = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";

  const { normalizeName } = money;
  const norm = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").toLowerCase();
  const digits = (v) => String(v == null ? "" : v).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/٫/g, ".").replace(/[,٬\s]/g, "");
  const MAX_ROWS = 2000;

  const contact = {
    fields: [
      { key: "name", title: "الاسم", names: ["الاسم", "اسم العميل", "اسم المورد", "اسم العامل", "الزبون", "العميل", "المورد", "العامل"], required: true },
      { key: "phone", title: "الهاتف", names: ["الهاتف", "رقم الهاتف", "الموبايل", "النقال"] },
      { key: "notes", title: "ملاحظات", names: ["ملاحظات", "ملاحظه"] },
    ],
    sample: ["مثال: شركة النور", "0910000000", ""],
  };
  const KINDS = {
    customers: { label: "العملاء", ...contact },
    suppliers: { label: "الموردون", ...contact },
    workers: { label: "العمال", ...contact },
    inventory: {
      label: "المخزون",
      fields: [
        { key: "name", title: "المادة", names: ["الماده", "اسم الماده", "الاسم", "الصنف"], required: true },
        { key: "quantity", title: "الكمية", names: ["الكميه"], number: true },
        { key: "unit", title: "الوحدة", names: ["الوحده"] },
        { key: "minThreshold", title: "الحد الأدنى", names: ["الحد الادنى", "اقل كميه"], number: true },
      ],
      sample: ["مثال: جوتن", 20, "كيس", 5],
    },
  };
  const template = (kind) => [KINDS[kind].fields.map((f) => f.title), KINDS[kind].sample];

  /**
   * rows = صفوف الورقة كما هي (مصفوفة مصفوفات)، أولها العناوين. existing = السجلات الحالية.
   * يرجع { fatal, rows: [{ line, record, error }] }. لا يعدّل سجلًا موجودًا أبدًا: الاسم المكرر يُرفض.
   */
  const parse = ({ kind, rows = [], existing = [], newId }) => {
    const def = KINDS[kind];
    const headAt = rows.findIndex((r) => (r || []).some((c) => def.fields[0].names.some((n) => norm(n) === norm(c))));
    if (headAt < 0) return { fatal: "لم أجد عمود «" + def.fields[0].title + "». نزّل القالب واستخدم عناوينه كما هي.", rows: [] };
    const head = rows[headAt].map(norm);
    const cols = def.fields.map((f) => head.findIndex((h) => f.names.some((n) => norm(n) === h)));
    const seen = new Set(existing.map((x) => normalizeName(x.name))), inFile = new Set();
    const out = [];
    rows.slice(headAt + 1).forEach((r, i) => {
      const cell = (j) => (cols[j] < 0 || !r ? "" : r[cols[j]]);
      if (!r || r.every((c) => String(c == null ? "" : c).trim() === "")) return;
      const rec = { id: newId() };
      let error = "";
      def.fields.forEach((f, j) => {
        const raw = String(cell(j) == null ? "" : cell(j)).replace(/\s+/g, " ").trim();
        if (f.number) {
          const n = raw === "" ? 0 : Number(digits(raw));
          if (!Number.isFinite(n) || n < 0) error = error || "«" + f.title + "» ليست رقمًا صحيحًا";
          rec[f.key] = Number.isFinite(n) ? n : 0;
        } else rec[f.key] = raw.slice(0, 200);
      });
      const key = normalizeName(rec.name);
      if (!key) error = "الاسم فارغ";
      else if (/^مثال:/.test(rec.name)) error = "سطر المثال من القالب";
      else if (seen.has(key)) error = "موجود مسبقًا";
      else if (inFile.has(key)) error = "مكرر في الملف";
      if (!error) inFile.add(key);
      if (kind === "inventory") rec.unit = rec.unit || "قطعة";
      else rec.transactions = [];
      out.push({ line: headAt + i + 2, record: rec, error });
    });
    if (out.length > MAX_ROWS) return { fatal: "الملف كبير: الحد " + MAX_ROWS + " سطر في المرة.", rows: [] };
    return { fatal: out.length ? "" : "لا توجد أسطر تحت العناوين.", rows: out };
  };

  return { KINDS, template, parse };
});
