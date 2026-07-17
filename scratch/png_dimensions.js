const fs = require('fs');
const path = require('path');

const pngPath = path.join(__dirname, '../public/logo.png');
if (fs.existsSync(pngPath)) {
  const buffer = fs.readFileSync(pngPath);
  // PNG dimensions are at offset 16 (width: 4 bytes, height: 4 bytes)
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  console.log(`Dimensions of public/logo.png: ${width}x${height}`);
} else {
  console.log('logo.png not found');
}
