/* ثبات الواجهة: الزر أو التبويب الذي ضُغط يبقى تحت الإصبع في مكانه نفسه مهما تغيّر المحتوى فوقه أو تحته.
   يعمل على كل الموقع من مكان واحد، فلا يحتاج أي قسم أو زر جديد إلى شيء خاص به:
   - قبل الضغطة يُحفظ موضع العنصر، وبعد تغيّر المحتوى وقبل الرسم يُعدَّل التمرير بمقدار الفرق.
   - إن قصر المحتوى فلم يعد التمرير كافيًا، تُضاف مساحة مؤقتة في الأسفل، وتختفي وحدها مع التمرير لأعلى،
     وعند الانتقال إلى قسم آخر. والضغط داخل نافذة لا يحرّك الصفحة التي خلفها.
   الترقيم مستثنى: له طريقته في src/ui/pager.js. ارتفاع النوافذ الثابت في آخر styles.css. */
(function () {
  "use strict";
  window.FactoryUI = window.FactoryUI || {};
  if (typeof document === "undefined" || !document.addEventListener || !window.requestAnimationFrame) return;

  const SKIP = ".pager, .mobile-header-card, .dt-box, .side-menu";
  const pads = new Map(); /* الحاوية ← { host, px } */
  const page = () => document.scrollingElement || document.documentElement;

  /** أقرب حاوية تمرير فعلية: جسم النافذة، أو الصفحة كلها. */
  const scrollerOf = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      if (n.classList.contains("modal-body")) return n;
      const flow = getComputedStyle(n).overflowY;
      if ((flow === "auto" || flow === "scroll") && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return page();
  };

  /** أين تُضاف المساحة: قبل تذييل النموذج الثابت، أو في آخر النافذة، أو في آخر الصفحة. */
  const hostOf = (box) => (box === page() ? document.querySelector("main.app-main") : box.querySelector(":scope > .fk-form > .fk-cols") || [...box.children].reverse().find((el) => el.getClientRects().length));
  const setPad = (box, px) => {
    const old = pads.get(box);
    if (old && old.host.isConnected) old.host.style.marginBottom = "";
    pads.delete(box);
    const host = px > 0.5 && hostOf(box);
    if (!host) return;
    host.style.marginBottom = Math.ceil(px) + "px";
    pads.set(box, { host, px: Math.ceil(px) });
  };
  const padOf = (box) => (pads.has(box) && pads.get(box).host.getClientRects().length ? pads.get(box).px : 0);
  /** يزيل من المساحة المؤقتة ما لم يعد لازمًا، بلا أي تحرك ظاهر. */
  const trim = (box) => {
    const px = padOf(box);
    if (!px) return;
    const slack = box.scrollHeight - box.clientHeight - box.scrollTop;
    if (slack >= 1) setPad(box, px - slack);
  };

  let watch = null;
  const stop = () => (watch = null);

  /** قسم آخر: الفراغ الذي تُرك للقسم السابق لا ينتقل معه. يستدعيه التطبيق عند تغيير القسم. */
  window.FactoryUI.releaseSteady = () => {
    watch = null;
    setPad(page(), 0);
  };

  const settle = (w) => {
    if (watch !== w) return;
    /* النافذة تُغلق: أزرارها تتحرك مع حركة الخروج، وليس هناك ما يُثبَّت */
    if (w.el.closest(".modal-overlay.is-leaving")) return stop();
    const focus = document.activeElement;
    const typing = focus !== w.focus && focus && /^(INPUT|TEXTAREA|SELECT)$/.test(focus.tagName);
    /* انتقل المؤشر إلى حقل (خطأ يحتاج إكمالًا)، أو فُتحت نافذة، أو اختفى العنصر: لا شيء يُثبَّت */
    if (typing || document.querySelectorAll(".modal-card").length !== w.windows) return stop();
    if (w.el.isConnected && w.el.getClientRects().length) {
      const moved = w.el.getBoundingClientRect().top - w.top;
      if (Math.abs(moved) >= 1) {
        const want = Math.max(0, w.box.scrollTop + moved);
        /* أكثر من محاولة: المحتوى الأقصر من الشاشة يبتلع جزءًا من المساحة المضافة */
        for (let i = 0; i < 3; i++) {
          const short = want - (w.box.scrollHeight - w.box.clientHeight);
          if (short < 1) break;
          setPad(w.box, padOf(w.box) + short);
        }
        w.box.scrollTo({ top: want, behavior: "instant" });
      }
    }
    trim(w.box);
  };

  document.addEventListener(
    "click",
    (ev) => {
      const el = ev.target.closest && ev.target.closest("button, a, label, summary, [role=button]");
      if (!el) return;
      if (!el.closest("main, .modal-card") || el.closest(SKIP)) {
        requestAnimationFrame(() => requestAnimationFrame(() => trim(page())));
        return;
      }
      const box = scrollerOf(el);
      /* رأس النافذة (ومنه زر الإغلاق) لا يمرّ مع أي محتوى: لا تُحرَّك الصفحة التي خلف النافذة من أجله */
      if (box === page() && el.closest(".modal-card")) return stop();
      const w = (watch = { el, box, top: el.getBoundingClientRect().top, focus: document.activeElement, windows: document.querySelectorAll(".modal-card").length });
      let frames = 0;
      const step = () => {
        settle(w);
        if (watch === w && ++frames < 12) requestAnimationFrame(step);
        else if (watch === w) stop();
      };
      requestAnimationFrame(step);
    },
    true,
  );
  /* المستخدم بدأ التمرير بنفسه: الأولوية له */
  ["wheel", "touchmove"].forEach((name) => document.addEventListener(name, stop, { passive: true, capture: true }));
  document.addEventListener(
    "scroll",
    (ev) => {
      if (pads.size && !watch) trim(ev.target === document ? page() : ev.target);
      for (const box of pads.keys()) if (!box.isConnected) pads.delete(box);
    },
    { passive: true, capture: true },
  );
})();
