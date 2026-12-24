/* سحابة وهمية في الذاكرة بدل Supabase. لا يتصل أي اختبار بقاعدة البيانات الحقيقية. */
const CLIENT = `
window.supabase = { createClient() {
  const listeners = [], call = (m) => window.__cloud(JSON.stringify({ user: window.__user, ...m })).then(JSON.parse);
  window.__event = (ev) => listeners.forEach((f) => f(ev));
  const from = (table) => {
    const s = { table, op: "select", where: [] };
    const o = { then: (a, b) => call(s).then(a, b) };
    for (const k of ["eq", "in", "gt", "gte", "lte", "ilike"]) o[k] = (c, v) => (s.where.push([k, c, v]), o);
    o.select = () => o; o.or = () => o;
    o.order = (c, x) => ((s.order = [c, !!(x && x.ascending)]), o);
    o.range = (a, b) => ((s.range = [a, b]), o); o.limit = (n) => ((s.range = [0, n - 1]), o);
    return o;
  };
  const session = { user: { email: window.__user, user_metadata: {} } };
  const channel = () => { const c = { on: (a, b, f) => (listeners.push(f), c), subscribe: (f) => (setTimeout(() => f && f("SUBSCRIBED"), 5), c) }; return c; };
  return { from, channel, removeChannel() {},
    rpc: (n, a) => n === "apply_app_records" ? call({ table: "rpc", a }) : call({ table: "fn", n, a }),
    auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: (f) => (window.__auth = () => f("SIGNED_IN", { user: { ...session.user } }), { data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}) } };
} };`;

class Cloud {
  constructor(data = {}) {
    this.rows = new Map(); this.changes = []; this.offline = false; this.pages = []; this.tx = 0;
    for (const [c, list] of Object.entries(data)) for (const x of list) this.rows.set(c + "|" + x.id, { collection: c, id: x.id, payload: x });
  }
  all(c) { return [...this.rows.values()].filter((r) => r.collection === c).map((r) => r.payload); }
  get(c, id) { const r = this.rows.get(c + "|" + id); return r && r.payload; }
  handle(m) {
    if (this.offline) return { error: { message: "Failed to fetch" } };
    if (m.table === "rpc") return this.write(m);
    if (m.table === "fn" && m.n === "get_or_create_my_organization") return { data: [{ id: "org", organization_id: "org", invite_code: "TEST" }] };
    if (m.table === "fn") {
      if (this.noClear) return { error: { code: "PGRST202", message: "Could not find the function" } };
      const keep = this.changes.filter((x) => m.a.p_before && new Date(x.changed_at) >= new Date(m.a.p_before)), n = this.changes.length - keep.length;
      this.changes = keep;
      return { data: n };
    }
    if (m.table === "organization_members") return { data: [{ role: "owner" }] };
    let rows = m.table === "record_changes" ? this.changes : [...this.rows.values()];
    const test = { eq: (a, b) => a === b, in: (a, b) => b.includes(a), gt: (a, b) => a > b, gte: (a, b) => a >= b, lte: (a, b) => a <= b, ilike: (a, b) => String(a).includes(b.replace(/^%|%$/g, "")) };
    for (const [op, col, v] of m.where) if (col !== "organization_id") rows = rows.filter((r) => test[op](r[col], v));
    if (m.order) { const [c, up] = m.order; rows = rows.slice().sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (up ? 1 : -1)); }
    const count = rows.length;
    return { data: m.range ? rows.slice(m.range[0], m.range[1] + 1) : rows, count };
  }
  write({ a, user }) {
    const tx = ++this.tx, at = new Date(Date.now() + tx).toISOString(), events = [];
    const log = (action, collection, id, before, after) => {
      const p = after || before || {};
      this.changes.push({ id: this.changes.length + 1, tx, changed_at: at, user_email: user, action, collection, record_id: id, label: p.customerName || p.supplierName || p.name || "", before, after });
    };
    for (const u of a.p_upserts) {
      const k = u.collection + "|" + u.id, old = this.rows.get(k);
      this.rows.set(k, { collection: u.collection, id: u.id, payload: u.payload });
      log(old ? "edit" : "add", u.collection, u.id, old ? old.payload : null, u.payload);
      events.push({ eventType: old ? "UPDATE" : "INSERT", new: { ...u, organization_id: "org" } });
    }
    for (const d of a.p_deletes) {
      const k = d.collection + "|" + d.id, old = this.rows.get(k);
      if (!old) continue;
      this.rows.delete(k); log("delete", d.collection, d.id, old.payload, null);
      events.push({ eventType: "DELETE", old: { ...d, organization_id: "org" } });
    }
    this.pages.forEach((p) => events.forEach((ev) => p.evaluate((x) => window.__event(x), ev).catch(() => {})));
    return { error: null };
  }
}
module.exports = { CLIENT, Cloud };
