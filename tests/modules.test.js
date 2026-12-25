/* بنية الموقع بعد تقسيم app.js: كل ملف محمّل، وكل ملف يجد ما يطلبه، ولا يعود ملف واحد ضخم. */
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { read, list } = require("./helpers.js");

const html = read("index.html");
const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
const dirs = ["src/app", "src/data", "src/domain", "src/finance", "src/pages", "src/reports", "src/ui"];
const files = dirs.flatMap(list);
assert.deepEqual(files.filter((f) => !scripts.includes(f)), [], "ملف موجود ولا يحمّله index.html");
assert.equal(new Set(scripts).size, scripts.length, "لا ملف يُحمَّل مرتين");
assert.equal(scripts.at(-1), "app.js", "app.js آخر ما يُحمَّل");

// الحجم: لا ملف يتجاوز 700 سطر، وapp.js للربط فقط
const lines = (f) => read(f).split("\n").length;
files.forEach((f) => assert.ok(lines(f) <= 700, f + " كبير (" + lines(f) + " سطر): قسّمه"));
assert.ok(lines("app.js") <= 200, "app.js للربط فقط");
assert.ok(!/useState|reduce\(|createElement\("/.test(read("app.js")), "لا حالة ولا حساب ولا واجهة في app.js");

// تشغيل الربط كاملًا: كل اسم يطلبه ملف في سطره الأول يجب أن يكون متاحًا عند دوره
const store = new Map();
const el = () => ({ style: {}, setAttribute() {}, appendChild() {} });
const ctx = {
  console, setTimeout, clearTimeout, URL, Intl, navigator: {},
  localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
  document: { getElementById: el, querySelector: () => null, createElement: el, head: el(), body: el(), documentElement: el(), fonts: { load: async () => {} }, addEventListener() {} },
  addEventListener() {}, removeEventListener() {},
};
ctx.window = ctx.globalThis = ctx;
let rendered = 0;
ctx.React = { createElement: (type, props, ...children) => ({ type, props, children }), Fragment: "F", Component: class { constructor(props) { this.props = props; } setState() {} }, useState: (x) => [typeof x === "function" ? x() : x, () => {}], useEffect() {}, useMemo: (f) => f(), useRef: (x) => ({ current: x }) };
ctx.ReactDOM = { createRoot: () => ({ render: () => rendered++ }) };
vm.createContext(ctx);
scripts.filter((f) => !f.startsWith("vendor/") && f !== "app.js").forEach((f) => new vm.Script(read(f), { filename: f }).runInContext(ctx));

let checked = 0;
for (const group of ["FactoryParts", "FactoryPages", "FactoryApp"])
  for (const [key, make] of Object.entries(ctx[group]))
    ctx[group][key] = (app) => {
      const code = String(make), head = code.match(/^\(\{([^}]*)\}\) =>/);
      const names = (head ? [head[1]] : [...code.matchAll(/const \{([^}]*)\} = app;/g)].map((m) => m[1])).flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean);
      const missing = names.filter((n) => app[n] === undefined);
      assert.deepEqual(missing, [], group + "." + key + " يطلب ما لم يُجهَّز بعد");
      checked++;
      const out = make(app);
      Object.keys(out).forEach((n) => assert.ok(!(n in app), "اسمان متطابقان من ملفين: " + n));
      return out;
    };
new vm.Script(read("app.js"), { filename: "app.js" }).runInContext(ctx);
assert.equal(rendered, 1);
assert.equal(checked, ["FactoryParts", "FactoryPages", "FactoryApp"].reduce((s, g) => s + Object.keys(ctx[g]).length, 0), "كل ملف مستعمل في app.js");
console.log("modules tests: ok");
