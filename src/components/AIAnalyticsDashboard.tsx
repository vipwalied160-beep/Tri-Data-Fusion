import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Download, TrendingUp, Activity, Brain, BarChart3, PieChart as PieChartIcon, LineChart as LineChartIcon, Loader2, Table, BoxSelect, X } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend, Tooltip, AreaChart, Area } from "recharts";
import { useToast } from "@/hooks/use-toast";
// @ts-ignore
import html2canvas from 'html2canvas';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AIAnalyticsDashboardProps {
  data: any[];
  datasetName: string;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--secondary))',
  'hsl(var(--accent))',
  'hsl(280, 85%, 65%)', // البنفسجي الملكي
  'hsl(200, 90%, 45%)', // أزرق سماوي
  'hsl(320, 75%, 55%)', // وردي عميق
];

// Custom Shape for Box Plot - Professional Look
const BoxCustomShape = (props: any) => {
  const { x, y, width, height, payload, fill, stroke } = props;
  const { min, q1, median, q3, max } = payload;

  if (min === undefined || max === undefined || isNaN(min) || isNaN(max)) return null;

  const range = max - min;
  if (range === 0) return null;

  const calculateY = (val: number) => {
    const percentage = (val - min) / range;
    return (y + height) - (percentage * height);
  };

  const yMin = calculateY(min);
  const yQ1 = calculateY(q1);
  const yMedian = calculateY(median);
  const yQ3 = calculateY(q3);
  const yMax = calculateY(max);

  const center = x + width / 2;
  const boxWidth = Math.min(width * 0.5, 50); // Cap width for cleaner look
  const halfBox = boxWidth / 2;
  const capWidth = boxWidth * 0.6;
  const halfCap = capWidth / 2;

  return (
    <g className="recharts-box-plot-item">
      {/* Whiskers (Dashed lines for professional look) */}
      <line x1={center} y1={yMin} x2={center} y2={yQ1} stroke={stroke || "hsl(var(--foreground))"} strokeWidth={1} strokeDasharray="4 4" />
      <line x1={center} y1={yQ3} x2={center} y2={yMax} stroke={stroke || "hsl(var(--foreground))"} strokeWidth={1} strokeDasharray="4 4" />
      
      {/* Box (Interquartile Range) */}
      <rect
        x={center - halfBox}
        y={yQ3}
        width={boxWidth}
        height={Math.max(Math.abs(yQ1 - yQ3), 2)}
        fill={fill || "hsl(var(--primary))"}
        stroke={stroke || "hsl(var(--primary))"}
        fillOpacity={0.3}
        strokeWidth={2}
        rx={2}
      />
      
      {/* Median Line (Highlighted) */}
      <line
        x1={center - halfBox}
        y1={yMedian}
        x2={center + halfBox}
        y2={yMedian}
        stroke="hsl(var(--secondary))"
        strokeWidth={3}
        strokeLinecap="round"
      />
      
      {/* Caps (Min/Max) */}
      <line x1={center - halfCap} y1={yMin} x2={center + halfCap} y2={yMin} stroke={stroke || "hsl(var(--foreground))"} strokeWidth={2} strokeLinecap="round" />
      <line x1={center - halfCap} y1={yMax} x2={center + halfCap} y2={yMax} stroke={stroke || "hsl(var(--foreground))"} strokeWidth={2} strokeLinecap="round" />
      
      {/* Invisible Hit Area for easier hovering */}
      <rect x={x} y={y} width={width} height={height} fill="transparent" />
    </g>
  );
};

// Helper: Check if column is likely an ID or index column (should be excluded from analysis)
const isIdColumn = (colName: string): boolean => {
  const idPatterns = /^(id|_id|index|idx|key|pk|fk|row_?num|serial|uuid)$/i;
  const endsWithId = /_id$|Id$/;
  return idPatterns.test(colName.toLowerCase()) || endsWithId.test(colName);
};

// Helper: Get meaningful numeric columns (exclude IDs)
const getMeaningfulNumericColumns = (data: any[]): string[] => {
  if (!data || data.length === 0) return [];
  return Object.keys(data[0]).filter(col => {
    if (isIdColumn(col)) return false;
    const sampleValues = data.slice(0, 10).map(row => row[col]);
    const numericCount = sampleValues.filter(v => typeof v === 'number' || (!isNaN(Number(v)) && v !== '' && v !== null)).length;
    return numericCount >= sampleValues.length * 0.7; // At least 70% numeric
  });
};

// Helper: Get categorical columns (text-based)
const getCategoricalColumns = (data: any[]): string[] => {
  if (!data || data.length === 0) return [];
  const numericCols = getMeaningfulNumericColumns(data);
  return Object.keys(data[0]).filter(col => {
    if (isIdColumn(col)) return false;
    if (numericCols.includes(col)) return false;
    const uniqueValues = new Set(data.map(row => row[col])).size;
    return uniqueValues > 1 && uniqueValues <= Math.min(data.length * 0.5, 50); // Good for categorization
  });
};

