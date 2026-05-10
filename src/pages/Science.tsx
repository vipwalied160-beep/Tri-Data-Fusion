import { Navbar } from "@/components/Navbar";
import { Brain, Cpu, Zap, Target, TrendingUp, Sparkles, Upload, ChevronLeft, ChevronRight, BarChart3, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { ThreeDBackground } from "@/components/ThreeDBackground";
import { MLModelsRunner } from "@/components/MLModelsRunner";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { AIScienceDashboard } from "@/components/AIScienceDashboard";

const Science = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('datasetId');
  const { workingData, datasetName, dataSource } = useData();
  
  const hasData = workingData && workingData.length > 0;

  // Navigate back to Analytics
  const handleGoToAnalytics = () => {
    navigate('/analytics');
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
            <h1 className="text-5xl font-bold bg-gradient-plasma bg-clip-text text-transparent">
              {t('science.labTitle')}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('science.labSubtitle')}
            </p>
          </div>

          {/* Phase Navigation - Only show when we have data */}
          {hasData && (
            <div className="flex flex-wrap justify-between items-center gap-4 p-4 bg-card/50 backdrop-blur-sm rounded-lg border border-accent/20">
              <Button
                variant="outline"
                onClick={handleGoToAnalytics}
                className="gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <BarChart3 className="w-4 h-4" />
                العودة للتحليل
              </Button>
              
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-sm">المرحلة الحالية:</span>
                <span className="font-bold text-accent">علم البيانات</span>
                <span className="text-sm">• {datasetName}</span>
              </div>
              
              <Button
                variant="outline"
                onClick={handleGoToEngineering}
                className="gap-2"
              >
                <Wrench className="w-4 h-4" />
                البدء من جديد
              </Button>
            </div>
          )}

          {/* Show AI Science Dashboard if we have data */}
          {hasData ? (
            <>
              <AIScienceDashboard data={workingData} datasetName={datasetName || 'Dataset'} />
              
              {/* Bottom Navigation */}
              <div className="flex justify-between items-center pt-6 border-t border-border/50">
                <Button
                  variant="outline"
                  onClick={handleGoToAnalytics}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  السابق: تحليل البيانات
                </Button>
                
                <div className="text-center">
                  <p className="text-muted-foreground text-sm mb-2">🎉 اكتمل تدفق البيانات!</p>
                  <Button
                    variant="hero"
                    size="lg"
                    onClick={handleGoToEngineering}
                    className="gap-3"
                  >
                    <Wrench className="w-5 h-5" />
                    بدء مشروع جديد
                  </Button>
                </div>
              </div>
            </>
          ) : datasetId ? (
            <MLModelsRunner datasetId={datasetId} />
          ) : (
            <>
              {/* No Data State */}
              <Card className="p-8 bg-card/50 backdrop-blur-sm border-accent/30 text-center">
                <Upload className="w-16 h-16 mx-auto mb-4 text-accent/50" />
                <h3 className="text-xl font-semibold mb-2">لا توجد بيانات لعلم البيانات</h3>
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

              {/* AI Model Builder */}
              <Card className="p-8 bg-card/50 backdrop-blur-sm border-accent/30 shadow-glow-orange">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold flex items-center gap-2">
                      <Brain className="w-6 h-6 text-accent" />
                      {t('science.aiBuilder')}
                    </h2>
                    <p className="text-muted-foreground">
                      {t('science.aiBuilderDesc')}
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span>{t('science.autoFeature')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span>{t('science.modelOptimization')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span>{t('science.realtimePredictions')}</span>
                      </div>
                    </div>
                    <Button variant="hero" size="lg" onClick={() => navigate('/search')}>
                      {t('science.startBuilding')}
                    </Button>
                  </div>
                  <div className="bg-muted/20 rounded-lg p-6 border border-accent/20">
                    <div className="h-48 flex items-center justify-center">
                      <Cpu className="w-24 h-24 animate-pulse-glow text-accent" />
                    </div>
                  </div>
                </div>
              </Card>

              {/* ML Algorithms */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-card/50 backdrop-blur-sm border-accent/20 hover:border-accent/50 transition-all hover:shadow-glow-orange group">
                  <div className="space-y-4">
                    <div className="p-4 bg-accent/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <Target className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('science.classification')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('science.classificationDesc')}
                    </p>
                  </div>
                </Card>

                <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group">
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <TrendingUp className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('science.regression')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('science.regressionDesc')}
                    </p>
                  </div>
                </Card>

                <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20 hover:border-secondary/50 transition-all hover:shadow-glow-green group">
                  <div className="space-y-4">
                    <div className="p-4 bg-secondary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                      <Zap className="w-8 h-8 text-secondary" />
                    </div>
                    <h3 className="text-xl font-semibold">{t('science.clustering')}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t('science.clusteringDesc')}
                    </p>
                  </div>
                </Card>
              </div>

              {/* Model Pipeline */}
              <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
                <h2 className="text-2xl font-semibold mb-6 text-center">{t('science.pipelineTitle')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-accent">1</div>
                    <h3 className="font-semibold">{t('science.featureSelection')}</h3>
                    <p className="text-sm text-muted-foreground">{t('science.featureSelectionDesc')}</p>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-primary">2</div>
                    <h3 className="font-semibold">{t('science.modelTraining')}</h3>
                    <p className="text-sm text-muted-foreground">{t('science.modelTrainingDesc')}</p>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-secondary">3</div>
                    <h3 className="font-semibold">{t('science.validationTitle')}</h3>
                    <p className="text-sm text-muted-foreground">{t('science.validationStepDesc')}</p>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-accent">4</div>
                    <h3 className="font-semibold">{t('science.deploymentTitle')}</h3>
                    <p className="text-sm text-muted-foreground">{t('science.deploymentStepDesc')}</p>
                  </div>
                </div>
              </Card>

              {/* Supported Models */}
              <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
                <h2 className="text-2xl font-semibold mb-6">{t('science.modelsTitle')}</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-accent">{t('science.neuralNetworks')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-primary">{t('science.randomForest')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-secondary">{t('science.xgboost')}</div>
                  </div>
                  <div className="text-center p-4 bg-muted/10 rounded-lg border border-border/50">
                    <div className="text-lg font-semibold text-accent">{t('science.svm')}</div>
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

export default Science;
