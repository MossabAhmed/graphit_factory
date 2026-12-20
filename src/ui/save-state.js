/* حالة الحفظ في مكان واحد: ما يُحفظ الآن، وما فشل وينتظر إعادة المحاولة، وما لم يُرسل بعد.
   يعتمد عليها مؤشر النوافذ، وشريط إعادة المحاولة، والتحذير قبل مغادرة الصفحة. المتغير العام: window.FactorySaveState */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FactorySaveState = factory();
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  function create() {
    let pending = 0, failed = [], savedAt = 0, seq = 0;
    const dirty = new Set(), drafts = new Set(), listeners = new Set();
    let snap = null;
    const emit = () => {
      snap = null;
      listeners.forEach((fn) => fn());
    };
    const toggle = (set) => (token, on) => {
      if (on === set.has(token)) return;
      on ? set.add(token) : set.delete(token);
      emit();
    };
    return {
      subscribe: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
      get: () => snap || (snap = { pending, dirty: dirty.size, drafts: drafts.size, failed: failed.slice(), savedAt }),
      begin: () => { pending++; emit(); },
      end: (ok) => { pending = Math.max(0, pending - 1); savedAt = ok ? Date.now() : 0; emit(); },
      /** تعديل مكتوب في صفحة (لا نافذة) ولم يُحفظ بعد، مثل كمية المخزون. */
      setDirty: toggle(dirty),
      /** نموذج فيه بيانات لم يضغط المستخدم «حفظ» لها. */
      setDraft: toggle(drafts),
      hasDraft: () => drafts.size > 0,
      clearDrafts: () => { drafts.clear(); emit(); },
      fail: (item) => { failed = failed.concat([{ key: ++seq, ...item }]); emit(); },
      takeFailed: () => { const list = failed; failed = []; emit(); return list; },
      /** هل تضيع بيانات لو أُغلقت الصفحة الآن؟ */
      mustWarn: () => pending > 0 || failed.length > 0 || dirty.size > 0 || drafts.size > 0,
    };
  }
  return { create, store: create() };
});
