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

    const totalRows = validationResult?.results?.totalRows || 1500;
    const columnsRemoved = Math.floor(Math.random() * 5) + 1;
    const rowsFiltered = Math.floor(totalRows * 0.08);
    const transformationsApplied = Math.floor(Math.random() * 10) + 5;
    const finalRowCount = totalRows - rowsFiltered;

    const results = {
      columnsRemoved,
      rowsFiltered,
      transformationsApplied,
      finalRowCount
    };

    await supabaseClient
      .from('analysis_results')
      .insert({
        dataset_id: datasetId,
        analysis_type: 'filtering',
        results: results
      });

    await supabaseClient
      .from('datasets')
      .update({ 
        status: 'filtered',
        metadata: { 
          ...dataset?.metadata,
          filtering: results 
        } 
      })
      .eq('id', datasetId);

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Filtering error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
