/* سجل التغييرات: من أضاف أو عدّل أو حذف، وماذا، ومتى. يقرأ جدول record_changes ولا يكتب فيه. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.changes = ({ React, D, E, Select, N, FD, Empty, PageHead, today, timeZone }) => {
    const { useState, useEffect, useRef, useMemo } = React, h = React.createElement, C = FD.changes;
    const SIZE = 60;
    const fmt = (opts) => new Intl.DateTimeFormat("ar-LY-u-nu-latn", { timeZone, ...opts });
    const time = fmt({ hour: "numeric", minute: "2-digit" }), dayName = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }), dayKey = new Intl.DateTimeFormat("en-CA", { timeZone });
    const ICON = { add: "plus", edit: "rotate", delete: "trash" };

    function useChanges(fetchChanges, filter) {
      const [st, setSt] = useState({ rows: [], more: false, loading: true, error: "", missing: false });
      const run = useRef(0);
      const load = async (before) => {
        const mine = ++run.current;
        setSt((s) => ({ ...s, loading: true, error: "", rows: before ? s.rows : [] }));
        const r = await fetchChanges({ ...filter, before, limit: SIZE });
        if (mine !== run.current) return;
        setSt((s) => r.error ? { ...s, loading: false, error: r.error, missing: !!r.missing } : { rows: before ? s.rows.concat(r.rows) : r.rows, more: r.rows.length === SIZE, loading: false, error: "", missing: false });
      };
      const key = JSON.stringify(filter);
      useEffect(() => { const t = window.setTimeout(() => load(), 250); return () => { run.current++; window.clearTimeout(t); }; }, [key]);
      return { ...st, reload: () => load(), loadMore: () => load(st.rows[st.rows.length - 1].id) };
    }

    function Card({ c }) {
      const [all, setAll] = useState(false), lines = c.entries.flatMap((e) => e.lines).length;
      return h("article", { className: "ch-card" },
        c.entries.map((e, i) =>
          h("div", { key: e.id, className: "ch-entry ch-" + e.action },
            h("span", { className: "ch-icon", title: C.ACTIONS[e.action] }, h(D, { name: ICON[e.action], size: 14 })),
            h("div", { className: "ch-body" },
              h("div", { className: "ch-title" }, h("b", null, e.title), i === 0 && h("time", { dateTime: c.at }, time.format(new Date(c.at)))),
              h("ul", null, (all ? e.lines : e.lines.slice(0, 5)).map((l, k) => h("li", { key: k, className: "ch-line ch-line-" + l.kind + (l.sub ? " is-sub" : "") }, l.text))),
              i === 0 && c.user && h("div", { className: "ch-user" }, h(D, { name: "user", size: 11 }), h("bdi", null, c.user))))),
        !all && c.entries.some((e) => e.lines.length > 5) && h("button", { type: "button", className: "link-btn ch-more", onClick: () => setAll(true) }, "عرض كل التفاصيل (" + lines + ")"));
    }

    function List({ data }) {
      const days = useMemo(() => {
        const m = new Map();
        C.group(data.rows).forEach((c) => { const k = dayKey.format(new Date(c.at)); if (!m.has(k)) m.set(k, []); m.get(k).push(c); });
        return [...m];
      }, [data.rows]);
      if (data.missing) return h("div", { className: "ch-setup" },
        h(D, { name: "settings", size: 22 }),
        h("b", null, "سجل التغييرات يحتاج تفعيلًا لمرة واحدة"),
        h("ol", null, h("li", null, "نزّل نسخة احتياطية من الموقع."), h("li", null, "افتح Supabase ثم SQL Editor ثم New query."), h("li", null, "الصق محتوى الملف ", h("bdi", null, "supabase-migration-2026-12-changes.sql"), " كاملًا واضغط Run."), h("li", null, "ارجع إلى هنا واضغط تحديث.")),
        h("p", null, "الملف يضيف جدولًا جديدًا فقط ولا يغيّر أي سجل موجود. يبدأ التسجيل من لحظة تشغيله."),
        h("button", { type: "button", className: "more-btn", onClick: data.reload }, "تحديث"));
      if (data.error) return h("div", { className: "import-fatal", role: "alert" }, "تعذر تحميل السجل: ", data.error, " ", h("button", { type: "button", className: "link-btn", onClick: data.reload }, "إعادة المحاولة"));
      if (!data.rows.length) return data.loading ? h("div", { className: "gp-empty" }, "جارٍ التحميل…") : h(Empty, { icon: "rotate", title: "لا توجد تغييرات مطابقة", sub: "كل إضافة أو تعديل أو حذف سيظهر هنا تلقائيًا" });
      return h("div", { className: "ch-list" },
        days.map(([k, cards]) => h("section", { key: k }, h("h3", { className: "ch-day" }, k === today() ? "اليوم — " : "", dayName.format(new Date(cards[0].at))), cards.map((c) => h(Card, { key: c.key, c })))),
        data.more && h("button", { type: "button", className: "more-btn", disabled: data.loading, onClick: data.loadMore }, data.loading ? "جارٍ التحميل…" : "تحميل الأقدم"));
    }

    function ChangesPage({ fetchChanges }) {
      const [action, setAction] = useState(""), [section, setSection] = useState(""), [q, setQ] = useState(""), [range, setRange] = useState({ from: "", to: "" });
      const data = useChanges(fetchChanges, { action, collection: section, q: q.trim(), ...range });
      const filtered = action || section || q || range.from || range.to;
      return h("div", { className: "flex flex-col gap-4" },
        h(PageHead, { title: "سجل التغييرات", sub: "كل ما أُضيف أو عُدّل أو حُذف في الموقع، ومن فعله ومتى" },
          h("button", { type: "button", className: "dash-chip", onClick: data.reload }, h(D, { name: "rotate", size: 14 }), " تحديث")),
        !data.missing && h("div", { className: "ch-filters" },
          h("div", { className: "seg", role: "group", "aria-label": "نوع التغيير" }, [["", "الكل"], ["add", "إضافة"], ["edit", "تعديل"], ["delete", "حذف"]].map(([k, l]) => h("button", { key: k, type: "button", "aria-pressed": action === k, className: "seg-btn" + (action === k ? " is-active" : ""), onClick: () => setAction(k) }, l))),
          h("div", { className: "ch-fields" },
            h(Select, { value: section, onChange: (e) => setSection(e.target.value), "aria-label": "القسم" }, h("option", { value: "" }, "كل الأقسام"), Object.entries(C.SECTIONS).map(([k, s]) => h("option", { key: k, value: k }, s.label))),
            h(E, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "اسم الزبون أو المورد أو العامل…", "aria-label": "بحث بالاسم" }),
            h("label", null, "من", h(E, { type: "date", value: range.from, onChange: (e) => setRange({ ...range, from: e.target.value }) })),
            h("label", null, "إلى", h(E, { type: "date", value: range.to, onChange: (e) => setRange({ ...range, to: e.target.value }) }))),
          filtered && h("button", { type: "button", className: "link-btn", onClick: () => { setAction(""); setSection(""); setQ(""); setRange({ from: "", to: "" }); } }, "مسح التصفية")),
        h(List, { data }));
    }

    /** سجل سجلٍّ واحد، داخل بطاقة المشروع. */
    const RecordChanges = ({ fetchChanges, collection, recordId }) => h(List, { data: useChanges(fetchChanges, { collection, recordId }) });

    return { ChangesPage, RecordChanges };
  };
})();
