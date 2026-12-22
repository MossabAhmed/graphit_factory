/* تبويب «المكاييل» في نافذة المشروع. التحقق من البنود في measureEntries (src/domain/projects.js). */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.projectMeasure = ({
    React,
    FD,
    SAVE,
    ConfirmInline,
    EmptyState,
    FieldLabel,
    Icon,
    PrimaryButton,
    SecondaryButton,
    TextInput,
    formKit,
    submitOnEnter,
    toast,
  }) => {
    const { useState, useEffect, useRef } = React;
    const h = React.createElement;
    const { round3 } = FD.money;
    const { newId, recalcLine } = FD.records;
    const { today } = FD.dates;
    const { formatNumber } = FD.text;

    function MeasureTab({ project, update }) {
      const [workerName, setWorkerName] = useState(""),
        [lines, setLines] = useState([{ label: "تكس", quantity: "", unitPrice: "", total: "" }]),
        [measureToDelete, setMeasureToDelete] = useState(null),
        [editingId, setEditingId] = useState(null),
        [date, setDate] = useState(() => today()),
        draftToken = useRef({}),
        errors = formKit.useErrors(),
        errorText = Object.values(errors.err).find(Boolean),
        clearErrors = () => Object.keys(errors.err).forEach(errors.clear),
        saved = project.measurements || [],
        editLine = (index, patch) => (
          clearErrors(),
          setLines((current) => current.map((item, i) => (i === index ? recalcLine(item, patch) : item)))
        ),
        addLine = () => setLines((current) => [...current, { label: "", quantity: "", unitPrice: "", total: "" }]),
        removeLine = (index) => (clearErrors(), setLines((current) => current.filter((item, i) => i !== index))),
        linesTotal = lines.reduce((sum, item) => round3(sum + FD.money.positiveAmount(item.total)), 0),
        /* كل ما كُتب، حتى البند الذي ينقصه اسم */
        submit = () => {
          if (!workerName.trim()) {
            toast("أدخل اسم العامل.");
            return;
          }
          const { entries, error } = FD.projects.measureEntries(lines);
          if (error) return errors.fail("m" + error.line + "-" + error.field, error.text);
          const existing = saved.find((item) => item.id === editingId),
            measure = {
              id: existing?.id || newId(),
              date: /^\d{4}-\d{2}-\d{2}$/.test(date || "") ? date : existing?.date || today(),
              workerName: workerName.trim(),
              entries,
              totalAmount: entries.reduce((sum, q) => round3(sum + q.total), 0),
            },
            change = { measurements: existing ? saved.map((item) => (item.id === editingId ? measure : item)) : [measure, ...saved] };
          if (!existing && project.status !== "مكتمل") {
            change.status = "مكتمل";
            change.completedAt = project.completedAt || measure.date;
          }
          SAVE.setDraft(draftToken.current, false);
          update(change, {});
          setWorkerName("");
          setDate(today());
          setLines([{ label: "تكس", quantity: "", unitPrice: "", total: "" }]);
          setEditingId(null);
        },
        startEdit = (measure) => {
          setEditingId(measure.id);
          setWorkerName(measure.workerName || "");
          setDate(String(measure.date || today()).slice(0, 10));
          setLines(
            (measure.entries || []).map((entry) => {
              return {
                ...entry,
                quantity: String(entry.quantity ?? ""),
                unitPrice: String(entry.unitPrice ?? ""),
                total: String(entry.total ?? ""),
              };
            }),
          );
          setMeasureToDelete(null);
        },
        resetForm = () => {
          setEditingId(null);
          setWorkerName("");
          setDate(today());
          setLines([{ label: "تكس", quantity: "", unitPrice: "", total: "" }]);
        },
        removeMeasure = (id) => {
          update({ measurements: saved.filter((item) => item.id !== id) }, { undo: "حُذف الكيل" });
          setMeasureToDelete(null);
          if (editingId === id) {
            resetForm();
          }
        };
      /* بيانات مكتوبة ولم تُحفظ: تنبيه قبل إغلاق النافذة أو الصفحة */
      const hasDraft = !!(workerName.trim() || lines.some((item) => item.quantity !== "" || item.unitPrice !== "" || item.total !== ""));
      useEffect(() => SAVE.setDraft(draftToken.current, hasDraft), [hasDraft]);
      useEffect(() => () => SAVE.setDraft(draftToken.current, false), []);
      return h(
        "div",
        { className: "flex flex-col gap-4" },
        h(
          "div",
          { className: "fk-inline", ref: errors.box, onKeyDown: (ev) => submitOnEnter(ev, "measure") },
          h(
            "div",
            { className: "measure-head" },
            h(
              "div",
              null,
              h(FieldLabel, null, "اسم العامل", h("span", { className: "measure-hint" }, " (الذي كال العمل)")),
              h(TextInput, { value: workerName, onChange: (ev) => setWorkerName(ev.target.value), placeholder: "اسم العامل" }),
            ),
            h(
              "div",
              null,
              h(FieldLabel, null, "تاريخ الكيل"),
              h(TextInput, { type: "date", value: date, onChange: (ev) => setDate(ev.target.value) }),
            ),
          ),
          h(
            "div",
            { className: "fk-lines is-measure" },
            h(
              "div",
              { className: "fk-line-head", "aria-hidden": "true" },
              ["البند", "الكمية (م)", "سعر الوحدة", "المجموع", ""].map((item, i) => h("span", { key: i }, item)),
            ),
            lines.map((item, index) =>
              h(
                "div",
                {
                  key: index,
                  className:
                    "fk-line" +
                    (Object.keys(errors.err).some((item) => errors.err[item] && item.startsWith("m" + index + "-")) ? " has-error" : ""),
                },
                h(
                  "label",
                  { className: "is-name" },
                  h("small", null, "البند"),
                  h(TextInput, {
                    list: "measure-suggestions",
                    "data-f": "m" + index + "-label",
                    "aria-label": "البند " + (index + 1),
                    value: item.label,
                    onChange: (ev) => editLine(index, { label: ev.target.value }),
                  }),
                ),
                [
                  ["quantity", "الكمية (م)"],
                  ["unitPrice", "سعر الوحدة"],
                  ["total", "المجموع"],
                ].map(([field, label]) =>
                  h(
                    "label",
                    { key: field },
                    h("small", null, label),
                    h(formKit.Amount, {
                      label: label + " " + (index + 1),
                      name: "m" + index + "-" + field,
                      value: item[field],
                      onChange: (value) => editLine(index, { [field]: value }),
                    }),
                  ),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "fk-x",
                    disabled: lines.length === 1,
                    "aria-label": "حذف البند " + (index + 1),
                    onClick: () => removeLine(index),
                  },
                  h(Icon, { name: "x", size: 15 }),
                ),
              ),
            ),
            h(
              "datalist",
              { id: "measure-suggestions" },
              ["تكس", "سيليكات", "مرمات", "جوتن", "نايلو"].map((item) => h("option", { key: item, value: item })),
            ),
            h("button", { type: "button", onClick: addLine, className: "fk-add" }, h(Icon, { name: "plus", size: 12 }), " إضافة بند"),
          ),
          errorText && h("div", { className: "fk-error", role: "alert" }, h(Icon, { name: "alert", size: 13 }), errorText),
          h(
            "div",
            { className: "flex items-center justify-between border-t pt-2", style: { borderColor: "var(--divider)" } },
            h("span", { className: "text-sm", style: { color: "var(--text-muted)" } }, "مجموع هذا الكيل"),
            h("span", { className: "font-bold", style: { color: "var(--text-strong)" } }, formatNumber(linesTotal)),
          ),
          h(
            "div",
            { className: "flex gap-2" },
            h(
              PrimaryButton,
              { onClick: submit, full: true, enter: "measure" },
              h(Icon, { name: editingId ? "check" : "plus", size: 16 }),
              " ",
              editingId ? "حفظ تعديل الكيل" : "حفظ الكيل",
            ),
            editingId && h(SecondaryButton, { onClick: resetForm }, "إلغاء"),
          ),
        ),
        saved.length === 0
          ? h(EmptyState, { icon: "ruler", title: "لا توجد مكاييل مسجّلة بعد" })
          : h(
              "div",
              { className: "flex flex-col gap-2" },
              saved.map((item) =>
                h(
                  "div",
                  { key: item.id, className: "rounded-xl border p-3", style: { borderColor: "var(--card-border)" } },
                  h(
                    "div",
                    { className: "flex items-center justify-between gap-2 mb-2" },
                    h(
                      "div",
                      { className: "measure-who text-sm font-medium flex items-center", style: { color: "var(--text-body)" } },
                      h(
                        "span",
                        { className: "measure-name flex items-center gap-1.5" },
                        h(Icon, { name: "user", size: 13 }),
                        " ",
                        h("span", null, item.workerName),
                      ),
                      h(
                        "span",
                        { className: "measure-when font-normal flex items-center gap-1", style: { color: "var(--text-muted)" } },
                        h(Icon, { name: "calendar", size: 11 }),
                        " ",
                        item.date,
                      ),
                    ),
                    measureToDelete === item.id
                      ? h(ConfirmInline, { onConfirm: () => removeMeasure(item.id), onCancel: () => setMeasureToDelete(null) })
                      : h(
                          "div",
                          { className: "flex items-center gap-3 shrink-0" },
                          h("button", { onClick: () => startEdit(item), className: "text-xs", style: { color: "var(--accent)" } }, "تعديل"),
                          h(
                            "button",
                            { onClick: () => setMeasureToDelete(item.id), style: { color: "var(--text-muted)" } },
                            h(Icon, { name: "trash", size: 14 }),
                          ),
                        ),
                  ),
                  h(
                    "div",
                    { className: "flex flex-col gap-1" },
                    item.entries.map((entry, i) =>
                      h(
                        "div",
                        { key: i, className: "flex items-center justify-between text-xs", style: { color: "var(--text-muted)" } },
                        h(
                          "span",
                          null,
                          entry.label,
                          " ",
                          entry.quantity ? `(${formatNumber(entry.quantity)} × ${formatNumber(entry.unitPrice)})` : "",
                        ),
                        h("span", { className: "font-medium", style: { color: "var(--text-body)" } }, formatNumber(entry.total)),
                      ),
                    ),
                  ),
                  h(
                    "div",
                    { className: "flex items-center justify-between border-t mt-2 pt-2 text-sm", style: { borderColor: "var(--divider)" } },
                    h("span", { style: { color: "var(--text-muted)" } }, "المجموع"),
                    h("span", { className: "font-bold", style: { color: "var(--text-strong)" } }, formatNumber(item.totalAmount)),
                  ),
                ),
              ),
            ),
      );
    }

    return { MeasureTab };
  };
})();
