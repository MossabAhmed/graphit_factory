/* التاريخ والوقت بتوقيت طرابلس، وصيغ عرضهما. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.dates = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const TIME_ZONE = "Africa/Tripoli";

  const today = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date()),
      part = (type) => {
        return parts.find((item) => item.type === type)?.value || "00";
      };
    return `${part("year")}-${part("month")}-${part("day")}`;
  };

  const now = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date()),
      part = (type) => {
        return parts.find((item) => item.type === type)?.value || "00";
      };
    return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
  };

  const toLocalDateTime = (value) => (value ? (value.length === 10 ? `${value}T00:00` : value.slice(0, 16)) : now());

  const parseLocalDate = (value) => {
    if (!value) return new Date(NaN);
    const text = String(value);
    return /^\d{4}-\d{2}-\d{2}$/.test(text)
      ? new Date(`${text}T12:00:00+02:00`)
      : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)
        ? new Date(`${text}:00+02:00`)
        : new Date(text);
  };

  const formatDateTime = (value) => {
    if (!value) return "";
    const date = parseLocalDate(toLocalDateTime(value));
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString("ar-LY", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });
  };

  const formatLongDate = (value) => {
    if (!value) return "بدون تاريخ";
    const date = parseLocalDate(toLocalDateTime(value));
    return Number.isNaN(date.getTime()) ? value.slice(0, 10) : date.toLocaleDateString("ar-LY", { dateStyle: "full", timeZone: TIME_ZONE });
  };

  function monthLabel(month) {
    try {
      const [year, monthNumber] = String(month).split("-").map(Number);
      return new Date(Date.UTC(year, monthNumber - 1, 15)).toLocaleDateString("ar-LY", { month: "long", year: "numeric", timeZone: "UTC" });
    } catch {
      return month;
    }
  }

  function shiftMonth(month, delta) {
    const [year, monthNumber] = String(month).split("-").map(Number);
    const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1));
    return date.getUTCFullYear() + "-" + String(date.getUTCMonth() + 1).padStart(2, "0");
  }

  const dayMonthYear = (value) => {
    const [year, month, day] = String(value || "")
      .slice(0, 10)
      .split("-");
    return day ? `${day}/${month}/${year}` : "";
  };

  const compareEntriesByDate = (left, right) => {
    const leftDate = String(left.date || ""),
      rightDate = String(right.date || ""),
      leftDay = leftDate.slice(0, 10),
      rightDay = rightDate.slice(0, 10);
    return leftDay !== rightDay
      ? rightDay.localeCompare(leftDay)
      : leftDate.localeCompare(rightDate) || String(left.id).localeCompare(String(right.id));
  };

  return {
    TIME_ZONE,
    today,
    now,
    toLocalDateTime,
    parseLocalDate,
    formatDateTime,
    formatLongDate,
    monthLabel,
    shiftMonth,
    dayMonthYear,
    compareEntriesByDate,
  };
});
