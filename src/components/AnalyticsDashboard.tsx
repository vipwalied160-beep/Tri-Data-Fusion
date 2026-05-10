import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Download, TrendingUp, Activity } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useToast } from "@/hooks/use-toast";
// @ts-ignore
import html2canvas from 'html2canvas';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AnalyticsDashboardProps {
  datasetId: string;
}

export const AnalyticsDashboard = ({ datasetId }: AnalyticsDashboardProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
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
      link.download = `Analytics-Dashboard.png`;
      link.click();

      toast({
        title: "✅ تم التحميل",
        description: "تم حفظ صورة لوحة المعلومات",
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast({ title: "خطأ", description: "فشل في إنشاء الصورة", variant: "destructive" });
    }
  };

  useEffect(() => {
    loadAnalysisData();
  }, [datasetId]);

  const loadAnalysisData = async () => {
    try {
      const { data, error } = await supabase
        .from('analysis_results')
        .select('*')
        .eq('dataset_id', datasetId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedData = {
        validation: data?.find(r => r.analysis_type === 'validation')?.results,
        cleaning: data?.find(r => r.analysis_type === 'cleaning')?.results,
        filtering: data?.find(r => r.analysis_type === 'filtering')?.results,
        schema: data?.find(r => r.analysis_type === 'schema')?.results,
      };

      setAnalysisData(processedData);
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-8 bg-card/50 backdrop-blur-sm border-secondary/30">
        <div className="flex items-center justify-center h-48">
          <Activity className="w-12 h-12 animate-pulse text-secondary" />
        </div>
      </Card>
    );
  }

  const barChartData = [
    { name: t('analytics.validation'), value: analysisData?.validation?.totalRows || 0 },
    { name: t('analytics.cleaned'), value: (analysisData?.validation?.totalRows || 0) - (analysisData?.cleaning?.duplicatesRemoved || 0) },
    { name: t('analytics.filtered'), value: analysisData?.filtering?.finalRowCount || 0 },
  ];

  const lineChartData = [
    { stage: '1', errors: analysisData?.validation?.errors || 0 },
    { stage: '2', errors: analysisData?.cleaning?.duplicatesRemoved || 0 },
    { stage: '3', errors: analysisData?.cleaning?.outliersDetected || 0 },
    { stage: '4', errors: 0 },
  ];

  const pieChartData = [
    { name: t('analytics.valid'), value: (analysisData?.validation?.totalRows || 0) - (analysisData?.validation?.errors || 0) },
    { name: t('analytics.errors'), value: analysisData?.validation?.errors || 0 },
  ];

  const COLORS = ['hsl(var(--secondary))', 'hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

  return (
    <div className="space-y-6" ref={dashboardRef}>
      {/* Header with Download */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">{t('analytics.dashboardTitle')}</h2>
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

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t('analytics.totalRows')}</p>
            <p className="text-3xl font-bold text-secondary">{analysisData?.validation?.totalRows || 0}</p>
          </div>
        </Card>
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t('analytics.cleaned')}</p>
            <p className="text-3xl font-bold text-primary">{analysisData?.cleaning?.duplicatesRemoved || 0}</p>
          </div>
        </Card>
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t('analytics.filtered')}</p>
            <p className="text-3xl font-bold text-accent">{analysisData?.filtering?.rowsFiltered || 0}</p>
          </div>
        </Card>
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t('analytics.finalRows')}</p>
            <p className="text-3xl font-bold text-secondary">{analysisData?.filtering?.finalRowCount || 0}</p>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
          <h3 className="text-xl font-semibold mb-4">{t('analytics.barCharts')}</h3>
          <ChartContainer config={{}} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="hsl(var(--secondary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>

        {/* Line Chart */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
          <h3 className="text-xl font-semibold mb-4">{t('analytics.lineCharts')}</h3>
          <ChartContainer config={{}} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="stage" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="errors" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>

        {/* Pie Chart */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20">
          <h3 className="text-xl font-semibold mb-4">{t('analytics.pieCharts')}</h3>
          <ChartContainer config={{}} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="hsl(var(--primary))"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>

        {/* Predictive Analytics */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-secondary" />
            {t('analytics.predictive')}
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-secondary/10 rounded-lg">
              <p className="text-sm text-muted-foreground">{t('analytics.dataQuality')}</p>
              <p className="text-2xl font-bold text-secondary">
                {((analysisData?.filtering?.finalRowCount || 0) / (analysisData?.validation?.totalRows || 1) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg">
              <p className="text-sm text-muted-foreground">{t('analytics.cleaningEfficiency')}</p>
              <p className="text-2xl font-bold text-primary">
                {analysisData?.cleaning?.duplicatesRemoved || 0} {t('analytics.duplicatesRemoved')}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Next Step Button */}
      <Card className="p-6 bg-card/30 backdrop-blur-sm border-border/50">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-semibold">{t('analytics.readyForML')}</h3>
            <p className="text-muted-foreground">{t('analytics.readyForMLDesc')}</p>
          </div>
          <Button variant="hero" size="lg" onClick={() => window.location.href = '/science?datasetId=' + datasetId}>
            {t('analytics.goToScience')}
          </Button>
        </div>
      </Card>
    </div>
  );
};
