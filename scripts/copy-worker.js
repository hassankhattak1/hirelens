const fs = require("fs");
const path = require("path");

const src = path.join(__dirname, "../node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const dest = path.join(__dirname, "../public/pdf.worker.min.mjs");

const publicDir = path.join(__dirname, "../public");
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

try {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log("PDF.js worker copied to public directory successfully!");
  } else {
    console.error("Source worker file not found at:", src);
    process.exit(1);
  }
} catch (err) {
  console.error("Failed to copy PDF.js worker:", err);
  process.exit(1);
}
