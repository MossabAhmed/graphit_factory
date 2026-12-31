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
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".jpeg": "image/jpeg", ".png": "image/png", ".webmanifest": "application/manifest+json" };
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
/** قسم على الهاتف: من الشريط السفلي، أو من «المزيد» لبقية الأقسام. */
async function mnav(p, name) {
  const short = { "لوحة التحكم": "الرئيسية", "المصاريف والواردات": "المالية" }[name] || name;
  const direct = p.locator(".mobile-bottom-nav button", { hasText: short });
  if (await direct.count()) return direct.first().click();
  await p.locator(".mobile-bottom-nav button", { hasText: "المزيد" }).click();
  await p.locator(".mobile-more-menu .mm-section", { hasText: name }).click();
}
async function openProject(p, place = "جنزور") { await tab(p, "المشاريع"); await p.locator("main button", { hasText: place }).first().click(); await p.getByRole("tab", { name: "المكاييل" }).waitFor(); }

const TESTS = {
  "تقرير المدير: شهر وسنة وفترة، ونافذته لا يتغير حجمها": async () => {
    const pages = [];
    for (const size of [{ width: 1366, height: 800 }, { width: 390, height: 844 }]) {
      const p = await open(new Cloud(seed()), size); pages.push(p);
      await (size.width < 480 ? mnav(p, "التقارير الشهرية") : tab(p, "التقارير الشهرية"));
      await p.evaluate(() => { window.__printed = []; window.addEventListener("factory:print-preview", (e) => window.__printed.push(e.detail.html)); });
      for (const kind of ["شهر", "سنة", "فترة"]) {
        await btn(p, "تقرير المدير").first().click(); await still(p);
        const card = p.locator(".modal-card").first(), box = JSON.stringify(await card.boundingBox());
        for (const k of ["سنة", "فترة", "شهر", kind]) { await card.getByRole("button", { name: k, exact: true }).click(); await p.waitForTimeout(80); assert.equal(JSON.stringify(await card.boundingBox()), box, "النافذة تغيّرت عند " + k); }
        await btn(p, "عرض التقرير").click(); await still(p); await p.keyboard.press("Escape"); await still(p);
      }
      const html = await p.evaluate(() => window.__printed);
      assert.ok(html.length === 3 && html.every((h) => h.includes("تقرير المدير")) && html[1].includes("سنة "));
    }
    return pages;
  },
  "إغلاق النافذة لا يترك فراغًا أسفل الصفحة، ولا ينتقل فراغ إلى قسم آخر": async () => {
    const data = seed(); for (let i = 0; i < 30; i++) data.expenses.push({ id: "e" + i, date: "2026-12-10", type: "نفط", amount: 5 });
    const pages = [];
    for (const size of [{ width: 1366, height: 700 }, { width: 390, height: 844 }]) {
      const p = await open(new Cloud(data), size), go = (n) => (size.width < 480 ? mnav(p, n) : tab(p, n));
      const gap = () => p.evaluate(() => [document.querySelector("main.app-main").style.marginBottom, Math.round(scrollY)].join("|"));
      for (const [section, opener] of [["المشاريع", "main .project-card"], ["العمال", "main button:has-text('حسن')"], ["الحسابات والديون", "main button:has-text('أحمد')"]]) {
        await go(section); await still(p);
        await p.locator(opener).first().click(); await still(p);
        await p.locator(".modal-close").last().click(); await p.locator(".modal-card").waitFor({ state: "detached" }); await still(p);
        assert.equal(await gap(), "|0", section + " على عرض " + size.width);
      }
      pages.push(p);
    }
    return pages;
  },
  "كشف فترة محددة يُطبع مفصلًا أو ملخصًا": async () => {
    const data = seed(); data.expenses.push({ id: "e", date: new Date().toISOString().slice(0, 10), type: "نفط", amount: 5, description: "بيان-للفحص" });
    Object.assign(data.projects[0], { status: "مكتمل", completedAt: new Date().toISOString().slice(0, 10), measurements: [{ id: "m", totalAmount: 1000, entries: [] }], payments: [{ id: "y", date: "2026-01-01", amount: 400 }] });
    const p = await open(new Cloud(data));
    await tab(p, "التقارير الشهرية"); await p.getByRole("tab", { name: "فترة محددة" }).click();
    await p.evaluate(() => { window.__printed = []; window.addEventListener("factory:print-preview", (e) => window.__printed.push(e.detail.html)); });
    await btn(p, "طباعة كشف الفترة").click(); await still(p); await p.keyboard.press("Escape"); await still(p);
    await btn(p, "الملخص فقط").click(); await still(p);
    const [full, brief] = await p.evaluate(() => window.__printed);
    assert.ok([full, brief].every((h) => h.includes("ديون المشاريع المكتملة") && h.includes("العمال في الفترة") && h.includes("<b>600</b>")), "الدين والعمال في الورقتين");
    await p.getByRole("heading", { name: "ديون المشاريع المكتملة في الفترة: 600" }).waitFor();
    assert.ok(full.includes("كشف فترة محددة") && full.includes("بيان-للفحص") && !brief.includes("بيان-للفحص"));
    return [p];
  },
  "كل الأقسام تفتح بلا أخطاء، على الحاسوب والهاتف": async () => {
    const names = ["المشاريع", "الفواتير", "المصاريف والواردات", "الحسابات والديون", "العمال", "المخزون", "التقارير الشهرية", "سجلي الشخصي", "سجل التغييرات", "لوحة التحكم"];
    const p = await open(new Cloud(seed()));
    for (const n of names) { await tab(p, n); await p.locator("main h1").first().waitFor(); }
    const m = await open(new Cloud(seed()), { width: 390, height: 844 });
    for (const n of names) {
      await mnav(m, n);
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
    await btn(p, "التغاضي عن جزء من الباقي").click();
    const waive = field(p, "المبلغ المتغاضى عنه");
    await waive.pressSequentially("9,25"); await btn(p, "تغاضي عن المبلغ").click();
    await saved(() => cloud.get("projects", "p1").waivedAmount === 9.25, "التغاضي");
    await p.keyboard.press("Escape");
    await tab(p, "العمال"); await p.locator("main button", { hasText: "حسن" }).first().click();
    const w = field(p, "مبلغ الحركة");
    await w.pressSequentially("1,250"); await w.blur();
    assert.equal(await w.inputValue(), "1\u202f250", "بعد الخروج من الحقل تظهر القيمة الفعلية مجمّعة بمسافة رفيعة لا بفاصلة");
    await w.focus(); assert.equal(await w.inputValue(), "1250", "عند العودة للحقل يرجع الرقم بلا فواصل");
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
    await btn(p, "بحث وتصفية").click();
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
      /* المعاينة أولًا داخل الموقع، ثم نافذة الطباعة */
      await btn(p, "طباعة فاتورة القياس").click();
      const frame = p.frameLocator(".print-frame iframe");
      await frame.locator(".company-sub").waitFor();
      const shown = await frame.locator(".company-sub").innerText();
      const [w] = await Promise.all([p.context().waitForEvent("page"), btn(p, "طباعة / حفظ PDF").click()]);
      await w.locator(".company-sub").waitFor();
      const t = await w.locator(".company-sub").innerText(); await w.close();
      assert.equal(shown, t, "المعاينة هي المطبوع نفسه");
      await p.waitForTimeout(250); await p.keyboard.press("Escape"); return t;
    };
    const old = await invoice();
    assert.ok(old.includes("عين زارة") && old.includes("0913551514"), "الأصلي حتى يُغيَّر");
    await btn(p, "بيانات الشركة").first().click();
    await p.getByRole("tab", { name: "العنوان والهواتف" }).click();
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
    await btn(p, "التالي: المشروع").click();
    await field(p, "موقع المشروع").fill("السراج");
    await btn(p, "التالي: الدفعة الأولى").click();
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
    await btn(p, "حفظ الفاتورة").click(); /* المبلغ ناقص: يفتح تبويبه ويضع المؤشر فيه */
    assert.equal(await field(p, "إجمالي الفاتورة قبل الخصم").evaluate((e) => e === document.activeElement), true, "الحقل الناقص في تبويب آخر");
    await field(p, "إجمالي الفاتورة قبل الخصم").fill("1000"); await field(p, "الخصم").fill("50,5");
    await btn(p, "حفظ الفاتورة").click();
    const v = await saved(() => cloud.all("invoices")[0], "الفاتورة");
    assert.deepEqual([v.amount, cloud.get("suppliers", "s1").transactions[0].amount], [949.5, 949.5]);
    await tab(p, "الحسابات والديون"); await p.getByRole("tab", { name: "موردون" }).click();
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
    await p.getByRole("tab", { name: "الواردات" }).click(); await btn(p, "وارد جديد").first().click();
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
    const [d] = await Promise.all([p.waitForEvent("download"), btn(p, "Excel").last().click()]);
    assert.equal(fs.readFileSync(await d.path()).subarray(0, 2).toString(), "PK", "ملف xlsx صالح");
    return [p];
  },
  "الملخص: بلا زر إضافة في المصاريف والواردات، ويفتح القسم المطابق": async () => {
    const data = seed(); data.expenses = [{ id: "e1", type: "نفط", amount: 300, date: "2026-12-05", description: "" }]; data.income = [{ id: "i1", customerName: "أحمد السالم", amount: 1000, date: "2026-12-06", includeInIncome: true }];
    const p = await open(new Cloud(data)); await tab(p, "المصاريف والواردات");
    await p.locator("main .fab-action, main button", { hasText: "مصروف جديد" }).first().waitFor();
    await p.getByRole("tab", { name: "الملخص" }).click(); await p.locator(".mr-hero").waitFor();
    assert.equal(await p.locator("main button", { hasText: /مصروف جديد|وارد جديد/ }).count(), 0);
    await p.locator("button.mr-figure", { hasText: "الواردات" }).click();
    await p.locator("main button", { hasText: "وارد جديد" }).first().waitFor();
    await tab(p, "الفواتير"); await p.getByRole("tab", { name: "الملخص" }).click(); await p.locator(".mr-debt.is-clear").waitFor();
    return [p];
  },
  "لوحة التحكم تفتح الفلتر المطابق، وأدوات الشريط والهاتف تعمل": async () => {
    const data = seed(); data.projects[0].status = "مكتمل"; data.projects[0].measurements = [{ id: "m", date: "2026-12-02", workerName: "حسن", entries: [], totalAmount: 100 }];
    data.projects.push({ ...data.projects[0], id: "p2", location: "تاجوراء", status: "جديد", measurements: [], invoiceSerial: 2 });
    const p = await open(new Cloud(data));
    await p.locator("main").getByRole("tab", { name: "المشاريع" }).click();
    await p.locator("main button", { hasText: "مكتملة غير خالصة" }).click(); await btn(p, "عرض الكل").click();
    await p.getByRole("heading", { name: "المشاريع" }).waitFor();
    assert.deepEqual([await p.locator("main button", { hasText: "جنزور" }).count(), await p.locator("main button", { hasText: "تاجوراء" }).count()], [1, 0]);
    const dark = () => p.evaluate(() => document.documentElement.dataset.theme);
    const first = await dark(); await btn(p, "الوضع").first().click(); assert.notEqual(await dark(), first);
    const m = await open(new Cloud(seed()), { width: 390, height: 844 });
    await m.locator(".mobile-bottom-nav button", { hasText: "المزيد" }).click();
    assert.equal(await m.locator(".mobile-more-menu .mm-tool").count(), 6);
    const [d] = await Promise.all([m.waitForEvent("download"), m.locator(".mobile-more-menu button", { hasText: "نسخة احتياطية" }).click()]);
    assert.equal(JSON.parse(fs.readFileSync(await d.path(), "utf8")).collections.projects.length, 1);
    assert.equal(await m.locator(".mobile-more-menu").count(), 0, "تُغلق بعد الاختيار");
    return [p, m];
  },
  "العودة إلى الصفحة والإنترنت مقطوع لا تمسح النموذج": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "المصاريف والواردات"); await btn(p, "مصروف جديد").first().click();
    await field(p, "مبلغ المصروف").fill("750");
    cloud.offline = true;
    await p.evaluate(() => window.__auth()); await still(p);
    assert.equal(await field(p, "مبلغ المصروف").inputValue(), "750");
    cloud.offline = false; await btn(p, "حفظ المصروف").click();
    await saved(() => cloud.all("expenses")[0], "المصروف بعد عودة الاتصال");
    /* فتح الموقع بلا اتصال: رسالة وزر، ثم يعمل وحده عند عودة الإنترنت */
    const q = await open(cloud); cloud.offline = true; await q.reload();
    await q.getByText("تعذر فتح بيانات الشركة").waitFor();
    cloud.offline = false; await q.evaluate(() => window.dispatchEvent(new Event("online")));
    await q.locator("main h1").first().waitFor();
    return [p, q];
  },
  "لا يضيع مبلغ العامل ولا كمية المخزون بلا سؤال": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "العمال"); await p.locator("main button", { hasText: "حسن" }).first().click();
    await field(p, "مبلغ الحركة").fill("300"); await p.keyboard.press("Escape");
    await p.getByText("كتبت بيانات ولم تحفظها").waitFor(); await btn(p, "متابعة الكتابة").click();
    assert.equal(await field(p, "مبلغ الحركة").inputValue(), "300");
    await p.keyboard.press("Escape"); await btn(p, "إغلاق بلا حفظ").click();
    await tab(p, "المخزون"); await field(p, "كمية اسمنت").fill("99");
    let asked = 0; p.on("dialog", (d) => { asked++; return asked === 1 ? d.dismiss() : d.accept(); });
    await tab(p, "العمال"); await still(p);
    assert.deepEqual([asked, await field(p, "كمية اسمنت").inputValue()], [1, "99"], "الرفض يبقي المكتوب");
    await tab(p, "العمال"); await p.getByRole("heading", { name: "العمال" }).waitFor();
    assert.equal(cloud.get("inventory", "n1").quantity, 20);
    return [p];
  },
  "البحث يتجاهل الهمزة ويقبل الهاتف، والاسم المكرر يُكتشف": async () => {
    const p = await open(new Cloud(seed())); await tab(p, "الحسابات والديون");
    const q = p.getByPlaceholder(/بحث بالاسم/), cards = p.locator("main .item-card");
    for (const text of ["احمد", "٠٩١٠٠٠٠٠٠١"]) { await q.fill(text); await still(p); assert.equal(await cards.count(), 1, text); }
    await btn(p, "إضافة عميل").first().click(); await field(p, "الاسم").fill("احمد السالم");
    await p.getByText("هذا الاسم مسجّل مسبقًا").waitFor();
    return [p];
  },
  "نوع مصروف جديد يُحفظ ويبقى ويظهر في التقارير": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "المصاريف والواردات"); await btn(p, "مصروف جديد").first().click();
    await field(p, "مبلغ المصروف").fill("80");
    await p.getByRole("radio", { name: "نوع جديد" }).click();
    await field(p, "اسم النوع الجديد").fill("صيانة"); await field(p, "اسم النوع الجديد").press("Enter");
    await p.getByRole("radio", { name: "صيانة", checked: true }).waitFor();
    assert.deepEqual(cloud.get("meta", "custom-types").expenseTypes, ["صيانة"]);
    await btn(p, "حفظ المصروف").click();
    assert.equal((await saved(() => cloud.all("expenses")[0], "المصروف")).type, "صيانة");
    await btn(p, "مصروف جديد").first().click(); await p.getByRole("radio", { name: "صيانة" }).waitFor();
    await p.keyboard.press("Escape");
    await tab(p, "التقارير الشهرية"); await p.getByRole("tab", { name: "المصاريف والفواتير" }).click();
    await p.locator("main .mr-t-name", { hasText: "صيانة" }).waitFor();
    return [p];
  },
  "بضاعة المشروع: التاريخ محفوظ، والعدّاد يجمع المرسل ويخصم المرتجع": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud); await openProject(p); await p.getByRole("tab", { name: "البضاعة" }).click();
    const add = async (way, qty, day) => {
      await p.getByRole("radio", { name: way }).click(); await field(p, "اسم المادة").fill("اسمنت"); await field(p, "الكمية").fill(qty);
      if (day) await p.locator(".goods-now").locator("xpath=preceding-sibling::*[1]").getByRole("button", { name: day }).click();
      await btn(p, "تسجيل الحركة").click(); await btn(p, "سُجّلت الحركة").waitFor(); await btn(p, "تسجيل الحركة").waitFor();
    };
    await add("إرسال", "10", "أمس"); await add("إضافة", "5", "اليوم"); await add("مرتجع", "3");
    const items = await saved(() => { const x = cloud.get("projects", "p1").items; return x.length === 3 && x; }, "ثلاث حركات منفصلة");
    assert.ok(items[2].date < items[1].date, "حركة أمس بتاريخ أمس");
    assert.match(await p.locator(".goods-card").innerText(), /12\s+كيس/); assert.equal(await p.locator(".goods-card").count(), 1);
    assert.equal(cloud.get("inventory", "n1").quantity, 20, "المخزون لا يتأثر"); assert.equal(cloud.get("projects", "p1").status, "قيد التنفيذ");
    await field(p, "اسم المادة").fill("اسمنت"); await field(p, "الكمية").fill("20"); await p.getByRole("radio", { name: "مرتجع" }).click();
    await p.getByText("المرتجع أكثر من المرسل").waitFor();
    return [p];
  },
  "أيقونة نوع المصروف: تُرفع وتُصغَّر وتظهر في النموذج، وتتغير من بيانات الشركة": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud), file = path.join(root, "icons/icon-512.png");
    await tab(p, "المصاريف والواردات"); await btn(p, "مصروف جديد").first().click(); await still(p);
    const save = btn(p, "حفظ المصروف"), at = (await save.boundingBox()).y;
    await p.getByRole("radio", { name: "نوع جديد" }).click(); await field(p, "اسم النوع الجديد").fill("صيانة");
    assert.equal((await save.boundingBox()).y, at, "لوحة النوع الجديد لا تدفع النموذج");
    await p.locator(".type-pop input[type=file]").setInputFiles(file); await p.locator(".type-pop img").waitFor();
    await btn(p, "إضافة النوع").click(); await p.getByRole("radio", { name: "صيانة", checked: true }).locator("img").waitFor();
    const first = cloud.get("meta", "custom-types").expenseIcons["صيانة"];
    assert.ok(first.startsWith("data:image/") && first.length < 30000);
    await p.keyboard.press("Escape"); await still(p);
    const more = p.locator("aside .side-more"); if (await more.isVisible()) await more.click();
    await p.locator("button:visible", { hasText: "بيانات الشركة" }).first().click(); await p.getByRole("tab", { name: "الأنواع" }).click();
    await p.locator(".type-row input[type=file]").first().setInputFiles(path.join(root, "Earthlog.jpeg"));
    await saved(() => cloud.get("meta", "custom-types").expenseIcons["صيانة"] !== first, "الأيقونة الجديدة");
    return [p];
  },
  "ثبات الواجهة: الترقيم والتبويبات والتصفية لا تحرّك ما ضُغط عليه": async () => {
    const data = seed(); data.expenses = Array.from({ length: 95 }, (_, i) => ({ id: "e" + i, type: "نفط", amount: 5, date: new Date().toISOString().slice(0, 8) + "01T09:00", description: "" }));
    data.projects = Array.from({ length: 40 }, (_, i) => ({ ...data.projects[0], id: "p" + i, location: "موقع " + i, status: i ? "قيد التنفيذ" : "جديد", invoiceSerial: i + 1 }));
    const pages = [];
    for (const [width, height] of [[1366, 768], [390, 844]]) {
      const p = await open(new Cloud(data), { width, height }), go = width > 479 ? tab : mnav, y = async (l) => Math.round((await l.boundingBox()).y); pages.push(p);
      await go(p, "المصاريف والواردات");
      for (const start of [0, 500, 99999]) {
        await p.evaluate((t) => scrollTo(0, t), start); await still(p);
        const next = btn(p, "الصفحة التالية"), before = await y(next);
        while (await next.isEnabled()) { await next.click(); await p.waitForTimeout(80); assert.ok(Math.abs((await y(next)) - before) <= 1, "زر التالي تحرك عند عرض " + width); }
        assert.ok((await p.locator("main .dash-list-row").first().boundingBox()).y < height, "أول سجل ظاهر");
        await btn(p, "الصفحة السابقة").click(); await p.getByRole("tab", { name: "الواردات" }).click(); await p.getByRole("tab", { name: "المصاريف" }).click();
      }
      await go(p, "المشاريع"); await p.evaluate(() => scrollTo(0, 260)); await still(p);
      const chip = p.locator("main .chip", { hasText: "جديد" }).first(), was = await y(chip); await chip.click(); await still(p);
      assert.ok(Math.abs((await y(chip)) - was) <= 1, "التصفية تحركت عند عرض " + width);
      await p.locator("main .project-card").first().click(); const card = p.locator(".modal-card"); await p.getByRole("tab", { name: "المكاييل" }).waitFor(); await still(p);
      const box = JSON.stringify(await card.boundingBox());
      for (const n of ["المكاييل", "البضاعة", "البيانات", "السجل", "الدفعات"]) { await p.getByRole("tab", { name: n }).click(); await p.waitForTimeout(60); assert.equal(JSON.stringify(await card.boundingBox()), box, "النافذة تغيّر حجمها في " + n); }
    }
    return pages;
  },
  "مسح سجل التغييرات بتأكيد، ورسالة إن لم تُفعَّل الدالة": async () => {
    const cloud = new Cloud(seed());
    cloud.write({ user: "owner@test.ly", a: { p_upserts: [{ collection: "customers", id: "x", payload: { id: "x", name: "عميل", transactions: [] } }], p_deletes: [] } });
    cloud.changes.push({ ...cloud.changes[0], id: 99, tx: 99, changed_at: "2025-01-01T10:00:00Z" });
    const p = await open(cloud); await tab(p, "سجل التغييرات");
    cloud.noClear = true; await btn(p, "مسح السجل").click(); await btn(p, "مسح أقدم من 3 أشهر").click(); await btn(p, "نعم، امسح نهائيًا").click();
    await p.getByText("الزر يحتاج تفعيلًا لمرة واحدة").waitFor(); assert.equal(cloud.changes.length, 2);
    cloud.noClear = false; await p.keyboard.press("Escape");
    await btn(p, "مسح السجل").click(); await btn(p, "مسح أقدم من 3 أشهر").click(); await btn(p, "نعم، امسح نهائيًا").click();
    await p.locator(".toast", { hasText: "مُسحت 1 حركة" }).waitFor(); assert.equal(cloud.changes.length, 1, "الجديد باقٍ");
    return [p];
  },
  "كل حقل تاريخ له اليوم وأمس، والصيغة واحدة، والسالب قبل الرقم": async () => {
    const data = seed(); data.expenses = [{ id: "e", type: "نفط", amount: 1500, date: "2026-12-03T14:05", description: "" }];
    const p = await open(new Cloud(data));
    const bare = () => p.evaluate(() => [...document.querySelectorAll('input[type="date"], input[type="datetime-local"]')].filter((i) => i.offsetParent && !(i.closest(".dt-field, .fk-field") || document.createElement("i")).querySelector(".fk-days")).length);
    await tab(p, "العمال"); await p.getByRole("tab", { name: "الحضور" }).click(); assert.equal(await bare(), 0);
    await p.locator("main .fk-days button", { hasText: "أمس" }).click();
    const shown = await p.locator("main .dt-text").innerText(), value = await p.locator('main input[type="date"]').inputValue();
    assert.equal(shown, value.split("-").reverse().join("/"));
    await openProject(p); await btn(p, "تسجيل دفعة من الزبون").click(); assert.equal(await bare(), 0);
    await p.getByRole("tab", { name: "المكاييل" }).click(); assert.equal(await bare(), 0); await p.keyboard.press("Escape");
    await tab(p, "سجل التغييرات"); await btn(p, "بحث وتصفية").click(); assert.equal(await bare(), 0);
    await tab(p, "المصاريف والواردات"); await btn(p, "كل الأشهر").click();
    const t = await p.locator("main").innerText();
    assert.ok(t.includes("03/12/2026") && t.includes("2:05 م") && t.includes("\u200E−1,500"), t);
    return [p];
  },
  "التثبيت كتطبيق، والفتح بلا إنترنت من النسخة المحفوظة": async () => {
    const p = await open(new Cloud(seed()));
    await p.evaluate(() => navigator.serviceWorker.ready);
    const m = await p.evaluate(async () => { const r = await fetch("manifest.webmanifest"); const j = await r.json(); return { ...j, ok: (await Promise.all(j.icons.map((i) => fetch(i.src)))).every((x) => x.ok) }; });
    assert.deepEqual([m.display, m.lang, m.ok], ["standalone", "ar", true]);
    const missing = await p.evaluate(async () => { const c = await caches.open("factory-shell-v1"), out = []; for (const s of document.querySelectorAll("script[src], link[rel=stylesheet]")) if (!(await c.match(s.src || s.href))) out.push(s.src || s.href); return out; });
    assert.deepEqual(missing.filter((x) => !x.includes("supabase")), [], "كل ملفات الموقع محفوظة");
    await btn(p, "تثبيت التطبيق").first().click(); await p.getByText("آيفون أو آيباد").waitFor();
    return [p];
  },
  "سجل تالف يعطّل نافذته فقط ويبقى الموقع يعمل": async () => {
    const data = seed();
    data.projects[0].measurements = [{ id: "bad", date: "2026-12-02", workerName: "حسن", totalAmount: 5, entries: "تالف" }];
    const p = await open(new Cloud(data));
    await tab(p, "المشاريع");
    await p.locator("main button", { hasText: "جنزور" }).first().click();
    await p.getByRole("alert").filter({ hasText: "تعذر عرض هذه النافذة" }).waitFor();
    await btn(p, "إغلاق").click();
    await tab(p, "الفواتير");
    await p.locator("main h1", { hasText: "الفواتير" }).waitFor();
    p.problems = p.problems.filter((x) => !/entries|map|ErrorBoundary|above error|React will try/i.test(x));
    return [p];
  },
  "اختصارات لوحة المفاتيح: N و / وCtrl+S و?": async () => {
    const cloud = new Cloud(seed()), p = await open(cloud);
    await tab(p, "المصاريف والواردات"); await p.locator("main h1").first().waitFor();
    await p.keyboard.press("KeyN");
    await field(p, "مبلغ المصروف").fill("75");
    await p.keyboard.press("Control+KeyS");
    await saved(() => cloud.all("expenses").find((e) => Number(e.amount) === 75), "الحفظ بـCtrl+S");
    await still(p);
    await tab(p, "المشاريع"); await p.locator("main h1").first().waitFor();
    await p.keyboard.press("Slash");
    assert.equal(await p.evaluate(() => document.activeElement && document.activeElement.placeholder), "بحث باسم الزبون أو الموقع أو العامل...");
    await p.keyboard.type("احمد");
    await p.locator("mark.hl", { hasText: "أحمد" }).first().waitFor();
    await p.locator("body").click({ position: { x: 5, y: 5 } });
    await p.keyboard.press("Shift+Slash");
    await p.getByRole("dialog", { name: "اختصارات لوحة المفاتيح" }).waitFor();
    return [p];
  },
  "جدول الفواتير: التبديل والترتيب ويُحفظ الاختيار": async () => {
    const data = seed();
    data.suppliers.push({ id: "s2", name: "أبو بكر", phone: "", notes: "", transactions: [] });
    data.invoices = [
      { id: "i1", supplierId: "s1", supplierName: "مؤسسة البناء", invoiceNumber: "7", type: "مواد", amount: 300, date: "2026-12-02" },
      { id: "i2", supplierId: "s2", supplierName: "أبو بكر", invoiceNumber: "9", type: "مواد", amount: 900, date: "2026-12-01" },
    ];
    const p = await open(new Cloud(data));
    await tab(p, "الفواتير");
    await btn(p, "جدول").click();
    const rows = p.locator(".data-table tbody tr");
    await rows.first().waitFor();
    assert.equal(await rows.count(), 2);
    await p.locator(".th-btn", { hasText: "المبلغ" }).click();
    assert.ok((await rows.first().innerText()).includes("900"), "الأكبر أولًا");
    await rows.first().click();
    await p.getByRole("dialog").waitFor();
    await p.keyboard.press("Escape"); await still(p);
    await tab(p, "لوحة التحكم"); await tab(p, "الفواتير");
    await rows.first().waitFor();
    return [p];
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
  /* CHROME_PATH: متصفح مثبّت على الجهاز بدل متصفح Playwright */
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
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
