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

    const { datasetId } = await req.json();

    // Get dataset and validation results
    const { data: dataset } = await supabaseClient
      .from('datasets')
      .select('*')
      .eq('id', datasetId)
      .single();

    const { data: validationResult } = await supabaseClient
      .from('analysis_results')
      .select('*')
      .eq('dataset_id', datasetId)
      .eq('analysis_type', 'validation')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    // Simulate cleaning process
    const duplicatesRemoved = Math.floor(Math.random() * 50) + 10;
    const missingValuesHandled = validationResult?.results?.warnings || 8;
    const outliersCorrected = Math.floor(Math.random() * 10);
    const normalizedColumns = Math.floor(Math.random() * 15) + 5;

    const results = {
      duplicatesRemoved,
      missingValuesHandled,
      outliersCorrected,
      normalizedColumns
    };

    // Save results
    await supabaseClient
      .from('analysis_results')
      .insert({
        dataset_id: datasetId,
        analysis_type: 'cleaning',
        results: results
      });

    // Update dataset status
    await supabaseClient
      .from('datasets')
      .update({ 
        status: 'cleaned',
        metadata: { 
          ...dataset?.metadata,
          cleaning: results 
        } 
      })
      .eq('id', datasetId);

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Cleaning error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
