const anonKey = "sb_publishable__yESdj2Gq6W12jO8pRkpyg_bwHyGowF";

async function checkEndpoint(tableName) {
  const url = `https://qnmtbqjedrxeaeorbiis.supabase.co/rest/v1/${tableName}?select=*`;
  try {
    const res = await fetch(url, {
      headers: {
        "apikey": anonKey,
        "Authorization": `Bearer ${anonKey}`
      }
    });
    
    console.log(`Endpoint: ${tableName}`);
    console.log(`Status: ${res.status} ${res.statusText}`);
    const json = await res.json();
    console.log(JSON.stringify(json).substring(0, 300));
    console.log("------------------------");
  } catch (err) {
    console.error(`Error checking ${tableName}:`, err);
  }
}

async function run() {
  await checkEndpoint("users");
  await checkEndpoint("jobs");
  await checkEndpoint("applications");
}

run();
