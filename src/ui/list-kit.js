/* أدوات القوائم: تمييز نص البحث، ورقائق التصفية بعدد، والتبديل بين البطاقات والجدول، وخط الاتجاه الصغير. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.listKit = ({ React, FD, Icon }) => {
    const { useState } = React;
    const h = React.createElement;

    /* تطبيع حرف واحد بقاعدة searchKey نفسها، مع حفظ موضعه في النص الأصلي */
    const normChar = (c) => {
      if (/[\u064B-\u0652\u0640]/.test(c)) return "";
      if (/\s/.test(c)) return " ";
      return c
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .toLowerCase();
    };

    /** يميّز ما يطابق البحث داخل النص. needle = searchKey(البحث). يطابق «احمد» داخل «أحمد». */
    function Highlight({ text, needle }) {
      const value = text == null ? "" : String(text);
      if (!needle || !value) return value;
      let norm = "";
      const at = [];
      for (let i = 0; i < value.length; i++) {
        const n = normChar(value[i]);
        for (let k = 0; k < n.length; k++) {
          norm += n[k];
          at.push(i);
        }
      }
      const parts = [];
      let from = 0,
        idx = norm.indexOf(needle);
      while (idx !== -1 && needle.length) {
        const start = at[idx],
          end = at[idx + needle.length - 1] + 1;
        if (start > from) parts.push(value.slice(from, start));
        parts.push(h("mark", { key: start, className: "hl" }, value.slice(start, end)));
        from = end;
        idx = norm.indexOf(needle, idx + needle.length);
      }
      if (!parts.length) return value;
      if (from < value.length) parts.push(value.slice(from));
      return h(React.Fragment, null, ...parts);
    }

    /** رقائق تصفية: تلتف على الحاسوب، وتمرر أفقيًا على الهاتف. options = [{ key, label, count }] */
    function FilterChips({ options, value, onChange, label }) {
      return h(
        "div",
        { className: "chips", role: "group", "aria-label": label },
        options.map((option) =>
          h(
            "button",
            {
              key: option.key,
              type: "button",
              className: "chip" + (value === option.key ? " is-active" : ""),
              "aria-pressed": value === option.key ? "true" : "false",
              onClick: () => onChange(option.key),
            },
            h("span", null, option.label || option.key),
            option.count != null && h("b", { className: "chip-count" }, option.count),
          ),
        ),
      );
    }

    /** عرض البطاقات أو الجدول، ويُحفظ الاختيار لكل قسم في هذا المتصفح. */
    function useStoredView(key, fallback = "cards") {
      const storeKey = "factory_view_" + key;
      const [view, setView] = useState(() => {
        try {
          return localStorage.getItem(storeKey) || fallback;
        } catch {
          return fallback;
        }
      });
      const change = (next) => {
        setView(next);
        try {
          localStorage.setItem(storeKey, next);
        } catch {}
      };
      return [view, change];
    }

    function ViewToggle({ value, onChange }) {
      const item = (key, icon, label) =>
        h(
          "button",
          { type: "button", className: "vt-btn" + (value === key ? " is-active" : ""), "aria-pressed": value === key ? "true" : "false", title: label, "aria-label": label, onClick: () => onChange(key) },
          h(Icon, { name: icon, size: 16 }),
        );
      return h("div", { className: "view-toggle", role: "group", "aria-label": "طريقة العرض" }, item("cards", "dashboard", "بطاقات"), item("table", "list", "جدول"));
    }

    /** ترتيب أعمدة الجدول: الضغط على العنوان نفسه يعكس الاتجاه. */
    function useSort(initial) {
      const [sort, setSort] = useState(initial);
      const toggle = (key) => setSort((cur) => (cur.key === key ? { key, dir: -cur.dir } : { key, dir: key === "date" || key === "amount" ? -1 : 1 }));
      return [sort, toggle];
    }

    function SortHead({ label, k, sort, onSort, num }) {
      const active = sort.key === k;
      return h(
        "th",
        { className: num ? "is-num" : "", "aria-sort": active ? (sort.dir > 0 ? "ascending" : "descending") : "none" },
        h("button", { type: "button", className: "th-btn" + (active ? " is-active" : ""), onClick: () => onSort(k) }, label, h("span", { className: "th-arrow", "aria-hidden": "true" }, active ? (sort.dir > 0 ? "▲" : "▼") : "↕")),
      );
    }

    /** خط اتجاه صغير لسلسلة قيم (آخر الأشهر). الصفر خط منقط، والنقطة الأخيرة بارزة. */
    function Sparkline({ values, color = "var(--accent)", label }) {
      const list = (values || []).map((v) => Number(v) || 0);
      if (list.length < 2) return null;
      const W = 120,
        H = 32,
        pad = 3,
        min = Math.min(0, ...list),
        max = Math.max(0, ...list),
        span = max - min || 1,
        x = (i) => pad + (i * (W - pad * 2)) / (list.length - 1),
        y = (v) => H - pad - ((v - min) / span) * (H - pad * 2),
        points = list.map((v, i) => x(i).toFixed(1) + "," + y(v).toFixed(1)).join(" ");
      return h(
        "svg",
        { className: "sparkline", viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": label },
        h("line", { x1: pad, x2: W - pad, y1: y(0), y2: y(0), className: "spark-zero" }),
        h("polyline", { points, fill: "none", stroke: color, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" }),
        h("circle", { cx: x(list.length - 1), cy: y(list[list.length - 1]), r: 3, fill: color }),
      );
    }

    /** يتابع media query (مثل الشاشة العريضة) ويحدّث عند تغيّر حجم النافذة. */
    function useMedia(query) {
      const get = () => !!(window.matchMedia && window.matchMedia(query).matches);
      const [match, setMatch] = useState(get);
      React.useEffect(() => {
        if (!window.matchMedia) return undefined;
        const mq = window.matchMedia(query),
          on = () => setMatch(mq.matches);
        on();
        mq.addEventListener ? mq.addEventListener("change", on) : mq.addListener(on);
        return () => (mq.removeEventListener ? mq.removeEventListener("change", on) : mq.removeListener(on));
      }, [query]);
      return match;
    }

    return { Highlight, FilterChips, useStoredView, ViewToggle, useSort, SortHead, Sparkline, useMedia };
  };
})();
