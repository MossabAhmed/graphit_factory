/* أدوات للاختبارات: تشغيل ملف واجهة وحده بلا متصفح، وقراءة كود الموقع. ليس اختبارًا بنفسه. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const list = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".js")).map((f) => dir + "/" + f);

const DOMAIN = { money: "money", projects: "projects", suppliers: "suppliers", invoiceNumber: "invoice-number", backup: "backup", workers: "workers", company: "company", links: "links", merge: "merge", period: "period", attention: "attention", search: "search", types: "types", importer: "importer", changes: "changes", dates: "dates", text: "text", lists: "lists", records: "records" };
const FD = Object.fromEntries(Object.entries(DOMAIN).map(([k, f]) => [k, require("../src/domain/" + f + ".js")]));

/** يشغّل ملفًا من src ويرجع ما يقدّمه. group: FactoryParts أو FactoryPages أو FactoryApp. env: متغيرات المتصفح المطلوبة. */
function load(file, group, key, deps = {}, env = {}) {
  const window = { ...env };
  new Function("window", ...Object.keys(env), read(file))(window, ...Object.values(env));
  const React = { createElement: (type, props, ...children) => ({ type, props, children }), useState: () => [], useEffect() {}, useRef: () => ({}), useMemo: (f) => f() };
  return window[group][key]({ React, FD, ...deps });
}

module.exports = { root, read, list, load, FD, DOMAIN };
