/* يشغّل الموقع كاملًا في متصفح حقيقي وبسياسة CSP نفسها، على بيانات وهمية.
   كل اختبار يفحص ما يراه المستخدم وما حُفظ فعلًا، لا نص الكود؛ لذلك يبقى صالحًا مهما أُعيد ترتيب app.js.
   أول مرة: npm run setup   ثم: npm test   (من مجلد tests/browser) */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const { CLIENT, Cloud } = require("./fake-cloud.js");

const root = path.join(__dirname, "../..");
const csp = fs.readFileSync(path.join(root, "netlify.toml"), "utf8").match(/Content-Security-Policy = "(.*)"/)[1];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".jpeg": "image/jpeg" };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Security-Policy": csp });
  r.end(fs.readFileSync(f));
});

const seed = () => ({
  customers: [{ id: "c1", name: "أحمد السالم", phone: "0910000001", notes: "", transactions: [] }],
  suppliers: [{ id: "s1", name: "مؤسسة البناء", phone: "", notes: "", transactions: [] }],
  workers: [{ id: "w1", name: "حسن", phone: "", notes: "", transactions: [] }],
  inventory: [{ id: "n1", name: "اسمنت", quantity: 20, unit: "كيس", minThreshold: 5 }],
  projects: [{ id: "p1", customerId: "c1", customerName: "أحمد السالم", phone: "", location: "جنزور", productType: "تكس", status: "قيد التنفيذ", dateCreated: "2026-12-01", completedAt: null, notes: "", items: [], measurements: [], payments: [], invoiceSerial: 1 }],
  invoices: [], expenses: [], income: [], attendance: [], personalLog: [],
  meta: [{ id: "invoice-counter", lastSerial: 1 }],
});

let browser, base;
async function open(cloud, { user = "owner@test.ly", width = 1366, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true });
  await ctx.exposeBinding("__cloud", (_, m) => JSON.stringify(cloud.handle(JSON.parse(m))));
  await ctx.addInitScript((u) => { window.__user = u; window.print = () => {}; }, user);
  await ctx.route("**/vendor/supabase-*.js", (r) => r.fulfill({ contentType: "text/javascript", body: CLIENT }));
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push(String(e)));
  page.on("console", (m) => m.type() === "error" && page.problems.push(m.text()));
  await page.goto(base);
  await page.getByRole("heading", { name: "لوحة التحكم" }).waitFor();
  cloud.pages.push(page);
  return page;
}
const tab = (p, name) => p.locator("aside button", { hasText: name }).first().click();
const btn = (p, name) => p.getByRole("button", { name, exact: false });
const field = (p, name) => p.getByLabel(name, { exact: true }).last();
/** ينتظر حتى يتحقق شرط على ما حُفظ في السحابة. */
async function saved(get, msg) {
  for (let i = 0; i < 60; i++) { const v = get(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); }
  assert.fail("لم يُحفظ: " + msg);
}
const still = (p) => p.waitForTimeout(350);
async function openProject(p, place = "جنزور") { await tab(p, "المشاريع"); await p.locator("main button", { hasText: place }).first().click(); await p.getByRole("tab", { name: "المكاييل" }).waitFor(); }

