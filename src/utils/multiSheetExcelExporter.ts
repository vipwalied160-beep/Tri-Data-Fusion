import * as XLSX from 'xlsx';

interface ProcessingStage {
  name: string;
  data: any[];
  changes?: string[];
  stats?: any;
}

// Helper for RTL and Auto-width
const setSheetRTL = (ws: XLSX.WorkSheet) => {
  if (!ws['!views']) ws['!views'] = [];
  ws['!views'].push({ rightToLeft: true });
};

const setColumnWidths = (ws: any, data: any[]) => {
  if (!data || data.length === 0) return;
  const colWidths = Object.keys(data[0]).map(key => {
    const maxLen = Math.max(
      String(key).length,
      ...data.slice(0, 100).map(row => String(row[key] || '').length) // Sample first 100 rows for speed
    );
    return { wch: Math.min(maxLen + 5, 60) };
  });
  ws['!cols'] = colWidths;
};

export const exportMultiSheetExcel = (
  originalData: any[],
  stages: ProcessingStage[],
  fileName: string
) => {
  const wb = XLSX.utils.book_new();
  if (!wb.Workbook) wb.Workbook = {};
  wb.Workbook.Views = [{ RTL: true }];

  // Sheet 1: البيانات الأصلية
  const ws1 = XLSX.utils.json_to_sheet(originalData);
  setSheetRTL(ws1);
  setColumnWidths(ws1, originalData);
  XLSX.utils.book_append_sheet(wb, ws1, 'البيانات الأصلية');

  // إضافة كل مرحلة كـ sheet منفصل
  stages.forEach((stage, index) => {
    const ws = XLSX.utils.json_to_sheet(stage.data);
    setSheetRTL(ws);
    setColumnWidths(ws, stage.data);
    
    // إضافة تنسيق للخلايا المتغيرة (تظليل أصفر)
    if (stage.changes && stage.changes.length > 0) {
      // يمكن إضافة منطق لتحديد الخلايا المتغيرة وتظليلها
      // هذا يتطلب مكتبة إضافية أو تنسيق يدوي
    }
    
    XLSX.utils.book_append_sheet(wb, ws, stage.name);
  });

  // Sheet النهائي: ملخص الفروق
  const summaryData = stages.map((stage, index) => ({
    'المرحلة': stage.name,
    'عدد الصفوف': stage.data.length,
    'التغييرات': stage.changes?.join(', ') || 'لا يوجد',
    'الإحصائيات': JSON.stringify(stage.stats || {})
  }));
  
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  setSheetRTL(wsSummary);
  setColumnWidths(wsSummary, summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'ملخص الفروق');

  // تصدير الملف
  XLSX.writeFile(wb, `${fileName}_MultiStage_${Date.now()}.xlsx`);
};

