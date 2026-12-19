/* استيراد العملاء والموردين والعمال والمخزون من Excel: قالب ← اختيار الملف ← معاينة الأخطاء ← حفظ. لا يعدّل سجلًا موجودًا. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.importDialog = ({ React, D, K, Modal, FD, loadXlsx, toast, newId }) => {
    const { useState, useRef } = React, h = React.createElement, I = FD.importer;

    return function ImportDialog({ kind, existing, save, onClose }) {
      const def = I.KINDS[kind], file = useRef(null), running = useRef(false);
      const [res, setRes] = useState(null), [busy, setBusy] = useState(""), [done, setDone] = useState(0);
      const lib = async () => { try { return await loadXlsx(); } catch (e) { toast("تعذر تحميل مكتبة Excel. أعد تحميل الصفحة ثم حاول."); return null; } };
      const template = async () => {
        const X = await lib();
        if (!X) return;
        const wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet(I.template(kind));
        ws["!cols"] = def.fields.map(() => ({ wch: 24 }));
        wb.Workbook = { Views: [{ RTL: true }] };
        X.utils.book_append_sheet(wb, ws, def.label);
        X.writeFile(wb, "قالب-" + def.label + ".xlsx");
      };
      const read = async (f) => {
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) return toast("الملف أكبر من 5 ميغابايت.");
        setBusy("جارٍ قراءة الملف…");
        try {
          const X = await lib();
          if (!X) return;
          const wb = X.read(await f.arrayBuffer(), { type: "array" });
          const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" });
          setRes(I.parse({ kind, rows, existing, newId }));
        } catch (e) { toast("تعذرت قراءة الملف. احفظه بصيغة xlsx ثم أعد المحاولة."); }
        finally { setBusy(""); if (file.current) file.current.value = ""; }
      };
      const good = res ? res.rows.filter((r) => !r.error) : [], bad = res ? res.rows.filter((r) => r.error) : [];
      const run = async () => {
        if (running.current) return;
        running.current = true;
        setBusy("جارٍ الحفظ…");
        let n = done;
        try {
          while (n < good.length) {
            const part = good.slice(n, n + 200);
            if (!(await save(part.map((r) => r.record)))) return toast("حُفظ " + n + " من " + good.length + " ثم توقف. اضغط الحفظ لإكمال الباقي.");
            n += part.length;
            setDone(n);
          }
          toast("تمت إضافة " + good.length + " سجل.", "success");
          onClose();
        } finally { running.current = false; setBusy(""); }
      };
      return h(Modal, { title: "استيراد " + def.label + " من Excel", onClose: () => !running.current && onClose() },
        h("div", { className: "flex flex-col gap-3" },
          h("ol", { className: "import-steps" },
            h("li", null, "نزّل القالب واملأه. ", h("button", { type: "button", className: "link-btn", onClick: template }, "تنزيل القالب")),
            h("li", null, "اختر الملف لتظهر المعاينة. لا يُحفظ شيء قبل تأكيدك.")),
          h("input", { ref: file, type: "file", accept: ".xlsx,.xls,.csv", className: "hidden", onChange: (e) => read(e.target.files && e.target.files[0]) }),
          h("button", { type: "button", className: "opening-btn", disabled: !!busy, onClick: () => file.current.click() }, h(D, { name: "upload", size: 17 }), h("span", null, busy || (res ? "اختيار ملف آخر" : "اختيار ملف Excel"))),
          res && res.fatal && h("div", { className: "import-fatal", role: "alert" }, res.fatal),
          res && !res.fatal && h(React.Fragment, null,
            h("div", { className: "import-sum" }, h("span", { className: "pill pill-good" }, good.length, " جاهز"), bad.length > 0 && h("span", { className: "pill pill-bad" }, bad.length, " لن يُستورد")),
            h("div", { className: "statement-box" }, h("table", null,
              h("thead", null, h("tr", null, h("th", null, "السطر"), h("th", null, "الحالة"), def.fields.map((f) => h("th", { key: f.key }, f.title)))),
              h("tbody", null, bad.concat(good).slice(0, 100).map((r) => h("tr", { key: r.line }, h("td", null, r.line), h("td", { className: "is-text", style: { color: r.error ? "var(--danger)" : "var(--success)" } }, r.error || "✓ جاهز"), def.fields.map((f) => h("td", { key: f.key, className: f.number ? "" : "is-text" }, String(r.record[f.key])))))))),
            res.rows.length > 100 && h("div", { className: "gp-empty" }, "تظهر أول 100 سطر فقط."),
            h(K, { full: true, disabled: !good.length || !!busy, onClick: run }, busy || "حفظ " + good.length + " سجل"))));
    };
  };
})();