const TESTS = {
  "كل الأقسام تفتح بلا أخطاء، على الحاسوب والهاتف": async () => {
    const names = ["المشاريع", "الفواتير", "المصاريف والواردات", "الحسابات والديون", "العمال", "المخزون", "التقارير الشهرية", "سجلي الشخصي", "سجل التغييرات", "لوحة التحكم"];
    const p = await open(new Cloud(seed()));
    for (const n of names) { await tab(p, n); await p.locator("main h1").first().waitFor(); }
    const m = await open(new Cloud(seed()), { width: 390, height: 844 });
    for (const n of names) {
      await m.locator(".mobile-bottom-nav button", { hasText: n }).click();
      await m.locator("main h1").first().waitFor();
      assert.ok((await m.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, n + " أعرض من شاشة الهاتف");
    }
    return [p, m];
  },
  "كيل: بند بلا اسم يوقف الحفظ ولا يُسقط، ثم يُحفظ كاملًا": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await openProject(p);
    await p.getByRole("tab", { name: "المكاييل" }).click();
    await p.getByPlaceholder("اسم العامل").fill("حسن");
    await field(p, "الكمية (م) 1").fill("10"); await field(p, "سعر الوحدة 1").fill("100");
    await btn(p, "إضافة بند").click();
    await field(p, "الكمية (م) 2").fill("5"); await field(p, "سعر الوحدة 2").fill("100");
    await btn(p, "حفظ الكيل").click();
    await p.getByRole("alert").filter({ hasText: "البند 2 بلا اسم" }).waitFor();
    assert.equal(await field(p, "البند 2").evaluate((e) => e === document.activeElement), true, "المؤشر على الحقل الناقص");
    await still(p);
    assert.equal(cloud.get("projects", "p1").measurements.length, 0, "لم يُحفظ شيء ناقص");
    await field(p, "البند 2").fill("مرمات");
    assert.equal(await p.getByRole("alert").filter({ hasText: "البند 2" }).count(), 0);
    await btn(p, "حفظ الكيل").click();
    const x = await saved(() => cloud.get("projects", "p1").measurements[0], "الكيل");
    assert.deepEqual([x.totalAmount, x.entries.length, cloud.get("projects", "p1").status], [1500, 2, "مكتمل"]);
    return [p];
  },
  "الفاصلة العشرية في الدفعة وحركة العامل والمخزون والتغاضي": async () => {
    const data = seed(); data.projects[0].status = "مكتمل"; data.projects[0].measurements = [{ id: "m", date: "2026-12-02", workerName: "حسن", entries: [{ label: "تكس", quantity: 1, unitPrice: 1000, total: 1000 }], totalAmount: 1000 }];
    const cloud = new Cloud(data), p = await open(cloud);
    await openProject(p);
    await btn(p, "تسجيل دفعة من الزبون").click();
    const pay = field(p, "المبلغ المستلم");
    await pay.pressSequentially("100,5");
    assert.equal(await pay.inputValue(), "100,5", "المكتوب لا يقفز أثناء الكتابة");
    await btn(p, "حفظ الدفعة").click();
    await saved(() => cloud.all("income")[0], "الدفعة");
    assert.equal(cloud.all("income")[0].amount, 100.5);
    assert.equal(cloud.get("projects", "p1").payments[0].amount, 100.5);
    const waive = field(p, "المبلغ المتغاضى عنه");
    await waive.pressSequentially("9,25"); await btn(p, "تغاضي عن المبلغ").click();
    await saved(() => cloud.get("projects", "p1").waivedAmount === 9.25, "التغاضي");
    await p.keyboard.press("Escape");
    await tab(p, "العمال"); await p.locator("main button", { hasText: "حسن" }).first().click();
    const w = field(p, "مبلغ الحركة");
    await w.pressSequentially("1,250"); await w.blur();
    assert.equal(await w.inputValue(), "1250", "بعد الخروج من الحقل تظهر القيمة الفعلية");
    await w.fill("75,5"); await w.press("Enter");
    await saved(() => (cloud.get("workers", "w1").transactions[0] || {}).amount === 75.5, "حركة العامل");
    await p.keyboard.press("Escape");
    await tab(p, "المخزون");
    const q = field(p, "كمية اسمنت");
    await q.fill(""); await q.pressSequentially("12,5"); await q.press("Enter");
    await saved(() => cloud.get("inventory", "n1").quantity === 12.5, "الكمية");
    return [p];
  },
  "سجل التغييرات: تصفية حسب المستخدم": async () => {
    const cloud = new Cloud(seed());
    const write = (user, id) => cloud.write({ user, a: { p_upserts: [{ collection: "customers", id, payload: { id, name: "عميل " + id, transactions: [] } }], p_deletes: [] } });
    for (let i = 0; i < 25; i++) write("owner@test.ly", "a" + i);
    write("manager@test.ly", "m1"); write("manager@test.ly", "m2");
    const p = await open(cloud); await tab(p, "سجل التغييرات");
    const sel = p.getByLabel("المستخدم", { exact: true });
    await sel.locator("option").nth(2).waitFor({ state: "attached" });
    assert.deepEqual(await sel.locator("option").allInnerTexts(), ["كل المستخدمين", "manager@test.ly", "owner@test.ly"]);
    const cards = p.locator(".ch-card");
    await sel.selectOption("manager@test.ly"); await still(p); await still(p);
    assert.equal(await cards.count(), 2);
    assert.ok((await p.locator(".ch-user").allInnerTexts()).every((t) => t.includes("manager@test.ly")));
    await sel.selectOption("owner@test.ly"); await still(p); await still(p);
    assert.equal(await cards.count(), 20);
    await p.getByRole("button", { name: "التالي" }).click(); await still(p);
    assert.equal(await cards.count(), 5, "الصفحات تحترم التصفية");
    await btn(p, "مسح التصفية").click(); await still(p);
    assert.equal(await sel.inputValue(), "");
    return [p];
  },
  "بيانات الشركة: العنوان والهواتف تتغير وتُطبع": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    const invoice = async () => {
      await openProject(p);
      const [w] = await Promise.all([p.context().waitForEvent("page"), btn(p, "طباعة فاتورة القياس").click()]);
      await w.locator(".company-sub").waitFor();
      const t = await w.locator(".company-sub").innerText(); await w.close(); await p.keyboard.press("Escape"); return t;
    };
    const old = await invoice();
    assert.ok(old.includes("عين زارة") && old.includes("0913551514"), "الأصلي حتى يُغيَّر");
    await btn(p, "بيانات الشركة").first().click();
    await field(p, "عنوان الشركة").fill("طرابلس - تاجوراء");
    await field(p, "اسم صاحب الهاتف 1").fill("سعد"); await field(p, "رقم الهاتف 1").fill("0920000000");
    await btn(p, "حذف الهاتف 3").click(); await btn(p, "حذف الهاتف 2").click();
    await btn(p, "إضافة هاتف").click(); await field(p, "اسم صاحب الهاتف 2").fill("المدير");
    await btn(p, "حفظ بيانات الشركة").click();
    await p.locator(".toast", { hasText: "اكتب رقم هاتف «المدير»" }).waitFor();
    await field(p, "رقم الهاتف 2").fill("0940000000");
    await btn(p, "حفظ بيانات الشركة").click();
    const r = await saved(() => cloud.get("meta", "company-profile"), "بيانات الشركة");
    assert.deepEqual([r.address, r.contacts], ["طرابلس - تاجوراء", [{ name: "سعد", phone: "0920000000" }, { name: "المدير", phone: "0940000000" }]]);
    const now = await invoice();
    assert.ok(now.includes("تاجوراء") && now.includes("سعد 0920000000") && now.includes("المدير") && !now.includes("0913551514"), now);
    return [p];
  },
  "مشروع جديد مع دفعة أولى، ثم حذف الدفعة والتراجع": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "المشاريع"); await btn(p, "مشروع جديد").first().click();
    await field(p, "العميل").fill("أحمد"); await p.locator(".fk-row").first().click();
    await field(p, "موقع المشروع").fill("السراج");
    await p.getByRole("switch", { name: "استلمت دفعة من الزبون" }).click();
    await field(p, "مبلغ الدفعة الأولى").fill("300");
    await btn(p, "إنشاء المشروع").click();
    const x = await saved(() => cloud.all("projects").find((z) => z.location === "السراج"), "المشروع");
    assert.deepEqual([x.invoiceSerial, x.customerId, x.payments[0].amount, cloud.all("income")[0].amount, cloud.get("meta", "invoice-counter").lastSerial], [2, "c1", 300, 300, 2]);
    await p.locator(".modal-panel, [role=dialog]").last().getByRole("button", { name: "حذف", exact: true }).first().click();
    await btn(p, "تأكيد").first().click();
    await saved(() => cloud.all("income").length === 0 && cloud.get("projects", x.id).payments.length === 0, "حذف الدفعة من المكانين");
    await btn(p, "تراجع").last().click();
    await saved(() => cloud.all("income").length === 1 && cloud.get("projects", x.id).payments.length === 1, "التراجع");
    return [p];
  },
  "فاتورة آجلة ببنود ثم سداد المورد": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "الفواتير"); await btn(p, "فاتورة جديدة").first().click();
    await field(p, "المورّد").fill("مؤسسة"); await p.locator(".fk-row").first().click();
    await p.getByRole("radio", { name: "آجلة، دين علينا" }).click();
    await field(p, "إجمالي الفاتورة قبل الخصم").fill("1000"); await field(p, "الخصم").fill("50,5");
    await btn(p, "حفظ الفاتورة").click();
    const v = await saved(() => cloud.all("invoices")[0], "الفاتورة");
    assert.deepEqual([v.amount, cloud.get("suppliers", "s1").transactions[0].amount], [949.5, 949.5]);
    await tab(p, "الحسابات والديون"); await p.locator(".seg-btn", { hasText: "موردون" }).click();
    await p.locator("main button", { hasText: "مؤسسة البناء" }).last().click();
    await btn(p, "سداد").first().click(); await field(p, "مبلغ السداد").fill("949.5"); await btn(p, "حفظ السداد").click();
    const t = await saved(() => cloud.get("suppliers", "s1").transactions.find((z) => z.supplierPayment), "السداد");
    assert.deepEqual(t.allocations, [{ invoiceId: v.id, amount: 949.5 }]);
    return [p];
  },
  "مصروف ووارد، وصافي لوحة التحكم": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "المصاريف والواردات"); await btn(p, "مصروف جديد").first().click();
    await field(p, "مبلغ المصروف").fill("120"); await btn(p, "حفظ المصروف").click();
    await saved(() => cloud.all("expenses")[0], "المصروف");
    await p.locator(".seg-btn", { hasText: "واردات" }).first().click(); await btn(p, "وارد جديد").first().click();
    await p.getByRole("radio", { name: "بلا حساب" }).click(); await field(p, "المبلغ المستلم").fill("500"); await btn(p, "حفظ الوارد").click();
    await saved(() => cloud.all("income")[0], "الوارد");
    await tab(p, "لوحة التحكم");
    await p.locator("main button, main div").filter({ hasText: "صافي الحركة النقدية" }).filter({ hasText: "380" }).last().waitFor();
    return [p];
  },
  "انقطاع الاتصال: إعادة المحاولة تحفظ مرة واحدة": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await openProject(p); cloud.offline = true;
    await btn(p, "تسجيل دفعة من الزبون").click(); await field(p, "المبلغ المستلم").fill("250"); await btn(p, "حفظ الدفعة").click();
    await p.locator(".save-bar").waitFor(); assert.equal(cloud.all("income").length, 0);
    cloud.offline = false; await p.locator(".save-bar-retry").click();
    await saved(() => cloud.all("income").length === 1, "بعد عودة الاتصال"); await still(p);
    assert.deepEqual([cloud.all("income").length, cloud.get("projects", "p1").payments.length], [1, 1]);
    return [p];
  },
  "جهازان: تعديل أحدهما يصل للآخر ولا يمسح عمله": async () => {
    const cloud = new Cloud(seed()), a = await open(cloud), b = await open(cloud, { user: "manager@test.ly" });
    for (const [p, v] of [[a, "10"], [b, "20"]]) { await openProject(p); await btn(p, "تسجيل دفعة من الزبون").click(); await field(p, "المبلغ المستلم").fill(v); }
    await btn(a, "حفظ الدفعة").click(); await saved(() => cloud.all("income").length === 1, "الأولى");
    await btn(b, "حفظ الدفعة").click(); await saved(() => cloud.all("income").length === 2, "الثانية");
    assert.deepEqual(cloud.get("projects", "p1").payments.map((x) => x.amount).sort(), [10, 20]);
    return [a, b];
  },
  "حركة العامل: المؤشر يعود لحقل المبلغ، والمكتوب يعود إن فشل الحفظ": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "العمال"); await p.locator("main button", { hasText: "حسن" }).first().click();
    const w = field(p, "مبلغ الحركة");
    await w.fill("40");
    const note = p.getByPlaceholder("مثال: أجرة الأسبوع"); await note.fill("أجرة"); await note.press("Enter");
    await saved(() => cloud.get("workers", "w1").transactions.length === 1, "الحركة"); await still(p);
    assert.equal(await w.evaluate((e) => e === document.activeElement), true, "جاهز للحركة التالية");
    cloud.offline = true; await w.fill("55"); await w.press("Enter"); await still(p); await still(p);
    assert.equal(await w.inputValue(), "55", "لا يضيع المبلغ عند انقطاع الاتصال");
    return [p];
  },
  "التقارير: مسح الشهر لا يعطّل التصدير، وملف Excel يُنزَّل": async () => {
    const p = await open(new Cloud(seed())); await tab(p, "التقارير الشهرية");
    const m = p.locator('main input[type="month"]'), before = await m.inputValue();
    await m.fill("");
    assert.equal(await m.inputValue(), before, "يبقى آخر شهر صحيح");
    await m.fill("2026-12");
    const [d] = await Promise.all([p.waitForEvent("download"), btn(p, "تصدير التقرير").click()]);
    assert.equal(fs.readFileSync(await d.path()).subarray(0, 2).toString(), "PK", "ملف xlsx صالح");
    return [p];
  },
  "لوحة التحكم تفتح الفلتر المطابق، وأدوات الشريط والهاتف تعمل": async () => {
    const data = seed(); data.projects[0].status = "مكتمل"; data.projects[0].measurements = [{ id: "m", date: "2026-12-02", workerName: "حسن", entries: [], totalAmount: 100 }];
    data.projects.push({ ...data.projects[0], id: "p2", location: "تاجوراء", status: "جديد", measurements: [], invoiceSerial: 2 });
    const p = await open(new Cloud(data));
    await p.locator("main button", { hasText: "مكتملة غير خالصة" }).click(); await btn(p, "عرض الكل").click();
    await p.getByRole("heading", { name: "المشاريع" }).waitFor();
    assert.deepEqual([await p.locator("main button", { hasText: "جنزور" }).count(), await p.locator("main button", { hasText: "تاجوراء" }).count()], [1, 0]);
    const dark = () => p.evaluate(() => document.documentElement.dataset.theme);
    const first = await dark(); await btn(p, "الوضع").first().click(); assert.notEqual(await dark(), first);
    const m = await open(new Cloud(seed()), { width: 390, height: 844 });
    await m.locator(".mobile-bottom-nav button", { hasText: "المزيد" }).click();
    assert.equal(await m.locator(".mobile-more-menu button").count(), 5);
    const [d] = await Promise.all([m.waitForEvent("download"), m.locator(".mobile-more-menu button", { hasText: "نسخة احتياطية" }).click()]);
    assert.equal(JSON.parse(fs.readFileSync(await d.path(), "utf8")).collections.projects.length, 1);
    assert.equal(await m.locator(".mobile-more-menu").count(), 0, "تُغلق بعد الاختيار");
    return [p, m];
  },
  "نسخة احتياطية ثم استعادتها في موقع فارغ": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    const [d] = await Promise.all([p.waitForEvent("download"), btn(p, "نسخة احتياطية كاملة").first().click()]);
    const file = await d.path(), other = new Cloud({}), q = await open(other);
    q.on("dialog", (x) => x.accept());
    await q.locator('input[type=file][accept*="json"]').first().setInputFiles({ name: "b.json", mimeType: "application/json", buffer: fs.readFileSync(file) });
    await q.locator(".toast", { hasText: "تم استيراد النسخة بنجاح" }).waitFor();
    for (const c of ["customers", "suppliers", "workers", "inventory", "projects"]) assert.deepEqual(other.all(c), cloud.all(c), c);
    return [p, q];
  },
};

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = "http://127.0.0.1:" + server.address().port + "/";
  browser = await chromium.launch();
  let failed = 0;
  const only = process.argv[2];
  for (const [name, run] of Object.entries(TESTS)) {
    if (only && !name.includes(only)) continue;
    try {
      const pages = await run();
      pages.forEach((p) => assert.deepEqual(p.problems.filter((x) => !(name.startsWith("انقطاع") && /fetch/.test(x))), [], "أخطاء في المتصفح"));
      console.log("✓ " + name);
    } catch (e) { failed++; console.error("✗ " + name + "\n  " + String(e.message || e).split("\n").slice(0, 14).join("\n  ")); }
    for (const c of browser.contexts()) await c.close();
  }
  await browser.close(); server.close();
  console.log(failed ? failed + " فشل" : "كل اختبارات المتصفح ناجحة"); process.exit(failed ? 1 : 0);
})();
