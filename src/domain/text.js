/* عرض الأرقام، والمبلغ بالحروف، وتهريب النص داخل HTML. نقية بلا واجهة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else {
    root.FactoryDomain = root.FactoryDomain || {};
    root.FactoryDomain.text = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  /* علامة اتجاه خفية قبل الإشارة: بدونها يرسم المتصفح «-5» داخل السطر العربي «5-» */
  const LTR = "\u200E";
  const formatNumber = (value) => {
    const text = Number(value || 0).toLocaleString("en-US");
    return text === "-0" ? "0" : text[0] === "-" ? LTR + "−" + text.slice(1) : text;
  };
  /** مبلغ بإشارة ظاهرة: signedNumber(true, 50) = «+50» و(false, 50) = «−50»، والإشارة قبل الرقم دائمًا. */
  const signedNumber = (plus, value) => LTR + (plus ? "+" : "−") + formatNumber(Math.abs(Number(value || 0)));

  const escapeHtml = (value) =>
    String(value != null ? value : "").replace(
      /[&<>"']/g,
      (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char],
    );

  function integerToWords(value) {
    const number = Math.round(Number(value) || 0);
    if (number === 0) return "صفر";
    if (number < 0) return "سالب " + integerToWords(-number);
    const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"],
      teens = ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"],
      tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"],
      hundreds = ["", "مائة", "مئتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"],
      underThousand = (scale) => {
        const parts = [],
          hundred = Math.floor(scale / 100),
          below100 = scale % 100;
        if (hundred > 0) {
          parts.push(hundreds[hundred]);
        }
        if (below100 > 0)
          if (below100 < 10) parts.push(ones[below100]);
          else if (below100 < 20) parts.push(teens[below100 - 10]);
          else {
            const ten = Math.floor(below100 / 10),
              one = below100 % 10;
            parts.push(one > 0 ? ones[one] + " و" + tens[ten] : tens[ten]);
          }
        return parts.join(" و");
      },
      scales = [
        { value: 1e9, singular: "مليار", dual: "ملياران", plural: "مليارات" },
        { value: 1e6, singular: "مليون", dual: "مليونان", plural: "ملايين" },
        { value: 1e3, singular: "ألف", dual: "ألفان", plural: "آلاف" },
      ];
    let rest = number;
    const words = [];
    for (const scale of scales) {
      const count = Math.floor(rest / scale.value);
      rest = rest % scale.value;
      if (count > 0) {
        if (count === 1) {
          words.push(scale.singular);
        } else if (count === 2) {
          words.push(scale.dual);
        } else if (count <= 10) {
          words.push(underThousand(count) + " " + scale.plural);
        } else {
          words.push(underThousand(count) + " " + scale.singular);
        }
      }
    }
    if (rest > 0) {
      words.push(underThousand(rest));
    }
    return words.join(" و");
  }

  function amountToWords(value) {
    const dirhams = Math.round(Math.abs(Number(value) || 0) * 1e3),
      dinars = Math.floor(dirhams / 1e3),
      fraction = dirhams % 1e3,
      parts = [];
    if (dinars || !fraction) {
      parts.push(integerToWords(dinars) + " دينار");
    }
    if (fraction) {
      parts.push(integerToWords(fraction) + " درهم");
    }
    return (Number(value) < 0 ? "سالب " : "") + parts.join(" و");
  }

  return { formatNumber, signedNumber, escapeHtml, integerToWords, amountToWords };
});
