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
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Need service role to create & delete auth user

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase service role credentials in .env file.");
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

async function testFullSignupInsert() {
  const testEmail = "test_signup_temp_" + Date.now() + "@example.com";
  const testPassword = "TemporaryPassword123!";
  let userId = null;

  try {
    console.log("1. Creating temporary Auth user...");
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
    });

    if (authError || !authData?.user) {
      throw new Error(`Failed to create auth user: ${authError?.message}`);
    }

    userId = authData.user.id;
    console.log("✅ Auth user created with ID:", userId);

    console.log("2. Inserting user into 'users' table WITHOUT 'saved_password'...");
    const { data: dbData, error: dbError } = await supabaseAdmin
      .from("users")
      .insert({
        id: userId,
        email: testEmail,
        role: "job_seeker",
        full_name: "Test User",
        phone: "03001234567",
        email_verified: true,
      })
      .select();

    if (dbError) {
      throw new Error(`Failed to insert into users table: ${dbError.message}`);
    }

    console.log("✅ DB insert succeeded! Record:", dbData);

  } catch (error) {
    console.error("❌ Test failed:", error.message);
  } finally {
    if (userId) {
      console.log("3. Cleaning up...");
      // Delete from users table (if inserted)
      await supabaseAdmin.from("users").delete().eq("id", userId);
      // Delete from auth.users
      const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
      if (deleteError) {
        console.error("❌ Cleanup auth user failed:", deleteError.message);
      } else {
        console.log("✅ Cleanup succeeded!");
      }
    }
  }
}

testFullSignupInsert();
