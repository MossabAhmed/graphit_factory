/* ملف النسخة الاحتياطية: إنشاؤه وتنزيله، والتذكير به كل أسبوع. الاستيراد في store.js والتحقق في src/domain/backup.js. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.backupFile = ({ React, FD, Icon, PrimaryButton, downloadBlob, toast, progress }) => {
    const { useState, useEffect } = React;
    const h = React.createElement;
    const { COLLECTIONS } = FD.lists;
    const { today } = FD.dates;

    const backupOf = (data) => ({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      /* هوية الشركة: خارج collections فتبقى النسخ القديمة والجديدة متوافقة */
      company: FD.company.findRecord(data && data.meta) || undefined,
      types: FD.types.findRecord(data && data.meta) || undefined,
      collections: Object.fromEntries(
        COLLECTIONS.map((name) => {
          if (!data || !Array.isArray(data[name])) throw new Error(`بيانات مجموعة ${name} غير مكتملة؛ لم يتم إنشاء النسخة.`);
          return [name, data[name]];
        }),
      ),
    });

    function downloadBackup(data, filename = "نسخة-احتياطية-كاملة-المصنع-" + today() + ".json") {
      const json = JSON.stringify(backupOf(data), null, 2);
      downloadBlob(new Blob([json], { type: "application/json;charset=utf-8" }), filename);
      try {
        localStorage.setItem(BACKUP_KEY, String(Date.now()));
        localStorage.removeItem(BACKUP_SNOOZE_KEY);
      } catch {}
      try {
        window.dispatchEvent(new Event("factory-backup"));
      } catch {}
    }

    /* تذكير بالنسخة الاحتياطية إذا مرّ أسبوع بلا نسخة (يُحفظ موعد آخر نسخة في هذا المتصفح) */
    const BACKUP_KEY = "factory_last_backup";

    const BACKUP_SNOOZE_KEY = "factory_backup_snooze";

    const BACKUP_DAYS = 7;

    function BackupReminder({ onBackup, hasData }) {
      const [, refresh] = useState(0);
      useEffect(() => {
        const onBackupDone = () => refresh((count) => count + 1);
        window.addEventListener("factory-backup", onBackupDone);
        return () => window.removeEventListener("factory-backup", onBackupDone);
      }, []);
      let last = 0,
        snooze = 0;
      try {
        last = Number(localStorage.getItem(BACKUP_KEY) || 0);
        snooze = Number(localStorage.getItem(BACKUP_SNOOZE_KEY) || 0);
      } catch {}
      const now = Date.now(),
        days = last ? Math.floor((now - last) / 86400000) : null;
      if (!hasData || snooze > now || (last && days < BACKUP_DAYS)) return null;
      return h(
        "div",
        { className: "backup-banner", role: "status" },
        h("span", { className: "backup-icon" }, h(Icon, { name: "alert", size: 18 })),
        h(
          "div",
          { className: "backup-text" },
          h("b", null, last ? "مرّ " + days + " يومًا على آخر نسخة احتياطية" : "لم تُحفظ نسخة احتياطية من هذا المتصفح بعد"),
          h("span", null, "النسخة تحفظ كل بيانات الشركة في ملف على جهازك، تحسّبًا لأي مشكلة في السحابة."),
        ),
        h(
          "div",
          { className: "backup-actions" },
          h(PrimaryButton, { onClick: onBackup }, h(Icon, { name: "download", size: 15 }), " تنزيل نسخة الآن"),
          h(
            "button",
            {
              type: "button",
              className: "backup-later",
              onClick: () => {
                try {
                  localStorage.setItem(BACKUP_SNOOZE_KEY, String(Date.now() + 86400000));
                } catch {}
                refresh((count) => count + 1);
              },
            },
            "ذكّرني غدًا",
          ),
        ),
      );
    }

    /** يستورد ملف نسخة اختاره المستخدم: معاينة وتأكيد، ثم رسالة بالنتيجة. importBackup من useStore. */
    async function importBackupFile(input, importBackup) {
      const file = input.files?.[0];
      input.value = "";
      if (!file) return;
      const confirm = async (plan) =>
        window.confirm(
          "استيراد النسخة الاحتياطية:\n• سجلات جديدة: " +
            plan.added +
            "\n• سجلات ستُحدَّث: " +
            plan.updated +
            "\n• بلا تغيير (تُتخطى): " +
            plan.unchanged +
            (plan.warnings.length ? "\n\nتنبيهات للمراجعة (لا تمنع الاستيراد):\n- " + plan.warnings.join("\n- ") : "") +
            "\n\nستُنزَّل نسخة احتياطية من بياناتك الحالية أولًا. هل تريد المتابعة؟",
        );
      /* شريط تقدم أعلى الشاشة بعدد الدفعات المحفوظة، ويختفي عند الانتهاء أو الفشل */
      const onProgress = (part, parts) => progress(part, parts, "جارٍ الاستيراد، لا تغلق الصفحة: دفعة " + part + " من " + parts);
      try {
        const result = await importBackup(JSON.parse(await file.text()), {
          confirm: async (plan) => {
            const ok = await confirm(plan);
            if (ok) progress(0.3, 10, "جارٍ تجهيز الاستيراد");
            return ok;
          },
          onProgress,
        });
        progress(0, 0);
        if (result.cancelled) return toast("أُلغي الاستيراد ولم يتغير شيء.", "success");
        if (!(result.added + result.updated)) return toast("النسخة مطابقة لبياناتك الحالية؛ لم يتغير شيء.", "success");
        toast(
          `تم استيراد النسخة بنجاح: ${result.added} سجل جديد و${result.updated} سجل محدث، وتخطّينا ${result.unchanged} سجلًا لم يتغير.`,
          "success",
        );
      } catch (error) {
        progress(0, 0);
        toast(
          "لم يكتمل الاستيراد وقد تكون بعض السجلات حُفظت. أعد استيراد الملف نفسه بعد معالجة السبب؛ الاستيراد يضيف أو يحدّث حسب المعرّف ولا ينشئ نسخًا مكررة." +
            (error?.message ? " التفاصيل: " + error.message : ""),
        );
      }
    }

    return { downloadBackup, importBackupFile, BackupReminder };
  };
})();
