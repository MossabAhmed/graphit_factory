/* أيقونة يرفعها المستخدم لنوع مصروف أو فاتورة: تُصغَّر إلى 72px وتُحفظ نصًا مع النوع نفسه (src/domain/types.js). */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.typeIcon = ({ React, FD, Icon, toast }) => {
    const { useRef, useState } = React,
      h = React.createElement;
    const SIZE = 72;

    /** ملف صورة ← نص صغير. أي صيغة يفتحها المتصفح تُرسم من جديد، فلا يُحفظ الملف الأصلي أبدًا. */
    const readTypeIcon = (file) =>
      new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file),
          img = new Image();
        img.onload = () => {
          try {
            const w = img.naturalWidth || SIZE,
              t = img.naturalHeight || SIZE,
              scale = SIZE / Math.max(w, t),
              canvas = document.createElement("canvas"),
              context = canvas.getContext("2d");
            canvas.width = canvas.height = SIZE;
            context.imageSmoothingQuality = "high";
            context.drawImage(img, (SIZE - w * scale) / 2, (SIZE - t * scale) / 2, w * scale, t * scale);
            let out = canvas.toDataURL("image/png");
            if (out.length > 14000) {
              const small = canvas.toDataURL("image/webp", 0.85);
              if (small.length < out.length) out = small;
            }
            if (FD.types.validIcon(out)) resolve(out);
            else reject(new Error("invalid icon"));
          } catch (error) {
            reject(error);
          } finally {
            URL.revokeObjectURL(url);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error("unreadable image"));
        };
        img.src = url;
      });

    /** زر مربع: يعرض الأيقونة الحالية، والضغط عليه يفتح اختيار صورة. */
    function TypeIconButton({ value, onChange, label, disabled }) {
      const input = useRef(null),
        [busy, setBusy] = useState(false);
      const pick = async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!file) return;
        if (!/^image\//.test(file.type)) return toast("اختر ملف صورة، مثل PNG أو JPG.");
        if (file.size > 15 * 1024 * 1024) return toast("حجم الصورة كبير جدًا. اختر صورة أصغر من 15 ميغابايت.");
        setBusy(true);
        try {
          await onChange(await readTypeIcon(file));
        } catch {
          toast("تعذرت قراءة هذه الصورة. جرّب صورة أخرى.");
        }
        setBusy(false);
      };
      return h(
        "span",
        { className: "type-icon" },
        h(
          "button",
          { type: "button", className: "type-icon-btn" + (value ? " has-image" : ""), "aria-label": label, title: label, disabled: disabled || busy, onClick: () => input.current.click() },
          value ? h("img", { src: value, alt: "", className: "type-img", width: 28, height: 28 }) : h(Icon, { name: "upload", size: 17 }),
        ),
        h("input", { ref: input, type: "file", accept: "image/*", className: "hidden", tabIndex: -1, "aria-label": "ملف " + label, onChange: pick }),
      );
    }

    return { TypeIconButton };
  };
})();
