import { Navbar } from "@/components/Navbar";
import { useState, useEffect, useRef } from "react";
import { FileCheck, Database, Filter, Wand2, Play, Brain, Loader2, Download, BarChart3, Zap, TableProperties, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/FileUpload";
import { DataProcessingWizard } from "@/components/DataProcessingWizard";
import { ThreeDBackground } from "@/components/ThreeDBackground";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useLocation } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { exportToExcel } from "@/utils/excelExporter";
// @ts-ignore
import html2canvas from 'html2canvas';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Engineering = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [uploadedDataset, setUploadedDataset] = useState<{ id: string; name: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const { workingData, datasetName, setWorkingData } = useData();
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
      link.download = `Engineering-Hub-${datasetName || 'dataset'}.png`;
      link.click();

      toast({
        title: "✅ تم التحميل",
        description: "تم حفظ صورة هندسة البيانات",
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast({ title: "خطأ", description: "فشل في إنشاء الصورة", variant: "destructive" });
    }
  };
  
  // Check if we have data from search
  const hasSharedData = workingData && workingData.length > 0;
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && !hasSharedData) {
        // Allow access if we have shared data, otherwise redirect
        navigate('/auth');
      }
    });
  }, [navigate, hasSharedData]);

  // Reset wizard when loading new data from Navbar
  useEffect(() => {
    if (location.state?.newLoad) {
      setShowWizard(false);
      setUploadedDataset(null);
      window.history.replaceState({}, document.title); // Clear state
    }
  }, [location.state]);

  const handleGoToAnalytics = () => {
    if (hasSharedData) {
      navigate('/analytics');
    } else if (uploadedDataset) {
      navigate(`/analytics?datasetId=${uploadedDataset.id}`);
    }
  };

  const handleGoToScience = () => {
    if (hasSharedData) {
      navigate('/science');
    } else if (uploadedDataset) {
      navigate(`/science?datasetId=${uploadedDataset.id}`);
    }
  };

  const handleStartEngineering = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "يجب تسجيل الدخول",
          description: "يرجى تسجيل الدخول لبدء عملية هندسة البيانات",
          variant: "destructive",
        });
        navigate('/auth');
        return;
      }

      setIsImporting(true);

      // Prepare file content
      const fileName = `${datasetName || 'dataset'}.json`;
      const fileContent = JSON.stringify(workingData);
      const filePath = `${user.id}/${Date.now()}_${fileName}`;
      
      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('datasets')
        .upload(filePath, new Blob([fileContent], { type: 'application/json' }), {
          contentType: 'application/json',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Create DB record
      const { data: dataset, error: dbError } = await supabase
        .from('datasets')
        .insert({
          user_id: user.id,
          name: datasetName || 'Search Result Dataset',
          file_path: filePath,
          file_type: 'application/json',
          file_size: fileContent.length,
          status: 'uploaded'
        })
        .select('id, name')
        .single();

      if (dbError) throw dbError;
      if (!dataset) throw new Error("فشل في إنشاء سجل البيانات");

      // Set uploaded dataset to trigger wizard
      setUploadedDataset({ id: dataset.id, name: dataset.name });
      setShowWizard(true);
      
      // Clear working data to switch view to Wizard
      // setWorkingData(null); // Keep data for the wizard to process realistically

      toast({
        title: "✅ تم البدء",
        description: "تم تحضير البيانات للمعالجة",
      });

    } catch (error: any) {
      console.error('Error starting engineering:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في بدء المعالجة",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };
  
  const handleDownloadData = () => {
    if (workingData) {
      exportToExcel(workingData, datasetName || 'dataset');
      toast({
        title: "✅ تم التحميل",
        description: "تم تحميل ملف البيانات بصيغة Excel",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <ThreeDBackground />
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-16 relative z-10" ref={dashboardRef}>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex justify-end mb-4">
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
          <div className="text-center space-y-4 animate-slide-in relative">
            <h1 className="text-5xl font-bold bg-gradient-cyber bg-clip-text text-transparent">
              {t('eng.title')}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('eng.subtitle')}
            </p>
          </div>

          {/* Show data from search if available */}
          {hasSharedData && !showWizard && (
            <Card className="p-6 bg-gradient-to-br from-primary/20 to-secondary/10 border-primary/30">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Brain className="w-12 h-12 text-primary" />
                  <div>
                    <h3 className="text-xl font-bold">البيانات الأصلية (Original Data)</h3>
                    <p className="text-muted-foreground">
                      {datasetName} - {workingData.length} صف
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button 
                    variant="default" 
                    className="gap-2 bg-primary hover:bg-primary/90" 
                    onClick={handleStartEngineering}
                    disabled={isImporting}
                  >
                    {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    بدء هندسة البيانات
                  </Button>
                  <Button variant="outline" className="gap-2" onClick={handleDownloadData}>
                    <Download className="w-4 h-4" />
                    تحميل Excel
                  </Button>
                  <Button variant="hero" className="gap-2" onClick={handleGoToAnalytics}>
                    <Play className="w-4 h-4" />
                    تحليل البيانات
                  </Button>
                  <Button variant="outline" className="gap-2" onClick={handleGoToScience}>
                    <Brain className="w-4 h-4" />
                    علم البيانات
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setWorkingData(null)}
                    className="text-muted-foreground"
                  >
                    مسح البيانات
                  </Button>
                </div>
              </div>
              
              {/* Quick Stats Dashboard */}
              <div className="grid grid-cols-3 gap-4 mt-6 mb-4">
                <div className="p-4 bg-card/50 rounded-xl border border-primary/20 flex flex-col items-center justify-center hover:bg-primary/5 transition-colors">
                  <Layers className="w-5 h-5 text-primary mb-2" />
                  <div className="text-2xl font-bold text-foreground">{workingData.length.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground font-medium">سجل (Rows)</div>
                </div>
                <div className="p-4 bg-card/50 rounded-xl border border-secondary/20 flex flex-col items-center justify-center hover:bg-secondary/5 transition-colors">
                  <TableProperties className="w-5 h-5 text-secondary mb-2" />
                  <div className="text-2xl font-bold text-foreground">{Object.keys(workingData[0] || {}).length}</div>
                  <div className="text-xs text-muted-foreground font-medium">عمود (Columns)</div>
                </div>
                <div className="p-4 bg-card/50 rounded-xl border border-accent/20 flex flex-col items-center justify-center hover:bg-accent/5 transition-colors">
                  <Zap className="w-5 h-5 text-accent mb-2" />
                  <div className="text-2xl font-bold text-foreground">{Object.values(workingData[0] || {}).filter(v => typeof v === 'number').length}</div>
                  <div className="text-xs text-muted-foreground font-medium">حقل رقمي</div>
                </div>
              </div>
              
              {/* Data Preview */}
              <div className="mt-4 overflow-auto max-h-[300px] border rounded-md border-border/50">
                <table className="min-w-full text-sm relative">
                  <thead>
                    <tr className="border-b border-border bg-muted/20">
                      {Object.keys(workingData[0] || {}).map(col => (
                        <th key={col} className="px-3 py-3 text-right font-bold text-primary whitespace-nowrap sticky top-0 bg-card z-10">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {workingData.slice(0, 50).map((row, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                        {Object.keys(workingData[0] || {}).map((col, j) => (
                          <td key={j} className="px-3 py-2 text-right whitespace-nowrap">{String(row[col] ?? '')}</td>
                        ))}
                      </tr>
                    ))}
                    {workingData.length > 50 && (
                      <tr>
                        <td colSpan={Object.keys(workingData[0] || {}).length} className="p-4 text-center text-muted-foreground bg-muted/5 text-xs">... تم عرض أول 50 صف فقط لتحسين الأداء ...</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Upload Section - Show if no shared data */}
          {!hasSharedData && !showWizard && (
            <FileUpload 
              onUploadSuccess={(id, name) => {
                setUploadedDataset({ id, name });
                setShowWizard(true);
              }}
            />
          )}

          {/* Data Processing Wizard */}
          {showWizard && uploadedDataset && (
            <DataProcessingWizard 
              datasetId={uploadedDataset.id}
              fileName={uploadedDataset.name}
              initialData={workingData || []}
              onCancel={() => setShowWizard(false)}
            />
          )}

          {/* Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group">
              <div className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <FileCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{t('eng.validation')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('eng.validationDesc')}
                </p>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20 hover:border-secondary/50 transition-all hover:shadow-glow-green group">
              <div className="space-y-4">
                <div className="p-4 bg-secondary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <Wand2 className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold">{t('eng.cleaning')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('eng.cleaningDesc')}
                </p>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20 hover:border-accent/50 transition-all hover:shadow-glow-orange group">
              <div className="space-y-4">
                <div className="p-4 bg-accent/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <Filter className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">{t('eng.filtering')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('eng.filteringDesc')}
                </p>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group">
              <div className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <Database className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{t('eng.schema')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('eng.schemaDesc')}
                </p>
              </div>
            </Card>
          </div>

          {/* Process Steps */}
          <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
            <h2 className="text-2xl font-semibold mb-6 text-center">{t('eng.pipeline')}</h2>
            <div className="flex flex-col md:flex-row justify-around items-center gap-6">
              <div className="text-center space-y-2">
                <Database className="w-10 h-10 mx-auto text-primary" />
                <h3 className="font-semibold text-lg">{t('eng.ingest')}</h3>
              </div>
              <div className="text-2xl font-thin text-muted-foreground hidden md:block">&rarr;</div>
              <div className="text-center space-y-2">
                <Wand2 className="w-10 h-10 mx-auto text-secondary" />
                <h3 className="font-semibold text-lg">{t('eng.transform')}</h3>
              </div>
              <div className="text-2xl font-thin text-muted-foreground hidden md:block">&rarr;</div>
              <div className="text-center space-y-2">
                <BarChart3 className="w-10 h-10 mx-auto text-accent" />
                <h3 className="font-semibold text-lg">{t('analytics.title')}</h3>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Engineering;
