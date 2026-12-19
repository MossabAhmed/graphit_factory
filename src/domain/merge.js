/* دمج ثلاثي: يطبّق ما غيّره المستخدم فقط على أحدث نسخة من السجل، فلا يمسح جهازٌ ما أضافه جهاز آخر. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.merge = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const canon = (v) => {
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (v && typeof v === "object")
      return "{" + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
    const s = JSON.stringify(v);
    return s === undefined ? "null" : s;
  };
  const same = (a, b) => a === b || canon(a) === canon(b);
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  /** قائمة سجلات لكل منها معرّف فريد (مكاييل، دفعات، بضاعة، حركات). */
  const keyed = (list) => Array.isArray(list) && list.every((x) => isObj(x) && x.id != null) && new Set(list.map((x) => x.id)).size === list.length;

  const mergeLists = (base, next, latest) => {
    const b = new Map(base.map((x) => [x.id, x])), n = new Map(next.map((x) => [x.id, x])), l = new Map(latest.map((x) => [x.id, x]));
    const out = [];
    /* ما أضافه الجهاز الآخر يأتي أولًا لأن القوائم مرتبة بالأحدث */
    latest.forEach((x) => { if (!b.has(x.id) && !n.has(x.id)) out.push(x); });
    next.forEach((x) => {
      const old = b.get(x.id), cur = l.get(x.id);
      if (!old) out.push(x); /* إضافة مني */
      else if (!cur) { if (!same(old, x)) out.push(x); } /* حُذف هناك: يبقى محذوفًا إلا إن عدّلته أنا */
      else out.push(merge(old, x, cur));
    });
    return out;
  };

  /** base = النسخة التي بدأ منها التعديل، next = بعد تعديلي، latest = أحدث نسخة محفوظة. */
  const merge = (base, next, latest) => {
    if (!isObj(base) || !isObj(latest) || same(base, latest)) return next;
    const out = {};
    new Set([...Object.keys(latest), ...Object.keys(next)]).forEach((k) => {
      const B = base[k], N = next[k], L = latest[k];
      let v;
      if (same(B, N)) v = L; /* لم ألمسه: خذ الأحدث */
      else if (same(B, L)) v = N; /* لم يلمسه غيري: خذ تعديلي */
      else if (keyed(N || []) && keyed(L || []) && keyed(B || []) && (Array.isArray(N) || Array.isArray(L))) v = mergeLists(B || [], N || [], L || []);
      else v = N; /* عدّلنا الحقل نفسه: آخر من حفظ */
      if (v !== undefined) out[k] = v;
    });
    return out;
  };

  return { same, merge };
});
