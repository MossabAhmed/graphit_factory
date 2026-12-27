/* تبويب «البضاعة» في نافذة المشروع. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.projectGoods = ({
    React,
    FD,
    ConfirmInline,
    EmptyState,
    Icon,
    PrimaryButton,
    SelectInput,
    TextInput,
    focusIn,
    formKit,
    submitOnEnter,
    toast,
  }) => {
    const { useState, useEffect, useRef } = React;
    const h = React.createElement;
    const { newId } = FD.records;
    const { today } = FD.dates;
    const { formatNumber } = FD.text;
    const { isPositive } = FD.money;
    const { MATERIALS } = FD.lists;
    const { goodsKey, goodsTotals } = FD.projects;

    function GoodsTab({ project, update }) {
      const [direction, setDirection] = useState("إرسال"),
        [name, setName] = useState(""),
        [quantity, setQuantity] = useState(""),
        [unit, setUnit] = useState("كيس"),
        [date, setDate] = useState(() => today()),
        [done, setDone] = useState(false),
        [itemToDelete, setItemToDelete] = useState(null),
        box = useRef(null),
        goods = project.items || [],
        totals = goodsTotals(goods),
        /* الأحدث تاريخًا أولًا، وما في اليوم نفسه يبقى بترتيب تسجيله */
        moves = goods.map((item, i) => ({ item, i })).sort((a, b) => String(b.item.date || "").localeCompare(String(a.item.date || "")) || a.i - b.i),
        current = totals.find((row) => row.key === goodsKey(name, unit)),
        before = current ? current.net : 0,
        after = FD.money.round3(before + (direction === "مرتجع" ? -1 : 1) * FD.money.positiveAmount(quantity)),
        submit = () => {
          if (!name.trim()) {
            toast("أدخل اسم المادة.");
            focusIn(box, "[data-f=name]", true);
            return;
          }
          if (!isPositive(quantity)) {
            toast("أدخل كمية موجبة.");
            focusIn(box, "[data-f=qty]", true);
            return;
          }
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            toast("اختر تاريخ الحركة.");
            return;
          }
          const change = {
            items: [{ id: newId(), date, direction, name: name.trim(), quantity: Number(quantity), unit }, ...goods],
          };
          if (project.status === "جديد") {
            change.status = "قيد التنفيذ";
          }
          update(change, {});
          setName("");
          setQuantity("");
          setDone(true);
          focusIn(box, "[data-f=name]");
        },
        removeItem = (id) => {
          update({ items: goods.filter((item) => item.id !== id) }, { undo: "حُذفت حركة البضاعة" });
          setItemToDelete(null);
        },
        directions = {
          إرسال: { icon: "truck", fg: "var(--success)" },
          مرتجع: { icon: "rotate", fg: "var(--danger)" },
          إضافة: { icon: "plus", fg: "var(--warning)" },
        };
      formKit.useDraft(!!(name.trim() || quantity));
      useEffect(() => {
        if (!done) return undefined;
        const timer = setTimeout(() => setDone(false), 1400);
        return () => clearTimeout(timer);
      }, [done]);
      return h(
        "div",
        { className: "flex flex-col gap-4" },
        h(
          "div",
          {
            className: "fk-inline",
            ref: box,
            onKeyDown: (ev) => {
              /* Enter في اسم المادة والكمية فارغة: انتقل للكمية بدل رسالة خطأ */
              if (
                ev.key === "Enter" &&
                !(ev.nativeEvent && ev.nativeEvent.isComposing) &&
                ev.target.getAttribute("data-f") === "name" &&
                name.trim() &&
                quantity === ""
              ) {
                ev.preventDefault();
                focusIn(box, "[data-f=qty]", true);
                return;
              }
              submitOnEnter(ev, "item");
            },
          },
          h(formKit.Tiles, {
            compact: true,
            label: "اتجاه البضاعة",
            value: direction,
            onChange: setDirection,
            options: Object.keys(directions).map((item) => ({
              value: item,
              label: item,
              icon: directions[item].icon,
              tone: directions[item].fg,
            })),
          }),
          h(
            "div",
            { className: "fk-goods" },
            h(
              formKit.Field,
              { label: "المادة" },
              h(TextInput, {
                list: "item-suggestions",
                "data-f": "name",
                "aria-label": "اسم المادة",
                value: name,
                onChange: (ev) => setName(ev.target.value),
              }),
            ),
            h(
              formKit.Field,
              { label: "الكمية" },
              h(formKit.Amount, { name: "qty", label: "الكمية", value: quantity, onChange: setQuantity }),
            ),
            h(
              formKit.Field,
              { label: "الوحدة" },
              h(
                SelectInput,
                { value: unit, "aria-label": "الوحدة", onChange: (ev) => setUnit(ev.target.value) },
                ["كيس", "لتر", "م", "قطعة"].map((item) => h("option", { key: item }, item)),
              ),
            ),
          ),
          h(
            "datalist",
            { id: "item-suggestions" },
            [...new Set([...totals.map((row) => row.name), ...MATERIALS])].map((item) => h("option", { key: item, value: item })),
          ),
          h(formKit.When, { label: "التاريخ", value: date, onChange: setDate }),
          /* سطر محجوز دائمًا: الرصيد قبل الحركة وبعدها */
          h(
            "div",
            { className: "goods-now" + (after < 0 ? " is-over" : ""), "aria-live": "polite" },
            !name.trim()
              ? "العدّاد يُحسب لكل مادة بوحدتها"
              : [
                  "الموجود في المشروع ",
                  h("b", { key: "b" }, formatNumber(before)),
                  " " + unit,
                  quantity !== "" && h("span", { key: "a" }, " ← يصبح ", h("b", null, formatNumber(after)), after < 0 ? "، المرتجع أكثر من المرسل" : ""),
                ],
          ),
          h(
            PrimaryButton,
            { onClick: submit, enter: "item", full: true, done },
            h(Icon, { name: done ? "check" : "plus", size: 16 }),
            done ? " سُجّلت الحركة" : " تسجيل الحركة",
          ),
        ),
        totals.length > 0 &&
          h(
            "section",
            { className: "goods-totals", "aria-label": "عدّاد البضاعة" },
            h("h4", null, "الموجود في المشروع", h("small", null, "اضغط مادة لتسجيل حركة لها")),
            h(
              "div",
              { className: "goods-grid" },
              totals.map((row) =>
                h(
                  "button",
                  {
                    key: row.key,
                    type: "button",
                    className: "goods-card" + (current === row ? " is-picked" : "") + (row.net < 0 ? " is-over" : ""),
                    onClick: () => {
                      setName(row.name);
                      setUnit(row.unit || "كيس");
                    },
                  },
                  h("span", { className: "goods-name" }, row.name),
                  h("strong", { key: row.net }, formatNumber(row.net), h("small", null, " ", row.unit)),
                  h(
                    "span",
                    { className: "goods-parts" },
                    [row.sent > 0 && "أُرسل " + formatNumber(row.sent), row.added > 0 && "أُضيف " + formatNumber(row.added), row.returned > 0 && "رُجع " + formatNumber(row.returned)]
                      .filter(Boolean)
                      .join(" · "),
                  ),
                ),
              ),
            ),
          ),
        goods.length === 0
          ? h(EmptyState, { icon: "truck", title: "لا توجد حركات بضاعة مسجّلة" })
          : h(
              "div",
              { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
              h("h4", { className: "goods-log" }, "سجل الحركات"),
              moves.map(({ item }) => {
                const style = directions[item.direction] || directions.إرسال;
                return h(
                  "div",
                  { key: item.id, className: "flex items-center justify-between py-2.5 gap-2", style: { borderColor: "var(--divider)" } },
                  h(
                    "div",
                    { className: "flex items-center gap-2 min-w-0" },
                    h(Icon, { name: style.icon, size: 14, color: style.fg }),
                    h(
                      "div",
                      { className: "min-w-0" },
                      h("div", { className: "text-sm truncate", style: { color: "var(--text-body)" } }, item.name),
                      h(
                        "div",
                        { className: "text-xs", style: { color: "var(--text-muted)" } },
                        item.direction,
                        " · ",
                        FD.dates.dayMonthYear(item.date),
                      ),
                    ),
                  ),
                  h(
                    "div",
                    { className: "flex items-center gap-3 shrink-0" },
                    h(
                      "span",
                      { className: "text-sm font-medium", style: { color: "var(--text-body)" } },
                      formatNumber(item.quantity),
                      " ",
                      item.unit,
                    ),
                    itemToDelete === item.id
                      ? h(ConfirmInline, { onConfirm: () => removeItem(item.id), onCancel: () => setItemToDelete(null) })
                      : h(
                          "button",
                          { onClick: () => setItemToDelete(item.id), style: { color: "var(--text-muted)" } },
                          h(Icon, { name: "trash", size: 14 }),
                        ),
                  ),
                );
              }),
            ),
      );
    }

    return { GoodsTab };
  };
})();
