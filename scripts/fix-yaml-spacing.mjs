import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('src/content/articles');
let fixed = 0;

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
  const fp = path.join(dir, f);
  const raw = fs.readFileSync(fp, 'utf8');
  const m = raw.match(/^(---\r?\n[\s\S]*?\r?\n---)/);
  if (!m) continue;
  let fm = m[1];
  const orig = fm;
  fm = fm
    .replace(/\{\s*name\s*:/g, '{ name: ')
    .replace(/,\s*text\s*:/g, ', text: ')
    .replace(/\{\s*q\s*:/g, '{ q: ')
    .replace(/,\s*a\s*:/g, ', a: ')
    .replace(/:\s+"/g, ': "');
  if (fm !== orig) {
    fs.writeFileSync(fp, fm + raw.slice(m[1].length), 'utf8');
    fixed++;
    console.log('Fixed YAML spacing:', f);
  }
}
console.log('Total files fixed:', fixed);
