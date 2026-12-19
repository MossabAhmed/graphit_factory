/* زر الرجوع في الهاتف والمتصفح: يغلق النافذة المفتوحة، ثم يعود للتبويب السابق، وبعدها فقط يخرج من الموقع.
   يُبقي خطوة «حارسة» واحدة في سجل المتصفح ما دام هناك ما يُرجع إليه. المتغير العام: window.FactoryBack */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FactoryBack = factory();
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  function create(win, { canGoBack, goBack }) {
    const isGuard = (s) => !!(s && s.factoryGuard);
    let armed = isGuard(win.history.state);
    const arm = () => {
      if (armed || !canGoBack()) return;
      win.history.pushState({ factoryGuard: 1 }, "");
      armed = true;
    };
    const onPop = (e) => {
      if (isGuard(e.state)) { armed = true; return; } /* زر «للأمام» */
      armed = false;
      if (!canGoBack()) { win.history.back(); return; }
      goBack();
      win.setTimeout(arm, 0);
    };
    win.addEventListener("popstate", onPop);
    return { arm, stop: () => win.removeEventListener("popstate", onPop) };
  }
  return { create };
});
