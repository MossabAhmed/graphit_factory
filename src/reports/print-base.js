/* أساس المطبوعات الموحّد: الترويسة والخط والألوان والجداول وترقيم الصفحات. يُحمَّل قبل بقية ملفات src/reports. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FactoryReports = Object.assign(root.FactoryReports || {}, { base: factory() });
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
  const plain = (v) => Math.abs(Number(v || 0)).toLocaleString("en-US", { maximumFractionDigits: 3 });
  /** رقم للعرض. السالب يُعزل اتجاهه حتى تبقى الإشارة قبل الرقم داخل النص العربي. */
  const num = (v) => (Number(v || 0) < 0 && plain(v) !== "0" ? `<bdi dir="ltr">−${plain(v)}</bdi>` : plain(v));
  /** شرطة خافتة بدل الصفر في الجداول. */
  const dash = (v) => (plain(v) === "0" ? '<span class="zero">—</span>' : num(v));
  const dmy = (ymd) => {
    const [y, m, d] = String(ymd || "").slice(0, 10).split("-");
    return d && m && y ? `${d}/${m}/${y}` : esc(ymd);
  };
  /* خط الموقع نفسه (vendor/fonts) بعنوان كامل، لأن نافذة الطباعة بلا عنوان خاص بها. */
  const FONT_URL = typeof location !== "undefined" && /^https?:/.test(location.href) ? new URL("vendor/fonts/fonts.css", location.href).href : "vendor/fonts/fonts.css";
  const FONT = `<link rel="stylesheet" href="${FONT_URL}" />`;

  const css = (landscape) => `
    @page{size:A4 ${landscape ? "landscape" : "portrait"};margin:11mm 12mm 14mm;
      @top-center{content:"\\00a0"}
      @bottom-center{content:"صفحة " counter(page) " من " counter(pages);font-family:Cairo,Tahoma,Arial,sans-serif;font-size:8.5pt;color:#64727d;direction:rtl}}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    :root{--ink:#17212b;--muted:#5c6a74;--brand:#125b5f;--dark:#0b3e42;--gold:#d8a84e;--line:#d9e3e4;--soft:#f2f7f6;--good:#1f6b43;--bad:#a5322a}
    body{margin:0;background:#e6ebea;color:var(--ink);font-family:Cairo,Tahoma,Arial,sans-serif;font-size:11.5px;line-height:1.5;font-variant-numeric:tabular-nums}
    .page{width:${landscape ? 297 : 210}mm;margin:0 auto;background:#fff;padding:11mm 12mm 14mm}
    header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-bottom:9px}
    .identity{display:flex;align-items:center;gap:12px;min-width:0}
    .logo{width:64px;height:64px;flex:none;object-fit:contain}
    .company{font-size:18px;line-height:1.35;font-weight:800;color:var(--dark)}
    .company-desc{font-size:12px;line-height:1.4;font-weight:700;color:var(--brand)}
    .company-sub{font-size:10.5px;color:var(--muted)}
    .doc{flex:none;text-align:left}
    .doc h1{margin:0;font-size:21px;line-height:1.3;font-weight:800;color:var(--dark)}
    .doc-sub{font-size:12.5px;font-weight:700;color:var(--brand)}
    .doc-meta{font-size:10px;color:var(--muted)}
    .rule{height:3px;margin-bottom:12px;background:linear-gradient(to left,var(--brand) 78%,var(--gold) 78%)}
    h2{font-size:13px;font-weight:800;color:var(--dark);margin:0 0 6px;break-after:avoid;display:flex;align-items:baseline;justify-content:space-between;gap:10px}
    h2 small{font-size:10px;font-weight:600;color:var(--muted)}
    table{width:100%;border-collapse:collapse}
    th{background:var(--dark);color:#fff;padding:7px 8px;font-size:10.5px;font-weight:700;text-align:center}
    td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:center}
    tr{break-inside:avoid}
    tbody tr:nth-child(even) td{background:#f8fbfa}
    .name{text-align:right;font-weight:700}th.name{font-weight:700}
    tr.total td{background:#e3efed!important;font-weight:800;color:var(--dark);border-top:2px solid var(--brand);border-bottom:0}
    td.empty{color:var(--muted);padding:16px}
    .zero{color:#9aa7ae;font-weight:400}.pos{color:var(--good);font-weight:800}.neg{color:var(--bad);font-weight:800}
    .keep{break-inside:avoid}
    .note{margin-top:14px;font-size:10px;color:var(--muted);text-align:center}
    @media print{body{background:#fff}.page{width:auto;margin:0;padding:0}}`;

  /** مستند كامل: ترويسة الشركة على اليمين وعنوان المستند على اليسار. القيم النصية كلها تُهرَّب هنا. */
  const doc = ({ title, heading, sub = "", meta = "", companyName, companyDesc = "", companySub = "", logoUrl, landscape = false, style = "", body }) =>
    `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>${FONT}<style>${css(landscape)}${style}</style></head><body><main class="page">
    <header><div class="identity"><img class="logo" src="${esc(logoUrl)}" alt="" onerror="this.style.display='none'" /><div><div class="company">${esc(companyName)}</div>${companyDesc ? `<div class="company-desc">${esc(companyDesc)}</div>` : ""}${companySub ? `<div class="company-sub">${companySub}</div>` : ""}</div></div>
    <div class="doc"><h1>${esc(heading)}</h1>${sub ? `<div class="doc-sub">${esc(sub)}</div>` : ""}${meta ? `<div class="doc-meta">${esc(meta)}</div>` : ""}</div></header><div class="rule"></div>
    ${body}</main></body></html>`;

  return { esc, num, plain, dash, dmy, doc, FONT };
});
