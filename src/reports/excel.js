/* ملفات Excel: تحميل المكتبة عند الحاجة، وتنزيل الملفات، وتقرير Excel (ملخص). */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.excel = ({ FD, toast }) => {
    const { today, excelDate } = FD.dates;
    const { customerOutstanding, projectPayments, projectCost, countedIncome } = FD.projects;

    /* الأرصدة نفسها المعروضة في بطاقات العملاء والموردين: السالب رصيد له (العميل) أو لنا (المورد) */
    const supplierNet = (supplier, invoices) => {
      const statement = FD.suppliers.supplierStatement(supplier, invoices);
      return FD.money.round3(statement.owed - statement.credit);
    };

    function loadXlsx() {
      if (window.XLSX) return Promise.resolve(window.XLSX);
      if (!window.__factoryXlsxPromise) {
        window.__factoryXlsxPromise = new Promise((res, rej) => {
          const script = document.createElement("script");
          script.src = "vendor/xlsx-0.18.5.full.min.js";
          script.onload = () => res(window.XLSX);
          script.onerror = () => {
            window.__factoryXlsxPromise = null;
            rej(new Error("XLSX unavailable"));
          };
          document.head.appendChild(script);
        });
      }
      return window.__factoryXlsxPromise;
    }

    function downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    }

    async function exportSummaryExcel(downloadsNs, data) {
      let XLSX;
      try {
        XLSX = await loadXlsx();
        if (!XLSX) throw new Error("XLSX unavailable");
      } catch {
        toast("تعذر تحميل مكتبة التصدير، تحقق من الاتصال ثم حاول مجددًا.");
        return;
      }
      const workbook = XLSX.utils.book_new(),
        sheets = {
          المشاريع: data.projects.map((project) => ({
            الزبون: project.customerName,
            الهاتف: project.phone,
            الموقع: project.location,
            النوع: project.productType,
            الحالة: project.status,
            "تاريخ الإنشاء": excelDate(project.dateCreated),
            "تاريخ الإكمال": excelDate(project.completedAt),
            "رقم الفاتورة": FD.invoiceNumber.formatInvoiceNumber(project.invoiceSerial),
            الإجمالي: projectCost(project),
            ملاحظات: project.notes,
          })),
          "بضاعة المشاريع": data.projects.flatMap((project) =>
            (project.items || []).map((item) => ({
              الزبون: project.customerName,
              الاتجاه: item.direction,
              المادة: item.name,
              الكمية: item.quantity,
              الوحدة: item.unit,
              التاريخ: excelDate(item.date),
            })),
          ),
          "مكاييل المشاريع": data.projects.flatMap((project) =>
            (project.measurements || []).flatMap((measure) =>
              (measure.entries || []).map((entry) => ({
                الزبون: project.customerName,
                العامل: measure.workerName,
                التاريخ: excelDate(measure.date),
                البند: entry.label,
                الكمية: entry.quantity,
                السعر: entry.unitPrice,
                المجموع: entry.total,
              })),
            ),
          ),
          الفواتير: data.invoices.map((invoice) => {
            return {
              "رقم الفاتورة": invoice.invoiceNumber || "",
              النوع: invoice.type,
              المورد: invoice.supplierName || "",
              "الإجمالي قبل الخصم": invoice.grossAmount ?? Number(invoice.amount || 0) + Number(invoice.discountAmount || 0),
              الخصم: invoice.discountAmount || 0,
              "الصافي المستحق": invoice.amount,
              التاريخ: excelDate(invoice.date),
              الوصف: invoice.description,
            };
          }),
          المصاريف: data.expenses.map((expense) => ({
            النوع: expense.type,
            المبلغ: expense.amount,
            التاريخ: excelDate(expense.date),
            الوصف: expense.description,
          })),
          الواردات: countedIncome(data.projects, data.income).map((item) => {
            return {
              الزبون: item.customerName,
              المشروع: data.projects.find((project) => project.id === item.projectId)?.customerName || "",
              "معرف المشروع": item.projectId || "",
              المبلغ: item.amount,
              التاريخ: excelDate(item.date),
              الوصف: item.description,
            };
          }),
          "دفعات المشاريع": Array.from(
            new Map(
              data.projects.flatMap((project) =>
                projectPayments(project, data.income).map((item) => [
                  item.paymentId || item.id,
                  {
                    الزبون: project.customerName,
                    "معرف المشروع": project.id,
                    "تاريخ الدفعة": excelDate(item.date),
                    المبلغ: item.amount,
                    "وصف الدفعة": item.description || "",
                  },
                ]),
              ),
            ).values(),
          ),
          المخزون: data.inventory.map((stock) => ({
            المادة: stock.name,
            الكمية: stock.quantity,
            الوحدة: stock.unit,
            "حد التنبيه": stock.minThreshold,
          })),
          العملاء: data.customers.map((customer) => ({
            الاسم: customer.name,
            الهاتف: customer.phone,
            "المستحق عليه": customerOutstanding(customer, data.projects, data.income).total,
            ملاحظات: customer.notes,
          })),
          العمال: data.workers.map((worker) => ({
            الاسم: worker.name,
            الهاتف: worker.phone,
            الرصيد: FD.workers.workerBalance(worker),
            ملاحظات: worker.notes,
          })),
          الموردون: data.suppliers.map((supplier) => ({
            الاسم: supplier.name,
            الهاتف: supplier.phone,
            "المستحق له": supplierNet(supplier, data.invoices),
            ملاحظات: supplier.notes,
          })),
          الحضور: data.attendance.map((mark) => ({ العامل: mark.workerName, التاريخ: excelDate(mark.date), الحالة: mark.status })),
          "سجلي الشخصي": data.personalLog.map((item) => ({
            النوع: item.type,
            المبلغ: item.amount,
            التاريخ: excelDate(item.date),
            الوصف: item.description,
          })),
        };
      Object.entries(sheets).forEach(([sheetName, rows]) => {
        const sheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "لا توجد بيانات": "" }]);
        XLSX.utils.book_append_sheet(workbook, sheet, sheetName.slice(0, 31));
      });
      const bytes = XLSX.write(workbook, { type: "array", bookType: "xlsx" }),
        blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
        filename = "تقرير-المصنع-ملخص-" + today() + ".xlsx";
      if (downloadsNs)
        try {
          await downloadsNs.save({ filename, data: blob });
        } catch (error) {
          console.error("export failed", error);
        }
      else downloadBlob(blob, filename);
    }

    return { loadXlsx, downloadBlob, exportSummaryExcel };
  };
})();
