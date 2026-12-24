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

  const now = (at = new Date()) => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(at),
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

  /* صيغة العرض الوحيدة في الموقع والمطبوعات: 24/12/2026، ومع الوقت 24/12/2026 10:30 ص. لا تكتب صيغة أخرى في أي ملف. */
  const dayMonthYear = (value) => {
    const [year, month, day] = String(value || "")
      .slice(0, 10)
      .split("-");
    return day ? `${day}/${month}/${year}` : "";
  };

  /** الوقت بنظام 12 ساعة من نص فيه ساعة، أو نص فارغ. */
  const clockText = (value) => {
    const match = String(value || "").match(/T(\d{2}):(\d{2})/);
    return match ? `${Number(match[1]) % 12 || 12}:${match[2]} ${Number(match[1]) < 12 ? "ص" : "م"}` : "";
  };

  /** التاريخ مع الوقت إن كان مسجّلًا. */
  const formatDateTime = (value) => [dayMonthYear(value) || String(value || ""), clockText(value)].filter(Boolean).join(" ");

  /** لحظة مطلقة من قاعدة البيانات (ISO) ← نص محلي بتوقيت طرابلس YYYY-MM-DDTHH:MM. */
  const localStamp = (iso) => now(new Date(iso));

  /** اليوم باسمه: الخميس 24/12/2026. */
  const formatLongDate = (value) => {
    if (!dayMonthYear(value)) return "بدون تاريخ";
    const date = parseLocalDate(String(value).slice(0, 10));
    return Number.isNaN(date.getTime())
      ? dayMonthYear(value)
      : date.toLocaleDateString("ar-LY", { weekday: "long", timeZone: TIME_ZONE }) + " " + dayMonthYear(value);
  };

  /** خلية تاريخ حقيقية في Excel: تُعرض بالصيغة نفسها وتبقى قابلة للفرز والتصفية. */
  const excelDate = (value) => {
    const text = String(value || "");
    if (!/^\d{4}-\d{2}-\d{2}/.test(text)) return text;
    const [year, month, day] = text.slice(0, 10).split("-").map(Number),
      clock = text.match(/T(\d{2}):(\d{2})/);
    const serial = Date.UTC(year, month - 1, day) / 86400000 + 25569 + (clock ? (Number(clock[1]) * 60 + Number(clock[2])) / 1440 : 0);
    return { t: "n", v: serial, z: clock ? "dd/mm/yyyy hh:mm" : "dd/mm/yyyy" };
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
    clockText,
    localStamp,
    excelDate,
    compareEntriesByDate,
  };
});
