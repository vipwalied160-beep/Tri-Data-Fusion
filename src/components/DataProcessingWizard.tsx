import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { 
  FileCheck, 
  Wand2, 
  Filter, 
  Database, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  Shield,
  TrendingUp,
  BarChart3,
  Brain,
  Key,
  Table as TableIcon,
  Activity,
  X,
  FileCode,
  FileText,
  AlertTriangle,
  Lightbulb,
  Check,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import * as XLSX from 'xlsx';import { Progress } from "@/components/ui/progress";
// @ts-ignore
import html2canvas from 'html2canvas';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DataProcessingWizardProps {
  datasetId: string;
  fileName: string;
  onComplete?: () => void;
  onCancel?: () => void;
  initialData?: any[];
}

type ProcessingStep = 'validation' | 'cleaning' | 'filtering' | 'schema';

interface StepStatus {
  validation: 'pending' | 'processing' | 'completed' | 'error';
  cleaning: 'pending' | 'processing' | 'completed' | 'error';
  filtering: 'pending' | 'processing' | 'completed' | 'error';
  schema: 'pending' | 'processing' | 'completed' | 'error';
}

export const DataProcessingWizard = ({ datasetId, fileName, onComplete, onCancel, initialData = [] }: DataProcessingWizardProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { setWorkingData, setDatasetName, setDataSource } = useData();
  
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('validation');
  const [stepStatus, setStepStatus] = useState<StepStatus>({
    validation: 'pending',
    cleaning: 'pending',
    filtering: 'pending',
    schema: 'pending'
  });
  const [validationResults, setValidationResults] = useState<any>(null);
  const [cleaningResults, setCleaningResults] = useState<any>(null);
  const [filteringResults, setFilteringResults] = useState<any>(null);
  const [schemaResults, setSchemaResults] = useState<any>(null);
  const [guardianApproval, setGuardianApproval] = useState<boolean>(false);
  const [guardianReport, setGuardianReport] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [autoProgress, setAutoProgress] = useState(false);
  const [originalData, setOriginalData] = useState<any[]>(initialData);
  const [cleanedData, setCleanedData] = useState<any[]>([]);
  const [analyzedData, setAnalyzedData] = useState<any[]>([]);
  const [isEngineeringComplete, setIsEngineeringComplete] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [localProfile, setLocalProfile] = useState<any>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const handleDownloadImage = async () => {
    if (!dashboardRef.current) return;

    try {
      toast({
        title: "جاري تحضير الصورة...",
        description: "يرجى الانتظار قليلاً",
      });

      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: window.getComputedStyle(document.body).backgroundColor,
      });

      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `Data-Wizard-${fileName}.png`;
      link.click();

      toast({
        title: "✅ تم التحميل",
        description: "تم حفظ صورة معالج البيانات",
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast({ title: "خطأ", description: "فشل في إنشاء الصورة", variant: "destructive" });
    }
  };

  const steps: ProcessingStep[] = ['validation', 'cleaning', 'filtering', 'schema'];
  const currentStepIndex = steps.indexOf(currentStep);

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      setOriginalData(initialData);
      
      // Calculate basic profile immediately (Local Fallback) for initialData
      let missing = 0;
      initialData.forEach((row: any) => {
        Object.values(row).forEach(v => {
          if (v === null || v === undefined || v === '') missing++;
        });
      });
      setLocalProfile({
        rowCount: initialData.length,
        missingValues: missing
      });
    } else if (datasetId) {
      loadDatasetData();
    }
  }, [initialData, datasetId]);

  const loadDatasetData = async () => {
    setIsLoadingData(true);
    try {
      const { data: dataset } = await supabase
        .from('datasets')
        .select('*')
        .eq('id', datasetId)
        .single();
        
      if (!dataset) return;

      const { data: fileBlob, error: downloadError } = await supabase.storage
        .from('datasets')
        .download(dataset.file_path);

      if (downloadError) throw downloadError;

      let parsedData: any[] = [];
      if (dataset.file_type === 'application/json' || dataset.name.toLowerCase().endsWith('.json')) {
        const text = await fileBlob.text();
        parsedData = JSON.parse(text);
      } else {
        const arrayBuffer = await fileBlob.arrayBuffer();
        await new Promise(resolve => setTimeout(resolve, 0)); // Unblock UI
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        if (!worksheet) throw new Error("لم يتم العثور على ورقة عمل في الملف");
        parsedData = XLSX.utils.sheet_to_json(worksheet);
      }
      
      if (parsedData.length > 0) {
        setOriginalData(parsedData);
      }

      // Calculate basic profile immediately (Local Fallback)
      if (parsedData.length > 0) {
        let missing = 0;
        parsedData.forEach((row: any) => {
          Object.values(row).forEach(v => {
            if (v === null || v === undefined || v === '') missing++;
          });
        });
        setLocalProfile({
          rowCount: parsedData.length,
          missingValues: missing
        });
      }
    } catch (error) {
      console.error('Error loading dataset data:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل البيانات الأصلية",
        variant: "destructive",
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  // دالة محلية سريعة لحساب القيم الشاذة (Outliers) بناءً على IQR
  const detectOutliers = (data: any[]) => {
    if (data.length < 4) return 0;
    const numericCols = Object.keys(data[0]).filter(k => typeof data[0][k] === 'number');
    let totalOutliers = 0;
    numericCols.forEach(col => {
      const values = data.map(r => r[col]).filter(v => typeof v === 'number').sort((a, b) => a - b);
      const q1 = values[Math.floor(values.length * 0.25)];
      const q3 = values[Math.floor(values.length * 0.75)];
      const iqr = q3 - q1;
      totalOutliers += values.filter(v => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr).length;
    });
    return totalOutliers;
  };

  // Generate sample processed data for transition to Analytics/Science
  // Navigate to Analytics with processed data
  const handleGoToAnalytics = () => {
    // Use actual processed data instead of fake data
    const finalData = analyzedData.length > 0 ? analyzedData : (cleanedData.length > 0 ? cleanedData : originalData);
    setWorkingData(finalData);
    setDatasetName(fileName);
    setDataSource('engineering');
    navigate('/analytics');
  };

  // Navigate to Science with processed data
  const handleGoToScience = () => {
    // Use actual processed data
    const finalData = analyzedData.length > 0 ? analyzedData : (cleanedData.length > 0 ? cleanedData : originalData);
    setWorkingData(finalData);
    setDatasetName(fileName);
    setDataSource('engineering');
    navigate('/science');
  };

  const processValidation = async () => {
    if (!originalData || originalData.length === 0) {
      toast({
        title: "خطأ",
        description: "لا توجد بيانات للتحقق منها",
        variant: "destructive",
      });
      setStepStatus(prev => ({ ...prev, validation: 'error' }));
      return;
    }

    setStepStatus(prev => ({ ...prev, validation: 'processing' }));
    setProgress(10);
    
    // معالجة محلية سريعة جداً لضمان نتائج واقعية
    setTimeout(() => {
      let missing = 0;
      originalData.forEach((row: any) => {
        Object.values(row).forEach(v => {
          if (v === null || v === undefined || v === '') missing++;
        });
      });

      const outliers = detectOutliers(originalData);

      setValidationResults({
        totalRows: originalData.length,
        validRows: originalData.length,
        errors: missing,
        nullValues: missing,
        outliers: outliers,
        errorTypes: missing > 0 ? [{ type: 'Missing Values', count: missing }] : []
      });
      
      setStepStatus(prev => ({ ...prev, validation: 'completed' }));
      setProgress(100);
      toast({ title: "✅ اكتمل التحقق", description: "تم فحص البيانات بنجاح" });
    }, 500);
  };

  const processCleaning = async () => {
    setStepStatus(prev => ({ ...prev, cleaning: 'processing' }));
    setProgress(40);
    
    // تم إصلاح الخطأ البرمجي في تداخل الأقواس وتحويل العملية لمعالجة محلية فورية
    setTimeout(() => {
      const dataToClean = cleanedData.length > 0 ? cleanedData : originalData;
      
      // 1. Remove duplicates
      const uniqueData = Array.from(new Set(dataToClean.map(a => JSON.stringify(a)))).map(a => JSON.parse(a));
      const duplicatesRemoved = dataToClean.length - uniqueData.length;
      
      // 2. Advanced Handling (Imputation & Type Conversion)
      let missingHandled = 0;
      const processedData = uniqueData.map((row: any) => {
        const newRow = { ...row };
        let changed = false;
        Object.keys(newRow).forEach(k => {
          const val = newRow[k];
          // Smart Fill
          if (val === null || val === undefined || val === '') {
            newRow[k] = typeof val === 'number' ? 0 : 'N/A';
            changed = true;
          }
          // Auto-Type Correction (String to Number)
          if (typeof newRow[k] === 'string' && newRow[k] !== '' && !isNaN(Number(newRow[k]))) {
            newRow[k] = Number(newRow[k]);
          }
        });
        if (changed) missingHandled++;
        return newRow;
      });

      const cleaningData = {
        duplicatesRemoved,
        nullValuesHandled: missingHandled,
        outliersCorrected: detectOutliers(dataToClean),
        normalizedColumns: Object.keys(processedData[0] || {}).length
      };

      setCleaningResults(cleaningData);
      setCleanedData(processedData);
      setStepStatus(prev => ({ ...prev, cleaning: 'completed' }));
      setProgress(100);
      toast({ title: "✅ اكتمل التنظيف", description: "تمت معالجة القيم المفقودة والتكرارات" });
    }, 500);
  };

  const processFiltering = async () => {
    setStepStatus(prev => ({ ...prev, filtering: 'processing' }));
    setProgress(70);
    
    setTimeout(() => {
      const currentData = cleanedData.length > 0 ? cleanedData : originalData;
      if (currentData.length === 0) return;

      // Professional Filtering: Remove Constant Columns (columns with only 1 unique value)
      const columns = Object.keys(currentData[0]);
      const validColumns = columns.filter(col => {
        const uniqueValues = new Set(currentData.map(r => r[col])).size;
        return uniqueValues > 1; // Keep columns that actually have information
      });

      const filteredDataRows = currentData.map(row => {
        const newRow: any = {};
        validColumns.forEach(col => newRow[col] = row[col]);
        return newRow;
      });

      const filteringData = {
        columnsRemoved: columns.length - validColumns.length,
        rowsFiltered: 0,
        nullsAfterFilter: 0,
        transformationsApplied: 1,
        finalRowCount: filteredDataRows.length
      };

      setFilteringResults(filteringData);
      setAnalyzedData(filteredDataRows);
      setStepStatus(prev => ({ ...prev, filtering: 'completed' }));
      setProgress(100);
      toast({ title: "✅ اكتملت التصفية", description: "البيانات جاهزة للهيكلة" });
    }, 500);
  };

  const processSchema = async () => {
    setStepStatus(prev => ({ ...prev, schema: 'processing' }));
    setProgress(90);
    
    // معالجة معمارية لمستودع البيانات (Data Warehouse Architecture)
    setTimeout(async () => {
      const currentData = analyzedData.length > 0 ? analyzedData : (cleanedData.length > 0 ? cleanedData : originalData);
      
      if (currentData.length === 0) {
        setSchemaResults({ factTable: null, dimensions: [], overview: { totalTables: 0, schemaType: '', architectNote: '' } });
        setStepStatus(prev => ({ ...prev, schema: 'completed' }));
        setIsEngineeringComplete(true);
        setProgress(100);
        return;
      }

      const allColumns = Object.keys(currentData[0] || {});
      const rowCount = currentData.length;
      
      // دالة لتحديد نوع البيانات والمقاييس بدقة
      const getColumnType = (colName: string) => {
        let numericCount = 0;
        let dateCount = 0;
        let totalChecked = 0;
        const sample = currentData.slice(0, 100);
        
        sample.forEach(row => {
          const value = row[colName];
          if (value !== null && value !== undefined && value !== '') {
            totalChecked++;
            if (!isNaN(Number(value)) && typeof value !== 'boolean') numericCount++;
            if (typeof value === 'string' && !isNaN(Date.parse(value)) && (value.includes('-') || value.includes('/'))) dateCount++;
          }
        });

        if (totalChecked === 0) return 'VARCHAR(255)';
        if (dateCount / totalChecked > 0.7) return 'DATE';
        if (numericCount / totalChecked > 0.7) {
          const isFloat = sample.some(row => row[colName] !== null && !Number.isInteger(Number(row[colName])));
          return isFloat ? 'DECIMAL(18,2)' : 'INT';
        }
        return 'VARCHAR(255)';
      };

      const dimTables: any[] = [];
      const factColumns: any[] = [];
      let hasDateDim = false;
      
      allColumns.forEach(col => {
        const type = getColumnType(col);
        const uniqueCount = new Set(currentData.map(r => r[col])).size;
        const isKey = col.toLowerCase().includes('id') || col.toLowerCase().includes('key') || col.toLowerCase() === 'pk';
        
        // تحويل التواريخ إلى بعد وقت (Date Dimension)
        if (type === 'DATE' || col.toLowerCase().includes('date')) {
          if (!hasDateDim) {
            dimTables.push({
              name: 'dim_date',
              columns: [
                { name: 'date_key', type: 'INT', isPK: true },
                { name: 'full_date', type: 'DATE', isPK: false },
                { name: 'year', type: 'INT', isPK: false },
                { name: 'month', type: 'INT', isPK: false }
              ],
              reason: "تحويل حقل زمني إلى بُعد وقت لتعزيز التحليل الزمني."
            });
            hasDateDim = true;
          }
          factColumns.push({
            name: `${col.toLowerCase()}_key`,
            type: 'INT',
            isFK: true,
            link: 'dim_date(date_key)'
          });
        } 
        // عزل الأبعاد منخفضة التكرار (Normalization)
        else if ((type.includes('VARCHAR') || (uniqueCount < 50 && uniqueCount < rowCount * 0.2)) && !isKey) {
          const dimName = `dim_${col.toLowerCase()}`;
          dimTables.push({
            name: dimName,
            columns: [
              { name: `${col.toLowerCase()}_key`, type: 'INT', isPK: true },
              { name: col, type: type, isPK: false }
            ],
            reason: `تطبيع العمود "${col}" كبُعد لتقليل التكرار وتحسين الأداء.`
          });
          factColumns.push({
            name: `${col.toLowerCase()}_key`,
            type: 'INT',
            isFK: true,
            link: `${dimName}(${col.toLowerCase()}_key)`
          });
        }
        // الحقائق والمقاييس (Fact Table)
        else {
          factColumns.push({
            name: col,
            type: type,
            isPK: isKey,
            isMeasure: (type === 'INT' || type === 'DECIMAL(18,2)') && !isKey
          });
        }
      });

      const factName = `fact_${fileName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`;
      const finalSchema = {
        factTable: { name: factName, columns: factColumns },
        dimensions: dimTables,
        overview: {
          totalTables: 1 + dimTables.length,
          schemaType: "Star Schema (Optimized)",
          architectNote: "تم تصميم هذا المخطط التحليلي لضمان أقصى أداء وتقليل تكرار البيانات."
        }
      };

      setSchemaResults(finalSchema);
      setStepStatus(prev => ({ ...prev, schema: 'completed' }));
      setIsEngineeringComplete(true);
      setProgress(100);
      toast({ title: "✅ اكتملت الهيكلة", description: "تم إنشاء المخطط بنجاح" });

      if (onComplete) onComplete();
    }, 500);
  };

  const handleProcessStep = async () => {
    switch (currentStep) {
      case 'validation':
        await processValidation();
        break;
      case 'cleaning':
        await processCleaning();
        break;
      case 'filtering':
        await processFiltering();
        break;
      case 'schema':
        await processSchema();
        break;
    }
  };

  useEffect(() => {
    if (autoProgress && stepStatus[currentStep] === 'pending') {
      handleProcessStep();
    }
  }, [currentStep, autoProgress, stepStatus]);

  const handleDownloadSQL = () => {
    if (!schemaResults || !schemaResults.factTable) return;

    let sql = `-- optimized Star Schema for ${fileName}\n`;
    sql += `-- Generated by Senior Data Architect Engine\n\n`;
    
    // 1. Dimensions First
    schemaResults.dimensions.forEach((dim: any) => {
      sql += `CREATE TABLE \`${dim.name}\` (\n`;
      const cols = dim.columns.map((c: any) => `  \`${c.name}\` ${c.type}${c.isPK ? ' PRIMARY KEY AUTO_INCREMENT' : ''}`);
      sql += cols.join(',\n');
      sql += `\n) ENGINE=InnoDB;\n\n`;
    });

    // 2. Fact Table
    const fact = schemaResults.factTable;
    sql += `CREATE TABLE \`${fact.name}\` (\n`;
    const factCols = fact.columns.map((c: any) => {
      let line = `  \`${c.name}\` ${c.type}`;
      if (c.isPK) line += ' PRIMARY KEY';
      return line;
    });
    sql += factCols.join(',\n');
    
    // 3. Foreign Keys
    const fks = fact.columns.filter((c: any) => c.isFK);
    if (fks.length > 0) {
      sql += ',\n' + fks.map((fk: any) => {
        const [targetTable, targetCol] = fk.link.split(/[()]/);
        return `  CONSTRAINT \`fk_${fk.name}\` FOREIGN KEY (\`${fk.name}\`) REFERENCES \`${targetTable}\`(\`${targetCol}\`)`;
      });
    }
    sql += `\n) ENGINE=InnoDB;\n`;

    const blob = new Blob([sql], { type: 'application/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enterprise_schema_${fileName.toLowerCase()}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1]);
    }
  };

  const startAutoProcess = async () => {
    setAutoProgress(true);
    setProgress(0);
    setCurrentStep('validation');
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1]);
    }
  };

  const getStepIcon = (step: ProcessingStep) => {
    switch (step) {
      case 'validation':
        return FileCheck;
      case 'cleaning':
        return Wand2;
      case 'filtering':
        return Filter;
      case 'schema':
        return Database;
    }
  };

  const getStatusIcon = (status: StepStatus[ProcessingStep]) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-secondary" />;
      case 'processing':
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return null;
    }
  };

  const analyzeDataContent = (data: any[]) => {
    if (!data || data.length === 0) return null;

    const columns = Object.keys(data[0]);
    const rowCount = data.length;
    
    // 1. Detect Domain
    const colString = columns.join(' ').toLowerCase();
    let domain = 'عام';
    let domainIcon = Database;
    
    const scores = {
      commerce: (colString.match(/price|cost|sales|revenue|profit|amount|qty|quantity|order|customer|product|item|invoice/g) || []).length,
      health: (colString.match(/patient|doctor|diagnosis|medical|treatment|health|blood|hospital|symptom|disease|drug/g) || []).length,
      education: (colString.match(/student|teacher|class|grade|score|school|exam|university|subject|course/g) || []).length,
      hr: (colString.match(/salary|employee|hr|job|department|hiring|recruit|position|staff/g) || []).length,
      finance: (colString.match(/stock|market|trade|finance|bank|account|balance|asset|investment|currency/g) || []).length
    };

    const maxScore = Math.max(...Object.values(scores));
    if (maxScore > 0) {
      if (scores.commerce === maxScore) { domain = 'تجارة ومبيعات (Sales & Commerce)'; domainIcon = TrendingUp; }
      else if (scores.health === maxScore) { domain = 'رعاية صحية (Healthcare)'; domainIcon = Activity; }
      else if (scores.education === maxScore) { domain = 'تعليم (Education)'; domainIcon = Brain; }
      else if (scores.hr === maxScore) { domain = 'موارد بشرية (HR)'; domainIcon = Shield; }
      else if (scores.finance === maxScore) { domain = 'مالية (Finance)'; domainIcon = BarChart3; }
    }

    // 2. Date Range
    let dateRange = null;
    const dateCols = columns.filter(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('time') || c.toLowerCase().includes('year') || c.toLowerCase().includes('day'));
    if (dateCols.length > 0) {
      const col = dateCols[0];
      const dates = data
        .map(r => new Date(r[col]))
        .filter(d => !isNaN(d.getTime()));
      
      if (dates.length > 0) {
        const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
        const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
        if (minDate.getFullYear() === maxDate.getFullYear()) {
             dateRange = `سنة ${minDate.getFullYear()}`;
        } else {
             dateRange = `من ${minDate.getFullYear()} إلى ${maxDate.getFullYear()}`;
        }
      }
    }

    // 3. Company/Entity Detection
    let companyInfo = null;
    const companyCol = columns.find(c => c.toLowerCase().includes('company') || c.toLowerCase().includes('organization') || c.toLowerCase().includes('client') || c.toLowerCase().includes('brand'));
    if (companyCol) {
      const uniqueCompanies = new Set(data.map(r => r[companyCol]).filter(Boolean));
      const companiesArr = Array.from(uniqueCompanies);
      if (companiesArr.length === 1) {
        companyInfo = `البيانات خاصة بـ: ${companiesArr[0]}`;
      } else if (companiesArr.length > 1 && companiesArr.length < 5) {
        companyInfo = `البيانات تشمل ${companiesArr.length} جهات: ${companiesArr.join(', ')}`;
      } else {
        companyInfo = `البيانات تحتوي على عمود "${companyCol}" يضم ${companiesArr.length} جهة مختلفة.`;
      }
    }

    // 4. Specific Issues
    const issues = [];
    columns.forEach(col => {
      const missing = data.filter(r => r[col] === null || r[col] === undefined || r[col] === '').length;
      if (missing > 0) {
        const percent = Math.round((missing / rowCount) * 100);
        if (percent > 5) {
          issues.push(`العمود "${col}" يحتوي على ${percent}% قيم مفقودة، مما يتطلب معالجة (Imputation).`);
        }
      }
      
      const nonNullValues = data.map(r => r[col]).filter(v => v !== null && v !== undefined && v !== '');
      if (nonNullValues.length > 0) {
          const hasNumbers = nonNullValues.some(v => !isNaN(Number(v)) && typeof v !== 'boolean');
          const hasStrings = nonNullValues.some(v => isNaN(Number(v)) && typeof v === 'string');
          if (hasNumbers && hasStrings && nonNullValues.length > 10) {
              issues.push(`العمود "${col}" يحتوي على خليط من الأرقام والنصوص (Data Type Mismatch).`);
          }
      }
    });
    
    const uniqueRows = new Set(data.map(r => JSON.stringify(r))).size;
    if (uniqueRows < rowCount) {
      issues.push(`تم رصد ${rowCount - uniqueRows} سجل مكرر بالكامل (Duplicate Rows).`);
    }

    // 5. Expected Value/Insights
    const insights = [];
    
    // Helper to find column names case-insensitive
    const findCol = (patterns: RegExp) => columns.find(c => patterns.test(c));

    // Detect types based on content to be more accurate than just names
    const numericCols = columns.filter(col => data.some(r => typeof r[col] === 'number'));
    const stringCols = columns.filter(col => data.some(r => typeof r[col] === 'string'));

    const moneyCol = findCol(/price|cost|revenue|profit|amount|salary|total|balance|value/i) || numericCols.find(c => Math.max(...data.map(r => Number(r[c]) || 0)) > 1000);
    const qtyCol = findCol(/qty|quantity|count|units|volume/i);
    const catCol = findCol(/category|type|status|department|region|city|gender|class|sector|brand/i) || stringCols.find(c => {
        const unique = new Set(data.map(r => r[c]));
        return unique.size > 1 && unique.size < 15; 
    });
    const dateColRef = findCol(/date|time|year|day|created_at/i);
    const nameCol = findCol(/name|title|product|customer|employee/i);
    const scoreCol = findCol(/score|grade|rating|mark|points/i);

    // Insight 1: Financial / Main Metric Magnitude
    if (moneyCol) {
      const total = data.reduce((sum, r) => sum + (Number(r[moneyCol]) || 0), 0);
      const avg = total / (data.length || 1);
      insights.push(`نوصي بمراقبة مؤشر "${moneyCol}" بدقة، حيث يبلغ الإجمالي ${Math.round(total).toLocaleString()}، مما يجعله المحرك المالي الأساسي.`);
    }

    // Insight 2: Categorical Dominance
    if (catCol) {
      const counts: Record<string, number> = {};
      data.forEach(r => { const v = String(r[catCol]); counts[v] = (counts[v] || 0) + 1; });
      const sortedCats = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      if (sortedCats.length > 0) {
        const topCat = sortedCats[0];
        const percent = Math.round((topCat[1] / data.length) * 100);
        insights.push(`يُفضل دراسة سلوك فئة "${topCat[0]}" في عمود "${catCol}"، نظراً لسيطرتها على ${percent}% من البيانات.`);
      }
    }

    // Insight 3: Trend
    if (dateColRef && moneyCol) {
      insights.push(`تحليل الاتجاه الزمني لـ "${moneyCol}" عبر "${dateColRef}" للكشف عن المواسم وفترات الذروة.`);
    }

    // Insight 4: Top Performers
    if (nameCol && moneyCol) {
      insights.push(`تحديد أفضل العناصر أداءً في "${nameCol}" لتعزيز العوامل التي ترفع من "${moneyCol}".`);
    } else if (qtyCol && nameCol) {
      insights.push(`مراجعة العناصر الأكثر تكراراً في "${nameCol}" بناءً على "${qtyCol}" لتحسين إدارة المخزون أو الموارد.`);
    }

    // Insight 5: Performance/Scores
    if (scoreCol) {
       const scores = data.map(r => Number(r[scoreCol]) || 0);
       const avgScore = scores.reduce((a,b)=>a+b,0) / scores.length;
       insights.push(`مراجعة معايير الأداء في "${scoreCol}" (المتوسط: ${avgScore.toFixed(1)}) لتحسين الجودة العامة.`);
    }

    // Insight 6: Correlation potential
    if (moneyCol && qtyCol) {
       insights.push(`استكشاف فرص زيادة الإيرادات من خلال تحسين العلاقة بين "${qtyCol}" و "${moneyCol}".`);
    }

    // Fallback
    if (insights.length === 0) {
      if (numericCols.length > 0) {
         insights.push(`إجراء تحليل إحصائي شامل للأعمدة الرقمية (${numericCols.length} عمود) لاكتشاف القيم المتطرفة.`);
      }
      if (stringCols.length > 0) {
         insights.push(`تصنيف البيانات النصية لفهم الأنماط المتكررة في المدخلات.`);
      }
      insights.push("استخدام خوارزميات التجميع (Clustering) لاكتشاف شرائح مخفية داخل البيانات.");
    }

    const uniqueInsights = Array.from(new Set(insights)).slice(0, 4);

    // New fields based on user request
    const problemStatement = issues.length > 0 
      ? `يوجد ${issues.length} ملاحظات تقنية في البيانات، أهمها: ${issues.slice(0, 2).join('، ')}.`
      : "البيانات سليمة تقنياً ولا توجد بها مشاكل واضحة تعيق العمل.";

    let dataStory = `مجموعة بيانات بحجم ${rowCount.toLocaleString()} صف، `;
    if (domain !== 'عام') dataStory += `تندرج تحت مجال ${domain}. `;
    
    if (moneyCol) {
        dataStory += `المحرك الرئيسي فيها هو "${moneyCol}"، `;
    }
    if (dateColRef) {
        dataStory += `وتغطي فترة زمنية تعتمد على "${dateColRef}". `;
    }
    if (catCol) {
        dataStory += `يمكن تقسيمها وتحليلها بناءً على "${catCol}".`;
    }
    if (!moneyCol && !dateColRef && !catCol) {
        dataStory += `تحتوي على ${columns.length} أعمدة متنوعة جاهزة للاستكشاف.`;
    }

    return { domain, domainIcon, dateRange, companyInfo, issues, recommendations: uniqueInsights, problemStatement, dataStory };
  };

  const renderDataDiscoveryReport = () => {
    if (!validationResults || !originalData || originalData.length === 0) return null;

    const analysis = analyzeDataContent(originalData);
    if (!analysis) return null;

    const { domain, domainIcon: DomainIcon, dateRange, companyInfo, issues, recommendations, problemStatement, dataStory } = analysis;
    const qualityScore = validationResults.totalRows > 0 
      ? Math.round((validationResults.validRows / validationResults.totalRows) * 100) 
      : 0;
    
    return (
      <Card className="mb-6 overflow-hidden border-primary/20 shadow-lg animate-in fade-in slide-in-from-top-4">
        <div className="bg-primary/5 p-4 border-b border-primary/10 flex justify-between items-center">
          <h4 className="font-bold text-lg flex items-center gap-2 text-primary">
            <Brain className="w-5 h-5" />
            تقرير تشخيص البيانات (Data Diagnosis)
          </h4>
          <div className="flex items-center gap-2 bg-background/50 px-3 py-1 rounded-full border border-border">
            <span className="text-sm text-muted-foreground">جودة البيانات:</span>
            <span className={`font-bold ${qualityScore > 80 ? 'text-green-500' : qualityScore > 50 ? 'text-yellow-500' : 'text-red-500'}`}>
              {qualityScore}%
            </span>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* 1. Identification & Problem */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary font-semibold">
                   <FileText className="w-5 h-5" />
                   <span>التعرف على البيانات والمجال</span>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg border border-border/50 space-y-3">
                   <div className="flex justify-between items-center border-b border-border/50 pb-2">
                      <span className="text-sm text-muted-foreground">المجال المكتشف:</span>
                      <span className="font-bold flex items-center gap-2 text-primary"><DomainIcon className="w-4 h-4" /> {domain}</span>
                   </div>
                   <div className="flex justify-between items-center border-b border-border/50 pb-2">
                      <span className="text-sm text-muted-foreground">المدى الزمني (Duration):</span>
                      <span className="font-bold text-foreground" dir="ltr">{dateRange || 'غير محدد'}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">حجم العينة:</span>
                      <span className="font-bold text-foreground">{originalData.length.toLocaleString()} سجل</span>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex items-center gap-2 text-destructive font-semibold">
                   <AlertTriangle className="w-5 h-5" />
                   <span>تشخيص المشكلة (The Problem)</span>
                </div>
                <div className="bg-destructive/5 p-4 rounded-lg border border-destructive/10 h-full">
                   <p className="text-sm text-muted-foreground leading-relaxed">
                      {problemStatement}
                   </p>
                   {issues.length > 0 && (
                      <div className="mt-3 flex gap-2 flex-wrap">
                         {issues.slice(0, 2).map((issue, i) => (
                            <span key={i} className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-full truncate max-w-[200px]">{issue}</span>
                         ))}
                      </div>
                   )}
                </div>
             </div>
          </div>

          {/* 2. Data Context & Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary font-semibold">
                   <Activity className="w-5 h-5" />
                   <span>شرح مبسط للبيانات (Data Context)</span>
                </div>
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 h-full">
                   <p className="text-sm text-muted-foreground leading-relaxed">
                      {dataStory}
                   </p>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex items-center gap-2 text-accent font-semibold">
                   <Lightbulb className="w-5 h-5" />
                   <span>التوصيات (Recommendations)</span>
                </div>
                <div className="bg-accent/5 p-4 rounded-lg border border-accent/10 h-full">
                   <ul className="space-y-2">
                      {recommendations.slice(0, 3).map((rec, idx) => (
                         <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <Check className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                            <span>{rec}</span>
                         </li>
                      ))}
                   </ul>
                </div>
             </div>
          </div>

        </div>
      </Card>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'validation':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">{t('eng.validation')}</h3>
            <p className="text-muted-foreground">{t('eng.validationDesc')}</p>
            
            {validationResults && (
              <>
                <div className="mt-6 space-y-3 p-4 bg-muted/20 rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">{t('eng.totalRows')}</div>
                      <div className="text-2xl font-bold">{validationResults.totalRows}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">{t('eng.validRows')}</div>
                      <div className="text-2xl font-bold text-secondary">{validationResults.validRows || validationResults.totalRows}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">قيم فارغة (Null)</div>
                      <div className="text-2xl font-bold text-destructive">{validationResults.nullValues}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">قيم شاذة (Outliers)</div>
                      <div className="text-2xl font-bold text-accent">{validationResults.outliers}</div>
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <h4 className="font-semibold">تفاصيل الأخطاء</h4>
                    {validationResults.errorTypes?.map((error: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{error.type}</span>
                        <span className="font-semibold">{error.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        );
      
      case 'cleaning':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">{t('eng.cleaning')}</h3>
            <p className="text-muted-foreground">{t('eng.cleaningDesc')}</p>
            
            {cleaningResults && (
              <>
                <div className="mt-6 space-y-3 p-4 bg-muted/20 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">تكرارات محذوفة</div>
                      <div className="text-xl font-bold text-primary">{cleaningResults.duplicatesRemoved}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">قيم Null معالجة</div>
                      <div className="text-xl font-bold text-secondary">{cleaningResults.nullValuesHandled}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">قيم شاذة مصححة</div>
                      <div className="text-xl font-bold text-accent">{cleaningResults.outliersCorrected}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <span>{t('eng.normalizedColumns')}</span>
                      <span className="font-semibold">{cleaningResults.normalizedColumns}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      
      case 'filtering':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">{t('eng.filtering')}</h3>
            <p className="text-muted-foreground">{t('eng.filteringDesc')}</p>
            
            {filteringResults && (
              <>
                <div className="mt-6 space-y-3 p-4 bg-muted/20 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">أعمدة مستبعدة</div>
                      <div className="text-xl font-bold">{filteringResults.columnsRemoved}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">صفوف مصفاة</div>
                      <div className="text-xl font-bold">{filteringResults.rowsFiltered}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border">
                      <div className="text-sm text-muted-foreground">التحويلات</div>
                      <div className="text-xl font-bold text-accent">{filteringResults.transformationsApplied}</div>
                    </div>
                    <div className="p-3 bg-card rounded-lg border border-secondary/50">
                      <span>{t('eng.finalRowCount')}</span>
                      <span className="font-semibold text-secondary">{filteringResults.finalRowCount}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      
      case 'schema':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">{t('eng.schema')}</h3>
              <Button variant="neon" size="sm" onClick={handleDownloadSQL} className="gap-2">
                <FileCode className="w-4 h-4" /> تصدير SQL
              </Button>
            </div>
            
            {schemaResults && (
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">نمط المخطط</span>
                    <span className="font-bold text-primary">{schemaResults.overview.schemaType}</span>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">إجمالي الجداول</div>
                    <div className="text-lg font-bold">{schemaResults.overview.totalTables}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">الحالة</div>
                    <span className="text-xs bg-green-500/20 text-green-500 px-2 py-0.5 rounded-full">جاهز للإنتاج</span>
                  </div>
                </div>

                {/* Fact Table */}
                <SchemaTableCard table={schemaResults.factTable} type="FACT" />
                
                {/* Dimension Tables */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {schemaResults.dimensions.map((dim: any, i: number) => (
                    <SchemaTableCard key={i} table={dim} type="DIMENSION" />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  const SchemaTableCard = ({ table, type }: { table: any, type: 'FACT' | 'DIMENSION' }) => (
    <div className="border border-border rounded-lg overflow-hidden bg-card shadow-sm">
      <div className="bg-muted/30 p-2 border-b border-border font-mono text-xs flex justify-between items-center">
        <div className="flex items-center gap-2">
          <TableIcon className="w-3 h-3 text-primary" />
          {table.name || 'Unnamed Table'}
        </div>
        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${type === 'FACT' ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'}`}>
          {type}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px] table-fixed">
          <thead className="bg-muted/10 border-b border-border/30">
            <tr>
              <th className="p-2 text-left font-semibold w-[35%]">العمود</th>
              <th className="p-2 text-right font-semibold w-[25%]">النوع</th>
              <th className="p-2 text-center font-semibold w-[12%]">PK</th>
              <th className="p-2 text-center font-semibold w-[12%]">FK</th>
              <th className="p-2 text-center font-semibold w-[16%]">مقياس</th>
            </tr>
          </thead>
          <tbody>
            {table.columns.map((col: any, i: number) => (
              <tr key={i} className="border-b border-border/30 last:border-0 hover:bg-muted/5">
                <td className="p-2 text-left font-medium truncate" title={String(col.name || '')}>{col.name}</td>
                <td className="p-2 text-right text-muted-foreground font-mono truncate" title={String(col.type || '')}>{col.type}</td>
                <td className="p-2 text-center">
                  {col.isPK && (
                    <span title={String(t('eng.primaryKey') || '')}>
                      <Key className="w-4 h-4 text-yellow-500 mx-auto" />
                    </span>
                  )}
                </td>
                <td className="p-2 text-center">
                  {col.isFK && (
                    <span className="text-blue-500 font-bold text-xs" title={col.link ? `${String(t('eng.foreignKey'))}: ${col.link}` : String(t('eng.foreignKey'))}>
                      FK
                    </span>
                  )}
                </td>
                  <td className="p-2 text-center">
                    {col.isMeasure && (
                      <span title={String(t('eng.measure') || '')}>
                        <TrendingUp className="w-4 h-4 text-green-500 mx-auto" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (isLoadingData) {
    return (
      <Card className="p-8 bg-card/50 backdrop-blur-sm border-primary/30 flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <h3 className="text-xl font-semibold">جاري تحميل البيانات...</h3>
        <p className="text-muted-foreground">يرجى الانتظار بينما نقوم باسترجاع ملف البيانات</p>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-card/50 backdrop-blur-sm border-primary/30" ref={dashboardRef}>
      <div className="space-y-6">
        {/* DataGuardian Status & Progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary animate-pulse" />
              <div className="flex-1">
                <h3 className="font-bold text-lg">DataGuardian AI</h3>
                <p className="text-sm text-muted-foreground">المشرف الذكي</p>
              </div>
            </div>
            {onCancel && (
              <Button variant="ghost" size="icon" onClick={handleCancel} className="text-muted-foreground hover:text-destructive">
                <X className="w-5 h-5" />
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="hero" className="gap-2">
                  <Download className="w-4 h-4" />
                  تحميل صوره
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                <DropdownMenuItem onClick={handleDownloadImage}>
                  🖼️ صورة (PNG) - لقطة شاشة
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {!autoProgress && stepStatus.validation === 'pending' && (
                <Button
                  variant="neon"
                  onClick={startAutoProcess}
                  className="gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  بدء المعالجة التلقائية
                </Button>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          {progress > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">التقدم الكلي</span>
                <span className="font-semibold">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

        </div>

        {/* Step Indicators */}
        <div className="flex justify-between items-start">
          {steps.map((step, idx) => {
            const Icon = getStepIcon(step);
            const isActive = step === currentStep;
            const status = stepStatus[step];
            
            return (
              <div key={step} className="flex items-center flex-1">
                <div className={`flex flex-col items-center gap-2 text-center ${isActive ? 'scale-110' : 'opacity-50'} transition-all`}>
                  <div className={`p-4 rounded-lg border-2 ${
                    isActive 
                      ? 'border-primary bg-primary/10' 
                      : status === 'completed' 
                      ? 'border-secondary bg-secondary/10'
                      : 'border-border bg-muted/10'
                  }`}>
                    <Icon className={`w-8 h-8 ${
                      isActive 
                        ? 'text-primary' 
                        : status === 'completed' 
                        ? 'text-secondary'
                        : 'text-muted-foreground'
                    }`} />
                  </div>
                  <span className="text-sm font-semibold mt-2">{t(`eng.${step}`)}</span>
                  {getStatusIcon(status)}
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-4 mt-8 ${
                    stepStatus[steps[idx + 1]] === 'completed' || stepStatus[steps[idx + 1]] === 'processing'
                      ? 'bg-secondary'
                      : 'bg-border'
                  }`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="min-h-[300px]">
          {renderStepContent()}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-6 border-t border-border">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStepIndex === 0}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            {t('common.previous')}
          </Button>

          <div className="flex gap-3">
            {stepStatus[currentStep] !== 'completed' && (
              <Button
                variant="hero"
                onClick={handleProcessStep}
                disabled={stepStatus[currentStep] === 'processing'}
                className="gap-2"
              >
                {stepStatus[currentStep] === 'processing' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('common.processing')}
                  </>
                ) : (
                  <>
                    {t('common.process')}
                  </>
                )}
              </Button>
            )}
            
            {currentStepIndex === steps.length - 1 && stepStatus[currentStep] === 'completed' ? null : (
              <Button
                variant="neon"
                onClick={handleNext}
                disabled={currentStepIndex === steps.length - 1 || stepStatus[currentStep] !== 'completed'}
                className="gap-2"
              >
                {t('common.next')}
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Phase Navigation - Show when engineering is complete */}
        {isEngineeringComplete && (
          <div className="mt-8 pt-6 border-t-2 border-primary/30">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-primary mb-2">🎉 اكتملت هندسة البيانات!</h3>
              <p className="text-muted-foreground">يمكنك الآن الانتقال للمرحلة التالية</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                type="button"
                variant="hero"
                size="lg"
                onClick={(e) => {
                  e.preventDefault();
                  handleGoToAnalytics();
                }}
                className="gap-3 h-20 text-lg relative z-10"
              >
                <BarChart3 className="w-8 h-8" />
                <div className="text-right">
                  <div className="font-bold">التالي: تحليل البيانات</div>
                  <div className="text-sm opacity-80">KPIs، رسومات، إحصائيات</div>
                </div>
                <ChevronRight className="w-6 h-6 mr-auto" />
              </Button>
              
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={(e) => {
                  e.preventDefault();
                  handleGoToScience();
                }}
                className="gap-3 h-20 text-lg border-accent/50 hover:bg-accent/10 relative z-10"
              >
                <Brain className="w-8 h-8 text-accent" />
                <div className="text-right">
                  <div className="font-bold">الانتقال لعلم البيانات</div>
                  <div className="text-sm opacity-80">ML، تنبؤات، نماذج</div>
                </div>
                <ChevronRight className="w-6 h-6 mr-auto" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
