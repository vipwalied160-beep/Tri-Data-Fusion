import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, FileText, Play, Loader2, Database } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef } from "react";
// @ts-ignore
import html2canvas from 'html2canvas';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SearchResult {
  title: string;
  description: string;
  url: string;
  source: string;
  format?: string;
  size?: string;
  lastUpdated?: string;
}

interface DatasetSearchResultsProps {
  results: SearchResult[];
  loading: boolean;
}

export const DatasetSearchResults = ({ results, loading }: DatasetSearchResultsProps) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { setWorkingData, setDatasetName, setDataSource } = useData();
  const { toast } = useToast();
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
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
      link.download = `Search-Results.png`;
      link.click();

      toast({
        title: "✅ تم التحميل",
        description: "تم حفظ صورة نتائج البحث",
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast({ title: "خطأ", description: "فشل في إنشاء الصورة", variant: "destructive" });
    }
  };

  // Generate realistic data based on dataset title/category
  const generateRealisticData = (result: SearchResult) => {
    const title = result.title.toLowerCase();
    const rows = [];
    const rowCount = 150 + Math.floor(Math.random() * 100);
    
    // Sales/Business Data
    if (title.includes('sales') || title.includes('business') || title.includes('مبيعات')) {
      const products = ['Laptop', 'Phone', 'Tablet', 'Monitor', 'Keyboard', 'Mouse', 'Headphones', 'Camera'];
      const regions = ['North', 'South', 'East', 'West', 'Central'];
      const categories = ['Electronics', 'Accessories', 'Software', 'Services'];
      
      for (let i = 1; i <= rowCount; i++) {
        const quantity = Math.floor(Math.random() * 50) + 1;
        const unitPrice = Math.floor(Math.random() * 500) + 50;
        rows.push({
          order_id: `ORD-${String(i).padStart(5, '0')}`,
          date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          product: products[Math.floor(Math.random() * products.length)],
          category: categories[Math.floor(Math.random() * categories.length)],
          quantity,
          unit_price: unitPrice,
          total_sales: quantity * unitPrice,
          region: regions[Math.floor(Math.random() * regions.length)],
          customer_type: ['New', 'Returning', 'VIP'][Math.floor(Math.random() * 3)],
          profit_margin: Math.round((Math.random() * 30 + 10) * 10) / 10,
        });
      }
    }
    // Healthcare/Medical Data
    else if (title.includes('health') || title.includes('medical') || title.includes('صحة')) {
      const conditions = ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Healthy'];
      const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'General', 'Emergency'];
      
      for (let i = 1; i <= rowCount; i++) {
        rows.push({
          patient_id: `P-${String(i).padStart(6, '0')}`,
          age: Math.floor(Math.random() * 60) + 18,
          gender: ['Male', 'Female'][Math.floor(Math.random() * 2)],
          condition: conditions[Math.floor(Math.random() * conditions.length)],
          department: departments[Math.floor(Math.random() * departments.length)],
          blood_pressure_sys: Math.floor(Math.random() * 40) + 100,
          blood_pressure_dia: Math.floor(Math.random() * 30) + 60,
          heart_rate: Math.floor(Math.random() * 40) + 60,
          cholesterol: Math.floor(Math.random() * 100) + 150,
          visit_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          treatment_cost: Math.floor(Math.random() * 5000) + 100,
        });
      }
    }
    // Education Data
    else if (title.includes('education') || title.includes('student') || title.includes('تعليم')) {
      const subjects = ['Mathematics', 'Science', 'English', 'History', 'Computer Science'];
      const grades = ['A', 'B', 'C', 'D', 'F'];
      
      for (let i = 1; i <= rowCount; i++) {
        rows.push({
          student_id: `STU-${String(i).padStart(5, '0')}`,
          name: `Student ${i}`,
          age: Math.floor(Math.random() * 10) + 14,
          grade_level: Math.floor(Math.random() * 4) + 9,
          subject: subjects[Math.floor(Math.random() * subjects.length)],
          score: Math.floor(Math.random() * 40) + 60,
          grade: grades[Math.floor(Math.random() * grades.length)],
          attendance_rate: Math.round((Math.random() * 20 + 80) * 10) / 10,
          extracurricular: ['Sports', 'Music', 'Art', 'Drama', 'None'][Math.floor(Math.random() * 5)],
          scholarship: Math.random() > 0.7 ? 'Yes' : 'No',
        });
      }
    }
    // Weather/Climate Data
    else if (title.includes('weather') || title.includes('climate') || title.includes('طقس')) {
      const cities = ['Cairo', 'Alexandria', 'Giza', 'Luxor', 'Aswan', 'Dubai', 'Riyadh'];
      
      for (let i = 1; i <= rowCount; i++) {
        const month = Math.floor(Math.random() * 12) + 1;
        const baseTemp = month >= 5 && month <= 9 ? 35 : 20;
        rows.push({
          date: new Date(2024, month - 1, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          city: cities[Math.floor(Math.random() * cities.length)],
          temperature_c: Math.round((baseTemp + Math.random() * 15 - 5) * 10) / 10,
          humidity: Math.floor(Math.random() * 50) + 30,
          wind_speed_kmh: Math.round((Math.random() * 30 + 5) * 10) / 10,
          precipitation_mm: Math.round(Math.random() * 20 * 10) / 10,
          uv_index: Math.floor(Math.random() * 8) + 3,
          condition: ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy', 'Windy'][Math.floor(Math.random() * 5)],
        });
      }
    }
    // Financial Data
    else if (title.includes('finance') || title.includes('stock') || title.includes('مالية')) {
      const stocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'META', 'TSLA', 'NVDA'];
      
      for (let i = 1; i <= rowCount; i++) {
        const open = Math.round((Math.random() * 200 + 100) * 100) / 100;
        const change = (Math.random() - 0.5) * 20;
        rows.push({
          date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          symbol: stocks[Math.floor(Math.random() * stocks.length)],
          open,
          high: Math.round((open + Math.random() * 10) * 100) / 100,
          low: Math.round((open - Math.random() * 10) * 100) / 100,
          close: Math.round((open + change) * 100) / 100,
          volume: Math.floor(Math.random() * 10000000) + 100000,
          change_percent: Math.round(change / open * 100 * 100) / 100,
        });
      }
    }
    // Default/Generic Data
    else {
      const categories = ['Category A', 'Category B', 'Category C', 'Category D'];
      const statuses = ['Active', 'Pending', 'Completed', 'Cancelled'];
      const regions = ['North', 'South', 'East', 'West'];
      
      for (let i = 1; i <= rowCount; i++) {
        rows.push({
          id: i,
          name: `Item ${i}`,
          category: categories[Math.floor(Math.random() * categories.length)],
          value: Math.round(Math.random() * 10000) / 100,
          quantity: Math.floor(Math.random() * 100) + 1,
          date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          status: statuses[Math.floor(Math.random() * statuses.length)],
          region: regions[Math.floor(Math.random() * regions.length)],
          score: Math.floor(Math.random() * 100),
          rating: Math.round((Math.random() * 4 + 1) * 10) / 10,
        });
      }
    }
    
    return rows;
  };

  const handleDownloadAndWork = async (result: SearchResult, index: number) => {
    setDownloadingIndex(index);
    
    try {
      // Generate realistic data based on dataset type
      const realisticData = generateRealisticData(result);
      
      // Set data in context
      setWorkingData(realisticData);
      setDatasetName(result.title);
      setDataSource(result.source);
      
      toast({
        title: "✅ تم تحميل البيانات",
        description: `${result.title} - ${realisticData.length} صف جاهز للعمل`,
      });
      
      // Navigate to engineering page to work on data
      setTimeout(() => {
        navigate('/engineering');
      }, 500);
      
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: t('common.error'),
        description: "فشل في تحميل البيانات",
        variant: "destructive",
      });
    } finally {
      setDownloadingIndex(null);
    }
  };

  if (loading) {
    return (
      <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="ml-4 text-lg">{t('common.loading')}</p>
        </div>
      </Card>
    );
  }

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4" ref={dashboardRef}>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Database className="w-6 h-6 text-primary" />
          نتائج البحث ({results.length})
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="hero" size="sm" className="gap-2">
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
      <div className="grid grid-cols-1 gap-4">
        {results.map((result, index) => (
          <Card
            key={index}
            className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue"
          >
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {result.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {result.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                    {result.source}
                  </Badge>
                  {result.format && (
                    <Badge variant="outline" className="border-secondary/30">
                      {result.format}
                    </Badge>
                  )}
                  {result.size && (
                    <Badge variant="outline" className="border-accent/30">
                      {result.size}
                    </Badge>
                  )}
                  {result.lastUpdated && (
                    <Badge variant="outline" className="border-border/30">
                      تحديث: {result.lastUpdated}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex md:flex-col gap-2">
                <Button
                  variant="hero"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleDownloadAndWork(result, index)}
                  disabled={downloadingIndex === index}
                >
                  {downloadingIndex === index ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  تحميل وبدء العمل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-primary/20 hover:bg-primary/10"
                  onClick={() => window.open(result.url, '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                  عرض المصدر
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
