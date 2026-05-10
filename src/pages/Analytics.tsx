import { Navbar } from "@/components/Navbar";
import { BarChart3, LineChart, PieChart, TrendingUp, Sparkles, Activity, Upload, ChevronLeft, ChevronRight, Brain, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { ThreeDBackground } from "@/components/ThreeDBackground";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { AIAnalyticsDashboard } from "@/components/AIAnalyticsDashboard";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";

const Analytics = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('datasetId');
  const { workingData, datasetName, dataSource } = useData();
  
  // Use either shared data or datasetId
  const hasData = workingData && workingData.length > 0;

  // Navigate to Science phase
  const handleGoToScience = () => {
    navigate('/science');
  };

  // Navigate back to Engineering
  const handleGoToEngineering = () => {
    navigate('/engineering');
  };
  
  return (
    <div className="min-h-screen bg-background relative">
      <ThreeDBackground />
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-16 relative z-10">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4 animate-slide-in">
            <h1 className="text-5xl font-bold bg-gradient-neon bg-clip-text text-transparent">
              {t('analytics.studioTitle')}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('analytics.studioSubtitle')}
            </p>
          </div>

          {/* Phase Navigation - Only show when we have data */}
          {hasData && (
            <div className="flex flex-wrap justify-between items-center gap-4 p-4 bg-card/50 backdrop-blur-sm rounded-lg border border-primary/20">
              <Button
                variant="outline"
                onClick={handleGoToEngineering}
                className="gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <Wrench className="w-4 h-4" />
                العودة للهندسة
              </Button>
              
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-sm">المرحلة الحالية:</span>
                <span className="font-bold text-primary">تحليل البيانات</span>
                <span className="text-sm">• {datasetName}</span>
              </div>
              
              <Button
                variant="hero"
                onClick={handleGoToScience}
                className="gap-2"
              >
                <Brain className="w-4 h-4" />
                التالي: علم البيانات
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Show AI Dashboard if we have data from context */}
          {hasData ? (
            <>
              <AIAnalyticsDashboard data={workingData} datasetName={datasetName || 'Dataset'} />
              
              {/* Bottom Navigation */}
              <div className="flex justify-between items-center pt-6 border-t border-border/50">
                <Button
                  variant="outline"
                  onClick={handleGoToEngineering}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  السابق: هندسة البيانات
                </Button>
                
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleGoToScience}
                  className="gap-3"
                >
                  <Brain className="w-5 h-5" />
                  التالي: علم البيانات والتعلم الآلي
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </>
          ) : datasetId ? (
            <AnalyticsDashboard datasetId={datasetId} />
          ) : (
            <>
              {/* No Data State */}
              <Card className="p-8 bg-card/50 backdrop-blur-sm border-primary/30 text-center">
                <Upload className="w-16 h-16 mx-auto mb-4 text-primary/50" />
                <h3 className="text-xl font-semibold mb-2">لا توجد بيانات للتحليل</h3>
                <p className="text-muted-foreground mb-4">ابحث عن بيانات أو ارفع ملف للبدء</p>
                <div className="flex gap-4 justify-center">
                  <Button variant="hero" onClick={() => navigate('/search')}>
                    البحث عن بيانات
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/engineering')}>
                    رفع ملف
                  </Button>
                </div>
              </Card>

              {/* Dashboard Preview */}
              <Card className="p-8 bg-card/50 backdrop-blur-sm border-secondary/30 shadow-glow-green">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-secondary" />
                      {t('analytics.realtimeDashboard')}
                    </h2>
                    <p className="text-muted-foreground">
                      {t('analytics.dashboardDesc')}
                    </p>
                    <Button variant="hero" size="lg" onClick={() => navigate('/search')}>
                      {t('analytics.launchDashboard')}
                    </Button>
                  </div>
                  <div className="bg-muted/20 rounded-lg p-6 border border-secondary/20">
                    <div className="h-48 flex items-center justify-center text-muted-foreground">
                      <Activity className="w-24 h-24 animate-pulse-glow text-secondary" />
                    </div>
                  </div>
                </div>
              </Card>

              {/* Visualization Types */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20 hover:border-secondary/50 transition-all hover:shadow-glow-green group">
                  <div className="space-y-4">
                    <div className="p-4 bg-secondary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <BarChart3 className="w-8 h-8 text-secondary" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('analytics.barCharts')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('analytics.barChartsDesc')}
                    </p>
                  </div>
                </Card>

                <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group">
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <LineChart className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('analytics.lineCharts')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('analytics.lineChartsDesc')}
                    </p>
                  </div>
                </Card>

                <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20 hover:border-accent/50 transition-all hover:shadow-glow-orange group">
                  <div className="space-y-4">
                    <div className="p-4 bg-accent/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <PieChart className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('analytics.pieCharts')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('analytics.pieChartsDesc')}
                    </p>
                  </div>
                </Card>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6 bg-card/30 backdrop-blur-sm border-border/50">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-secondary/10 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-secondary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">{t('analytics.predictive')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('analytics.predictiveDesc')}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 bg-card/30 backdrop-blur-sm border-border/50">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Activity className="w-6 h-6 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">{t('analytics.liveData')}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t('analytics.liveDataDesc')}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Analytics Tools */}
              <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
                <h2 className="text-2xl font-semibold mb-6">{t('analytics.toolsTitle')}</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-secondary">{t('analytics.correlation')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-primary">{t('analytics.segmentation')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-accent">{t('analytics.statisticalTests')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-secondary">{t('analytics.pivotTables')}</div>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Analytics;
