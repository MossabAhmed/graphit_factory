/* العناصر المشتركة بين الأقسام: البطاقات والأزرار والحقول، والترقيم، والتنبيه، وقفل الحفظ. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.shared = ({ React, FD, Icon }) => {
    const { useState, useEffect, useRef } = React,
      useLayoutEffect = React.useLayoutEffect || React.useEffect;
    const h = React.createElement;
    const { statusKey } = FD.lists;
    const { formatNumber } = FD.text;
    const { monthLabel, shiftMonth, formatDateTime, today } = FD.dates;

    /* opts.action = { label, run } يضيف زرًا للإشعار (مثل «تراجع»). العرض في src/ui/feedback.js */
    function toast(message, type = "error", opts) {
      window.dispatchEvent(new CustomEvent("factory:toast", { detail: { message, type, ...opts } }));
    }

    function Badge({ children, bg: background, fg: color }) {
      return h(
        "span",
        {
          style: { background, color },
          className: "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        },
        children,
      );
    }

    function StatusPill({ status }) {
      return h(
        "span",
        { className: "status-pill status-" + statusKey(status) },
        h("span", { className: "status-dot", "aria-hidden": "true" }),
        status || "حالة غير معروفة",
      );
    }

    /* علامة المشروع المكتمل: «خالص» إن لم يبقَ عليه شيء، وإلا «غير خالص». */
    function SettleMark({ summary, compact }) {
      if (!summary || !summary.completed) return null;
      const settled = summary.settled,
        label = settled
          ? "المشروع مكتمل وخالص"
          : summary.remaining > 0
            ? "مكتمل وباقي عليه " + formatNumber(summary.remaining)
            : "مكتمل وبانتظار الكيل";
      return h(
        "span",
        {
          className: "settle-mark " + (settled ? "is-settled" : "is-unsettled") + (compact ? " compact" : ""),
          title: label,
          "aria-label": label,
        },
        h("span", { className: "settle-icon", "aria-hidden": "true" }, settled ? "✓" : "✗"),
        !compact && (settled ? "خالص" : "غير خالص"),
      );
    }

    /* extra: عنصر صغير أسفل البطاقة (خط اتجاه). البطاقة القابلة للضغط تُظهر سهمًا صغيرًا. */
    function StatCard({ icon, label, value, sub, accent, onClick, extra }) {
      const Tag = onClick ? "button" : "div";
      return h(
        Tag,
        {
          className: "dashboard-card rounded-2xl border p-4 flex flex-col gap-3 min-w-0" + (onClick ? " interactive" : ""),
          type: onClick ? "button" : undefined,
          onClick,
          onKeyDown: onClick
            ? (ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  onClick();
                }
              }
            : undefined,
          tabIndex: onClick ? 0 : undefined,
          "aria-label": onClick ? label : undefined,
          style: {
            background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${accent} 13%, transparent), transparent 60%), var(--card-bg)`,
            borderColor: "var(--card-border)",
            "--card-accent": accent,
          },
        },
        h(
          "div",
          { className: "flex items-center justify-between" },
          h("span", { className: "text-sm", style: { color: "var(--text-muted)" } }, label),
          h(
            "div",
            {
              className: "stat-icon w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
              style: { background: `color-mix(in srgb, ${accent} 16%, transparent)` },
            },
            h(Icon, { name: icon, size: 18, color: accent }),
          ),
        ),
        h(
          "div",
          null,
          h(
            "div",
            { className: "text-2xl font-bold truncate", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
            value,
          ),
          sub && h("div", { className: "text-xs mt-1", style: { color: "var(--text-muted)" } }, sub),
        ),
        extra && h("div", { className: "stat-extra" }, extra),
        onClick && h("span", { className: "stat-go", "aria-hidden": "true" }, h(Icon, { name: "arrowRight", size: 14 })),
      );
    }

    /* ترقيم الصفحات (pagination) موحّد لكل القوائم */
    function usePaged(list, size, resetKey) {
      const [requested, setP] = useState(1),
        anchor = useRef(null);
      useEffect(() => setP(1), [resetKey]);
      const total = list.length,
        pages = Math.max(1, Math.ceil(total / size)),
        page = Math.min(requested, pages),
        start = (page - 1) * size;
      return {
        items: list.slice(start, start + size),
        page,
        pages,
        total,
        from: total ? start + 1 : 0,
        to: Math.min(total, start + size),
        anchor,
        go: (next) => {
          setP(Math.max(1, Math.min(pages, next)));
          try {
            const element = anchor.current;
            const top = element ? element.getBoundingClientRect().top + window.scrollY - 16 : 0;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          } catch {}
        },
      };
    }

    function pageList(page, pages) {
      if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
      const out = [1];
      const start = Math.max(2, page - 1),
        end = Math.min(pages - 1, page + 1);
      if (start > 2) out.push("…");
      for (let i = start; i <= end; i++) out.push(i);
      if (end < pages - 1) out.push("…");
      out.push(pages);
      return out;
    }

    function Pager({ pg: pager, unit }) {
      if (!pager || pager.pages <= 1) return null;
      const { page, pages, total, from, to, go } = pager;
      return h(
        "nav",
        { className: "pager", "aria-label": "التنقل بين الصفحات" },
        h("span", { className: "pager-info" }, "عرض ", h("b", null, from, "–", to), " من ", h("b", null, total), unit ? " " + unit : ""),
        h(
          "div",
          { className: "pager-ctrl" },
          h(
            "button",
            {
              type: "button",
              className: "pager-btn pager-step",
              disabled: page <= 1,
              onClick: () => go(page - 1),
              "aria-label": "الصفحة السابقة",
            },
            h(Icon, { name: "arrowRight", size: 16 }),
            h("span", { className: "pager-step-label" }, "السابق"),
          ),
          h(
            "div",
            { className: "pager-nums" },
            pageList(page, pages).map((item, i) =>
              item === "…"
                ? h("span", { key: "g" + i, className: "pager-gap" }, "…")
                : h(
                    "button",
                    {
                      key: item,
                      type: "button",
                      className: "pager-btn pager-num" + (item === page ? " is-active" : ""),
                      onClick: () => go(item),
                      "aria-current": item === page ? "page" : undefined,
                    },
                    item,
                  ),
            ),
          ),
          h("span", { className: "pager-compact" }, "صفحة ", page, " من ", pages),
          h(
            "button",
            {
              type: "button",
              className: "pager-btn pager-step",
              disabled: page >= pages,
              onClick: () => go(page + 1),
              "aria-label": "الصفحة التالية",
            },
            h("span", { className: "pager-step-label" }, "التالي"),
            h(Icon, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } }),
          ),
        ),
      );
    }

    /* منتقي شهر بأسهم سابق/تالي */
    function MonthNav({ value, onChange }) {
      return h(
        "div",
        { className: "month-nav" },
        h(
          "button",
          { type: "button", onClick: () => onChange(shiftMonth(value, -1)), "aria-label": "الشهر السابق" },
          h(Icon, { name: "arrowRight", size: 16 }),
        ),
        h("span", null, monthLabel(value)),
        h(
          "button",
          { type: "button", onClick: () => onChange(shiftMonth(value, 1)), "aria-label": "الشهر التالي" },
          h(Icon, { name: "arrowRight", size: 16, style: { transform: "scaleX(-1)" } }),
        ),
      );
    }

    /* رأس صفحة موحّد: عنوان + وصف + أزرار */
    function PageHead({ title, sub, children }) {
      return h(
        "div",
        { className: "dash-hero" },
        h(
          "div",
          null,
          h(
            "h1",
            { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
            title,
          ),
          sub && h("p", { className: "text-sm mt-0.5", style: { color: "var(--text-muted)" } }, sub),
        ),
        children && h("div", { className: "dash-quick" }, children),
      );
    }

    /* action = { label, icon, run }: زر يقترح الخطوة التالية (إضافة أول سجل، أو مسح البحث) */
    function EmptyState({ icon, title, sub, action }) {
      return h(
        "div",
        { className: "empty-state flex flex-col items-center justify-center text-center py-14", style: { color: "var(--text-muted)" } },
        h("span", { className: "empty-icon" }, h(Icon, { name: icon, size: 30 })),
        h("div", { className: "font-medium", style: { color: "var(--text-body)" } }, title),
        sub && h("div", { className: "text-sm mt-1" }, sub),
        action &&
          h(
            "button",
            { type: "button", className: "fk-btn empty-action", onClick: action.run },
            action.icon && h(Icon, { name: action.icon, size: 15 }),
            action.label,
          ),
      );
    }

    /* سجل مختصر: أحدث 7 ثم «إظهار المزيد» */
    const MORE_STEP = 7;

    function useMore(list, resetKey) {
      const [count, setCount] = useState(MORE_STEP),
        anchor = useRef(null);
      useEffect(() => setCount(MORE_STEP), [resetKey]);
      return {
        items: list.slice(0, count),
        left: Math.max(0, list.length - count),
        expanded: count > MORE_STEP && list.length > MORE_STEP,
        anchor,
        more: () => setCount((current) => current + MORE_STEP),
        less: () => {
          setCount(MORE_STEP);
          const element = anchor.current;
          if (element && element.scrollIntoView) {
            element.scrollIntoView({ block: "nearest" });
          }
        },
      };
    }

    function MoreBar({ m: more }) {
      if (!more.left && !more.expanded) return null;
      return h(
        "div",
        { className: "more-bar" },
        more.left > 0 && h("button", { type: "button", className: "more-btn", onClick: more.more }, "إظهار المزيد (", more.left, ")"),
        more.expanded && h("button", { type: "button", className: "more-btn is-less", onClick: more.less }, "إظهار أقل"),
      );
    }

    /* طلب فتح سجل قادم من البحث أو التنبيهات: يُنفَّذ مرة واحدة ثم يُمسح. */
    function useOpenRequest(req, kinds, open, done) {
      useEffect(() => {
        if (!req || !kinds.includes(req.kind)) return;
        open(req.id);
        if (done) {
          done();
        }
      }, [req]);
    }

    /* قفل الحفظ: يمنع تكرار السجل عند ضغط Enter أو الزر مرتين قبل اكتمال الحفظ. */
    function useLock(action) {
      const running = useRef(false),
        [busy, setBusy] = useState(false);
      return [
        async (...args) => {
          if (running.current) return;
          running.current = true;
          setBusy(true);
          try {
            return await action(...args);
          } finally {
            running.current = false;
            setBusy(false);
          }
        },
        busy,
      ];
    }

    /* بعد الحفظ بـ Enter يعود المؤشر للحقل الأول؛ وبعد النقر لا ننقله حتى لا تظهر لوحة مفاتيح الهاتف. */
    const focusIn = (box, sel, always) => {
      const element = box.current && box.current.querySelector(sel);
      if (element && (always || (document.activeElement && document.activeElement.tagName === "INPUT"))) element.focus();
    };

    function FieldLabel({ children }) {
      return h("label", { className: "fk-label-old text-xs mb-1 block" }, children);
    }

    /* حقل التاريخ الوحيد في الموقع. المتصفح يعرض حقله بصيغة جهاز المستخدم (12/24/2026 مثلًا)، لذلك يُخفى نصه
       وتُعرض فوقه الصيغة الموحدة، ويبقى الحقل الأصلي هو الذي يستقبل النقر والكتابة ولوحة التاريخ.
       type: date أو datetime-local أو month. المتصفح الذي لا يدعم النوع يعرض الحقل العادي. */
    const supportsType = (type) => {
      try {
        const probe = document.createElement("input");
        probe.setAttribute("type", type);
        return probe.type === type;
      } catch {
        return false;
      }
    };

    function DateInput({ type = "date", value, onChange, className = "", ...rest }) {
      const [typing, setTyping] = useState(false),
        native = useRef(null),
        text = !value ? "" : type === "month" ? monthLabel(value) : formatDateTime(value),
        input = { ...rest, type, value: value || "", onChange };
      if (!supportsType(type)) return h("input", { ...input, className: "fk-in text-sm " + className });
      return h(
        "span",
        { className: "dt-box " + className + (typing ? " is-typing" : "") },
        h(
          "span",
          { className: "dt-text" + (text ? "" : " is-empty"), "aria-hidden": "true" },
          text || (type === "month" ? "كل الأشهر" : "يوم/شهر/سنة"),
        ),
        h(Icon, { name: "calendar", size: 16 }),
        h("input", {
          ...input,
          ref: native,
          className: "fk-in text-sm dt-native",
          onClick: () => {
            try {
              native.current.showPicker();
            } catch {}
          },
          /* الكتابة من لوحة المفاتيح تُظهر الحقل الأصلي حتى يرى المستخدم ما يكتبه */
          onKeyDown: (ev) => {
            if (/^\d$/.test(ev.key)) setTyping(true);
          },
          onBlur: () => setTyping(false),
        }),
      );
    }

    /** اختصارا «اليوم» و«أمس». يرافقان كل حقل يوم. set يستقبل YYYY-MM-DD. */
    function DayButtons({ value, set }) {
      const day = String(value || "").slice(0, 10),
        now = today();
      return h(
        "span",
        { className: "fk-days" },
        [
          [now, "اليوم"],
          [FD.period.addDays(now, -1), "أمس"],
        ].map(([date, label]) =>
          h("button", { key: label, type: "button", "aria-pressed": day === date, onClick: () => set(date) }, label),
        ),
      );
    }

    /**
     * التبويبات: الشكل الوحيد لتقسيم نافذة أو قسم. المفتوح يُميَّز بالخلفية والخط واللون معًا، لا باللون وحده.
     * tabs: [{ key, label, icon, count }]. العدد صفر لا يظهر. الأسهم تنقل بين التبويبات.
     */
    function Tabs({ tabs, value, onChange, label }) {
      const list = useRef(null),
        index = tabs.findIndex((item) => item.key === value),
        last = useRef(index);
      /* قبل الرسم: جهة دخول المحتوى الجديد، وفي النوافذ الطويلة يبدأ التبويب من أوله لا من موضع تمرير السابق */
      useLayoutEffect(() => {
        const el = list.current,
          from = last.current;
        last.current = index;
        if (!el || from === index || !el.closest) return;
        const bar = el.closest(".fk-steps") || el,
          host = bar.parentElement,
          body = el.closest(".modal-body"),
          content = bar.nextElementSibling;
        if (host) {
          host.style.setProperty("--tab-dx", index > from ? "-14px" : "14px");
          host.style.setProperty("--tab-o", "0");
        }
        if (body && content) {
          const hidden = bar.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(bar).marginBottom) || 0) - content.getBoundingClientRect().top;
          if (hidden > 1) body.scrollTop -= hidden;
        }
      }, [index]);
      const onKey = (ev) => {
        const step = ev.key === "ArrowLeft" ? 1 : ev.key === "ArrowRight" ? -1 : 0;
        if (!step) return;
        ev.preventDefault();
        const next = (tabs.findIndex((item) => item.key === value) + step + tabs.length) % tabs.length;
        onChange(tabs[next].key);
        if (list.current) list.current.children[next].focus();
      };
      return h(
        "div",
        { className: "tabs", role: "tablist", "aria-label": label, "data-n": tabs.length, style: { "--n": tabs.length, "--i": Math.max(0, index) }, ref: list, onKeyDown: onKey },
        tabs.map((item) =>
          h(
            "button",
            {
              key: item.key,
              type: "button",
              role: "tab",
              "aria-selected": value === item.key,
              tabIndex: value === item.key ? 0 : -1,
              onClick: () => onChange(item.key),
            },
            item.icon && h(Icon, { name: item.icon, size: 17 }),
            h("span", { className: "tabs-label" }, item.label),
            item.count > 0 && h("span", { className: "tabs-count" }, item.count),
          ),
        ),
        /* خلفية التبويب المفتوح: تنزلق إليه. آخر عنصر حتى يبقى ترتيب children للأزرار */
        index >= 0 && h("span", { className: "tabs-pill", "aria-hidden": "true" }),
      );
    }

    /** سطر أرقام مختصر أعلى قائمة، بدل بطاقات كبيرة. items: [{ label, value, tone }]. */
    const SumLine = ({ items }) =>
      h(
        "div",
        { className: "sum-line" },
        items
          .filter(Boolean)
          .map((item) =>
            h(
              "div",
              { key: item.label, className: item.tone ? "is-" + item.tone : "" },
              h("span", null, item.label),
              h("b", null, item.value),
              item.sub && h("small", null, item.sub),
            ),
          ),
      );

    function TextInput(props) {
      const { className, type, min, ...rest } = props;
      if (type === "month" || type === "datetime-local") return h(DateInput, { ...rest, type, className });
      if (type === "date")
        return h(
          "span",
          { className: "dt-field " + (className || "") },
          h(DateInput, { ...rest, type }),
          h(DayButtons, { value: rest.value, set: (day) => rest.onChange({ target: { value: day } }) }),
        );
      return h("input", {
        ...rest,
        type,
        min: type === "number" ? (min != null ? min : 0) : min,
        className: "fk-in w-full border px-3 py-2 text-sm " + (className || ""),
      });
    }

    function SelectInput(props) {
      const { className, children, ...rest } = props;
      return h("select", { ...rest, className: "fk-in w-full border px-3 py-2 text-sm " + (className || "") }, children);
    }

    /**
     * زر الإضافة الرئيسي للقسم: على الهاتف يطفو فوق الشريط السفلي فيبقى في متناول الإبهام.
     * يُرسم هناك في body مباشرة: داخل القسم كان ينتظر حركة ظهور الصفحة، ويثبت بالنسبة إلى شريط البحث الضبابي لا إلى الشاشة.
     */
    const FAB_QUERY = "(max-width: 479px)";
    function FabButton(props) {
      const [phone, setPhone] = useState(() => !!(window.matchMedia && window.matchMedia(FAB_QUERY).matches));
      useEffect(() => {
        const media = window.matchMedia && window.matchMedia(FAB_QUERY);
        if (!media || !media.addEventListener) return undefined;
        const update = () => setPhone(media.matches);
        update();
        media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
      }, []);
      const button = h(PrimaryButton, { ...props, floating: true });
      return phone && typeof ReactDOM !== "undefined" && ReactDOM.createPortal ? ReactDOM.createPortal(button, document.body) : button;
    }

    function PrimaryButton({ children, onClick, type = "button", full, disabled, enter, done, fab, floating }) {
      if (fab) return h(FabButton, { onClick, type, full, disabled, enter, done }, children);
      return h(
        "button",
        {
          type,
          "data-enter": enter,
          onClick,
          disabled,
          className:
            "app-btn inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition active:scale-[0.98] disabled:opacity-40 " +
            (full ? "w-full" : "") +
            (done ? " is-done" : "") +
            (floating ? " fab-action" : ""),
          style: { background: "var(--accent)" },
        },
        children,
      );
    }

    function SecondaryButton({ children, onClick, danger, tone, enter }) {
      return h(
        "button",
        {
          "data-enter": enter,
          type: "button",
          onClick,
          className:
            "app-btn inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium border transition active:scale-[0.98]" +
            (tone ? " print-button print-button-" + tone : ""),
          style: danger
            ? { color: "var(--danger)", borderColor: "var(--warn-border)", background: "var(--warn-bg)" }
            : tone
              ? undefined
              : { color: "var(--text-body)", borderColor: "var(--card-border)", background: "var(--card-bg)" },
        },
        children,
      );
    }

    function ConfirmInline({ onConfirm, onCancel, label }) {
      return h(
        "div",
        { className: "flex items-center gap-1.5" },
        h("span", { className: "text-xs", style: { color: "var(--text-muted)" } }, label || "حذف؟"),
        h(
          "button",
          { onClick: onConfirm, className: "text-xs px-2 py-1 rounded text-white", style: { background: "var(--danger)" } },
          "تأكيد",
        ),
        h(
          "button",
          {
            onClick: onCancel,
            className: "text-xs px-2 py-1 rounded border",
            style: { borderColor: "var(--card-border)", color: "var(--text-body)" },
          },
          "إلغاء",
        ),
      );
    }

    function TypeBars({ rows }) {
      const max = Math.max(1, ...rows.map((row) => row.total));
      return h(
        "div",
        { className: "flex flex-col gap-2.5" },
        rows.map((row) =>
          h(
            "div",
            { key: row.label },
            h(
              "div",
              { className: "flex items-center justify-between text-xs mb-1", style: { color: "var(--text-body)" } },
              h("span", null, row.label),
              h("span", { className: "font-medium" }, formatNumber(row.total)),
            ),
            h(
              "div",
              { className: "h-2 rounded-full overflow-hidden", style: { background: "var(--divider)" } },
              h("div", { className: "h-full rounded-full", style: { width: (row.total / max) * 100 + "%", background: "var(--accent)" } }),
            ),
          ),
        ),
      );
    }


    /* حاجز الأخطاء: لو تعطّل عرض قسم أو نافذة (سجل قديم ينقصه حقل مثلًا) يظهر تنبيه مكانه فقط،
       ويبقى باقي الموقع يعمل بدل أن تصبح الصفحة كلها بيضاء. البيانات لا تتأثر: العطل في العرض فقط. */
    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
        this.reset = () => this.setState({ error: null });
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      componentDidCatch(error, info) {
        console.warn("تعطل عرض جزء من الموقع:", error, info && info.componentStack);
      }
      render() {
        const { error } = this.state;
        if (!error) return this.props.children;
        const { onClose, window: asWindow } = this.props;
        const close = () => {
          this.reset();
          if (onClose) onClose();
        };
        const card = h(
          "div",
          { className: "crash-card", role: "alert" },
          h("div", { className: "crash-icon" }, h(Icon, { name: "alert", size: 22 })),
          h("div", { className: "crash-title" }, asWindow ? "تعذر عرض هذه النافذة" : "تعذر عرض هذا القسم"),
          h("p", { className: "crash-text" }, "بياناتك محفوظة ولم يتغير منها شيء. جرّب مرة أخرى، وإن تكرر فحدّث الصفحة."),
          h("code", { className: "crash-detail", dir: "ltr" }, String((error && error.message) || error).slice(0, 160)),
          h(
            "div",
            { className: "crash-actions" },
            h("button", { type: "button", className: "fk-btn is-main", onClick: this.reset }, "إعادة المحاولة"),
            asWindow
              ? h("button", { type: "button", className: "fk-btn", onClick: close }, "إغلاق")
              : h("button", { type: "button", className: "fk-btn", onClick: () => location.reload() }, "تحديث الصفحة"),
          ),
        );
        return asWindow ? h("div", { className: "crash-overlay", onClick: (ev) => ev.target === ev.currentTarget && close() }, card) : card;
      }
    }

    return {
      toast,
      ErrorBoundary,
      Badge,
      StatusPill,
      SettleMark,
      StatCard,
      usePaged,
      Pager,
      MonthNav,
      PageHead,
      EmptyState,
      useMore,
      MoreBar,
      useOpenRequest,
      useLock,
      focusIn,
      FieldLabel,
      DateInput,
      DayButtons,
      Tabs,
      SumLine,
      TextInput,
      SelectInput,
      PrimaryButton,
      SecondaryButton,
      ConfirmInline,
      TypeBars,
    };
  };
})();
