const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../app/hr/settings/page.tsx'),
  path.join(__dirname, '../app/dashboard/settings/page.tsx'),
  path.join(__dirname, '../app/dashboard/superadmin/SuperadminDashboard.tsx')
];

files.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    const newContent = content.replace(/bg-zinc-955/g, 'bg-zinc-950');
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Updated ${filePath}`);
  } else {
    console.log(`File not found: ${filePath}`);
  }
});
