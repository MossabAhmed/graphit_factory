/* سجل التغييرات: من أضاف أو عدّل أو حذف، وماذا، ومتى. يقرأ جدول record_changes ولا يكتب فيه. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  window.FactoryUI.changes = ({ React, D, E, Select, N, FD, Empty, PageHead, Pager, usePagerHold, today, Modal, Tiles, toast, useLock }) => {
    const { useState, useEffect, useRef, useMemo } = React, h = React.createElement, C = FD.changes;
    /* CTX: صفوف مجاورة تُقرأ ولا تُعرض، ليعرف group أن الوارد في أول الصفحة هو نفسه دفعة مشروع في الصفحة المجاورة */
    const SIZE = 20, CTX = 10;
    const T = FD.dates, stamp = (iso) => T.localStamp(iso);
    const ICON = { add: "plus", edit: "rotate", delete: "trash" };

    function useChanges(fetchChanges, filter) {
      const key = JSON.stringify(filter);
      const [st, setSt] = useState({ cards: [], total: 0, loading: true, error: "", missing: false });
      const [pos, setPos] = useState({ key, page: 1 });
      const page = pos.key === key ? pos.page : 1; /* أي تصفية جديدة تبدأ من الصفحة الأولى */
      const run = useRef(0), anchor = useRef(null), bar = useRef(null), lastKey = useRef(null);
      const load = async () => {
        const mine = ++run.current, offset = (page - 1) * SIZE, start = Math.max(0, offset - CTX);
        setSt((s) => ({ ...s, loading: true, error: "" })); /* الصفحة الحالية تبقى ظاهرة حتى تصل الجديدة فلا يقفز التصميم */
        const r = await fetchChanges({ ...filter, offset: start, limit: offset - start + SIZE + CTX });
        if (mine !== run.current) return;
        if (r.error) return setSt({ cards: [], total: 0, loading: false, error: r.error, missing: !!r.missing });
        const last = r.total == null ? 1 : Math.max(1, Math.ceil(r.total / SIZE));
        if (page > last) return setPos({ key, page: last });
        const ids = new Set(r.rows.slice(offset - start, offset - start + SIZE).map((x) => x.id));
        const cards = C.group(r.rows).map((c) => ({ ...c, entries: c.entries.filter((x) => ids.has(x.id)) })).filter((c) => c.entries.length);
        setSt({ cards, total: r.total, loading: false, error: "", missing: false });
      };
      useEffect(() => {
        /* التصفية تنتظر انتهاء الكتابة، والتنقل بين الصفحات فوري */
        const t = window.setTimeout(load, lastKey.current !== null && lastKey.current !== key ? 250 : 0);
        lastKey.current = key;
        return () => { run.current++; window.clearTimeout(t); };
      }, [key, page]);
      const pages = Math.max(1, Math.ceil(st.total / SIZE));
      const hold = usePagerHold(anchor, bar, page, st.cards, key);
      const go = (n) => {
        const to = Math.max(1, Math.min(pages, n));
        if (to === page) return;
        hold();
        setPos({ key, page: to });
      };
      const pg = { page, pages, total: st.total, from: (page - 1) * SIZE + 1, to: Math.min(st.total, page * SIZE), bar, go };
      return { ...st, pg, anchor, reload: load };
    }

    function Card({ c }) {
      const [all, setAll] = useState(false), lines = c.entries.flatMap((e) => e.lines).length;
      return h("article", { className: "ch-card" },
        c.entries.map((e, i) =>
          h("div", { key: e.id, className: "ch-entry ch-" + e.action },
            h("span", { className: "ch-icon", title: C.ACTIONS[e.action] }, h(D, { name: ICON[e.action], size: 14 })),
            h("div", { className: "ch-body" },
              h("div", { className: "ch-title" }, h("b", null, e.title), i === 0 && h("time", { dateTime: c.at }, T.clockText(stamp(c.at)))),
              h("ul", null, (all ? e.lines : e.lines.slice(0, 5)).map((l, k) => h("li", { key: k, className: "ch-line ch-line-" + l.kind + (l.sub ? " is-sub" : "") }, l.text))),
              i === 0 && c.user && h("div", { className: "ch-user" }, h(D, { name: "user", size: 11 }), h("bdi", null, c.user))))),
        !all && c.entries.some((e) => e.lines.length > 5) && h("button", { type: "button", className: "link-btn ch-more", onClick: () => setAll(true) }, "عرض كل التفاصيل (" + lines + ")"));
    }

    function List({ data }) {
      const days = useMemo(() => {
        const m = new Map();
        data.cards.forEach((c) => { const k = stamp(c.at).slice(0, 10); if (!m.has(k)) m.set(k, []); m.get(k).push(c); });
        return [...m];
      }, [data.cards]);
      if (data.missing) return h("div", { className: "ch-setup" },
        h(D, { name: "settings", size: 22 }),
        h("b", null, "سجل التغييرات يحتاج تفعيلًا لمرة واحدة"),
        h("ol", null, h("li", null, "نزّل نسخة احتياطية من الموقع."), h("li", null, "افتح Supabase ثم SQL Editor ثم New query."), h("li", null, "الصق محتوى الملف ", h("bdi", null, "supabase-all.sql"), " كاملًا واضغط Run."), h("li", null, "ارجع إلى هنا واضغط تحديث.")),
        h("p", null, "الملف لا يغيّر أي سجل موجود، ويمكن تشغيله أكثر من مرة. يبدأ التسجيل من لحظة تشغيله."),
        h("button", { type: "button", className: "more-btn", onClick: data.reload }, "تحديث"));
      if (data.error) return h("div", { className: "import-fatal", role: "alert" }, "تعذر تحميل السجل: ", data.error, " ", h("button", { type: "button", className: "link-btn", onClick: data.reload }, "إعادة المحاولة"));
      if (!data.total) return data.loading ? h("div", { className: "gp-empty" }, "جارٍ التحميل…") : h(Empty, { icon: "rotate", title: "لا توجد تغييرات مطابقة", sub: "كل إضافة أو تعديل أو حذف سيظهر هنا تلقائيًا" });
      return h("div", { className: "ch-list" + (data.loading ? " is-loading" : ""), ref: data.anchor, "aria-busy": data.loading },
        !days.length && h("div", { className: "gp-empty" }, "حركات هذه الصفحة داخلية أو مكررة، ولا تفاصيل لعرضها."),
        days.map(([k, cards]) => h("section", { key: k }, h("h3", { className: "ch-day" }, k === today() ? "اليوم — " : "", T.formatLongDate(k)), cards.map((c) => h(Card, { key: c.key, c })))),
        h(Pager, { pg: data.pg, unit: "حركة" }));
    }

    const AGES = [{ value: 90, label: "أقدم من 3 أشهر" }, { value: 180, label: "أقدم من 6 أشهر" }, { value: 365, label: "أقدم من سنة" }, { value: 0, label: "السجل كله" }];
    /** مسح السجل القديم لتوفير المساحة. لا يلمس المشاريع ولا الحسابات، ولا يمكن التراجع عنه. */
    function ClearDialog({ clearChanges, onClose, onDone }) {
      const [age, setAge] = useState(90), [sure, setSure] = useState(false), [missing, setMissing] = useState(false);
      const before = age ? FD.period.addDays(today(), -age) : "";
      const [run, busy] = useLock(async () => {
        const r = await clearChanges(before ? before + "T00:00:00+02:00" : null);
        if (r.missing) return setMissing(true);
        if (r.error) return toast("لم يُمسح السجل: " + r.error + ".");
        toast(r.count ? "مُسحت " + r.count + " حركة من السجل." : "لا توجد حركات بهذا العمر.", "success");
        onDone();
      });
      return h(Modal, { title: "مسح سجل التغييرات", sub: "لتوفير المساحة في قاعدة البيانات", icon: "trash", tone: "var(--st-bad)", onClose: () => !busy && onClose() },
        missing
          ? h("div", { className: "ch-setup" }, h("b", null, "الزر يحتاج تفعيلًا لمرة واحدة"),
              h("ol", null, h("li", null, "افتح Supabase ثم SQL Editor ثم New query."), h("li", null, "الصق محتوى الملف ", h("bdi", null, "supabase-all.sql"), " كاملًا واضغط Run."), h("li", null, "ارجع إلى هنا وحاول مرة أخرى.")))
          : h("div", { className: "ch-clear" },
              h(Tiles, { compact: true, label: "ما الذي يُمسح", options: AGES, value: age, onChange: (v) => { (setAge(v), setSure(false)); } }),
              h("p", { className: "fk-hint" }, before ? "يُمسح ما سُجّل قبل " + T.dayMonthYear(before) + "." : "يُمسح السجل كله.", " المشاريع والحسابات لا تتأثر، ويختفي أيضًا ما يقابله في تبويب «السجل» داخل المشاريع. لا يمكن التراجع."),
              sure
                ? h("div", { className: "fk-actions" }, h("button", { type: "button", className: "fk-btn is-danger", disabled: busy, onClick: run }, busy ? "جارٍ المسح…" : "نعم، امسح نهائيًا"), h("button", { type: "button", className: "fk-btn", disabled: busy, onClick: () => setSure(false) }, "إلغاء"))
                : h("button", { type: "button", className: "fk-btn is-danger", onClick: () => setSure(true) }, h(D, { name: "trash", size: 16 }), "مسح ", (AGES.find((a) => a.value === age) || {}).label)));
    }

    function ChangesPage({ fetchChanges, fetchUsers, clearChanges }) {
      const [clearing, setClearing] = useState(false), [more, setMore] = useState(false);
      const [user, setUser] = useState(""), [users, setUsers] = useState([]);
      const loadUsers = () => fetchUsers().then((list) => list.length && setUsers(list));
      useEffect(() => { loadUsers(); }, []);
      const [action, setAction] = useState(""), [section, setSection] = useState(""), [q, setQ] = useState(""), [range, setRange] = useState({ from: "", to: "" });
      const data = useChanges(fetchChanges, { action, user, collection: section, q: q.trim(), ...range });
      const filtered = action || user || section || q || range.from || range.to;
      return h("div", { className: "flex flex-col gap-4" },
        h(PageHead, { title: "سجل التغييرات", sub: "كل ما أُضيف أو عُدّل أو حُذف في الموقع، ومن فعله ومتى" },
          h("button", { type: "button", className: "dash-chip", onClick: () => { (data.reload(), loadUsers()); } }, h(D, { name: "rotate", size: 14 }), " تحديث"),
          !data.missing && h("button", { type: "button", className: "dash-chip is-danger", onClick: () => setClearing(true) }, h(D, { name: "trash", size: 14 }), " مسح السجل")),
        clearing && h(ClearDialog, { total: data.total, clearChanges, onClose: () => setClearing(false), onDone: () => { (setClearing(false), data.reload(), loadUsers()); } }),
        !data.missing && h("div", { className: "ch-filters" },
          h("div", { className: "seg", role: "group", "aria-label": "نوع التغيير" }, [["", "الكل"], ["add", "إضافة"], ["edit", "تعديل"], ["delete", "حذف"]].map(([k, l]) => h("button", { key: k, type: "button", "aria-pressed": action === k, className: "seg-btn" + (action === k ? " is-active" : ""), onClick: () => setAction(k) }, l))),
          h("button", { type: "button", className: "dash-chip ch-toggle", "aria-expanded": more, onClick: () => setMore(!more) }, h(D, { name: "search", size: 14 }), more ? " إخفاء التصفية" : " بحث وتصفية"),
          more && h("div", { className: "ch-fields" },
            h(Select, { value: user, onChange: (e) => setUser(e.target.value), "aria-label": "المستخدم" }, h("option", { value: "" }, "كل المستخدمين"), users.map((u) => h("option", { key: u, value: u }, u))),
            h(Select, { value: section, onChange: (e) => setSection(e.target.value), "aria-label": "القسم" }, h("option", { value: "" }, "كل الأقسام"), Object.entries(C.SECTIONS).map(([k, s]) => h("option", { key: k, value: k }, s.label))),
            h(E, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "اسم الزبون أو المورد أو العامل…", "aria-label": "بحث بالاسم" }),
            h("label", null, "من", h(E, { type: "date", value: range.from, onChange: (e) => setRange({ ...range, from: e.target.value }) })),
            h("label", null, "إلى", h(E, { type: "date", value: range.to, onChange: (e) => setRange({ ...range, to: e.target.value }) }))),
          filtered && h("button", { type: "button", className: "link-btn", onClick: () => { setAction(""); setUser(""); setSection(""); setQ(""); setRange({ from: "", to: "" }); } }, "مسح التصفية")),
        h(List, { data }));
    }

    /** سجل سجلٍّ واحد، داخل بطاقة المشروع. */
    const RecordChanges = ({ fetchChanges, collection, recordId }) => h(List, { data: useChanges(fetchChanges, { collection, recordId }) });

    return { ChangesPage, RecordChanges };
  };
})();
