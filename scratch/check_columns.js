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

async function checkColumns() {
  // Let's select a row from job_seeker_profiles and hr_profiles to see what columns they have
  const { data: seekerData, error: seekerError } = await supabase
    .from("job_seeker_profiles")
    .select("*")
    .limit(1);

  const { data: hrData, error: hrError } = await supabase
    .from("hr_profiles")
    .select("*")
    .limit(1);

  console.log("job_seeker_profiles columns query result:", { seekerData, seekerError });
  console.log("hr_profiles columns query result:", { hrData, hrError });
}

checkColumns();