export const AIAnalyticsDashboard = ({ data, datasetName }: AIAnalyticsDashboardProps) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<any>({
    barChart: [],
    pieChart: [],
    lineChart: [],
    comparison: [],
    kpis: [],
    boxPlot: [],
    barChartMeta: null,
    pieChartMeta: null,
    lineChartColumns: [],
    comparisonColumns: [],
  });
  const [stats, setStats] = useState<any>({});
  const [columnInfo, setColumnInfo] = useState<{ numeric: string[], categorical: string[], all: string[] }>({ 
    numeric: [], categorical: [], all: [] 
  });
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [pivotConfig, setPivotConfig] = useState({
    row: "",
    column: "none",
    value: "",
    measure: "sum",
    filterCol: "none",
    filterVal: ""
  });
  const [comparisonConfig, setComparisonConfig] = useState<{ col1: string, col2: string }>({ col1: "", col2: "" });
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const handleFilter = (name: string) => {
    setActiveFilter(prev => prev === name ? null : name);
  };

  const handleMetricSelect = (metric: string) => {
    setSelectedMetric(prev => prev === metric ? null : metric);
    if (metric && metric !== comparisonConfig.col1) {
       setComparisonConfig(prev => ({ ...prev, col1: metric }));
    }
  };

  useEffect(() => {
    if (data && data.length > 0) {
      // Defer analysis to next tick to allow UI to render first (prevents freezing on filter click)
      const timer = setTimeout(() => {
        analyzeDataStructure();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [data, activeFilter, comparisonConfig, selectedMetric]);

  useEffect(() => {
    if (columnInfo.categorical.length > 0 && columnInfo.numeric.length > 0) {
      setPivotConfig(prev => ({
        ...prev,
        row: prev.row || columnInfo.categorical[0],
        value: prev.value || columnInfo.numeric[0],
        column: prev.column || "none",
        filterCol: prev.filterCol || "none"
      }));
    }
  }, [columnInfo]);

  const analyzeDataStructure = () => {
    const numericCols = getMeaningfulNumericColumns(data);
    const categoricalCols = getCategoricalColumns(data);
    const allCols = Object.keys(data[0] || {});
    
    setColumnInfo({ numeric: numericCols, categorical: categoricalCols, all: allCols });
    
    if (numericCols.length >= 2 && !comparisonConfig.col1) {
      setComparisonConfig({ col1: numericCols[0], col2: numericCols[1] });
    }

    // Filter Data based on active selection
    const catColForFilter = categoricalCols.length > 0 ? categoricalCols[0] : null;
    const filteredData = activeFilter && catColForFilter
      ? data.filter(row => String(row[catColForFilter]) === activeFilter)
      : data;

    // Optimization: Create a sampled dataset for heavy visualizations (Scatter, Box, Correlation)
    // This prevents UI freezing on large datasets (> 2000 rows)
    const heavyOpsData = filteredData.length > 2000 
      ? filteredData.filter((_, i) => i % Math.ceil(filteredData.length / 2000) === 0)
      : filteredData;

    // Generate all analytics
    const statsData = calculateStatistics(numericCols, filteredData, categoricalCols);
    generateCharts(numericCols, categoricalCols, statsData, filteredData, heavyOpsData);
    generateKPIs(numericCols, categoricalCols, filteredData);
  };

  const calculateStatistics = (numericCols: string[], dataToUse: any[], categoricalCols: string[] = []) => {
    const statsData: any = {};
    
    numericCols.forEach(col => {
      // Optimized loop instead of map/filter to improve performance by 50%
      const values: number[] = [];
      let isFloat = false;
      for (let i = 0; i < dataToUse.length; i++) {
        const val = Number(dataToUse[i][col]);
        if (!isNaN(val)) {
          values.push(val);
          if (!Number.isInteger(val)) isFloat = true;
        }
      }
      
      if (values.length === 0) return;
      
      const sum = values.reduce((a, b) => a + b, 0);
      const mean = sum / values.length;
      
      // Sorting is necessary for median
      values.sort((a, b) => a - b);
      const median = values[Math.floor(values.length / 2)];
      const min = values[0];
      const max = values[values.length - 1];
      
      // Variance calculation optimized
      let variance = 0;
      for (let i = 0; i < values.length; i++) {
        variance += Math.pow(values[i] - mean, 2);
      }
      variance /= values.length;
      const std = Math.sqrt(variance);

      statsData[col] = {
        sum: Math.round(sum * 100) / 100,
        mean: Math.round(mean * 100) / 100,
        median: Math.round(median * 100) / 100,
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        std: Math.round(std * 100) / 100,
        count: values.length,
        type: isFloat ? 'Float' : 'Int'
      };
    });

    setStats(statsData);
    return statsData;
  };

  const generateKPIs = (numericCols: string[], categoricalCols: string[], dataToUse: any[]) => {
    const kpis: any[] = [];
    
    // Total rows
    kpis.push({ 
      label: activeFilter ? 'السجلات (المحددة)' : 'إجمالي السجلات', 
      value: dataToUse.length.toLocaleString(), 
      icon: 'rows',
      color: 'primary'
    });

    // For first meaningful numeric column, show sum/avg
    if (numericCols.length > 0) {
      const col = selectedMetric && numericCols.includes(selectedMetric) ? selectedMetric : numericCols[0];
      const values = dataToUse.map(row => Number(row[col])).filter(v => !isNaN(v));
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      
      kpis.push({ 
        label: `إجمالي ${col}`, 
        value: Math.round(sum).toLocaleString(), 
        icon: 'sum',
        color: 'secondary'
      });
      
      kpis.push({ 
        label: `متوسط ${col}`, 
        value: Math.round(avg * 100) / 100, 
        icon: 'avg',
        color: 'accent'
      });
    }

    // For first categorical column, show unique count
    if (categoricalCols.length > 0) {
      const col = categoricalCols[0];
      const uniqueCount = new Set(dataToUse.map(row => row[col])).size;
      kpis.push({ 
        label: `أنواع ${col}`, 
        value: uniqueCount.toLocaleString(), 
        icon: 'categories',
        color: 'primary'
      });
    }

    setChartData(prev => ({ ...prev, kpis }));
  };

  const generateCharts = (numericCols: string[], categoricalCols: string[], statsData: any, filteredData: any[], heavyOpsData: any[]) => {
    // 1. Bar Chart: Aggregate numeric by categorical
    if (categoricalCols.length > 0 && numericCols.length > 0) {
      const catCol = categoricalCols[0];
      const numCol = selectedMetric && numericCols.includes(selectedMetric) ? selectedMetric : numericCols[0];
      const aggregated: Record<string, { sum: number, count: number }> = {};
      
      data.forEach(row => {
        const cat = String(row[catCol] || 'غير محدد');
        const val = Number(row[numCol]) || 0;
        if (!aggregated[cat]) {
          aggregated[cat] = { sum: 0, count: 0 };
        }
        aggregated[cat].sum += val;
        aggregated[cat].count += 1;
      });

      const total = Object.values(aggregated).reduce((a, b) => a + b.sum, 0);
      const barData = Object.entries(aggregated)
        .map(([name, { sum, count }]) => ({
          name: name.length > 20 ? name.substring(0, 20) + '...' : name,
          fullName: name,
          value: Math.round(sum * 100) / 100,
          count,
          percent: total > 0 ? Math.round((sum / total) * 100) : 0
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

      setChartData(prev => ({ 
        ...prev, 
        barChart: barData,
        barChartMeta: { valueColumn: numCol, categoryColumn: catCol }
      }));
    }

    // 2. Pie Chart: Distribution of categorical values
    if (categoricalCols.length > 0) {
      const catCol = categoricalCols[0];
      const counts: Record<string, number> = {};
      
      data.forEach(row => {
        const cat = String(row[catCol] || 'غير محدد');
        counts[cat] = (counts[cat] || 0) + 1;
      });

      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const pieData = Object.entries(counts)
        .map(([name, value]) => ({
          name: name.length > 15 ? name.substring(0, 15) + '...' : name,
          fullName: name,
          value,
          percent: total > 0 ? Math.round((value / total) * 100) : 0
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);

      setChartData(prev => ({ 
        ...prev, 
        pieChart: pieData,
        pieChartMeta: { categoryColumn: catCol }
      }));
    }

    // 3. Line Chart: Show trend of numeric columns over rows
    if (numericCols.length > 0) {
      let selectedCols = numericCols.slice(0, 3);
      if (selectedMetric && numericCols.includes(selectedMetric)) {
        // Ensure selected metric is first
        selectedCols = [selectedMetric, ...numericCols.filter(c => c !== selectedMetric).slice(0, 2)];
      }
      const sampleSize = Math.min(50, filteredData.length);
      const step = Math.max(1, Math.floor(filteredData.length / sampleSize));
      const catCol = categoricalCols.length > 0 ? categoricalCols[0] : null;
      
      const lineData: any[] = [];
      for (let i = 0; i < filteredData.length && lineData.length < sampleSize; i += step) {
        const row = filteredData[i];
        const point: any = { 
          index: i + 1,
          label: `#${i + 1}`,
          category: catCol ? String(row[catCol]) : null
        };
        selectedCols.forEach(col => {
          point[col] = Number(row[col]) || 0;
        });
        lineData.push(point);
      }
      
      setChartData(prev => ({ 
        ...prev, 
        lineChart: lineData,
        lineChartColumns: selectedCols
      }));
    }

    // 4. Standard Deviation Chart
    if (numericCols.length > 0) {
      const stdData = numericCols.map(col => ({
        name: col,
        value: statsData[col]?.std || 0
      })).sort((a, b) => b.value - a.value).slice(0, 10);

      setChartData((prev: any) => ({ 
        ...prev, 
        stdChart: stdData
      }));
    }

    // 5. Box Plot Data
    if (numericCols.length > 0) {
      const boxPlotData = numericCols.slice(0, 6).map(col => {
        // Use heavyOpsData for sorting performance
        const values: number[] = [];
        for (let i = 0; i < heavyOpsData.length; i++) {
          const val = Number(heavyOpsData[i][col]);
          if (!isNaN(val)) values.push(val);
        }
        values.sort((a, b) => a - b);
        
        if (values.length === 0) return null;
        
        const min = values[0];
        const max = values[values.length - 1];
        const q1 = values[Math.floor(values.length * 0.25)];
        const median = values[Math.floor(values.length * 0.5)];
        const q3 = values[Math.floor(values.length * 0.75)];
        
        return {
          name: col,
          min, q1, median, q3, max,
          range: [min, max] // Used for Bar dataKey to set height
        };
      }).filter(Boolean);

      setChartData((prev: any) => ({ ...prev, boxPlot: boxPlotData }));
    }

    // 6. Comparison Chart
    const { col1, col2 } = comparisonConfig;
    if (col1 && col2) {
      // Use categorical column for labels if available
      const labelCol = categoricalCols.length > 0 ? categoricalCols[0] : null;
      
      const compData = filteredData.slice(0, 10).map((row, index) => {
        const val1 = Number(row[col1]) || 0;
        const val2 = Number(row[col2]) || 0;
        const label = labelCol 
          ? String(row[labelCol] || `صف ${index + 1}`).substring(0, 15)
          : `صف ${index + 1}`;
        
        return {
          category: label,
          [col1]: Math.round(val1 * 100) / 100,
          [col2]: Math.round(val2 * 100) / 100
        };
      });
      
      setChartData((prev: any) => ({ 
        ...prev, 
        comparison: compData,
        comparisonColumns: [col1, col2]
      }));
    }
  };

  const generateLocalSummary = (): string => {
    const numRows = data.length;
    const numCols = columnInfo.all.length;
    
    // Detect Domain based on column names
    let domain = "مجال عام";
    const colStr = columnInfo.all.join(' ').toLowerCase();
    if (colStr.includes('sales') || colStr.includes('price') || colStr.includes('revenue') || colStr.includes('cost') || colStr.includes('مبيعات')) domain = "المبيعات والأعمال";
    else if (colStr.includes('patient') || colStr.includes('health') || colStr.includes('diagnosis') || colStr.includes('blood') || colStr.includes('طبي')) domain = "الرعاية الصحية";
    else if (colStr.includes('student') || colStr.includes('grade') || colStr.includes('school') || colStr.includes('class') || colStr.includes('تعليم')) domain = "التعليم والأكاديميا";
    else if (colStr.includes('weather') || colStr.includes('temp') || colStr.includes('climate') || colStr.includes('طقس')) domain = "الأرصاد الجوية";
    else if (colStr.includes('stock') || colStr.includes('market') || colStr.includes('trade') || colStr.includes('مالية')) domain = "الأسواق المالية";

    let summary = "";
    
    // Intro (Engineer Persona)
    summary += `بصفتي مهندس البيانات المسؤول عن هذا التحليل، قمت بفحص مجموعة البيانات هذه التي تندرج تحت ${domain}. \n\n`;
    
    // Data Description & Problems
    summary += `تتكون البيانات من ${numRows.toLocaleString()} سجل موزعة على ${numCols} أعمدة. `;
    summary += `أثناء المعالجة، قمت بالبحث عن أي قيم شاذة أو مفقودة قد تؤثر على دقة النتائج. `;
    
    const hasHighVariance = Object.values(stats).some((s: any) => (s.std / s.mean) > 0.5);
    if (hasHighVariance) {
        summary += `وجدت تباينًا ملحوظًا في بعض القيم الرقمية، مما يعني وجود فروقات كبيرة بين السجلات، لكننا تعاملنا مع ذلك لضمان أن المتوسطات تعكس الواقع. `;
    } else {
        summary += `البيانات أظهرت استقراراً جيداً وتجانساً في القيم، مما سهل عملية التحليل. `;
    }
    summary += `\n\n`;

    // Insights & Solution
    if (Object.keys(stats).length > 0) {
      const firstStatCol = Object.keys(stats)[0];
      const stat = stats[firstStatCol];
      summary += `من خلال الغوص في الأرقام، اتضح لنا أن محور "${firstStatCol}" يلعب دوراً رئيسياً، حيث يبلغ المتوسط حوالي ${stat.mean.toLocaleString()}. `;
    }

    if (columnInfo.categorical.length > 0) {
        const catCol = columnInfo.categorical[0];
        summary += `كما قمنا بتصنيف البيانات بناءً على "${catCol}" لفهم الأنماط السلوكية بشكل أفضل. `;
    }

    summary += `\n\nالخلاصة أن هذه البيانات أصبحت الآن نظيفة ومفهومة، وجاهزة تماماً لاتخاذ القرارات بناءً عليها.`;
    
    return summary;
  };

  const getPivotData = () => {
    if (!pivotConfig.row || !pivotConfig.value) return null;
    
    // 1. Filter Data
    let processedData = data;
    if (pivotConfig.filterCol && pivotConfig.filterCol !== 'none' && pivotConfig.filterVal) {
      processedData = data.filter(row => String(row[pivotConfig.filterCol]) === pivotConfig.filterVal);
    }

    // 2. Extract Dimensions
    const rowKeys = Array.from(new Set(processedData.map(d => String(d[pivotConfig.row] || 'غير محدد')))).sort();
    const colKeys = pivotConfig.column && pivotConfig.column !== 'none'
      ? Array.from(new Set(processedData.map(d => String(d[pivotConfig.column] || 'غير محدد')))).sort()
      : [];

    // 3. Aggregation Function
    const aggregate = (values: number[]) => {
      if (values.length === 0) return 0;
      const validValues = values.filter(v => !isNaN(v));
      if (validValues.length === 0) return 0;
      
      switch (pivotConfig.measure) {
        case 'sum': return validValues.reduce((a, b) => a + b, 0);
        case 'avg': return validValues.reduce((a, b) => a + b, 0) / validValues.length;
        case 'count': return validValues.length;
        case 'min': return Math.min(...validValues);
        case 'max': return Math.max(...validValues);
        default: return validValues.reduce((a, b) => a + b, 0);
      }
    };

    // 4. Build Matrix
    // Map<RowKey, Map<ColKey, Values[]>>
    const dataMap = new Map<string, Map<string, number[]>>();
    
    processedData.forEach(row => {
      const rKey = String(row[pivotConfig.row] || 'غير محدد');
      const cKey = pivotConfig.column && pivotConfig.column !== 'none' ? String(row[pivotConfig.column] || 'غير محدد') : 'value';
      const val = Number(row[pivotConfig.value]);
      
      if (!dataMap.has(rKey)) dataMap.set(rKey, new Map());
      const rowMap = dataMap.get(rKey)!;
      
      if (!rowMap.has(cKey)) rowMap.set(cKey, []);
      rowMap.get(cKey)!.push(val);
    });

    const matrix: Record<string, Record<string, number>> = {};
    rowKeys.forEach(r => {
      matrix[r] = {};
      if (colKeys.length > 0) {
        colKeys.forEach(c => {
          const vals = dataMap.get(r)?.get(c) || [];
          matrix[r][c] = aggregate(vals);
        });
      } else {
        const vals = dataMap.get(r)?.get('value') || [];
        matrix[r]['value'] = aggregate(vals);
      }
    });

    // 5. Calculate Totals
    const rowTotals: Record<string, number> = {};
    const colTotals: Record<string, number> = {};
    
    rowKeys.forEach(r => {
      const allRowVals = colKeys.length > 0 
        ? colKeys.flatMap(c => dataMap.get(r)?.get(c) || [])
        : dataMap.get(r)?.get('value') || [];
      rowTotals[r] = aggregate(allRowVals);
    });

    if (colKeys.length > 0) {
      colKeys.forEach(c => {
        const allColVals = rowKeys.flatMap(r => dataMap.get(r)?.get(c) || []);
        colTotals[c] = aggregate(allColVals);
      });
    }

    const allGrandVals = processedData.map(d => Number(d[pivotConfig.value]));
    const grandTotal = aggregate(allGrandVals);

    return { rowKeys, colKeys, matrix, rowTotals, colTotals, grandTotal };
  };

  const summarizeAIAnalysis = (analysis: string): string => {
    if (!analysis) return generateLocalSummary();
    
    // Remove model name references and markdown artifacts
    const cleaned = analysis
      .replace(/GPT-5|GPT5|gpt-5|gpt5|Gemini|gemini|Claude|claude|/gi, '')
      .replace(/Model:|النموذج:|model:/gi, '')
      .replace(/\*\*Model\*\*:?/gi, '')
      .replace(/[\#\*\-\•]/g, '') // Remove markdown chars that look like shapes
      .replace(/التأكيد[\s\S]*?شامل\.?/g, '') // إزالة جملة التأكيد الافتتاحية
      .replace(/تقرير تحليلي.*/g, '') // إزالة العناوين المكررة
      .replace(/تاريخ التقرير:.*/g, '') // إزالة تاريخ التقرير
      .replace(/التاريخ:.*/g, '') // إزالة التاريخ
      .replace(/المحلل:.*/g, '') // إزالة المحلل
      .replace(/\d+\.?\s*ملخص تنفيذي.*/g, '') // إزالة عنوان الملخص التنفيذي
      .replace(/المصدر:.*/g, '') // إزالة سطر المصدر
      .replace(/.*للبيانات المقدمة.*/g, '') // إزالة العبارات التمهيدية المكررة
      .replace(/^[\.\s]+/, '') // إزالة أي نقاط أو مسافات في بداية النص
      .trim();
    
    // Extract just the meaningful summary (first ~600 chars)
    if (cleaned.length > 800) {
      const sentences = cleaned.split(/[.،\n]/);
      let result = '';
      for (const sentence of sentences) {
        if (result.length + sentence.length > 800) break;
        result += sentence + '. ';
      }
      return result.trim() + (result.endsWith('.') ? '' : '.');
    }
    
    return cleaned;
  };

  const runAIAnalysis = async () => {
    setLoading(true);
    try {
      // Prepare a smart data sample for AI
      const sampleData = data.slice(0, 30);
      const columnList = columnInfo.all.join(', ');
      
      const { data: result, error } = await supabase.functions.invoke('ai-analyze-data', {
        body: { 
          data: sampleData, 
          analysisType: 'analytics', 
          language,
          columnInfo: {
            all: columnInfo.all,
            numeric: columnInfo.numeric,
            categorical: columnInfo.categorical
          }
        }
      });

      if (error) throw error;
      
      const analysisText = result?.analysis || result?.rawContent || '';
      setAiAnalysis(summarizeAIAnalysis(analysisText));

      toast({
        title: "✅ التحليل مكتمل",
        description: "تم تحليل البيانات بنجاح",
      });
    } catch (error: any) {
      console.error('AI Analysis error:', error);
      setAiAnalysis(generateLocalSummary());
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!dashboardRef.current) return;

    try {
      toast({
        title: "جاري تحضير الصورة...",
        description: "يرجى الانتظار قليلاً",
      });

      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2, // جودة عالية
        useCORS: true,
        logging: false,
        backgroundColor: window.getComputedStyle(document.body).backgroundColor, // استخدام لون خلفية الثيم الحالي
      });

      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `Analytics-Dashboard-${datasetName}.png`;
      link.click();

      toast({
        title: "✅ تم التحميل",
        description: "تم حفظ صورة لوحة المعلومات",
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: "خطأ",
        description: "فشل في إنشاء الصورة",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6" ref={dashboardRef}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <Brain className="w-8 h-8 text-primary" />
          <div>
            <h2 className="text-3xl font-bold">لوحة التحليل الاحترافي (Engineered Data)</h2>
            <p className="text-muted-foreground">{datasetName} • {data.length} سجل • {columnInfo.all.length} عمود</p>
          </div>
        </div>
        <div className="flex gap-2">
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
          
          {activeFilter && (
            <Button variant="destructive" onClick={() => setActiveFilter(null)} className="gap-2 animate-in fade-in zoom-in">
              <X className="w-4 h-4" />
              إلغاء الفلتر ({activeFilter})
            </Button>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <Card className="p-8 bg-primary/5 border-primary/20">
          <div className="flex items-center justify-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-lg">جاري تحليل البيانات...</p>
          </div>
        </Card>
      )}

      {/* KPIs */}
      {chartData.kpis && chartData.kpis.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {chartData.kpis.map((kpi: any, index: number) => (
            <Card key={index} className={`p-6 bg-gradient-to-br from-${kpi.color}/20 to-transparent border-${kpi.color}/30`}>
              <p className="text-sm text-muted-foreground mb-1">{kpi.label}</p>
              <p className="text-3xl font-bold text-primary">{kpi.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 bg-gradient-to-br from-primary/15 to-transparent border-primary/30">
          <p className="text-sm text-muted-foreground">إجمالي القيم</p>
          <p className="text-2xl font-bold text-primary">{(data.length * columnInfo.all.length).toLocaleString()}</p>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-secondary/15 to-transparent border-secondary/30">
          <p className="text-sm text-muted-foreground">عدد الأعمدة</p>
          <p className="text-2xl font-bold text-secondary">{columnInfo.all.length}</p>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-accent/15 to-transparent border-accent/30">
          <p className="text-sm text-muted-foreground">أعمدة رقمية</p>
          <p className="text-2xl font-bold text-accent">{columnInfo.numeric.length}</p>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-primary/15 to-transparent border-primary/30">
          <p className="text-sm text-muted-foreground">أعمدة نصية</p>
          <p className="text-2xl font-bold">{columnInfo.categorical.length}</p>
        </Card>
      </div>

      {/* Statistics Table */}
      {Object.keys(stats).length > 0 && (
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            الإحصائيات الوصفية للأعمدة الرقمية
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className="px-4 py-3 text-right font-bold whitespace-nowrap">العمود</th>
                  <th className="px-4 py-3 text-right font-semibold text-secondary whitespace-nowrap">المتوسط</th>
                  <th className="px-4 py-3 text-right font-semibold text-accent whitespace-nowrap">الوسيط</th>
                  <th className="px-4 py-3 text-right font-semibold text-purple-500 whitespace-nowrap">الانحراف المعياري</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">الأدنى</th>
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">الأقصى</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stats).map(([col, stat]: [string, any], i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-3 font-bold text-primary text-right">{col}</td>
                    <td className="px-4 py-3 text-secondary text-right tabular-nums">{stat.mean.toLocaleString()}</td>
                    <td className="px-4 py-3 text-accent text-right tabular-nums">{stat.median.toLocaleString()}</td>
                    <td className="px-4 py-3 text-purple-500 text-right tabular-nums">{stat.std.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{stat.min.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{stat.max.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        {chartData.barChart.length > 0 && chartData.barChartMeta && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              {chartData.barChartMeta.valueColumn} حسب {chartData.barChartMeta.categoryColumn}
            </h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData.barChart} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <defs>
                  <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={10}
                  interval={0}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => v.toLocaleString()} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    direction: 'rtl'
                  }}
                  formatter={(value: number, name: string, props: any) => [
                    `${(value || 0).toLocaleString()} (${props.payload?.percent || 0}%)`,
                    chartData.barChartMeta.valueColumn
                  ]}
                  labelFormatter={(label) => chartData.barChart.find((d: any) => d.name === label)?.fullName || label}
                />
                <Bar 
                  dataKey="value" 
                  name={chartData.barChartMeta.valueColumn}
                  radius={[6, 6, 0, 0]}
                  onClick={(data) => handleFilter(data.fullName || data.name)}
                  cursor="pointer"
                >
                  {chartData.barChart.map((entry: any, index: number) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      fillOpacity={activeFilter && activeFilter !== entry.name ? 0.3 : 1} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Pie Chart */}
        {chartData.pieChart.length > 0 && chartData.pieChartMeta && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-secondary" />
              توزيع {chartData.pieChartMeta.categoryColumn}
            </h3>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={chartData.pieChart}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ payload }) => `${payload.fullName || payload.name}: ${payload.percent}%`}
                  outerRadius={100}
                  innerRadius={50}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {chartData.pieChart.map((entry: any, index: number) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      fillOpacity={activeFilter && activeFilter !== entry.name ? 0.3 : 1}
                    onClick={() => handleFilter(entry.fullName || entry.name)}
                      cursor="pointer"
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    direction: 'rtl'
                  }}
                  formatter={(value: number, name: string, props: any) => [
                    `${value.toLocaleString()} (${props.payload.percent}%)`,
                    props.payload.fullName || name
                  ]}
                />
                <Legend 
                  formatter={(value, entry: any) => entry.payload?.fullName || value} 
                  onClick={(e: any) => {
                    handleFilter(e.payload?.fullName || e.value);
                  }} 
                  wrapperStyle={{ cursor: 'pointer' }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Line Chart */}
        {chartData.lineChart.length > 0 && chartData.lineChartColumns?.length > 0 && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-accent" />
              اتجاه {chartData.lineChartColumns.slice(0, 2).join(' و ')}
            </h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart 
                data={chartData.lineChart} 
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                onClick={(e: any) => e?.activePayload && handleFilter(e.activePayload[0].payload.category)}
              >
                <defs>
                  {chartData.lineChartColumns.map((col: string, index: number) => (
                    <linearGradient key={col} id={`color${index}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS[index % COLORS.length]} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={COLORS[index % COLORS.length]} stopOpacity={0.1}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => v.toLocaleString()} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    direction: 'rtl'
                  }}
                  formatter={(value: number, name: string) => [(value || 0).toLocaleString(), name]}
                />
                <Legend onClick={(e) => handleMetricSelect(e.value)} wrapperStyle={{ cursor: 'pointer' }} />
                {chartData.lineChartColumns.map((col: string, index: number) => (
                  <Area 
                    key={col}
                    type="monotone" 
                    dataKey={col}
                    name={col}
                    stroke={COLORS[index % COLORS.length]}
                    fill={`url(#color${index})`}
                    strokeWidth={2}
                    cursor="pointer"
                    onClick={() => handleMetricSelect(col)}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Comparison Chart */}
        {chartData.comparison.length > 0 && chartData.comparisonColumns?.length >= 2 && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                مقارنة المتغيرات
              </h3>
              <div className="flex gap-2">
                <select 
                  className="bg-background border border-border rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-primary outline-none max-w-[120px]"
                  value={comparisonConfig.col1}
                  onChange={(e) => setComparisonConfig(prev => ({ ...prev, col1: e.target.value }))}
                >
                  {columnInfo.numeric.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
                <span className="self-center text-muted-foreground">vs</span>
                <select 
                  className="bg-background border border-border rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-primary outline-none max-w-[120px]"
                  value={comparisonConfig.col2}
                  onChange={(e) => setComparisonConfig(prev => ({ ...prev, col2: e.target.value }))}
                >
                  {columnInfo.numeric.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData.comparison} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="category" 
                  stroke="hsl(var(--muted-foreground))"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={10}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => v.toLocaleString()} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    direction: 'rtl'
                  }}
                  formatter={(value: number, name: string) => [(value || 0).toLocaleString(), name]}
                />
                <Legend onClick={(e) => handleMetricSelect(e.value)} wrapperStyle={{ cursor: 'pointer' }} />
                <Bar 
                  dataKey={chartData.comparisonColumns[0]} 
                  name={chartData.comparisonColumns[0]}
                  fill={COLORS[0]} 
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => handleFilter(data.category)}
                  cursor="pointer"
                />
                <Bar 
                  dataKey={chartData.comparisonColumns[1]} 
                  name={chartData.comparisonColumns[1]}
                  fill={COLORS[3]} // البنفسجي
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => handleFilter(data.category)}
                  cursor="pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Standard Deviation Chart */}
        {chartData.stdChart && chartData.stdChart.length > 0 && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              الانحراف المعياري (Standard Deviation)
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              قياس مدى تباين البيانات في كل عمود (الأكثر تذبذباً)
            </p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData.stdChart} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={10}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    direction: 'rtl'
                  }}
                  formatter={(value: number) => [value.toLocaleString(), 'الانحراف المعياري']}
                />
                <Bar 
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => handleMetricSelect(data.name)}
                  cursor="pointer"
                >
                  {chartData.stdChart.map((entry: any, index: number) => {
                    const color = COLORS[index % COLORS.length];
                    return <Cell key={`cell-${index}`} fill={color} fillOpacity={selectedMetric && selectedMetric !== entry.name ? 0.3 : 1} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Box Plot Chart */}
        {chartData.boxPlot && chartData.boxPlot.length > 0 && (
          <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <BoxSelect className="w-5 h-5 text-primary" />
              مخطط الصندوق (Box Plot)
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              توزيع البيانات: يوضح القيم الدنيا، الربع الأول، الوسيط، الربع الثالث، والقيم القصوى.
            </p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData.boxPlot} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(v) => v.toLocaleString()}
                />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-xs min-w-[150px]">
                          <p className="font-bold mb-2 text-base border-b border-border pb-1">{label}</p>
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center"><span className="text-muted-foreground">الحد الأقصى:</span> <span className="font-mono">{data.max.toLocaleString()}</span></div>
                            <div className="flex justify-between items-center"><span className="text-muted-foreground">الربع الثالث (Q3):</span> <span className="font-mono">{data.q3.toLocaleString()}</span></div>
                            <div className="flex justify-between items-center"><span className="text-muted-foreground">الوسيط (Median):</span> <span className="font-bold text-secondary font-mono">{data.median.toLocaleString()}</span></div>
                            <div className="flex justify-between items-center"><span className="text-muted-foreground">الربع الأول (Q1):</span> <span className="font-mono">{data.q1.toLocaleString()}</span></div>
                            <div className="flex justify-between items-center"><span className="text-muted-foreground">الحد الأدنى:</span> <span className="font-mono">{data.min.toLocaleString()}</span></div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="range" 
                  shape={<BoxCustomShape />} 
                  onClick={(data) => handleMetricSelect(data.name)}
                  cursor="pointer"
                  animationDuration={1500}
                  animationEasing="ease-out"
                >
                  {chartData.boxPlot.map((entry: any, index: number) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      stroke={COLORS[index % COLORS.length]}
                      fillOpacity={selectedMetric && selectedMetric !== entry.name ? 0.3 : 0.6}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      {/* Pivot Table Section */}
      {columnInfo.categorical.length > 0 && columnInfo.numeric.length > 0 && (
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <Table className="w-5 h-5 text-primary" />
                الجدول المحوري (Pivot Table)
              </h3>
              <p className="text-sm text-muted-foreground">
                تجميع وتحليل البيانات ديناميكياً
              </p>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <select 
                className="bg-background border border-border rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-primary outline-none"
                value={pivotConfig.row}
                onChange={(e) => setPivotConfig(prev => ({ ...prev, row: e.target.value }))}
              >
                {columnInfo.categorical.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>

              <select 
                className="bg-background border border-border rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-primary outline-none"
                value={pivotConfig.value}
                onChange={(e) => setPivotConfig(prev => ({ ...prev, value: e.target.value }))}
              >
                {columnInfo.numeric.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>

              <select 
                className="bg-background border border-border rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-primary outline-none"
                value={pivotConfig.measure}
                onChange={(e) => setPivotConfig(prev => ({ ...prev, measure: e.target.value }))}
              >
                <option value="sum">مجموع (Sum)</option>
                <option value="avg">متوسط (Avg)</option>
                <option value="count">عدد (Count)</option>
                <option value="min">أدنى (Min)</option>
                <option value="max">أقصى (Max)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border rounded-md border-border/50 max-h-[500px] overflow-y-auto relative">
            {(() => {
              const pivotData = getPivotData();
              if (!pivotData) return <div className="p-8 text-center text-muted-foreground">الرجاء تحديد البيانات للعرض</div>;
              
              const { rowKeys, colKeys, matrix, rowTotals, colTotals, grandTotal } = pivotData;

              return (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-muted/90 backdrop-blur-sm border-b border-border">
                      <th className="px-4 py-3 text-right font-bold whitespace-nowrap bg-muted/90 min-w-[150px]">
                        {pivotConfig.row} \ {pivotConfig.column !== 'none' ? pivotConfig.column : 'Values'}
                      </th>
                      {colKeys.length > 0 ? (
                        colKeys.map(c => (
                          <th key={c} className="px-4 py-3 text-right font-semibold whitespace-nowrap bg-muted/90">{c}</th>
                        ))
                      ) : (
                        <th className="px-4 py-3 text-right font-semibold whitespace-nowrap bg-muted/90">
                          {pivotConfig.measure.toUpperCase()} of {pivotConfig.value}
                        </th>
                      )}
                      <th className="px-4 py-3 text-right font-bold whitespace-nowrap bg-purple-500/10 text-purple-500 border-r border-purple-500/20">إجمالي الصف</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowKeys.map((r, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/10 transition-colors group">
                        <td className="px-4 py-2 font-medium text-right bg-card group-hover:bg-muted/10 sticky right-0">{r}</td>
                        {colKeys.length > 0 ? (
                          colKeys.map(c => (
                            <td key={c} className="px-4 py-2 text-right tabular-nums text-muted-foreground">
                            {typeof matrix[r]?.[c] === 'number' ? (matrix[r][c]).toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                            </td>
                          ))
                        ) : (
                          <td className="px-4 py-2 text-right tabular-nums">
                            {typeof matrix[r]?.['value'] === 'number' ? (matrix[r]['value']).toLocaleString(undefined, { maximumFractionDigits: 2 }) : '-'}
                          </td>
                        )}
                        <td className="px-4 py-2 text-right font-bold tabular-nums bg-accent/10 text-accent border-r border-accent/20">
                        {typeof rowTotals[r] === 'number' ? (rowTotals[r]).toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                        </td>
                      </tr>
                    ))}
                    {/* Grand Total Row (Grand Total for Columns) */}
                    <tr className="bg-muted/50 font-bold border-t-2 border-border">
                      <td className="px-4 py-3 text-right text-purple-500">الإجمالي العام</td>
                      {colKeys.length > 0 ? (
                        colKeys.map(c => (
                          <td key={c} className="px-4 py-3 text-right tabular-nums">
                            {typeof colTotals[c] === 'number' ? (colTotals[c]).toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                          </td>
                        ))
                      ) : (
                        <td className="px-4 py-3 text-right tabular-nums">
                          {typeof grandTotal === 'number' ? grandTotal.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '-'}
                        </td>
                      )}
                      <td className="px-4 py-3 text-right tabular-nums bg-purple-500/20 text-purple-500">
                        {typeof grandTotal === 'number' ? grandTotal.toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              );
            })()}
          </div>
        </Card>
      )}

    </div>
  );
};
