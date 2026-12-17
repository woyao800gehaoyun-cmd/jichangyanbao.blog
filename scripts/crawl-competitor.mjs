import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://airpoty.co';
const OUT_DIR = path.resolve('research/competitor');
fs.mkdirSync(OUT_DIR, { recursive: true });

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
};

async function fetchText(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: HEADERS, redirect: 'follow', signal: controller.signal });
    const text = await res.text();
    clearTimeout(timer);
    return { ok: res.ok, status: res.status, finalUrl: res.url, text, contentType: res.headers.get('content-type') || '' };
  } catch (err) {
    clearTimeout(timer);
    return { ok: false, status: 0, finalUrl: url, text: '', error: String(err.message || err), contentType: '' };
  }
}

function decodeHtml(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html = '') {
  return decodeHtml(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '));
}

function extractMeta(html, attrName, attrVal) {
  const re1 = new RegExp(`<meta[^>]*${attrName}=["']${attrVal}["'][^>]*content=["']([^"']*)["'][^>]*>`, 'i');
  const re2 = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${attrVal}["'][^>]*>`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtml(m[1]) : '';
}

function extractAllTags(html, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const txt = stripTags(m[1]);
    if (txt) out.push(txt);
  }
  return out;
}

function extractLinks(html, baseUrl) {
  const re = /<a[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const links = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const u = new URL(m[1], baseUrl);
      if (u.origin === new URL(BASE).origin) {
        u.hash = '';
        links.push({ url: u.href, text: stripTags(m[2]) });
      }
    } catch {}
  }
  return links;
}

function extractJsonLdTypes(html) {
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const types = new Set();
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1]);
      const visit = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(visit); return; }
        if (node['@type']) {
          if (Array.isArray(node['@type'])) node['@type'].forEach(t => types.add(String(t)));
          else types.add(String(node['@type']));
        }
        if (node['@graph']) visit(node['@graph']);
      };
      visit(obj);
    } catch {}
  }
  return [...types];
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function main() {
  const crawlLog = [];
  const discoveredUrls = new Set([`${BASE}/`]);

  // 1. robots.txt
  const robots = await fetchText(`${BASE}/robots.txt`);
  crawlLog.push({ url: `${BASE}/robots.txt`, status: robots.status, state: robots.ok ? '已成功抓取' : '未能访问', note: robots.error || `len=${robots.text.length}` });
  const sitemapCandidates = new Set([`${BASE}/sitemap.xml`, `${BASE}/sitemap_index.xml`, `${BASE}/sitemap-index.xml`, `${BASE}/rss.xml`]);
  if (robots.ok) {
    for (const line of robots.text.split(/\r?\n/)) {
      const m = line.match(/sitemap:\s*(\S+)/i);
      if (m) sitemapCandidates.add(m[1].trim());
    }
  }

  // 2. sitemaps
  const visitedSitemaps = new Set();
  const queueSitemaps = [...sitemapCandidates];
  while (queueSitemaps.length > 0) {
    const smUrl = queueSitemaps.shift();
    if (visitedSitemaps.has(smUrl)) continue;
    visitedSitemaps.add(smUrl);
    const res = await fetchText(smUrl);
    crawlLog.push({ url: smUrl, status: res.status, state: res.ok ? '已成功抓取' : '未能访问', note: res.error || `len=${res.text.length}` });
    if (res.ok && res.text.includes('<loc>')) {
      const locs = [...res.text.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(m => m[1].trim());
      for (const loc of locs) {
        if (loc.endsWith('.xml')) queueSitemaps.push(loc);
        else if (loc.startsWith(BASE)) discoveredUrls.add(loc);
      }
    }
  }

  // 3. Homepage first to discover nav links
  const homeRes = await fetchText(`${BASE}/`);
  let navLinks = [];
  if (homeRes.ok) {
    const links = extractLinks(homeRes.text, `${BASE}/`);
    navLinks = links.slice(0, 80);
    for (const l of links) discoveredUrls.add(l.url);
  }

  // Crawl up to 60 unique public pages (BFS)
  const urlsToCrawl = [...discoveredUrls].slice(0, 80);
  const visited = new Set();
  const pages = [];

  for (let i = 0; i < urlsToCrawl.length && visited.size < 65; i++) {
    const url = urlsToCrawl[i];
    if (visited.has(url) || /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|xml|pdf|zip)$/i.test(url)) continue;
    visited.add(url);

    const res = url === `${BASE}/` ? homeRes : await fetchText(url);
    if (!res.ok) {
      crawlLog.push({ url, status: res.status, state: '未能访问', note: res.error || `HTTP ${res.status}` });
      continue;
    }

    const html = res.text;
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripTags(titleMatch[1]) : '';
    const desc = extractMeta(html, 'name', 'description');
    const keywords = extractMeta(html, 'name', 'keywords');
    const ogTitle = extractMeta(html, 'property', 'og:title');
    const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
    const canonical = canonicalMatch ? canonicalMatch[1] : '';
    const h1s = extractAllTags(html, 'h1');
    const h2s = extractAllTags(html, 'h2');
    const h3s = extractAllTags(html, 'h3');
    const textLen = stripTags(html).length;
    const links = extractLinks(html, url);
    const jsonLd = extractJsonLdTypes(html);
    const pubDate = extractMeta(html, 'property', 'article:published_time') || (html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1] || '');
    const modDate = extractMeta(html, 'property', 'article:modified_time') || (html.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1] || '');
    const imgAlts = [...html.matchAll(/<img[^>]*alt=["']([^"']*)["'][^>]*>/gi)].map(m => decodeHtml(m[1])).filter(Boolean);
    const hasSearch = /search|pagefind|搜索/i.test(html);
    const hasBreadcrumb = /breadcrumb/i.test(html);
    const faqQuestions = h3s.filter(h => /[？?]|怎么|如何|什么|为什么|是否|能否/.test(h)).slice(0, 8);

    // Add newly discovered links if we have room
    for (const l of links) {
      if (!discoveredUrls.has(l.url) && urlsToCrawl.length < 120) {
        discoveredUrls.add(l.url);
        urlsToCrawl.push(l.url);
      }
    }

    const state = title && textLen > 200 ? '已成功抓取' : '部分抓取';
    crawlLog.push({ url, status: res.status, state, note: `len=${textLen}; h1=${h1s.length}; h2=${h2s.length}` });

    pages.push({
      url,
      status: res.status,
      state,
      title,
      ogTitle,
      desc,
      keywords,
      canonical,
      h1: h1s[0] || '',
      h2s: h2s.slice(0, 12),
      h3s: h3s.slice(0, 12),
      textLen,
      internalLinkCount: links.length,
      imgAltCount: imgAlts.length,
      hasBreadcrumb,
      hasSearch,
      faqQuestions,
      pubDate,
      modDate,
      jsonLd
    });
  }

  fs.writeFileSync(path.join(OUT_DIR, 'raw-crawl.json'), JSON.stringify({
    crawledAt: new Date().toISOString(),
    robotsOk: robots.ok,
    robotsText: robots.text.slice(0, 2000),
    totalDiscovered: discoveredUrls.size,
    totalCrawled: pages.length,
    navLinks: navLinks.slice(0, 50),
    pages,
    crawlLog
  }, null, 2), 'utf8');

  console.log(`Done! Discovered=${discoveredUrls.size}, Crawled=${pages.length}, Log=${crawlLog.length}`);
}

main().catch(err => { console.error(err); process.exit(1); });
