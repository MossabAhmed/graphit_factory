(() => {
  const { useState: y, useEffect: be, useMemo: ke, useRef: ye } = React;
  const __useLayout = React.useLayoutEffect || be; /* قفل التمرير قبل رسم الإطار الأول حتى لا تظهر أي قفزة */
  const FD = window.FactoryDomain;
  const SAVE = window.FactorySaveState && window.FactorySaveState.store; /* حالة الحفظ المشتركة (src/ui/save-state.js) */
  const __r3 = (v) => Math.round(Number(v || 0) * 1e3) / 1e3; /* تقريب المجاميع المعروضة إلى 3 خانات */
  if (!FD || !FD.money || !FD.projects || !FD.suppliers || !FD.invoiceNumber || !FD.backup || !FD.workers || !FD.company || !FD.merge || !FD.period || !FD.attention || !FD.search || !FD.importer || !FD.changes || !window.FactorySaveState || !window.FactoryBack || !window.FactoryUI) {
    const __root = document.getElementById("root");
    if (__root) __root.textContent = "تعذر تحميل ملفات الحسابات (src/domain). تأكد من رفع مجلد src كاملًا مع الموقع.";
    throw new Error("FactoryDomain modules are missing");
  }
  var nt, lt;
  try {
    const e = localStorage.getItem("factory_theme"),
      a =
        e === "dark" ||
        (!e &&
          (nt = window.matchMedia) != null &&
          nt.call(window, "(prefers-color-scheme: dark)").matches)
          ? "dark"
          : "light";
    (lt = document.documentElement) == null || lt.setAttribute("data-theme", a);
  } catch (e) {}
  /* ===== هوية الشركة (الاسم والوصف والشعار) =====
   * المصدر: سجل company-profile في مجموعة meta. نسخة منه في هذا المتصفح تُستعمل قبل اكتمال التحميل وفي شاشة الدخول. */
  const __brandKey = "factory_company_profile";
  let __brand = FD.company.profileOf(null);
  try {
    __brand = FD.company.profileOf(JSON.parse(localStorage.getItem(__brandKey) || "null"));
  } catch (e) {}
  const __applyBrand = (b) => {
    __brand = b;
    try {
      document.title = b.name;
      let link = document.querySelector("link[rel=icon]");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = b.logo || FD.company.DEFAULT_LOGO;
    } catch (e) {}
  };
  __applyBrand(__brand);
  /* كل أوزان الخط تُحمَّل من البداية، فلا يتبدل الخط (وتقفز المقاسات) عند أول فتح لتبويب يستعمل وزنًا جديدًا */
  try {
    ["400 1em Cairo", "500 1em Cairo", "600 1em Cairo", "700 1em Cairo", "800 1em Cairo", "600 1em 'El Messiri'", "700 1em 'El Messiri'"].forEach((f) => document.fonts.load(f, "ا1").catch(() => {}));
  } catch (e) {}
  const __rememberBrand = (b) => {
    try {
      localStorage.setItem(__brandKey, JSON.stringify(b));
    } catch (e) {}
  };
  /* key يتغير مع الشعار حتى لا يبقى مخفيًا بعد فشل تحميل شعار سابق. */
  function BrandLogo({ logo, size = 36, className = "" }) {
    return React.createElement("img", {
      key: logo || "default",
      src: logo || FD.company.DEFAULT_LOGO,
      alt: "شعار الشركة",
      className: "rounded-xl shrink-0 " + className,
      style: { width: size, height: size, ...(logo ? { objectFit: "contain", background: "#fff" } : { objectFit: "cover" }) },
      onError: (ev) => { ev.currentTarget.style.display = "none"; },
    });
  }
  const it = "https://vztrttetazdswwtroude.supabase.co",
    ct = "sb_publishable_llWBFoeSd2chUVvsqCkInA_8zMmyIZC";
  var dt;
  const __cfgOk = it.startsWith("https://") && !ct.startsWith("YOUR_");
  const _e =
      it.startsWith("https://") &&
      !ct.startsWith("YOUR_") &&
      !!((dt = window.supabase) != null && dt.createClient),
    de = _e && window.supabase ? window.supabase.createClient(it, ct) : null,
    Ee = "Africa/Tripoli",
    ht = {
      dashboard: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "3",
          y: "3",
          width: "7",
          height: "7",
          rx: "1.2",
        }),
        React.createElement("rect", {
          x: "14",
          y: "3",
          width: "7",
          height: "7",
          rx: "1.2",
        }),
        React.createElement("rect", {
          x: "3",
          y: "14",
          width: "7",
          height: "7",
          rx: "1.2",
        }),
        React.createElement("rect", {
          x: "14",
          y: "14",
          width: "7",
          height: "7",
          rx: "1.2",
        }),
      ),
      factory: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M4 21V11l5 3v-3l5 3V8l5 3v10H4z" }),
        React.createElement("line", { x1: "2", y1: "21", x2: "22", y2: "21" }),
      ),
      receipt: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M6 2h12v19l-3-2-3 2-3-2-3 2V2z" }),
        React.createElement("line", { x1: "9", y1: "7", x2: "15", y2: "7" }),
        React.createElement("line", { x1: "9", y1: "11", x2: "15", y2: "11" }),
      ),
      wallet: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", {
          d: "M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v3",
        }),
        React.createElement("rect", {
          x: "3",
          y: "7",
          width: "18",
          height: "12",
          rx: "2",
        }),
        React.createElement("circle", {
          cx: "16.5",
          cy: "13.5",
          r: "1.4",
          fill: "currentColor",
          stroke: "none",
        }),
      ),
      package: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M21 8l-9-5-9 5 9 5 9-5z" }),
        React.createElement("path", { d: "M3 8v8l9 5 9-5V8" }),
        React.createElement("path", { d: "M12 13v8" }),
      ),
      plus: React.createElement(
        React.Fragment,
        null,
        React.createElement("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
        React.createElement("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
      ),
      minus: React.createElement("line", {
        x1: "5",
        y1: "12",
        x2: "19",
        y2: "12",
      }),
      x: React.createElement(
        React.Fragment,
        null,
        React.createElement("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
        React.createElement("line", { x1: "6", y1: "6", x2: "18", y2: "18" }),
      ),
      search: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "11", cy: "11", r: "7" }),
        React.createElement("line", {
          x1: "21",
          y1: "21",
          x2: "16.65",
          y2: "16.65",
        }),
      ),
      mappin: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", {
          d: "M12 22s7-7.58 7-12a7 7 0 1 0-14 0c0 4.42 7 12 7 12z",
        }),
        React.createElement("circle", { cx: "12", cy: "10", r: "2.3" }),
      ),
      phone: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "6",
          y: "2",
          width: "12",
          height: "20",
          rx: "2.5",
        }),
        React.createElement("line", { x1: "10", y1: "18", x2: "14", y2: "18" }),
      ),
      alert: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M12 3l10 17.5H2L12 3z" }),
        React.createElement("line", {
          x1: "12",
          y1: "9.5",
          x2: "12",
          y2: "14",
        }),
        React.createElement("circle", {
          cx: "12",
          cy: "17",
          r: "0.7",
          fill: "currentColor",
          stroke: "none",
        }),
      ),
      trash: React.createElement(
        React.Fragment,
        null,
        React.createElement("line", { x1: "4", y1: "7", x2: "20", y2: "7" }),
        React.createElement("path", { d: "M6 7l1 14h10l1-14" }),
        React.createElement("path", { d: "M9 7V4h6v3" }),
      ),
      check: React.createElement("polyline", { points: "4,12 9,17 20,6" }),
      trendUp: React.createElement(
        React.Fragment,
        null,
        React.createElement("polyline", { points: "3,17 9,11 13,15 21,7" }),
        React.createElement("polyline", { points: "14,7 21,7 21,14" }),
      ),
      trendDown: React.createElement(
        React.Fragment,
        null,
        React.createElement("polyline", { points: "3,7 9,13 13,9 21,17" }),
        React.createElement("polyline", { points: "14,17 21,17 21,10" }),
      ),
      calendar: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "3",
          y: "5",
          width: "18",
          height: "16",
          rx: "2",
        }),
        React.createElement("line", { x1: "3", y1: "10", x2: "21", y2: "10" }),
        React.createElement("line", { x1: "8", y1: "2", x2: "8", y2: "6" }),
        React.createElement("line", { x1: "16", y1: "2", x2: "16", y2: "6" }),
      ),
      calendarWeek: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }),
        React.createElement("path", { d: "M3 10h18M8 2v4M16 2v4" }),
        React.createElement("path", { d: "M7 15.5h10", strokeWidth: "3.4" }),
      ),
      calendarMonth: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }),
        React.createElement("path", { d: "M3 10h18M8 2v4M16 2v4" }),
        React.createElement("path", { d: "M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01M16.5 17.5h.01", strokeWidth: "2.6" }),
      ),
      calendarYear: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }),
        React.createElement("path", { d: "M3 10h18M8 2v4M16 2v4" }),
        React.createElement("path", { d: "M8 18v-2M12 18v-5M16 18v-3.5" }),
      ),
      user: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "12", cy: "8", r: "4" }),
        React.createElement("path", { d: "M4 21c0-4 4-6 8-6s8 2 8 6" }),
      ),
      users: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "9", cy: "8", r: "3" }),
        React.createElement("path", { d: "M2 20c0-3.3 2.8-5 7-5s7 1.7 7 5" }),
        React.createElement("path", { d: "M17 3.2a3 3 0 0 1 0 5.6" }),
        React.createElement("path", { d: "M22 20c0-2.5-1.7-4-4-4.6" }),
      ),
      briefcase: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "2",
          y: "7",
          width: "20",
          height: "13",
          rx: "2",
        }),
        React.createElement("path", {
          d: "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
        }),
        React.createElement("line", { x1: "2", y1: "13", x2: "22", y2: "13" }),
      ),
      logout: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" }),
        React.createElement("path", { d: "M8 8l-4 4 4 4M4 12h11" }),
      ),
      sidebar: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2.5" }),
        React.createElement("line", { x1: "15", y1: "4", x2: "15", y2: "20" }),
      ),
      arrowRight: React.createElement(
        React.Fragment,
        null,
        React.createElement("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
        React.createElement("polyline", { points: "13,6 19,12 13,18" }),
      ),
      truck: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "1",
          y: "7",
          width: "13",
          height: "10",
          rx: "1",
        }),
        React.createElement("path", { d: "M14 10h4l3 3v4h-7" }),
        React.createElement("circle", { cx: "5.5", cy: "19", r: "1.6" }),
        React.createElement("circle", { cx: "17.5", cy: "19", r: "1.6" }),
      ),
      rotate: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M3 12a9 9 0 1 0 3-6.7" }),
        React.createElement("polyline", { points: "3,4 3,9 8,9" }),
      ),
      ruler: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "2",
          y: "9",
          width: "20",
          height: "6",
          rx: "1",
        }),
        React.createElement("line", { x1: "6", y1: "9", x2: "6", y2: "12" }),
        React.createElement("line", { x1: "10", y1: "9", x2: "10", y2: "12" }),
        React.createElement("line", { x1: "14", y1: "9", x2: "14", y2: "12" }),
        React.createElement("line", { x1: "18", y1: "9", x2: "18", y2: "12" }),
      ),
      hammer: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M15 4l5 5-2 2-5-5 2-2z" }),
        React.createElement("path", { d: "M13 8l-9 9v3h3l9-9" }),
      ),
      circleDot: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "12", cy: "12", r: "9" }),
        React.createElement("circle", {
          cx: "12",
          cy: "12",
          r: "2.3",
          fill: "currentColor",
          stroke: "none",
        }),
      ),
      barChart: React.createElement(
        React.Fragment,
        null,
        React.createElement("rect", {
          x: "4",
          y: "12",
          width: "3.5",
          height: "8",
        }),
        React.createElement("rect", {
          x: "10.2",
          y: "6",
          width: "3.5",
          height: "14",
        }),
        React.createElement("rect", {
          x: "16.5",
          y: "15",
          width: "3.5",
          height: "5",
        }),
      ),
      download: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M12 3v12" }),
        React.createElement("polyline", { points: "7,11 12,16 17,11" }),
        React.createElement("line", { x1: "4", y1: "21", x2: "20", y2: "21" }),
      ),
      printer: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M6 9V3h12v6" }),
        React.createElement("path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" }),
        React.createElement("rect", { x: "6", y: "14", width: "12", height: "7" }),
        React.createElement("circle", { cx: "18", cy: "12", r: "1", fill: "currentColor", stroke: "none" }),
      ),
      upload: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M12 21V9" }),
        React.createElement("polyline", { points: "7,14 12,9 17,14" }),
        React.createElement("line", { x1: "4", y1: "21", x2: "20", y2: "21" }),
      ),
      settings: React.createElement(
        React.Fragment,
        null,
        React.createElement("path", { d: "M4 7h9M19 7h1M4 17h1M11 17h9" }),
        React.createElement("circle", { cx: "16", cy: "7", r: "3" }),
        React.createElement("circle", { cx: "8", cy: "17", r: "3" }),
      ),
      more: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "5", cy: "12", r: "1" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "1" }),
        React.createElement("circle", { cx: "19", cy: "12", r: "1" }),
      ),
      moon: React.createElement("path", {
        d: "M20.5 15.3A8.5 8.5 0 0 1 8.7 3.5 8.5 8.5 0 1 0 20.5 15.3z",
      }),
      sun: React.createElement(
        React.Fragment,
        null,
        React.createElement("circle", { cx: "12", cy: "12", r: "4" }),
        React.createElement("path", {
          d: "M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42",
        }),
      ),
    };
  function D({ name: e, size: a = 16, color: t, style: r, className: i }) {
    return React.createElement(
      "svg",
      {
        width: a,
        height: a,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: t || "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        style: r,
        className: i,
      },
      ht[e],
    );
  }
  /* بادئة الوقت تُبقي المعرّفات مرتبة زمنيًا (يعتمد عليها ترتيب التعادل في الحسابات)، والجزء العشوائي من crypto. */
  const ne = () => {
      let s = "";
      try {
        if (typeof crypto != "undefined" && crypto.getRandomValues) {
          const b = crypto.getRandomValues(new Uint32Array(2));
          s = (b[0].toString(36) + b[1].toString(36)).slice(0, 7);
        }
      } catch (e) {}
      if (s.length < 7) s = Math.random().toString(36).slice(2, 9);
      return Date.now().toString(36) + s;
    },
    Z = () => {
      const e = new Intl.DateTimeFormat("en-CA", {
          timeZone: Ee,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(new Date()),
        a = (t) => {
          var r;
          return (
            ((r = e.find((i) => i.type === t)) == null ? void 0 : r.value) ||
            "00"
          );
        };
      return `${a("year")}-${a("month")}-${a("day")}`;
    },
    Le = () => {
      const e = new Intl.DateTimeFormat("en-GB", {
          timeZone: Ee,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).formatToParts(new Date()),
        a = (t) => {
          var r;
          return (
            ((r = e.find((i) => i.type === t)) == null ? void 0 : r.value) ||
            "00"
          );
        };
      return `${a("year")}-${a("month")}-${a("day")}T${a("hour")}:${a("minute")}`;
    },
    Be = (e) => (e ? (e.length === 10 ? `${e}T00:00` : e.slice(0, 16)) : Le()),
    mt = (e) => {
      if (!e) return new Date(NaN);
      const a = String(e);
      return /^\d{4}-\d{2}-\d{2}$/.test(a)
        ? new Date(`${a}T12:00:00+02:00`)
        : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(a)
          ? new Date(`${a}:00+02:00`)
          : new Date(a);
    },
    ut = (e) => {
      if (!e) return "";
      const a = mt(Be(e));
      return Number.isNaN(a.getTime())
        ? e
        : a.toLocaleString("ar-LY", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: Ee,
          });
    },
    Nt = (e) => {
      if (!e) return "بدون تاريخ";
      const a = mt(Be(e));
      return Number.isNaN(a.getTime())
        ? e.slice(0, 10)
        : a.toLocaleDateString("ar-LY", { dateStyle: "full", timeZone: Ee });
    },
    wt = (e, a) => {
      const t = String(e.date || ""),
        r = String(a.date || ""),
        i = t.slice(0, 10),
        d = r.slice(0, 10);
      return i !== d
        ? d.localeCompare(i)
        : t.localeCompare(r) || String(e.id).localeCompare(String(a.id));
    },
    N = (e) => Number(e || 0).toLocaleString("en-US"),
    H = FD.money.isPositive,
    pe = FD.money.isNonNegative,
    pt = (e, a) => {
      const t = { ...e, ...a };
      return (
        (Object.prototype.hasOwnProperty.call(a, "quantity") ||
          Object.prototype.hasOwnProperty.call(a, "unitPrice")) &&
          (t.total =
            t.quantity !== "" &&
            t.unitPrice !== "" &&
            pe(t.quantity) &&
            pe(t.unitPrice)
              ? String(
                  Math.round(Number(t.quantity) * Number(t.unitPrice) * 1e3) /
                    1e3,
                )
              : ""),
        t
      );
    },
    vt = FD.money.itemsTotal,
    kt = FD.money.applyDiscount,
    re = FD.money.monthKey,
    oe = FD.money.normalizeName,
    qe = (e, a, t = null) =>
      (e || []).some((r) => r.id !== t && oe(r.name) === oe(a)),
    we = FD.projects.ledgerBalance,
    Ct = FD.projects.customerProjects,
    We = FD.projects.customerDirectPayments,
    Oe = FD.projects.customerOutstanding,
    Y = (e) =>
      String(e != null ? e : "").replace(
        /[&<>"']/g,
        (a) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
          })[a],
      );
  function Fe(e) {
    const a = Math.round(Number(e) || 0);
    if (a === 0) return "صفر";
    if (a < 0) return "سالب " + Fe(-a);
    const t = [
        "",
        "واحد",
        "اثنان",
        "ثلاثة",
        "أربعة",
        "خمسة",
        "ستة",
        "سبعة",
        "ثمانية",
        "تسعة",
      ],
      r = [
        "عشرة",
        "أحد عشر",
        "اثنا عشر",
        "ثلاثة عشر",
        "أربعة عشر",
        "خمسة عشر",
        "ستة عشر",
        "سبعة عشر",
        "ثمانية عشر",
        "تسعة عشر",
      ],
      i = [
        "",
        "",
        "عشرون",
        "ثلاثون",
        "أربعون",
        "خمسون",
        "ستون",
        "سبعون",
        "ثمانون",
        "تسعون",
      ],
      d = [
        "",
        "مائة",
        "مئتان",
        "ثلاثمائة",
        "أربعمائة",
        "خمسمائة",
        "ستمائة",
        "سبعمائة",
        "ثمانمائة",
        "تسعمائة",
      ],
      b = (c) => {
        const p = [],
          m = Math.floor(c / 100),
          u = c % 100;
        if ((m > 0 && p.push(d[m]), u > 0))
          if (u < 10) p.push(t[u]);
          else if (u < 20) p.push(r[u - 10]);
          else {
            const w = Math.floor(u / 10),
              x = u % 10;
            p.push(x > 0 ? t[x] + " و" + i[w] : i[w]);
          }
        return p.join(" و");
      },
      v = [
        {
          value: 1e9,
          singular: "مليار",
          dual: "ملياران",
          plural: "مليارات",
        },
        {
          value: 1e6,
          singular: "مليون",
          dual: "مليونان",
          plural: "ملايين",
        },
        {
          value: 1e3,
          singular: "ألف",
          dual: "ألفان",
          plural: "آلاف",
        },
      ];
    let o = a;
    const l = [];
    for (const c of v) {
      const p = Math.floor(o / c.value);
      ((o = o % c.value),
        p > 0 &&
          (p === 1
            ? l.push(c.singular)
            : p === 2
              ? l.push(c.dual)
              : p <= 10
                ? l.push(b(p) + " " + c.plural)
                : l.push(b(p) + " " + c.singular)));
    }
    return (o > 0 && l.push(b(o)), l.join(" و"));
  }
  function St(e) {
    const a = Math.round(Math.abs(Number(e) || 0) * 1e3),
      t = Math.floor(a / 1e3),
      r = a % 1e3,
      i = [];
    return (
      (t || !r) && i.push(Fe(t) + " دينار"),
      r && i.push(Fe(r) + " درهم"),
      (Number(e) < 0 ? "سالب " : "") + i.join(" و")
    );
  }
  const $e = FD.projects.projectPayments,
    Ye = FD.projects.projectCost,
    Ce = FD.projects.projectSummary,
    jt = FD.projects.dedupeIncome,
    gt = FD.projects.allProjectIncome,
    Ie = FD.projects.countedIncome,
    He = FD.suppliers.paidInvoicesForMonth,
    $t = (e, a) => {
      const t = e.transactions || [],
        r = t.some((i) => i.id === a.id);
      return {
        ...e,
        transactions: r
          ? t.map((i) => (i.id === a.id ? { ...i, ...a } : i))
          : [a, ...t],
      };
    },
    zt = FD.suppliers.debtInvoices,
    Se = FD.suppliers.supplierStatement,
    At = FD.suppliers.allocatePayment,
    bt = [
      "تكس",
      "سيليكات",
      "كلاهما",
    ],
    ft = [
      "جديد",
      "قيد التنفيذ",
      "مكتمل",
    ],
    Ze = {
      جديد: { bg: "var(--new-bg)", fg: "var(--new-fg)" },
      "قيد التنفيذ": {
        bg: "var(--progress-bg)",
        fg: "var(--progress-fg)",
      },
      مكتمل: { bg: "var(--complete-bg)", fg: "var(--complete-fg)" },
      __fallback: { bg: "var(--divider)", fg: "var(--text-muted)" },
    },
    je = (e) => Ze[e] || Ze.__fallback,
    xt = [
      "تكس",
      "سيليكات",
      "اسمنت",
      "كولة",
      "لصقة",
      "جوتن",
      "نايلون",
      "شروطي",
    ],
    Qe = [
      "نفط",
      "حوالات",
      "رواتب",
      "إيجار",
      "أجرة سيارة",
      "أخرى",
    ],
    De = [
      "مواد خام",
      "مواد بناء",
      "كهرباء",
      "أخرى",
    ],
    Pt = [
      "حاضر",
      "نصف يوم",
      "غائب",
    ],
    Ue = {
      حاضر: { bg: "#EEF3EC", fg: "var(--success)" },
      "نصف يوم": {
        bg: "var(--new-bg)",
        fg: "var(--warning)",
      },
      غائب: { bg: "#FBF2ED", fg: "var(--danger)" },
    },
    ie = [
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
    ],
    Je = "factory_app_",
    Te = Je + "__all__",
    __uiStateKey = "factory_ui_state_v1";
  /* مجموعة meta داخلية (عدّاد الفواتير): تُحمَّل وتُزامَن لكنها ليست ضمن النسخ الاحتياطي ولا الواجهة. */
  const __cols = ie.concat(["meta"]);
  function __readUiState() {
    try {
      const e = JSON.parse(localStorage.getItem(__uiStateKey) || "{}");
      const a = ["dashboard", "projects", "invoices", "finance", "accounts", "workers", "inventory", "reports", "personal", "changes"];
      if (e.section === "attendance") e.section = "workers"; /* تبويب الحضور القديم صار ضمن «العمال» */
      return {
        section: a.includes(e.section) ? e.section : "dashboard",
        subSection: ["customers", "suppliers", "workers"].includes(e.subSection) ? e.subSection : "customers",
      };
    } catch (e) {
      return { section: "dashboard", subSection: "customers" };
    }
  }
  function se({ children: e, bg: a, fg: t }) {
    return React.createElement(
      "span",
      {
        style: { background: a, color: t },
        className:
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
      },
      e,
    );
  }
  /* شارة حالة المشروع: لون مميز ونقطة لكل حالة. */
  const __statusKey = (s) =>
    s === "جديد"
      ? "new"
      : s === "قيد التنفيذ"
        ? "progress"
        : s === "مكتمل"
          ? "complete"
          : "unknown";
  function StatusPill({ status: e }) {
    return React.createElement(
      "span",
      { className: "status-pill status-" + __statusKey(e) },
      React.createElement("span", { className: "status-dot", "aria-hidden": "true" }),
      e || "حالة غير معروفة",
    );
  }
  /* علامة المشروع المكتمل: «خالص» إن لم يبقَ عليه شيء، وإلا «غير خالص». */
  function SettleMark({ summary: e, compact: a }) {
    if (!e || !e.completed) return null;
    const t = e.settled,
      r = t
        ? "المشروع مكتمل وخالص"
        : e.remaining > 0
          ? "مكتمل وباقي عليه " + N(e.remaining)
          : "مكتمل وبانتظار الكيل";
    return React.createElement(
      "span",
      {
        className: "settle-mark " + (t ? "is-settled" : "is-unsettled") + (a ? " compact" : ""),
        title: r,
        "aria-label": r,
      },
      React.createElement(
        "span",
        { className: "settle-icon", "aria-hidden": "true" },
        t ? "✓" : "✗",
      ),
      !a && (t ? "خالص" : "غير خالص"),
    );
  }
  const __projectsFilterKey = "factory_projects_filter";
  const __projectFilterList = [FD.projects.FILTER_ALL, ...ft, FD.projects.FILTER_SETTLED, FD.projects.FILTER_OPEN];
  function te({ icon: e, label: a, value: t, sub: r, accent: i, onClick: d }) {
    const b = d ? "button" : "div";
    return React.createElement(
      b,
      {
        className: "dashboard-card rounded-2xl border p-4 flex flex-col gap-3 min-w-0" + (d ? " interactive" : ""),
        type: d ? "button" : void 0,
        onClick: d,
        onKeyDown: d ? (v) => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); d(); } } : void 0,
        tabIndex: d ? 0 : void 0,
        "aria-label": d ? a : void 0,
        style: {
          background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${i} 13%, transparent), transparent 60%), var(--card-bg)`,
          borderColor: "var(--card-border)",
          "--card-accent": i,
        },
      },
      React.createElement(
        "div",
        { className: "flex items-center justify-between" },
        React.createElement(
          "span",
          { className: "text-sm", style: { color: "var(--text-muted)" } },
          a,
        ),
        React.createElement(
          "div",
          {
            className:
              "stat-icon w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
            style: { background: `color-mix(in srgb, ${i} 16%, transparent)` },
          },
          React.createElement(D, { name: e, size: 18, color: i }),
        ),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          "div",
          {
            className: "text-2xl font-bold truncate",
            style: {
              fontFamily: "'El Messiri', sans-serif",
              color: "var(--text-strong)",
            },
          },
          t,
        ),
        r &&
          React.createElement(
            "div",
            {
              className: "text-xs mt-1",
              style: { color: "var(--text-muted)" },
            },
            r,
          ),
      ),
    );
  }
  /* ===== ترقيم الصفحات (pagination) موحّد لكل القوائم ===== */
  function __usePaged(list, size, resetKey) {
    const [p, setP] = y(1),
      anchor = ye(null);
    be(() => setP(1), [resetKey]);
    const total = list.length,
      pages = Math.max(1, Math.ceil(total / size)),
      page = Math.min(p, pages),
      start = (page - 1) * size;
    return {
      items: list.slice(start, start + size),
      page,
      pages,
      total,
      from: total ? start + 1 : 0,
      to: Math.min(total, start + size),
      anchor,
      go: (n) => {
        setP(Math.max(1, Math.min(pages, n)));
        try {
          const el = anchor.current;
          const top = el ? el.getBoundingClientRect().top + window.scrollY - 16 : 0;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        } catch (z) {}
      },
    };
  }
  function __pageList(page, pages) {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    const out = [1];
    const a = Math.max(2, page - 1), b = Math.min(pages - 1, page + 1);
    if (a > 2) out.push("…");
    for (let i = a; i <= b; i++) out.push(i);
    if (b < pages - 1) out.push("…");
    out.push(pages);
    return out;
  }
  function Pager({ pg, unit }) {
    if (!pg || pg.pages <= 1) return null;
    const { page, pages, total, from, to, go } = pg;
    return React.createElement(
      "nav",
      { className: "pager", "aria-label": "التنقل بين الصفحات" },
      React.createElement(
        "span",
        { className: "pager-info" },
        "عرض ",
        React.createElement("b", null, from, "–", to),
        " من ",
        React.createElement("b", null, total),
        unit ? " " + unit : "",
      ),
      React.createElement(
        "div",
        { className: "pager-ctrl" },
        React.createElement(
          "button",
          { type: "button", className: "pager-btn pager-step", disabled: page <= 1, onClick: () => go(page - 1), "aria-label": "الصفحة السابقة" },
          React.createElement(D, { name: "arrowRight", size: 16 }),
          React.createElement("span", { className: "pager-step-label" }, "السابق"),
        ),
        React.createElement(
          "div",
          { className: "pager-nums" },
          __pageList(page, pages).map((n, i) =>
            n === "…"
              ? React.createElement("span", { key: "g" + i, className: "pager-gap" }, "…")
              : React.createElement(
                  "button",
                  { key: n, type: "button", className: "pager-btn pager-num" + (n === page ? " is-active" : ""), onClick: () => go(n), "aria-current": n === page ? "page" : void 0 },
                  n,
                ),
          ),
        ),
        React.createElement("span", { className: "pager-compact" }, "صفحة ", page, " من ", pages),
        React.createElement(
          "button",
          { type: "button", className: "pager-btn pager-step", disabled: page >= pages, onClick: () => go(page + 1), "aria-label": "الصفحة التالية" },
          React.createElement("span", { className: "pager-step-label" }, "التالي"),
          React.createElement(D, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } }),
        ),
      ),
    );
  }
  function __monthLabel(m) {
    try {
      const [yy, mm] = String(m).split("-").map(Number);
      return new Date(Date.UTC(yy, mm - 1, 15)).toLocaleDateString("ar-LY", { month: "long", year: "numeric", timeZone: "UTC" });
    } catch (z) {
      return m;
    }
  }
  function __shiftMonth(m, d) {
    const [yy, mm] = String(m).split("-").map(Number);
    const t = new Date(Date.UTC(yy, mm - 1 + d, 1));
    return t.getUTCFullYear() + "-" + String(t.getUTCMonth() + 1).padStart(2, "0");
  }
  /* منتقي شهر بأسهم سابق/تالي */
  function MonthNav({ value, onChange }) {
    return React.createElement(
      "div",
      { className: "month-nav" },
      React.createElement("button", { type: "button", onClick: () => onChange(__shiftMonth(value, -1)), "aria-label": "الشهر السابق" }, React.createElement(D, { name: "arrowRight", size: 16 })),
      React.createElement("span", null, __monthLabel(value)),
      React.createElement("button", { type: "button", onClick: () => onChange(__shiftMonth(value, 1)), "aria-label": "الشهر التالي" }, React.createElement(D, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } })),
    );
  }
  /* رأس صفحة موحّد: عنوان + وصف + أزرار */
  function PageHead({ title, sub, children }) {
    return React.createElement(
      "div",
      { className: "dash-hero" },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } }, title),
        sub && React.createElement("p", { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } }, sub),
      ),
      children && React.createElement("div", { className: "dash-quick" }, children),
    );
  }
  function ae({ icon: e, title: a, sub: t }) {
    return React.createElement(
      "div",
      {
        className:
          "flex flex-col items-center justify-center text-center py-14",
        style: { color: "var(--text-muted)" },
      },
      React.createElement(D, {
        name: e,
        size: 34,
        style: { marginBottom: 12, opacity: 0.5 },
      }),
      React.createElement(
        "div",
        { className: "font-medium", style: { color: "var(--text-body)" } },
        a,
      ),
      t && React.createElement("div", { className: "text-sm mt-1" }, t),
    );
  }
  /* opts.action = { label, run } يضيف زرًا للإشعار (مثل «تراجع»). العرض في src/ui/feedback.js */
  function G(e, a = "error", opts) {
    window.dispatchEvent(
      new CustomEvent("factory:toast", { detail: { message: e, type: a, ...opts } }),
    );
  }
  const __feedback = window.FactoryUI.feedback({ React, D, store: SAVE }),
    Ae = __feedback.Toasts;
  /* ===== سجل مختصر: أحدث 7 ثم «إظهار المزيد» ===== */
  const __MORE_STEP = 7;
  function __useMore(list, resetKey) {
    const [n, setN] = y(__MORE_STEP),
      anchor = ye(null);
    be(() => setN(__MORE_STEP), [resetKey]);
    return {
      items: list.slice(0, n),
      left: Math.max(0, list.length - n),
      expanded: n > __MORE_STEP && list.length > __MORE_STEP,
      anchor,
      more: () => setN((v) => v + __MORE_STEP),
      less: () => {
        setN(__MORE_STEP);
        const el = anchor.current;
        el && el.scrollIntoView && el.scrollIntoView({ block: "nearest" });
      },
    };
  }
  function MoreBar({ m }) {
    if (!m.left && !m.expanded) return null;
    return React.createElement(
      "div",
      { className: "more-bar" },
      m.left > 0 && React.createElement("button", { type: "button", className: "more-btn", onClick: m.more }, "إظهار المزيد (", m.left, ")"),
      m.expanded && React.createElement("button", { type: "button", className: "more-btn is-less", onClick: m.less }, "إظهار أقل"),
    );
  }
  /* طلب فتح سجل قادم من البحث أو التنبيهات: يُنفَّذ مرة واحدة ثم يُمسح. */
  function __useOpen(req, kinds, open, done) {
    be(() => {
      if (!req || !kinds.includes(req.kind)) return;
      (open(req.id), done && done());
    }, [req]);
  }
  /* قفل الحفظ: يمنع تكرار السجل عند ضغط Enter أو الزر مرتين قبل اكتمال الحفظ. */
  function __useLock(fn) {
    const on = ye(!1),
      [busy, setBusy] = y(!1);
    return [
      async (...args) => {
        if (on.current) return;
        on.current = !0;
        setBusy(!0);
        try {
          return await fn(...args);
        } finally {
          on.current = !1;
          setBusy(!1);
        }
      },
      busy,
    ];
  }
  /* بعد الحفظ بـ Enter يعود المؤشر للحقل الأول؛ وبعد النقر لا ننقله حتى لا تظهر لوحة مفاتيح الهاتف. */
  const __focusIn = (box, sel, always) => {
    const el = box.current && box.current.querySelector(sel);
    if (el && (always || (document.activeElement && document.activeElement.tagName === "INPUT"))) el.focus();
  };
  function R({ children: e }) {
    return React.createElement(
      "label",
      {
        className: "text-xs mb-1 block",
        style: { color: "var(--text-muted)" },
      },
      e,
    );
  }
  function E(e) {
    const { className: a, type: t, min: r, ...i } = e;
    return React.createElement("input", {
      ...i,
      type: t,
      min: t === "number" ? (r != null ? r : 0) : r,
      className:
        "w-full rounded-lg border px-3 py-2 text-sm outline-none transition " +
        (a || ""),
      style: {
        background: "var(--input-bg)",
        borderColor: "var(--card-border)",
        color: "var(--text-strong)",
      },
    });
  }
  function me(e) {
    const { className: a, children: t, ...r } = e;
    return React.createElement(
      "select",
      {
        ...r,
        className:
          "w-full rounded-lg border px-3 py-2 text-sm outline-none transition " +
          (a || ""),
        style: {
          background: "var(--input-bg)",
          borderColor: "var(--card-border)",
          color: "var(--text-strong)",
        },
      },
      t,
    );
  }
  function K({
    children: e,
    onClick: a,
    type: t = "button",
    full: r,
    disabled: i,
    enter: en,
    done: dn,
  }) {
    return React.createElement(
      "button",
      {
        type: t,
        "data-enter": en,
        onClick: a,
        disabled: i,
        className:
          "inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition active:scale-[0.98] disabled:opacity-40 " +
          (r ? "w-full" : "") + (dn ? " is-done" : ""),
        style: { background: "var(--accent)" },
      },
      e,
    );
  }
  function he({ children: e, onClick: a, danger: t, tone: r, enter: en }) {
    return React.createElement(
      "button",
      {
        "data-enter": en,
        type: "button",
        onClick: a,
        className:
          "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border transition active:scale-[0.98]" +
          (r ? " print-button print-button-" + r : ""),
        style: t
          ? {
              color: "var(--danger)",
              borderColor: "var(--warn-border)",
              background: "var(--warn-bg)",
            }
          : r
            ? void 0
          : {
              color: "var(--text-body)",
              borderColor: "var(--card-border)",
              background: "var(--card-bg)",
            },
      },
      e,
    );
  }
  /* a: قيمة enter على زر النموذج (data-enter)، أو جزء من نص الزر. كل نموذج يضغط زره هو فقط. */
  function submitOnEnter(e, a) {
    if (e.defaultPrevented) return; /* عالجه نموذج داخلي */
    if (e.key !== "Enter" || e.shiftKey || (e.nativeEvent && e.nativeEvent.isComposing)) return;
    const tag = e.target.tagName;
    if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A" || (e.target.closest && e.target.closest("[data-no-enter]"))) return;
    const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
    const save = buttons.find((r) => r.getAttribute && r.getAttribute("data-enter") === a) || buttons.find((r) => r.textContent.trim().startsWith("حفظ")) || buttons.find((r) => r.textContent.includes(a));
    if (!save) return;
    e.preventDefault();
    if (!save.disabled && !e.repeat) save.click();
  }
  const __modalStack = [];
  let __scrollLocks = 0,
    __prevBody = null;
  /* إخفاء شريط التمرير يوسّع الصفحة فتقفز؛ لذلك يُعوَّض عرضه بحشوة في الجهة نفسها ما دامت النافذة مفتوحة. */
  const __lockScroll = () => {
    if (__scrollLocks++ === 0) {
      const st = document.body.style,
        root = document.documentElement,
        bar = root && typeof window !== "undefined" ? Math.max(0, window.innerWidth - Math.round(root.getBoundingClientRect ? root.getBoundingClientRect().width : root.clientWidth)) : 0 /* clientWidth لا يحسب المكان المحجوز في الصفحات القصيرة */,
        side = root && root.clientLeft > 0 ? "paddingLeft" : "paddingRight";
      __prevBody = { overflow: st.overflow, side, pad: st[side] };
      st.overflow = "hidden";
      if (root && root.style) root.style.scrollbarGutter = "auto"; /* المكان المحجوز في styles.css يحل محله التعويض التالي، فتغطي خلفية النافذة الشاشة كلها */
      if (bar) st[side] = bar + "px";
    }
  };
  const __unlockScroll = () => {
    if (--__scrollLocks <= 0) {
      __scrollLocks = 0;
      if (!__prevBody) return;
      document.body.style.overflow = __prevBody.overflow;
      document.body.style[__prevBody.side] = __prevBody.pad;
      if (document.documentElement && document.documentElement.style) document.documentElement.style.scrollbarGutter = "";
      __prevBody = null;
    }
  };
  /* النوافذ تُرسم في body مباشرة: داخل .tab-view كانت ترث حركة ظهور التبويب فتتأخر وتنزلق. */
  const __portal = (node) => (typeof ReactDOM !== "undefined" && ReactDOM.createPortal ? ReactDOM.createPortal(node, document.body) : node);
  let __armBack = () => {}; /* يضبطها التطبيق: تُجهّز زر الرجوع عند فتح نافذة */
  function ce({ title: e, onClose: a, children: t, wide: r, status: __st }) {
    const __closeRef = ye(a);
    __closeRef.current = a;
    __useLayout(() => {
      const token = { close: () => __closeRef.current() };
      __modalStack.push(token);
      __lockScroll();
      __armBack();
      const onKey = (b) => {
        if (b.key === "Escape" && __modalStack[__modalStack.length - 1] === token) __closeRef.current();
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        const at = __modalStack.indexOf(token);
        if (at >= 0) __modalStack.splice(at, 1);
        __unlockScroll();
      };
    }, []);
    return __portal(React.createElement(
      "div",
      {
        className: "modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3",
        style: { background: "rgba(0,0,0,.45)", backdropFilter: "blur(4px)" },
        dir: "rtl",
        onMouseDown: (i) => i.target === i.currentTarget && a(),
      },
      React.createElement(
        "div",
        {
          className:
            "rounded-2xl w-full max-h-[90vh] flex flex-col shadow-2xl " +
            (r ? "max-w-3xl" : "max-w-md"),
          style: { background: "var(--bg)" },
          role: "dialog",
          "aria-modal": "true",
          "aria-label": e,
          onMouseDown: (i) => i.stopPropagation(),
        },
        React.createElement(
          "div",
          {
            className:
              "flex items-center justify-between px-5 py-4 border-b shrink-0",
            style: { borderColor: "var(--card-border)" },
          },
          React.createElement(
            "h3",
            {
              className: "font-bold text-base",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            e,
          ),
          __st && React.createElement(__feedback.SaveChip, null),
          React.createElement(
            "button",
            { type: "button", onClick: a, className: "modal-close", "aria-label": "إغلاق" },
            React.createElement(D, { name: "x", size: 20 }),
          ),
        ),
        React.createElement(
          "div",
          { className: "overflow-y-auto px-5 py-4", style: { overscrollBehavior: "contain" } },
          t,
        ),
      ),
    ));
  }
  function ge({ onConfirm: e, onCancel: a, label: t }) {
    return React.createElement(
      "div",
      { className: "flex items-center gap-1.5" },
      React.createElement(
        "span",
        { className: "text-xs", style: { color: "var(--text-muted)" } },
        t || "حذف؟",
      ),
      React.createElement(
        "button",
        {
          onClick: e,
          className: "text-xs px-2 py-1 rounded text-white",
          style: { background: "var(--danger)" },
        },
        "تأكيد",
      ),
      React.createElement(
        "button",
        {
          onClick: a,
          className: "text-xs px-2 py-1 rounded border",
          style: {
            borderColor: "var(--card-border)",
            color: "var(--text-body)",
          },
        },
        "إلغاء",
      ),
    );
  }
  function et({ rows: e }) {
    const a = Math.max(1, ...e.map((t) => t.total));
    return React.createElement(
      "div",
      { className: "flex flex-col gap-2.5" },
      e.map((t) =>
        React.createElement(
          "div",
          { key: t.label },
          React.createElement(
            "div",
            {
              className: "flex items-center justify-between text-xs mb-1",
              style: { color: "var(--text-body)" },
            },
            React.createElement("span", null, t.label),
            React.createElement(
              "span",
              { className: "font-medium" },
              N(t.total),
            ),
          ),
          React.createElement(
            "div",
            {
              className: "h-2 rounded-full overflow-hidden",
              style: { background: "var(--divider)" },
            },
            React.createElement("div", {
              className: "h-full rounded-full",
              style: {
                width: (t.total / a) * 100 + "%",
                background: "var(--accent)",
              },
            }),
          ),
        ),
      ),
    );
  }
  function __loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (!window.__factoryXlsxPromise) {
      window.__factoryXlsxPromise = new Promise((res, rej) => {
        const c = document.createElement("script");
        c.src = "vendor/xlsx-0.18.5.full.min.js";
        c.onload = () => res(window.XLSX);
        c.onerror = () => {
          window.__factoryXlsxPromise = null;
          rej(new Error("XLSX unavailable"));
        };
        document.head.appendChild(c);
      });
    }
    return window.__factoryXlsxPromise;
  }
  /*
   * يحفظ السجلات ويحذف المحذوفة.
   * المسار الأول: دالة apply_app_records في قاعدة البيانات (عملية واحدة: إما تنجح كلها أو لا يُحفظ شيء).
   * إن لم تكن الدالة مُنشأة بعد في Supabase نرجع للطريقة القديمة (حفظ ثم حذف في طلبين).
   */
  let __rpcMissing = !1;
  const __isMissingFn = (er) =>
    !!er && (er.code === "PGRST202" || er.code === "42883" || /could not find the function|does not exist/i.test(String(er.message || "")));
  async function __applyRecordsLegacy(client, org, rows, dels) {
    if (rows.length) {
      const r = await client.from("app_records").upsert(rows, { onConflict: "organization_id,collection,id" });
      if (r.error) return { error: r.error };
    }
    if (dels.length) {
      const q = (v) => `"${String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
      /* دفعات صغيرة حتى لا يطول عنوان الطلب عند حذف سجلات كثيرة */
      for (let i = 0; i < dels.length; i += 40) {
        const or = dels.slice(i, i + 40).map(({ collection: c, id: d }) => `and(collection.eq.${q(c)},id.eq.${q(d)})`).join(",");
        const r = await client.from("app_records").delete().eq("organization_id", org).or(or);
        if (r.error) return { error: r.error };
      }
    }
    return { error: null };
  }
  async function __applyRecords(client, org, rows, dels) {
    if (!rows.length && !dels.length) return { error: null };
    if (!__rpcMissing && client && typeof client.rpc === "function") {
      const r = await client.rpc("apply_app_records", {
        p_org: org,
        p_upserts: rows.map(({ collection: c, id: i, payload: p }) => ({ collection: c, id: String(i), payload: p })),
        p_deletes: dels.map(({ collection: c, id: i }) => ({ collection: c, id: String(i) })),
      });
      if (!r.error) return { error: null };
      if (!__isMissingFn(r.error)) return { error: r.error };
      __rpcMissing = !0;
    }
    return __applyRecordsLegacy(client, org, rows, dels);
  }
  function __canon(v) {
    if (Array.isArray(v)) return "[" + v.map(__canon).join(",") + "]";
    if (v && typeof v === "object")
      return "{" + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ":" + __canon(v[k])).join(",") + "}";
    const s = JSON.stringify(v);
    return s === undefined ? "null" : s;
  }
  function __sig(v) {
    const s = __canon(v);
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return s.length + ":" + (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
  }
  /* رسائل الشبكة تأتي بالإنجليزية من المتصفح */
  const __errText = (er) => {
    const t = String((er && er.message) || er || "");
    return /failed to fetch|networkerror|load failed|network request failed|timeout/i.test(t) ? "لا يوجد اتصال بالإنترنت" : /row-level security|permission denied/i.test(t) ? "ليست لديك صلاحية" : t;
  };
  /* أحدث نسخة محفوظة في السحابة للسجلات المطلوبة: خريطة "collection\0id" ← السجل. */
  async function __fetchLatest(client, org, keys) {
    const by = new Map();
    keys.forEach(({ collection: c, id: i }) => by.set(c, (by.get(c) || []).concat([String(i)])));
    const out = new Map();
    for (const [col, ids] of by)
      for (let i = 0; i < ids.length; i += 50) {
        const r = await client.from("app_records").select("id,payload").eq("organization_id", org).eq("collection", col).in("id", ids.slice(i, i + 50));
        if (r.error) throw r.error;
        (r.data || []).forEach((x) => out.set(col + "\0" + x.id, { id: x.id, ...(x.payload || {}) }));
      }
    return out;
  }
  /* تحميل كل مجموعة على حدة وبالتوازي (بدل التحميل المتتابع لكل السجلات). */
  async function Lt(e, a) {
    const one = async (col) => {
      const r = [];
      for (let i = 0; ; i += 500) {
        const { data: d, error: b } = await e
          .from("app_records")
          .select("collection,id,payload")
          .eq("organization_id", a)
          .eq("collection", col)
          .order("id", { ascending: !0 })
          .range(i, i + 500 - 1);
        if (b) throw b;
        if ((r.push(...(d || [])), !d || d.length < 500)) return r;
      }
    };
    return (await Promise.all(__cols.map(one))).flat();
  }
  function It(e) {
    const [a, t] = y(null),
      [r, i] = y(0),
      [d, b] = y(!1),
      [v, o] = y(!1),
      [l, c] = y(!1),
      [p, m] = y(""),
      u = Object.fromEntries(__cols.map((n) => [n, []])),
      [w, x] = y(u),
      h = ye(u),
      __own = ye(new Map()),
      [__viewer, __setViewer] = y(!1),
      __viewerRef = ye(!1),
      __remember = (c, A) => {
        try {
          const m = __own.current, key = c + "\0" + A.id, now = Date.now();
          const arr = (m.get(key) || []).filter((x) => now - x.t < 120000);
          arr.push({ s: __sig(A), t: now });
          m.set(key, arr.slice(-6));
        } catch (_) {}
      },
      $ = ye(Promise.resolve()),
      B = (n) => {
        const k = $.current.then(n, n);
        return (($.current = k.catch(() => {})), k);
      },
      S = (n) => {
        const k = typeof n == "function" ? n(h.current) : n;
        return ((h.current = k), x(k), k);
      };
    be(() => {
      let n = !1,
        k = !1,
        j = !1;
      const I = () => {
          o(!0);
          const g = [];
          let A = null,
            W = !1;
          try {
            const P = localStorage.getItem(Te);
            if (P) {
              const L = JSON.parse(P);
              if (
                !L ||
                typeof L != "object" ||
                ie.some((Q) => !Array.isArray(L[Q]))
              )
                throw new Error("Invalid combined local data");
              ((A = Object.fromEntries(__cols.map((Q) => [Q, Array.isArray(L[Q]) ? L[Q] : []]))), (W = !0));
            }
          } catch (P) {
            g.push(
              "الحزمة الموحدة",
            );
          }
          if (!A) {
            ((A = {}),
              ie.forEach((P) => {
                try {
                  const L = JSON.parse(localStorage.getItem(Je + P) || "[]");
                  if (!Array.isArray(L))
                    throw new Error("Expected a collection array");
                  A[P] = L;
                } catch (L) {
                  (g.push(P), (A[P] = []));
                }
              }));
            try {
              (localStorage.setItem(Te, JSON.stringify(A)), (W = !0));
            } catch (P) {
              console.error("Local data migration failed:", P);
            }
          }
          (W &&
            ie.forEach((P) => {
              try {
                localStorage.removeItem(Je + P);
              } catch (L) {}
            }),
            S(A),
            m(
              g.length
                ? "تعذرت قراءة بعض بيانات التخزين المحلي: " +
                    g.join(", ")
                : "",
            ),
            c(g.length === 0),
            b(!0));
        },
        M = async () => {
          if (k) {
            j = !0;
            return;
          }
          ((k = !0), c(!1));
          do {
            j = !1;
            try {
              const g = await Lt(de, e);
              if (n) break;
              const A = Object.fromEntries(__cols.map((W) => [W, []]));
              ((g || []).forEach((W) => {
                var P;
                A[W.collection] &&
                  !((P = W.payload) != null && P.__deleted) &&
                  A[W.collection].push({ id: W.id, ...(W.payload || {}) });
              }),
                S(A),
                m(""),
                c(!0),
                b(!0));
            } catch (g) {
              n || (m(g.message || String(g)), b(!0));
              break;
            }
          } while (j && !n);
          k = !1;
        };
      if (!de || !e)
        return (
          I(),
          () => {
            n = !0;
          }
        );
      const __onEvent = (ev) => {
        if (n) return;
        if (k) {
          j = !0;
          return;
        }
        const et = ev && ev.eventType,
          o = (ev && ev.old) || {},
          nw = (ev && ev.new) || {};
        const drop = (col, id) =>
          S((cur) => ({ ...cur, [col]: (cur[col] || []).filter((x) => x.id !== id) }));
        if (et === "DELETE") {
          if (!o.collection || o.id == null || !__cols.includes(o.collection)) return M();
          if (o.organization_id && o.organization_id !== e) return;
          return drop(o.collection, o.id);
        }
        if ((et !== "INSERT" && et !== "UPDATE") || ev.errors || !nw.payload || typeof nw.payload != "object" || !__cols.includes(nw.collection) || nw.organization_id !== e)
          return M();
        if (nw.payload.__deleted) return drop(nw.collection, nw.id);
        const rec = { id: nw.id, ...nw.payload },
          mine = __own.current.get(nw.collection + "\0" + nw.id),
          sg = __sig(rec);
        if (mine && mine.some((x) => x.s === sg)) return;
        S((cur) => {
          const list = cur[nw.collection] || [];
          return {
            ...cur,
            [nw.collection]: list.some((x) => x.id === rec.id)
              ? list.map((x) => (x.id === rec.id ? rec : x))
              : [rec, ...list],
          };
        });
      };
      let __once = !1,
        __hiddenAt = 0;
      const s = de
          .channel("factory-records-" + e)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "app_records", filter: "organization_id=eq." + e },
            __onEvent,
          )
          .subscribe((st) => {
            if (st === "SUBSCRIBED") {
              if (__once) M();
              __once = !0;
            }
          }),
        __vis = () => {
          if (document.hidden) __hiddenAt = Date.now();
          else if (__hiddenAt && Date.now() - __hiddenAt > 300000) {
            __hiddenAt = 0;
            M();
          }
        };
      document.addEventListener("visibilitychange", __vis);
      return (
        M(),
        () => {
          ((n = !0), document.removeEventListener("visibilitychange", __vis), de.removeChannel(s));
        }
      );
    }, [e, r]);
    /* دور المستخدم: «viewer» للمشاهدة فقط. المنع الحقيقي في قاعدة البيانات، وهنا للتوضيح فقط. */
    be(() => {
      if (!de || !e) return undefined;
      let alive = !0;
      (async () => {
        try {
          const { data: n } = await de.from("organization_members").select("role").eq("organization_id", e);
          const k = !!(n && n[0] && n[0].role === "viewer");
          if (alive && k) ((__viewerRef.current = !0), __setViewer(!0));
        } catch (n) {}
      })();
      return () => {
        alive = !1;
      };
    }, [e]);
    const T = (n, k) =>
        k.reduce((j, { collection: I, record: M }) => {
          const s = j[I] || [];
          if (M.__deleted) return { ...j, [I]: s.filter((A) => A.id !== M.id) };
          const g = s.findIndex((A) => A.id === M.id);
          return {
            ...j,
            [I]: g === -1 ? [M, ...s] : s.map((A) => (A.id === M.id ? M : A)),
          };
        }, n),
      /* يكتب العمليات بالترتيب. كل تعديل يُدمج على أحدث نسخة محفوظة (src/domain/merge.js) فلا يمسح جهازٌ عمل جهاز آخر.
         يرجع { ok, error, gone, snap } وsnap = ما قبل كل سجل وما بعده (للتراجع). */
      __write = (n, k = {}) => {
        const j = new Map();
        n.filter(
          (M) => M && __cols.includes(M.collection) && M.record && M.record.id,
        ).forEach((M) => j.set(`${M.collection}\0${M.record.id}`, M));
        const __queued = Array.from(j.values());
        if (!__queued.length) return Promise.resolve({ ok: !0, snap: [] });
        return B(async () => {
          try {
            const key = (M) => M.collection + "\0" + M.record.id,
              find = (M) => (h.current[M.collection] || []).find((A) => A.id === M.record.id),
              edits = __queued.filter((M) => !M.record.__deleted && find(M)),
              latest = de && e && !k.skipCheck && edits.length ? await __fetchLatest(de, e, edits.map((M) => ({ collection: M.collection, id: M.record.id }))) : null,
              snap = [];
            for (const M of __queued) {
              const cur = find(M);
              if (M.record.__deleted) {
                snap.push({ collection: M.collection, id: M.record.id, before: cur || null, after: null });
                continue;
              }
              if (!cur) {
                if (typeof M.record.__update === "function" || M.record.__base) return { ok: !1, gone: !0 };
                snap.push({ collection: M.collection, id: M.record.id, before: null, after: M.record });
                continue;
              }
              const now = latest ? latest.get(key(M)) : cur;
              if (!now || now.__deleted) {
                S((A) => ({ ...A, [M.collection]: (A[M.collection] || []).filter((W) => W.id !== M.record.id) }));
                return { ok: !1, gone: !0 };
              }
              let next;
              if (typeof M.record.__update === "function") next = { ...M.record.__update(now), id: cur.id };
              else {
                const { __base, ...mine } = M.record;
                next = FD.merge.merge(__base || cur, mine, now);
              }
              /* عدّاد الفواتير لا ينزل حتى لو سبقنا جهاز آخر */
              if (M.collection === "meta" && Number(now.lastSerial) > Number(next.lastSerial)) next = now;
              snap.push({ collection: M.collection, id: cur.id, before: now, after: next });
            }
            const I = snap.map(({ collection: g, id: A, after: W }) => ({ collection: g, record: W || { id: A, __deleted: !0 } }));
            if (de && e) {
              const M = I.filter(({ record: A }) => !A.__deleted).map(({ collection: g, record: A }) => ({ organization_id: e, collection: g, id: A.id, payload: A }));
              M.forEach(({ collection: g, payload: A }) => __remember(g, A));
              const __dels = I.filter(({ record: A }) => A.__deleted).map(({ collection: g, record: A }) => ({ collection: g, id: A.id })),
                { error: s } = await __applyRecords(de, e, M, __dels);
              if (s) return { ok: !1, error: __errText(s) };
            } else localStorage.setItem(Te, JSON.stringify(T(h.current, I)));
            S((M) => T(M, I));
            return { ok: !0, snap };
          } catch (g) {
            return { ok: !1, error: __errText(g) };
          }
        });
      },
      __undo = async (snap) => {
        const ops = snap
          .map(({ collection: g, id: A, before: W, after: P }) => (!W ? { collection: g, record: { id: A, __deleted: !0 } } : { collection: g, record: P ? { ...W, __base: P } : W }))
          .filter(({ collection: g, record: A }) => A.__deleted || A.__base || !(h.current[g] || []).some((W) => W.id === A.id));
        if (await f(ops, { undo: !1 })) G("تم التراجع.", "success");
      },
      /* خيارات: undo = نص إشعار التراجع، أو false لمنعه. retry:false = المستدعي يُبقي النموذج مفتوحًا عند الفشل.
         silent = المستدعي يعرض رسالة الفشل بنفسه. throwOnError + skipCheck = الاستيراد. */
      f = async (n, k = {}) => {
        if (__viewerRef.current) {
          G("حسابك للمشاهدة فقط، ولا يمكنه التعديل.");
          return !1;
        }
        SAVE.begin();
        const r = await __write(n, k);
        SAVE.end(r.ok);
        if (r.ok) {
          const dels = r.snap.filter((x) => !x.after),
            label = k.undo != null ? k.undo : dels.length ? "تم حذف " + (FD.changes.SECTIONS[dels[0].collection] || { one: "السجل" }).one : !1;
          label && G(label, "success", { action: { label: "تراجع", run: () => __undo(r.snap) } });
          return !0;
        }
        if (k.throwOnError) throw new Error(r.error || "السجل لم يعد موجودًا");
        if (r.gone) G("لم يُحفظ التعديل: هذا السجل حُذف من جهاز آخر.");
        else if (k.retry !== !1) SAVE.fail({ ops: n, opts: k, error: r.error });
        else k.silent || G("تعذر الحفظ. تحقق من الاتصال ثم أعد المحاولة.");
        return !1;
      },
      __retryFailed = async () => {
        for (const x of SAVE.takeFailed()) await f(x.ops, x.opts);
      },
      O = (n, k, j = {}) => f([{ collection: n, record: k }], j),
      C = ({ upserts: n = [], deletes: k = [] }, j = {}) =>
        f(
          [
            ...n,
            ...k.map(({ collection: I, id: M }) => ({
              collection: I,
              record: { id: M, __deleted: !0 },
            })),
          ],
          j,
        ),
      q = (n, k = {}) => f(n.map(({ collection: I, id: M }) => ({ collection: I, record: { id: M, __deleted: !0 } })), k),
      F = (n, k, j) => q([{ collection: n, id: k }], j),
      U = () => i((n) => n + 1);
    return {
      ready: d,
      viewer: __viewer,
      retryFailed: __retryFailed,
      /* سجل التغييرات: قراءة فقط من جدول record_changes، الأحدث أولًا */
      fetchChanges: async ({ action: n, collection: k, recordId: j, q: I, from: M, to: s, offset: g = 0, limit: A }) => {
        if (!de || !e) return { rows: [], total: 0, error: "السجل يعمل مع السحابة فقط" };
        try {
          let W = de.from("record_changes").select("*", { count: "exact" }).eq("organization_id", e);
          if (n) W = W.eq("action", n);
          if (k) W = W.eq("collection", k);
          if (j) W = W.eq("record_id", j);
          if (I) W = W.ilike("label", "%" + I.replace(/[%_\\]/g, "\\$&") + "%");
          if (M) W = W.gte("changed_at", M + "T00:00:00+02:00");
          if (s) W = W.lte("changed_at", s + "T23:59:59.999+02:00");
          const { data: P, error: L, count: ct } = await W.order("id", { ascending: !1 }).range(g, g + A - 1);
          /* صفحة بعد آخر السجل (تغيّرت التصفية أو العدد): فارغة لا خطأ */
          if (L && L.code === "PGRST103") return { rows: [], total: g ? null : 0 };
          if (L) return { rows: [], total: 0, error: L.message || String(L), missing: L.code === "PGRST205" || L.code === "42P01" || /could not find the table|does not exist/i.test(String(L.message || "")) };
          return { rows: P || [], total: ct == null ? (P || []).length + g : ct };
        } catch (W) {
          return { rows: [], total: 0, error: W.message || String(W) };
        }
      },
      dataLoaded: l,
      usingLocal: v,
      data: w,
      upsert: O,
      upsertMany: f,
      transact: C,
      remove: F,
      removeMany: q,
      downloadsNs: a,
      error: p,
      reload: U,
      importBackup: async (n, opts = {}) => {
        const vr = FD.backup.validateBackup(n, ie);
        if (vr.errors.length) throw new Error(vr.errors[0]);
        const plan = FD.backup.planImport(n, w, ie);
      /* تُستعاد هوية الشركة من النسخة فقط إن لم تكن محددة حاليًا، فلا تستبدل نسخةٌ قديمة شعارًا أحدث. */
      if (n.company && typeof n.company === "object" && !FD.company.findRecord(w.meta)) {
        plan.changes.push({ collection: "meta", record: FD.company.companyRecord(n.company) });
        plan.added++;
      }
        if (!plan.changes.length) return { added: 0, updated: 0, unchanged: plan.unchanged, chunks: 0 };
        if (opts.confirm && !(await opts.confirm({ ...plan, warnings: vr.warnings })))
          return { cancelled: !0, added: 0, updated: 0, unchanged: plan.unchanged, chunks: 0 };
        Ve(
          w,
          "نسخة-احتياطية-كاملة-المصنع-" +
            Z() +
            "-قبل-الاستيراد.json",
        );
        /* دفعات من 200 سجل مع إعادة المحاولة؛ الكتابة بالمعرّف فإعادة الاستيراد آمنة ولا تنشئ نسخًا مكررة. */
        const parts = FD.backup.chunk(plan.changes, 200);
        for (let i = 0; i < parts.length; i++) {
          let ok = !1,
            last = null;
          for (let a = 0; a < 3 && !ok; a++) {
            try {
              await f(parts[i], { throwOnError: !0, skipCheck: !0, undo: !1 });
              ok = !0;
            } catch (err) {
              last = err;
              await new Promise((res) => setTimeout(res, 600 * (a + 1)));
            }
          }
          if (!ok)
            throw new Error(
              "نجحت " + i + " من " + parts.length + " دفعات قبل التوقف (" + ((last && last.message) || last) + "). أعد استيراد الملف نفسه لإكمال الباقي؛ التكرار آمن.",
            );
          opts.onProgress && opts.onProgress(i + 1, parts.length);
        }
        return (U(), { added: plan.added, updated: plan.updated, unchanged: plan.unchanged, chunks: parts.length });
      },
    };
  }
  async function tt(e, a) {
    let t;
    try {
      t = await __loadXlsx();
      if (!t) throw new Error("XLSX unavailable");
    } catch (o) {
      G(
        "تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.",
      );
      return;
    }
    const r = t.utils.book_new(),
      i = {
        المشاريع: a.projects.map((o) => ({
          الزبون: o.customerName,
          الهاتف: o.phone,
          الموقع: o.location,
          النوع: o.productType,
          الحالة: o.status,
          "تاريخ الإنشاء":
            o.dateCreated,
          "تاريخ الإكمال":
            o.completedAt || "",
          "رقم الفاتورة": FD.invoiceNumber.formatInvoiceNumber(o.invoiceSerial),
          الإجمالي: Ye(o),
          ملاحظات: o.notes,
        })),
        "بضاعة المشاريع":
          a.projects.flatMap((o) =>
            (o.items || []).map((l) => ({
              الزبون: o.customerName,
              الاتجاه: l.direction,
              المادة: l.name,
              الكمية: l.quantity,
              الوحدة: l.unit,
              التاريخ: l.date,
            })),
          ),
        "مكاييل المشاريع":
          a.projects.flatMap((o) =>
            (o.measurements || []).flatMap((l) =>
              (l.entries || []).map((c) => ({
                الزبون: o.customerName,
                العامل: l.workerName,
                التاريخ: l.date,
                البند: c.label,
                الكمية: c.quantity,
                السعر: c.unitPrice,
                المجموع: c.total,
              })),
            ),
          ),
        الفواتير: a.invoices.map((o) => {
          var l;
          return {
            "رقم الفاتورة":
              o.invoiceNumber || "",
            النوع: o.type,
            المورد: o.supplierName || "",
            "الإجمالي قبل الخصم":
              (l = o.grossAmount) != null
                ? l
                : Number(o.amount || 0) + Number(o.discountAmount || 0),
            الخصم: o.discountAmount || 0,
            "الصافي المستحق":
              o.amount,
            التاريخ: o.date,
            الوصف: o.description,
          };
        }),
        المصاريف: a.expenses.map((o) => ({
          النوع: o.type,
          المبلغ: o.amount,
          التاريخ: o.date,
          الوصف: o.description,
        })),
        الواردات: Ie(a.projects, a.income).map((o) => {
          var l;
          return {
            الزبون: o.customerName,
            المشروع:
              ((l = a.projects.find((c) => c.id === o.projectId)) == null
                ? void 0
                : l.customerName) || "",
            "معرف المشروع":
              o.projectId || "",
            المبلغ: o.amount,
            التاريخ: o.date,
            الوصف: o.description,
          };
        }),
        "دفعات المشاريع":
          Array.from(
            new Map(
              a.projects.flatMap((o) =>
                $e(o, a.income).map((l) => [
                  l.paymentId || l.id,
                  {
                    الزبون: o.customerName,
                    "معرف المشروع":
                      o.id,
                    "تاريخ الدفعة":
                      l.date,
                    المبلغ: l.amount,
                    "وصف الدفعة":
                      l.description || "",
                  },
                ]),
              ),
            ).values(),
          ),
        المخزون: a.inventory.map((o) => ({
          المادة: o.name,
          الكمية: o.quantity,
          الوحدة: o.unit,
          "حد التنبيه":
            o.minThreshold,
        })),
        العملاء: a.customers.map((o) => ({
          الاسم: o.name,
          الهاتف: o.phone,
          الرصيد: we(o),
          ملاحظات: o.notes,
        })),
        العمال: a.workers.map((o) => ({
          الاسم: o.name,
          الهاتف: o.phone,
          الرصيد: FD.workers.workerBalance(o),
          ملاحظات: o.notes,
        })),
        الموردون: a.suppliers.map((o) => ({
          الاسم: o.name,
          الهاتف: o.phone,
          الرصيد: we(o),
          ملاحظات: o.notes,
        })),
        الحضور: a.attendance.map((o) => ({
          العامل: o.workerName,
          التاريخ: o.date,
          الحالة: o.status,
        })),
        "سجلي الشخصي":
          a.personalLog.map((o) => ({
            النوع: o.type,
            المبلغ: o.amount,
            التاريخ: o.date,
            الوصف: o.description,
          })),
      };
    Object.entries(i).forEach(([o, l]) => {
      const c = t.utils.json_to_sheet(
        l.length
          ? l
          : [
              {
                "لا توجد بيانات":
                  "",
              },
            ],
      );
      t.utils.book_append_sheet(r, c, o.slice(0, 31));
    });
    const d = t.write(r, { type: "array", bookType: "xlsx" }),
      b = new Blob([d], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      v =
        "تقرير-المصنع-ملخص-" +
        Z() +
        ".xlsx";
    if (e)
      try {
        await e.save({ filename: v, data: b });
      } catch (o) {
        console.error("export failed", o);
      }
    else Ke(b, v);
  }
  function Ke(e, a) {
    const t = URL.createObjectURL(e),
      r = document.createElement("a");
    ((r.href = t),
      (r.download = a),
      r.click(),
      setTimeout(() => URL.revokeObjectURL(t), 1e3));
  }
  const Mt = (e) => ({
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    company: FD.company.findRecord(e && e.meta) || undefined /* هوية الشركة: خارج collections فتبقى النسخ القديمة والجديدة متوافقة */,
    collections: Object.fromEntries(
      ie.map((a) => {
        if (!e || !Array.isArray(e[a]))
          throw new Error(
            `بيانات مجموعة ${a} غير مكتملة؛ لم يتم إنشاء النسخة.`,
          );
        return [a, e[a]];
      }),
    ),
  });
  function Ve(
    e,
    a = "نسخة-احتياطية-كاملة-المصنع-" +
      Z() +
      ".json",
  ) {
    const t = JSON.stringify(Mt(e), null, 2);
    Ke(new Blob([t], { type: "application/json;charset=utf-8" }), a);
    try {
      localStorage.setItem(__bkKey, String(Date.now()));
      localStorage.removeItem(__bkSnoozeKey);
    } catch (z) {}
    try { window.dispatchEvent(new Event("factory-backup")); } catch (z) {}
  }
  /* ===== تذكير بالنسخة الاحتياطية إذا مرّ أسبوع بلا نسخة (يُحفظ موعد آخر نسخة في هذا المتصفح) ===== */
  const __bkKey = "factory_last_backup",
    __bkSnoozeKey = "factory_backup_snooze",
    __bkDays = 7;
  function BackupReminder({ onBackup: e, hasData: a }) {
    const [, t] = y(0);
    be(() => {
      const r = () => t((x) => x + 1);
      window.addEventListener("factory-backup", r);
      return () => window.removeEventListener("factory-backup", r);
    }, []);
    let last = 0, snooze = 0;
    try {
      last = Number(localStorage.getItem(__bkKey) || 0);
      snooze = Number(localStorage.getItem(__bkSnoozeKey) || 0);
    } catch (z) {}
    const now = Date.now(),
      days = last ? Math.floor((now - last) / 86400000) : null;
    if (!a || snooze > now || (last && days < __bkDays)) return null;
    return React.createElement(
      "div",
      { className: "backup-banner", role: "status" },
      React.createElement("span", { className: "backup-icon" }, React.createElement(D, { name: "alert", size: 18 })),
      React.createElement(
        "div",
        { className: "backup-text" },
        React.createElement("b", null, last ? "مرّ " + days + " يومًا على آخر نسخة احتياطية" : "لم تُحفظ نسخة احتياطية من هذا المتصفح بعد"),
        React.createElement("span", null, "النسخة تحفظ كل بيانات الشركة في ملف على جهازك، تحسّبًا لأي مشكلة في السحابة."),
      ),
      React.createElement(
        "div",
        { className: "backup-actions" },
        React.createElement(K, { onClick: e }, React.createElement(D, { name: "download", size: 15 }), " تنزيل نسخة الآن"),
        React.createElement(
          "button",
          {
            type: "button",
            className: "backup-later",
            onClick: () => {
              try { localStorage.setItem(__bkSnoozeKey, String(Date.now() + 86400000)); } catch (z) {}
              t((x) => x + 1);
            },
          },
          "ذكّرني غدًا",
        ),
      ),
    );
  }
  /* التحقق من النسخة الاحتياطية في src/domain/backup.js؛ تُرجع أول خطأ أو نصًا فارغًا. */
  function Tt(e) {
    return FD.backup.validateBackup(e, ie).errors[0] || "";
  }
  function Ft() {
    const [e, a] = y(null),
      [t, r] = y(null),
      [i, d] = y(_e),
      [b, v] = y(""),
      o = async (m) => {
        var $, B;
        if (!m) {
          (a(null), r(null), d(!1));
          return;
        }
        a(m);
        const u =
            (($ = m.user.user_metadata) == null
              ? void 0
              : $.organization_name) ||
            FD.company.DEFAULT_NAME,
          w =
            ((B = m.user.user_metadata) == null
              ? void 0
              : B.organization_code) || "",
          { data: x, error: h } = await de.rpc(
            "get_or_create_my_organization",
            { p_name: u, p_code: w },
          );
        (h ? v(h.message) : r(Array.isArray(x) ? x[0] : x), d(!1));
      };
    return (
      be(() => {
        if (!_e) return;
        de.auth.getSession().then(({ data: u }) => o(u.session));
        const { data: m } = de.auth.onAuthStateChange((u, w) => o(w));
        return () => m.subscription.unsubscribe();
      }, []),
      {
        session: e,
        organization: t,
        loading: i,
        error: b,
        signIn: (m, u) => de.auth.signInWithPassword({ email: m, password: u }),
        signOut: () => de.auth.signOut(),
      }
    );
  }
  function Dt({ auth: e }) {
    const [r, i] = y(""),
      [d, b] = y(""),
      [p, m] = y(""),
      [u, w] = y(!1);
    return React.createElement(
      "div",
      {
        dir: "rtl",
        className: "min-h-screen flex items-center justify-center p-4",
        style: { background: "var(--bg)", fontFamily: "'Cairo', sans-serif" },
      },
      React.createElement(
        "div",
        {
          className: "w-full max-w-md rounded-2xl border p-6 shadow-sm",
          style: {
            background: "var(--card-bg)",
            borderColor: "var(--card-border)",
          },
        },
        React.createElement(
          "div",
          { className: "flex items-center gap-3 mb-3" },
          React.createElement(BrandLogo, { logo: __brand.logo, size: 52 }),
          React.createElement(
            "div",
            { className: "min-w-0" },
            React.createElement(
              "h1",
              { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
              __brand.name,
            ),
            __brand.desc && React.createElement("div", { className: "text-sm", style: { color: "var(--text-muted)" } }, __brand.desc),
          ),
        ),
        React.createElement(
          "p",
          { className: "text-sm mb-5", style: { color: "var(--text-muted)" } },
          "سجّل الدخول للوصول إلى بيانات الشركة",
        ),
        React.createElement(
          "div",
          { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "login") },
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "البريد الإلكتروني",
            ),
            React.createElement(E, {
              type: "email",
              value: r,
              onChange: (h) => i(h.target.value),
            }),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "كلمة المرور",
            ),
            React.createElement(E, {
              type: "password",
              value: d,
              onChange: (h) => b(h.target.value),
            }),
          ),
          React.createElement(
            K,
            {
              onClick: async () => {
                if (!r.trim() || d.length < 6)
                  return;
                (w(!0), m(""));
                const h = await e.signIn(r.trim(), d);
                (w(!1), h.error && m(/invalid login/i.test(h.error.message) ? "البريد أو كلمة المرور غير صحيحة." : h.error.message));
              },
              full: !0,
              enter: "login",
              disabled: u || !r.trim() || d.length < 6,
            },
            u
              ? "جارٍ التنفيذ..."
              : "تسجيل الدخول",
          ),
          p &&
            React.createElement(
              "div",
              {
                className: "text-xs rounded-lg p-2",
                style: { background: "var(--warn-bg)", color: "var(--danger)" },
              },
              p,
            ),
        ),
      ),
    );
  }
  /* ===== واجهات مستقلة في src/ui (كل ميزة في ملفها) ===== */
  const __QuickSearch = window.FactoryUI.quickSearch({ React, D, E, Modal: ce, FD }),
    __Attention = window.FactoryUI.attentionPanel({ React, D, N }),
    __Period = window.FactoryUI.periodReport({ React, D, E, N, FD, Stat: te, Bars: et, Empty: ae, monthLabel: __monthLabel }),
    __Import = window.FactoryUI.importDialog({ React, D, K, Modal: ce, FD, loadXlsx: __loadXlsx, toast: G, newId: ne }),
    __Changes = window.FactoryUI.changes({ React, D, E, Select: me, N, FD, Empty: ae, PageHead, Pager, today: Z, timeZone: Ee }),
    __SideNav = window.FactoryUI.sideNav({ React, D });
  /* زر «استيراد من Excel» مع نافذته. save تكتب السجلات في عملية واحدة وترجع نجاحها. */
  function ImportButton({ kind, existing, transact }) {
    const [open, setOpen] = y(!1);
    return React.createElement(
      React.Fragment,
      null,
      React.createElement(he, { onClick: () => setOpen(!0) }, React.createElement(D, { name: "upload", size: 15 }), " استيراد Excel"),
      open &&
        React.createElement(__Import, {
          kind,
          existing,
          onClose: () => setOpen(!1),
          save: (recs) => transact({ upserts: recs.map((record) => ({ collection: kind, record })) }, { retry: !1, silent: !0, undo: "أُضيف " + recs.length + " سجل" }),
        }),
    );
  }
  function at({
    organizationId: e,
    organizationCode: a,
    email: t,
    onSignOut: r,
  }) {
    const {
        ready: i,
        dataLoaded: d,
        usingLocal: b,
        data: v,
        upsert: o,
        transact: l,
        remove: c,
        downloadsNs: p,
        error: m,
        reload: u,
        importBackup: w,
        viewer: __viewer,
        retryFailed: __retryFailed,
        fetchChanges: __fetchChanges,
      } = It(e),
      {
        projects: x,
        invoices: h,
        expenses: $,
        income: B,
        inventory: S,
        customers: T,
        suppliers: f,
        workers: O,
        attendance: C,
        personalLog: q,
      } = v,
      [F, U] = y(() => __readUiState().section),
      [X, n] = y(() => __readUiState().subSection),
      [k, j] = y(null),
      [I, M] = y(!1),
      [s, g] = y(!1),
      [A, W] = y(() => {
        var z;
        try {
          return (
            localStorage.getItem("factory_theme") ||
            ((z = window.matchMedia) != null &&
            z.call(window, "(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light")
          );
        } catch (J) {
          return "light";
        }
      }),
      [P, L] = y(re(Z())),
      Q = ye(null);
    be(() => {
      document.documentElement.setAttribute("data-theme", A);
      try {
        localStorage.setItem("factory_theme", A);
      } catch (z) {}
    }, [A]);
    be(() => {
      try {
        localStorage.setItem(__uiStateKey, JSON.stringify({ section: F, subSection: X }));
      } catch (z) {}
    }, [F, X]);
    /* كل تبويب (وكل قسم فرعي) يُفتح من أعلى الصفحة، وكذلك بعد تحديث الصفحة. */
    __useLayout(() => {
      try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (z) {}
      window.scrollTo(0, 0); /* قبل الرسم: وإلا ظهر التبويب الجديد لحظةً من موضع تمرير التبويب السابق */
    }, [F, X]);
    const __serialsDone = ye(!1),
      __lastSerial = FD.invoiceNumber.lastIssuedSerial(v.meta || []);
    be(() => {
      if (!i || !(d || b) || m || __viewer || __serialsDone.current) return;
      __serialsDone.current = !0;
      const missing = FD.invoiceNumber.assignMissingSerials(x, __lastSerial),
        top = Math.max(FD.invoiceNumber.maxSerial(x), FD.invoiceNumber.maxSerial(missing));
      const ups = missing.map((p) => ({ collection: "projects", record: p }));
      if (top > __lastSerial) ups.push({ collection: "meta", record: FD.invoiceNumber.counterRecord(top) });
      if (ups.length) l({ upserts: ups }, { retry: !1, silent: !0 });
    }, [i, d, b, m, x]);
    /* العدّاد لا ينزل أبدًا: يلحق بأعلى رقم موجود (بعد استيراد مثلًا) فلا يُعاد رقم حُذف مشروعه. */
    be(() => {
      if (!i || !(d || b) || m || __viewer || !__serialsDone.current) return;
      const top = FD.invoiceNumber.maxSerial(x);
      if (top > __lastSerial) l({ upserts: [{ collection: "meta", record: FD.invoiceNumber.counterRecord(top) }] }, { retry: !1, silent: !0 });
    }, [i, d, b, m, x, __lastSerial]);
    /* الهوية: من السجل المحفوظ متى اكتمل التحميل، وقبله من نسخة هذا المتصفح. */
    const __brandRec = FD.company.findRecord(v.meta),
      brand = ke(() => (d || b ? FD.company.profileOf(__brandRec) : __brand), [__brandRec, d, b]),
      [__brandOpen, __setBrandOpen] = y(!1);
    be(() => {
      __applyBrand(brand);
      if (d || b) __rememberBrand(brand);
    }, [brand]);
    /* فتح سجل من البحث أو التنبيهات: ينتقل للتبويب ويطلب من الصفحة فتح البطاقة مرة واحدة */
    const [__openReq, __setOpenReq] = y(null),
      __openSeq = ye(0),
      [__search, __setSearch] = y(!1),
      [__rev, __setRev] = y(0),
      __openRecord = ({ kind: z, id: J }) => {
        if (z === "page") return U(J);
        if (z === "project") return j(J);
        __setOpenReq({ kind: z, id: J, n: ++__openSeq.current });
        if (z === "customer" || z === "supplier") (n(z + "s"), U("accounts"));
        else U({ worker: "workers", invoice: "invoices", inventory: "inventory" }[z]);
      },
      __clearOpen = () => __setOpenReq(null),
      __overdueDays = FD.attention.overdueDaysOf(v.meta),
      __attention = ke(
        () => (F === "dashboard" ? FD.attention.build({ projects: x, income: B, inventory: S, workers: O, suppliers: f, invoices: h, today: Z(), days: __overdueDays }) : null),
        [F, x, B, S, O, f, h, __overdueDays],
      );
    be(() => {
      const z = (J) => {
        if ((J.ctrlKey || J.metaKey) && !J.altKey && !J.shiftKey && J.code === "KeyK") {
          J.preventDefault();
          if (!__modalStack.length) __setSearch(!0);
        }
      };
      window.addEventListener("keydown", z);
      return () => window.removeEventListener("keydown", z);
    }, []);
    /* لا تُغلق الصفحة وفيها ما لم يُحفظ */
    be(() => {
      const z = (J) => {
        if (!SAVE.mustWarn()) return;
        J.preventDefault();
        J.returnValue = "";
      };
      window.addEventListener("beforeunload", z);
      return () => window.removeEventListener("beforeunload", z);
    }, []);
    /* زر الرجوع: النافذة العليا، ثم القوائم، ثم التبويب السابق (src/ui/back-button.js) */
    const __nav = ye({ list: [], cur: F, back: !1 }),
      __menuRef = ye(!1);
    __menuRef.current = s;
    be(() => {
      const z = window.FactoryBack.create(window, {
        canGoBack: () => __modalStack.length > 0 || __menuRef.current || __nav.current.list.length > 0,
        goBack: () => {
          if (__modalStack.length) return __modalStack[__modalStack.length - 1].close();
          if (__menuRef.current) return g(!1);
          __nav.current.back = !0;
          U(__nav.current.list.pop());
        },
      });
      __armBack = z.arm;
      return () => {
        __armBack = () => {};
        z.stop();
      };
    }, []);
    be(() => {
      const z = __nav.current;
      if (z.cur !== F) {
        if (!z.back) z.list = z.list.concat([z.cur]).slice(-20);
        z.back = !1;
        z.cur = F;
      }
      __armBack();
    }, [F, s]);
    const [__menuPos, __setMenuPos] = y(null),
      /* طي الشريط الجانبي إلى أيقونات، ويُحفظ الاختيار في هذا المتصفح */
      [__sideMin, __setSideMin] = y(() => {
        try { return localStorage.getItem("factory_side_collapsed") === "1"; } catch (z) { return !1; }
      }),
      __activeProjects = ke(() => x.filter((z) => z.status === "قيد التنفيذ").length, [x]);
    be(() => {
      try { localStorage.setItem("factory_side_collapsed", __sideMin ? "1" : "0"); } catch (z) {}
    }, [__sideMin]);
    be(() => {
      if (!__menuPos) return undefined;
      const onDown = (ev) => {
        if (!(ev.target.closest && (ev.target.closest(".side-menu") || ev.target.closest(".side-more")))) __setMenuPos(null);
      };
      const onKey = (ev) => {
        if (ev.key === "Escape") __setMenuPos(null);
      };
      const onResize = () => __setMenuPos(null);
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", onResize);
      return () => {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
      };
    }, [__menuPos]);
    const __menuItem = (iconName, label, onClick, disabled, hint) =>
      React.createElement(
        "button",
        {
          type: "button",
          role: "menuitem",
          disabled,
          title: hint,
          className: "side-menu-item",
          onClick: () => {
            __setMenuPos(null);
            onClick();
          },
        },
        React.createElement(D, { name: iconName, size: 15 }),
        label,
      );
    const ee = ke(
        () =>
          S.filter((z) => Number(z.quantity) <= Number(z.minThreshold || 0)),
        [S],
      ),
      V = re(Z()),
      ue = ke(() => Ie(x, B), [x, B]),
      ze = ke(
        () =>
          ue
            .filter((z) => re(z.date) === V)
            .reduce((z, J) => __r3(z + Number(J.amount || 0)), 0),
        [ue, V],
      ),
      Me = ke(
        () =>
          $.filter((z) => re(z.date) === V).reduce(
            (z, J) => __r3(z + Number(J.amount || 0)),
            0,
          ),
        [$, V],
      ),
      fe = ke(() => He(h, f, V), [h, f, V]),
      Re = ke(
        () => T.reduce((z, J) => __r3(z + Math.max(0, Oe(J, x, B).total)), 0),
        [T, x, B],
      ),
      __wkTotals = ke(() => FD.workers.workersTotals(O), [O]),
      __supDebt = ke(
        () => f.reduce((z, J) => __r3(z + Math.max(0, Se(J, h).owed)), 0),
        [f, h],
      ),
      Xe = async (z) => {
        var ve;
        const J = (ve = z.target.files) == null ? void 0 : ve[0];
        if (((z.target.value = ""), !!J))
          try {
            const le = JSON.parse(await J.text()),
              xe = await w(le, {
                confirm: async (pl) =>
                  window.confirm(
                    "استيراد النسخة الاحتياطية:\n• سجلات جديدة: " + pl.added +
                      "\n• سجلات ستُحدَّث: " + pl.updated +
                      "\n• بلا تغيير (تُتخطى): " + pl.unchanged +
                      (pl.warnings.length ? "\n\nتنبيهات للمراجعة (لا تمنع الاستيراد):\n- " + pl.warnings.join("\n- ") : "") +
                      "\n\nستُنزَّل نسخة احتياطية من بياناتك الحالية أولًا. هل تريد المتابعة؟",
                  ),
                onProgress: (a, b2) => {
                  if (a === 1 && b2 > 1) G("جارٍ الاستيراد على " + b2 + " دفعات، لا تغلق الصفحة حتى تظهر رسالة النجاح.", "success");
                },
              });
            xe.cancelled
              ? G("أُلغي الاستيراد ولم يتغير شيء.", "success")
              : xe.added + xe.updated === 0
                ? G("النسخة مطابقة لبياناتك الحالية؛ لم يتغير شيء.", "success")
                : G(
                    `تم استيراد النسخة بنجاح: ${xe.added} سجل جديد و${xe.updated} سجل محدث، وتخطّينا ${xe.unchanged} سجلًا لم يتغير.`,
                    "success",
                  );
          } catch (le) {
            G(
              "لم يكتمل الاستيراد وقد تكون بعض السجلات حُفظت. أعد استيراد الملف نفسه بعد معالجة السبب؛ الاستيراد يضيف أو يحدّث حسب المعرّف ولا ينشئ نسخًا مكررة." +
                (le != null && le.message
                  ? " التفاصيل: " +
                    le.message
                  : ""),
            );
          }
      },
      Ne = x.find((z) => z.id === k),
      _ = [
        {
          key: "dashboard",
          label:
            "لوحة التحكم",
          icon: "dashboard",
        },
        {
          key: "projects",
          label: "المشاريع",
          icon: "factory",
        },
        {
          key: "invoices",
          label: "الفواتير",
          icon: "receipt",
        },
        {
          key: "finance",
          label:
            "المصاريف والواردات",
          icon: "wallet",
        },
        {
          key: "accounts",
          label:
            "الحسابات والديون",
          icon: "users",
        },
        {
          key: "workers",
          label: "العمال",
          icon: "user",
        },
        {
          key: "inventory",
          label: "المخزون",
          icon: "package",
        },
        {
          key: "reports",
          label:
            "التقارير الشهرية",
          icon: "barChart",
        },
        {
          key: "personal",
          label:
            "سجلي الشخصي",
          icon: "wallet",
        },
        {
          key: "changes",
          label: "سجل التغييرات",
          icon: "rotate",
        },
      ];
    return i
      ? !d && m && !b
        ? React.createElement(
            "div",
            {
              dir: "rtl",
              className: "min-h-screen flex items-center justify-center p-4",
              style: {
                background: "var(--bg)",
                fontFamily: "'Cairo', sans-serif",
              },
            },
            React.createElement(
              "div",
              {
                className:
                  "w-full max-w-lg rounded-2xl border p-5 flex flex-col gap-3",
                style: {
                  background: "var(--card-bg)",
                  borderColor: "var(--card-border)",
                },
              },
              React.createElement(
                "h1",
                {
                  className: "text-lg font-bold",
                  style: { color: "var(--text-strong)" },
                },
                "تعذر تحميل بيانات الشركة",
              ),
              React.createElement(
                "p",
                { className: "text-sm", style: { color: "var(--text-body)" } },
                "لم تكتمل مزامنة البيانات من السحابة، لذلك أوقفنا التعديل لتجنب الكتابة فوق بيانات غير محمّلة.",
              ),
              React.createElement(
                "p",
                {
                  className: "text-xs break-words",
                  style: { color: "var(--danger)" },
                },
                m,
              ),
              React.createElement(
                "div",
                { className: "flex gap-2" },
                React.createElement(
                  K,
                  { onClick: u },
                  React.createElement(D, { name: "rotate", size: 14 }),
                  " إعادة المحاولة",
                ),
                React.createElement(
                  he,
                  { onClick: r },
                  "تسجيل الخروج",
                ),
              ),
            ),
          )
        : React.createElement(
            "div",
            {
              dir: "rtl",
              className: "w-full min-h-screen flex",
              style: {
                background: "var(--bg)",
                fontFamily: "'Cairo', sans-serif",
              },
            },
            React.createElement(
              "aside",
              {
                className: "app-sidebar w-[220px] shrink-0 hidden sm:flex sticky top-0 h-screen flex-col" + (__sideMin ? " is-collapsed" : ""),
                style: { background: "var(--sidebar-bg)" },
              },
              React.createElement(
                "div",
                { className: "side-brand" },
                React.createElement(BrandLogo, { logo: brand.logo, size: 38 }),
                React.createElement(
                  "div",
                  { className: "side-brand-text" },
                  React.createElement("b", null, brand.name),
                  React.createElement("small", null, brand.desc || "إدارة المحاسبة"),
                ),
              ),
              React.createElement(__SideNav, {
                active: F,
                collapsed: __sideMin,
                onPick: U,
                onSearch: () => __setSearch(!0),
                items: _.map((z) =>
                  z.key === "projects"
                    ? { ...z, badge: { n: __activeProjects, tone: "info", title: "مشاريع قيد التنفيذ" } }
                    : z.key === "inventory"
                      ? { ...z, badge: { n: ee.length, tone: "warn", title: "مواد عند الحد الأدنى أو تحته" } }
                      : z,
                ),
              }),
            React.createElement(
              "div",
              { className: "side-bottom" },
              React.createElement(
                "div",
                { className: "side-actions-full" },
                React.createElement(
                  "button",
                  { onClick: () => W(A === "dark" ? "light" : "dark"), className: "side-action" },
                  React.createElement(D, { name: A === "dark" ? "sun" : "moon", size: 14 }),
                  " ",
                  A === "dark" ? "الوضع الفاتح" : "الوضع الليلي",
                ),
                React.createElement(
                  "button",
                  { disabled: !d, onClick: () => tt(p, v), className: "side-action" },
                  React.createElement(D, { name: "download", size: 14 }),
                  " تقرير Excel (ملخص)",
                ),
                React.createElement(
                  "button",
                  { disabled: !d, onClick: () => Ve(v), title: "تحفظ بيانات التطبيق فقط، ولا تشمل حسابات المستخدمين أو إعدادات Supabase", className: "side-action" },
                  React.createElement(D, { name: "download", size: 14 }),
                  " نسخة احتياطية كاملة (JSON)",
                ),
                React.createElement(
                  "button",
                  { disabled: !d, onClick: () => { var z; return (z = Q.current) == null ? void 0 : z.click(); }, title: "يدمج البيانات ويحدّث السجلات ذات المعرف نفسه", className: "side-action" },
                  React.createElement(D, { name: "upload", size: 14 }),
                  " استيراد نسخة JSON",
                ),
                React.createElement(
                  "button",
                  { disabled: !d, onClick: () => __setBrandOpen(!0), title: "تغيير شعار الشركة واسمها ووصفها", className: "side-action" },
                  React.createElement(D, { name: "settings", size: 14 }),
                  " بيانات الشركة",
                ),
              ),
              React.createElement("input", { ref: Q, type: "file", accept: ".json,application/json", onChange: Xe, className: "hidden" }),
              b &&
                React.createElement("div", { className: "side-local text-[10px] leading-relaxed text-stone-400" }, "يعمل التطبيق حاليًا بتخزين محلي على هذا المتصفح فقط."),
              React.createElement(
              "div",
              { className: "side-foot" },
              t &&
                React.createElement(
                  "button",
                  { type: "button", onClick: r, title: t, className: "side-logout", "aria-label": "تسجيل الخروج" },
                  React.createElement(D, { name: "logout", size: 16 }),
                  React.createElement("span", null, "تسجيل الخروج"),
                ),
              React.createElement(
                "div",
                { className: "side-menu-wrap" },
                React.createElement(
                  "button",
                  {
                    type: "button",
                    className: "side-more",
                    "aria-haspopup": "menu",
                    "aria-expanded": __menuPos != null,
                    title: "المزيد",
                    "aria-label": "المزيد",
                    onClick: (ev) => {
                      if (__menuPos) {
                        __setMenuPos(null);
                        return;
                      }
                      const rc = ev.currentTarget.getBoundingClientRect(),
                        side = ev.currentTarget.closest(".app-sidebar").getBoundingClientRect();
                      __setMenuPos({ right: document.documentElement.getBoundingClientRect().width - side.right + 10, bottom: window.innerHeight - rc.top + 8, width: 244 });
                    },
                  },
                  React.createElement(D, { name: "more", size: 18 }),
                ),
                __menuPos &&
                  React.createElement(
                    "div",
                    { className: "side-menu", role: "menu", style: { right: __menuPos.right, bottom: __menuPos.bottom, width: __menuPos.width } },
                    __menuItem(A === "dark" ? "sun" : "moon", A === "dark" ? "الوضع الفاتح" : "الوضع الليلي", () => W(A === "dark" ? "light" : "dark"), false),
                    __menuItem("download", "تقرير Excel (ملخص)", () => tt(p, v), !d),
                    __menuItem("download", "نسخة احتياطية كاملة (JSON)", () => Ve(v), !d, "تحفظ بيانات التطبيق فقط، ولا تشمل حسابات المستخدمين أو إعدادات Supabase"),
                    __menuItem("upload", "استيراد نسخة JSON", () => { var z; return (z = Q.current) == null ? void 0 : z.click(); }, !d, "يدمج البيانات ويحدّث السجلات ذات المعرف نفسه"),
                    __menuItem("settings", "بيانات الشركة", () => __setBrandOpen(!0), !d, "تغيير شعار الشركة واسمها ووصفها"),
                  ),
              ),
              React.createElement(
                "button",
                {
                  type: "button",
                  className: "side-toggle",
                  onClick: () => __setSideMin((z) => !z),
                  "aria-expanded": !__sideMin,
                  title: __sideMin ? "توسيع الشريط" : "طي الشريط",
                  "aria-label": __sideMin ? "توسيع الشريط" : "طي الشريط",
                },
                React.createElement(D, { name: "sidebar", size: 17 }),
              ),
              ),
            ),
            ),
            React.createElement(
              "div",
              {
                className:
                  "mobile-bottom-nav sm:hidden fixed bottom-0 inset-x-0 z-40 flex justify-start gap-1 px-2 py-1 overflow-x-auto",
                style: { background: "var(--sidebar-bg)" },
              },
              _.map((z) => {
                const J = F === z.key;
                return React.createElement(
                  "button",
                  {
                    key: z.key,
                    onClick: () => {
                      (U(z.key), g(!1));
                    },
                    className:
                      "flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 min-w-[64px] min-h-[58px] shrink-0",
                  },
                  React.createElement(D, {
                    name: z.icon,
                    size: 20,
                    color: J ? "var(--accent)" : "#aaa69e",
                  }),
                  React.createElement(
                    "span",
                    {
                      className: "text-[9px] whitespace-nowrap",
                      style: { color: J ? "var(--accent)" : "#aaa69e" },
                    },
                    z.label,
                  ),
                );
              }),
              React.createElement(
                "button",
                {
                  onClick: () => g((z) => !z),
                  className:
                    "flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 min-w-[64px] min-h-[58px] shrink-0",
                  "aria-label": "المزيد",
                },
                React.createElement(D, {
                  name: "more",
                  size: 20,
                  color: s ? "var(--accent)" : "#aaa69e",
                }),
                React.createElement(
                  "span",
                  {
                    className: "text-[9px]",
                    style: { color: s ? "var(--accent)" : "#aaa69e" },
                  },
                  "المزيد",
                ),
              ),
            ),
            s &&
              React.createElement(
                "div",
                {
                  className:
                    "mobile-more-menu sm:hidden fixed bottom-[68px] left-3 z-50 w-[min(300px,calc(100vw-24px))] rounded-2xl border p-3 shadow-xl flex flex-col gap-2",
                  style: {
                    background: "var(--card-bg)",
                    borderColor: "var(--card-border)",
                  },
                },
                React.createElement(
                  "div",
                  {
                    className: "text-xs font-semibold px-1",
                    style: { color: "var(--text-body)" },
                  },
                  "الأدوات",
                ),
                React.createElement(
                  "button",
                  {
                    onClick: () => W(A === "dark" ? "light" : "dark"),
                    className:
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border",
                    style: {
                      borderColor: "var(--card-border)",
                      color: "var(--text-body)",
                    },
                  },
                  React.createElement(D, {
                    name: A === "dark" ? "sun" : "moon",
                    size: 15,
                  }),
                  " ",
                  A === "dark"
                    ? "الوضع الفاتح"
                    : "الوضع الليلي",
                ),
                React.createElement(
                  "button",
                  {
                    disabled: !d,
                    onClick: () => {
                      (tt(p, v), g(!1));
                    },
                    className:
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border disabled:opacity-50",
                    style: {
                      borderColor: "var(--card-border)",
                      color: "var(--text-body)",
                    },
                  },
                  React.createElement(D, { name: "download", size: 15 }),
                  " تقرير Excel (ملخص)",
                ),
                React.createElement(
                  "button",
                  {
                    disabled: !d,
                    onClick: () => {
                      (Ve(v), g(!1));
                    },
                    className:
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border disabled:opacity-50",
                    style: {
                      borderColor: "var(--card-border)",
                      color: "var(--text-body)",
                    },
                  },
                  React.createElement(D, { name: "download", size: 15 }),
                  " نسخة احتياطية كاملة (JSON)",
                ),
                React.createElement(
                  "button",
                  {
                    disabled: !d,
                    onClick: () => {
                      var z;
                      (g(!1), (z = Q.current) == null || z.click());
                    },
                    className:
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border disabled:opacity-50",
                    style: {
                      borderColor: "var(--card-border)",
                      color: "var(--text-body)",
                    },
                  },
                  React.createElement(D, { name: "upload", size: 15 }),
                  " استيراد نسخة JSON",
                ),
                React.createElement(
                  "button",
                  {
                    disabled: !d,
                    onClick: () => { (g(!1), __setBrandOpen(!0)); },
                    className: "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border disabled:opacity-50",
                    style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
                  },
                  React.createElement(D, { name: "settings", size: 15 }),
                  " بيانات الشركة",
                ),
                React.createElement(
                  "div",
                  {
                    className: "text-[10px] leading-relaxed px-1",
                    style: { color: "var(--text-muted)" },
                  },
                  "النسخة تحفظ بيانات التطبيق ولا تشمل حسابات المستخدمين أو إعدادات Supabase.",
                ),
              ),
            React.createElement(
              "main",
              { className: "app-main flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6 pb-24 sm:pb-6" },
              React.createElement(
                "div",
                {
                  className:
                    "mobile-header-card sm:hidden mb-4 rounded-xl border px-3 py-3 flex items-center gap-3",
                  style: {
                    background: "var(--card-bg)",
                    borderColor: "var(--card-border)",
                  },
                },
                React.createElement(BrandLogo, { logo: brand.logo }),
                React.createElement(
                  "div",
                  { className: "min-w-0 flex-1" },
                  React.createElement(
                    "div",
                    {
                      className: "text-sm font-bold truncate",
                      style: {
                        fontFamily: "'El Messiri', sans-serif",
                        color: "var(--text-strong)",
                      },
                    },
                    brand.name,
                  ),
                  brand.desc && React.createElement("div", { className: "text-xs truncate", style: { color: "var(--text-body)" } }, brand.desc),
                  React.createElement(
                    "div",
                    {
                      className: "text-[10px] truncate",
                      style: { color: "var(--text-muted)" },
                    },
                    t ||
                      "حساب الشركة",
                    a
                      ? " \xB7 رمز الشركة: " +
                          a
                      : "",
                  ),
                ),
                React.createElement(
                  "button",
                  { type: "button", onClick: () => __setSearch(!0), className: "header-search shrink-0 p-2 rounded-lg border", "aria-label": "بحث سريع" },
                  React.createElement(D, { name: "search", size: 15 }),
                ),
                React.createElement(
                  "button",
                  {
                    onClick: () => W(A === "dark" ? "light" : "dark"),
                    className: "header-theme shrink-0 p-2 rounded-lg border",
                    "aria-label":
                      A === "dark"
                        ? "تفعيل الوضع الفاتح"
                        : "تفعيل الوضع الليلي",
                    style: {
                      color: "var(--text-body)",
                      borderColor: "var(--card-border)",
                    },
                  },
                  React.createElement(D, {
                    name: A === "dark" ? "sun" : "moon",
                    size: 15,
                  }),
                ),
                t &&
                  React.createElement(
                    "button",
                    {
                      onClick: r,
                      className:
                        "shrink-0 text-xs px-2.5 py-1.5 rounded-lg border",
                      style: {
                        color: "var(--text-body)",
                        borderColor: "var(--card-border)",
                      },
                    },
                    "تسجيل الخروج",
                  ),
              ),
              m &&
                React.createElement(
                  "div",
                  {
                    className: "mb-4 rounded-lg px-3 py-2 text-xs",
                    style: {
                      background: "var(--warn-bg)",
                      color: "var(--danger)",
                    },
                  },
                  "تعذر مزامنة البيانات: ",
                  m,
                ),
              __viewer &&
                React.createElement("div", { className: "viewer-note", role: "status" }, React.createElement(D, { name: "user", size: 15 }), " حسابك للمشاهدة فقط: يمكنك التصفح والطباعة والتصدير، ولا يُحفظ أي تعديل."),
              React.createElement(BackupReminder, {
                onBackup: () => Ve(v),
                hasData: !!d && x.length + h.length + $.length + B.length + T.length + f.length + O.length > 0,
              }),
              F === "dashboard" &&
                React.createElement(Et, {
                  projects: x,
                  invoices: h,
                  lowStock: ee,
                  customerDebt: Re,
                  monthIncome: ze,
                  monthExpense: Me,
                  monthInvoices: fe,
                  income: B,
                  supplierDebt: __supDebt,
                  onOpenProject: (z) => j(z),
                  goProjects: () => U("projects"),
                  goReports: () => U("reports"),
                  goInventory: () => U("inventory"),
                  goCustomers: () => { n("customers"); U("accounts"); },
                  goSuppliers: () => { n("suppliers"); U("accounts"); },
                  workersTotals: __wkTotals,
                  goWorkers: () => U("workers"),
                  attention: React.createElement(__Attention, {
                    data: __attention,
                    days: __overdueDays,
                    onDays: (z) => o("meta", { ...((v.meta || []).find((J) => J.id === FD.attention.SETTINGS_ID) || {}), id: FD.attention.SETTINGS_ID, overdueDays: z }),
                    onOpen: __openRecord,
                  }),
                }),
              F !== "dashboard" &&
                React.createElement(
                  "div",
                  { key: F, className: "tab-view" },
              F === "projects" &&
                React.createElement(Bt, {
                  projects: x,
                  income: B,
                  onOpen: (z) => j(z),
                  onNew: () => M(!0),
                }),
              F === "invoices" &&
                React.createElement(Wt, {
                  invoices: h,
                  projects: x,
                  suppliers: f,
                  transact: l,
                  remove: c,
                  openReq: __openReq,
                  onOpened: __clearOpen,
                }),
              F === "finance" &&
                React.createElement(Yt, {
                  expenses: $,
                  income: B,
                  projects: x,
                  invoices: h,
                  suppliers: f,
                  customers: T,
                  upsert: o,
                  transact: l,
                  remove: c,
                }),
              F === "accounts" &&
                React.createElement(Ht, {
                  sub: X,
                  setSub: n,
                  customers: T,
                  suppliers: f,
                  invoices: h,
                  upsert: o,
                  transact: l,
                  remove: c,
                  projects: x,
                  income: B,
                  onOpenProject: (z) => j(z),
                  openReq: __openReq,
                  onOpened: __clearOpen,
                  rev: __rev,
                }),
              F === "workers" &&
                React.createElement(Wk, {
                  workers: O,
                  attendance: C,
                  upsert: o,
                  transact: l,
                  remove: c,
                  openReq: __openReq,
                  onOpened: __clearOpen,
                }),
              F === "inventory" &&
                React.createElement(sa, { inventory: S, upsert: o, transact: l, remove: c }),
              F === "reports" &&
                React.createElement(aa, {
                  month: P,
                  setMonth: L,
                  projects: x,
                  invoices: h,
                  expenses: $,
                  income: B,
                  attendance: C,
                  workers: O,
                  customers: T,
                  suppliers: f,
                  downloadsNs: p,
                }),
              F === "personal" &&
                React.createElement(ra, { data: q, upsert: o, remove: c }),
              F === "changes" && React.createElement(__Changes.ChangesPage, { fetchChanges: __fetchChanges }),
                ),
            ),
            Ne &&
              React.createElement(Qt, {
                key: Ne.id + "|" + __rev,
                project: Ne,
                fetchChanges: __fetchChanges,
                onClose: () => j(null),
                onSave: (z, J) => o("projects", z, J),
                onDeletePayment: (z, J) => {
                  const ve = z.paymentId || z.id,
                    le = B.filter(
                      (xe) =>
                        xe.projectId === Ne.id &&
                        (xe.paymentId || xe.id) === ve,
                    ).map((xe) => ({ collection: "income", id: xe.id }));
                  l({
                    upserts: [{ collection: "projects", record: J }],
                    deletes: le,
                  }, { undo: "حُذفت الدفعة" });
                },
                onDelete: () => {
                  if (FD.projects.projectDeleteBlockers(Ne, B).length) return;
                  const z = [
                    { collection: "projects", id: Ne.id },
                    ...B.filter((J) => J.projectId === Ne.id).map((J) => ({
                      collection: "income",
                      id: J.id,
                    })),
                  ];
                  (l({ deletes: z }), j(null));
                },
                onAddPayment: (z, J) => {
                  const ve = {
                    id: J.id,
                    paymentId: J.id,
                    projectId: z.id,
                    date: J.date,
                    customerName: z.customerName,
                    amount: J.amount,
                    includeInIncome: J.includeInIncome !== !1,
                    description: J.description,
                  };
                  l({
                    upserts: [
                      { collection: "projects", record: z },
                      { collection: "income", record: ve },
                    ],
                  });
                },
                customers: T,
                income: B,
                upsertCustomer: (z) => o("customers", z),
              }),
            __brandOpen &&
              React.createElement(CompanySettings, {
                record: __brandRec,
                onClose: () => __setBrandOpen(!1),
                onSave: (rec) => o("meta", rec, { retry: !1 }),
              }),
            I &&
              React.createElement(qt, {
                onClose: () => M(!1),
                onCreate: async (__z0) => {
                  const z = { ...__z0, invoiceSerial: FD.invoiceNumber.nextInvoiceSerial(x, __lastSerial) };
                  const J = (z.payments || []).map((le) => ({
                    collection: "income",
                    record: {
                      id: le.id,
                      paymentId: le.id,
                      projectId: z.id,
                      date: le.date,
                      customerName: z.customerName,
                      amount: le.amount,
                      includeInIncome: le.includeInIncome !== !1,
                      description: le.description,
                    },
                  }));
                  (await l({
                    upserts: [{ collection: "projects", record: z }, { collection: "meta", record: FD.invoiceNumber.counterRecord(z.invoiceSerial) }, ...J],
                  }, { retry: !1 })) && (M(!1), j(z.id));
                },
                customers: T,
                upsert: o,
              }),
            __search &&
              React.createElement(__QuickSearch, {
                data: v,
                pages: _,
                onOpen: __openRecord,
                onClose: () => __setSearch(!1),
              }),
            React.createElement(__feedback.SaveBar, {
              onRetry: __retryFailed,
              onDiscard: () => {
                SAVE.takeFailed();
                __setRev((z) => z + 1);
              },
            }),
          )
      : React.createElement(
          "div",
          {
            dir: "rtl",
            className: "min-h-[500px] flex items-center justify-center",
            style: {
              background: "var(--bg)",
              fontFamily: "'Cairo', sans-serif",
            },
          },
          React.createElement(
            "div",
            { className: "text-sm", style: { color: "var(--text-muted)" } },
            "جارِ تحميل البيانات...",
          ),
        );
  }
  function Et({
    projects: e,
    invoices: a,
    lowStock: t,
    customerDebt: r,
    monthIncome: i,
    monthExpense: d,
    monthInvoices: b,
    income: inc = [],
    supplierDebt: supDebt = 0,
    onOpenProject: v,
    goProjects: o,
    goReports: w,
    goInventory: gi,
    goCustomers: goCus,
    goSuppliers: goSup,
    workersTotals: wkT = { owedToWorkers: 0, owedByWorkers: 0 },
    goWorkers: goWk,
    attention: __att,
  }) {
    const S_NEW = "جديد",
      S_PROG = "قيد التنفيذ",
      S_DONE = "مكتمل",
      l = e.filter((u) => u.status === S_PROG),
      c = e.filter((u) => u.status === S_NEW),
      summaries = ke(() => {
        const map = new Map();
        e.forEach((u) => map.set(u.id, FD.projects.projectSummary(u, inc)));
        return map;
      }, [e, inc]),
      done = e.filter((u) => u.status === S_DONE),
      doneSettled = done.filter((u) => FD.projects.matchesProjectFilter(u, FD.projects.FILTER_SETTLED, inc)),
      doneOpen = done.filter((u) => FD.projects.matchesProjectFilter(u, FD.projects.FILTER_OPEN, inc)),
      p = [...a]
        .sort((u, w) => (w.date || "").localeCompare(u.date || ""))
        .slice(0, 5),
      m = i - d - b,
      [tab, setTab] = y(() => (c.length ? "new" : l.length ? "progress" : "open")),
      openStatus = (s) => {
        try {
          sessionStorage.setItem(__projectsFilterKey, s);
        } catch (z) {}
        o();
      },
      total = e.length,
      pct = (n) => (total ? Math.round((n / total) * 100) : 0),
      settledPct = done.length ? Math.round((doneSettled.length / done.length) * 100) : 0,
      tabs = [
        { key: "new", label: "جديدة", list: c, status: S_NEW },
        { key: "progress", label: "قيد التنفيذ", list: l, status: S_PROG },
        { key: "open", label: "مكتملة غير خالصة", list: doneOpen, status: FD.projects.FILTER_OPEN },
        { key: "settled", label: "مكتملة خالصة", list: doneSettled, status: FD.projects.FILTER_SETTLED },
      ],
      activeTab = tabs.find((x) => x.key === tab) || tabs[0],
      today = (() => {
        try {
          return new Date().toLocaleDateString("ar-LY", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: Ee,
          });
        } catch (z) {
          return "";
        }
      })(),
      panel = (extra, ...kids) =>
        React.createElement(
          "div",
          Object.assign(
            {
              className: "ui-card dash-anim rounded-2xl border p-4",
              style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
            },
            extra || {},
            extra && extra.className ? { className: "ui-card dash-anim rounded-2xl border p-4 " + extra.className } : {},
          ),
          ...kids,
        ),
      segments = [
        { key: "new", label: S_NEW, count: c.length },
        { key: "progress", label: S_PROG, count: l.length },
        { key: "complete", label: S_DONE, count: done.length },
      ];
    return React.createElement(
      "div",
      { className: "dashboard-view flex flex-col gap-6" },
      React.createElement(
        "div",
        { className: "dash-hero dash-anim" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              className: "text-xl font-bold",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            "لوحة التحكم",
          ),
          React.createElement(
            "p",
            {
              className: "text-sm mt-0.5",
              style: { color: "var(--text-muted)" },
            },
            "نظرة عامة على المصنع اليوم",
            today ? " \xB7 " + today : "",
          ),
        ),
        React.createElement(
          "div",
          { className: "dash-quick" },
          React.createElement(
            "button",
            { type: "button", className: "dash-chip", onClick: o },
            React.createElement(D, { name: "factory", size: 14 }),
            " المشاريع",
          ),
          gi &&
            React.createElement(
              "button",
              { type: "button", className: "dash-chip", onClick: gi },
              React.createElement(D, { name: "package", size: 14 }),
              " المخزون",
            ),
          React.createElement(
            "button",
            { type: "button", className: "dash-chip", onClick: w },
            React.createElement(D, { name: "barChart", size: 14 }),
            " التقارير",
          ),
        ),
      ),
      React.createElement(
        "div",
        { className: "dash-anim grid grid-cols-2 lg:grid-cols-4 gap-3" },
        React.createElement(te, {
          icon: "hammer",
          label:
            "مشاريع جارية",
          value: l.length,
          accent: "var(--progress-fg)",
          onClick: () => openStatus(S_PROG),
        }),
        React.createElement(te, {
          icon: "circleDot",
          label:
            "مشاريع قادمة",
          value: c.length,
          accent: "var(--new-fg)",
          onClick: () => openStatus(S_NEW),
        }),
        React.createElement(te, {
          icon: "truck",
          label: "مستحقات الموردين",
          value: N(supDebt),
          sub: "ما علينا للموردين",
          accent: "var(--danger)",
          onClick: goSup,
        }),
        React.createElement(te, {
          icon: m >= 0 ? "trendUp" : "trendDown",
          label:
            "صافي الحركة النقدية",
          value: N(m),
          sub: "واردات − مصاريف − فواتير مدفوعة",
          accent: m >= 0 ? "var(--success)" : "var(--danger)",
          onClick: w,
        }),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-1 lg:grid-cols-3 gap-3" },
        panel(
          { className: "lg:col-span-2" },
          React.createElement(
            "div",
            { className: "flex items-center justify-between mb-3" },
            React.createElement(
              "h3",
              { className: "font-semibold text-sm", style: { color: "var(--text-body)" } },
              "حالة المشاريع",
            ),
            React.createElement(
              "span",
              { className: "text-xs", style: { color: "var(--text-muted)" } },
              total,
              " مشروع",
            ),
          ),
          React.createElement(
            "div",
            {
              className: "status-bar",
              role: "img",
              "aria-label": segments.map((s) => s.label + " " + s.count).join("، "),
            },
            total === 0
              ? React.createElement("span", { className: "status-bar-empty" })
              : segments
                  .filter((s) => s.count > 0)
                  .map((s) =>
                    React.createElement("span", {
                      key: s.key,
                      className: "status-bar-seg seg-" + s.key,
                      style: { width: pct(s.count) + "%" },
                      title: s.label + ": " + s.count,
                    }),
                  ),
          ),
          React.createElement(
            "div",
            { className: "status-legend" },
            segments.map((s) =>
              React.createElement(
                "button",
                {
                  key: s.key,
                  type: "button",
                  className: "status-legend-item legend-" + s.key,
                  onClick: () => openStatus(s.label),
                  title: "عرض المشاريع: " + s.label,
                },
                React.createElement("span", { className: "status-dot", "aria-hidden": "true" }),
                React.createElement("span", { className: "legend-label" }, s.label),
                React.createElement("strong", { className: "legend-count" }, s.count),
                React.createElement("span", { className: "legend-pct" }, pct(s.count), "%"),
              ),
            ),
          ),
          React.createElement(
            "div",
            { className: "settle-summary" },
            React.createElement(
              "div",
              { className: "settle-summary-row" },
              React.createElement(
                "span",
                null,
                "المشاريع المكتملة الخالصة",
              ),
              React.createElement(
                "span",
                { className: "settle-summary-nums" },
                React.createElement("span", { className: "settle-mark is-settled compact" }, React.createElement("span", { className: "settle-icon" }, "✓")),
                " ",
                doneSettled.length,
                "  ",
                React.createElement("span", { className: "settle-mark is-unsettled compact" }, React.createElement("span", { className: "settle-icon" }, "✗")),
                " ",
                doneOpen.length,
              ),
            ),
            React.createElement(
              "div",
              { className: "settle-meter" },
              React.createElement("span", { style: { width: settledPct + "%" } }),
            ),
          ),
        ),
        React.createElement(
          "div",
          { className: "flex flex-col gap-3" },
        React.createElement(te, {
          icon: "users",
          label:
            "مستحقات على العملاء",
          value: N(r),
          sub: doneOpen.length
            ? doneOpen.length + " مشروع مكتمل غير خالص"
            : "كل المشاريع المكتملة خالصة",
          accent: "#7c3aed",
          onClick: goCus,
        }),
          React.createElement(te, {
            icon: "user",
            label: "مستحقات العمال",
            value: N(wkT.owedToWorkers),
            sub: wkT.owedByWorkers > 0 ? "لهم · وعليهم لنا " + N(wkT.owedByWorkers) : "ما على الشركة للعمال",
            accent: "var(--progress-fg)",
            onClick: goWk,
          }),
        ),
      ),
      __att,
      panel(
        null,
        React.createElement(
          "div",
          { className: "flex items-center justify-between flex-wrap gap-2 mb-3" },
          React.createElement(
            "div",
            { className: "dash-tabs", role: "tablist" },
            tabs.map((x) =>
              React.createElement(
                "button",
                {
                  key: x.key,
                  type: "button",
                  role: "tab",
                  "aria-selected": x.key === activeTab.key,
                  className: "dash-tab tab-" + x.key + (x.key === activeTab.key ? " active" : ""),
                  onClick: () => setTab(x.key),
                },
                x.label,
                React.createElement("span", { className: "dash-tab-count" }, x.list.length),
              ),
            ),
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: () => openStatus(activeTab.status),
              className: "text-xs flex items-center gap-1",
              style: { color: "var(--accent)" },
            },
            "عرض الكل ",
            React.createElement(D, { name: "arrowRight", size: 12 }),
          ),
        ),
        activeTab.list.length === 0
          ? React.createElement(ae, {
              icon: activeTab.key === "settled" || activeTab.key === "open" ? "check" : "circleDot",
              title:
                "لا توجد مشاريع في هذا القسم",
              sub:
                activeTab.key === "new"
                  ? "أضف مشروعًا عند اتصال زبون"
                  : void 0,
            })
          : React.createElement(
              "div",
              { className: "grid sm:grid-cols-2 gap-2", key: activeTab.key },
              activeTab.list.slice(0, 6).map((u) => {
                const s = summaries.get(u.id);
                return React.createElement(
                  "button",
                  {
                    key: u.id,
                    type: "button",
                    onClick: () => v(u.id),
                    className:
                      "dash-row status-edge-" + __statusKey(u.status) + " flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-right",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "div",
                    { className: "min-w-0" },
                    React.createElement(
                      "div",
                      {
                        className: "text-sm font-medium truncate",
                        style: { color: "var(--text-strong)" },
                      },
                      u.customerName,
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-xs flex items-center gap-1 mt-0.5",
                        style: { color: "var(--text-muted)" },
                      },
                      React.createElement(D, { name: "mappin", size: 11 }),
                      " ",
                      u.location ||
                        "بدون موقع",
                      u.productType ? " \xB7 " + u.productType : "",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { className: "flex items-center gap-1.5 shrink-0" },
                    s && s.completed && s.remaining > 0 &&
                      React.createElement(
                        "span",
                        { className: "text-xs font-semibold", style: { color: "var(--danger)" } },
                        N(s.remaining),
                      ),
                    s && s.completed
                      ? React.createElement(SettleMark, { summary: s })
                      : React.createElement(StatusPill, { status: u.status }),
                  ),
                );
              }),
            ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-1 gap-3" },
        panel(
          null,
          React.createElement(
            "h3",
            {
              className: "font-semibold text-sm mb-3",
              style: { color: "var(--text-body)" },
            },
            "أحدث الفواتير",
          ),
          p.length === 0
            ? React.createElement(ae, {
                icon: "receipt",
                title:
                  "لا توجد فواتير مسجّلة بعد",
              })
            : React.createElement(
                "div",
                {
                  className: "flex flex-col divide-y",
                  style: { borderColor: "var(--divider)" },
                },
                p.map((u) =>
                  React.createElement(
                    "div",
                    {
                      key: u.id,
                      className: "dash-list-row flex items-center justify-between py-2.5",
                      style: { borderColor: "var(--divider)" },
                    },
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "div",
                        {
                          className: "text-sm",
                          style: { color: "var(--text-body)" },
                        },
                        u.supplierName || u.type,
                      ),
                      React.createElement(
                        "div",
                        {
                          className: "text-xs",
                          style: { color: "var(--text-muted)" },
                        },
                        u.type,
                        " \xB7 ",
                        u.date,
                      ),
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-sm font-semibold",
                        style: { color: "var(--text-strong)" },
                      },
                      N(u.amount),
                    ),
                  ),
                ),
              ),
        ),
      ),
    );
  }
  function Bt({ projects: e, income: inc = [], onOpen: a, onNew: t }) {
    const [r, i] = y(""),
      [d, b] = y(() => {
        try {
          const s = sessionStorage.getItem(__projectsFilterKey);
          if (s) {
            sessionStorage.removeItem(__projectsFilterKey);
            if (__projectFilterList.includes(s)) return s;
          }
        } catch (z) {}
        return "الكل";
      }),
      v = oe(r),
      o = e.filter((l) => {
        const c = (l.measurements || []).map((w) => w.workerName || ""),
          p = [l.customerName, l.location, ...c].map(oe),
          m = !v || p.some((w) => w.includes(v)),
          u = FD.projects.matchesProjectFilter(l, d, inc);
        return m && u;
      }).sort((x1, x2) => (x2.dateCreated || "").localeCompare(x1.dateCreated || "") || String(x2.id).localeCompare(String(x1.id))),
      pg = __usePaged(o, 12, r + "|" + d);
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              className: "text-xl font-bold",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            "المشاريع",
          ),
          React.createElement(
            "p",
            {
              className: "text-sm mt-0.5",
              style: { color: "var(--text-muted)" },
            },
            "إدارة الزبائن، البضاعة المرسلة، والمكاييل",
          ),
        ),
        React.createElement(
          K,
          { onClick: t },
          React.createElement(D, { name: "plus", size: 16 }),
          " مشروع جديد",
        ),
      ),
      React.createElement(
        "div",
        { className: "flex items-center gap-3 flex-wrap" },
        React.createElement(
          "div",
          { className: "relative flex-1 min-w-[180px]" },
          React.createElement(
            "span",
            {
              className: "absolute right-3 top-1/2 -translate-y-1/2",
              style: { color: "var(--text-muted)" },
            },
            React.createElement(D, { name: "search", size: 15 }),
          ),
          React.createElement("input", {
            value: r,
            onChange: (l) => i(l.target.value),
            placeholder:
              "بحث باسم الزبون أو الموقع أو العامل...",
            className:
              "w-full rounded-lg border pr-9 pl-3 py-2 text-sm outline-none",
            style: {
              background: "var(--input-bg)",
              borderColor: "var(--card-border)",
              color: "var(--text-strong)",
            },
          }),
        ),
        React.createElement(
          "div",
          { className: "flex gap-1.5 flex-wrap" },
          __projectFilterList.map((l) =>
            React.createElement(
              "button",
              {
                key: l,
                onClick: () => b(l),
                className: "text-xs px-3 py-2 rounded-lg border transition",
                style:
                  d === l
                    ? {
                        background: "var(--accent)",
                        borderColor: "var(--accent)",
                        color: "white",
                      }
                    : {
                        background: "var(--card-bg)",
                        borderColor: "var(--card-border)",
                        color: "var(--text-body)",
                      },
              },
              l,
            ),
          ),
        ),
      ),
      o.length === 0
        ? React.createElement(ae, {
            icon: "factory",
            title:
              "لا توجد مشاريع مطابقة",
            sub: "أضف مشروعًا جديدًا للبدء",
          })
        : React.createElement(React.Fragment, null, React.createElement(
            "div",
            { ref: pg.anchor, className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-3" },
            pg.items.map((l) => {
              const sm = FD.projects.projectSummary(l, inc),
                c = sm.cost;
              return React.createElement(
                "button",
                {
                  key: l.id,
                  type: "button",
                  onClick: () => a(l.id),
                  className:
                    "project-card status-edge-" + __statusKey(l.status) + (sm.completed ? (sm.settled ? " is-settled" : " is-unsettled") : "") + " text-right rounded-2xl border p-4 flex flex-col gap-3",
                  style: {
                    background: "var(--card-bg)",
                    borderColor: "var(--card-border)",
                  },
                },
                React.createElement(
                  "div",
                  { className: "flex items-start justify-between" },
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      {
                        className: "font-semibold",
                        style: { color: "var(--text-strong)" },
                      },
                      l.customerName,
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-xs flex items-center gap-1 mt-1",
                        style: { color: "var(--text-muted)" },
                      },
                      React.createElement(D, { name: "mappin", size: 11 }),
                      " ",
                      l.location ||
                        "بدون موقع",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { className: "flex flex-col items-end gap-1.5 shrink-0" },
                    React.createElement(StatusPill, { status: l.status }),
                    React.createElement(SettleMark, { summary: sm }),
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center justify-between text-xs pt-2 border-t",
                    style: {
                      color: "var(--text-muted)",
                      borderColor: "var(--divider)",
                    },
                  },
                  React.createElement("span", null, l.productType),
                  React.createElement(
                    "span",
                    null,
                    c > 0
                      ? N(c) + " إجمالي"
                      : l.dateCreated,
                    sm.completed && sm.remaining > 0
                      ? React.createElement(
                          "span",
                          { className: "card-remaining" },
                          " \xB7 باقي " + N(sm.remaining),
                        )
                      : null,
                  ),
                ),
              );
            }),
          ), React.createElement(Pager, { pg, unit: "مشروع" })),
    );
  }
  function Ge({
    items: e,
    value: a,
    onSelect: t,
    getLabel: r,
    getSearchText: i,
    placeholder: d,
    emptyText:
      b = "لا توجد نتائج مطابقة",
  }) {
    const [v, o] = y(""),
      [l, c] = y(!1),
      p = e.find((w) => w.id === a),
      m = oe(v),
      u = e.filter((w) => !m || oe(i(w)).includes(m));
    return React.createElement(
      "div",
      { className: "relative" },
      React.createElement(E, {
          "data-no-enter": "1",
        value: l ? v : p ? r(p) : "",
        placeholder: d,
        onFocus: () => {
          (c(!0), o(""));
        },
        onChange: (w) => {
          (o(w.target.value), c(!0));
        },
        onBlur: () => window.setTimeout(() => c(!1), 150),
      }),
      l &&
        React.createElement(
          "div",
          {
            className:
              "absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border shadow-lg",
            style: {
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            },
          },
          u.length === 0
            ? React.createElement(
                "div",
                {
                  className: "px-3 py-2 text-xs",
                  style: { color: "var(--text-muted)" },
                },
                b,
              )
            : u.map((w) =>
                React.createElement(
                  "button",
                  {
                    key: w.id,
                    type: "button",
                    onMouseDown: (x) => x.preventDefault(),
                    onClick: () => {
                      (t(w.id), o(""), c(!1));
                    },
                    className:
                      "w-full px-3 py-2 text-right text-sm border-b last:border-b-0",
                    style: {
                      color: "var(--text-body)",
                      borderColor: "var(--divider)",
                    },
                  },
                  r(w),
                ),
              ),
        ),
      p &&
        React.createElement(
          "button",
          {
            type: "button",
            onClick: () => {
              (t(null), o(""), c(!1));
            },
            className: "absolute left-2 top-1/2 -translate-y-1/2 text-xs",
            style: { color: "var(--text-muted)" },
          },
          "مسح",
        ),
    );
  }
  function yt({
    customers: e,
    customerId: a,
    customerName: t,
    onSelect: r,
    onCreateNew: i,
  }) {
    const [d, b] = y(!1),
      [v, o] = y(""),
      [l, c] = y("");
    return React.createElement(
      "div",
      { className: "flex flex-col gap-2" },
      !d &&
        React.createElement(Ge, {
          items: e,
          value: a,
          onSelect: r,
          placeholder:
            "ابحث باسم العميل أو الهاتف...",
          getLabel: (m) => m.name + (m.phone ? " — " + m.phone : ""),
          getSearchText: (m) => [m.name, m.phone].filter(Boolean).join(" "),
        }),
      !d &&
        React.createElement(
          "button",
          {
            type: "button",
            onClick: () => {
              (b(!0), o(""), c(""));
            },
            className: "text-xs self-start",
            style: { color: "var(--accent)" },
          },
          "+ إضافة عميل جديد",
        ),
      d &&
        React.createElement(
          "div",
          {
            className: "rounded-lg border p-2.5 flex flex-col gap-2",
            style: { borderColor: "var(--card-border)" },
            onKeyDown: (ev) => submitOnEnter(ev, "quick-customer"),
          },
          React.createElement(E, {
            placeholder:
              "اسم العميل الجديد",
            value: v,
            onChange: (m) => o(m.target.value),
          }),
          React.createElement(E, {
            placeholder:
              "رقم الهاتف (اختياري)",
            value: l,
            onChange: (m) => c(m.target.value),
          }),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(
              K,
              {
                onClick: () => {
                  if (!v.trim() || qe(e, v)) {
                    G(
                      "اسم العميل موجود مسبقًا أو غير صالح.",
                    );
                    return;
                  }
                  const m = {
                    id: ne(),
                    name: v.trim(),
                    phone: l.trim(),
                    notes: "",
                    transactions: [],
                  };
                  (i(m), b(!1));
                },
                disabled: !v.trim(),
                enter: "quick-customer",
              },
              React.createElement(D, { name: "plus", size: 14 }),
              " إضافة واختيار",
            ),
            React.createElement(
              he,
              { onClick: () => b(!1) },
              "إلغاء",
            ),
          ),
        ),
      !d &&
        t &&
        !a &&
        React.createElement(
          "div",
          { className: "text-xs", style: { color: "var(--text-muted)" } },
          "هذا المشروع مرتبط باسم قديم غير مسجّل كعميل بعد: \xAB",
          t,
          "\xBB — اختر عميلاً من القائمة أعلاه لربطه.",
        ),
    );
  }
  function qt({ onClose: e, onCreate: a, customers: t, upsert: r }) {
    const [i, d] = y(""),
      [b, v] = y(""),
      [o, l] = y(Z()),
      [c, p] = y(""),
      [m, u] = y(!0),
      [w, x] = y(Le()),
      [h, $] = y(""),
      [B, S] = y(""),
      [T, f] = y("تكس"),
      [O, C] = y(""),
      [q, F] = y(null),
      [__send, __busy] = __useLock(a),
      U = (n) => {
        (r("customers", n), F(n), d(n.id), b || v(n.phone || ""));
      },
      X = () => {
        const n = t.find((j) => j.id === i) || q;
        if (!n) return;
        if (c !== "" && !H(c)) {
          G(
            "مبلغ الدفعة الأولى يجب أن يكون موجبًا.",
          );
          return;
        }
        if (H(c)) {
          if (!w) {
            G(
              "اختر تاريخ الدفعة الأولى.",
            );
            return;
          }
          if (!o) {
            G(
              "اختر تاريخ إنشاء المشروع.",
            );
            return;
          }
          if (w < o) {
            G(
              "لا يمكن أن تسبق الدفعة تاريخ إنشاء المشروع.",
            );
            return;
          }
        }
        const k = H(c)
          ? {
              id: ne(),
              date: w,
              amount: Number(c),
              includeInIncome: m,
              description:
                h.trim() ||
                "دفعة عند إنشاء المشروع",
            }
          : null;
        __send({
          id: ne(),
          customerId: n.id,
          customerName: n.name,
          phone: b.trim() || n.phone || "",
          location: B.trim(),
          productType: T,
          status: "جديد",
          dateCreated: o,
          notes: O.trim(),
          items: [],
          measurements: [],
          payments: k ? [k] : [],
          completedAt: null,
        });
      };
    return React.createElement(
      ce,
      {
        title: "مشروع جديد",
        onClose: e,
      },
      React.createElement(
        "div",
        { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "project") },
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "العميل"),
          React.createElement(yt, {
            customers: t,
            customerId: i,
            onSelect: d,
            onCreateNew: U,
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "رقم هاتف خاص بهذا المشروع (اختياري)",
          ),
          React.createElement(E, {
            value: b,
            onChange: (n) => v(n.target.value),
            placeholder:
              "اتركه فارغًا لاستخدام هاتف العميل",
          }),
        ),
        React.createElement(
          "div",
          { className: "grid grid-cols-2 gap-3" },
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "تاريخ إنشاء المشروع",
            ),
            React.createElement(E, {
              type: "date",
              value: o,
              onChange: (n) => l(n.target.value),
            }),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "تاريخ ووقت الدفعة الأولى",
            ),
            React.createElement(E, {
              type: "datetime-local",
              value: w,
              onChange: (n) => x(n.target.value),
            }),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "الواصل من الزبون عند إنشاء المشروع (اختياري)",
          ),
          React.createElement(E, {
            type: "number",
            value: c,
            onChange: (n) => p(n.target.value),
            placeholder:
              "اتركه فارغًا إذا لم يدفع",
          }),
        ),
        H(c) &&
          React.createElement(
            "label",
            {
              className: "flex items-center gap-2 text-xs",
              style: { color: "var(--text-body)" },
            },
            React.createElement("input", {
              type: "checkbox",
              checked: m,
              onChange: (n) => u(n.target.checked),
            }),
            " احتساب الدفعة ضمن الواردات",
          ),
        H(c) &&
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "ملاحظة الدفعة (اختياري)",
            ),
            React.createElement(E, {
              value: h,
              onChange: (n) => $(n.target.value),
            }),
          ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "موقع المشروع",
          ),
          React.createElement(E, {
            value: B,
            onChange: (n) => S(n.target.value),
            placeholder:
              "الحي / المنطقة",
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "نوع المنتج المطلوب",
          ),
          React.createElement(
            me,
            { value: T, onChange: (n) => f(n.target.value) },
            bt.map((n) => React.createElement("option", { key: n }, n)),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "ملاحظات (اختياري)",
          ),
          React.createElement("textarea", {
            value: O,
            onChange: (n) => C(n.target.value),
            rows: 2,
            className:
              "w-full rounded-lg border px-3 py-2 text-sm outline-none",
            style: {
              background: "var(--input-bg)",
              borderColor: "var(--card-border)",
              color: "var(--text-strong)",
            },
          }),
        ),
        React.createElement(
          K,
          { onClick: X, full: !0, disabled: !i || __busy, enter: "project" },
          React.createElement(D, { name: "plus", size: 16 }),
          " إنشاء المشروع",
        ),
      ),
    );
  }
  /* فتح نافذة الطباعة: تنتظر الخط والشعار (بحد أقصى) ثم تطبع مرة واحدة. */
  function __openPrint(html, what) {
    if (!html) return G("تعذر تجهيز " + what + ".");
    const v = window.open("", "_blank", "width=1000,height=1000");
    if (!v) return G("يرجى السماح بالنوافذ المنبثقة لطباعة " + what + ".");
    (v.document.open(), v.document.write(html), v.document.close());
    let printed = !1;
    const go = () => {
        if (printed || v.closed) return;
        printed = !0;
        try { (v.focus(), v.print()); } catch (z) { console.error("Print failed:", z); }
      },
      ready = () => {
        const f = v.document.fonts;
        f && f.ready ? f.ready.then(go, go) : go();
      };
    v.document.readyState === "complete" ? ready() : (v.onload = ready);
    window.setTimeout(go, 3000);
  }
  const __logoUrl = () => __brand.logo || new URL(FD.company.DEFAULT_LOGO, window.location.href).href,
    __reports = () => window.FactoryReports || {};
  function Ot(e, a = []) {
    const t = Ce(e, a),
      r = Math.max(0, __r3(t.cost - t.waived)),
      i = Math.max(0, t.remaining),
      d = t.settled || (r > 0 && i === 0 && t.surplus === 0),
      R = __reports();
    __openPrint(
      R.createProjectInvoiceHtml &&
        R.createProjectInvoiceHtml({
          project: e,
          summary: t,
          net: r,
          netWords: St(r),
          statusLabel: t.surplus > 0 ? "خالص — رصيد للزبون" : d ? "خالص" : "غير خالص",
          isSettled: d || t.surplus > 0,
          items: (e.measurements || []).flatMap((h) =>
            (h.entries || []).map((k) => ({
              label: k.label || k.name || "بند قياس نهائي",
              quantity: Number(k.quantity || 0),
              unitPrice: Number(k.unitPrice || 0),
              total: Number(k.total || k.totalAmount || 0),
            })),
          ),
          invoiceNumber: FD.invoiceNumber.formatInvoiceNumber(e.invoiceSerial) || "—",
          today: Z(),
          companyName: __brand.name, companyDesc: __brand.desc,
          address: "ليبيا - طرابلس - عين زارة - بجانب شيل البرقان",
          contacts: [["عبدو", "0913551514"], ["محمد", "0925881514"], ["محمد", "0935001514"]],
          logoUrl: __logoUrl(),
        }),
      "الفاتورة",
    );
  }
  function Rt(
    e,
    a,
    { invoices: t = [], projects: r = [], income: i = [] } = {},
  ) {
    const d = e === "supplier",
      b = (f, O) => (f.date || "").localeCompare(O.date || ""),
      v = (f, O = "") => `<td${O ? ` class="${O}"` : ""}>${f}</td>`,
      o = (f, O, C) =>
        `<table><thead><tr>${f.map((q) => `<th>${q}</th>`).join("")}</tr></thead><tbody>${O.length ? O.join("") : `<tr><td colspan="${f.length}" class="empty">${C}</td></tr>`}</tbody></table>`,
      l = (f, O) => `<h3 class="sec">${f}</h3>${O}`,
      c = (f, O, C = "") =>
        `<div class="sum-row ${C}"><span>${f}</span><strong>${O}</strong></div>`;
    let p = "",
      m = "",
      u = 0,
      w = !1;
    if (d) {
      const f = Se(a, t),
        O = [...(a.transactions || [])].sort(b),
        C = new Set(f.rows.map((X) => X.invoice.debtTransactionId)),
        q = O.filter((X) => X.supplierPayment),
        F = O.filter((X) => !X.supplierPayment && !C.has(X.id));
      ((p += l(
        "الفواتير الآجلة",
        o(
          [
            "التاريخ",
            "رقم الفاتورة",
            "النوع",
            "المبلغ",
            "المسدد",
            "المتبقي",
          ],
          f.rows.map(
            (X) =>
              `<tr>${v(Y(X.invoice.date || ""))}${v(Y(X.invoice.invoiceNumber || "—"))}${v(Y(X.invoice.type || ""))}${v(N(X.invoice.amount))}${v(N(X.paid), "good")}${v(X.remaining ? N(X.remaining) : "مسددة", X.remaining ? "bad" : "good")}</tr>`,
          ),
          "لا توجد فواتير آجلة",
        ),
      )),
        (p += l(
          "دفعات السداد",
          o(
            [
              "التاريخ",
              "البيان",
              "المبلغ",
            ],
            q.map(
              (X) =>
                `<tr>${v(Y(X.date || ""))}${v(Y(X.note || "سداد"), "name")}${v(N(X.amount), "good")}</tr>`,
            ),
            "لا توجد دفعات سداد",
          ),
        )),
        F.length &&
          (p += l(
            "حركات يدوية",
            o(
              [
                "التاريخ",
                "البيان",
                "النوع",
                "المبلغ",
              ],
              F.map(
                (X) =>
                  `<tr>${v(Y(X.date || ""))}${v(Y(X.note || ""), "name")}${v(X.type === "debit" ? "زيادة علينا" : "رصيد لنا / تسوية")}${v(N(X.amount), X.type === "debit" ? "bad" : "good")}</tr>`,
              ),
              "",
            ),
          )));
      const U = f.invoiceDebt + f.manualBalance - f.paymentExcess;
      ((u = Math.abs(U)),
        (w = U <= 0),
        (m =
          U > 0
            ? "المستحق للمورد (علينا)"
            : U < 0
              ? "رصيد لنا عند المورد"
              : "الرصيد"),
        (p += `<div class="summary">${c("إجمالي الفواتير الآجلة", N(f.totalInvoices))}${c("المسدد من الفواتير", N(f.invoicePaid), "good")}${c("المتبقي من الفواتير", N(f.invoiceDebt))}${c("حركات يدوية (علينا)", N(f.manualBalance))}${f.paymentExcess > 0 ? c("دفعات زائدة (رصيد لنا)", N(f.paymentExcess), "good") : ""}${c(m, N(u), "main")}</div>`));
    } else {
      const f = [...(a.transactions || [])].sort(b);
      let O = 0;
      const C = f.map(
          (g) => (
            (O +=
              g.type === "debit"
                ? Number(g.amount || 0)
                : -Number(g.amount || 0)),
            `<tr>${v(Y(g.date || ""))}${v(Y(g.note || (g.type === "debit" ? "زيادة دين" : "تسديد")), "name")}${v(g.type === "debit" ? N(g.amount) : "", "bad")}${v(g.type === "credit" ? N(g.amount) : "", "good")}${v(N(O))}</tr>`
          ),
        ),
        q = we(a),
        F = r.map((g) => ({ p: g, m: Ce(g, i) })),
        U = F.reduce((g, A) => __r3(g + A.m.remaining), 0),
        X = F.reduce((g, A) => __r3(g + A.m.surplus), 0),
        n = F.map(
          ({ p: g, m: A }) =>
            `<tr>${v(Y(g.location || "بدون موقع"), "name")}${v(Y(g.status || ""))}${v(N(A.cost))}${v(A.waived ? N(A.waived) : "—")}${v(N(A.paid), "good")}${v(A.remaining ? "باقي " + N(A.remaining) : A.surplus ? "رصيد له " + N(A.surplus) : A.advance ? "دفعة مقدمة " + N(A.advance) : A.settled ? "خالص" : "بانتظار الكيل", A.remaining ? "bad" : "good")}</tr>`,
        ),
        k = F.flatMap(({ p: g }) => $e(g, i).map((A) => ({ ...A, project: g })))
          .sort(b)
          .map(
            (g) =>
              `<tr>${v(Y(g.date || ""))}${v(Y(g.project.location || g.project.customerName || ""), "name")}${v(Y(g.description || "دفعة"))}${v(N(g.amount), "good")}</tr>`,
          ),
        j = We(a, i),
        I = j.reduce((g, A) => __r3(g + Number(A.amount || 0)), 0),
        M = j.map(
          (g) =>
            `<tr>${v(Y(g.date || ""))}${v(Y(g.description || "دفعة"), "name")}${v(N(g.amount), "good")}</tr>`,
        );
      ((p += l(
        "حركات الحساب اليدوية",
        o(
          [
            "التاريخ",
            "البيان",
            "عليه",
            "له",
            "الرصيد",
          ],
          C,
          "لا توجد حركات يدوية",
        ),
      )),
        (p += l(
          "المشاريع",
          o(
            [
              "الموقع",
              "الحالة",
              "التكلفة",
              "الخصم",
              "الواصل",
              "الموقف",
            ],
            n,
            "لا توجد مشاريع مرتبطة",
          ),
        )),
        (p += l(
          "دفعات المشاريع",
          o(
            [
              "التاريخ",
              "المشروع",
              "البيان",
              "المبلغ",
            ],
            k,
            "لا توجد دفعات على المشاريع",
          ),
        )),
        (p += l(
          "دفعات مباشرة (بدون مشروع)",
          o(
            [
              "التاريخ",
              "البيان",
              "المبلغ",
            ],
            M,
            "لا توجد دفعات مباشرة",
          ),
        )));
      const s = q + U - X - I;
      ((u = Math.abs(s)),
        (w = s <= 0),
        (m =
          s > 0
            ? "المستحق على الزبون"
            : s < 0
              ? "رصيد للزبون"
              : "الرصيد"),
        (p += `<div class="summary">${c("الرصيد اليدوي", N(q))}${c("باقي المشاريع", N(U))}${X > 0 ? c("رصيد فائض مشاريع مكتملة (−)", N(X), "good") : ""}${I > 0 ? c("دفعات مباشرة (−)", N(I), "good") : ""}${c(m, N(u), "main")}</div>`));
    }
    const x =
        (d
          ? "كشف حساب مورّد"
          : "كشف حساب زبون") +
        " - " +
        (a.name || ""),
      h = __logoUrl();
    const B = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${Y(x)}</title>${(__reports().base || {}).FONT || ""}<style>
    @page{size:A4 portrait;margin:10mm}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    :root{--ink:#17212b;--muted:#64727d;--brand:#125b5f;--brand-dark:#0b3e42;--gold:#d8a84e;--line:#dce6e7;--soft:#f1f7f6}
    body{margin:0;background:#eef2f1;color:var(--ink);font-family:'Cairo',Arial,Tahoma,sans-serif;font-size:12px}
    .page{width:210mm;margin:0 auto;background:#fff;padding:8mm 12mm 10mm}
    .topline{height:5mm;margin:-8mm -12mm 6mm;background:linear-gradient(90deg,var(--brand-dark),var(--brand),var(--gold))}
    .header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:8px;border-bottom:1px solid var(--line)}
    .identity{display:flex;align-items:center;gap:12px}
    .logo{width:54px;height:54px;border-radius:12px;object-fit:contain}
    .company{font-size:19px;font-weight:800;color:var(--brand-dark)}
    .subtitle{font-size:11px;color:var(--muted);font-weight:600}
    .address{font-size:10px;color:var(--muted);margin-top:3px}
    .meta{font-size:11px;color:var(--muted);text-align:left}
    .meta b{color:var(--brand-dark)}
    .title-row{display:flex;align-items:center;justify-content:space-between;margin:10px 0 6px}
    .title{font-size:19px;font-weight:800;color:var(--brand-dark);margin:0}
    .badge{border-radius:999px;background:var(--brand);color:#fff;padding:5px 14px;font-size:10px;font-weight:700}
    .party{border:1px solid var(--line);border-radius:12px;padding:7px 12px;background:var(--soft);display:flex;gap:24px;flex-wrap:wrap}
    .party span{color:var(--muted);font-size:10px;display:block}
    .party strong{font-size:13px}
    .sec{font-size:13px;color:var(--brand-dark);margin:12px 0 5px}
    table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
    th{background:var(--brand-dark);color:#fff;padding:6px 5px;font-size:10.5px}
    td{padding:5px;border-top:1px solid var(--line);text-align:center;font-size:11px}
    td.name{text-align:right}
    td.empty{color:var(--muted);padding:12px}
    td.good{color:#267044;font-weight:700}td.bad{color:#a04336;font-weight:700}
    tbody tr:nth-child(even) td{background:#f8fbfa}
    tr{page-break-inside:avoid}
    .summary{margin:14px 0 0 auto;width:62%;border:1px solid var(--line);border-radius:12px;overflow:hidden;page-break-inside:avoid}
    .sum-row{display:flex;justify-content:space-between;padding:6px 11px;font-size:11px}
    .sum-row+.sum-row{border-top:1px solid var(--line)}
    .sum-row.good{color:#267044}
    .sum-row.main{background:${w ? "#267044" : "#a04336"};color:#fff;font-size:13px;font-weight:800}
    .words{margin-top:8px;font-size:11px;font-weight:700;color:var(--ink)}
    .signatures{display:grid;grid-template-columns:1fr 1fr;gap:45px;margin:22px 20px 0;text-align:center;color:var(--muted);font-size:10px;page-break-inside:avoid}
    .signature-line{border-top:1px solid #9daeb0;margin-top:20px;padding-top:4px}
    .footer{margin-top:14px;padding:7px;background:var(--brand-dark);color:#fff;text-align:center;font-size:10.5px;font-weight:700;border-radius:8px}
    @media print{body{background:#fff}.page{margin:0;width:auto;padding:0}.topline{margin:0 0 6mm}}
  </style></head><body><main class="page"><div class="topline"></div>
    <header class="header"><div class="identity"><img class="logo" onerror="this.style.display='none'" src="${h}" alt="" /><div><div class="company">${Y(__brand.name)}</div>${__brand.desc ? `<div class="subtitle">${Y(__brand.desc)}</div>` : ""}<div class="address">ليبيا - طرابلس - عين زارة - بجانب شيل البرقان</div></div></div><div class="meta">تاريخ الكشف<br><b>${Z()}</b></div></header>
    <div class="title-row"><h1 class="title">${d ? "كشف حساب مورّد" : "كشف حساب زبون"}</h1><span class="badge">${m}: ${N(u)} دينار</span></div>
    <div class="party"><div><span>${d ? "اسم المورّد" : "اسم الزبون"}</span><strong>${Y(a.name || "")}</strong></div>${a.phone ? `<div><span>الهاتف</span><strong>${Y(a.phone)}</strong></div>` : ""}</div>
    ${p}
    <div class="words">${m}: ${Y(Fe(u))} دينار ليبي فقط لا غير</div>
    <div class="signatures"><div><div class="signature-line">توقيع المحاسب</div></div><div><div class="signature-line">توقيع ${d ? "المورّد" : "الزبون"}</div></div></div>
    <div class="footer">${Y(__brand.name)}</div>
  </main></body></html>`;
    __openPrint(B, "الكشف");
  }
  function Xt({ month: e, projects: a = [], invoices: t = [], expenses: r = [], income: i = [], customers: d = [], suppliers: b = [] }) {
    const inc = Ie(a, i),
      prev = __shiftMonth(e, -1),
      of = (list, mo) => list.filter((F) => re(F.date) === mo),
      sum = (list) => list.reduce((F, U) => __r3(F + Number(U.amount || 0)), 0),
      totals = (mo) => {
        const income = sum(of(inc, mo)), expenses = sum(of(r, mo)), paidInvoices = He(t, b, mo);
        return { income, expenses, invoices: sum(of(t, mo)), paidInvoices, net: __r3(income - expenses - paidInvoices) };
      },
      ranked = (list) => list.filter((F) => F.total > 0).sort((F, U) => U.total - F.total),
      R = __reports();
    __openPrint(
      R.createMonthlyReportHtml &&
        R.createMonthlyReportHtml({
          monthLabel: __monthLabel(e),
          prevLabel: __monthLabel(prev).split(" ")[0],
          current: totals(e),
          previous: totals(prev),
          incomeCount: of(inc, e).length,
          expenses: of(r, e),
          invoices: of(t, e),
          customers: ranked(d.map((F) => ({ name: F.name, total: Oe(F, a, i).total }))),
          suppliers: ranked(b.map((F) => ({ name: F.name, total: Se(F, t).owed }))),
          companyName: __brand.name, companyDesc: __brand.desc,
          logoUrl: __logoUrl(),
          generatedAt: ut(Le()),
        }),
      "التقرير الشهري",
    );
  }
  function annualReportPrint({ year: e, invoices: a = [], expenses: t = [], income: r = [], suppliers: i = [] }) {
    const R = __reports(),
      F = window.FactoryFinance;
    __openPrint(
      R.createAnnualReportHtml &&
        F &&
        R.createAnnualReportHtml({
          year: e,
          rows: F.buildAnnualRows({ year: e, invoices: a, expenses: t, income: r, suppliers: i }),
          companyName: __brand.name, companyDesc: __brand.desc,
          logoUrl: __logoUrl(),
          generatedAt: ut(Le()),
        }),
      "التقرير السنوي",
    );
  }
  function Ut({ remaining: e, waived: a, onApply: t, onReset: r }) {
    const [i, d] = y(""),
      [b, v] = y("");
    if (e <= 0 && a <= 0) return null;
    const o = () => {
      if (!H(i) || Number(i) > e) {
        G(
          "أدخل مبلغًا موجبًا لا يتجاوز الباقي.",
        );
        return;
      }
      (t(Number(i), b.trim()), d(""), v(""));
    };
    return React.createElement(
      "div",
      {
        className: "rounded-xl border p-3 flex flex-col gap-2",
        style: { borderColor: "var(--card-border)" },
      },
      React.createElement(
        "div",
        {
          className: "text-sm font-medium",
          style: { color: "var(--text-body)" },
        },
        "التغاضي عن جزء من المبلغ",
      ),
      e > 0 &&
        React.createElement(
          React.Fragment,
          null,
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(E, {
              type: "number",
              placeholder: `المبلغ (الباقي ${N(e)})`,
              value: i,
              onChange: (l) => d(l.target.value),
            }),
            React.createElement(E, {
              placeholder:
                "سبب (اختياري)",
              value: b,
              onChange: (l) => v(l.target.value),
            }),
          ),
          React.createElement(
            "div",
            { className: "flex gap-2 flex-wrap" },
            React.createElement(
              he,
              { onClick: o },
              "تغاضي عن المبلغ",
            ),
            React.createElement(
              he,
              { onClick: () => d(String(e)) },
              "كامل الباقي",
            ),
          ),
        ),
      a > 0 &&
        React.createElement(
          "div",
          {
            className: "flex items-center justify-between text-xs",
            style: { color: "var(--text-muted)" },
          },
          React.createElement(
            "span",
            null,
            "إجمالي المتغاضى عنه: ",
            N(a),
          ),
          React.createElement(
            "button",
            { onClick: r, style: { color: "var(--danger)" } },
            "إلغاء التغاضي",
          ),
        ),
    );
  }
  function Qt({
    project: e,
    onClose: a,
    onSave: t,
    onDelete: r,
    onDeletePayment: i,
    onAddPayment: d,
    customers: b,
    upsertCustomer: v,
    income: o = [],
    fetchChanges: __fetchChanges,
  }) {
    const [l, c] = y("info"),
      [p, m] = y(e),
      [u, w] = y(!1),
      [x, h] = y(null),
      $ = ye(null),
      B = ye(null),
      /* النسخة التي بُنيت عليها تعديلات هذه النافذة؛ يُدمج عليها كل ما يصل من جهاز آخر */
      __base = ye(e),
      __tok = ye({}),
      __optsRef = ye(void 0),
      __save = ye(t);
    __save.current = t;
    be(() => {
      const old = __base.current;
      if (old === e) return;
      __base.current = e;
      m((cur) => FD.merge.merge(old, cur, e));
      if (B.current) B.current = FD.merge.merge(old, B.current, e);
    }, [e]);
    const __delBlock = FD.projects.projectDeleteBlockers(p, o);
    const S = () => {
        ($.current && clearTimeout($.current),
          ($.current = null),
          (B.current = null),
          (__optsRef.current = void 0),
          SAVE.setDirty(__tok.current, !1));
      },
      T = () => {
        const s = B.current,
          g = __optsRef.current;
        (S(), s && __save.current({ ...s, __base: __base.current }, g));
      },
      __flush = ye(T);
    __flush.current = T;
    be(() => {
      /* إخفاء الصفحة أو الانتقال لتطبيق آخر في الهاتف: أرسل ما كُتب فورًا */
      const s = () => document.hidden && __flush.current();
      document.addEventListener("visibilitychange", s);
      return () => (document.removeEventListener("visibilitychange", s), __flush.current(), SAVE.setDraft(__tok.current, !1));
    }, []);
    /* الكتابة في الحقول تنتظر 0.65 ثانية ثم تُحفظ. مع opts (كيل، بضاعة، زر) يُحفظ فورًا. */
    const f = (s, opts) => {
        const g = { ...(B.current || p), ...s };
        (m(g), (B.current = g), $.current && clearTimeout($.current));
        if (opts) {
          __optsRef.current = opts;
          return T();
        }
        (SAVE.setDirty(__tok.current, !0), ($.current = setTimeout(() => __flush.current(), 650)));
      },
      __mayLeave = () => !SAVE.hasDraft() || (window.confirm("كتبت كيلًا ولم تضغط «حفظ الكيل». هل تريد تركه؟") && (SAVE.clearDrafts(), !0)),
      O = () => {
        if (!__mayLeave()) return;
        (T(), a());
      },
      C = () => {
        (S(), r());
      },
      q = Ce(p, o),
      F = $e(p, o),
      U = (s) => {
        const g = { ...p, payments: [s, ...(p.payments || [])] };
        (S(), m(g), d({ ...g, __base: __base.current }, s));
      },
      X = (s) => {
        const g = s.paymentId || s.id,
          A = {
            ...p,
            payments: (p.payments || []).filter(
              (W) => (W.paymentId || W.id) !== g,
            ),
          };
        (S(), m(A), i(s, { ...A, __base: __base.current }), h(null));
      },
      n = (s, g) =>
        f({
          waivedAmount: Math.min(q.cost, Number(p.waivedAmount || 0) + s),
          waiveNote: g || p.waiveNote || "",
        }, {}),
      k =
        q.remaining > 0
          ? "الباقي"
          : q.surplus > 0
            ? "رصيد للزبون"
            : q.advance > 0
              ? "مقدّم زائد"
              : "الحالة",
      j =
        q.remaining > 0
          ? N(q.remaining)
          : q.surplus > 0
            ? N(q.surplus)
            : q.advance > 0
              ? N(q.advance)
              : q.settled
                ? "خالص"
                : "بانتظار الكيل",
      I = q.remaining > 0 ? "var(--danger)" : "var(--success)",
      M = q.remaining > 0 ? "var(--warn-bg)" : "var(--good-bg)";
    return React.createElement(
      ce,
      {
        title: `مشروع — ${p.customerName}`,
        onClose: O,
        wide: !0,
        status: !0,
      },
      React.createElement(
        "div",
        { className: "flex items-center gap-1.5 mb-4 flex-wrap" },
        [
          {
            k: "info",
            l: "المعلومات",
            icon: "user",
          },
          {
            k: "items",
            l: "المنتجات المرسلة",
            icon: "truck",
          },
          {
            k: "measure",
            l: "المكاييل",
            icon: "ruler",
          },
          {
            k: "log",
            l: "السجل",
            icon: "rotate",
          },
        ].map((s) =>
          React.createElement(
            "button",
            {
              key: s.k,
              onClick: () => s.k !== l && __mayLeave() && c(s.k),
              className:
                "text-xs px-3 py-2 rounded-lg border flex items-center gap-1.5 transition",
              style:
                l === s.k
                  ? {
                      background: "var(--accent)",
                      borderColor: "var(--accent)",
                      color: "white",
                    }
                  : {
                      background: "var(--card-bg)",
                      borderColor: "var(--card-border)",
                      color: "var(--text-body)",
                    },
            },
            React.createElement(D, { name: s.icon, size: 13 }),
            " ",
            s.l,
          ),
        ),
      ),
      l === "info" &&
        React.createElement(
          "div",
          { className: "flex flex-col gap-3" },
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "العميل",
            ),
            React.createElement(yt, {
              customers: b,
              customerId: p.customerId,
              customerName: p.customerName,
              onSelect: (s) => {
                const g = b.find((A) => A.id === s);
                f({ customerId: s, customerName: g ? g.name : p.customerName });
              },
              onCreateNew: (s) => {
                (v(s), f({ customerId: s.id, customerName: s.name }));
              },
            }),
          ),
          React.createElement(
            "div",
            { className: "grid sm:grid-cols-2 gap-3" },
            React.createElement(
              "div",
              null,
              React.createElement(
                R,
                null,
                "رقم الهاتف لهذا المشروع",
              ),
              React.createElement(E, {
                value: p.phone,
                onChange: (s) => f({ phone: s.target.value }),
              }),
            ),
            React.createElement(
              "div",
              null,
              React.createElement(
                R,
                null,
                "الموقع",
              ),
              React.createElement(E, {
                value: p.location,
                onChange: (s) => f({ location: s.target.value }),
              }),
            ),
            React.createElement(
              "div",
              null,
              React.createElement(
                R,
                null,
                "نوع المنتج",
              ),
              React.createElement(
                me,
                {
                  value: p.productType,
                  onChange: (s) => f({ productType: s.target.value }),
                },
                bt.map((s) => React.createElement("option", { key: s }, s)),
              ),
            ),
            React.createElement(
              "div",
              null,
              React.createElement(
                R,
                null,
                "تاريخ الإنشاء",
              ),
              React.createElement(E, {
                type: "date",
                value: p.dateCreated || "",
                onChange: (s) => f({ dateCreated: s.target.value }),
              }),
            ),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "الحالة",
            ),
            React.createElement(
              me,
              {
                value: p.status,
                onChange: (s) =>
                  f({
                    status: s.target.value,
                    completedAt:
                      s.target.value === "مكتمل"
                        ? p.completedAt || Z()
                        : null,
                  }),
              },
              ft.map((s) => React.createElement("option", { key: s }, s)),
            ),
            React.createElement(
              "div",
              {
                className: "text-xs mt-1",
                style: { color: "var(--text-muted)" },
              },
              "تتحدّث هذه الحالة تلقائيًا: \xABقيد التنفيذ\xBB عند أول حركة بضاعة، و\xABمكتمل\xBB عند أول كيل — ويمكنك تعديلها يدويًا عند الحاجة.",
            ),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "ملاحظات",
            ),
            React.createElement("textarea", {
              value: p.notes,
              onChange: (s) => f({ notes: s.target.value }),
              rows: 2,
              className:
                "w-full rounded-lg border px-3 py-2 text-sm outline-none",
              style: {
                background: "var(--input-bg)",
                borderColor: "var(--card-border)",
                color: "var(--text-strong)",
              },
            }),
          ),
          React.createElement(
            "div",
            { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm mt-1" },
            React.createElement(
              "div",
              {
                className: "rounded-xl p-3",
                style: { background: "var(--divider)" },
              },
              React.createElement(
                "div",
                { className: "text-xs", style: { color: "var(--text-muted)" } },
                "التكلفة الإجمالية",
              ),
              React.createElement(
                "div",
                {
                  className: "font-bold mt-1",
                  style: { color: "var(--text-strong)" },
                },
                N(q.cost),
              ),
            ),
            React.createElement(
              "div",
              {
                className: "rounded-xl p-3",
                style: { background: "var(--good-bg)" },
              },
              React.createElement(
                "div",
                { className: "text-xs", style: { color: "var(--text-muted)" } },
                "الواصل",
              ),
              React.createElement(
                "div",
                {
                  className: "font-bold mt-1",
                  style: { color: "var(--success)" },
                },
                N(q.paid),
              ),
            ),
            q.waived > 0 &&
              React.createElement(
                "div",
                {
                  className: "rounded-xl p-3",
                  style: { background: "var(--divider)" },
                },
                React.createElement(
                  "div",
                  {
                    className: "text-xs",
                    style: { color: "var(--text-muted)" },
                  },
                  "متغاضى عنه",
                ),
                React.createElement(
                  "div",
                  {
                    className: "font-bold mt-1",
                    style: { color: "var(--text-strong)" },
                  },
                  N(q.waived),
                ),
              ),
            React.createElement(
              "div",
              { className: "rounded-xl p-3", style: { background: M } },
              React.createElement(
                "div",
                { className: "text-xs", style: { color: "var(--text-muted)" } },
                k,
              ),
              React.createElement(
                "div",
                { className: "font-bold mt-1", style: { color: I } },
                j,
              ),
            ),
          ),
          React.createElement(
            "div",
            {
              className: "rounded-xl border p-3 flex flex-col gap-2",
              style: { borderColor: "var(--card-border)" },
            },
            React.createElement(
              "div",
              {
                className: "text-sm font-medium",
                style: { color: "var(--text-body)" },
              },
              "دفعات المشروع",
            ),
            F.length === 0
              ? React.createElement(
                  "div",
                  {
                    className: "text-xs",
                    style: { color: "var(--text-muted)" },
                  },
                  "لا توجد دفعات مسجّلة لهذا المشروع.",
                )
              : F.map((s) => {
                  const g = s.paymentId || s.id;
                  return React.createElement(
                    "div",
                    {
                      key: g,
                      className:
                        "flex items-center justify-between gap-2 py-2 border-b last:border-b-0",
                      style: { borderColor: "var(--divider)" },
                    },
                    React.createElement(
                      "div",
                      { className: "min-w-0" },
                      React.createElement(
                        "div",
                        {
                          className: "text-sm font-medium",
                          style: { color: "var(--text-body)" },
                        },
                        N(s.amount),
                      ),
                      React.createElement(
                        "div",
                        {
                          className: "text-xs",
                          style: { color: "var(--text-muted)" },
                        },
                        s.date ||
                          "بدون تاريخ",
                        s.description ? " \xB7 " + s.description : "",
                      ),
                    ),
                    React.createElement(
                      "div",
                      { className: "flex items-center gap-2 shrink-0" },
                      s.includeInIncome === !1
                        ? React.createElement(
                            se,
                            { bg: "var(--divider)", fg: "var(--text-muted)" },
                            "غير محتسب كـوارد",
                          )
                        : React.createElement(
                            se,
                            { bg: "var(--good-bg)", fg: "var(--success)" },
                            "محتسب كـوارد",
                          ),
                      x === g
                        ? React.createElement(ge, {
                            label:
                              "حذف الدفعة؟",
                            onConfirm: () => X(s),
                            onCancel: () => h(null),
                          })
                        : React.createElement(
                            "button",
                            {
                              onClick: () => h(g),
                              className: "text-xs flex items-center gap-1",
                              style: { color: "var(--danger)" },
                            },
                            React.createElement(D, { name: "trash", size: 13 }),
                            " حذف",
                          ),
                    ),
                  );
                }),
          ),
          React.createElement(
            "div",
            { className: "flex gap-2 items-center flex-wrap" },
            FD.invoiceNumber.formatInvoiceNumber(p.invoiceSerial) &&
              React.createElement("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, "رقم الفاتورة: " + FD.invoiceNumber.formatInvoiceNumber(p.invoiceSerial)),
            React.createElement(
              he,
              { onClick: () => Ot(p, o), tone: "invoice" },
              React.createElement(D, { name: "printer", size: 14 }),
              " طباعة فاتورة القياس",
            ),
          ),
          p.status !== "مكتمل" &&
            React.createElement(
              K,
              {
                full: !0,
                onClick: () =>
                  f({
                    status: "مكتمل",
                    completedAt: Z(),
                  }, {}),
              },
              React.createElement(D, { name: "check", size: 16 }),
              " إنهاء المشروع يدويًا",
            ),
          React.createElement(Jt, { project: p, onAdd: U }),
          React.createElement(Ut, {
            remaining: q.remaining,
            waived: q.waived,
            onApply: n,
            onReset: () => f({ waivedAmount: 0, waiveNote: "" }, { undo: "أُلغي التغاضي" }),
          }),
          React.createElement(
            "div",
            {
              className: "pt-3 border-t flex justify-end",
              style: { borderColor: "var(--card-border)" },
            },
            __delBlock.length
              ? React.createElement(
                  "div",
                  { className: "text-xs text-right", style: { color: "var(--danger)" } },
                  "لا يمكن حذف هذا المشروع لأن فيه: " + __delBlock.join("، ") + ". احذف الدفعات أولًا (كل واحدة بتأكيدها) إن كان الحذف مقصودًا.",
                )
              : u
              ? React.createElement(ge, {
                  label:
                    "حذف المشروع نهائيًا؟",
                  onConfirm: C,
                  onCancel: () => w(!1),
                })
              : React.createElement(
                  "button",
                  {
                    onClick: () => w(!0),
                    className: "text-xs flex items-center gap-1",
                    style: { color: "var(--danger)" },
                  },
                  React.createElement(D, { name: "trash", size: 13 }),
                  " حذف المشروع",
                ),
          ),
        ),
      l === "items" && React.createElement(Vt, { project: p, update: f }),
      l === "measure" && React.createElement(Gt, { project: p, update: f }),
      l === "log" && React.createElement(__Changes.RecordChanges, { fetchChanges: __fetchChanges, collection: "projects", recordId: p.id }),
    );
  }
  function Jt({ project: e, onAdd: a }) {
    const [t, r] = y(""),
      [i, d] = y(""),
      [b, v] = y(Le()),
      [o, l] = y(!0);
    return React.createElement(
      "div",
      {
        className: "rounded-xl border p-3 flex flex-col gap-2",
        style: { borderColor: "var(--card-border)" },
        onKeyDown: (ev) => submitOnEnter(ev, "project-payment"),
      },
      React.createElement(
        "div",
        {
          className: "text-sm font-medium flex items-center gap-1.5",
          style: { color: "var(--text-body)" },
        },
        React.createElement(D, { name: "wallet", size: 14 }),
        " تسجيل وارد من الزبون",
      ),
      React.createElement(
        "div",
        { className: "flex gap-2" },
        React.createElement(E, {
          type: "number",
          placeholder:
            "المبلغ المستلم",
          value: t,
          onChange: (p) => r(p.target.value),
        }),
        React.createElement(E, {
          placeholder:
            "ملاحظة (اختياري)",
          value: i,
          onChange: (p) => d(p.target.value),
        }),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "التاريخ والساعة",
        ),
        React.createElement(E, {
          type: "datetime-local",
          value: b,
          onChange: (p) => v(p.target.value),
        }),
      ),
      React.createElement(
        "label",
        {
          className: "flex items-center gap-2 text-xs",
          style: { color: "var(--text-body)" },
        },
        React.createElement("input", {
          type: "checkbox",
          checked: o,
          onChange: (p) => l(p.target.checked),
        }),
        " احتساب الدفعة ضمن الواردات",
      ),
      React.createElement(
        he,
        {
          enter: "project-payment",
          onClick: () => {
            if (!H(t)) {
              G(
                "أدخل مبلغًا موجبًا.",
              );
              return;
            }
            (a({
              id: ne(),
              date: b,
              amount: Number(t),
              includeInIncome: o,
              description:
                i.trim() ||
                "دفعة من الزبون",
            }),
              r(""),
              d(""),
              v(Le()),
              l(!0));
          },
        },
        React.createElement(D, { name: "plus", size: 14 }),
        " إضافة الدفعة",
      ),
    );
  }
  function Vt({ project: e, update: a }) {
    const [t, r] = y("إرسال"),
      [i, d] = y(""),
      [b, v] = y(""),
      [o, l] = y("كيس"),
      [c, p] = y(null),
      __box = ye(null),
      m = e.items || [],
      u = () => {
        if (!i.trim()) {
          G("أدخل اسم المادة.");
          __focusIn(__box, "[data-f=name]", !0);
          return;
        }
        if (!H(b)) {
          G(
            "أدخل كمية موجبة.",
          );
          __focusIn(__box, "[data-f=qty]", !0);
          return;
        }
        const $ = {
          items: [
            {
              id: ne(),
              date: Z(),
              direction: t,
              name: i.trim(),
              quantity: Number(b),
              unit: o,
            },
            ...m,
          ],
        };
        (e.status === "جديد" &&
          ($.status =
            "قيد التنفيذ"),
          a($, {}),
          d(""),
          v(""),
          __focusIn(__box, "[data-f=name]"));
      },
      w = (h) => {
        (a({ items: m.filter(($) => $.id !== h) }, { undo: "حُذفت حركة البضاعة" }), p(null));
      },
      x = {
        إرسال: { icon: "truck", fg: "var(--success)" },
        مرتجع: { icon: "rotate", fg: "var(--danger)" },
        إضافة: { icon: "plus", fg: "var(--warning)" },
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-4" },
      React.createElement(
        "div",
        {
          className: "rounded-xl border p-3 flex flex-col gap-2",
          style: { borderColor: "var(--card-border)" },
          ref: __box,
          onKeyDown: (ev) => {
            /* Enter في اسم المادة والكمية فارغة: انتقل للكمية بدل رسالة خطأ */
            if (ev.key === "Enter" && !(ev.nativeEvent && ev.nativeEvent.isComposing) && ev.target.getAttribute("data-f") === "name" && i.trim() && b === "") {
              ev.preventDefault();
              __focusIn(__box, "[data-f=qty]", !0);
              return;
            }
            submitOnEnter(ev, "item");
          },
        },
        React.createElement(
          "div",
          { className: "grid grid-cols-3 gap-2" },
          React.createElement(
            me,
            { value: t, onChange: (h) => r(h.target.value) },
            React.createElement(
              "option",
              { value: "إرسال" },
              "إرسال",
            ),
            React.createElement(
              "option",
              { value: "مرتجع" },
              "مرتجع",
            ),
            React.createElement(
              "option",
              { value: "إضافة" },
              "إضافة",
            ),
          ),
          React.createElement(E, {
            list: "item-suggestions",
            "data-f": "name",
            placeholder:
              "اسم المادة",
            value: i,
            onChange: (h) => d(h.target.value),
          }),
          React.createElement(
            me,
            { value: o, onChange: (h) => l(h.target.value) },
            React.createElement("option", null, "كيس"),
            React.createElement("option", null, "لتر"),
            React.createElement("option", null, "م"),
            React.createElement("option", null, "قطعة"),
          ),
        ),
        React.createElement(
          "datalist",
          { id: "item-suggestions" },
          xt.map((h) => React.createElement("option", { key: h, value: h })),
        ),
        React.createElement(
          "div",
          { className: "flex gap-2" },
          React.createElement(E, {
            type: "number",
            "data-f": "qty",
            placeholder: "الكمية",
            value: b,
            onChange: (h) => v(h.target.value),
          }),
          React.createElement(
            K,
            { onClick: u, enter: "item" },
            React.createElement(D, { name: "plus", size: 16 }),
            " تسجيل",
          ),
        ),
      ),
      m.length === 0
        ? React.createElement(ae, {
            icon: "truck",
            title:
              "لا توجد حركات بضاعة مسجّلة",
          })
        : React.createElement(
            "div",
            {
              className: "flex flex-col divide-y",
              style: { borderColor: "var(--divider)" },
            },
            m.map((h) => {
              const $ = x[h.direction] || x.إرسال;
              return React.createElement(
                "div",
                {
                  key: h.id,
                  className: "flex items-center justify-between py-2.5 gap-2",
                  style: { borderColor: "var(--divider)" },
                },
                React.createElement(
                  "div",
                  { className: "flex items-center gap-2 min-w-0" },
                  React.createElement(D, {
                    name: $.icon,
                    size: 14,
                    color: $.fg,
                  }),
                  React.createElement(
                    "div",
                    { className: "min-w-0" },
                    React.createElement(
                      "div",
                      {
                        className: "text-sm truncate",
                        style: { color: "var(--text-body)" },
                      },
                      h.name,
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-xs",
                        style: { color: "var(--text-muted)" },
                      },
                      h.direction,
                      " \xB7 ",
                      h.date,
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  { className: "flex items-center gap-3 shrink-0" },
                  React.createElement(
                    "span",
                    {
                      className: "text-sm font-medium",
                      style: { color: "var(--text-body)" },
                    },
                    N(h.quantity),
                    " ",
                    h.unit,
                  ),
                  c === h.id
                    ? React.createElement(ge, {
                        onConfirm: () => w(h.id),
                        onCancel: () => p(null),
                      })
                    : React.createElement(
                        "button",
                        {
                          onClick: () => p(h.id),
                          style: { color: "var(--text-muted)" },
                        },
                        React.createElement(D, { name: "trash", size: 14 }),
                      ),
                ),
              );
            }),
          ),
    );
  }
  function Gt({ project: e, update: a }) {
    const [t, r] = y(""),
      [i, d] = y([
        { label: "تكس", quantity: "", unitPrice: "", total: "" },
      ]),
      [b, v] = y(null),
      [o, l] = y(null),
      [__mDate, __setMDate] = y(() => Z()),
      __tok = ye({}),
      c = e.measurements || [],
      p = (S, T) => d((f) => f.map((O, C) => (C === S ? pt(O, T) : O))),
      m = () =>
        d((S) => [...S, { label: "", quantity: "", unitPrice: "", total: "" }]),
      u = (S) => d((T) => T.filter((f, O) => O !== S)),
      w = vt(i, "label"),
      x = () => {
        if (!t.trim()) {
          G(
            "أدخل اسم العامل.",
          );
          return;
        }
        const S = i
          .filter(
            (C) =>
              C.label.trim() &&
              H(C.total) &&
              pe(C.quantity || 0) &&
              pe(C.unitPrice || 0),
          )
          .map((C) => ({
            ...C,
            quantity: Number(C.quantity || 0),
            unitPrice: Number(C.unitPrice || 0),
            total: Number(C.total),
          }));
        if (S.length === 0) {
          G(
            "أدخل بنود قياس صحيحة وبقيم غير سالبة.",
          );
          return;
        }
        const T = c.find((C) => C.id === o),
          f = {
            id: (T == null ? void 0 : T.id) || ne(),
            date: /^\d{4}-\d{2}-\d{2}$/.test(__mDate || "") ? __mDate : (T == null ? void 0 : T.date) || Z(),
            workerName: t.trim(),
            entries: S,
            totalAmount: S.reduce((C, q) => __r3(C + q.total), 0),
          },
          O = {
            measurements: T ? c.map((C) => (C.id === o ? f : C)) : [f, ...c],
          };
        (!T &&
          e.status !== "مكتمل" &&
          ((O.status = "مكتمل"),
          (O.completedAt = e.completedAt || f.date)),
          SAVE.setDraft(__tok.current, !1),
          a(O, {}),
          r(""),
          __setMDate(Z()),
          d([
            {
              label: "تكس",
              quantity: "",
              unitPrice: "",
              total: "",
            },
          ]),
          l(null));
      },
      h = (S) => {
        (l(S.id),
          r(S.workerName || ""),
          __setMDate(String(S.date || Z()).slice(0, 10)),
          d(
            (S.entries || []).map((T) => {
              var f, O, C;
              return {
                ...T,
                quantity: String((f = T.quantity) != null ? f : ""),
                unitPrice: String((O = T.unitPrice) != null ? O : ""),
                total: String((C = T.total) != null ? C : ""),
              };
            }),
          ),
          v(null));
      },
      $ = () => {
        (l(null),
          r(""),
          __setMDate(Z()),
          d([
            {
              label: "تكس",
              quantity: "",
              unitPrice: "",
              total: "",
            },
          ]));
      },
      B = (S) => {
        (a({ measurements: c.filter((T) => T.id !== S) }, { undo: "حُذف الكيل" }), v(null), o === S && $());
      };
    /* بيانات مكتوبة ولم تُحفظ: تنبيه قبل إغلاق النافذة أو الصفحة */
    const __draft = !!(t.trim() || i.some((S) => S.quantity !== "" || S.unitPrice !== "" || S.total !== ""));
    be(() => SAVE.setDraft(__tok.current, __draft), [__draft]);
    be(() => () => SAVE.setDraft(__tok.current, !1), []);
    return React.createElement(
      "div",
      { className: "flex flex-col gap-4" },
      React.createElement(
        "div",
        {
          className: "rounded-xl border p-3 flex flex-col gap-3",
          style: { borderColor: "var(--card-border)" },
          onKeyDown: (ev) => submitOnEnter(ev, "measure"),
        },
        React.createElement(
          "div",
          { className: "measure-head" },
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "اسم العامل",
              React.createElement("span", { className: "measure-hint" }, " (الذي كال العمل)"),
            ),
            React.createElement(E, {
              value: t,
              onChange: (S) => r(S.target.value),
              placeholder:
                "اسم العامل",
            }),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(R, null, "تاريخ الكيل"),
            React.createElement(E, { type: "date", value: __mDate, onChange: (S) => __setMDate(S.target.value) }),
          ),
        ),
        React.createElement(
          "div",
          { className: "flex flex-col gap-2" },
          i.map((S, T) =>
            React.createElement(
              "div",
              {
                key: T,
                className:
                  "grid grid-cols-2 sm:grid-cols-12 gap-1.5 items-center",
              },
              React.createElement(
                "div",
                { className: "col-span-2 sm:col-span-3 min-w-0" },
                React.createElement(E, {
                  list: "measure-suggestions",
                  placeholder: "البند",
                  value: S.label,
                  onChange: (f) => p(T, { label: f.target.value }),
                }),
              ),
              React.createElement(
                "div",
                { className: "col-span-1 sm:col-span-3 min-w-0" },
                React.createElement(E, {
                  type: "number",
                  placeholder: "الكمية (م)",
                  value: S.quantity,
                  onChange: (f) => p(T, { quantity: f.target.value }),
                }),
              ),
              React.createElement(
                "div",
                { className: "col-span-1 sm:col-span-3 min-w-0" },
                React.createElement(E, {
                  type: "number",
                  placeholder:
                    "سعر الوحدة",
                  value: S.unitPrice,
                  onChange: (f) => p(T, { unitPrice: f.target.value }),
                }),
              ),
              React.createElement(
                "div",
                { className: "col-span-1 sm:col-span-2 min-w-0" },
                React.createElement(E, {
                  type: "number",
                  placeholder: "المجموع",
                  value: S.total,
                  onChange: (f) => p(T, { total: f.target.value }),
                }),
              ),
              React.createElement(
                "div",
                { className: "col-span-2 sm:col-span-1 flex justify-center" },
                i.length > 1 &&
                  React.createElement(
                    "button",
                    {
                      onClick: () => u(T),
                      style: { color: "var(--text-muted)" },
                    },
                    React.createElement(D, { name: "x", size: 14 }),
                  ),
              ),
            ),
          ),
          React.createElement(
            "datalist",
            { id: "measure-suggestions" },
            [
              "تكس",
              "سيليكات",
              "مرمات",
              "جوتن",
              "نايلو",
            ].map((S) => React.createElement("option", { key: S, value: S })),
          ),
          React.createElement(
            "button",
            {
              onClick: m,
              className: "text-xs flex items-center gap-1 self-start",
              style: { color: "var(--accent)" },
            },
            React.createElement(D, { name: "plus", size: 12 }),
            " إضافة بند",
          ),
        ),
        React.createElement(
          "div",
          {
            className: "flex items-center justify-between border-t pt-2",
            style: { borderColor: "var(--divider)" },
          },
          React.createElement(
            "span",
            { className: "text-sm", style: { color: "var(--text-muted)" } },
            "مجموع هذا الكيل",
          ),
          React.createElement(
            "span",
            { className: "font-bold", style: { color: "var(--text-strong)" } },
            N(w),
          ),
        ),
        React.createElement(
          "div",
          { className: "flex gap-2" },
          React.createElement(
            K,
            { onClick: x, full: !0, enter: "measure" },
            React.createElement(D, { name: o ? "check" : "plus", size: 16 }),
            " ",
            o
              ? "حفظ تعديل الكيل"
              : "حفظ الكيل",
          ),
          o &&
            React.createElement(
              he,
              { onClick: $ },
              "إلغاء",
            ),
        ),
      ),
      c.length === 0
        ? React.createElement(ae, {
            icon: "ruler",
            title:
              "لا توجد مكاييل مسجّلة بعد",
          })
        : React.createElement(
            "div",
            { className: "flex flex-col gap-2" },
            c.map((S) =>
              React.createElement(
                "div",
                {
                  key: S.id,
                  className: "rounded-xl border p-3",
                  style: { borderColor: "var(--card-border)" },
                },
                React.createElement(
                  "div",
                  { className: "flex items-center justify-between gap-2 mb-2" },
                  React.createElement(
                    "div",
                    {
                      className:
                        "measure-who text-sm font-medium flex items-center",
                      style: { color: "var(--text-body)" },
                    },
                    React.createElement(
                      "span",
                      { className: "measure-name flex items-center gap-1.5" },
                      React.createElement(D, { name: "user", size: 13 }),
                      " ",
                      React.createElement("span", null, S.workerName),
                    ),
                    React.createElement(
                      "span",
                      {
                        className: "measure-when font-normal flex items-center gap-1",
                        style: { color: "var(--text-muted)" },
                      },
                      React.createElement(D, { name: "calendar", size: 11 }),
                      " ",
                      S.date,
                    ),
                  ),
                  b === S.id
                    ? React.createElement(ge, {
                        onConfirm: () => B(S.id),
                        onCancel: () => v(null),
                      })
                    : React.createElement(
                        "div",
                        { className: "flex items-center gap-3 shrink-0" },
                        React.createElement(
                          "button",
                          {
                            onClick: () => h(S),
                            className: "text-xs",
                            style: { color: "var(--accent)" },
                          },
                          "تعديل",
                        ),
                        React.createElement(
                          "button",
                          {
                            onClick: () => v(S.id),
                            style: { color: "var(--text-muted)" },
                          },
                          React.createElement(D, { name: "trash", size: 14 }),
                        ),
                      ),
                ),
                React.createElement(
                  "div",
                  { className: "flex flex-col gap-1" },
                  S.entries.map((T, f) =>
                    React.createElement(
                      "div",
                      {
                        key: f,
                        className: "flex items-center justify-between text-xs",
                        style: { color: "var(--text-muted)" },
                      },
                      React.createElement(
                        "span",
                        null,
                        T.label,
                        " ",
                        T.quantity
                          ? `(${N(T.quantity)} \xD7 ${N(T.unitPrice)})`
                          : "",
                      ),
                      React.createElement(
                        "span",
                        {
                          className: "font-medium",
                          style: { color: "var(--text-body)" },
                        },
                        N(T.total),
                      ),
                    ),
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    className:
                      "flex items-center justify-between border-t mt-2 pt-2 text-sm",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "span",
                    { style: { color: "var(--text-muted)" } },
                    "المجموع",
                  ),
                  React.createElement(
                    "span",
                    {
                      className: "font-bold",
                      style: { color: "var(--text-strong)" },
                    },
                    N(S.totalAmount),
                  ),
                ),
              ),
            ),
          ),
    );
  }
  function Wt({
    invoices: e,
    projects: a,
    suppliers: t,
    transact: r,
    remove: i,
    openReq: __openReq,
    onOpened: __onOpened,
  }) {
    const [d, b] = y(!1),
      [v, o] = y(null),
      [l, c] = y("الكل"),
      [p, m] = y(""),
      [u, w] = y(""),
      [x, h] = y(""),
      [$, B] = y(null),
      [S, T] = y(null),
      f = oe(p),
      __opened = __useOpen(__openReq, ["invoice"], T, __onOpened),
      __supMap = FD.suppliers.supplierColorMap(e),
      __supColor = (n) => {
        const i = FD.suppliers.supplierColorIndex(n, __supMap);
        return i >= 0 ? "var(--sup-" + i + ")" : "var(--divider)";
      },
      __supList = (() => {
        const seen = new Map();
        e.forEach((n) => {
          const k = oe(n.supplierName);
          if (k && !seen.has(k)) seen.set(k, n.supplierName);
        });
        return [...seen.values()].sort((a, b) => FD.suppliers.supplierColorIndex(a, __supMap) - FD.suppliers.supplierColorIndex(b, __supMap));
      })(),
      O = oe(u),
      C = e.filter((n) => {
        const k = l === "الكل" || n.type === l,
          j = !x || re(n.date) === x,
          I = !f || oe(n.supplierName).includes(f),
          M = !O || oe(n.invoiceNumber).includes(O);
        return k && j && I && M;
      }),
      q = C.reduce((n, k) => __r3(n + Number(k.amount || 0)), 0),
      F = [...C].sort((n, k) => (k.date || "").localeCompare(n.date || "") || String(k.id).localeCompare(String(n.id))),
      pg = __usePaged(F, 12, [l, p, u, x].join("|")),
      /* المتبقي لكل فاتورة آجلة من كشوف حساب الموردين */
      __debtRows = ke(() => {
        const mp = new Map();
        t.forEach((sp) => Se(sp, e).rows.forEach((row) => mp.set(row.invoice.id, row)));
        return mp;
      }, [t, e]),
      __statMonth = x || re(Z()),
      __monthInv = e.filter((n) => re(n.date) === __statMonth),
      __monthTotal = __monthInv.reduce((n, k) => __r3(n + Number(k.amount || 0)), 0),
      __monthDebtCount = __monthInv.filter((n) => n.debtTransactionId).length,
      __debtLeft = [...__debtRows.values()].reduce((n, k) => __r3(n + Number(k.remaining || 0)), 0),
      __debtOpen = [...__debtRows.values()].filter((k) => k.remaining > 0).length,
      __paidMonth = He(e, t, __statMonth),
      __detail = S ? e.find((n) => n.id === S) : null,
      __payPill = (n) => {
        if (!n.debtTransactionId) return { cls: "pill-good", text: "نقدية" };
        const row = __debtRows.get(n.id);
        if (row && row.remaining > 0) return { cls: "pill-bad", text: "آجلة · باقي " + N(row.remaining) };
        return { cls: "pill-good", text: "آجلة · مسددة" };
      },
      U = async (n) => {
        const k = [],
          j = [{ collection: "invoices", id: n.id }];
        if (n.supplierId && n.debtTransactionId) {
          const I = t.find((M) => M.id === n.supplierId);
          I &&
            k.push({
              collection: "suppliers",
              record: {
                ...I,
                transactions: (I.transactions || []).filter(
                  (M) => M.id !== n.debtTransactionId,
                ),
              },
            });
        }
        await r({ upserts: k, deletes: j });
      },
      X = async (n) => {
        var I;
        /* تنبيه عند تكرار رقم الفاتورة لنفس المورد (خطأ إدخال شائع) */
        const __no = oe(n.invoiceNumber);
        if (__no) {
          const dup = e.find(
            (z) =>
              z.id !== n.id &&
              oe(z.invoiceNumber) === __no &&
              ((n.supplierId && z.supplierId === n.supplierId) || oe(z.supplierName) === oe(n.supplierName)),
          );
          if (
            dup &&
            !window.confirm(
              "يوجد فاتورة أخرى للمورد «" + (n.supplierName || "") + "» بنفس الرقم #" + n.invoiceNumber + " بتاريخ " + (dup.date || "") + " وبمبلغ " + N(dup.amount) + ".\nهل تريد حفظ هذه الفاتورة رغم ذلك؟",
            )
          )
            return !1;
        }
        const k = [{ collection: "invoices", record: n }];
        if (
          v != null &&
          v.supplierId &&
          v.debtTransactionId &&
          (v.supplierId !== n.supplierId || !n.debtTransactionId)
        ) {
          const M = t.find((s) => s.id === v.supplierId);
          M &&
            k.push({
              collection: "suppliers",
              record: {
                ...M,
                transactions: (M.transactions || []).filter(
                  (s) => s.id !== v.debtTransactionId,
                ),
              },
            });
        }
        if (n.supplierId && n.debtTransactionId) {
          const M = t.find((s) => s.id === n.supplierId);
          if (M) {
            const s = {
                id: n.debtTransactionId,
                date: n.date,
                type: "debit",
                amount: n.amount,
                note:
                  "فاتورة " +
                  (n.invoiceNumber ? "#" + n.invoiceNumber : n.type),
              },
              g =
                ((I = k.find(
                  (A) => A.collection === "suppliers" && A.record.id === M.id,
                )) == null
                  ? void 0
                  : I.record) || M;
            k.push({ collection: "suppliers", record: $t(g, s) });
          }
        }
        const j = await r({ upserts: k }, { retry: !1 });
        return (j && o(null), j);
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        PageHead,
        { title: "الفواتير", sub: "مواد خام، مواد بناء، كهرباء وغيرها — مع تفاصيل البنود" },
        React.createElement(
          K,
          { onClick: () => b(!0) },
          React.createElement(D, { name: "plus", size: 16 }),
          " فاتورة جديدة",
        ),
      ),
      React.createElement(
        "div",
        { className: "stat-grid cols-4" },
        React.createElement(te, { icon: "receipt", label: "فواتير " + __monthLabel(__statMonth), value: N(__monthTotal), sub: __monthInv.length + " فاتورة", accent: "var(--accent)" }),
        React.createElement(te, { icon: "alert", label: "الفواتير الآجلة", value: N(__debtLeft), sub: __debtOpen ? __debtOpen + " فاتورة غير مسددة" : "كل الفواتير الآجلة مسددة", accent: "var(--danger)" }),
        React.createElement(te, { icon: "check", label: "الفواتير المدفوعة", value: N(__paidMonth), sub: "نقدية + سداد الموردين هذا الشهر", accent: "var(--success)" }),
        React.createElement(te, { icon: "barChart", label: "عدد الفواتير", value: __monthInv.length, sub: (__monthInv.length - __monthDebtCount) + " نقدية · " + __monthDebtCount + " آجلة", accent: "var(--progress-fg)" }),
      ),
      React.createElement(
        "div",
        { className: "flex items-center gap-3 flex-wrap" },
        React.createElement(
          "div",
          { className: "flex gap-1.5 flex-wrap" },
          ["الكل", ...De].map((n) =>
            React.createElement(
              "button",
              {
                key: n,
                onClick: () => c(n),
                className: "text-xs px-3 py-2 rounded-lg border transition",
                style:
                  l === n
                    ? {
                        background: "var(--accent)",
                        borderColor: "var(--accent)",
                        color: "white",
                      }
                    : {
                        background: "var(--card-bg)",
                        borderColor: "var(--card-border)",
                        color: "var(--text-body)",
                      },
              },
              n,
            ),
          ),
        ),
        React.createElement(
          "div",
          { className: "relative min-w-[180px] flex-1" },
          React.createElement(
            "span",
            {
              className: "absolute right-3 top-1/2 -translate-y-1/2",
              style: { color: "var(--text-muted)" },
            },
            React.createElement(D, { name: "search", size: 15 }),
          ),
          React.createElement(E, {
            value: p,
            onChange: (n) => m(n.target.value),
            placeholder:
              "بحث باسم المورد...",
            className: "pr-9",
          }),
        ),
        React.createElement(
          "div",
          { className: "relative min-w-[150px] flex-1" },
          React.createElement(
            "span",
            {
              className: "absolute right-3 top-1/2 -translate-y-1/2",
              style: { color: "var(--text-muted)" },
            },
            "#",
          ),
          React.createElement(E, {
            value: u,
            onChange: (n) => w(n.target.value),
            placeholder:
              "بحث برقم الفاتورة...",
            className: "pr-8",
          }),
        ),
        React.createElement(
          "div",
          { className: "min-w-[150px] flex-1" },
          React.createElement(E, {
            type: "month",
            value: x,
            onChange: (n) => h(n.target.value),
            "aria-label":
              "فلترة الفواتير حسب الشهر",
          }),
        ),
        React.createElement(
          "div",
          {
            className: "mr-auto rounded-lg px-4 py-2 text-sm",
            style: { background: "var(--divider)" },
          },
          React.createElement(
            "span",
            { className: "ml-1", style: { color: "var(--text-muted)" } },
            "الإجمالي:",
          ),
          React.createElement(
            "span",
            { className: "font-bold", style: { color: "var(--text-strong)" } },
            N(q),
          ),
        ),
      ),
      __supList.length > 1 &&
        React.createElement(
          "div",
          { className: "sup-legend", role: "group", "aria-label": "ألوان الموردين" },
          __supList.map((name) =>
            React.createElement(
              "button",
              {
                key: name,
                type: "button",
                className: "sup-chip" + (oe(name) === f ? " is-active" : ""),
                style: { "--sup": __supColor(name) },
                title: "عرض فواتير هذا المورد فقط",
                onClick: () => m(oe(name) === f ? "" : name),
              },
              React.createElement("i", null),
              name,
            ),
          ),
        ),
      F.length === 0
        ? React.createElement(ae, {
            icon: "receipt",
            title:
              "لا توجد فواتير",
            sub: "أضف أول فاتورة لتبدأ",
          })
        : React.createElement(
            React.Fragment,
            null,
            React.createElement(
              "div",
              { ref: pg.anchor, className: "list-grid" },
              pg.items.map((n) => {
                var k;
                const pp = __payPill(n),
                  pj = n.projectId ? ((k = a.find((I) => I.id === n.projectId)) == null ? void 0 : k.customerName) || "" : "";
                return React.createElement(
                  "button",
                  { key: n.id, type: "button", className: "item-card", style: { "--edge": __supColor(n.supplierName) }, onClick: () => T(n.id) },
                  React.createElement(
                    "div",
                    { className: "item-card-top" },
                    React.createElement(
                      "div",
                      { className: "min-w-0" },
                      React.createElement("div", { className: "item-card-title" }, n.supplierName || "بدون اسم مورّد"),
                      React.createElement(
                        "div",
                        { className: "item-card-sub mt-1" },
                        React.createElement(D, { name: "calendar", size: 12 }),
                        n.date,
                        n.invoiceNumber ? " · #" + n.invoiceNumber : "",
                      ),
                    ),
                    React.createElement("span", { className: "pill pill-warn" }, n.type),
                  ),
                  React.createElement("div", { className: "item-card-amount" }, N(n.amount)),
                  React.createElement(
                    "div",
                    { className: "item-card-foot" },
                    React.createElement("span", { className: "pill " + pp.cls }, pp.text),
                    React.createElement(
                      "span",
                      { className: "truncate" },
                      pj ? pj : "",
                      pj && (n.items || []).length ? " · " : "",
                      (n.items || []).length ? n.items.length + " بند" : "",
                    ),
                  ),
                );
              }),
            ),
            React.createElement(Pager, { pg, unit: "فاتورة" }),
          ),
      __detail &&
        (() => {
          const n = __detail,
            pp = __payPill(n),
            pj = n.projectId ? (a.find((I) => I.id === n.projectId) || {}).customerName || "" : "",
            row = __debtRows.get(n.id),
            info = (lb, val) => val || val === 0 ? React.createElement("div", { className: "flex items-center justify-between gap-3 text-sm py-1.5", style: { borderBottom: "1px dashed var(--divider)" } }, React.createElement("span", { style: { color: "var(--text-muted)" } }, lb), React.createElement("span", { className: "font-medium", style: { color: "var(--text-strong)" } }, val)) : null;
          var j;
          return React.createElement(
            ce,
            { title: "تفاصيل الفاتورة", onClose: () => { T(null); B(null); } },
            React.createElement(
              "div",
              { className: "flex flex-col gap-3" },
              React.createElement(
                "div",
                { className: "item-card", style: { "--edge": __supColor(n.supplierName), boxShadow: "none" } },
                React.createElement(
                  "div",
                  { className: "item-card-top" },
                  React.createElement("div", { className: "item-card-title" }, n.supplierName || "بدون اسم مورّد"),
                  React.createElement("span", { className: "pill " + pp.cls }, pp.text),
                ),
                React.createElement("div", { className: "item-card-amount" }, N(n.amount)),
              ),
              React.createElement(
                "div",
                null,
                info("النوع", n.type),
                info("التاريخ", n.date),
                info("رقم الفاتورة", n.invoiceNumber ? "#" + n.invoiceNumber : ""),
                info("المشروع", pj),
                row ? info("المسدد", N(row.paid)) : null,
                row ? info("المتبقي", N(row.remaining)) : null,
              ),
                      n.description &&
                        React.createElement(
                          "div",
                          {
                            className: "text-xs",
                            style: { color: "var(--text-muted)" },
                          },
                          n.description,
                        ),
                      Number(n.discountAmount || 0) > 0 &&
                        React.createElement(
                          "div",
                          {
                            className:
                              "rounded-lg px-3 py-2 text-xs flex flex-wrap gap-x-4 gap-y-1",
                            style: {
                              background: "var(--divider)",
                              color: "var(--text-body)",
                            },
                          },
                          React.createElement(
                            "span",
                            null,
                            "الإجمالي قبل الخصم: ",
                            N(
                              (j = n.grossAmount) != null
                                ? j
                                : Number(n.amount || 0) +
                                    Number(n.discountAmount || 0),
                            ),
                          ),
                          React.createElement(
                            "span",
                            { style: { color: "var(--warning)" } },
                            "الخصم: −",
                            N(n.discountAmount),
                          ),
                          React.createElement(
                            "strong",
                            { style: { color: "var(--text-strong)" } },
                            "الصافي: ",
                            N(n.amount),
                          ),
                        ),
                      (n.items || []).length > 0 &&
                        React.createElement(
                          "div",
                          {
                            className: "rounded-lg p-2.5 flex flex-col gap-1",
                            style: { background: "var(--divider)" },
                          },
                          n.items.map((I, M) =>
                            React.createElement(
                              "div",
                              {
                                key: M,
                                className:
                                  "flex items-center justify-between text-xs",
                                style: { color: "var(--text-body)" },
                              },
                              React.createElement(
                                "span",
                                null,
                                I.name,
                                " ",
                                I.quantity
                                  ? `(${N(I.quantity)} ${I.unit || ""} \xD7 ${N(I.unitPrice)})`
                                  : "",
                              ),
                              React.createElement(
                                "span",
                                { className: "font-medium" },
                                N(I.total),
                              ),
                            ),
                          ),
                        ),
              React.createElement(
                "div",
                { className: "flex items-center justify-end gap-3 pt-2" },
                $ === n.id
                  ? React.createElement(ge, {
                      onConfirm: () => {
                        (U(n), B(null), T(null));
                      },
                      onCancel: () => B(null),
                    })
                  : React.createElement(
                      React.Fragment,
                      null,
                      React.createElement(
                        "button",
                        { type: "button", onClick: () => B(n.id), className: "text-sm flex items-center gap-1 px-3 py-2 rounded-lg", style: { color: "var(--danger)" } },
                        React.createElement(D, { name: "trash", size: 14 }),
                        " حذف",
                      ),
                      React.createElement(K, { onClick: () => { (T(null), o(n)); } }, "تعديل الفاتورة"),
                    ),
              ),
            ),
          );
        })(),
      d &&
        React.createElement(
          ce,
          {
            title:
              "فاتورة جديدة",
            onClose: () => b(!1),
            wide: !0,
          },
          React.createElement(rt, {
            projects: a,
            suppliers: t,
            onAdd: async (n) => {
              (await X(n)) && b(!1);
            },
          }),
        ),
      v &&
        React.createElement(
          ce,
          {
            title:
              "تعديل الفاتورة",
            onClose: () => o(null),
            wide: !0,
          },
          React.createElement(rt, {
            initialInvoice: v,
            projects: a,
            suppliers: t,
            onAdd: X,
          }),
        ),
    );
  }
  function rt({
    onAdd: e,
    projects: a,
    suppliers: t,
    initialInvoice: r = null,
  }) {
    var W, P;
    const [i, d] = y((r == null ? void 0 : r.invoiceNumber) || ""),
      [b, v] = y((r == null ? void 0 : r.type) || De[0]),
      [o, l] = y((r == null ? void 0 : r.supplierId) || ""),
      [c, p] = y((r == null ? void 0 : r.supplierName) || ""),
      m = r
        ? Number(
            (W = r.grossAmount) != null
              ? W
              : Number(r.amount || 0) + Number(r.discountAmount || 0),
          )
        : 0,
      [u, w] = y(m ? String(m) : ""),
      [x, h] = y(r != null && r.discountAmount ? String(r.discountAmount) : ""),
      [$, B] = y((r == null ? void 0 : r.date) || Z()),
      [S, T] = y((r == null ? void 0 : r.description) || ""),
      [f, O] = y((r == null ? void 0 : r.projectId) || ""),
      [C, q] = y(!!(r != null && r.debtTransactionId)),
      [F, U] = y(
        (P = r == null ? void 0 : r.items) != null && P.length
          ? r.items
          : [
              {
                name: "",
                quantity: "",
                unit: "قطعة",
                unitPrice: "",
                total: "",
              },
            ],
      ),
      X = (L, Q) => U((ee) => ee.map((V, ue) => (ue === L ? pt(V, Q) : V))),
      n = () =>
        U((L) => [
          ...L,
          {
            name: "",
            quantity: "",
            unit: "قطعة",
            unitPrice: "",
            total: "",
          },
        ]),
      k = (L) => U((Q) => Q.filter((ee, V) => V !== L)),
      j = vt(F, "name"),
      I = j > 0 ? j : Number(u || 0),
      M = Number(x || 0),
      s = kt(I, M),
      g = s.netAmount,
      [__send, __busy] = __useLock(e);
    be(() => {
      const L = t.find((Q) => Q.id === o);
      L && p(L.name);
    }, [o]);
    const A = () => {
      if (!H(I)) {
        G(
          "أدخل إجماليًا موجبًا للفاتورة.",
        );
        return;
      }
      if (!pe(M) || M >= I) {
        G(
          "يجب أن يكون الخصم غير سالب وأقل من إجمالي الفاتورة.",
        );
        return;
      }
      const L = F.filter(
          (V) =>
            V.name.trim() &&
            H(V.total) &&
            pe(V.quantity || 0) &&
            pe(V.unitPrice || 0),
        ).map((V) => ({
          name: V.name.trim(),
          quantity: Number(V.quantity || 0),
          unit: V.unit,
          unitPrice: Number(V.unitPrice || 0),
          total: Number(V.total),
        })),
        Q = C && o ? (r == null ? void 0 : r.debtTransactionId) || ne() : null,
        ee = {
          id: (r == null ? void 0 : r.id) || ne(),
          invoiceNumber: i.trim(),
          type: b,
          supplierId: o || null,
          supplierName: c.trim(),
          amount: s.netAmount,
          grossAmount: s.grossAmount,
          discountAmount: s.discountAmount,
          date: $,
          description: S.trim(),
          projectId:
            (b === "مواد بناء" && f) ||
            null,
          items: L,
          debtTransactionId: Q,
        };
      __send(ee);
    };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (p) => submitOnEnter(p, "حفظ الفاتورة") },
      React.createElement(
        "div",
        { className: "grid sm:grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "نوع الفاتورة",
          ),
          React.createElement(
            me,
            { value: b, onChange: (L) => v(L.target.value) },
            De.map((L) => React.createElement("option", { key: L }, L)),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "رقم الفاتورة (اختياري)",
          ),
          React.createElement(E, {
            value: i,
            onChange: (L) => d(L.target.value),
          }),
        ),
      ),
      b === "مواد بناء" &&
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "حمّل التكلفة على مشروع (اختياري)",
          ),
          React.createElement(
            me,
            { value: f, onChange: (L) => O(L.target.value) },
            React.createElement(
              "option",
              { value: "" },
              "بدون تحديد",
            ),
            a.map((L) =>
              React.createElement(
                "option",
                { key: L.id, value: L.id },
                L.customerName,
                " — ",
                L.location,
              ),
            ),
          ),
        ),
      React.createElement(
        "div",
        { className: "grid sm:grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "المورّد المسجّل (اختياري)",
          ),
          React.createElement(
            me,
            { value: o, onChange: (L) => l(L.target.value) },
            React.createElement(
              "option",
              { value: "" },
              "بدون ربط — اكتب الاسم يدويًا",
            ),
            t.map((L) =>
              React.createElement("option", { key: L.id, value: L.id }, L.name),
            ),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "اسم المورّد / الجهة",
          ),
          React.createElement(E, {
            value: c,
            onChange: (L) => p(L.target.value),
            placeholder:
              "مثال: شركة مواد البناء",
          }),
        ),
      ),
      o &&
        React.createElement(
          "label",
          {
            className: "flex items-center gap-2 text-xs",
            style: { color: "var(--text-body)" },
          },
          React.createElement("input", {
            type: "checkbox",
            checked: C,
            onChange: (L) => q(L.target.checked),
          }),
          " الفاتورة غير مدفوعة — سجّل قيمتها كمستحق علينا للمورد",
        ),
      React.createElement(
        "div",
        {
          className: "rounded-xl border p-3 flex flex-col gap-2",
          style: { borderColor: "var(--card-border)" },
        },
        React.createElement(
          R,
          null,
          "بنود الفاتورة (اختياري — أو أدخل مبلغًا إجماليًا أدناه)",
        ),
        F.map((L, Q) =>
          React.createElement(
            "div",
            {
              key: Q,
              className:
                "grid grid-cols-2 sm:grid-cols-12 gap-1.5 items-center",
            },
            React.createElement(
              "div",
              { className: "col-span-2 sm:col-span-3 min-w-0" },
              React.createElement(E, {
                placeholder:
                  "اسم المادة",
                value: L.name,
                onChange: (ee) => X(Q, { name: ee.target.value }),
              }),
            ),
            React.createElement(
              "div",
              { className: "col-span-1 sm:col-span-2 min-w-0" },
              React.createElement(E, {
                type: "number",
                placeholder: "كمية",
                value: L.quantity,
                onChange: (ee) => X(Q, { quantity: ee.target.value }),
              }),
            ),
            React.createElement(
              "div",
              { className: "col-span-1 sm:col-span-2 min-w-0" },
              React.createElement(E, {
                placeholder: "وحدة",
                value: L.unit,
                onChange: (ee) => X(Q, { unit: ee.target.value }),
              }),
            ),
            React.createElement(
              "div",
              { className: "col-span-1 sm:col-span-2 min-w-0" },
              React.createElement(E, {
                type: "number",
                placeholder: "السعر",
                value: L.unitPrice,
                onChange: (ee) => X(Q, { unitPrice: ee.target.value }),
              }),
            ),
            React.createElement(
              "div",
              { className: "col-span-1 sm:col-span-2 min-w-0" },
              React.createElement(E, {
                type: "number",
                placeholder: "الإجمالي",
                value: L.total,
                onChange: (ee) => X(Q, { total: ee.target.value }),
              }),
            ),
            React.createElement(
              "div",
              { className: "col-span-2 sm:col-span-1 flex justify-center" },
              F.length > 1 &&
                React.createElement(
                  "button",
                  {
                    onClick: () => k(Q),
                    style: { color: "var(--text-muted)" },
                  },
                  React.createElement(D, { name: "x", size: 14 }),
                ),
            ),
          ),
        ),
        React.createElement(
          "button",
          {
            onClick: n,
            className: "text-xs flex items-center gap-1 self-start",
            style: { color: "var(--accent)" },
          },
          React.createElement(D, { name: "plus", size: 12 }),
          " إضافة بند",
        ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 sm:grid-cols-3 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            j > 0
              ? "الإجمالي قبل الخصم (من البنود)"
              : "الإجمالي قبل الخصم",
          ),
          React.createElement(E, {
            type: "number",
            value: j > 0 ? j : u,
            onChange: (L) => w(L.target.value),
            disabled: j > 0,
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "الخصم"),
          React.createElement(E, {
            type: "number",
            min: "0",
            value: x,
            onChange: (L) => h(L.target.value),
            placeholder: "0",
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "التاريخ",
          ),
          React.createElement(E, {
            type: "date",
            value: $,
            onChange: (L) => B(L.target.value),
          }),
        ),
      ),
      I > 0 &&
        React.createElement(
          "div",
          {
            className:
              "rounded-lg px-3 py-2 flex items-center justify-between text-sm",
            style: { background: "var(--divider)", color: "var(--text-body)" },
          },
          React.createElement(
            "span",
            null,
            "صافي الفاتورة بعد الخصم",
          ),
          React.createElement(
            "strong",
            { style: { color: "var(--text-strong)" } },
            N(Math.max(0, g)),
          ),
        ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "وصف (اختياري)",
        ),
        React.createElement(E, {
          value: S,
          onChange: (L) => T(L.target.value),
        }),
      ),
      React.createElement(
        K,
        { onClick: A, full: !0, disabled: !H(I) || __busy },
        React.createElement(D, { name: "plus", size: 16 }),
        " ",
        r
          ? "حفظ تعديل الفاتورة"
          : "حفظ الفاتورة",
      ),
    );
  }
  function Yt({
    expenses: e,
    income: a,
    projects: t,
    invoices: r = [],
    suppliers: i = [],
    customers: d = [],
    upsert: b,
    transact: v,
    remove: o,
  }) {
    const [l, c] = y("expenses"),
      [p, m] = y(!1),
      [u, w] = y(null),
      [x, h] = y(null),
      [$, B] = y(null),
      S = gt(t, a),
      T = Ie(t, a),
      [mo, setMo] = y(() => re(Z())),
      [scope, setScope] = y("month"),
      [pr, setPr] = y(() => ({ key: "30d", ...FD.period.rangeOf("30d", Z()) })),
      __range = FD.period.rangeOf("custom", Z(), pr),
      O = [...(l === "expenses" ? e : S)].filter((k) => scope === "all" || (scope === "period" ? FD.period.inRange(k.date, __range) : re(k.date) === mo)).sort(wt),
      pg = __usePaged(O, 15, l + "|" + mo + "|" + scope + "|" + __range.from + __range.to),
      dayTot = O.reduce((n, k) => {
        if (l === "income" && k.includeInIncome === !1) return n;
        const j = String(k.date || "").slice(0, 10) || "unknown";
        return (n.set(j, __r3((n.get(j) || 0) + Number(k.amount || 0))), n);
      }, new Map()),
      C = pg.items.reduce((n, k) => {
        const j = String(k.date || "").slice(0, 10) || "unknown",
          I = n.find((M) => M.day === j);
        return (I ? I.entries.push(k) : n.push({ day: j, entries: [k] }), n);
      }, []),
      q = e.filter((k) => re(k.date) === mo).reduce((n, k) => __r3(n + Number(k.amount || 0)), 0),
      F = T.filter((k) => re(k.date) === mo).reduce((n, k) => __r3(n + Number(k.amount || 0)), 0),
      segBtn = (key, label, cur, set, count) =>
        React.createElement(
          "button",
          { key, type: "button", className: "seg-btn" + (cur === key ? " is-active" : ""), onClick: () => set(key) },
          label,
          count != null ? React.createElement("span", { className: "seg-count" }, count) : null,
        ),
      U = async (n) => {
        const k = [],
          j = x == null ? void 0 : x.projectId;
        if (j && j !== n.projectId) {
          const M = t.find((s) => s.id === j);
          M &&
            k.push({
              collection: "projects",
              record: {
                ...M,
                payments: (M.payments || []).filter(
                  (s) => (s.paymentId || s.id) !== (x.paymentId || x.id),
                ),
              },
            });
        }
        if (n.projectId) {
          const M = t.find((s) => s.id === n.projectId);
          if (M) {
            const s = {
                id: n.paymentId || n.id,
                paymentId: n.paymentId || n.id,
                date: n.date,
                amount: n.amount,
                includeInIncome: n.includeInIncome !== !1,
                description: n.description,
              },
              g = M.payments || [],
              A = s.paymentId || s.id,
              W = g.some((P) => (P.paymentId || P.id) === A)
                ? g.map((P) =>
                    (P.paymentId || P.id) === A ? { ...P, ...s } : P,
                  )
                : [s, ...g];
            k.push({ collection: "projects", record: { ...M, payments: W } });
          }
        }
        k.push({ collection: "income", record: n });
        const I = await v({ upserts: k }, { retry: !1 });
        return (I && (h(null), m(!1)), I);
      },
      X = (n) => {
        const k = [];
        if (n.projectId) {
          const j = t.find((I) => I.id === n.projectId);
          j &&
            k.push({
              collection: "projects",
              record: {
                ...j,
                payments: (j.payments || []).filter(
                  (I) => (I.paymentId || I.id) !== (n.paymentId || n.id),
                ),
              },
            });
        }
        return v({ upserts: k, deletes: [{ collection: "income", id: n.id }] }, { undo: "حُذف الوارد" });
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        PageHead,
        { title: "المصاريف والواردات", sub: "مصاريف تشغيل المصنع، وواردات المشاريع" },
        React.createElement(
          K,
          { onClick: () => m(!0) },
          React.createElement(D, { name: "plus", size: 16 }),
          " ",
          l === "expenses" ? "مصروف جديد" : "وارد جديد",
        ),
      ),
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(MonthNav, { value: mo, onChange: setMo }),
        mo !== re(Z()) &&
          React.createElement("button", { type: "button", className: "dash-chip", onClick: () => setMo(re(Z())) }, React.createElement(D, { name: "calendar", size: 14 }), " الشهر الحالي"),
      ),
      React.createElement(
        "div",
        { className: "stat-grid cols-3" },
        React.createElement(te, { icon: "trendDown", label: "مصاريف " + __monthLabel(mo), value: N(q), accent: "var(--danger)", onClick: () => c("expenses") }),
        React.createElement(te, { icon: "trendUp", label: "واردات " + __monthLabel(mo), value: N(F), accent: "var(--success)", onClick: () => c("income") }),
        React.createElement(te, { icon: "wallet", label: "الفرق (واردات − مصاريف)", value: N(__r3(F - q)), sub: F - q >= 0 ? "فائض هذا الشهر" : "عجز هذا الشهر", accent: F - q >= 0 ? "var(--success)" : "var(--danger)" }),
      ),
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(
          "div",
          { className: "seg", role: "tablist" },
          segBtn("expenses", "مصاريف المصنع", l, c),
          segBtn("income", "واردات المشاريع", l, c),
        ),
        React.createElement(
          "div",
          { className: "seg" },
          segBtn("month", __monthLabel(mo), scope, setScope),
          segBtn("period", "فترة", scope, setScope),
          segBtn("all", "كل الأشهر", scope, setScope),
        ),
      ),
      scope === "period" && React.createElement(__Period.PeriodPicker, { value: pr, onChange: setPr, today: Z() }),
      scope !== "month" &&
        O.length > 0 &&
        React.createElement("div", { className: "period-total" }, O.length, l === "expenses" ? " مصروف" : " وارد", " · المجموع ", React.createElement("b", null, N([...dayTot.values()].reduce((n, k) => __r3(n + k), 0)))),
      O.length === 0
        ? React.createElement(ae, {
            icon: "wallet",
            title:
              l === "expenses"
                ? "لا توجد مصاريف مسجّلة"
                : "لا توجد واردات مسجّلة",
            sub: scope === "month" ? "في " + __monthLabel(mo) + " — جرّب «كل الأشهر»" : void 0,
          })
        : React.createElement(React.Fragment, null, React.createElement(
            "div",
            {
              ref: pg.anchor,
              className: "ui-card rounded-2xl border overflow-hidden",
              style: {
                background: "var(--card-bg)",
                borderColor: "var(--card-border)",
              },
            },
            React.createElement(
              "div",
              {
                className: "flex flex-col",
                style: { borderColor: "var(--divider)" },
              },
              C.map((n) =>
                React.createElement(
                  React.Fragment,
                  { key: n.day },
                  React.createElement(
                    "div",
                    {
                      className:
                        "flex items-center justify-between px-4 py-2.5 border-b border-t",
                      style: {
                        background: "var(--divider)",
                        borderColor: "var(--card-border)",
                      },
                    },
                    React.createElement(
                      "span",
                      {
                        className: "text-xs font-semibold",
                        style: { color: "var(--text-body)" },
                      },
                      n.day === "unknown"
                        ? "بدون تاريخ"
                        : Nt(n.day),
                    ),
                    React.createElement(
                      "span",
                      {
                        className: "text-xs font-semibold",
                        style: {
                          color:
                            l === "expenses"
                              ? "var(--danger)"
                              : "var(--success)",
                        },
                      },
                      "إجمالي ",
                      l === "expenses"
                        ? "المصاريف"
                        : "الواردات",
                      ": ",
                      N(dayTot.get(n.day) || 0),
                    ),
                  ),
                  React.createElement(
                    "div",
                    {
                      className: "flex flex-col divide-y",
                      style: { borderColor: "var(--divider)" },
                    },
                    n.entries.map((k) => {
                      var j;
                      return React.createElement(
                        "div",
                        {
                          key: k.id,
                          className:
                            "dash-list-row flex items-center justify-between px-4 py-3 gap-2",
                          style: { borderColor: "var(--divider)", borderInlineStart: "4px solid " + (l === "expenses" ? "var(--st-bad)" : k.includeInIncome === !1 ? "var(--st-unknown)" : "var(--st-complete)") },
                        },
                        React.createElement(
                          "div",
                          { className: "min-w-0" },
                          React.createElement(
                            "div",
                            {
                              className: "text-sm font-medium",
                              style: { color: "var(--text-body)" },
                            },
                            l === "expenses"
                              ? k.type
                              : k.customerName || "وارد",
                            " ",
                            l === "income" &&
                              k.includeInIncome === !1 &&
                              React.createElement(
                                se,
                                {
                                  bg: "var(--divider)",
                                  fg: "var(--text-muted)",
                                },
                                "غير محتسب",
                              ),
                          ),
                          React.createElement(
                            "div",
                            {
                              className: "text-xs mt-0.5",
                              style: { color: "var(--text-muted)" },
                            },
                            ut(k.date),
                            " ",
                            k.projectId
                              ? "\xB7 " +
                                  (((j = t.find((I) => I.id === k.projectId)) ==
                                  null
                                    ? void 0
                                    : j.customerName) ||
                                    "مشروع")
                              : "",
                            " ",
                            k.description ? "\xB7 " + k.description : "",
                          ),
                        ),
                        React.createElement(
                          "div",
                          { className: "flex items-center gap-3 shrink-0" },
                          React.createElement(
                            "span",
                            {
                              className: "font-semibold",
                              style: {
                                color:
                                  l === "expenses"
                                    ? "var(--danger)"
                                    : k.includeInIncome === !1
                                      ? "var(--text-muted)"
                                      : "var(--success)",
                              },
                            },
                            l === "expenses"
                              ? "−"
                              : k.includeInIncome === !1
                                ? ""
                                : "+",
                            N(k.amount),
                          ),
                          $ === k.id
                            ? React.createElement(ge, {
                                onConfirm: () => {
                                  (l === "expenses"
                                    ? o("expenses", k.id)
                                    : X(k),
                                    B(null));
                                },
                                onCancel: () => B(null),
                              })
                            : React.createElement(
                                "div",
                                { className: "flex items-center gap-3" },
                                React.createElement(
                                  "button",
                                  {
                                    onClick: () =>
                                      l === "expenses" ? w(k) : h(k),
                                    className: "text-xs",
                                    style: { color: "var(--accent)" },
                                  },
                                  "تعديل",
                                ),
                                React.createElement(
                                  "button",
                                  {
                                    onClick: () => B(k.id),
                                    style: { color: "var(--text-muted)" },
                                  },
                                  React.createElement(D, {
                                    name: "trash",
                                    size: 14,
                                  }),
                                ),
                              ),
                        ),
                      );
                    }),
                  ),
                ),
              ),
            ),
          ), React.createElement(Pager, { pg, unit: l === "expenses" ? "مصروف" : "وارد" })),
      p &&
        l === "expenses" &&
        React.createElement(
          ce,
          {
            title: "مصروف جديد",
            onClose: () => m(!1),
          },
          React.createElement(ot, {
            onAdd: (n) => {
              (b("expenses", n), m(!1));
            },
          }),
        ),
      p &&
        l === "income" &&
        React.createElement(
          ce,
          {
            title: "وارد جديد",
            onClose: () => m(!1),
          },
          React.createElement(st, { projects: t, customers: d, onAdd: U }),
        ),
      u &&
        React.createElement(
          ce,
          {
            title:
              "تعديل المصروف",
            onClose: () => w(null),
          },
          React.createElement(ot, {
            initialExpense: u,
            onAdd: (n) => {
              (b("expenses", n), w(null));
            },
          }),
        ),
      x &&
        React.createElement(
          ce,
          {
            title:
              "تعديل الوارد",
            onClose: () => h(null),
          },
          React.createElement(st, {
            initialIncome: x,
            projects: t,
            customers: d,
            onAdd: U,
          }),
        ),
    );
  }
  function ot({ onAdd: e, initialExpense: a = null }) {
    const [t, r] = y((a == null ? void 0 : a.type) || Qe[0]),
      [i, d] = y(a != null && a.amount ? String(a.amount) : ""),
      [b, v] = y(Be(a == null ? void 0 : a.date)),
      [o, l] = y((a == null ? void 0 : a.description) || ""),
      c = () => {
        if (!H(i) || Number(i) < 0) {
          G(
            "المبلغ يجب أن يكون موجبًا.",
          );
          return;
        }
        e({
          id: (a == null ? void 0 : a.id) || ne(),
          type: t,
          amount: Number(i),
          date: b,
          description: o.trim(),
        });
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (p) => submitOnEnter(p, "حفظ المصروف") },
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "نوع المصروف",
        ),
        React.createElement(
          me,
          { value: t, onChange: (p) => r(p.target.value) },
          Qe.map((p) => React.createElement("option", { key: p }, p)),
        ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "المبلغ"),
          React.createElement(E, {
            type: "number",
            value: i,
            onChange: (p) => d(p.target.value),
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "التاريخ والساعة",
          ),
          React.createElement(E, {
            type: "datetime-local",
            value: b,
            onChange: (p) => v(p.target.value),
          }),
        ),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "وصف (اختياري)",
        ),
        React.createElement(E, {
          value: o,
          onChange: (p) => l(p.target.value),
        }),
      ),
      React.createElement(
        K,
        { onClick: c, full: !0, disabled: !i },
        React.createElement(D, { name: "plus", size: 16 }),
        " ",
        a
          ? "حفظ تعديل المصروف"
          : "حفظ المصروف",
      ),
    );
  }
  function st({
    onAdd: e,
    projects: a,
    customers: t = [],
    initialIncome: r = null,
  }) {
    var T;
    const i =
        (r == null ? void 0 : r.customerId) ||
        (!(r != null && r.projectId) &&
          r != null &&
          r.customerName &&
          ((T = t.find((f) => oe(f.name) === oe(r.customerName))) == null
            ? void 0
            : T.id)) ||
        "",
      [d, b] = y((r == null ? void 0 : r.projectId) || ""),
      [v, o] = y(i),
      [l, c] = y((r == null ? void 0 : r.customerName) || ""),
      [p, m] = y(r != null && r.amount ? String(r.amount) : ""),
      [u, w] = y(Be(r == null ? void 0 : r.date)),
      [x, h] = y((r == null ? void 0 : r.description) || ""),
      [$, B] = y((r == null ? void 0 : r.includeInIncome) !== !1),
      [__send, __busy] = __useLock(e);
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (p) => submitOnEnter(p, "حفظ الوارد") },
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "المشروع (اختياري)",
        ),
        React.createElement(Ge, {
          items: a,
          value: d,
          onSelect: b,
          placeholder:
            "ابحث باسم الزبون أو موقع المشروع...",
          getLabel: (f) =>
            f.customerName + (f.location ? " — " + f.location : ""),
          getSearchText: (f) =>
            [f.customerName, f.location, f.phone, f.dateCreated]
              .filter(Boolean)
              .join(" "),
        }),
      ),
      !d &&
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "الزبون (بدون مشروع)",
          ),
          React.createElement(Ge, {
            items: t,
            value: v,
            onSelect: o,
            placeholder:
              "ابحث باسم الزبون أو رقم هاتفه...",
            getLabel: (f) => f.name + (f.phone ? " — " + f.phone : ""),
            getSearchText: (f) => [f.name, f.phone].filter(Boolean).join(" "),
            emptyText:
              "لا يوجد زبون بهذا الاسم — أضفه من الحسابات أو اكتب الاسم أدناه",
          }),
          v
            ? React.createElement(
                "div",
                {
                  className: "text-xs mt-1",
                  style: { color: "var(--success)" },
                },
                "سيُسجَّل هذا الوارد في حساب الزبون ويُخصم من المستحق عليه.",
              )
            : React.createElement(
                "div",
                { className: "mt-2" },
                React.createElement(
                  R,
                  null,
                  "أو اسم زبون غير مسجّل (لن يرتبط بحساب)",
                ),
                React.createElement(E, {
                  value: l,
                  onChange: (f) => c(f.target.value),
                }),
              ),
        ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "المبلغ"),
          React.createElement(E, {
            type: "number",
            value: p,
            onChange: (f) => m(f.target.value),
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "التاريخ والساعة",
          ),
          React.createElement(E, {
            type: "datetime-local",
            value: u,
            onChange: (f) => w(f.target.value),
          }),
        ),
      ),
      React.createElement(
        "label",
        {
          className: "flex items-center gap-2 text-xs",
          style: { color: "var(--text-body)" },
        },
        React.createElement("input", {
          type: "checkbox",
          checked: $,
          onChange: (f) => B(f.target.checked),
        }),
        " احتساب الدفعة ضمن الواردات",
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "وصف (اختياري)",
        ),
        React.createElement(E, {
          value: x,
          onChange: (f) => h(f.target.value),
        }),
      ),
      React.createElement(
        K,
        {
          onClick: () => {
            if (!H(p)) {
              G(
                "المبلغ يجب أن يكون موجبًا.",
              );
              return;
            }
            const f = a.find((C) => C.id === d),
              O = f ? null : t.find((C) => C.id === v);
            __send({
              ...r,
              id: (r == null ? void 0 : r.id) || ne(),
              paymentId: r == null ? void 0 : r.paymentId,
              projectId: d || null,
              customerId: O ? O.id : null,
              customerName: f ? f.customerName : O ? O.name : l.trim(),
              paymentScope: d ? "project" : "customer",
              amount: Number(p),
              date: u,
              includeInIncome: $,
              description: x.trim(),
            });
          },
          full: !0,
          disabled: !p || __busy,
        },
        React.createElement(D, { name: "plus", size: 16 }),
        " ",
        r
          ? "حفظ تعديل الوارد"
          : "حفظ الوارد",
      ),
    );
  }
  function Ht({
    sub: e,
    setSub: a,
    customers: t,
    suppliers: r,
    workers: i,
    invoices: d,
    upsert: b,
    transact: v,
    remove: o,
    projects: l,
    income: c,
    onOpenProject: p,
    openReq: __openReq,
    onOpened: __onOpened,
    rev: __rev = 0,
  }) {
    const m = {
        customers: {
          label: "عملاء",
          single: "عميل",
          icon: "users",
          collection: "customers",
          data: t,
        },
        suppliers: {
          label: "موردون",
          single: "مورد",
          icon: "briefcase",
          collection: "suppliers",
          data: r,
        },
      },
      __sub = m[e] ? e : "customers",
      u = m[__sub],
      __cusTotal = ke(() => t.reduce((z, J) => __r3(z + Math.max(0, Oe(J, l, c).total)), 0), [t, l, c]),
      __supTotal = ke(() => r.reduce((z, J) => __r3(z + Math.max(0, Se(J, d).owed)), 0), [r, d]);
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(PageHead, { title: "الحسابات والديون", sub: "العملاء والموردون — مع متابعة المستحقات" }),
      React.createElement(
        "div",
        { className: "stat-grid" },
        React.createElement(te, { icon: "users", label: "لنا على العملاء", value: N(__cusTotal), sub: t.length + " عميل", accent: "#7c3aed", onClick: () => a("customers") }),
        React.createElement(te, { icon: "truck", label: "علينا للموردين", value: N(__supTotal), sub: r.length + " مورد", accent: "var(--danger)", onClick: () => a("suppliers") }),
      ),
      React.createElement(
        "div",
        { className: "seg", role: "tablist" },
        Object.entries(m).map(([w, x]) =>
          React.createElement(
            "button",
            { key: w, type: "button", onClick: () => a(w), className: "seg-btn" + (__sub === w ? " is-active" : "") },
            React.createElement(D, { name: x.icon, size: 14 }),
            x.label,
            React.createElement("span", { className: "seg-count" }, x.data.length),
          ),
        ),
      ),
      React.createElement(Kt, {
        key: __sub,
        kind: __sub,
        label: u.label,
        single: u.single,
        icon: u.icon,
        collection: u.collection,
        data: u.data,
        invoices: d,
        upsert: b,
        transact: v,
        remove: o,
        projects: l,
        income: c,
        onOpenProject: p,
        openReq: __openReq,
        onOpened: __onOpened,
        rev: __rev,
      }),
    );
  }
  function Kt({
    kind: e,
    label: a,
    single: __single,
    icon: t,
    collection: r,
    data: i,
    invoices: d,
    upsert: b,
    transact: v,
    remove: o,
    projects: l,
    income: c,
    onOpenProject: p,
    openReq: __openReq,
    onOpened: __onOpened,
    rev: __rev = 0,
  }) {
    const [m, u] = y(""),
      [w, x] = y(!1),
      [h, $] = y(null),
      __opened = __useOpen(__openReq, [e.slice(0, -1)], $, __onOpened),
      B = i.filter((C) => !m || C.name.includes(m)).sort((x1, x2) => String(x1.name || "").localeCompare(String(x2.name || ""), "ar")),
      pg = __usePaged(B, 12, m),
      S = i.find((C) => C.id === h),
      T =
        e === "customers" && S
          ? l.filter(
              (C) =>
                C.customerId === S.id ||
                (!C.customerId && C.customerName === S.name),
            )
          : null,
      f = S
        ? d.filter((C) =>
            e === "suppliers"
              ? C.supplierId === S.id
              : e === "customers" &&
                (C.customerId === S.id ||
                  (!C.customerId && oe(C.customerName) === oe(S.name))),
          )
        : [],
      O = (C, __opts) => {
        const q = [{ collection: r, record: C }];
        return (
          e === "customers" &&
            S &&
            C.name !== S.name &&
            l
              .filter(
                (F) =>
                  F.customerId === S.id ||
                  (!F.customerId && F.customerName === S.name),
              )
              .forEach((F) =>
                q.push({
                  collection: "projects",
                  record: { ...F, customerName: C.name },
                }),
              ),
          v({ upserts: q }, __opts)
        );
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-4" },
      React.createElement(
        "div",
        { className: "flex items-center gap-3 flex-wrap" },
        React.createElement(
          "div",
          { className: "relative flex-1 min-w-[180px]" },
          React.createElement(
            "span",
            {
              className: "absolute right-3 top-1/2 -translate-y-1/2",
              style: { color: "var(--text-muted)" },
            },
            React.createElement(D, { name: "search", size: 15 }),
          ),
          React.createElement("input", {
            value: m,
            onChange: (C) => u(C.target.value),
            placeholder: `بحث بالاسم بين ${a}...`,
            className:
              "w-full rounded-lg border pr-9 pl-3 py-2 text-sm outline-none",
            style: {
              background: "var(--input-bg)",
              borderColor: "var(--card-border)",
              color: "var(--text-strong)",
            },
          }),
        ),
        React.createElement(ImportButton, { kind: r, existing: i, transact: v }),
        React.createElement(
          K,
          { onClick: () => x(!0) },
          React.createElement(D, { name: "plus", size: 16 }),
          " إضافة ",
          __single,
        ),
      ),
      B.length === 0
        ? React.createElement(ae, {
            icon: t,
            title: m ? "لا توجد نتائج مطابقة" : `لا يوجد ${a} مسجّلون بعد`,
          })
        : React.createElement(React.Fragment, null, React.createElement(
            "div",
            { ref: pg.anchor, className: "list-grid" },
            pg.items.map((C) => {
              /* الموردون: نفس رصيد كشف الحساب المعروض داخل صفحة المورد ولوحة التحكم */
              const __st = e === "suppliers" ? Se(C, d) : null,
                q = e === "customers" ? Oe(C, l, c).total : __st ? (__st.owed > 0 ? __st.owed : -__st.credit) : we(C);
              return React.createElement(
                "button",
                {
                  key: C.id,
                  type: "button",
                  onClick: () => $(C.id),
                  className: "item-card " + (q > 0 ? "edge-bad" : q < 0 ? "edge-good" : "edge-neutral"),
                },
                React.createElement(
                  "div",
                  { className: "flex items-center justify-between" },
                  React.createElement(
                    "div",
                    {
                      className: "font-semibold",
                      style: { color: "var(--text-strong)" },
                    },
                    C.name,
                  ),
                  React.createElement(D, {
                    name: t,
                    size: 16,
                    color: "var(--text-muted)",
                  }),
                ),
                C.phone &&
                  React.createElement(
                    "div",
                    {
                      className: "text-xs flex items-center gap-1",
                      style: { color: "var(--text-muted)" },
                    },
                    React.createElement(D, { name: "phone", size: 11 }),
                    " ",
                    C.phone,
                  ),
                React.createElement(
                  "div",
                  {
                    className: "pt-2 border-t",
                    style: { borderColor: "var(--divider)" },
                  },
                  q > 0 &&
                    React.createElement(
                      se,
                      { bg: "var(--warn-bg)", fg: "var(--danger)" },
                      e === "suppliers"
                        ? "علينا"
                        : "عليه",
                      " ",
                      N(q),
                    ),
                  q < 0 &&
                    React.createElement(
                      se,
                      { bg: "var(--good-bg)", fg: "var(--success)" },
                      e === "suppliers" ? "لنا" : "له",
                      " ",
                      N(-q),
                    ),
                  q === 0 &&
                    React.createElement(
                      se,
                      { bg: "var(--divider)", fg: "var(--text-muted)" },
                      "لا يوجد رصيد",
                    ),
                ),
              );
            }),
          ), React.createElement(Pager, { pg, unit: __single === "عميل" ? "عميل" : "مورد" })),
      w &&
        React.createElement(
          ce,
          {
            title: `إضافة ${__single}`,
            onClose: () => x(!1),
          },
          React.createElement(Zt, {
            existing: i,
            onAdd: (C) => {
              (b(r, C), x(!1));
            },
          }),
        ),
      S &&
        React.createElement(ea, {
          key: S.id + "|" + __rev,
          contact: S,
          label: a,
          icon: t,
          invoices: d,
          relatedInvoices: f,
          onClose: () => $(null),
          onSave: O,
          onDelete: () => {
            if (T && FD.projects.customerDeleteBlockers(S, T, c).length) return;
            if (e === "suppliers" && f.length) return G("لا يمكن حذف مورد له فواتير.");
            (o(r, S.id), $(null));
          },
          relatedProjects: T,
          income: c,
          onOpenProject: p,
          existing: i.filter((C) => C.id !== S.id),
          onAddIncome: (rec) => b("income", rec),
          onDeleteIncome: (id) => o("income", id),
          onApplyBatch: (batch) => v(batch),
        }),
    );
  }
  function Zt({ onAdd: e, existing: a = [], withOpening: wo = !1 }) {
    const [oType, setOType] = y("credit"),
      [oAmount, setOAmount] = y(""),
      [oDate, setODate] = y(() => Z()),
      [t, r] = y(""),
      [i, d] = y(""),
      [b, v] = y("");
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "contact") },
      React.createElement(
        "div",
        null,
        React.createElement(R, null, "الاسم"),
        React.createElement(E, {
          value: t,
          onChange: (l) => r(l.target.value),
        }),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "رقم الهاتف (اختياري)",
        ),
        React.createElement(E, {
          value: i,
          onChange: (l) => d(l.target.value),
        }),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "ملاحظات (اختياري)",
        ),
        React.createElement(E, {
          value: b,
          onChange: (l) => v(l.target.value),
        }),
      ),
      wo &&
        React.createElement(
          "div",
          { className: "gp-block" },
          React.createElement("div", { className: "gp-title" }, "الرصيد الافتتاحي ", React.createElement("small", null, "(اختياري)")),
          React.createElement(
            "div",
            { className: "grid grid-cols-3 gap-2" },
            React.createElement("div", null, React.createElement(R, null, "الحالة"), React.createElement(me, { value: oType, onChange: (l) => setOType(l.target.value) }, React.createElement("option", { value: "credit" }, "له"), React.createElement("option", { value: "debit" }, "عليه"))),
            React.createElement("div", null, React.createElement(R, null, "المبلغ"), React.createElement(E, { type: "number", inputMode: "decimal", value: oAmount, onChange: (l) => setOAmount(l.target.value), placeholder: "0" })),
            React.createElement("div", null, React.createElement(R, null, "التاريخ"), React.createElement(E, { type: "date", value: oDate, onChange: (l) => setODate(l.target.value) })),
          ),
        ),
      React.createElement(
        K,
        {
          onClick: () => {
            if (t.trim()) {
              if (qe(a, t)) {
                G(
                  "هذا الاسم مسجل مسبقًا.",
                );
                return;
              }
              const hasOpening = wo && String(oAmount).trim() !== "" && Number(oAmount) !== 0;
              if (hasOpening && !H(oAmount)) return G("مبلغ الرصيد الافتتاحي يجب أن يكون موجبًا، واختر «له» أو «عليه».");
              if (hasOpening && !/^\d{4}-\d{2}-\d{2}$/.test(oDate)) return G("اختر تاريخ الرصيد الافتتاحي.");
              e({
                id: ne(),
                name: t.trim(),
                phone: i.trim(),
                notes: b.trim(),
                transactions: hasOpening ? FD.workers.withOpening([], { id: ne(), date: oDate, type: oType, amount: Number(oAmount), note: "" }) : [],
              });
            }
          },
          full: !0,
          enter: "contact",
          disabled: !t.trim(),
        },
        React.createElement(D, { name: "plus", size: 16 }),
        " إضافة",
      ),
    );
  }
  function ea({
    contact: e,
    label: a,
    icon: t,
    invoices: r = [],
    relatedInvoices: i = [],
    onClose: d,
    onSave: b,
    onDelete: v,
    relatedProjects: o,
    income: l = [],
    onOpenProject: c,
    existing: p = [],
    onAddIncome: __addIncome,
    onDeleteIncome: __delIncome,
    onApplyBatch: __applyBatch,
  }) {
    const __custBlock = (o ? FD.projects.customerDeleteBlockers(e, o, l) : []).concat(
        a === "موردون" && i.length ? [i.length + " فاتورة"] : [],
      ),
      [m, u] = y(e),
      [w, x] = y(!1),
      [h, $] = y("debit"),
      [B, S] = y(""),
      [T, f] = y(""),
      [O, C] = y(null),
      [q, F] = y(""),
      [U, X] = y(Z()),
      [n, k] = y(""),
      [__txDate, __setTxDate] = y(Z()),
      j = ye(null),
      I = ye(null);
    const [__gpAmt, __setGpAmt] = y(""),
      [__gpDate, __setGpDate] = y(Le()),
      [__gpNote, __setGpNote] = y(""),
      [__gpDel, __setGpDel] = y(null),
      [__gpSel, __setGpSel] = y([]),
      __txBox = ye(null),
      __base = ye(e),
      __tok = ye({}),
      __save = ye(b);
    __save.current = b;
    be(() => {
      const old = __base.current;
      if (old === e) return;
      __base.current = e;
      u((cur) => FD.merge.merge(old, cur, e));
      if (I.current) I.current = FD.merge.merge(old, I.current, e);
    }, [e]);
    const M = () => {
        (j.current && clearTimeout(j.current),
          (j.current = null),
          (I.current = null),
          SAVE.setDirty(__tok.current, !1));
      },
      s = () => {
        const _ = I.current;
        (M(), _ && __save.current({ ..._, __base: __base.current }));
      },
      __flush = ye(s);
    __flush.current = s;
    be(() => {
      const _ = () => document.hidden && __flush.current();
      document.addEventListener("visibilitychange", _);
      return () => (document.removeEventListener("visibilitychange", _), __flush.current());
    }, []);
    /* z: احفظ فورًا وأرجع نجاح الحفظ. opts تمر لطبقة البيانات (نص التراجع). */
    const g = (_, z = !1, opts) => {
        const J = { ...(I.current || m), ..._ };
        if ((u(J), z)) {
          M();
          return Promise.resolve(__save.current({ ...J, __base: __base.current }, opts));
        }
        ((I.current = J),
          SAVE.setDirty(__tok.current, !0),
          j.current && clearTimeout(j.current),
          (j.current = setTimeout(() => __flush.current(), 650)));
      },
      A = () => {
        (s(), d());
      },
      W = () => {
        (M(), v());
      },
      L = m.transactions || [],
      Q = a === "موردون" ? Se(m, r) : null,
      /* المورد: الحركات المسجّلة يدويًا من بطاقته فقط (بلا فواتير ولا سدادات) */
      P = Q ? Q.manualNet : we(m),
      __net = Q ? __r3(Q.owed - Q.credit) : 0,
      __openRows = Q ? Q.rows.filter((_) => _.remaining > 0) : [],
      __invMore = __useMore(__openRows, e.id),
      __txMore = __useMore([...L].sort((x1, x2) => String(x2.date || "").localeCompare(String(x1.date || ""))), e.id),
      ee = qe(p, m.name),
      V = (o || []).reduce(
        (_, z) => {
          const J = Ce(z, l);
          return {
            cost: _.cost + J.cost,
            paid: _.paid + J.paid,
            remaining: _.remaining + J.remaining,
            surplus: _.surplus + J.surplus,
          };
        },
        { cost: 0, paid: 0, remaining: 0, surplus: 0 },
      ),
      ue = V.remaining,
      ze = o != null ? We(m, l) : [],
      Me = ze.reduce((_, z) => __r3(_ + Number(z.amount || 0)), 0),
      fe = P + ue - V.surplus - Me,
      Re = () => {
        if (!H(B) || Number(B) < 0) {
          G(
            "مبلغ الحركة يجب أن يكون موجبًا.",
          );
          return;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(__txDate || "")) {
          G("اختر تاريخ الحركة.");
          return;
        }
        const _ = {
          id: ne(),
          date: __txDate,
          type: h,
          amount: Number(B),
          note: T.trim(),
        };
        (g({ transactions: [_, ...L] }, !0), S(""), f(""), __setTxDate(Z()), __focusIn(__txBox, "input[type=number]"));
      },
      Xe = (_) => {
        (g({ transactions: L.filter((z) => z.id !== _) }, !0, { undo: "حُذفت الحركة" }), C(null));
      },
      Ne = () => {
        if (!H(q)) {
          G(
            "أدخل مبلغ سداد موجبًا.",
          );
          return;
        }
        const _ = Number(q),
          z = {
            id: ne(),
            date: U || Z(),
            type: "credit",
            amount: _,
            note:
              n.trim() ||
              "سداد عام للمورد",
            supplierPayment: !0,
            allocations: At(m, r, _),
          };
        (g({ transactions: [z, ...L] }, !0).then(
          (ok) =>
            ok &&
            G(
              z.allocations.length
                ? "تم تسجيل السداد وتوزيعه على أقدم الفواتير."
                : "تم تسجيل السداد كرصيد لنا عند المورد.",
              "success",
            ),
        ),
          F(""),
          k(""),
          X(Z()));
      };
    const __gpEligible = o != null ? FD.projects.payableProjects(m, o, l) : [],
      __gpSelected = __gpSel.filter((id) => __gpEligible.some((x) => x.project.id === id)),
      __gpAlloc = H(__gpAmt) ? FD.projects.allocateGeneralPayment({ amount: __gpAmt, projectIds: __gpSelected, projects: o || [], income: l }) : null;
    const __saveGeneralPayment = () => {
      if (!H(__gpAmt)) {
        G("أدخل مبلغ سداد موجبًا.");
        return;
      }
      const out = FD.projects.buildGeneralPayment({ customer: m, amount: __gpAmt, date: Be(__gpDate), note: __gpNote, projectIds: __gpSelected, projects: o || [], income: l, newId: ne });
      const __saved = Promise.resolve(__applyBatch({ upserts: out.upserts }));
      __setGpAmt("");
      __setGpNote("");
      __setGpDate(Le());
      __setGpSel([]);
      __saved.then((ok) => ok && G(
        out.parts.length
          ? "تم تسجيل السداد العام: وُزّع " + N(out.total - out.surplus) + " على " + out.parts.length + " مشروع" + (out.surplus > 0 ? " وأُضيف " + N(out.surplus) + " لرصيد العميل." : ".")
          : "تم تسجيل السداد العام وإضافته إلى الواردات.",
        "success",
      ));
    };
    return React.createElement(
      ce,
      { title: m.name, onClose: A, wide: !0, status: !0 },
      React.createElement(
        "div",
        { className: "flex flex-col gap-4" },
        React.createElement(
          "div",
          { className: "grid sm:grid-cols-2 gap-3" },
          React.createElement(
            "div",
            null,
            React.createElement(R, null, "الاسم"),
            React.createElement(E, {
              value: m.name,
              onChange: (_) => g({ name: _.target.value }),
            }),
            ee &&
              React.createElement(
                "div",
                {
                  className: "text-xs mt-1",
                  style: { color: "var(--danger)" },
                },
                "يوجد اسم مطابق مسجّل مسبقًا — تأكد أنه ليس تكرارًا لنفس الجهة.",
              ),
          ),
          React.createElement(
            "div",
            null,
            React.createElement(
              R,
              null,
              "رقم الهاتف",
            ),
            React.createElement(E, {
              value: m.phone,
              onChange: (_) => g({ phone: _.target.value }),
            }),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "ملاحظات",
          ),
          React.createElement(E, {
            value: m.notes,
            onChange: (_) => g({ notes: _.target.value }),
          }),
        ),
        (o != null || a === "موردون") &&
          React.createElement(
            "button",
            {
              type: "button",
              onClick: () =>
                Rt(
                  a === "موردون"
                    ? "supplier"
                    : "customer",
                  m,
                  { invoices: r, projects: o || [], income: l },
                ),
              className:
                "print-button print-button-statement w-full rounded-lg border px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-2",
              style: {
                borderColor: "#2563eb",
                color: "#1d4ed8",
                background: "#eff6ff",
              },
            },
            React.createElement(D, { name: "printer", size: 16 }),
            " كشف حساب",
          ),
        React.createElement(
          "div",
          {
            className: "rounded-xl p-3 flex items-center justify-between",
            style: {
              background:
                P > 0
                  ? "var(--warn-bg)"
                  : P < 0
                    ? "var(--good-bg)"
                    : "var(--divider)",
            },
          },
          React.createElement(
            "span",
            { className: "text-sm", style: { color: "var(--text-body)" } },
            a === "موردون"
              ? "الرصيد اليدوي للمورد"
              : "الرصيد اليدوي للعميل",
          ),
          React.createElement(
            "span",
            {
              className: "font-bold text-lg",
              style: {
                color:
                  P > 0
                    ? "var(--danger)"
                    : P < 0
                      ? "var(--success)"
                      : "var(--text-strong)",
              },
            },
            P === 0
              ? "لا يوجد"
              : P > 0
                ? a === "موردون"
                  ? `علينا ${N(P)}`
                  : `عليه ${N(P)}`
                : a === "موردون"
                  ? `لنا ${N(-P)}`
                  : `له ${N(-P)}`,
          ),
        ),
        Q &&
          React.createElement(
            "div",
            {
              className: "rounded-xl p-3 flex items-center justify-between gap-3",
              style: { background: __net > 0 ? "var(--warn-bg)" : __net < 0 ? "var(--good-bg)" : "var(--divider)" },
            },
            React.createElement(
              "span",
              { className: "text-sm", style: { color: "var(--text-body)" } },
              "إجمالي المستحق",
              React.createElement("small", { className: "block text-xs", style: { color: "var(--text-muted)" } }, "الفواتير الآجلة + الرصيد اليدوي − السداد"),
            ),
            React.createElement(
              "span",
              { className: "font-bold text-lg shrink-0", style: { color: __net > 0 ? "var(--danger)" : __net < 0 ? "var(--success)" : "var(--text-strong)" } },
              __net === 0 ? "لا يوجد" : __net > 0 ? `علينا ${N(__net)}` : `لنا ${N(-__net)}`,
            ),
          ),
        a === "موردون" &&
          Q &&
          React.createElement(
            "div",
            {
              className: "rounded-xl border p-3 flex flex-col gap-3",
              style: { borderColor: "var(--card-border)" },
            },
            React.createElement(
              R,
              null,
              "الحساب العام للمورد",
            ),
            React.createElement(
              "div",
              { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs" },
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: { background: "var(--divider)" },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "إجمالي الفواتير الآجلة",
                ),
                React.createElement(
                  "strong",
                  { style: { color: "var(--text-strong)" } },
                  N(Q.totalInvoices),
                ),
              ),
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: { background: "var(--good-bg)" },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "المدفوع",
                ),
                React.createElement(
                  "strong",
                  { style: { color: "var(--success)" } },
                  N(Q.invoicePaid),
                ),
              ),
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: {
                    background: Q.owed ? "var(--warn-bg)" : "var(--good-bg)",
                  },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "مستحق علينا",
                ),
                React.createElement(
                  "strong",
                  {
                    style: {
                      color: Q.owed ? "var(--danger)" : "var(--success)",
                    },
                  },
                  N(Q.owed),
                ),
              ),
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: {
                    background: Q.credit ? "var(--good-bg)" : "var(--divider)",
                  },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "مستحق لنا",
                ),
                React.createElement(
                  "strong",
                  { style: { color: "var(--success)" } },
                  N(Q.credit),
                ),
              ),
            ),
            React.createElement(
              "div",
              {
                className: "rounded-lg border p-3 flex flex-col gap-2",
                style: { borderColor: "var(--card-border)" },
                onKeyDown: (ev) => submitOnEnter(ev, "supplier-payment"),
              },
              React.createElement(
                "div",
                {
                  className: "text-sm font-medium",
                  style: { color: "var(--text-body)" },
                },
                "تسجيل سداد عام",
              ),
              React.createElement(
                "div",
                { className: "grid grid-cols-2 gap-2" },
                React.createElement(E, {
                  type: "number",
                  placeholder:
                    "مبلغ السداد",
                  value: q,
                  onChange: (_) => F(_.target.value),
                }),
                React.createElement(E, {
                  type: "date",
                  value: U,
                  onChange: (_) => X(_.target.value),
                }),
              ),
              React.createElement(E, {
                placeholder:
                  "ملاحظة (اختياري)",
                value: n,
                onChange: (_) => k(_.target.value),
              }),
              React.createElement(
                "div",
                { className: "text-xs", style: { color: "var(--text-muted)" } },
                "يوزّع السداد تلقائيًا على أقدم الفواتير غير المسددة، وأي زيادة تصبح رصيدًا لنا عند المورد.",
              ),
              React.createElement(
                K,
                { onClick: Ne, full: !0, disabled: !q, enter: "supplier-payment" },
                React.createElement(D, { name: "plus", size: 16 }),
                " تسجيل السداد",
              ),
            ),
            React.createElement(
              "div",
              { className: "flex flex-col gap-1", ref: __invMore.anchor },
              React.createElement(
                "div",
                {
                  className: "text-xs font-medium",
                  style: { color: "var(--text-muted)" },
                },
                "الفواتير الآجلة غير المسددة",
                __openRows.length ? " (" + __openRows.length + ")" : "",
              ),
              __openRows.length === 0
                ? React.createElement(
                    "div",
                    {
                      className: "text-xs",
                      style: { color: "var(--text-muted)" },
                    },
                    Q.rows.length ? "كل الفواتير الآجلة مسددة." : "لا توجد فواتير آجلة لهذا المورد.",
                  )
                : __invMore.items.map((_) =>
                    React.createElement(
                      "div",
                      {
                        key: _.invoice.id,
                        className:
                          "flex items-center justify-between text-xs py-1.5 border-b",
                        style: { borderColor: "var(--divider)" },
                      },
                      React.createElement(
                        "span",
                        null,
                        "#",
                        _.invoice.invoiceNumber || _.invoice.id,
                        " \xB7 ",
                        _.invoice.date,
                      ),
                      React.createElement(
                        "span",
                        { style: { color: "var(--danger)" } },
                        _.paid > 0 && React.createElement("span", { style: { color: "var(--text-muted)" } }, "من ", N(_.invoice.amount), " \xB7 "),
                        `متبقي ${N(_.remaining)}`,
                      ),
                    ),
                  ),
              React.createElement(MoreBar, { m: __invMore }),
            ),
          ),
        o != null &&
          React.createElement(
            "div",
            {
              className: "rounded-xl border p-3 flex flex-col gap-2",
              style: { borderColor: "var(--card-border)" },
            },
            React.createElement(
              R,
              null,
              "مشاريع هذا العميل (",
              o.length,
              ")",
            ),
            React.createElement(
              "div",
              {
                className: "rounded-lg p-3 flex items-center justify-between",
                style: {
                  background: fe > 0 ? "var(--warn-bg)" : "var(--good-bg)",
                },
              },
              React.createElement(
                "span",
                { className: "text-sm", style: { color: "var(--text-body)" } },
                "الإجمالي الكلي المستحق (الرصيد + باقي المشاريع − الدفعات المباشرة)",
              ),
              React.createElement(
                "span",
                {
                  className: "font-bold text-lg",
                  style: { color: fe > 0 ? "var(--danger)" : "var(--success)" },
                },
                fe > 0
                  ? N(fe)
                  : fe < 0
                    ? "رصيد للعميل " +
                      N(-fe)
                    : "لا يوجد",
              ),
            ),
            React.createElement(
              "div",
              { className: "text-xs", style: { color: "var(--text-muted)" } },
              "الرصيد اليدوي أعلاه لا يشمل دفعات المشاريع، وتُحتسب دفعات المشاريع في الملخص أدناه بشكل منفصل.",
            ),
            React.createElement(
              "div",
              { className: "grid grid-cols-3 gap-2 text-xs" },
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: { background: "var(--divider)" },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "تكلفة المشاريع",
                ),
                React.createElement(
                  "strong",
                  { style: { color: "var(--text-strong)" } },
                  N(V.cost),
                ),
              ),
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: { background: "var(--good-bg)" },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  "مجموع الواصل",
                ),
                React.createElement(
                  "strong",
                  { style: { color: "var(--success)" } },
                  N(V.paid),
                ),
              ),
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2",
                  style: {
                    background: ue ? "var(--warn-bg)" : "var(--good-bg)",
                  },
                },
                React.createElement(
                  "div",
                  { style: { color: "var(--text-muted)" } },
                  ue
                    ? "الباقي العام"
                    : "الحالة",
                ),
                React.createElement(
                  "strong",
                  { style: { color: ue ? "var(--danger)" : "var(--success)" } },
                  ue ? N(ue) : "خالص",
                ),
              ),
            ),
            V.surplus > 0 &&
              React.createElement(
                "div",
                { className: "text-xs", style: { color: "var(--success)" } },
                "زيادة مدفوعة في مشاريع مكتملة (رصيد للعميل): ",
                N(V.surplus),
              ),
            o != null &&
              React.createElement(
                "div",
                {
                  className: "rounded-lg border p-3 flex flex-col gap-2",
                  style: { borderColor: "var(--card-border)" },
                  onKeyDown: (ev) => submitOnEnter(ev, "customer-payment"),
                },
                React.createElement("div", { className: "text-sm font-medium", style: { color: "var(--text-body)" } }, "تسجيل سداد عام من العميل"),
                React.createElement(
                  "div",
                  { className: "grid grid-cols-2 gap-2" },
                  React.createElement(E, { type: "number", placeholder: "المبلغ المستلم", value: __gpAmt, onChange: (ev) => __setGpAmt(ev.target.value) }),
                  React.createElement(E, { type: "datetime-local", value: __gpDate, onChange: (ev) => __setGpDate(ev.target.value) }),
                ),
                React.createElement(E, { placeholder: "ملاحظة (اختياري)", value: __gpNote, onChange: (ev) => __setGpNote(ev.target.value) }),
                React.createElement(
                  "div",
                  { className: "gp-block" },
                  React.createElement("div", { className: "gp-title" }, "توزيع السداد على مشاريع مكتملة", React.createElement("small", null, " (اختياري، بترتيب اختيارك)")),
                  __gpEligible.length === 0
                    ? React.createElement("div", { className: "gp-empty" }, "لا توجد مشاريع مكتملة عليها باقٍ، فسيُسجَّل المبلغ كله رصيدًا للعميل.")
                    : React.createElement(
                        "div",
                        { className: "gp-list" },
                        __gpEligible.map(({ project: pj, summary: sm }) => {
                          const pos = __gpSelected.indexOf(pj.id);
                          const part = __gpAlloc && __gpAlloc.parts.find((x) => x.projectId === pj.id);
                          const no = FD.invoiceNumber.formatInvoiceNumber(pj.invoiceSerial);
                          return React.createElement(
                            "button",
                            {
                              key: pj.id,
                              type: "button",
                              className: "gp-option" + (pos >= 0 ? " is-selected" : ""),
                              "aria-pressed": pos >= 0,
                              onClick: () => __setGpSel((prev) => (prev.includes(pj.id) ? prev.filter((x) => x !== pj.id) : [...prev, pj.id])),
                            },
                            React.createElement("span", { className: "gp-order" }, pos >= 0 ? pos + 1 : ""),
                            React.createElement("span", { className: "gp-main" }, React.createElement("b", null, pj.location || pj.customerName), React.createElement("small", null, (no ? "#" + no + " · " : "") + (pj.dateCreated || ""))),
                            React.createElement("span", { className: "gp-amount" }, part ? React.createElement("em", null, "← " + N(part.amount)) : null, React.createElement("span", null, "باقي " + N(sm.remaining))),
                          );
                        }),
                      ),
                  __gpAlloc &&
                    (__gpAlloc.parts.length > 0 || __gpAlloc.surplus > 0) &&
                    React.createElement(
                      "div",
                      { className: "gp-preview" },
                      React.createElement("div", { className: "gp-preview-title" }, "المعاينة قبل الحفظ"),
                      __gpAlloc.parts.map((part) => {
                        const pj = (o || []).find((x) => x.id === part.projectId);
                        return React.createElement(
                          "div",
                          { key: part.projectId, className: "gp-line" },
                          React.createElement("span", null, (pj && (pj.location || pj.customerName)) || ""),
                          React.createElement("b", null, "← " + N(part.amount)),
                          React.createElement("small", { className: part.covers ? "is-good" : "" }, part.covers ? "يغطي الباقي ✓" : "يبقى " + N(part.remaining - part.amount)),
                        );
                      }),
                      __gpAlloc.surplus > 0 &&
                        React.createElement(
                          "div",
                          { className: "gp-line is-credit" },
                          React.createElement("span", null, "رصيد للعميل"),
                          React.createElement("b", null, "← " + N(__gpAlloc.surplus)),
                          React.createElement("small", null, "زيادة تُضاف تلقائيًا"),
                        ),
                    ),
                ),
                React.createElement("div", { className: "text-xs", style: { color: "var(--text-muted)" } }, "يُسجَّل المبلغ واردًا بتاريخه. ما يُوزَّع على مشاريع يُسجَّل دفعةً عادية على كل مشروع بالتاريخ نفسه، وما يزيد (أو كل المبلغ إن لم تختر مشاريع) يُضاف لرصيد العميل."),
                React.createElement(K, { onClick: __saveGeneralPayment, full: !0, disabled: !__gpAmt, enter: "customer-payment" }, React.createElement(D, { name: "plus", size: 16 }), " تسجيل السداد العام"),
              ),
            ze.length > 0 &&
              React.createElement(
                "div",
                {
                  className: "rounded-lg p-2 text-xs flex flex-col gap-1",
                  style: { background: "var(--good-bg)" },
                },
                React.createElement(
                  "div",
                  {
                    className: "font-medium",
                    style: { color: "var(--success)" },
                  },
                  "دفعات مباشرة بدون مشروع: ",
                  N(Me),
                ),
                ze.map((_) =>
                  React.createElement(
                    "div",
                    {
                      key: _.id,
                      className: "flex items-center justify-between",
                      style: { color: "var(--text-body)" },
                    },
                    React.createElement(
                      "span",
                      null,
                      _.date,
                      _.description ? " \xB7 " + _.description : "",
                    ),
                    React.createElement(
                      "span",
                      { className: "flex items-center gap-2" },
                      N(_.amount),
                      __gpDel === _.id
                        ? React.createElement(ge, { onConfirm: () => (__delIncome(_.id), __setGpDel(null)), onCancel: () => __setGpDel(null) })
                        : React.createElement("button", { onClick: () => __setGpDel(_.id), style: { color: "var(--text-muted)" } }, React.createElement(D, { name: "trash", size: 12 })),
                    ),
                  ),
                ),
              ),
            o.length === 0
              ? React.createElement(
                  "div",
                  {
                    className: "text-xs",
                    style: { color: "var(--text-muted)" },
                  },
                  "لا توجد مشاريع مرتبطة بهذا العميل بعد",
                )
              : React.createElement(
                  "div",
                  {
                    className: "flex flex-col divide-y",
                    style: { borderColor: "var(--divider)" },
                  },
                  o.map((_) => {
                    const z = Ce(_, l),
                      J = z.cost;
                    return React.createElement(
                      "button",
                      {
                        key: _.id,
                        onClick: () => {
                          (c(_.id), d());
                        },
                        className:
                          "flex items-center justify-between py-2 text-right",
                        style: { borderColor: "var(--divider)" },
                      },
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          {
                            className: "text-sm",
                            style: { color: "var(--text-body)" },
                          },
                          _.location ||
                            "بدون موقع",
                        ),
                        React.createElement(
                          "div",
                          {
                            className: "text-xs",
                            style: { color: "var(--text-muted)" },
                          },
                          _.dateCreated,
                          " \xB7 ",
                          _.productType,
                        ),
                      ),
                      React.createElement(
                        "div",
                        { className: "flex items-center gap-2" },
                        React.createElement(StatusPill, { status: _.status }),
                        React.createElement(SettleMark, { summary: z, compact: !0 }),
                        React.createElement(
                          "span",
                          {
                            className: "text-xs",
                            style: {
                              color: z.remaining
                                ? "var(--danger)"
                                : "var(--success)",
                            },
                          },
                          z.remaining
                            ? `باقي ${N(z.remaining)}`
                            : z.surplus
                              ? `رصيد ${N(z.surplus)}`
                              : z.settled
                                ? "خالص"
                                : "بانتظار الكيل",
                        ),
                        React.createElement(
                          "span",
                          {
                            className: "text-sm font-medium",
                            style: { color: "var(--text-strong)" },
                          },
                          N(J),
                        ),
                      ),
                    );
                  }),
                ),
          ),
        React.createElement(
          "div",
          {
            className: "rounded-xl border p-3 flex flex-col gap-2",
            style: { borderColor: "var(--card-border)" },
            ref: __txBox,
            onKeyDown: (ev) => submitOnEnter(ev, "contact-tx"),
          },
          React.createElement(
            R,
            null,
            a === "موردون"
              ? "حركة يدوية (غير مرتبطة بفاتورة)"
              : "تسجيل حركة جديدة",
          ),
          React.createElement(
            "div",
            { className: "grid grid-cols-2 gap-2" },
            React.createElement(
              me,
              { value: h, onChange: (_) => $(_.target.value) },
              React.createElement(
                "option",
                { value: "debit" },
                a === "موردون"
                  ? "زيادة مستحق علينا"
                  : "زيادة دين عليه",
              ),
              React.createElement(
                "option",
                { value: "credit" },
                a === "موردون"
                  ? "رصيد لنا / تسوية"
                  : "تسديد / دفعة منه",
              ),
            ),
            React.createElement(E, {
              type: "number",
              placeholder: "المبلغ",
              value: B,
              onChange: (_) => S(_.target.value),
            }),
          ),
          React.createElement(
            "div",
            { className: "grid grid-cols-2 gap-2" },
            React.createElement(E, {
              type: "date",
              value: __txDate,
              onChange: (_) => __setTxDate(_.target.value),
              "aria-label": "تاريخ الحركة",
            }),
            React.createElement(E, {
              placeholder:
                "ملاحظة (اختياري)",
              value: T,
              onChange: (_) => f(_.target.value),
            }),
          ),
          React.createElement(
            K,
            { onClick: Re, full: !0, disabled: !B, enter: "contact-tx" },
            React.createElement(D, { name: "plus", size: 16 }),
            " تسجيل الحركة",
          ),
        ),
        L.length === 0
          ? React.createElement(ae, {
              icon: t,
              title:
                "لا توجد حركات مسجّلة بعد",
            })
          : React.createElement(
              "div",
              {
                className: "flex flex-col divide-y",
                style: { borderColor: "var(--divider)" },
                ref: __txMore.anchor,
              },
              __txMore.items.map((_) =>
                React.createElement(
                  "div",
                  {
                    key: _.id,
                    className: "flex items-center justify-between py-2.5",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "div",
                    { className: "flex items-center gap-2" },
                    React.createElement(D, {
                      name: _.type === "debit" ? "trendUp" : "trendDown",
                      size: 14,
                      color:
                        _.type === "debit" ? "var(--danger)" : "var(--success)",
                    }),
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        "div",
                        {
                          className: "text-sm",
                          style: { color: "var(--text-body)" },
                        },
                        _.note ||
                          (_.type === "debit"
                            ? "زيادة دين"
                            : "تسديد"),
                      ),
                      React.createElement(
                        "div",
                        {
                          className: "text-xs",
                          style: { color: "var(--text-muted)" },
                        },
                        _.date,
                      ),
                    ),
                  ),
                  React.createElement(
                    "div",
                    { className: "flex items-center gap-3" },
                    React.createElement(
                      "span",
                      {
                        className: "font-medium",
                        style: {
                          color:
                            _.type === "debit"
                              ? "var(--danger)"
                              : "var(--success)",
                        },
                      },
                      _.type === "debit" ? "+" : "−",
                      N(_.amount),
                    ),
                    O === _.id
                      ? React.createElement(ge, {
                          onConfirm: () => Xe(_.id),
                          onCancel: () => C(null),
                        })
                      : React.createElement(
                          "button",
                          {
                            onClick: () => C(_.id),
                            style: { color: "var(--text-muted)" },
                          },
                          React.createElement(D, { name: "trash", size: 13 }),
                        ),
                  ),
                ),
              ),
              React.createElement(MoreBar, { m: __txMore }),
            ),
        React.createElement(
          "div",
          {
            className: "pt-3 border-t flex flex-col items-end gap-2",
            style: { borderColor: "var(--card-border)" },
          },
          __custBlock.length
            ? React.createElement(
                "div",
                { className: "text-xs text-right", style: { color: "var(--danger)" } },
                "لا يمكن حذف " + (a === "موردون" ? "هذا المورد" : "هذا العميل") + " لأن له: " + __custBlock.join("، ") + ". احذف هذه السجلات أولًا إن كان الحذف مقصودًا.",
              )
            : w
            ? React.createElement(
                React.Fragment,
                null,
                React.createElement(
                  "div",
                  {
                    className: "text-xs text-right",
                    style: {
                      color:
                        i.length || (o != null && o.length)
                          ? "var(--danger)"
                          : "var(--text-muted)",
                    },
                  },
                  i.length || (o != null && o.length)
                    ? `تنبيه: لهذه الجهة ${(o == null ? void 0 : o.length) || 0} مشروعًا و${i.length} فاتورة. الحذف لن يحذف السجلات المرتبطة.`
                    : "حذف نهائيًا؟",
                ),
                React.createElement(ge, {
                  label:
                    "تأكيد الحذف",
                  onConfirm: W,
                  onCancel: () => x(!1),
                }),
              )
            : React.createElement(
                "button",
                {
                  onClick: () => x(!0),
                  className: "text-xs flex items-center gap-1",
                  style: { color: "var(--danger)" },
                },
                React.createElement(D, { name: "trash", size: 13 }),
                " حذف",
              ),
        ),
      ),
    );
  }
  /* ===== بيانات الشركة: الاسم والوصف والشعار ===== */
  /* يصغّر الصورة إلى 480px كحد أقصى ويحوّلها لنص، حتى لا تثقل المزامنة. الشفافية تبقى ما دام الحجم مقبولًا. */
  function __readLogo(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        try {
          const k = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight)),
            c = document.createElement("canvas"), x = c.getContext("2d");
          c.width = Math.max(1, Math.round(img.naturalWidth * k));
          c.height = Math.max(1, Math.round(img.naturalHeight * k));
          x.drawImage(img, 0, 0, c.width, c.height);
          let out = file.type === "image/jpeg" ? "" : c.toDataURL("image/png");
          if (!out || out.length > 400000) {
            /* JPEG بلا شفافية: خلفية بيضاء بدل السوداء */
            x.globalCompositeOperation = "destination-over";
            x.fillStyle = "#fff";
            x.fillRect(0, 0, c.width, c.height);
            out = c.toDataURL("image/jpeg", 0.88);
          }
          FD.company.validLogo(out) ? res(out) : rej(new Error("invalid logo"));
        } catch (er) { rej(er); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("unreadable image")); };
      img.src = url;
    });
  }
  function CompanySettings({ record, onClose, onSave }) {
    const C = FD.company, h = React.createElement,
      init = C.profileOf(record),
      [name, setName] = y(init.name),
      [desc, setDesc] = y(init.desc),
      [logo, setLogo] = y(init.logo),
      [reading, setReading] = y(!1),
      file = ye(null),
      pick = async (ev) => {
        const f = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!f) return;
        if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return G("اختر صورة بصيغة PNG أو JPG أو WebP.");
        if (f.size > 15 * 1024 * 1024) return G("حجم الصورة كبير جدًا. اختر صورة أصغر من 15 ميغابايت.");
        setReading(!0);
        try { setLogo(await __readLogo(f)); } catch (er) { G("تعذرت قراءة هذه الصورة. جرّب صورة أخرى."); }
        setReading(!1);
      },
      [save, busy] = __useLock(async () => {
        if (!name.trim()) return G("أدخل اسم الشركة.");
        if (!(await onSave(C.companyRecord({ name, desc, logo })))) return;
        G("تم حفظ بيانات الشركة وتطبيقها على كل الصفحات والمطبوعات.", "success");
        onClose();
      });
    return h(
      ce,
      { title: "بيانات الشركة", onClose },
      h(
        "div",
        { className: "flex flex-col gap-4", onKeyDown: (ev) => submitOnEnter(ev, "company") },
        h(
          "div",
          { className: "company-preview" },
          h(BrandLogo, { logo, size: 64 }),
          h("div", { className: "min-w-0" }, h("b", null, name.trim() || "اسم الشركة"), h("span", null, desc.trim() || "وصف الشركة")),
        ),
        h(
          "div",
          { className: "flex gap-2 flex-wrap" },
          h(he, { onClick: () => file.current && file.current.click() }, h(D, { name: "upload", size: 15 }), reading ? " جارٍ التجهيز…" : " تغيير الشعار"),
          logo && h(he, { onClick: () => setLogo("") }, h(D, { name: "rotate", size: 15 }), " الشعار الأصلي"),
          h("input", { ref: file, type: "file", accept: "image/png,image/jpeg,image/webp", onChange: pick, className: "hidden", "aria-label": "ملف الشعار" }),
        ),
        h("div", null, h(R, null, "اسم الشركة"), h(E, { value: name, maxLength: C.MAX_NAME, onChange: (ev) => setName(ev.target.value), "aria-label": "اسم الشركة" })),
        h("div", null, h(R, null, "وصف الشركة (اختياري)"), h(E, { value: desc, maxLength: C.MAX_DESC, onChange: (ev) => setDesc(ev.target.value), placeholder: "مثال: للطلاء الخارجي والديكور", "aria-label": "وصف الشركة" })),
        h(K, { onClick: save, full: !0, enter: "company", disabled: busy || reading || !name.trim() }, h(D, { name: "check", size: 16 }), busy ? " جارٍ الحفظ…" : " حفظ بيانات الشركة"),
      ),
    );
  }
  /* ===== تبويب العمال: بطاقات العمال وأرصدتهم + الحضور + الكشوفات ===== */
  const __wkSecKey = "factory_workers_section";
  const __dmy = (d) => {
    const [yy, mm, dd] = String(d || "").slice(0, 10).split("-");
    return dd ? `${dd}/${mm}/${yy}` : "";
  };
  function __balPill(b) {
    return b > 0
      ? React.createElement("span", { className: "pill pill-good" }, "له ", N(b))
      : b < 0
        ? React.createElement("span", { className: "pill pill-bad" }, "عليه ", N(-b))
        : React.createElement("span", { className: "pill pill-neutral" }, "لا يوجد رصيد");
  }
  /* أنواع كشوفات العمال: نافذة واحدة وقالب واحد، والفرق في الفترة فقط. */
  const __sheetKinds = {
    week: { name: "الكشف الأسبوعي", icon: "calendarWeek", unit: "الأسبوع", now: "هذا الأسبوع", prev: "الأسبوع السابق", next: "الأسبوع التالي", label: (s) => "الجمعة " + __dmy(s.start) + " ← الخميس " + __dmy(s.end) },
    month: { name: "الكشف الشهري", icon: "calendarMonth", unit: "الشهر", now: "هذا الشهر", prev: "الشهر السابق", next: "الشهر التالي", label: (s) => __monthLabel(s.start.slice(0, 7)) },
    year: { name: "الكشف السنوي", icon: "calendarYear", unit: "السنة", now: "هذه السنة", prev: "السنة السابقة", next: "السنة التالية", label: (s) => "سنة " + s.start.slice(0, 4) },
  };
  function __printSheet(kind, sheet) {
    const R = __reports();
    __openPrint(
      R.createWorkersSheetHtml &&
        R.createWorkersSheetHtml({ kind, sheet, periodLabel: kind === "week" ? "" : __sheetKinds[kind].label(sheet), companyName: __brand.name, companyDesc: __brand.desc, logoUrl: __logoUrl(), generatedAt: ut(Le()) }),
      "الكشف",
    );
  }
  async function __sheetExcel(kind, sheet) {
    try {
      await __loadXlsx();
    } catch (z) {
      G("تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.");
      return;
    }
    const K0 = __sheetKinds[kind],
      bal = (v) => (v > 0 ? "له " + v : v < 0 ? "عليه " + -v : "0");
    const aoa = [
      [__brand.name],
      ...(__brand.desc ? [[__brand.desc]] : []),
      [K0.name + " للعمال"],
      [kind === "week" ? "من الجمعة " + __dmy(sheet.start) + " إلى الخميس " + __dmy(sheet.end) : K0.label(sheet) + " (من " + __dmy(sheet.start) + " إلى " + __dmy(sheet.end) + ")"],
      [],
      ["#", "العامل", "الرصيد السابق", "أُضيف لرصيده", "صُرف له", "الرصيد النهائي"],
      ...sheet.rows.map((r0, k) => [k + 1, r0.name, bal(r0.previous), r0.added, r0.paid, bal(r0.final)]),
      ["", "الإجمالي", "", sheet.totals.added, sheet.totals.paid, ""],
      [],
      ["", "مستحقات العمال (لهم)", sheet.totals.owedToWorkers],
      ["", "مستحقاتنا منهم (عليهم)", sheet.totals.owedByWorkers],
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 16 }];
    ws["!merges"] = (__brand.desc ? [0, 1, 2, 3] : [0, 1, 2]).map((rr) => ({ s: { r: rr, c: 0 }, e: { r: rr, c: 5 } }));
    const wb = XLSX.utils.book_new();
    wb.Workbook = { Views: [{ RTL: !0 }] };
    XLSX.utils.book_append_sheet(wb, ws, K0.name);
    XLSX.writeFile(wb, K0.name.replace(" ", "-") + "-للعمال-" + (kind === "week" ? sheet.start : kind === "month" ? sheet.start.slice(0, 7) : sheet.start.slice(0, 4)) + ".xlsx");
  }
  function Wk({ workers: e, attendance: a, upsert: t, transact: __tr, remove: r, openReq: __openReq, onOpened: __onOpened }) {
    const W = FD.workers,
      [sec, setSec] = y(() => {
        try { return sessionStorage.getItem(__wkSecKey) === "attendance" ? "attendance" : "list"; } catch (z) { return "list"; }
      }),
      [q, setQ] = y(""),
      [adding, setAdding] = y(!1),
      [openId, setOpenId] = y(null),
      [sheetKind, setSheetKind] = y(null),
      today = Z(),
      bal = ke(() => new Map(e.map((w) => [w.id, W.workerBalance(w)])), [e]),
      totals = ke(() => W.workersTotals(e), [e]),
      todayAtt = new Map(a.filter((x) => x.date === today).map((x) => [x.workerId, x.status])),
      presentToday = [...todayAtt.values()].filter((s) => s === "حاضر" || s === "نصف يوم").length,
      qq = oe(q),
      list = e.filter((w) => !qq || oe(w.name).includes(qq)).sort((x1, x2) => String(x1.name || "").localeCompare(String(x2.name || ""), "ar")),
      pg = __usePaged(list, 12, q),
      open = e.find((w) => w.id === openId);
    __useOpen(__openReq, ["worker"], (id) => (setSec("list"), setOpenId(id)), __onOpened);
    __useLayout(() => {
      try { sessionStorage.setItem(__wkSecKey, sec); } catch (z) {}
      window.scrollTo(0, 0);
    }, [sec]);
    const lastMove = (w) => (w.transactions || []).filter((x) => !W.isOpening(x)).reduce((m, x) => (String(x.date || "") > m ? String(x.date || "") : m), "");
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        PageHead,
        { title: "العمال", sub: "أرصدة العمال (له / عليه) والحضور اليومي والكشوفات" },
        React.createElement(
          "div",
          { className: "sheet-btns", role: "group", "aria-label": "كشوفات العمال" },
          Object.keys(__sheetKinds).map((k) =>
            React.createElement(
              "button",
              { key: k, type: "button", className: "sheet-btn sheet-" + k, onClick: () => setSheetKind(k) },
              React.createElement(D, { name: __sheetKinds[k].icon, size: 17 }),
              __sheetKinds[k].name,
            ),
          ),
        ),
        sec === "list" && React.createElement(ImportButton, { kind: "workers", existing: e, transact: __tr }),
        sec === "list" &&
          React.createElement(K, { onClick: () => setAdding(!0) }, React.createElement(D, { name: "plus", size: 16 }), " إضافة عامل"),
      ),
      React.createElement(
        "div",
        { className: "stat-grid cols-3" },
        React.createElement(te, { icon: "trendUp", label: "مستحقات العمال (لهم)", value: N(totals.owedToWorkers), sub: "ما على الشركة للعمال", accent: "var(--success)" }),
        React.createElement(te, { icon: "trendDown", label: "مستحقاتنا منهم (عليهم)", value: N(totals.owedByWorkers), sub: "ما على العمال للشركة", accent: "var(--danger)" }),
        React.createElement(te, { icon: "calendar", label: "حاضرون اليوم", value: presentToday, sub: "من أصل " + e.length + " · " + Nt(today), accent: "var(--progress-fg)", onClick: () => setSec("attendance") }),
      ),
      React.createElement(
        "div",
        { className: "seg", role: "tablist" },
        [["list", "العمال", "user", e.length], ["attendance", "الحضور", "calendar", null]].map(([k, lb, ic, cnt]) =>
          React.createElement(
            "button",
            { key: k, type: "button", className: "seg-btn" + (sec === k ? " is-active" : ""), onClick: () => setSec(k) },
            React.createElement(D, { name: ic, size: 14 }),
            lb,
            cnt != null ? React.createElement("span", { className: "seg-count" }, cnt) : null,
          ),
        ),
      ),
      sec === "attendance" && React.createElement(ta, { workers: e, attendance: a, upsert: t, remove: r, embedded: !0 }),
      sec === "list" &&
        React.createElement(
          "div",
          { className: "relative" },
          React.createElement("span", { className: "absolute right-3 top-1/2 -translate-y-1/2", style: { color: "var(--text-muted)" } }, React.createElement(D, { name: "search", size: 15 })),
          React.createElement(E, { value: q, onChange: (z) => setQ(z.target.value), placeholder: "بحث باسم العامل...", className: "pr-9" }),
        ),
      sec === "list" &&
        (list.length === 0
          ? React.createElement(ae, { icon: "user", title: q ? "لا توجد نتائج مطابقة" : "لا يوجد عمال مسجّلون بعد", sub: q ? void 0 : "أضف أول عامل بزر «إضافة عامل»" })
          : React.createElement(
              React.Fragment,
              null,
              React.createElement(
                "div",
                { ref: pg.anchor, className: "list-grid" },
                pg.items.map((w) => {
                  const b = bal.get(w.id) || 0,
                    st = todayAtt.get(w.id),
                    lm = lastMove(w);
                  return React.createElement(
                    "button",
                    { key: w.id, type: "button", className: "item-card " + (b > 0 ? "edge-good" : b < 0 ? "edge-bad" : "edge-neutral"), onClick: () => setOpenId(w.id) },
                    React.createElement(
                      "div",
                      { className: "item-card-top" },
                      React.createElement(
                        "div",
                        { className: "min-w-0" },
                        React.createElement("div", { className: "item-card-title" }, w.name),
                        w.phone && React.createElement("div", { className: "item-card-sub mt-1" }, React.createElement(D, { name: "phone", size: 11 }), w.phone),
                      ),
                      st && React.createElement("span", { className: "pill " + (st === "حاضر" ? "pill-good" : st === "نصف يوم" ? "pill-warn" : "pill-neutral") }, st),
                    ),
                    React.createElement("div", { className: "item-card-amount", style: { color: b > 0 ? "var(--success)" : b < 0 ? "var(--danger)" : "var(--text-muted)" } }, b ? N(Math.abs(b)) : "0"),
                    React.createElement(
                      "div",
                      { className: "item-card-foot" },
                      __balPill(b),
                      React.createElement("span", null, lm ? "آخر حركة " + __dmy(lm) : "لا حركات"),
                    ),
                  );
                }),
              ),
              React.createElement(Pager, { pg, unit: "عامل" }),
            )),
      adding &&
        React.createElement(
          ce,
          { title: "إضافة عامل", onClose: () => setAdding(!1) },
          React.createElement(Zt, { existing: e, withOpening: !0, onAdd: (rec) => { (t("workers", rec), setAdding(!1)); } }),
        ),
      open &&
        React.createElement(WkDetail, {
          key: open.id,
          worker: open,
          balance: bal.get(open.id) || 0,
          existing: e.filter((w) => w.id !== open.id),
          onClose: () => setOpenId(null),
          onSave: (rec, opts) => t("workers", rec, { retry: !1, ...opts }),
          onDelete: () => { (r("workers", open.id), setOpenId(null)); },
        }),
      sheetKind && React.createElement(WkSheet, { key: sheetKind, kind: sheetKind, workers: e, attendance: a, onClose: () => setSheetKind(null) }),
    );
  }
  function WkDetail({ worker: e, balance: b, existing: x, onClose: a, onSave: t, onDelete: r }) {
    const W = FD.workers,
      [kind, setKind] = y(W.ADD),
      [amount, setAmount] = y(""),
      [date, setDate] = y(() => Z()),
      [note, setNote] = y(""),
      [editId, setEditId] = y(null),
      [delTx, setDelTx] = y(null),
      [info, setInfo] = y(!1),
      [name, setName] = y(e.name || ""),
      [phone, setPhone] = y(e.phone || ""),
      [notes, setNotes] = y(e.notes || ""),
      [delW, setDelW] = y(!1),
      [stmt, setStmt] = y(!1),
      opening = W.openingOf(e),
      [pending, setPending] = y(0),
      __box = ye(null),
      /* كل تعديل دالة تُطبَّق على أحدث سجل للعامل عند وصول دورها في الحفظ */
      [saved, setSaved] = y(0),
      save = async (update, opts) => {
        setPending((n) => n + 1);
        try {
          return await t({ id: e.id, __update: update }, opts);
        } finally {
          setPending((n) => n - 1);
        }
      },
      [op, setOp] = y(null),
      [delOp, setDelOp] = y(!1),
      openOp = () => {
        setDelOp(!1);
        setOp({ type: opening ? opening.type : W.ADD, amount: opening ? String(opening.amount || "") : "", date: String((opening && opening.date) || Z()).slice(0, 10), note: (opening && opening.note) || "" });
      },
      saveOp = () => {
        if (!H(op.amount)) return G("أدخل مبلغًا صحيحًا أكبر من صفر.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(op.date)) return G("اختر تاريخ الرصيد الافتتاحي.");
        const rec = { id: opening ? opening.id : ne(), date: op.date, type: op.type, amount: Number(op.amount), note: op.note.trim() };
        (save((cur) => ({ ...cur, transactions: W.withOpening(cur.transactions, rec) })), setOp(null));
      },
      txs = [...(e.transactions || [])].sort((p, q) => String(q.date || "").localeCompare(String(p.date || "")) || String(q.id).localeCompare(String(p.id))),
      txMore = __useMore(txs, e.id),
      reset = () => { (setEditId(null), setAmount(""), setNote(""), setDate(Z()), setKind(W.ADD)); },
      submit = () => {
        if (!H(amount)) return G("أدخل مبلغًا صحيحًا أكبر من صفر.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return G("اختر تاريخ الحركة.");
        const rec = { id: editId || ne(), date, type: kind, amount: Number(amount), note: note.trim() };
        const eid = editId;
        reset();
        __focusIn(__box, "input[type=number]");
        save((cur) => {
          const old = cur.transactions || [];
          return { ...cur, transactions: eid ? old.map((p) => (p.id === eid ? { ...p, ...rec } : p)) : [rec, ...old] };
        }).then((ok) => {
          if (ok) return setSaved((n) => n + 1); /* التأكيد على الزر نفسه وفي رأس النافذة، بلا إشعار يغطي زر الإغلاق */
          /* فشل الحفظ: أعد ما كتبه المستخدم إن لم يبدأ حركة أخرى */
          const el = __box.current && __box.current.querySelector("input[type=number]");
          if (el && el.value === "") (setEditId(eid), setKind(rec.type), setAmount(String(rec.amount)), setDate(rec.date), setNote(rec.note));
        });
      },
      startEdit = (p) => {
        (setEditId(p.id), setKind(p.type === W.ADD ? W.ADD : W.PAY), setAmount(String(p.amount || "")), setDate(String(p.date || Z()).slice(0, 10)), setNote(p.note || ""));
        __box.current && __box.current.scrollIntoView && __box.current.scrollIntoView({ block: "center", behavior: "smooth" });
      },
      saveInfo = () => {
        if (!name.trim()) return G("أدخل اسم العامل.");
        if (qe(x, name)) return G("هذا الاسم مسجل مسبقًا.");
        (save((cur) => ({ ...cur, name: name.trim(), phone: phone.trim(), notes: notes.trim() })), setInfo(!1));
      },
      kindBtn = (k, lb, ic, color, cur = kind, set = setKind) =>
        React.createElement(
          "button",
          {
            type: "button",
            onClick: () => set(k),
            "aria-pressed": cur === k,
            className: "flex-1 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-semibold transition",
            style: cur === k ? { background: color, borderColor: color, color: "#fff" } : { background: "var(--card-bg)", borderColor: "var(--card-border)", color: "var(--text-body)" },
          },
          React.createElement(D, { name: ic, size: 15 }),
          lb,
        );
    be(() => {
      if (!saved) return undefined;
      const z = window.setTimeout(() => setSaved(0), 1800);
      return () => window.clearTimeout(z);
    }, [saved]);
    return React.createElement(
      ce,
      { title: e.name, onClose: a, status: !0 },
      React.createElement(
        "div",
        { className: "flex flex-col gap-4" },
        React.createElement(
          "div",
          { className: "item-card " + (b > 0 ? "edge-good" : b < 0 ? "edge-bad" : "edge-neutral"), style: { boxShadow: "none" } },
          React.createElement(
            "div",
            { className: "item-card-top" },
            React.createElement("span", { className: "text-sm", style: { color: "var(--text-muted)" } }, "الرصيد الحالي"),
            __balPill(b),
          ),
          React.createElement("div", { className: "item-card-amount", style: { color: b > 0 ? "var(--success)" : b < 0 ? "var(--danger)" : "var(--text-muted)" } }, N(Math.abs(b))),
          React.createElement(
            "div",
            { className: "item-card-foot" },
            React.createElement("span", null, e.phone ? "هاتف: " + e.phone : "بدون هاتف"),
            React.createElement("button", { type: "button", className: "text-xs", style: { color: "var(--accent)" }, onClick: () => setInfo((v) => !v) }, info ? "إلغاء" : "تعديل البيانات"),
          ),
        ),
        React.createElement(
          "button",
          { type: "button", className: "print-button print-button-statement w-full rounded-lg border px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-2", onClick: () => setStmt(!0) },
          React.createElement(D, { name: "printer", size: 16 }),
          " كشف حساب العامل",
        ),
        stmt && React.createElement(WkStatement, { worker: e, onClose: () => setStmt(!1) }),
        !op &&
          React.createElement(
            "button",
            { type: "button", className: "opening-btn", onClick: openOp },
            React.createElement(D, { name: "wallet", size: 17 }),
            React.createElement("span", null, "الرصيد الافتتاحي"),
            opening
              ? React.createElement(React.Fragment, null, __balPill(W.signedAmount(opening)), React.createElement("small", null, "تعديل"))
              : React.createElement("small", null, "إضافة"),
          ),
        op &&
          React.createElement(
            "div",
            { className: "gp-block", onKeyDown: (z) => submitOnEnter(z, "حفظ الرصيد الافتتاحي") },
            React.createElement("div", { className: "gp-title" }, "الرصيد الافتتاحي"),
            React.createElement(
              "div",
              { className: "flex gap-2" },
              kindBtn(W.ADD, "له", "trendUp", "var(--success)", op.type, (k) => setOp({ ...op, type: k })),
              kindBtn(W.PAY, "عليه", "trendDown", "var(--danger)", op.type, (k) => setOp({ ...op, type: k })),
            ),
            React.createElement(
              "div",
              { className: "grid grid-cols-2 gap-2" },
              React.createElement("div", null, React.createElement(R, null, "المبلغ"), React.createElement(E, { type: "number", inputMode: "decimal", autoFocus: !0, value: op.amount, onChange: (z) => setOp({ ...op, amount: z.target.value }), placeholder: "0" })),
              React.createElement("div", null, React.createElement(R, null, "التاريخ"), React.createElement(E, { type: "date", value: op.date, onChange: (z) => setOp({ ...op, date: z.target.value }) })),
            ),
            React.createElement("div", null, React.createElement(R, null, "ملاحظة (اختياري)"), React.createElement(E, { value: op.note, onChange: (z) => setOp({ ...op, note: z.target.value }) })),
            React.createElement("div", { className: "gp-empty" }, "يظهر في الكشوفات ضمن «الرصيد السابق» ابتداءً من هذا التاريخ."),
            React.createElement(
              "div",
              { className: "flex gap-2 items-center" },
              React.createElement(K, { onClick: saveOp, full: !0, disabled: !H(op.amount) }, "حفظ الرصيد الافتتاحي"),
              React.createElement("button", { type: "button", onClick: () => setOp(null), className: "text-sm px-3 py-2 rounded-lg border", style: { borderColor: "var(--card-border)", color: "var(--text-body)" } }, "إلغاء"),
            ),
            opening &&
              (delOp
                ? React.createElement(ge, { label: "حذف الرصيد الافتتاحي؟", onConfirm: () => { (save((cur) => ({ ...cur, transactions: W.withOpening(cur.transactions, null) }), { undo: "حُذف الرصيد الافتتاحي" }), setOp(null)); }, onCancel: () => setDelOp(!1) })
                : React.createElement("button", { type: "button", className: "text-xs flex items-center gap-1 self-start", style: { color: "var(--danger)" }, onClick: () => setDelOp(!0) }, React.createElement(D, { name: "trash", size: 13 }), " حذف الرصيد الافتتاحي")),
          ),
        info &&
          React.createElement(
            "div",
            { className: "gp-block", onKeyDown: (ev) => submitOnEnter(ev, "worker-info") },
            React.createElement("div", null, React.createElement(R, null, "الاسم"), React.createElement(E, { value: name, onChange: (z) => setName(z.target.value) })),
            React.createElement("div", null, React.createElement(R, null, "رقم الهاتف"), React.createElement(E, { value: phone, onChange: (z) => setPhone(z.target.value) })),
            React.createElement("div", null, React.createElement(R, null, "ملاحظات"), React.createElement(E, { value: notes, onChange: (z) => setNotes(z.target.value) })),
            React.createElement(K, { onClick: saveInfo, full: !0, enter: "worker-info" }, "حفظ البيانات"),
          ),
        React.createElement(
          "div",
          { className: "gp-block", ref: __box, onKeyDown: (ev) => submitOnEnter(ev, "worker-tx") },
          React.createElement("div", { className: "gp-title" }, editId ? "تعديل حركة" : "حركة جديدة"),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            kindBtn(W.ADD, "إضافة لرصيده", "plus", "var(--success)"),
            kindBtn(W.PAY, "صرف للعامل", "minus", "var(--danger)"),
          ),
          React.createElement(
            "div",
            { className: "grid grid-cols-2 gap-2" },
            React.createElement("div", null, React.createElement(R, null, "المبلغ"), React.createElement(E, { type: "number", inputMode: "decimal", value: amount, onChange: (z) => setAmount(z.target.value), placeholder: "0" })),
            React.createElement("div", null, React.createElement(R, null, "التاريخ"), React.createElement(E, { type: "date", value: date, onChange: (z) => setDate(z.target.value) })),
          ),
          React.createElement("div", null, React.createElement(R, null, "ملاحظة (اختياري)"), React.createElement(E, { value: note, onChange: (z) => setNote(z.target.value), placeholder: kind === W.ADD ? "مثال: أجرة الأسبوع" : "مثال: دفعة نقدًا" })),
          React.createElement(
            "div",
            { className: "flex gap-2" },
            React.createElement(K, { onClick: submit, full: !0, disabled: !H(amount), enter: "worker-tx", done: saved > 0 && amount === "" }, saved > 0 && amount === "" ? "✓ تم حفظ الحركة" : editId ? "حفظ التعديل" : kind === W.ADD ? "إضافة لرصيده" : "صرف للعامل"),
            editId && React.createElement("button", { type: "button", onClick: reset, className: "text-sm px-3 rounded-lg border", style: { borderColor: "var(--card-border)", color: "var(--text-body)" } }, "إلغاء"),
          ),
        ),
        React.createElement(
          "div",
          null,
          React.createElement("div", { className: "text-sm font-semibold mb-2", style: { color: "var(--text-body)" } }, "الحركات (", txs.length, ")", pending > 0 && React.createElement("small", { style: { color: "var(--text-muted)", fontWeight: 400 } }, " · جارٍ الحفظ…")),
          txs.length === 0
            ? React.createElement("div", { className: "text-xs py-3 text-center", style: { color: "var(--text-muted)" } }, "لا توجد حركات بعد")
            : React.createElement(
                "div",
                { className: "flex flex-col gap-1.5", ref: txMore.anchor },
                txMore.items.map((p) => {
                  const add = p.type === W.ADD;
                  return React.createElement(
                    "div",
                    {
                      key: p.id,
                      className: "flex items-center justify-between gap-2 rounded-lg px-3 py-2",
                      style: { background: "var(--bg)", borderInlineStart: "3px solid " + (add ? "var(--st-complete)" : "var(--st-bad)"), outline: editId === p.id ? "2px solid var(--accent)" : "none" },
                    },
                    React.createElement(
                      "div",
                      { className: "min-w-0" },
                      React.createElement("div", { className: "text-sm font-medium", style: { color: "var(--text-strong)" } }, W.isOpening(p) ? "رصيد افتتاحي " + (add ? "(له)" : "(عليه)") : add ? "إضافة لرصيده" : "صرف للعامل"),
                      React.createElement("div", { className: "text-xs truncate", style: { color: "var(--text-muted)" } }, __dmy(p.date), p.note ? " · " + p.note : ""),
                    ),
                    React.createElement(
                      "div",
                      { className: "flex items-center gap-2 shrink-0" },
                      React.createElement("span", { className: "font-semibold text-sm", style: { color: add ? "var(--success)" : "var(--danger)" } }, add ? "+" : "−", N(p.amount)),
                      delTx === p.id
                        ? React.createElement(ge, { onConfirm: () => { (save((cur) => ({ ...cur, transactions: (cur.transactions || []).filter((z) => z.id !== p.id) }), { undo: "حُذفت الحركة" }), setDelTx(null), editId === p.id && reset()); }, onCancel: () => setDelTx(null) })
                        : React.createElement(
                            React.Fragment,
                            null,
                            React.createElement("button", { type: "button", className: "text-xs", style: { color: "var(--accent)" }, onClick: () => (W.isOpening(p) ? openOp() : startEdit(p)) }, "تعديل"),
                            React.createElement("button", { type: "button", "aria-label": "حذف الحركة", style: { color: "var(--text-muted)" }, onClick: () => setDelTx(p.id) }, React.createElement(D, { name: "trash", size: 14 })),
                          ),
                    ),
                  );
                }),
                React.createElement(MoreBar, { m: txMore }),
              ),
        ),
        React.createElement(
          "div",
          { className: "flex justify-end pt-1" },
          b !== 0
            ? React.createElement("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, "لا يمكن حذف عامل رصيده غير صفر")
            : delW
              ? React.createElement(ge, { label: "حذف العامل؟", onConfirm: r, onCancel: () => setDelW(!1) })
              : React.createElement("button", { type: "button", className: "text-xs flex items-center gap-1", style: { color: "var(--danger)" }, onClick: () => setDelW(!0) }, React.createElement(D, { name: "trash", size: 13 }), " حذف العامل"),
        ),
      ),
    );
  }
  /* كشف حساب عامل واحد: معاينة ثم طباعة بالأرقام العربية والإنجليزية معًا. */
  function WkStatement({ worker, onClose }) {
    const W = FD.workers, h = React.createElement, today = Z(),
      [mode, setMode] = y("all"),
      [from, setFrom] = y(today.slice(0, 7) + "-01"),
      [to, setTo] = y(today),
      range = mode === "all" ? { start: "", end: "" } : mode === "custom" ? { start: from, end: to } : W.sheetRange(mode, today),
      bad = mode === "custom" && !!from && !!to && from > to,
      st = ke(() => W.workerStatement(worker, range.start, range.end), [worker, range.start, range.end]),
      print = () => {
        const R0 = __reports(), words = St(Math.abs(st.final)) + " ليبي";
        __openPrint(
          R0.createWorkerStatementHtml &&
            R0.createWorkerStatementHtml({
              worker, statement: st, today,
              finalWords: st.final > 0 ? "له " + words : st.final < 0 ? "عليه " + words : "",
              companyName: __brand.name, companyDesc: __brand.desc, logoUrl: __logoUrl(),
            }),
          "كشف الحساب",
        );
      },
      bal = (v) => h("b", { style: { color: v > 0 ? "var(--success)" : v < 0 ? "var(--danger)" : "var(--text-muted)" } }, v > 0 ? "له " + N(v) : v < 0 ? "عليه " + N(-v) : "0"),
      LABEL = { opening: "رصيد افتتاحي", add: "إضافة لرصيده", pay: "صرف للعامل" };
    return h(
      ce,
      { title: "كشف حساب — " + worker.name, onClose, wide: !0 },
      h(
        "div",
        { className: "flex flex-col gap-4" },
        h(
          "div",
          { className: "seg", role: "group", "aria-label": "فترة الكشف" },
          [["all", "كل الحركات"], ["month", "هذا الشهر"], ["year", "هذه السنة"], ["custom", "فترة محددة"]].map(([k, lb]) =>
            h("button", { key: k, type: "button", className: "seg-btn" + (mode === k ? " is-active" : ""), "aria-pressed": mode === k, onClick: () => setMode(k) }, lb),
          ),
        ),
        mode === "custom" &&
          h(
            "div",
            { className: "grid grid-cols-2 gap-2" },
            h("div", null, h(R, null, "من تاريخ"), h(E, { type: "date", value: from, onChange: (ev) => setFrom(ev.target.value), "aria-label": "من تاريخ" })),
            h("div", null, h(R, null, "إلى تاريخ"), h(E, { type: "date", value: to, onChange: (ev) => setTo(ev.target.value), "aria-label": "إلى تاريخ" })),
          ),
        bad
          ? h("div", { className: "text-sm", style: { color: "var(--danger)" } }, "تاريخ البداية بعد تاريخ النهاية.")
          : h(
              "div",
              { className: "statement-box" },
              h(
                "table",
                null,
                h("thead", null, h("tr", null, ["التاريخ", "البيان", "أُضيف", "صُرف", "الرصيد"].map((x) => h("th", { key: x }, x)))),
                h(
                  "tbody",
                  null,
                  !!range.start && h("tr", { className: "is-sum" }, h("td", null), h("td", null, "الرصيد السابق"), h("td", null), h("td", null), h("td", null, bal(st.previous))),
                  st.rows.length === 0 && h("tr", null, h("td", { colSpan: 5 }, "لا توجد حركات في هذه الفترة")),
                  st.rows.map((x) =>
                    h(
                      "tr",
                      { key: x.id },
                      h("td", null, __dmy(x.date) || "—"),
                      h("td", { className: "is-text" }, LABEL[x.kind], !!x.note && h("small", null, x.note)),
                      h("td", null, x.added ? N(x.added) : "—"),
                      h("td", null, x.paid ? N(x.paid) : "—"),
                      h("td", null, bal(x.balance)),
                    ),
                  ),
                  h("tr", { className: "is-sum" }, h("td", null), h("td", null, "الإجمالي"), h("td", null, N(st.added)), h("td", null, N(st.paid)), h("td", null, bal(st.final))),
                ),
              ),
            ),
        h(K, { onClick: print, full: !0, disabled: bad }, h(D, { name: "printer", size: 16 }), " طباعة الكشف / حفظ PDF"),
        h("div", { className: "text-xs text-center", style: { color: "var(--text-muted)" } }, "تظهر كل الأرقام والتواريخ في الورقة بالأرقام العربية والإنجليزية معًا."),
      ),
    );
  }
  function WkSheet({ kind, workers: e, attendance: a, onClose: c }) {
    const W = FD.workers,
      info = __sheetKinds[kind],
      cur = W.sheetRange(kind, Z()).start,
      [start, setStart] = y(cur),
      sheet = ke(() => W.periodSheet(e, start, W.sheetRange(kind, start).end, a), [e, start, a]),
      cell = (v) => v > 0
        ? React.createElement("span", { style: { color: "var(--success)", fontWeight: 700 } }, "له ", N(v))
        : v < 0
          ? React.createElement("span", { style: { color: "var(--danger)", fontWeight: 700 } }, "عليه ", N(-v))
          : React.createElement("span", { style: { color: "var(--text-muted)" } }, "—"),
      th = { padding: "8px 6px", fontSize: 12, color: "var(--text-muted)", fontWeight: 600, textAlign: "center", whiteSpace: "nowrap" },
      td = { padding: "8px 6px", fontSize: 13, textAlign: "center", borderTop: "1px solid var(--divider)", whiteSpace: "nowrap" };
    return React.createElement(
      ce,
      { title: info.name + " للعمال", onClose: c, wide: !0 },
      React.createElement(
        "div",
        { className: "flex flex-col gap-4" },
        React.createElement(
          "div",
          { className: "flex items-center justify-between flex-wrap gap-3" },
          React.createElement(
            "div",
            { className: "month-nav" },
            React.createElement("button", { type: "button", onClick: () => setStart(W.shiftSheet(kind, start, -1)), "aria-label": info.prev }, React.createElement(D, { name: "arrowRight", size: 16 })),
            React.createElement("span", { style: { minWidth: kind === "week" ? 190 : 130 } }, info.label(sheet)),
            React.createElement("button", { type: "button", onClick: () => setStart(W.shiftSheet(kind, start, 1)), "aria-label": info.next }, React.createElement(D, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } })),
          ),
          start !== cur && React.createElement("button", { type: "button", className: "dash-chip", onClick: () => setStart(cur) }, info.now),
        ),
        React.createElement(
          "div",
          { className: "stat-grid" },
          React.createElement(te, { icon: "trendUp", label: "مستحقات العمال في نهاية " + info.unit, value: N(sheet.totals.owedToWorkers), accent: "var(--success)" }),
          React.createElement(te, { icon: "trendDown", label: "مستحقاتنا منهم", value: N(sheet.totals.owedByWorkers), accent: "var(--danger)" }),
        ),
        React.createElement(
          "div",
          { className: "rounded-xl border overflow-x-auto", style: { borderColor: "var(--card-border)" } },
          React.createElement(
            "table",
            { className: "w-full", style: { borderCollapse: "collapse" } },
            React.createElement(
              "thead",
              null,
              React.createElement("tr", { style: { background: "var(--divider)" } }, ["العامل", "الرصيد السابق", "أُضيف لرصيده", "صُرف له", "الرصيد النهائي"].map((h) => React.createElement("th", { key: h, style: th }, h))),
            ),
            React.createElement(
              "tbody",
              null,
              sheet.rows.length === 0
                ? React.createElement("tr", null, React.createElement("td", { colSpan: 5, style: td }, "لا يوجد عمال مسجّلون"))
                : sheet.rows.map((r0) =>
                    React.createElement(
                      "tr",
                      { key: r0.id },
                      React.createElement("td", { style: { ...td, textAlign: "start", fontWeight: 700, color: "var(--text-strong)" } }, r0.name),
                      React.createElement("td", { style: td }, cell(r0.previous)),
                      React.createElement("td", { style: td }, r0.added ? N(r0.added) : "—"),
                      React.createElement("td", { style: td }, r0.paid ? N(r0.paid) : "—"),
                      React.createElement("td", { style: td }, cell(r0.final)),
                    ),
                  ),
              sheet.rows.length > 0 &&
                React.createElement(
                  "tr",
                  { style: { background: "var(--divider)", fontWeight: 800 } },
                  React.createElement("td", { style: { ...td, textAlign: "start" } }, "الإجمالي"),
                  React.createElement("td", { style: td }),
                  React.createElement("td", { style: td }, N(sheet.totals.added)),
                  React.createElement("td", { style: td }, N(sheet.totals.paid)),
                  React.createElement("td", { style: td }),
                ),
            ),
          ),
        ),
        React.createElement(
          "div",
          { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" },
          React.createElement(
            K,
            { onClick: () => __printSheet(kind, sheet), full: !0 },
            React.createElement(D, { name: "printer", size: 16 }),
            " طباعة الكشف / حفظ PDF",
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: () => __sheetExcel(kind, sheet),
              className: "inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium border transition",
              style: { borderColor: "var(--accent)", color: "var(--accent)", background: "var(--card-bg)" },
            },
            React.createElement(D, { name: "download", size: 16 }),
            " تنزيل Excel",
          ),
        ),
      ),
    );
  }
  function ta({ workers: e, attendance: a, upsert: t, remove: r, embedded: __emb }) {
    const [i, d] = y(Z()),
      b = a.filter((m) => m.date === i),
      v = (m) => {
        var u;
        return (u = b.find((w) => w.workerId === m)) == null
          ? void 0
          : u.status;
      },
      o = (m, u) =>
        t("attendance", {
          id: m.id + "_" + i,
          workerId: m.id,
          workerName: m.name,
          date: i,
          status: u,
        }),
      l = re(i),
      c = a.filter((m) => re(m.date) === l),
      p = e.map((m) => ({
        name: m.name,
        present: c.filter(
          (u) => u.workerId === m.id && u.status === "حاضر",
        ).length,
        half: c.filter(
          (u) =>
            u.workerId === m.id &&
            u.status === "نصف يوم",
        ).length,
        absent: c.filter(
          (u) => u.workerId === m.id && u.status === "غائب",
        ).length,
      }));
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      !__emb && React.createElement(
        "div",
        null,
        React.createElement(
          "h1",
          {
            className: "text-xl font-bold",
            style: {
              fontFamily: "'El Messiri', sans-serif",
              color: "var(--text-strong)",
            },
          },
          "حضور العمال",
        ),
        React.createElement(
          "p",
          {
            className: "text-sm mt-0.5",
            style: { color: "var(--text-muted)" },
          },
          "تسجيل الحضور اليومي ومتابعة الملخص الشهري",
        ),
      ),
      React.createElement(
        "div",
        { className: "flex items-center gap-2" },
        React.createElement(
          R,
          null,
          "التاريخ",
        ),
      ),
      React.createElement(E, {
        type: "date",
        value: i,
        onChange: (m) => d(m.target.value),
        className: "max-w-[200px]",
      }),
      e.length === 0
        ? React.createElement(ae, {
            icon: "users",
            title:
              "لا يوجد عمال مسجّلون بعد",
            sub: "أضف العمال من قسم \xABالعمال\xBB ثم سجّل حضورهم هنا",
          })
        : React.createElement(
            "div",
            {
              className: "rounded-2xl border overflow-hidden",
              style: {
                background: "var(--card-bg)",
                borderColor: "var(--card-border)",
              },
            },
            React.createElement(
              "div",
              {
                className: "flex flex-col divide-y",
                style: { borderColor: "var(--divider)" },
              },
              e.map((m) => {
                const u = v(m.id);
                return React.createElement(
                  "div",
                  {
                    key: m.id,
                    className:
                      "flex items-center justify-between px-4 py-3 gap-2 flex-wrap",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "div",
                    {
                      className:
                        "text-sm font-medium flex items-center gap-1.5",
                      style: { color: "var(--text-strong)" },
                    },
                    React.createElement(D, { name: "user", size: 14 }),
                    " ",
                    m.name,
                  ),
                  React.createElement(
                    "div",
                    { className: "flex gap-1.5" },
                    Pt.map((w) =>
                      React.createElement(
                        "button",
                        {
                          key: w,
                          onClick: () => o(m, w),
                          className:
                            "text-xs px-3 py-1.5 rounded-lg border transition",
                          style:
                            u === w
                              ? {
                                  background: Ue[w].bg,
                                  borderColor: Ue[w].fg,
                                  color: Ue[w].fg,
                                }
                              : {
                                  background: "var(--card-bg)",
                                  borderColor: "var(--card-border)",
                                  color: "var(--text-muted)",
                                },
                        },
                        w,
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
      e.length > 0 &&
        React.createElement(
          "div",
          {
            className: "rounded-2xl border p-4",
            style: {
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            },
          },
          React.createElement(
            "h3",
            {
              className: "font-semibold text-sm mb-3",
              style: { color: "var(--text-body)" },
            },
            "ملخص شهر ",
            l,
          ),
          React.createElement(
            "div",
            {
              className: "flex flex-col divide-y",
              style: { borderColor: "var(--divider)" },
            },
            React.createElement(
              "div",
              {
                className:
                  "flex items-center justify-between py-2 text-xs font-medium",
                style: { color: "var(--text-muted)" },
              },
              React.createElement(
                "span",
                null,
                "العامل",
              ),
              React.createElement(
                "span",
                null,
                "حاضر / نصف يوم / غائب",
              ),
            ),
            p.map((m) =>
              React.createElement(
                "div",
                {
                  key: m.name,
                  className: "flex items-center justify-between py-2 text-sm",
                  style: {
                    color: "var(--text-body)",
                    borderColor: "var(--divider)",
                  },
                },
                React.createElement("span", null, m.name),
                React.createElement(
                  "span",
                  { className: "flex items-center gap-2" },
                  React.createElement(
                    se,
                    { bg: "var(--good-bg)", fg: "var(--success)" },
                    m.present,
                  ),
                  React.createElement(
                    se,
                    { bg: "var(--warn-bg)", fg: "var(--warning)" },
                    m.half,
                  ),
                  React.createElement(
                    se,
                    { bg: "var(--divider)", fg: "var(--text-muted)" },
                    m.absent,
                  ),
                ),
              ),
            ),
          ),
        ),
    );
  }
  function aa({
    month: e,
    setMonth: a,
    projects: t,
    invoices: r,
    expenses: i,
    income: d,
    attendance: b,
    workers: v,
    customers: o,
    suppliers: l,
    downloadsNs: c,
  }) {
    const [__mode, __setMode] = y("month"),
      p = (s, g) => s.filter((A) => re(A[g || "date"]) === e),
      m = Ie(t, d),
      u = p(m),
      w = p(i),
      x = p(r),
      h = u.reduce((s, g) => __r3(s + Number(g.amount || 0)), 0),
      $ = w.reduce((s, g) => __r3(s + Number(g.amount || 0)), 0),
      B = x.reduce((s, g) => __r3(s + Number(g.amount || 0)), 0),
      S = He(r, l, e),
      T = __r3(h - $ - S),
      /* الشهر السابق للمقارنة */
      __pm = __shiftMonth(e, -1),
      __sumM = (list, mo) => list.filter((A) => re(A.date) === mo).reduce((s, g) => __r3(s + Number(g.amount || 0)), 0),
      __ph = __sumM(m, __pm),
      __p$ = __sumM(i, __pm),
      __pB = __sumM(r, __pm),
      __pS = He(r, l, __pm),
      __pT = __r3(__ph - __p$ - __pS),
      /* سهم المقارنة: higherIsGood = هل الزيادة جيدة (الواردات والصافي) أم سيئة (المصاريف والفواتير) */
      __delta = (cur, prev, higherIsGood, extra) => {
        const name = __monthLabel(__pm).split(" ")[0];
        let el;
        if (!prev && !cur) el = null;
        else if (!prev) el = React.createElement("span", { className: "delta flat" }, "لا بيانات في ", name);
        else {
          const pct = Math.round(((cur - prev) / Math.abs(prev)) * 100);
          el = pct === 0
            ? React.createElement("span", { className: "delta flat" }, "= مثل ", name)
            : React.createElement(
                "span",
                { className: "delta " + (pct > 0 ? (higherIsGood ? "up-good" : "up-bad") : higherIsGood ? "down-bad" : "down-good"), title: "الشهر السابق: " + N(prev) },
                pct > 0 ? "▲ " : "▼ ",
                Math.abs(pct),
                "% عن ",
                name,
              );
        }
        return React.createElement("span", { className: "flex items-center gap-1.5 flex-wrap" }, el, extra ? React.createElement("span", null, extra) : null);
      },
      f = t.filter((s) => s.completedAt && re(s.completedAt) === e),
      O = t.filter((s) => re(s.dateCreated) === e),
      C = Qe.map((s) => ({
        label: s,
        total: w
          .filter((g) => g.type === s)
          .reduce((g, A) => __r3(g + Number(A.amount || 0)), 0),
      })).filter((s) => s.total > 0),
      q = De.map((s) => ({
        label: s,
        total: x
          .filter((g) => g.type === s)
          .reduce((g, A) => __r3(g + Number(A.amount || 0)), 0),
      })).filter((s) => s.total > 0),
      F = b.filter((s) => re(s.date) === e),
      U = v
        .map((s) => ({
          name: s.name,
          present: F.filter(
            (g) =>
              g.workerId === s.id && g.status === "حاضر",
          ).length,
          half: F.filter(
            (g) =>
              g.workerId === s.id &&
              g.status === "نصف يوم",
          ).length,
          absent: F.filter(
            (g) =>
              g.workerId === s.id && g.status === "غائب",
          ).length,
        }))
        .filter((s) => s.present + s.half + s.absent > 0),
      X = o
        .map((s) => {
          const g = Oe(s, t, d);
          return {
            name: s.name,
            phone: s.phone,
            ledger: g.ledger,
            projectsRemaining: g.projectsRemaining,
            projectsSurplus: g.projectsSurplus,
            directPaid: g.directPaid,
            total: g.total,
          };
        })
        .filter((s) => s.total > 0)
        .sort((s, g) => g.total - s.total),
      n = l
        .map((s) => {
          const g = Se(s, r);
          return {
            name: s.name,
            phone: s.phone,
            total: g.owed,
            credit: g.credit,
          };
        })
        .filter((s) => s.total > 0)
        .sort((s, g) => g.total - s.total),
      k = X.reduce((s, g) => __r3(s + g.total), 0),
      j = n.reduce((s, g) => __r3(s + g.total), 0),
      I = l.reduce((s, g) => __r3(s + Se(g, r).credit), 0);
    const __modes = React.createElement(
      "div",
      { className: "seg", role: "tablist" },
      [["month", "تقرير شهر"], ["period", "تقرير فترة"]].map(([s, g]) =>
        React.createElement("button", { key: s, type: "button", className: "seg-btn" + (__mode === s ? " is-active" : ""), onClick: () => __setMode(s) }, g),
      ),
    );
    if (__mode === "period")
      return React.createElement(
        "div",
        { className: "flex flex-col gap-5" },
        React.createElement(PageHead, { title: "تقرير فترة", sub: "الواردات والمصاريف والفواتير المدفوعة بين أي تاريخين" }),
        __modes,
        React.createElement(__Period.PeriodReport, { income: m, expenses: i, invoices: r, suppliers: l, today: Z() }),
      );
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      __modes,
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              className: "text-xl font-bold",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            "التقارير الشهرية",
          ),
          React.createElement(
            "p",
            {
              className: "text-sm mt-0.5",
              style: { color: "var(--text-muted)" },
            },
            "ملخص شامل لأي شهر تختاره — صافي الحركة النقدية = الواردات − المصاريف − الفواتير المدفوعة (النقدية + سداد الموردين)",
          ),
        ),
        React.createElement(
          "div",
          { className: "reports-actions flex items-center gap-2 flex-wrap w-full sm:w-auto" },
          React.createElement(E, {
            type: "month",
            value: e,
            onChange: (s) => a(s.target.value),
            className: "max-w-[170px]",
          }),
          React.createElement(
            K,
            {
              onClick: async () => {
                try {
                  await __loadXlsx();
                } catch (__e) {
                  G("تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.");
                  return;
                }
                const s = XLSX.utils.book_new();
                (XLSX.utils.book_append_sheet(
                  s,
                  XLSX.utils.json_to_sheet([
                    {
                      الشهر: e,
                      الواردات: h,
                      المصاريف: $,
                      الفواتير: B,
                      "الفواتير المدفوعة":
                        S,
                      الصافي: T,
                    },
                  ]),
                  "ملخص",
                ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      u.map((P) => {
                        var L;
                        return {
                          الزبون: P.customerName,
                          المشروع:
                            ((L = t.find((Q) => Q.id === P.projectId)) == null
                              ? void 0
                              : L.customerName) || "",
                          "معرف المشروع":
                            P.projectId || "",
                          المبلغ: P.amount,
                          التاريخ: P.date,
                          الوصف: P.description,
                        };
                      }),
                    ),
                    "الواردات",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      w.map((P) => ({
                        النوع: P.type,
                        المبلغ: P.amount,
                        التاريخ: P.date,
                      })),
                    ),
                    "المصاريف",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      x.map((P) => ({
                        النوع: P.type,
                        المورد: P.supplierName,
                        المبلغ: P.amount,
                        التاريخ: P.date,
                      })),
                    ),
                    "الفواتير",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      f.map((P) => ({
                        الزبون: P.customerName,
                        الموقع: P.location,
                        الحالة: P.status,
                        "تاريخ المشروع":
                          P.dateCreated,
                        "تاريخ الإكمال":
                          P.completedAt,
                        الإجمالي: Ye(P),
                      })),
                    ),
                    "مشاريع مكتملة",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      Array.from(
                        new Map(
                          t.flatMap((P) =>
                            $e(P, d)
                              .filter((L) => re(L.date) === e)
                              .map((L) => [
                                L.paymentId || L.id,
                                {
                                  الزبون: P.customerName,
                                  "معرف المشروع":
                                    P.id,
                                  "تاريخ الدفعة":
                                    L.date,
                                  المبلغ: L.amount,
                                  "وصف الدفعة":
                                    L.description || "",
                                },
                              ]),
                          ),
                        ).values(),
                      ),
                    ),
                    "دفعات المشاريع",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      v.map((P) => {
                        const L = F.filter((Q) => Q.workerId === P.id);
                        return {
                          العامل: P.name,
                          حاضر: L.filter(
                            (Q) => Q.status === "حاضر",
                          ).length,
                          "نصف يوم": L.filter(
                            (Q) =>
                              Q.status ===
                              "نصف يوم",
                          ).length,
                          غائب: L.filter(
                            (Q) => Q.status === "غائب",
                          ).length,
                        };
                      }),
                    ),
                    "حضور العمال",
                  ),
                  (() => {
                    const ws0 = FD.workers.monthlySheet(v, e, b);
                    XLSX.utils.book_append_sheet(
                      s,
                      XLSX.utils.json_to_sheet(
                        ws0.rows.length
                          ? ws0.rows.map((P) => ({
                              العامل: P.name,
                              "الرصيد في بداية الشهر": P.previous,
                              "أُضيف لرصيده": P.added,
                              "صُرف له": P.paid,
                              "الرصيد في نهاية الشهر": P.final,
                              الحالة: FD.workers.balanceLabel(P.final),
                            }))
                          : [{ "لا يوجد عمال": "" }],
                      ),
                      "أرصدة العمال",
                    );
                    const mv0 = FD.workers.monthMovements(v, e);
                    XLSX.utils.book_append_sheet(
                      s,
                      XLSX.utils.json_to_sheet(
                        mv0.length
                          ? mv0.map((P) => ({
                              التاريخ: String(P.date || "").slice(0, 10),
                              العامل: P.worker,
                              النوع: FD.workers.isOpening(P) ? "رصيد افتتاحي " + (P.type === FD.workers.ADD ? "(له)" : "(عليه)") : P.type === FD.workers.ADD ? "إضافة لرصيده" : "صرف للعامل",
                              المبلغ: Number(P.amount || 0),
                              ملاحظة: P.note || "",
                            }))
                          : [{ "لا توجد حركات للعمال هذا الشهر": "" }],
                      ),
                      "حركات العمال",
                    );
                  })(),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      X.length
                        ? X.map((P) => ({
                            العميل: P.name,
                            الهاتف: P.phone || "",
                            "رصيد يدوي":
                              P.ledger,
                            "باقي مشاريع":
                              P.projectsRemaining,
                            "رصيد فائض المشاريع":
                              P.projectsSurplus || 0,
                            "دفعات مباشرة":
                              P.directPaid || 0,
                            "الإجمالي المستحق":
                              P.total,
                          }))
                        : [
                            {
                              "لا توجد مستحقات":
                                "",
                            },
                          ],
                    ),
                    "مستحقات العملاء",
                  ),
                  XLSX.utils.book_append_sheet(
                    s,
                    XLSX.utils.json_to_sheet(
                      n.length
                        ? n.map((P) => ({
                            المورد: P.name,
                            الهاتف: P.phone || "",
                            "المبلغ المستحق":
                              P.total,
                          }))
                        : [
                            {
                              "لا توجد مستحقات":
                                "",
                            },
                          ],
                    ),
                    "مستحقات للموردين",
                  ));
                const g = XLSX.write(s, { type: "array", bookType: "xlsx" }),
                  A = new Blob([g], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                  }),
                  W = `تقرير-${e}.xlsx`;
                if (c)
                  try {
                    await c.save({ filename: W, data: A });
                  } catch (P) {
                    console.error(P);
                  }
                else Ke(A, W);
              },
            },
            React.createElement(D, { name: "download", size: 16 }),
            " تصدير التقرير",
          ),
          React.createElement(
            he,
            {
              tone: "monthly",
              onClick: () =>
                Xt({
                  month: e,
                  projects: t,
                  invoices: r,
                  expenses: i,
                  income: d,
                  customers: o,
                  suppliers: l,
                }),
            },
            React.createElement(D, { name: "printer", size: 16 }),
            " طباعة التقرير",
          ),
          React.createElement(
            he,
            { tone: "annual", onClick: () => annualReportPrint({ year: e.slice(0, 4), invoices: r, expenses: i, income: m, suppliers: l }) },
            React.createElement(D, { name: "printer", size: 16 }),
            " طباعة السنة كاملة",
          ),
        ),
      ),
      React.createElement(
        "div",
        { className: "reports-summary-grid grid grid-cols-2 lg:grid-cols-4 gap-3" },
        React.createElement(te, {
          icon: "trendUp",
          label:
            "واردات الشهر",
          value: N(h),
          sub: __delta(h, __ph, !0),
          accent: "var(--success)",
        }),
        React.createElement(te, {
          icon: "trendDown",
          label:
            "مصاريف الشهر",
          value: N($),
          sub: __delta($, __p$, !1),
          accent: "var(--danger)",
        }),
        React.createElement(te, {
          icon: "receipt",
          label:
            "فواتير الشهر",
          value: N(B),
          sub: __delta(B, __pB, !1, "المدفوع فعليًا: " + N(S)),
          accent: "var(--warning)",
        }),
        React.createElement(te, {
          icon: T >= 0 ? "trendUp" : "trendDown",
          label:
            "صافي الحركة النقدية",
          value: N(T),
          sub: __delta(T, __pT, !0),
          accent: T >= 0 ? "var(--success)" : "var(--danger)",
        }),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          "h2",
          {
            className: "text-sm font-semibold mb-3",
            style: { color: "var(--text-body)" },
          },
          "المستحقات حتى اليوم — عملاء وموردون وعمال (لا تتغير بتغيير الشهر المختار)",
        ),
        React.createElement(
          "div",
          { className: "reports-debt-grid grid grid-cols-2 lg:grid-cols-3 gap-3 mb-3" },
          React.createElement(te, {
            icon: "users",
            label:
              "إجمالي مستحق على العملاء (لنا)",
            value: N(k),
            sub:
              X.length + " عميل مدين",
            accent: "var(--accent)",
          }),
          React.createElement(te, {
            icon: "briefcase",
            label:
              "إجمالي مستحق للموردين (علينا)",
            value: N(j),
            sub:
              n.length +
              " مورّد له مستحقات",
            accent: "var(--complete-fg)",
          }),
          React.createElement(te, {
            icon: "wallet",
            label:
              "إجمالي مستحق لنا من الموردين",
            value: N(I),
            sub: "دفعات زائدة أو أرصدة دائنة",
            accent: "var(--success)",
          }),
          (() => {
            const wt0 = FD.workers.workersTotals(v);
            return React.createElement(
              React.Fragment,
              null,
              React.createElement(te, {
                icon: "user",
                label: "مستحقات العمال (لهم)",
                value: N(wt0.owedToWorkers),
                sub: v.filter((w) => FD.workers.workerBalance(w) > 0).length + " عامل له رصيد",
                accent: "var(--progress-fg)",
              }),
              React.createElement(te, {
                icon: "user",
                label: "مستحقاتنا من العمال (عليهم)",
                value: N(wt0.owedByWorkers),
                sub: v.filter((w) => FD.workers.workerBalance(w) < 0).length + " عامل عليه رصيد",
                accent: "var(--danger)",
              }),
            );
          })(),
        ),
        React.createElement(
          "div",
          { className: "grid lg:grid-cols-2 gap-4" },
          React.createElement(
            "div",
            {
              className: "rounded-2xl border p-4",
              style: {
                background: "var(--card-bg)",
                borderColor: "var(--card-border)",
              },
            },
            React.createElement(
              "h3",
              {
                className: "font-semibold text-sm mb-3",
                style: { color: "var(--text-body)" },
              },
              "تفصيل مستحقات العملاء (حتى اليوم)",
            ),
            X.length === 0
              ? React.createElement(ae, {
                  icon: "users",
                  title:
                    "لا توجد مستحقات على العملاء حاليًا",
                })
              : React.createElement(
                  "div",
                  {
                    className: "flex flex-col divide-y",
                    style: { borderColor: "var(--divider)" },
                  },
                  X.map((s) =>
                    React.createElement(
                      "div",
                      {
                        key: s.name,
                        className:
                          "flex items-center justify-between py-2 text-sm",
                        style: { borderColor: "var(--divider)" },
                      },
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          { style: { color: "var(--text-body)" } },
                          s.name,
                        ),
                        s.phone &&
                          React.createElement(
                            "div",
                            {
                              className: "text-xs",
                              style: { color: "var(--text-muted)" },
                            },
                            s.phone,
                          ),
                      ),
                      React.createElement(
                        "span",
                        {
                          className: "font-semibold",
                          style: { color: "var(--danger)" },
                        },
                        N(s.total),
                      ),
                    ),
                  ),
                ),
          ),
          React.createElement(
            "div",
            {
              className: "rounded-2xl border p-4",
              style: {
                background: "var(--card-bg)",
                borderColor: "var(--card-border)",
              },
            },
            React.createElement(
              "h3",
              {
                className: "font-semibold text-sm mb-3",
                style: { color: "var(--text-body)" },
              },
              "تفصيل مستحقات الموردين (حتى اليوم)",
            ),
            n.length === 0
              ? React.createElement(ae, {
                  icon: "briefcase",
                  title:
                    "لا توجد مستحقات للموردين حاليًا",
                })
              : React.createElement(
                  "div",
                  {
                    className: "flex flex-col divide-y",
                    style: { borderColor: "var(--divider)" },
                  },
                  n.map((s) =>
                    React.createElement(
                      "div",
                      {
                        key: s.name,
                        className:
                          "flex items-center justify-between py-2 text-sm",
                        style: { borderColor: "var(--divider)" },
                      },
                      React.createElement(
                        "div",
                        null,
                        React.createElement(
                          "div",
                          { style: { color: "var(--text-body)" } },
                          s.name,
                        ),
                        s.phone &&
                          React.createElement(
                            "div",
                            {
                              className: "text-xs",
                              style: { color: "var(--text-muted)" },
                            },
                            s.phone,
                          ),
                      ),
                      React.createElement(
                        "span",
                        {
                          className: "font-semibold",
                          style: { color: "var(--danger)" },
                        },
                        N(s.total),
                      ),
                    ),
                  ),
                ),
          ),
        ),
        React.createElement(
          "div",
          { className: "text-xs mt-2", style: { color: "var(--text-muted)" } },
          "مستحقات العملاء تشمل الرصيد اليدوي + باقي كل مشاريعهم غير المسددة بالكامل. هذه الأرقام لحظية (حتى اليوم) وليست خاصة بالشهر المختار فقط.",
        ),
      ),
      React.createElement(__Period.MonthlyChart, { endMonth: e, income: m, expenses: i, invoices: r, suppliers: l, onMonth: a }),
      React.createElement(
        "div",
        { className: "grid lg:grid-cols-2 gap-4" },
        React.createElement(
          "div",
          {
            className: "rounded-2xl border p-4",
            style: {
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            },
          },
          React.createElement(
            "h3",
            {
              className: "font-semibold text-sm mb-3",
              style: { color: "var(--text-body)" },
            },
            "المصاريف حسب النوع",
          ),
          C.length === 0
            ? React.createElement(ae, {
                icon: "wallet",
                title:
                  "لا توجد مصاريف هذا الشهر",
              })
            : React.createElement(et, { rows: C }),
        ),
        React.createElement(
          "div",
          {
            className: "rounded-2xl border p-4",
            style: {
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            },
          },
          React.createElement(
            "h3",
            {
              className: "font-semibold text-sm mb-3",
              style: { color: "var(--text-body)" },
            },
            "الفواتير حسب النوع",
          ),
          q.length === 0
            ? React.createElement(ae, {
                icon: "receipt",
                title:
                  "لا توجد فواتير هذا الشهر",
              })
            : React.createElement(et, { rows: q }),
        ),
      ),
      React.createElement(
        "div",
        {
          className: "rounded-2xl border p-4",
          style: {
            background: "var(--card-bg)",
            borderColor: "var(--card-border)",
          },
        },
        React.createElement(
          "h3",
          {
            className: "font-semibold text-sm mb-3",
            style: { color: "var(--text-body)" },
          },
          "مشاريع اكتملت هذا الشهر (",
          f.length,
          ")",
        ),
        f.length === 0
          ? React.createElement(ae, {
              icon: "factory",
              title:
                "لا توجد مشاريع مكتملة هذا الشهر",
            })
          : React.createElement(
              "div",
              {
                className: "flex flex-col divide-y",
                style: { borderColor: "var(--divider)" },
              },
              f.map((s) =>
                React.createElement(
                  "div",
                  {
                    key: s.id,
                    className: "flex items-center justify-between py-2.5",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      {
                        className: "text-sm",
                        style: { color: "var(--text-body)" },
                      },
                      s.customerName,
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-xs",
                        style: { color: "var(--text-muted)" },
                      },
                      s.location,
                    ),
                  ),
                  React.createElement(
                    "span",
                    {
                      className: "font-semibold",
                      style: { color: "var(--text-strong)" },
                    },
                    N(
                      (s.measurements || []).reduce(
                        (g, A) => __r3(g + Number(A.totalAmount || 0)),
                        0,
                      ),
                    ),
                  ),
                ),
              ),
            ),
        React.createElement(
          "div",
          { className: "text-xs mt-3", style: { color: "var(--text-muted)" } },
          "مشاريع جديدة بدأت هذا الشهر: ",
          O.length,
        ),
      ),
      U.length > 0 &&
        React.createElement(
          "div",
          {
            className: "rounded-2xl border p-4",
            style: {
              background: "var(--card-bg)",
              borderColor: "var(--card-border)",
            },
          },
          React.createElement(
            "h3",
            {
              className: "font-semibold text-sm mb-3",
              style: { color: "var(--text-body)" },
            },
            "أيام حضور العمال هذا الشهر",
          ),
          React.createElement(
            "div",
            {
              className: "flex flex-col divide-y",
              style: { borderColor: "var(--divider)" },
            },
            U.map((s) =>
              React.createElement(
                "div",
                {
                  key: s.name,
                  className: "flex items-center justify-between py-2 text-sm",
                  style: {
                    color: "var(--text-body)",
                    borderColor: "var(--divider)",
                  },
                },
                React.createElement("span", null, s.name),
                React.createElement(
                  "span",
                  { className: "flex items-center gap-2" },
                  React.createElement(
                    se,
                    { bg: "var(--good-bg)", fg: "var(--success)" },
                    "حاضر ",
                    s.present,
                  ),
                  React.createElement(
                    se,
                    { bg: "var(--warn-bg)", fg: "var(--warning)" },
                    "نصف يوم ",
                    s.half,
                  ),
                  React.createElement(
                    se,
                    { bg: "var(--divider)", fg: "var(--text-muted)" },
                    "غائب ",
                    s.absent,
                  ),
                ),
              ),
            ),
          ),
        ),
    );
  }
  function ra({ data: e, upsert: a, remove: t }) {
    const [r, i] = y(!1),
      [d, b] = y(null),
      v = [...e].sort((c, p) => (p.date || "").localeCompare(c.date || "")),
      o = e
        .filter((c) => c.type === "واصل")
        .reduce((c, p) => __r3(c + Number(p.amount || 0)), 0),
      l = e
        .filter((c) => c.type === "مصروف")
        .reduce((c, p) => __r3(c + Number(p.amount || 0)), 0);
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              className: "text-xl font-bold",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            "سجلي الشخصي",
          ),
          React.createElement(
            "p",
            {
              className: "text-sm mt-0.5",
              style: { color: "var(--text-muted)" },
            },
            "ما وصلك من مبالغ وما صرفته — سجل خاص بك",
          ),
        ),
        React.createElement(
          K,
          { onClick: () => i(!0) },
          React.createElement(D, { name: "plus", size: 16 }),
          " تسجيل حركة",
        ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-3 gap-3" },
        React.createElement(te, {
          icon: "trendUp",
          label:
            "إجمالي الواصل",
          value: N(o),
          accent: "var(--success)",
        }),
        React.createElement(te, {
          icon: "trendDown",
          label:
            "إجمالي المصروف",
          value: N(l),
          accent: "var(--danger)",
        }),
        React.createElement(te, {
          icon: "wallet",
          label:
            "المتبقي بيدي",
          value: N(o - l),
          accent: "var(--warning)",
        }),
      ),
      v.length === 0
        ? React.createElement(ae, {
            icon: "wallet",
            title:
              "لا توجد حركات مسجّلة بعد",
          })
        : React.createElement(
            "div",
            {
              className: "rounded-2xl border overflow-hidden",
              style: {
                background: "var(--card-bg)",
                borderColor: "var(--card-border)",
              },
            },
            React.createElement(
              "div",
              {
                className: "flex flex-col divide-y",
                style: { borderColor: "var(--divider)" },
              },
              v.map((c) =>
                React.createElement(
                  "div",
                  {
                    key: c.id,
                    className:
                      "flex items-center justify-between px-4 py-3 gap-2",
                    style: { borderColor: "var(--divider)" },
                  },
                  React.createElement(
                    "div",
                    { className: "min-w-0" },
                    React.createElement(
                      "div",
                      {
                        className: "text-sm font-medium",
                        style: { color: "var(--text-body)" },
                      },
                      c.type,
                    ),
                    React.createElement(
                      "div",
                      {
                        className: "text-xs mt-0.5",
                        style: { color: "var(--text-muted)" },
                      },
                      c.date,
                      " ",
                      c.description ? "\xB7 " + c.description : "",
                    ),
                  ),
                  React.createElement(
                    "div",
                    { className: "flex items-center gap-3 shrink-0" },
                    React.createElement(
                      "span",
                      {
                        className: "font-semibold",
                        style: {
                          color:
                            c.type === "واصل"
                              ? "var(--success)"
                              : "var(--danger)",
                        },
                      },
                      c.type === "واصل" ? "+" : "−",
                      N(c.amount),
                    ),
                    d === c.id
                      ? React.createElement(ge, {
                          onConfirm: () => {
                            (t("personalLog", c.id), b(null));
                          },
                          onCancel: () => b(null),
                        })
                      : React.createElement(
                          "button",
                          {
                            onClick: () => b(c.id),
                            style: { color: "var(--text-muted)" },
                          },
                          React.createElement(D, { name: "trash", size: 14 }),
                        ),
                  ),
                ),
              ),
            ),
          ),
      r &&
        React.createElement(
          ce,
          {
            title: "تسجيل حركة",
            onClose: () => i(!1),
          },
          React.createElement(oa, {
            onAdd: (c) => {
              (a("personalLog", c), i(!1));
            },
          }),
        ),
    );
  }
  function oa({ onAdd: e }) {
    const [a, t] = y("واصل"),
      [r, i] = y(""),
      [d, b] = y(Z()),
      [v, o] = y("");
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "personal") },
      React.createElement(
        "div",
        null,
        React.createElement(R, null, "النوع"),
        React.createElement(
          me,
          { value: a, onChange: (c) => t(c.target.value) },
          React.createElement(
            "option",
            { value: "واصل" },
            "واصل (مبلغ استلمته)",
          ),
          React.createElement(
            "option",
            { value: "مصروف" },
            "مصروف (صرفته)",
          ),
        ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "المبلغ"),
          React.createElement(E, {
            type: "number",
            value: r,
            onChange: (c) => i(c.target.value),
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "التاريخ",
          ),
          React.createElement(E, {
            type: "date",
            value: d,
            onChange: (c) => b(c.target.value),
          }),
        ),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "وصف (اختياري)",
        ),
        React.createElement(E, {
          value: v,
          onChange: (c) => o(c.target.value),
        }),
      ),
      React.createElement(
        K,
        {
          onClick: () => {
            if (!H(r) || Number(r) < 0) {
              G(
                "المبلغ يجب أن يكون موجبًا.",
              );
              return;
            }
            e({
              id: ne(),
              type: a,
              amount: Number(r),
              date: d,
              description: v.trim(),
            });
          },
          full: !0,
          enter: "personal",
          disabled: !r,
        },
        React.createElement(D, { name: "plus", size: 16 }),
        " حفظ",
      ),
    );
  }
  function sa({ inventory: e, upsert: a, transact: __tr, remove: t }) {
    const [r, i] = y(!1),
      [d, b] = y(null),
      [v, o] = y({}),
      l = ye({}),
      c = (u, w) => {
        ((l.current[u] = w), o((x) => ({ ...x, [u]: w })));
      },
      p = (u) => {
        var h, $, B;
        const w =
          ($ = l.current[u.id]) != null
            ? $
            : String((h = u.quantity) != null ? h : 0);
        if (w.trim() === "" || !pe(w)) {
          (G(
            "أدخل كمية صحيحة غير سالبة.",
          ),
            c(u.id, String((B = u.quantity) != null ? B : 0)));
          return;
        }
        const x = Number(w);
        (x !== Number(u.quantity) && a("inventory", { ...u, quantity: x }),
          c(u.id, String(x)));
      },
      m = (u, w) => {
        const x = l.current[u.id],
          h =
            x !== void 0 && x.trim() !== "" && pe(x)
              ? Number(x)
              : Number(u.quantity);
        if (!Number.isFinite(h)) return;
        const $ = Math.max(0, h + w);
        (c(u.id, String($)), a("inventory", { ...u, quantity: $ }));
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-5" },
      React.createElement(
        "div",
        { className: "flex items-center justify-between flex-wrap gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              className: "text-xl font-bold",
              style: {
                fontFamily: "'El Messiri', sans-serif",
                color: "var(--text-strong)",
              },
            },
            "المخزون",
          ),
          React.createElement(
            "p",
            {
              className: "text-sm mt-0.5",
              style: { color: "var(--text-muted)" },
            },
            "بضاعة مخزّنة في المكتب ومتابعة نقصها",
          ),
        ),
        React.createElement(ImportButton, { kind: "inventory", existing: e, transact: __tr }),
        React.createElement(
          K,
          { onClick: () => i(!0) },
          React.createElement(D, { name: "plus", size: 16 }),
          " مادة جديدة",
        ),
      ),
      e.length === 0
        ? React.createElement(ae, {
            icon: "package",
            title:
              "لا توجد مواد مسجّلة في المخزون",
          })
        : React.createElement(
            "div",
            { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-3" },
            e.map((u) => {
              var x, h;
              const w = Number(u.quantity) <= Number(u.minThreshold || 0);
              return React.createElement(
                "div",
                {
                  key: u.id,
                  className: "rounded-2xl border p-4 flex flex-col gap-3",
                  style: {
                    borderColor: w
                      ? "var(--warn-border)"
                      : "var(--card-border)",
                    background: w ? "var(--warn-bg)" : "var(--card-bg)",
                  },
                },
                React.createElement(
                  "div",
                  { className: "flex items-start justify-between" },
                  React.createElement(
                    "div",
                    null,
                    React.createElement(
                      "div",
                      {
                        className: "font-medium",
                        style: { color: "var(--text-strong)" },
                      },
                      u.name,
                    ),
                    w &&
                      React.createElement(
                        "div",
                        {
                          className: "text-xs flex items-center gap-1 mt-0.5",
                          style: { color: "var(--danger)" },
                        },
                        React.createElement(D, { name: "alert", size: 11 }),
                        " منخفض",
                      ),
                  ),
                  d === u.id
                    ? React.createElement(ge, {
                        onConfirm: () => {
                          (t("inventory", u.id), b(null));
                        },
                        onCancel: () => b(null),
                      })
                    : React.createElement(
                        "button",
                        {
                          onClick: () => b(u.id),
                          style: { color: "var(--text-muted)" },
                        },
                        React.createElement(D, { name: "trash", size: 14 }),
                      ),
                ),
                React.createElement(
                  "div",
                  { className: "flex items-center justify-between" },
                  React.createElement(
                    "div",
                    { className: "flex items-center gap-2" },
                    React.createElement(
                      "button",
                      {
                        onClick: () => m(u, -1),
                        className:
                          "w-7 h-7 rounded-lg border flex items-center justify-center",
                        style: {
                          borderColor: "var(--card-border)",
                          color: "var(--text-body)",
                        },
                      },
                      "−",
                    ),
                    React.createElement(E, {
                      className: "w-[88px] text-center font-bold",
                      type: "number",
                      min: "0",
                      step: "any",
                      "aria-label": `كمية ${u.name}`,
                      value:
                        (h = v[u.id]) != null
                          ? h
                          : String((x = u.quantity) != null ? x : 0),
                      onChange: ($) => c(u.id, $.target.value),
                      onBlur: () => p(u),
                      onKeyDown: ($) => {
                        $.key === "Enter" && (p(u), $.currentTarget.blur());
                      },
                    }),
                    React.createElement(
                      "button",
                      {
                        onClick: () => m(u, 1),
                        className:
                          "w-7 h-7 rounded-lg border flex items-center justify-center",
                        style: {
                          borderColor: "var(--card-border)",
                          color: "var(--text-body)",
                        },
                      },
                      "+",
                    ),
                  ),
                  React.createElement(
                    "span",
                    {
                      className: "text-xs",
                      style: { color: "var(--text-muted)" },
                    },
                    u.unit,
                  ),
                ),
                React.createElement(
                  "div",
                  {
                    className: "text-xs",
                    style: { color: "var(--text-muted)" },
                  },
                  "الحد الأدنى: ",
                  N(u.minThreshold),
                  " ",
                  u.unit,
                ),
              );
            }),
          ),
      r &&
        React.createElement(
          ce,
          {
            title:
              "مادة جديدة في المخزون",
            onClose: () => i(!1),
          },
          React.createElement(na, {
            existing: e,
            onAdd: (u) => {
              (a("inventory", u), i(!1));
            },
          }),
        ),
    );
  }
  function na({ onAdd: e, existing: a = [] }) {
    const [t, r] = y(""),
      [i, d] = y(""),
      [b, v] = y("كيس"),
      [o, l] = y(""),
      c = () => {
        if (!t.trim() || !pe(i || 0) || !pe(o || 0)) {
          G(
            "أدخل كميات غير سالبة.",
          );
          return;
        }
        if (qe(a, t)) {
          G(
            "هذه المادة موجودة مسبقًا.",
          );
          return;
        }
        e({
          id: ne(),
          name: t.trim(),
          quantity: Number(i || 0),
          unit: b,
          minThreshold: Number(o || 0),
        });
      };
    return React.createElement(
      "div",
      { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "inventory") },
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "اسم المادة",
        ),
        React.createElement(E, {
          list: "item-suggestions-2",
          value: t,
          onChange: (p) => r(p.target.value),
        }),
        React.createElement(
          "datalist",
          { id: "item-suggestions-2" },
          xt.map((p) => React.createElement("option", { key: p, value: p })),
        ),
      ),
      React.createElement(
        "div",
        { className: "grid grid-cols-2 gap-3" },
        React.createElement(
          "div",
          null,
          React.createElement(
            R,
            null,
            "الكمية الحالية",
          ),
          React.createElement(E, {
            type: "number",
            value: i,
            onChange: (p) => d(p.target.value),
          }),
        ),
        React.createElement(
          "div",
          null,
          React.createElement(R, null, "الوحدة"),
          React.createElement(
            me,
            { value: b, onChange: (p) => v(p.target.value) },
            React.createElement("option", null, "كيس"),
            React.createElement("option", null, "لتر"),
            React.createElement("option", null, "م"),
            React.createElement("option", null, "قطعة"),
          ),
        ),
      ),
      React.createElement(
        "div",
        null,
        React.createElement(
          R,
          null,
          "حد التنبيه عند النقص",
        ),
        React.createElement(E, {
          type: "number",
          value: o,
          onChange: (p) => l(p.target.value),
        }),
      ),
      React.createElement(
        K,
        { onClick: c, full: !0, disabled: !t.trim(), enter: "inventory" },
        React.createElement(D, { name: "plus", size: 16 }),
        " إضافة إلى المخزون",
      ),
    );
  }
  function la() {
    const e = Ft();
    if (__cfgOk && !_e)
      return React.createElement(
        React.Fragment,
        null,
        React.createElement(Ae, null),
        React.createElement(
          "div",
          { dir: "rtl", className: "min-h-screen flex items-center justify-center p-4", style: { background: "var(--bg)", fontFamily: "'Cairo', sans-serif" } },
          React.createElement(
            "div",
            { className: "w-full max-w-lg rounded-2xl border p-5 flex flex-col gap-3", style: { background: "var(--card-bg)", borderColor: "var(--card-border)" } },
            React.createElement("h1", { className: "text-lg font-bold", style: { color: "var(--text-strong)" } }, "تعذر الاتصال بخدمة البيانات"),
            React.createElement("p", { className: "text-sm", style: { color: "var(--text-body)" } }, "لم يتم تحميل مكتبة الاتصال بالسحابة (غالبًا بسبب ضعف الإنترنت). أوقفنا التطبيق عمدًا حتى لا تُحفظ بياناتك في هذا المتصفح فقط بدل الحفظ في السحابة. تحقق من الاتصال ثم أعد تحميل الصفحة."),
            React.createElement("div", { className: "flex gap-2" }, React.createElement(K, { onClick: () => window.location.reload() }, "إعادة تحميل الصفحة")),
          ),
        ),
      );
    return _e
      ? e.loading
        ? React.createElement(
            React.Fragment,
            null,
            React.createElement(Ae, null),
            React.createElement(
              "div",
              {
                dir: "rtl",
                className:
                  "min-h-screen flex items-center justify-center text-sm",
                style: {
                  background: "var(--bg)",
                  color: "var(--text-muted)",
                  fontFamily: "'Cairo', sans-serif",
                },
              },
              "جارٍ التحقق من الحساب...",
            ),
          )
        : e.session
          ? e.error || !e.organization
            ? React.createElement(
                React.Fragment,
                null,
                React.createElement(Ae, null),
                React.createElement(
                  "div",
                  {
                    dir: "rtl",
                    className:
                      "min-h-screen flex items-center justify-center p-4 text-sm",
                    style: {
                      background: "var(--bg)",
                      color: "var(--danger)",
                      fontFamily: "'Cairo', sans-serif",
                    },
                  },
                  "تعذر تجهيز مساحة الشركة: ",
                  e.error ||
                    "لم يتم العثور على المنظمة",
                ),
              )
            : React.createElement(
                React.Fragment,
                null,
                React.createElement(Ae, null),
                React.createElement(at, {
                  organizationId:
                    e.organization.organization_id || e.organization.id,
                  organizationCode: e.organization.invite_code,
                  email: e.session.user.email,
                  onSignOut: e.signOut,
                }),
              )
          : React.createElement(
              React.Fragment,
              null,
              React.createElement(Ae, null),
              React.createElement(Dt, { auth: e }),
            )
      : React.createElement(
          React.Fragment,
          null,
          React.createElement(Ae, null),
          React.createElement(at, null),
        );
  }
  const da = ReactDOM.createRoot(document.getElementById("root"));
  da.render(React.createElement(la, null));
})();