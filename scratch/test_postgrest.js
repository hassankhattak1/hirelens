const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

function loadEnv() {
  const envPath = fs.existsSync('.env.local') ? '.env.local' : '.env';
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
        process.env[key] = val;
      }
    });
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testQuery() {
  const today = new Date().toISOString().split("T")[0];
  const { data, error, count } = await supabase
    .from('jobs')
    .select(`
      *,
      users!hr_id (
        full_name,
        hr_profiles (
          company_name,
          company_website
        )
      )
    `, { count: 'exact' })
    .neq("moderation_status", "rejected")
    .eq("status", "open")
    .or(`auto_generated_filters->>deadline.gte.${today},auto_generated_filters->>deadline.is.null`)
    .order("created_at", { ascending: false })
    .range(0, 9);
  
  if (error) {
    console.error("Error running query:", error);
  } else {
    console.log("Success! Count:", count);
    console.log("Returned jobs length:", data.length);
    if (data.length > 0) {
      console.log("First job title:", data[0].title);
      console.log("First job deadline:", data[0].auto_generated_filters?.deadline);
    }
  }
}

testQuery();
