/* نافذة «بيانات الشركة». */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.companySettings = ({
    React,
    TypeIconButton,
    FD,
    BrandLogo,
    FieldLabel,
    Icon,
    Modal,
    PrimaryButton,
    SecondaryButton,
    Tabs,
    TextInput,
    submitOnEnter,
    toast,
    useLock,
  }) => {
    const { useState, useRef } = React;
    const h = React.createElement;

    /* بيانات الشركة: الاسم والوصف والشعار والعنوان والهواتف */
    /* يصغّر الصورة إلى 480px كحد أقصى ويحوّلها لنص، حتى لا تثقل المزامنة. الشفافية تبقى ما دام الحجم مقبولًا. */
    function readLogo(file) {
      return new Promise((res, rej) => {
        const url = URL.createObjectURL(file),
          img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          try {
            const scale = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight)),
              canvas = document.createElement("canvas"),
              context = canvas.getContext("2d");
            canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
            context.drawImage(img, 0, 0, canvas.width, canvas.height);
            let out = file.type === "image/jpeg" ? "" : canvas.toDataURL("image/png");
            if (!out || out.length > 400000) {
              /* JPEG بلا شفافية: خلفية بيضاء بدل السوداء */
              context.globalCompositeOperation = "destination-over";
              context.fillStyle = "#fff";
              context.fillRect(0, 0, canvas.width, canvas.height);
              out = canvas.toDataURL("image/jpeg", 0.88);
            }
            if (FD.company.validLogo(out)) {
              res(out);
            } else {
              rej(new Error("invalid logo"));
            }
          } catch (error) {
            rej(error);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          rej(new Error("unreadable image"));
        };
        img.src = url;
      });
    }

    /** الأنواع المضافة: إضافة وحذف. النوع المستعمل في سجل لا يُحذف. types: { record, rows: { expenses, invoices } }. */
    function TypesEditor({ types, onSave }) {
      const T = FD.types,
        [names, setNames] = useState({}),
        [newIcons, setNewIcons] = useState({}),
        [add, busy] = useLock(async (kind) => {
          const result = T.add(kind, types.record, names[kind] || "", types.rows[kind], newIcons[kind]);
          if (result.error) return toast(result.error);
          if (await onSave(result.record)) {
            setNames({ ...names, [kind]: "" });
            setNewIcons({ ...newIcons, [kind]: "" });
          }
        });
      return h(
        React.Fragment,
        null,
        Object.entries(T.KINDS).map(([kind, info]) =>
          h(
            "section",
            { key: kind },
            h(FieldLabel, null, info.label),
            T.added(kind, types.record).map((name) => {
              const used = T.usage(name, types.rows[kind]);
              return h(
                "div",
                { key: name, className: "type-row" },
                h(TypeIconButton, {
                  value: T.icons(kind, types.record)[name],
                  label: "أيقونة " + name,
                  disabled: busy,
                  onChange: (icon) => onSave(T.setIcon(kind, types.record, name, icon)),
                }),
                h("span", { className: "type-row-name" }, name),
                used
                  ? h("small", null, "مستعمل في " + used + " سجل")
                  : h(
                      "button",
                      {
                        type: "button",
                        className: "fk-x",
                        "aria-label": "حذف النوع " + name,
                        disabled: busy,
                        onClick: () => onSave(T.remove(kind, types.record, name)),
                      },
                      h(Icon, { name: "trash", size: 15 }),
                    ),
              );
            }),
            h(
              "div",
              {
                className: "type-add",
                onKeyDown: (ev) => {
                  if (ev.key !== "Enter") return;
                  ev.preventDefault();
                  add(kind);
                },
              },
              h(TypeIconButton, {
                value: newIcons[kind],
                label: "أيقونة النوع الجديد",
                onChange: (icon) => setNewIcons((current) => ({ ...current, [kind]: icon })),
              }),
              h(TextInput, {
                value: names[kind] || "",
                maxLength: T.MAX_NAME,
                placeholder: "نوع جديد",
                "aria-label": "إضافة إلى " + info.label,
                onChange: (ev) => setNames({ ...names, [kind]: ev.target.value }),
              }),
              h(
                "button",
                { type: "button", className: "fk-btn", disabled: busy || !(names[kind] || "").trim(), onClick: () => add(kind) },
                "إضافة",
              ),
            ),
          ),
        ),
        h("div", { className: "fk-hint" }, "الأنواع الأصلية ثابتة. ما تضيفه يظهر في النماذج والتقارير فورًا. اضغط المربع لرفع أيقونة من جهازك."),
      );
    }

    function CompanySettings({ record, types, onSaveTypes, onClose, onSave }) {
      const company = FD.company,
        init = company.profileOf(record),
        [tab, setTab] = useState("id"),
        [name, setName] = useState(init.name),
        [desc, setDesc] = useState(init.desc),
        [logo, setLogo] = useState(init.logo),
        [address, setAddress] = useState(init.address),
        [contacts, setContacts] = useState(init.contacts),
        setContact = (i, patch) => setContacts(contacts.map((item, index) => (index === i ? { ...item, ...patch } : item))),
        [reading, setReading] = useState(false),
        file = useRef(null),
        pick = async (ev) => {
          const picked = ev.target.files && ev.target.files[0];
          ev.target.value = "";
          if (!picked) return;
          if (!/^image\/(png|jpeg|webp)$/.test(picked.type)) return toast("اختر صورة بصيغة PNG أو JPG أو WebP.");
          if (picked.size > 15 * 1024 * 1024) return toast("حجم الصورة كبير جدًا. اختر صورة أصغر من 15 ميغابايت.");
          setReading(true);
          try {
            setLogo(await readLogo(picked));
          } catch {
            toast("تعذرت قراءة هذه الصورة. جرّب صورة أخرى.");
          }
          setReading(false);
        },
        [save, busy] = useLock(async () => {
          if (!name.trim()) return toast("أدخل اسم الشركة.");
          const bad = contacts.findIndex((item) => item.name.trim() && !item.phone.trim());
          if (bad >= 0) setTab("contact");
          if (bad >= 0) return toast("اكتب رقم هاتف «" + contacts[bad].name.trim() + "» أو احذف سطره.");
          if (!(await onSave(company.companyRecord({ name, desc, logo, address, contacts })))) return;
          toast("تم حفظ بيانات الشركة وتطبيقها على كل الصفحات والمطبوعات.", "success");
          onClose();
        });
      return h(
        Modal,
        { title: "بيانات الشركة", icon: "settings", onClose },
        h(
          "div",
          { className: "flex flex-col gap-4", onKeyDown: (ev) => submitOnEnter(ev, "company") },
          h(Tabs, {
            label: "أقسام بيانات الشركة",
            value: tab,
            onChange: setTab,
            tabs: [
              { key: "id", label: "الاسم والشعار", icon: "factory" },
              { key: "contact", label: "العنوان والهواتف", icon: "phone" },
              { key: "types", label: "الأنواع", icon: "settings" },
            ],
          }),
          h(
            "div",
            { hidden: tab !== "id" },
            h(
              "div",
              { className: "flex flex-col gap-4" },
              h(
                "div",
                { className: "company-preview" },
                h(BrandLogo, { logo, size: 64 }),
                h("div", { className: "min-w-0" }, h("b", null, name.trim() || "اسم الشركة"), h("span", null, desc.trim() || "وصف الشركة")),
              ),
              h(
                "div",
                { className: "flex gap-2 flex-wrap" },
                h(
                  SecondaryButton,
                  { onClick: () => file.current && file.current.click() },
                  h(Icon, { name: "upload", size: 15 }),
                  reading ? " جارٍ التجهيز…" : " تغيير الشعار",
                ),
                logo && h(SecondaryButton, { onClick: () => setLogo("") }, h(Icon, { name: "rotate", size: 15 }), " الشعار الأصلي"),
                h("input", {
                  ref: file,
                  type: "file",
                  accept: "image/png,image/jpeg,image/webp",
                  onChange: pick,
                  className: "hidden",
                  "aria-label": "ملف الشعار",
                }),
              ),
              h(
                "div",
                null,
                h(FieldLabel, null, "اسم الشركة"),
                h(TextInput, {
                  value: name,
                  maxLength: company.MAX_NAME,
                  onChange: (ev) => setName(ev.target.value),
                  "aria-label": "اسم الشركة",
                }),
              ),
              h(
                "div",
                null,
                h(FieldLabel, null, "وصف الشركة (اختياري)"),
                h(TextInput, {
                  value: desc,
                  maxLength: company.MAX_DESC,
                  onChange: (ev) => setDesc(ev.target.value),
                  placeholder: "مثال: للطلاء الخارجي والديكور",
                  "aria-label": "وصف الشركة",
                }),
              ),
            ),
          ),
          h(
            "div",
            { hidden: tab !== "contact" },
            h(
              "div",
              { className: "flex flex-col gap-4" },
              h(
                "div",
                null,
                h(FieldLabel, null, "عنوان الشركة (يُطبع في فاتورة المشروع وكشف الحساب)"),
                h(TextInput, {
                  value: address,
                  maxLength: company.MAX_ADDRESS,
                  onChange: (ev) => setAddress(ev.target.value),
                  placeholder: "المدينة - المنطقة - أقرب نقطة دالة",
                  "aria-label": "عنوان الشركة",
                }),
              ),
              h(
                "div",
                { className: "company-phones", role: "group", "aria-label": "هواتف الشركة" },
                h(FieldLabel, null, "هواتف الشركة (تُطبع في فاتورة المشروع)"),
                contacts.map((item, i) =>
                  h(
                    "div",
                    { key: i, className: "company-phone" },
                    h(TextInput, {
                      value: item.name,
                      maxLength: company.MAX_CONTACT_NAME,
                      placeholder: "الاسم",
                      "aria-label": "اسم صاحب الهاتف " + (i + 1),
                      onChange: (ev) => setContact(i, { name: ev.target.value }),
                    }),
                    h(TextInput, {
                      type: "tel",
                      inputMode: "tel",
                      dir: "ltr",
                      value: item.phone,
                      maxLength: company.MAX_PHONE,
                      placeholder: "رقم الهاتف",
                      "aria-label": "رقم الهاتف " + (i + 1),
                      onChange: (ev) => setContact(i, { phone: ev.target.value }),
                    }),
                    h(
                      "button",
                      {
                        type: "button",
                        className: "fk-x",
                        "aria-label": "حذف الهاتف " + (i + 1),
                        onClick: () => setContacts(contacts.filter((item, index) => index !== i)),
                      },
                      h(Icon, { name: "x", size: 15 }),
                    ),
                  ),
                ),
                contacts.length < company.MAX_CONTACTS &&
                  h(
                    "button",
                    { type: "button", className: "fk-add", onClick: () => setContacts([...contacts, { name: "", phone: "" }]) },
                    h(Icon, { name: "plus", size: 15 }),
                    "إضافة هاتف",
                  ),
              ),
            ),
          ),
          tab === "types" && h(TypesEditor, { types, onSave: onSaveTypes }),
          tab !== "types" &&
            h(
              PrimaryButton,
              { onClick: save, full: true, enter: "company", disabled: busy || reading || !name.trim() },
              h(Icon, { name: "check", size: 16 }),
              busy ? " جارٍ الحفظ…" : " حفظ بيانات الشركة",
            ),
        ),
      );
    }

    return { CompanySettings };
  };
})();
