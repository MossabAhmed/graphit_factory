/* ترقيم الصفحات لكل القوائم. الشريط ثابت أسفل الشاشة: لا يتحرك من تحت الإصبع عند الانتقال،
   وعدد خاناته ثابت فلا تتبدل أماكن الأزرار. الحاسوب: أرقام. الهاتف: سابق / تالي ومنتقي صفحات. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.pager = ({ React, Icon }) => {
    const { useState, useEffect, useRef } = React,
      useLayoutEffect = React.useLayoutEffect || React.useEffect;
    const h = React.createElement;
    const SLOTS = 7;

    /** أسفل ما يغطي أعلى الشاشة على الهاتف (الترويسة وشريط البحث)، فلا يختفي أول سجل تحته. */
    const topEdge = () => {
      const card = document.querySelector(".mobile-header-card"),
        bar = document.querySelector(".list-toolbar"),
        shown = (el) => el && getComputedStyle(el).display !== "none" && getComputedStyle(el).position === "sticky";
      return (shown(card) ? 54 : 0) + (shown(bar) ? bar.offsetHeight : 0) + 12;
    };

    /**
     * يثبّت شريط الترقيم مكانه: hold() قبل الانتقال، ثم تعود القائمة إلى أولها فورًا،
     * والصفحة الأقصر من غيرها تُكمَّل بمساحة فارغة بقدر الحاجة فقط. signal: يتغير حين تصل سجلات الصفحة.
     */
    function usePagerHold(anchor, bar, page, signal, resetKey) {
      const held = useRef(null),
        padded = useRef(null);
      const release = () => {
        if (padded.current) padded.current.style.marginBottom = "";
        padded.current = null;
      };
      useLayoutEffect(() => {
        held.current = null;
        release();
      }, [resetKey]);
      useLayoutEffect(() => {
        const hold = held.current,
          list = anchor.current;
        if (!hold || !list || !bar.current) return;
        release();
        if (!hold.scrolled) {
          hold.scrolled = true;
          const edge = topEdge(),
            top = list.getBoundingClientRect().top;
          if (top < edge) window.scrollBy({ top: top - edge, behavior: "instant" });
        }
        const gap = hold.top - bar.current.getBoundingClientRect().top;
        if (gap > 0.5) {
          list.style.marginBottom = Math.ceil(gap) + "px";
          padded.current = list;
          /* القائمة القصيرة قلّصت الصفحة فرجع التمرير: يعود إلى أول القائمة بعد إضافة المساحة */
          const edge = topEdge(),
            left = list.getBoundingClientRect().top - edge;
          if (hold.toTop && left > 1) window.scrollBy({ top: left, behavior: "instant" });
          const rest = hold.top - bar.current.getBoundingClientRect().top;
          if (rest > 0.5) list.style.marginBottom = Math.ceil(gap + rest) + "px";
        }
      }, [page, signal]);
      return () => {
        if (!bar.current || !anchor.current) return;
        const toTop = anchor.current.getBoundingClientRect().top < topEdge();
        held.current = { top: bar.current.getBoundingClientRect().top, scrolled: false, toTop };
      };
    }

    function usePaged(list, size, resetKey) {
      const [requested, setP] = useState(1),
        anchor = useRef(null),
        bar = useRef(null);
      useEffect(() => setP(1), [resetKey]);
      const total = list.length,
        pages = Math.max(1, Math.ceil(total / size)),
        page = Math.min(requested, pages),
        start = (page - 1) * size,
        hold = usePagerHold(anchor, bar, page, total, resetKey);
      return {
        items: list.slice(start, start + size),
        page,
        pages,
        total,
        from: total ? start + 1 : 0,
        to: Math.min(total, start + size),
        anchor,
        bar,
        go: (next) => {
          const to = Math.max(1, Math.min(pages, next));
          if (to === page) return;
          hold();
          setP(to);
        },
      };
    }

    /** سبع خانات دائمًا (أو أقل إن كانت الصفحات أقل). { gap } يقفز إلى منتصف الصفحات المخفية. */
    function pageSlots(page, pages) {
      if (pages <= SLOTS) return Array.from({ length: pages }, (_, i) => i + 1);
      const gap = (a, b) => ({ gap: Math.round((a + b) / 2) });
      if (page <= 4) return [1, 2, 3, 4, 5, gap(6, pages - 1), pages];
      if (page >= pages - 3) return [1, gap(2, pages - 5), pages - 4, pages - 3, pages - 2, pages - 1, pages];
      return [1, gap(2, page - 2), page - 1, page, page + 1, gap(page + 2, pages - 1), pages];
    }

    function Pager({ pg: pager, unit }) {
      if (!pager || pager.pages <= 1) return null;
      const { page, pages, total, from, to, go, bar } = pager,
        slots = pageSlots(page, pages);
      const step = (next, label, name, back) =>
        h(
          "button",
          { type: "button", className: "pager-btn pager-step", disabled: next < 1 || next > pages, onClick: () => go(next), "aria-label": label },
          back && h(Icon, { name: "arrowRight", size: 17 }),
          h("span", { className: "pager-step-label" }, name),
          !back && h(Icon, { name: "arrowRight", size: 17, style: { transform: "scaleX(-1)" } }),
        );
      return h(
        "nav",
        { className: "pager", "aria-label": "التنقل بين الصفحات", ref: bar },
        h("span", { className: "pager-info", "aria-live": "polite" }, h("b", null, from, "–", to), " من ", h("b", null, total), unit ? " " + unit : ""),
        h(
          "div",
          { className: "pager-ctrl" },
          step(page - 1, "الصفحة السابقة", "السابق", true),
          h(
            "div",
            { className: "pager-nums", style: { "--n": slots.length, "--at": slots.indexOf(page) } },
            h("i", { className: "pager-thumb", "aria-hidden": "true" }),
            slots.map((item, i) =>
              item.gap
                ? h(
                    "button",
                    { key: i, type: "button", className: "pager-btn pager-num pager-gap", title: "صفحة " + item.gap, "aria-label": "القفز إلى الصفحة " + item.gap, onClick: () => go(item.gap) },
                    "…",
                  )
                : h(
                    "button",
                    {
                      key: i,
                      type: "button",
                      className: "pager-btn pager-num" + (item === page ? " is-active" : ""),
                      onClick: () => go(item),
                      "aria-current": item === page ? "page" : undefined,
                    },
                    item,
                  ),
            ),
          ),
          /* الهاتف: الضغط على رقم الصفحة يفتح قائمة الجهاز لاختيار أي صفحة */
          h(
            "label",
            { className: "pager-pick" },
            h("span", { className: "pager-pick-now", "aria-hidden": "true" }, h("b", null, page), " / ", pages),
            h("span", { className: "pager-pick-info", "aria-hidden": "true" }, from, "–", to, " من ", total),
            h(
              "select",
              { value: page, "aria-label": "اختيار الصفحة", onChange: (ev) => go(Number(ev.target.value)) },
              Array.from({ length: pages }, (_, i) => h("option", { key: i, value: i + 1 }, "صفحة " + (i + 1) + " من " + pages)),
            ),
          ),
          step(page + 1, "الصفحة التالية", "التالي", false),
        ),
        h("span", { className: "pager-line", "aria-hidden": "true" }, h("i", { style: { width: (page / pages) * 100 + "%" } })),
      );
    }

    return { usePaged, usePagerHold, Pager };
  };
})();
