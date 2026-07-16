const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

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

async function inspect() {
  console.log("Fetching columns of applications table...");
  const { data, error } = await supabase.from('applications').select('*').limit(1);
  if (error) {
    console.error("Error:", error);
  } else if (data && data.length > 0) {
    console.log("Sample application columns:", Object.keys(data[0]));
    console.log("Full data:", data[0]);
  } else {
    console.log("Applications table is empty, checking structure via empty select...");
    const { data: emptyData, error: emptyError } = await supabase.from('applications').select('*').limit(0);
    if (emptyError) {
      console.error("Error empty:", emptyError);
    } else {
      // If we don't have rows, we can see if there is another way.
      console.log("Empty data keys:", emptyData);
    }
  }
}

inspect();
