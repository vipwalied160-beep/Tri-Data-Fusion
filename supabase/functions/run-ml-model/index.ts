import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { datasetId, modelType } = await req.json();

    // Simulate ML model execution with realistic results
    const simulateModel = (type: string) => {
      const baseAccuracy = 70 + Math.random() * 25;
      const trainingTime = 2 + Math.random() * 8;
      
      const results: any = {
        accuracy: baseAccuracy.toFixed(2),
        trainingTime: trainingTime.toFixed(2),
        timestamp: new Date().toISOString(),
      };

      switch (type) {
        case 'classification':
          results.metrics = {
            precision: (baseAccuracy + Math.random() * 5).toFixed(2),
            recall: (baseAccuracy - Math.random() * 5).toFixed(2),
            f1Score: baseAccuracy.toFixed(2),
          };
          results.classes = Math.floor(Math.random() * 5) + 2;
          break;
        case 'regression':
          results.metrics = {
            mse: (Math.random() * 0.5).toFixed(4),
            rmse: (Math.random() * 0.7).toFixed(4),
            r2Score: (0.7 + Math.random() * 0.25).toFixed(2),
          };
          break;
        case 'clustering':
          results.clusters = Math.floor(Math.random() * 5) + 3;
          results.metrics = {
            silhouetteScore: (0.4 + Math.random() * 0.4).toFixed(2),
            inertia: (Math.random() * 1000).toFixed(2),
          };
          break;
        case 'svm':
          results.kernel = ['linear', 'rbf', 'poly'][Math.floor(Math.random() * 3)];
          results.metrics = {
            precision: (baseAccuracy + Math.random() * 5).toFixed(2),
            recall: (baseAccuracy - Math.random() * 5).toFixed(2),
            f1Score: baseAccuracy.toFixed(2),
            supportVectors: Math.floor(Math.random() * 500) + 100,
          };
          break;
      }

      return results;
    };

    const results = simulateModel(modelType);

    // Save results to database
    await supabaseClient
      .from('analysis_results')
      .insert({
        dataset_id: datasetId,
        analysis_type: `ml_${modelType}`,
        results: results
      });

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('ML Model error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
