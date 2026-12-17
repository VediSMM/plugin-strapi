const fs = require('node:fs');
const path = require('node:path');
const { root } = require('./helpers');

const files = [];
function collect(directory) {
  const full = path.join(root, directory);
  if (!fs.existsSync(full)) return;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const entryPath = path.join(full, entry.name);
    if (entry.isDirectory()) collect(path.relative(root, entryPath));
    if (entry.isFile() && /\.(m?js|json|md|yml|yaml|sh)$/.test(entry.name)) files.push(entryPath);
  }
}

for (const dir of ['admin', 'server', 'tests', '.github', 'docs', 'marketplace', 'scripts']) collect(dir);
files.push(path.join(root, 'package.json'));

for (const file of files.sort()) {
  const contents = fs.readFileSync(file, 'utf8');
  if (contents.trim() === '') {
    throw new Error(`Empty file: ${file}`);
  }
  if (!file.includes('/tests/') && contents.includes('secret-token')) {
    throw new Error(`Secret fixture leaked into package source: ${file}`);
  }
}

console.log(`Static analysis checked ${files.length} source files.`);
