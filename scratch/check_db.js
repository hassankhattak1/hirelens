const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

// Read env file manually
const envPath = path.resolve(__dirname, "../.env");
const envContent = fs.readFileSync(envPath, "utf-8");
const env = {};
envContent.split("\n").forEach(line => {
  const parts = line.split("=");
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts.slice(1).join("=").trim();
    env[key] = val;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing env keys!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function test() {
  console.log("Checking users table...");
  const { data: users, error: usersErr } = await supabase.from("users").select("count").limit(1);
  if (usersErr) {
    console.error("Error querying users table:", usersErr.message);
  } else {
    console.log("Users table exists! Count:", users);
  }

  console.log("Checking jobs table...");
  const { data: jobs, error: jobsErr } = await supabase.from("jobs").select("count").limit(1);
  if (jobsErr) {
    console.error("Error querying jobs table:", jobsErr.message);
  } else {
    console.log("Jobs table exists! Count:", jobs);
  }
}

test();
