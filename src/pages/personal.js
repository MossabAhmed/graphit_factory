/* سجلي الشخصي. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.personal = ({ React, FD, ConfirmInline, EmptyState, Icon, Modal, PersonalForm, PrimaryButton, StatCard }) => {
    const { useState } = React;
    const h = React.createElement;
    const { round3 } = FD.money;
    const { formatNumber, signedNumber } = FD.text;

    function PersonalPage({ data, upsert, remove }) {
      const [creating, setCreating] = useState(false),
        [entryToDelete, setEntryToDelete] = useState(null),
        sorted = [...data].sort((left, right) => (right.date || "").localeCompare(left.date || "")),
        receivedTotal = data.filter((item) => item.type === "واصل").reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0),
        spentTotal = data.filter((item) => item.type === "مصروف").reduce((sum, item) => round3(sum + Number(item.amount || 0)), 0);
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        h(
          "div",
          { className: "flex items-center justify-between flex-wrap gap-3" },
          h(
            "div",
            null,
            h(
              "h1",
              { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
              "سجلي الشخصي",
            ),
            h("p", { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } }, "ما وصلك من مبالغ وما صرفته — سجل خاص بك"),
          ),
          h(PrimaryButton, { fab: true, onClick: () => setCreating(true) }, h(Icon, { name: "plus", size: 16 }), " تسجيل حركة"),
        ),
        h(
          "div",
          { className: "stat-grid cols-3" },
          h(StatCard, { icon: "trendUp", label: "إجمالي الواصل", value: formatNumber(receivedTotal), accent: "var(--success)" }),
          h(StatCard, { icon: "trendDown", label: "إجمالي المصروف", value: formatNumber(spentTotal), accent: "var(--danger)" }),
          h(StatCard, { icon: "wallet", label: "المتبقي بيدي", value: formatNumber(receivedTotal - spentTotal), accent: "var(--warning)" }),
        ),
        sorted.length === 0
          ? h(EmptyState, { icon: "wallet", title: "لا توجد حركات مسجّلة بعد", action: { label: "تسجيل حركة", icon: "plus", run: () => setCreating(true) } })
          : h(
              "div",
              {
                className: "rounded-2xl border overflow-hidden",
                style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
              },
              h(
                "div",
                { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                sorted.map((item) =>
                  h(
                    "div",
                    {
                      key: item.id,
                      className: "flex items-center justify-between px-4 py-3 gap-2",
                      style: { borderColor: "var(--divider)" },
                    },
                    h(
                      "div",
                      { className: "min-w-0" },
                      h("div", { className: "text-sm font-medium", style: { color: "var(--text-body)" } }, item.type),
                      h(
                        "div",
                        { className: "text-xs mt-0.5", style: { color: "var(--text-muted)" } },
                        FD.dates.dayMonthYear(item.date),
                        " ",
                        item.description ? "· " + item.description : "",
                      ),
                    ),
                    h(
                      "div",
                      { className: "flex items-center gap-3 shrink-0" },
                      h(
                        "span",
                        { className: "font-semibold", style: { color: item.type === "واصل" ? "var(--success)" : "var(--danger)" } },
                        signedNumber(item.type === "واصل", item.amount),
                      ),
                      entryToDelete === item.id
                        ? h(ConfirmInline, {
                            onConfirm: () => {
                              remove("personalLog", item.id);
                              setEntryToDelete(null);
                            },
                            onCancel: () => setEntryToDelete(null),
                          })
                        : h(
                            "button",
                            { onClick: () => setEntryToDelete(item.id), style: { color: "var(--text-muted)" } },
                            h(Icon, { name: "trash", size: 14 }),
                          ),
                    ),
                  ),
                ),
              ),
            ),
        creating &&
          h(
            Modal,
            { title: "تسجيل حركة", icon: "wallet", form: true, onClose: () => setCreating(false) },
            h(PersonalForm, {
              onAdd: (entry) => {
                upsert("personalLog", entry);
                setCreating(false);
              },
            }),
          ),
      );
    }

    return { PersonalPage };
  };
})();
