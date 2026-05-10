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

    // Get dataset info
    const { data: dataset, error: datasetError } = await supabaseClient
      .from('datasets')
      .select('*')
      .eq('id', datasetId)
      .single();

    if (datasetError) throw datasetError;

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabaseClient
      .storage
      .from('datasets')
      .download(dataset.file_path);

    if (downloadError) throw downloadError;

    // Parse file based on type
    let rows = 0;
    let errors = 0;
    let warnings = 0;
    const errorTypes: { type: string; count: number }[] = [];

    if (dataset.file_type === 'text/csv' || dataset.file_type.includes('csv')) {
      const text = await fileData.text();
      const lines = text.split('\n').filter(line => line.trim());
      rows = lines.length - 1; // Exclude header

      // Simple validation
      const header = lines[0].split(',');
      const columnCount = header.length;

      for (let i = 1; i < lines.length; i++) {
        const columns = lines[i].split(',');
        if (columns.length !== columnCount) {
          errors++;
        }
        // Check for empty values
        if (columns.some(col => !col.trim())) {
          warnings++;
        }
      }

      errorTypes.push(
        { type: 'قيم ناقصة', count: warnings },
        { type: 'تنسيق غير صالح', count: errors }
      );
    } else {
      // For other file types, do basic size validation
      rows = Math.floor(fileData.size / 100); // Estimate
    }

    const results = {
      totalRows: rows,
      errors: errors,
      warnings: warnings,
      validRows: rows - errors,
      errorTypes: errorTypes
    };

    // Save results to database
    await supabaseClient
      .from('analysis_results')
      .insert({
        dataset_id: datasetId,
        analysis_type: 'validation',
        results: results
      });

    // Update dataset status
    await supabaseClient
      .from('datasets')
      .update({ status: 'validated', metadata: { validation: results } })
      .eq('id', datasetId);

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Validation error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
