const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const lines = fs.readFileSync(path.join(root, 'data', 'catalog-images.ts'), 'utf8').split(/\r?\n/);
const images = [];
for (const line of lines) {
  const m = line.match(/^(\s*)"([^"]+)":\s*"([^"]+)",\s*$/);
  if (m) images.push({ product: m[2], file: m[3] });
}
const missing = images.filter((x) => !fs.existsSync(path.join(root, 'public', x.file)));
console.log(JSON.stringify({ mapped: images.length, missing }, null, 2));
