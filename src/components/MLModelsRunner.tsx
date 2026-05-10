import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Loader2, CheckCircle2, Target, TrendingUp, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

interface MLModelsRunnerProps {
  datasetId: string;
}

type ModelType = 'classification' | 'regression' | 'clustering' | 'svm';
type ModelStatus = 'pending' | 'running' | 'completed' | 'error';

export const MLModelsRunner = ({ datasetId }: MLModelsRunnerProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [modelStatuses, setModelStatuses] = useState<Record<ModelType, ModelStatus>>({
    classification: 'pending',
    regression: 'pending',
    clustering: 'pending',
    svm: 'pending',
  });
  const [results, setResults] = useState<Record<ModelType, any>>({
    classification: null,
    regression: null,
    clustering: null,
    svm: null,
  });
  const [overallProgress, setOverallProgress] = useState(0);

  const runModel = async (modelType: ModelType) => {
    setModelStatuses(prev => ({ ...prev, [modelType]: 'running' }));

    try {
      const { data, error } = await supabase.functions.invoke('run-ml-model', {
        body: { datasetId, modelType }
      });

      if (error) throw error;

      setResults(prev => ({ ...prev, [modelType]: data }));
      setModelStatuses(prev => ({ ...prev, [modelType]: 'completed' }));

      toast({
        title: t('common.success'),
        description: `${t(`science.${modelType}`)} ${t('science.completed')}`,
      });

      updateProgress();
    } catch (error: any) {
      console.error(`Error running ${modelType}:`, error);
      setModelStatuses(prev => ({ ...prev, [modelType]: 'error' }));
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const runAllModels = async () => {
    for (const modelType of ['classification', 'regression', 'clustering', 'svm'] as ModelType[]) {
      await runModel(modelType);
    }
  };

  const updateProgress = () => {
    const completed = Object.values(modelStatuses).filter(s => s === 'completed').length;
    setOverallProgress((completed / 4) * 100);
  };

  const getModelIcon = (modelType: ModelType) => {
    switch (modelType) {
      case 'classification': return Target;
      case 'regression': return TrendingUp;
      case 'clustering': return Zap;
      case 'svm': return Brain;
    }
  };

  const getStatusIcon = (status: ModelStatus) => {
    if (status === 'completed') return <CheckCircle2 className="w-5 h-5 text-secondary" />;
    if (status === 'running') return <Loader2 className="w-5 h-5 animate-spin text-primary" />;
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">{t('science.mlPipeline')}</h2>
          <p className="text-muted-foreground">{t('science.mlPipelineDesc')}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={runAllModels} variant="hero" disabled={Object.values(modelStatuses).some(s => s === 'running')}>
            <Brain className="w-4 h-4 mr-2" />
            {t('science.runAllModels')}
          </Button>
        </div>
      </div>

      {/* Overall Progress */}
      <Card className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">{t('science.overallProgress')}</span>
            <span className="text-sm text-muted-foreground">{overallProgress.toFixed(0)}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>
      </Card>

      {/* Models Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(['classification', 'regression', 'clustering', 'svm'] as ModelType[]).map((modelType) => {
          const Icon = getModelIcon(modelType);
          const status = modelStatuses[modelType];
          const result = results[modelType];

          return (
            <Card key={modelType} className="p-6 bg-card/50 backdrop-blur-sm border-accent/20 hover:border-accent/50 transition-all">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-accent/10 rounded-lg">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">{t(`science.${modelType}`)}</h3>
                      <p className="text-sm text-muted-foreground">{t(`science.${modelType}Desc`)}</p>
                    </div>
                  </div>
                  {getStatusIcon(status)}
                </div>

                {result && (
                  <div className="space-y-2 p-4 bg-muted/10 rounded-lg">
                    <div className="flex justify-between">
                      <span className="text-sm">{t('science.accuracy')}</span>
                      <span className="text-sm font-bold text-secondary">{result.accuracy}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">{t('science.trainingTime')}</span>
                      <span className="text-sm font-bold text-primary">{result.trainingTime}s</span>
                    </div>
                    {result.metrics && (
                      <div className="flex justify-between">
                        <span className="text-sm">{t('science.f1Score')}</span>
                        <span className="text-sm font-bold text-accent">{result.metrics.f1Score}</span>
                      </div>
                    )}
                  </div>
                )}

                <Button
                  onClick={() => runModel(modelType)}
                  disabled={status === 'running' || status === 'completed'}
                  variant={status === 'completed' ? 'outline' : 'default'}
                  className="w-full"
                >
                  {status === 'running' ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('common.processing')}
                    </>
                  ) : status === 'completed' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {t('science.completed')}
                    </>
                  ) : (
                    t('science.runModel')
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Pipeline Visualization */}
      <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
        <h3 className="text-2xl font-semibold mb-6 text-center">{t('science.pipelineTitle')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: 1, key: 'featureSelection', color: 'accent' },
            { step: 2, key: 'modelTraining', color: 'primary' },
            { step: 3, key: 'validationTitle', color: 'secondary' },
            { step: 4, key: 'deploymentTitle', color: 'accent' },
          ].map(({ step, key, color }) => (
            <div key={step} className="text-center space-y-2">
              <div className={`text-3xl font-bold text-${color}`}>{step}</div>
              <h4 className="font-semibold">{t(`science.${key}`)}</h4>
              <p className="text-sm text-muted-foreground">{t(`science.${key}Desc`)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
