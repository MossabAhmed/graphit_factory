/* حضور العمال. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.attendance = ({ React, FD, Badge, EmptyState, Icon, TextInput }) => {
    const { useState } = React;
    const h = React.createElement;
    const { today } = FD.dates;
    const { monthKey } = FD.money;
    const { ATTENDANCE_STATUSES, ATTENDANCE_COLORS } = FD.lists;

    function AttendancePanel({ workers, attendance, upsert, remove, embedded }) {
      const [date, setDate] = useState(today()),
        dayMarks = attendance.filter((mark) => mark.date === date),
        statusOf = (workerId) => {
          return dayMarks.find((item) => item.workerId === workerId)?.status;
        },
        mark = (worker, status) =>
          upsert("attendance", { id: worker.id + "_" + date, workerId: worker.id, workerName: worker.name, date, status }),
        month = monthKey(date),
        monthMarks = attendance.filter((mark) => monthKey(mark.date) === month),
        monthRows = workers.map((worker) => ({
          name: worker.name,
          present: monthMarks.filter((item) => item.workerId === worker.id && item.status === "حاضر").length,
          half: monthMarks.filter((item) => item.workerId === worker.id && item.status === "نصف يوم").length,
          absent: monthMarks.filter((item) => item.workerId === worker.id && item.status === "غائب").length,
        }));
      return h(
        "div",
        { className: "flex flex-col gap-5" },
        !embedded &&
          h(
            "div",
            null,
            h(
              "h1",
              { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
              "حضور العمال",
            ),
            h("p", { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } }, "تسجيل الحضور اليومي ومتابعة الملخص الشهري"),
          ),
        h(TextInput, {
          type: "date",
          value: date,
          "aria-label": "تاريخ الحضور",
          onChange: (ev) => ev.target.value && setDate(ev.target.value),
          className: "dt-inline",
        }),
        workers.length === 0
          ? h(EmptyState, { icon: "users", title: "لا يوجد عمال مسجّلون بعد", sub: "أضف العمال من قسم «العمال» ثم سجّل حضورهم هنا" })
          : h(
              "div",
              {
                className: "rounded-2xl border overflow-hidden",
                style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
              },
              h(
                "div",
                { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
                workers.map((worker) => {
                  const status = statusOf(worker.id);
                  return h(
                    "div",
                    {
                      key: worker.id,
                      className: "flex items-center justify-between px-4 py-3 gap-2 flex-wrap",
                      style: { borderColor: "var(--divider)" },
                    },
                    h(
                      "div",
                      { className: "text-sm font-medium flex items-center gap-1.5", style: { color: "var(--text-strong)" } },
                      h(Icon, { name: "user", size: 14 }),
                      " ",
                      worker.name,
                    ),
                    h(
                      "div",
                      { className: "flex gap-1.5" },
                      ATTENDANCE_STATUSES.map((item) =>
                        h(
                          "button",
                          {
                            key: item,
                            onClick: () => mark(worker, item),
                            className: "text-xs px-3 py-1.5 rounded-lg border transition",
                            style:
                              status === item
                                ? {
                                    background: ATTENDANCE_COLORS[item].bg,
                                    borderColor: ATTENDANCE_COLORS[item].fg,
                                    color: ATTENDANCE_COLORS[item].fg,
                                  }
                                : { background: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--text-muted)" },
                          },
                          item,
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
        workers.length > 0 &&
          h(
            "div",
            { className: "rounded-2xl border p-4", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
            h("h3", { className: "font-semibold text-sm mb-3", style: { color: "var(--text-body)" } }, "ملخص ", FD.dates.monthLabel(month)),
            h(
              "div",
              { className: "flex flex-col divide-y", style: { borderColor: "var(--divider)" } },
              h(
                "div",
                { className: "flex items-center justify-between py-2 text-xs font-medium", style: { color: "var(--text-muted)" } },
                h("span", null, "العامل"),
                h("span", null, "حاضر / نصف يوم / غائب"),
              ),
              monthRows.map((item) =>
                h(
                  "div",
                  {
                    key: item.name,
                    className: "flex items-center justify-between py-2 text-sm",
                    style: { color: "var(--text-body)", borderColor: "var(--divider)" },
                  },
                  h("span", null, item.name),
                  h(
                    "span",
                    { className: "flex items-center gap-2" },
                    h(Badge, { bg: "var(--good-bg)", fg: "var(--success)" }, item.present),
                    h(Badge, { bg: "var(--warn-bg)", fg: "var(--warning)" }, item.half),
                    h(Badge, { bg: "var(--divider)", fg: "var(--text-muted)" }, item.absent),
                  ),
                ),
              ),
            ),
          ),
      );
    }

    return { AttendancePanel };
  };
})();
