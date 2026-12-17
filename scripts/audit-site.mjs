import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const EXCLUSION = JSON.parse(fs.readFileSync(path.resolve('src/data/brand-exclusion.json'), 'utf8'));
const EXCLUDED_NAMES = EXCLUSION.excludedThirdPartyBrands.map((b) => b.observedName.split(' ')[0]).filter((n) => n.length >= 2);

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function main() {
  if (!fs.existsSync(DIST)) {
    console.error('dist/ does not exist. Run npm run build first.');
    process.exit(1);
  }

  const htmlFiles = walkHtml(DIST);
  const titles = new Map();
  const descs = new Map();
  const h1Map = new Map();
  const errors = [];
  const warnings = [];
  let jsonLdCount = 0;
  let faqPageCount = 0;
  let howToCount = 0;
  let missingAltCount = 0;
  let brokenLinks = 0;
  const knownPaths = new Set();

  for (const f of htmlFiles) {
    let rel = '/' + path.relative(DIST, f).replace(/\\/g, '/');
    if (rel.endsWith('/index.html')) rel = rel.slice(0, -'index.html'.length);
    else if (rel === '/index.html') rel = '/';
    knownPaths.add(rel);
  }

  for (const f of htmlFiles) {
    const rel = path.relative(DIST, f).replace(/\\/g, '/');
    const is404 = rel === '404.html' || rel === '404/index.html';
    const html = fs.readFileSync(f, 'utf8');

    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || '';
    const desc = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)?.[1]?.trim() || '';
    const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1]?.trim() || '';
    const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());

    if (!title) errors.push(`Missing <title>: ${rel}`);
    else if (!is404) {
      if (titles.has(title)) errors.push(`Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
      else titles.set(title, rel);
    }

    if (!desc) errors.push(`Missing meta description: ${rel}`);
    else if (!is404) {
      if (descs.has(desc)) errors.push(`Duplicate meta description in ${rel} and ${descs.get(desc)}`);
      else descs.set(desc, rel);
    }

    if (h1Matches.length !== 1) errors.push(`Expected 1 <h1>, got ${h1Matches.length}: ${rel}`);
    else if (!is404) {
      const h1 = h1Matches[0];
      if (h1Map.has(h1)) warnings.push(`Duplicate <h1> "${h1}" in ${rel} and ${h1Map.get(h1)}`);
      else h1Map.set(h1, rel);
    }

    if (!canonical || !canonical.startsWith('https://jichangyanbao.blog/')) {
      errors.push(`Invalid canonical "${canonical}": ${rel}`);
    }

    // JSON-LD
    const ldScripts = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const s of ldScripts) {
      try {
        const obj = JSON.parse(s[1]);
        jsonLdCount++;
        const str = JSON.stringify(obj);
        if (str.includes('"FAQPage"')) faqPageCount++;
        if (str.includes('"HowTo"')) howToCount++;
      } catch {
        errors.push(`Invalid JSON-LD syntax in ${rel}`);
      }
    }

    // Image alt check
    const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
    for (const im of imgs) {
      if (!/\balt=["'][^"']+["']/i.test(im[0])) {
        missingAltCount++;
        errors.push(`Missing img alt in ${rel}`);
      }
    }

    // Internal link check (strip <script> so JS template literals are not treated as static HTML links)
    const htmlNoScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    const links = [...htmlNoScripts.matchAll(/href=["'](\/[^"'#?]+)["']/gi)].map((m) => m[1]);
    for (const l of links) {
      if (l.startsWith('/_astro/') || l.startsWith('/logos/') || l.startsWith('/pagefind/') || l === '/favicon.svg' || l === '/sitemap-index.xml' || l === '/robots.txt') {
        if (!fs.existsSync(path.join(DIST, l.replace(/^\//, '')))) {
          brokenLinks++;
          errors.push(`Missing static asset "${l}" in ${rel}`);
        }
        continue;
      }
      const norm = l.endsWith('/') ? l : `${l}/`;
      if (!knownPaths.has(norm) && !knownPaths.has(l)) {
        brokenLinks++;
        errors.push(`Broken internal link "${l}" in ${rel}`);
      }
    }

    // Excluded competitor brand leak check
    for (const bad of EXCLUDED_NAMES) {
      if (html.includes(bad)) {
        errors.push(`Excluded competitor brand "${bad}" leaked into ${rel}`);
      }
    }
  }

  // Required artifacts check
  const requiredFiles = [
    'dist/sitemap-index.xml',
    'dist/sitemap-0.xml',
    'dist/robots.txt',
    'dist/404.html',
    'dist/pagefind/pagefind.js',
    'dist/jcyb202620279f4a8e1c3b7d5024a6e9.txt'
  ];
  for (const rf of requiredFiles) {
    if (!fs.existsSync(path.resolve(rf))) {
      errors.push(`Missing required build artifact: ${rf}`);
    }
  }

  // Check lastmod in sitemap
  let sitemapUrlCount = 0;
  let hasLastmod = false;
  if (fs.existsSync(path.resolve('dist/sitemap-0.xml'))) {
    const sm = fs.readFileSync(path.resolve('dist/sitemap-0.xml'), 'utf8');
    sitemapUrlCount = (sm.match(/<loc>/g) || []).length;
    hasLastmod = sm.includes('<lastmod>');
    if (!hasLastmod) errors.push('Sitemap missing <lastmod> tags');
  }

  const report = {
    auditedAt: new Date().toISOString(),
    totalHtmlPages: htmlFiles.length,
    uniqueTitles: titles.size,
    uniqueDescriptions: descs.size,
    uniqueH1s: h1Map.size,
    sitemapUrlCount,
    hasLastmod,
    jsonLdBlocks: jsonLdCount,
    faqPageSchemas: faqPageCount,
    howToSchemas: howToCount,
    missingAltCount,
    brokenInternalLinks: brokenLinks,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors: errors.slice(0, 50),
    warnings: warnings.slice(0, 20)
  };

  fs.mkdirSync(path.resolve('seo/indexing-log'), { recursive: true });
  fs.writeFileSync(path.resolve('seo/indexing-log/audit-report.json'), JSON.stringify(report, null, 2), 'utf8');

  console.log(JSON.stringify(report, null, 2));
  if (errors.length > 0) process.exit(1);
}

main();
