import fs from 'node:fs';
import path from 'node:path';

const expected = {
  guangnianti: { url: 'https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu', promo: 'GNT80', order: 1 },
  jilianyun: { url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW', promo: 'JLY888', order: 2 },
  bianyuanjiedian: { url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL', promo: 'xk808', order: 3 },
  kuaili: { url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY', promo: 'kl888', order: 4 },
  sujie: { url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w', promo: 'sujie888', order: 5 },
  kexinyun: { url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6', promo: 'kxy80', order: 6 }
};

const errors = [];
for (const [slug, exp] of Object.entries(expected)) {
  const j = JSON.parse(fs.readFileSync(path.resolve('src/data/airports/entries', `${slug}.json`), 'utf8'));
  if (j.register_url !== exp.url) errors.push(`${slug} register_url mismatch: ${j.register_url}`);
  if (j.official_url !== exp.url) errors.push(`${slug} official_url mismatch: ${j.official_url}`);
  if (j.promo_code !== exp.promo) errors.push(`${slug} promo_code mismatch: ${j.promo_code}`);
  if (j.display_order !== exp.order) errors.push(`${slug} display_order mismatch: ${j.display_order}`);
}

const allowedUrls = new Set(Object.values(expected).map((x) => x.url));
const artDir = path.resolve('src/content/articles');
const artFiles = fs.readdirSync(artDir).filter((f) => f.endsWith('.md'));
let affLinkHits = 0;

for (const f of artFiles) {
  const txt = fs.readFileSync(path.join(artDir, f), 'utf8');
  const urls = txt.match(/https?:\/\/[^\s)"'>]+aff\.[^\s)"'>`]+/gi) || [];
  for (const rawUrl of urls) {
    const u = rawUrl.replace(/[。，、；：]+$/, '');
    affLinkHits++;
    if (!allowedUrls.has(u)) {
      errors.push(`Unexpected aff URL in ${f}: ${u}`);
    }
  }
}

// Also verify built HTML dist/ has only allowed aff URLs
function walkHtml(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkHtml(full));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const htmlFiles = walkHtml(path.resolve('dist'));
let distAffHits = 0;
for (const hf of htmlFiles) {
  const html = fs.readFileSync(hf, 'utf8');
  const urls = html.match(/https?:\/\/[^\s)"'<>]+aff\.[^\s)"'<>]+/gi) || [];
  for (const u of urls) {
    distAffHits++;
    if (!allowedUrls.has(u)) {
      errors.push(`Unexpected aff URL in dist ${path.relative(path.resolve('dist'), hf)}: ${u}`);
    }
  }
}

console.log(
  JSON.stringify(
    {
      brandJsonChecked: Object.keys(expected).length,
      articlesChecked: artFiles.length,
      articleAffLinkHits: affLinkHits,
      distHtmlChecked: htmlFiles.length,
      distAffLinkHits: distAffHits,
      errorCount: errors.length,
      errors
    },
    null,
    2
  )
);

if (errors.length > 0) process.exit(1);
