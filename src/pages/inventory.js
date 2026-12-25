/* المخزون. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.inventory = ({
    React,
    FD,
    ConfirmInline,
    EmptyState,
    Icon,
    ImportButton,
    Modal,
    PageHead,
    PrimaryButton,
    StockForm,
    formKit,
    toast,
    useLock,
  }) => {
    const { useState } = React;
    const h = React.createElement;
    const { round3, isNonNegative } = FD.money;
    const { formatNumber } = FD.text;

    function InventoryPage({ inventory, upsert, transact, remove }) {
      const [creating, setCreating] = useState(false),
        [stockToDelete, setStockToDelete] = useState(null),
        /* الكمية الجديدة لكل مادة قبل الحفظ: عشر ضغطات على «+» تُحفظ مرة واحدة وتظهر سطرًا واحدًا في سجل التغييرات */
        [pendingQuantities, setPendingQuantities] = useState({}),
        editQuantity = (stock, quantity) =>
          setPendingQuantities((current) => {
            const next = { ...current };
            if (String(quantity) === String(Number(stock.quantity) || 0)) {
              delete next[stock.id];
            } else {
              next[stock.id] = String(quantity);
            }
            return next;
          }),
        [saveQuantity, saving] = useLock(async (stock) => {
          const quantity = pendingQuantities[stock.id];
          if (quantity === undefined) return;
          if (quantity.trim() === "" || !isNonNegative(quantity)) return toast("أدخل كمية صحيحة غير سالبة.");
          if (
            await upsert("inventory", { id: stock.id, __update: (latest) => ({ ...latest, quantity: Number(quantity) }) }, { retry: false })
          )
            setPendingQuantities((current) => {
              const next = { ...current };
              next[stock.id] === quantity && delete next[stock.id];
              return next;
            });
        }),
        stepQuantity = (stock, quantity) =>
          editQuantity(
            stock,
            Math.max(
              0,
              round3(Number(pendingQuantities[stock.id] !== undefined ? pendingQuantities[stock.id] : stock.quantity) + quantity),
            ) || 0,
          );
      formKit.useDraft(Object.keys(pendingQuantities).length > 0, true);
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          PageHead,
          { title: "المخزون", sub: "بضاعة مخزّنة في المكتب ومتابعة نقصها" },
          h(ImportButton, { kind: "inventory", existing: inventory, transact }),
          h(PrimaryButton, { fab: true, onClick: () => setCreating(true) }, h(Icon, { name: "plus", size: 16 }), " مادة جديدة"),
        ),
        inventory.length === 0
          ? h(EmptyState, { icon: "package", title: "لا توجد مواد مسجّلة في المخزون", action: { label: "مادة جديدة", icon: "plus", run: () => setCreating(true) } })
          : h(
              "div",
              { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-3" },
              inventory.map((stock) => {
                const low = Number(stock.quantity) <= Number(stock.minThreshold || 0);
                return h(
                  "div",
                  {
                    key: stock.id,
                    className: "rounded-2xl border p-4 flex flex-col gap-3",
                    style: {
                      borderColor: low ? "var(--warn-border)" : "var(--card-border)",
                      background: low ? "var(--warn-bg)" : "var(--card-bg)",
                    },
                  },
                  h(
                    "div",
                    { className: "flex items-start justify-between" },
                    h(
                      "div",
                      null,
                      h("div", { className: "font-medium", style: { color: "var(--text-strong)" } }, stock.name),
                      low &&
                        h(
                          "div",
                          { className: "text-xs flex items-center gap-1 mt-0.5", style: { color: "var(--danger)" } },
                          h(Icon, { name: "alert", size: 11 }),
                          " منخفض",
                        ),
                    ),
                    stockToDelete === stock.id
                      ? h(ConfirmInline, {
                          onConfirm: () => {
                            remove("inventory", stock.id);
                            setStockToDelete(null);
                          },
                          onCancel: () => setStockToDelete(null),
                        })
                      : h(
                          "button",
                          { onClick: () => setStockToDelete(stock.id), style: { color: "var(--text-muted)" } },
                          h(Icon, { name: "trash", size: 14 }),
                        ),
                  ),
                  h(
                    "div",
                    { className: "flex items-center justify-between" },
                    h(
                      "div",
                      { className: "flex items-center gap-2" },
                      h(
                        "button",
                        {
                          type: "button",
                          "aria-label": "إنقاص " + stock.name,
                          onClick: () => stepQuantity(stock, -1),
                          className: "qty-step",
                          style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
                        },
                        "−",
                      ),
                      h(formKit.Amount, {
                        className: "w-[88px] text-center font-bold",
                        label: `كمية ${stock.name}`,
                        value: pendingQuantities[stock.id] ?? String(stock.quantity ?? 0),
                        onChange: (value) => editQuantity(stock, value),
                        onKeyDown: (ev) => {
                          if (ev.key === "Enter") {
                            saveQuantity(stock);
                          }
                        },
                      }),
                      h(
                        "button",
                        {
                          type: "button",
                          "aria-label": "زيادة " + stock.name,
                          onClick: () => stepQuantity(stock, 1),
                          className: "qty-step",
                          style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
                        },
                        "+",
                      ),
                    ),
                    h("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, stock.unit),
                  ),
                  pendingQuantities[stock.id] !== undefined &&
                    h(
                      "div",
                      { className: "fk-qty", role: "status" },
                      h("span", null, "كانت ", formatNumber(stock.quantity)),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "fk-btn",
                          disabled: saving,
                          onClick: () => editQuantity(stock, Number(stock.quantity) || 0),
                        },
                        "تراجع",
                      ),
                      h(
                        "button",
                        { type: "button", className: "fk-btn is-main", disabled: saving, onClick: () => saveQuantity(stock) },
                        "حفظ الكمية",
                      ),
                    ),
                  h(
                    "div",
                    { className: "text-xs", style: { color: "var(--text-muted)" } },
                    "الحد الأدنى: ",
                    formatNumber(stock.minThreshold),
                    " ",
                    stock.unit,
                  ),
                );
              }),
            ),
        creating &&
          h(
            Modal,
            { title: "مادة جديدة في المخزون", icon: "package", form: true, onClose: () => setCreating(false) },
            h(StockForm, {
              existing: inventory,
              onAdd: (stock) => {
                upsert("inventory", stock);
                setCreating(false);
              },
            }),
          ),
      );
    }

    return { InventoryPage };
  };
})();
