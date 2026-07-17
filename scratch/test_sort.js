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

async function testSort() {
  const { data: apps, error } = await supabase
    .from("applications")
    .select("id, match_score, ai_score")
    .order("ai_score", { ascending: false, nullsFirst: false })
    .order("match_score", { ascending: false })
    .limit(5);

  if (error) {
    console.error("Error fetching applicants:", error);
  } else {
    console.log("Returned applicants order:");
    console.log(apps);
  }
}

testSort();
