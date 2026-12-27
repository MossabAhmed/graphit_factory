/* حسابات المشاريع والعملاء: التكلفة والدفعات والباقي والفائض ورصيد العميل. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./money.js"));
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.projects = factory(root.FactoryDomain.money);
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (money) {
  "use strict";
  const { normalizeName, round3, positiveAmount, isPositive, isNonNegative } = money;

  /** تكلفة المشروع = مجموع المكاييل. */
  const projectCost = (project) =>
    round3((project.measurements || []).reduce((sum, m) => sum + positiveAmount(m.totalAmount), 0));

  /**
   * بنود الكيل المكتوبة ← بنود جاهزة للحفظ. السطر الفارغ تمامًا يُهمل، وأي سطر ناقص يرجع خطأً ولا يُسقط بصمت:
   * { entries, error: null | { line, field, text } }، وfield هو الحقل الذي يجب إكماله.
   */
  const measureEntries = (lines = []) => {
    const has = (v) => String(v == null ? "" : v).trim() !== "";
    const entries = [];
    for (let i = 0; i < lines.length; i++) {
      const x = lines[i], fail = (field, text) => ({ entries: [], error: { line: i, field, text: "البند " + (i + 1) + (has(x.label) ? " («" + String(x.label).trim() + "»)" : "") + " " + text } });
      if (![x.label, x.quantity, x.unitPrice, x.total].some(has)) continue;
      if (!has(x.label)) return fail("label", "بلا اسم. اكتب اسمه أو احذفه.");
      if (!isNonNegative(x.quantity || 0)) return fail("quantity", "كميته غير صحيحة.");
      if (!isNonNegative(x.unitPrice || 0)) return fail("unitPrice", "سعره غير صحيح.");
      if (!isPositive(x.total)) return fail(!has(x.quantity) ? "quantity" : !has(x.unitPrice) ? "unitPrice" : "total", "بلا مجموع. أكمل الكمية والسعر، أو احذف البند.");
      entries.push({ ...x, label: String(x.label).trim(), quantity: Number(x.quantity || 0), unitPrice: Number(x.unitPrice || 0), total: Number(x.total) });
    }
    return entries.length ? { entries, error: null } : { entries, error: { line: 0, field: "label", text: "اكتب بندًا واحدًا على الأقل." } };
  };

  /** دفعات المشروع: المخزّنة داخله + المسجّلة في income بمعرّف المشروع، بلا تكرار (حسب paymentId). */
  const projectPayments = (project, income = []) => {
    const embedded = (project.payments || []).map((p) => ({
      ...p,
      paymentId: p.paymentId || p.id,
      projectId: project.id,
    }));
    const fromIncome = income
      .filter((entry) => entry.projectId === project.id)
      .map((entry) => ({ ...entry, paymentId: entry.paymentId || entry.id }));
    const unique = new Map();
    [...embedded, ...fromIncome].forEach((p) => {
      const key = p.paymentId || p.id;
      if (key) unique.set(key, p);
    });
    return Array.from(unique.values());
  };

  /** سجل الوارد المقابل لدفعة مشروع. الدفعة تُحفظ في المشروع وفي الواردات بالمعرّف نفسه (paymentId). */
  const incomeEntry = (project, payment) => ({
    id: payment.id,
    paymentId: payment.id,
    projectId: project.id,
    date: payment.date,
    customerName: project.customerName,
    amount: payment.amount,
    includeInIncome: payment.includeInIncome !== false,
    description: payment.description,
  });

  /**
   * ملخص المشروع.
   * - الباقي = التكلفة − المتغاضى عنه − المدفوع (لا يقل عن صفر).
   * - الزيادة بعد اكتمال المشروع (surplus) تذهب لرصيد العميل، وقبل الاكتمال (advance) تبقى مقدّمًا.
   * - لا يكون المشروع «خالصًا» إلا إذا اكتمل وفيه كيل ولا باقٍ.
   */
  const projectSummary = (project, income = []) => {
    const cost = projectCost(project);
    const paid = round3(projectPayments(project, income).reduce((s, p) => s + positiveAmount(p.amount), 0));
    const waived = Math.min(cost, positiveAmount(project.waivedAmount));
    const completed = project.status === "مكتمل";
    const hasMeasure = (project.measurements || []).length > 0;
    const net = Math.round((cost - waived - paid) * 1e3) / 1e3;
    const extra = Math.max(0, -net);
    return {
      cost,
      paid,
      waived,
      completed,
      hasMeasure,
      remaining: Math.max(0, net),
      surplus: completed ? extra : 0,
      advance: completed ? 0 : extra,
      settled: completed && hasMeasure && net <= 0,
    };
  };

  /**
   * أسباب منع حذف عميل (قائمة فارغة = يمكن حذفه): مشاريع مرتبطة، أو حركات في سجل حسابه، أو واردات عامة باسمه.
   * يحمي سلامة الأرصدة والتقارير من الأيتام.
   */
  const customerDeleteBlockers = (customer, projects = [], income = []) => {
    const reasons = [];
    const own = customerProjects(customer, projects || []).length;
    const tx = ((customer && customer.transactions) || []).length;
    const direct = customerDirectPayments(customer, income).length;
    if (own) reasons.push(own + " مشروع");
    if (tx) reasons.push(tx + " حركة في سجل الحساب");
    if (direct) reasons.push(direct + " وارد عام");
    return reasons;
  };

  /**
   * أسباب منع حذف مشروع: دفعات، أو مكاييل (كيل)، أو مبلغ متغاضى عنه. المشروع الفارغ (أُنشئ بالخطأ) يُحذف بحرية.
   * حذف المشروع يزيل وارداته فتتغير التقارير القديمة، لذلك يُمنع حتى تُحذف الدفعات صراحةً.
   */
  const projectDeleteBlockers = (project, income = []) => {
    const reasons = [];
    const pays = projectPayments(project, income).length;
    const meas = ((project && project.measurements) || []).length;
    if (pays) reasons.push(pays + " دفعة");
    if (meas) reasons.push(meas + " كيل");
    if (positiveAmount(project && project.waivedAmount) > 0) reasons.push("مبلغ متغاضى عنه");
    return reasons;
  };

  /** إزالة تكرار الواردات غير المرتبطة بمشروع (حسب المعرّف). */
  const dedupeIncome = (entries = []) => {
    const unique = new Map();
    entries.forEach((entry) => {
      const key = (entry.projectId && entry.paymentId) || entry.id;
      if (key) unique.set(key, entry);
    });
    return Array.from(unique.values());
  };

  /** كل الواردات: الواردات العامة + دفعات كل المشاريع، مدموجة بلا تكرار. */
  const allProjectIncome = (projects = [], income = []) => {
    const unique = new Map();
    dedupeIncome(income.filter((entry) => !entry.projectId)).forEach((entry) => unique.set(entry.id, entry));
    projects.forEach((project) => {
      projectPayments(project, income).forEach((payment) => {
        const key = payment.paymentId || payment.id;
        if (key) {
          unique.set(key, {
            ...payment,
            customerName: project.customerName || payment.customerName /* اسم المشروع هو الأحدث؛ اسم الدفعة نسخة قديمة */,
            projectId: project.id,
          });
        }
      });
    });
    return Array.from(unique.values());
  };

  /** الواردات المحتسبة فقط (includeInIncome ليست false). */
  const countedIncome = (projects = [], income = []) =>
    allProjectIncome(projects, income).filter((entry) => entry.includeInIncome !== false);

  /** رصيد الحركات اليدوية: الزيادة (debit) موجبة، والتسديد (credit) سالب. */
  const ledgerBalance = (contact) =>
    round3(
      (contact.transactions || []).reduce(
        (sum, t) => sum + (t.type === "debit" ? positiveAmount(t.amount) : -positiveAmount(t.amount)),
        0,
      ),
    );

  /** مشاريع العميل: بالمعرّف، أو بالاسم للمشاريع القديمة التي بلا معرّف عميل. */
  const customerProjects = (customer, projects) =>
    projects.filter((p) =>
      p.customerId
        ? p.customerId === customer.id
        : !!p.customerName && normalizeName(p.customerName) === normalizeName(customer.name),
    );

  /** السداد العام للعميل: واردات موجبة بلا مشروع، مرتبطة بالعميل (بالمعرّف أو بالاسم). */
  const customerDirectPayments = (customer, income = []) =>
    (income || [])
      .filter(
        (entry) =>
          !entry.projectId &&
          Number(entry.amount) > 0 &&
          (entry.customerId
            ? entry.customerId === customer.id
            : entry.customerName && normalizeName(entry.customerName) === normalizeName(customer.name)),
      )
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  /**
   * المستحق على العميل = الرصيد اليدوي + باقي المشاريع − فائض المشاريع المكتملة − السداد العام.
   * القيمة السالبة تعني رصيدًا للعميل.
   */
  const customerOutstanding = (customer, projects, income) => {
    const ledger = ledgerBalance(customer);
    const summaries = customerProjects(customer, projects).map((p) => projectSummary(p, income));
    const projectsRemaining = round3(summaries.reduce((s, m) => s + m.remaining, 0));
    const projectsSurplus = round3(summaries.reduce((s, m) => s + m.surplus, 0));
    const directPaid = round3(customerDirectPayments(customer, income).reduce((s, e) => s + positiveAmount(e.amount), 0));
    return {
      ledger,
      projectsRemaining,
      projectsSurplus,
      directPaid,
      total: round3(ledger + projectsRemaining - projectsSurplus - directPaid),
    };
  };


  /** المشاريع التي يمكن توزيع السداد العام عليها: المكتملة وعليها باقٍ (بعد التغاضي والدفعات). */
  const payableProjects = (customer, projects, income = []) =>
    customerProjects(customer, projects)
      .map((project) => ({ project, summary: projectSummary(project, income) }))
      .filter(({ project, summary }) => project.status === "مكتمل" && summary.remaining > 0);

  /**
   * توزيع سداد عام على مشاريع بترتيب اختيارها: كل مشروع يأخذ باقيه ثم ينتقل الباقي للتالي.
   * ما يزيد بعد تغطية المشاريع المختارة (أو كل المبلغ إن لم يُختر شيء) يعود في surplus ليُضاف لرصيد العميل.
   * المشاريع غير المكتملة أو التي لا باقي عليها تُتجاهل.
   */
  const allocateGeneralPayment = ({ amount, projectIds = [], projects = [], income = [] }) => {
    const total = round3(amount);
    let left = total;
    const parts = [];
    const seen = new Set();
    projectIds.forEach((id) => {
      if (seen.has(id)) return;
      seen.add(id);
      const project = projects.find((p) => p.id === id);
      if (!project || project.status !== "مكتمل" || left <= 0) return;
      const remaining = round3(projectSummary(project, income).remaining);
      if (remaining <= 0) return;
      const part = Math.min(left, remaining);
      parts.push({ projectId: id, amount: part, remaining, covers: part >= remaining });
      left = round3(left - part);
    });
    return { parts, surplus: left, total };
  };

  /**
   * سجلات الحفظ لسداد عام موزّع: كل جزء دفعة عادية على مشروعه (داخل المشروع وفي income، بتاريخه)،
   * والزيادة وارد عام للعميل بلا مشروع. newId تُحقن لتبقى الدالة نقية وقابلة للاختبار.
   */
  const buildGeneralPayment = ({ customer, amount, date, note, projectIds = [], projects = [], income = [], newId }) => {
    const alloc = allocateGeneralPayment({ amount, projectIds, projects: customerProjects(customer, projects), income });
    const label = String(note || "").trim() || "سداد عام من العميل";
    const batchId = newId();
    const upserts = [];
    alloc.parts.forEach((part) => {
      const project = projects.find((p) => p.id === part.projectId);
      const id = newId();
      const description = label + " (جزء من سداد عام)";
      const payment = { id, date, amount: part.amount, includeInIncome: true, description };
      upserts.push({ collection: "projects", record: { ...project, payments: [payment, ...(project.payments || [])] } });
      upserts.push({
        collection: "income",
        record: { id, paymentId: id, projectId: project.id, date, customerName: project.customerName, amount: part.amount, includeInIncome: true, description, batchId },
      });
    });
    if (alloc.surplus > 0) {
      upserts.push({
        collection: "income",
        record: {
          id: newId(), projectId: null, customerId: customer.id, customerName: customer.name, paymentScope: "customer",
          amount: alloc.surplus, date, includeInIncome: true, batchId,
          description: alloc.parts.length ? label + " (زيادة أُضيفت لرصيد العميل)" : label,
        },
      });
    }
    return { ...alloc, upserts };
  };

  const FILTER_ALL = "الكل";
  const FILTER_SETTLED = "مكتمل خالص";
  const FILTER_OPEN = "مكتمل غير خالص";

  /**
   * هل يطابق المشروع فلتر صفحة المشاريع؟
   * - الحالات العادية (جديد / قيد التنفيذ / مكتمل) تطابق حقل status.
   * - «مكتمل خالص» = projectSummary.settled، و«مكتمل غير خالص» = مكتمل وغير خالص.
   * لوحة التحكم تستخدم هذه الدالة نفسها، فلا يختلف تعريف «خالص» بين الشاشتين.
   */
  const matchesProjectFilter = (project, filter, income = []) => {
    if (!filter || filter === FILTER_ALL) return true;
    if (filter === FILTER_SETTLED) return projectSummary(project, income).settled;
    if (filter === FILTER_OPEN) return project.status === "مكتمل" && !projectSummary(project, income).settled;
    return project.status === filter;
  };

  /**
   * عدّاد بضاعة المشروع: لكل مادة بوحدتها ما أُرسل وما أُضيف وما رُجع، والصافي = المرسل + المضاف − المرتجع.
   * الحركات نفسها لا تُدمج ولا تتغير. الأسماء المتشابهة (الهمزة والتاء المربوطة) مادة واحدة، والوحدات المختلفة لا تُجمع معًا.
   * الترتيب: الأحدث حركةً أولًا.
   */
  const goodsKey = (name, unit) => money.searchKey(name) + "|" + String(unit || "").trim();
  const goodsTotals = (items = []) => {
    const map = new Map();
    (items || []).forEach((item) => {
      if (!item) return;
      const key = goodsKey(item.name, item.unit), qty = positiveAmount(item.quantity), date = String(item.date || "");
      const row = map.get(key) || { key, name: item.name || "", unit: item.unit || "", sent: 0, added: 0, returned: 0, moves: 0, last: "" };
      const side = item.direction === "مرتجع" ? "returned" : item.direction === "إضافة" ? "added" : "sent";
      row[side] = round3(row[side] + qty);
      row.moves++;
      if (date > row.last) row.last = date;
      map.set(key, row);
    });
    return [...map.values()].map((row) => ({ ...row, net: round3(row.sent + row.added - row.returned) })).sort((a, b) => b.last.localeCompare(a.last));
  };

  return {
    goodsKey,
    goodsTotals,
    FILTER_ALL,
    FILTER_SETTLED,
    FILTER_OPEN,
    matchesProjectFilter,
    payableProjects,
    allocateGeneralPayment,
    buildGeneralPayment,
    projectCost,
    measureEntries,
    projectPayments,
    incomeEntry,
    projectSummary,
    dedupeIncome,
    allProjectIncome,
    countedIncome,
    ledgerBalance,
    customerProjects,
    customerDirectPayments,
    customerOutstanding,
    customerDeleteBlockers,
    projectDeleteBlockers,
  };
});