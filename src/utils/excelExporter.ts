import * as XLSX from 'xlsx';

export const exportToExcel = (data: any[], fileName: string) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'البيانات');
  XLSX.writeFile(wb, `${fileName}_${Date.now()}.xlsx`);
};

export const exportWithCharts = (data: any[], chartData: any[], fileName: string) => {
  const wb = XLSX.utils.book_new();
  
  // Add main data sheet with formatting
  if (data && data.length > 0) {
    const ws1 = XLSX.utils.json_to_sheet(data);
    
    // Set column widths based on content
    const cols = Object.keys(data[0]).map(key => ({
      wch: Math.max(key.length, 15)
    }));
    ws1['!cols'] = cols;
    
    XLSX.utils.book_append_sheet(wb, ws1, 'البيانات الرئيسية');
  }
  
  // Add chart data sheet
  if (chartData && chartData.length > 0) {
    const ws2 = XLSX.utils.json_to_sheet(chartData);
    
    // Set column widths
    const cols2 = Object.keys(chartData[0]).map(key => ({
      wch: Math.max(key.length, 15)
    }));
    ws2['!cols'] = cols2;
    
    XLSX.utils.book_append_sheet(wb, ws2, 'بيانات الرسوم');
  }
  
  // Add summary sheet
  const summaryData = [
    { 'المعلومة': 'اسم التقرير', 'القيمة': fileName },
    { 'المعلومة': 'تاريخ الإنشاء', 'القيمة': new Date().toLocaleString('ar-EG') },
    { 'المعلومة': 'عدد الصفوف', 'القيمة': data.length },
    { 'المعلومة': 'عدد الأعمدة', 'القيمة': Object.keys(data[0] || {}).length },
    { 'المعلومة': 'عدد الرسوم', 'القيمة': chartData.length },
  ];
  const ws3 = XLSX.utils.json_to_sheet(summaryData);
  ws3['!cols'] = [{ wch: 20 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, ws3, 'ملخص');
  
  XLSX.writeFile(wb, `${fileName}_${Date.now()}.xlsx`);
};

export const exportMultiSheet = (sheets: { name: string; data: any[] }[], fileName: string) => {
  const wb = XLSX.utils.book_new();
  
  sheets.forEach(sheet => {
    if (sheet.data && sheet.data.length > 0) {
      const ws = XLSX.utils.json_to_sheet(sheet.data);
      
      // Set column widths
      const cols = Object.keys(sheet.data[0]).map(key => ({
        wch: Math.max(key.length, 15)
      }));
      ws['!cols'] = cols;
      
      XLSX.utils.book_append_sheet(wb, ws, sheet.name.substring(0, 31)); // Excel sheet name limit
    }
  });
  
  XLSX.writeFile(wb, `${fileName}_${Date.now()}.xlsx`);
};

export const exportProcessedData = async (
  datasetId: string,
  fileName: string,
  supabase: any
) => {
  try {
    const { data: results } = await supabase
      .from('analysis_results')
      .select('*')
      .eq('dataset_id', datasetId)
      .order('created_at', { ascending: false });

    if (results && results.length > 0) {
      const formattedData = results.map((result: any) => ({
        'نوع التحليل': result.analysis_type,
        'التاريخ': new Date(result.created_at).toLocaleString('ar-EG'),
        'النتائج': JSON.stringify(result.results, null, 2),
      }));

      exportToExcel(formattedData, fileName);
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    throw error;
  }
};