export const exportWithComparison = (
  originalData: any[],
  cleanedData: any[],
  analyzedData: any[],
  fileName: string
) => {
  const wb = XLSX.utils.book_new();
  if (!wb.Workbook) wb.Workbook = {};
  wb.Workbook.Views = [{ RTL: true }];

  // Sheet 1: Original
  const ws1 = XLSX.utils.json_to_sheet(originalData);
  setSheetRTL(ws1);
  setColumnWidths(ws1, originalData);
  XLSX.utils.book_append_sheet(wb, ws1, 'Original');

  // Sheet 2: After Engineering (مع تظليل التغييرات)
  const ws2 = XLSX.utils.json_to_sheet(cleanedData);
  setSheetRTL(ws2);
  setColumnWidths(ws2, cleanedData);
  XLSX.utils.book_append_sheet(wb, ws2, 'After Engineering');

  // Sheet 3: After Analytics (مع عمود Change %)
  const analyticsWithChange = analyzedData.map((row, idx) => {
    const originalRow = cleanedData[idx] || {};
    const changes: any = {};
    
    Object.keys(row).forEach(key => {
      if (typeof row[key] === 'number' && typeof originalRow[key] === 'number') {
        const changePercent = ((row[key] - originalRow[key]) / originalRow[key] * 100).toFixed(2);
        changes[`${key}_Change%`] = changePercent + '%';
      }
    });
    
    return { ...row, ...changes };
  });
  
  const ws3 = XLSX.utils.json_to_sheet(analyticsWithChange);
  setSheetRTL(ws3);
  setColumnWidths(ws3, analyticsWithChange);
  XLSX.utils.book_append_sheet(wb, ws3, 'After Analytics');

  // Sheet 4: Summary
  const summary = [
    {
      'المرحلة': 'البيانات الأصلية',
      'عدد الصفوف': originalData.length,
      'عدد الأعمدة': Object.keys(originalData[0] || {}).length,
      'التغييرات': 'البيانات كما تم رفعها'
    },
    {
      'المرحلة': 'بعد الهندسة',
      'عدد الصفوف': cleanedData.length,
      'عدد الأعمدة': Object.keys(cleanedData[0] || {}).length,
      'التغييرات': `تم تنظيف ${originalData.length - cleanedData.length} صف`
    },
    {
      'المرحلة': 'بعد التحليل',
      'عدد الصفوف': analyzedData.length,
      'عدد الأعمدة': Object.keys(analyzedData[0] || {}).length,
      'التغييرات': 'تم إضافة KPIs وتحليلات'
    },
  ];
  
  const ws5 = XLSX.utils.json_to_sheet(summary);
  setSheetRTL(ws5);
  setColumnWidths(ws5, summary);
  XLSX.utils.book_append_sheet(wb, ws5, 'Summary');

  XLSX.writeFile(wb, `${fileName}_Complete_${Date.now()}.xlsx`);
};

export const exportProfessionalReport = (
  mainData: any[],
  stats: any[],
  charts: { name: string; data: any[] }[],
  fileName: string
) => {
  const wb = XLSX.utils.book_new();
  if (!wb.Workbook) wb.Workbook = {};
  wb.Workbook.Views = [{ RTL: true }];

  // 1. Summary Dashboard Sheet
  const summaryRows = [
    { 'المقياس': 'عدد السجلات', 'القيمة': mainData.length },
    { 'المقياس': 'عدد الأعمدة', 'القيمة': Object.keys(mainData[0] || {}).length },
    { 'المقياس': 'تاريخ التقرير', 'القيمة': new Date().toLocaleDateString('ar-EG') },
    {}, // Empty row
    { 'المقياس': '--- ملخص الإحصائيات ---', 'القيمة': '' },
    ...stats.map(s => ({ 'المقياس': s['اسم العمود'] || s['المتغير'], 'القيمة': s['المتوسط'] || s['الدقة %'] || '-' }))
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  setSheetRTL(wsSummary);
  setColumnWidths(wsSummary, summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'لوحة المعلومات');

  // 2. Main Data
  const wsData = XLSX.utils.json_to_sheet(mainData.slice(0, 10000)); // Limit rows for performance
  setSheetRTL(wsData);
  setColumnWidths(wsData, mainData);
  XLSX.utils.book_append_sheet(wb, wsData, 'البيانات التفصيلية');

  // 3. Statistics
  if (stats.length > 0) {
    const wsStats = XLSX.utils.json_to_sheet(stats);
    setSheetRTL(wsStats);
    setColumnWidths(wsStats, stats);
    XLSX.utils.book_append_sheet(wb, wsStats, 'الإحصائيات الكاملة');
  }

  // 4. Charts Data (Separate sheets for easy charting)
  charts.forEach(chart => {
    if (chart.data && chart.data.length > 0) {
      const wsChart = XLSX.utils.json_to_sheet(chart.data);
      setSheetRTL(wsChart);
      setColumnWidths(wsChart, chart.data);
      XLSX.utils.book_append_sheet(wb, wsChart, `رسم - ${chart.name}`);
    }
  });

  XLSX.writeFile(wb, `${fileName}_Professional_Report.xlsx`);
};
