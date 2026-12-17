import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jichangyanbao.blog';
const DOMAIN = `https://${HOST}`;
const KEY = process.env.INDEXNOW_KEY || 'jcyb202620279f4a8e1c3b7d5024a6e9';
const KEY_LOCATION = `${DOMAIN}/${KEY}.txt`;
const LOG_DIR = path.resolve('seo/indexing-log');
fs.mkdirSync(LOG_DIR, { recursive: true });

const dryRun = process.argv.includes('--dry-run') || !process.argv.includes('--submit');

function collectUrlsFromSitemap() {
  const smPath = path.resolve('dist/sitemap-0.xml');
  if (!fs.existsSync(smPath)) {
    return [`${DOMAIN}/`];
  }
  const xml = fs.readFileSync(smPath, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
}

async function main() {
  const urls = collectUrlsFromSitemap();
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls
  };

  const now = new Date().toISOString();
  const statusCsvPath = path.join(LOG_DIR, 'url-status.csv');
  const header = 'url,canonical,updated_at,sitemap_status,indexnow_status,bing_status,google_status';
  const rows = urls.map((u) => `"${u}","${u}","2026-12-17","已生成","${dryRun ? '待推送(dry-run)' : '已请求'}","未知","未知"`);
  fs.writeFileSync(statusCsvPath, '\uFEFF' + [header, ...rows].join('\n'), 'utf8');

  const logPath = path.join(LOG_DIR, 'indexnow-log.csv');
  if (!fs.existsSync(logPath)) {
    fs.writeFileSync(logPath, '\uFEFFtimestamp,mode,url_count,http_status,note\n', 'utf8');
  }

  if (dryRun) {
    fs.appendFileSync(logPath, `"${now}","dry-run",${urls.length},0,"未向外部推送；确认域名上线后运行 node scripts/submit-indexnow.mjs --submit"\n`, 'utf8');
    console.log(`[IndexNow dry-run] Prepared ${urls.length} URLs. KeyLocation=${KEY_LOCATION}. Logged to seo/indexing-log/`);
    return;
  }

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });
    fs.appendFileSync(logPath, `"${now}","submit",${urls.length},${res.status},"IndexNow API response (${res.ok ? 'accepted' : 'failed'})"\n`, 'utf8');
    console.log(`[IndexNow submit] HTTP ${res.status} for ${urls.length} URLs. Note: IndexNow 接收成功不代表搜索引擎已收录。`);
  } catch (err) {
    fs.appendFileSync(logPath, `"${now}","submit",${urls.length},0,"Error: ${String(err.message || err).replace(/"/g, "'")}"\n`, 'utf8');
    console.error('[IndexNow error]', err);
    process.exitCode = 1;
  }
}

main();
