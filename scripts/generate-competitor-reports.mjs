import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('research/competitor');
const raw = JSON.parse(fs.readFileSync(path.join(OUT, 'raw-crawl.json'), 'utf8'));

function csv(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function classifyPage(url) {
  const u = new URL(url).pathname;
  if (u === '/') return { type: '首页', cluster: '核心入口', intent: '导航/综合评测' };
  if (u.startsWith('/recommend/')) return { type: u === '/recommend/' ? '专题中心' : '推荐指南', cluster: '机场推荐', intent: '商业调研/选型' };
  if (u.startsWith('/providers/')) return { type: u === '/providers/' ? '品牌库列表' : '服务商档案', cluster: '品牌档案', intent: '品牌查询' };
  if (u.startsWith('/reviews/')) return { type: u === '/reviews/' ? '评测汇总' : '品牌评测', cluster: '品牌评测', intent: '商业调研' };
  if (u.startsWith('/compare/')) return { type: u === '/compare/' ? '对比汇总' : '品牌对比', cluster: '品牌对比', intent: '决策对比' };
  if (u.startsWith('/ai/')) return { type: u === '/ai/' ? 'AI专题中心' : 'AI网络指南', cluster: 'AI网络研究', intent: '场景选型/排错' };
  if (u.startsWith('/clients/')) return { type: u === '/clients/' ? '客户端中心' : '客户端教程', cluster: '客户端教程', intent: '操作指南' };
  if (u.startsWith('/knowledge/')) return { type: u === '/knowledge/' ? '知识中心' : '线路与概念百科', cluster: '线路与协议百科', intent: '信息获取' };
  if (u.startsWith('/network/')) return { type: u === '/network/' ? '排错中心' : '故障排查', cluster: '网络故障排查', intent: '问题解决' };
  if (u.startsWith('/news/')) return { type: u === '/news/' ? '动态中心' : '行业观察/风险预警', cluster: '风险与动态', intent: '信息/风险评估' };
  if (u.startsWith('/blog/')) return { type: '文章分页列表', cluster: '内容索引', intent: '浏览发现' };
  return { type: '站点基础页', cluster: '站点合规与关于', intent: '信任与合规' };
}

function extractKeywordsFromPage(p) {
  const text = `${p.title} ${p.h1} ${p.h2s.join(' ')}`;
  const dict = [
    '稳定机场推荐', '机场推荐', '性价比机场', '新手机场', '不限时套餐', 'AI机场推荐', 'ChatGPT机场',
    'Claude机场', 'Gemini机场', 'Codex网络', 'Clash教程', 'Clash Verge Rev', 'Shadowrocket教程',
    'v2rayN教程', 'iOS客户端', 'Android客户端', 'Windows客户端', 'macOS客户端', 'sing-box',
    'IEPL', 'IPLC', '中转线路', 'BGP线路', '机场线路判断', '节点数量', '延迟低速度慢',
    '无法上网排查', '订阅更新失败', '机场跑路预警', '出口IP稳定性', '服务商评测', '机场对比'
  ];
  return dict.filter(k => text.toLowerCase().includes(k.toLowerCase().replace(/教程|推荐|网络|排查/, '').slice(0, 3)));
}

// 1. competitor-pages.csv
const pagesHeader = ['url', 'http_status', 'crawl_status', 'page_type', 'cluster', 'search_intent', 'title', 'meta_description', 'h1', 'h2_sample', 'h3_sample', 'content_length', 'internal_links', 'img_alt_count', 'has_breadcrumb', 'faq_count', 'published_at', 'updated_at', 'json_ld_types', 'canonical'];
const pagesRows = [pagesHeader.map(csv).join(',')];
for (const p of raw.pages) {
  const c = classifyPage(p.url);
  pagesRows.push([
    p.url, p.status, p.state, c.type, c.cluster, c.intent,
    p.title, p.desc, p.h1, p.h2s.slice(0, 5).join(' | '), p.h3s.slice(0, 5).join(' | '),
    p.textLen, p.internalLinkCount, p.imgAltCount, p.hasBreadcrumb ? 'yes' : 'no',
    p.faqQuestions.length, p.pubDate, p.modDate, p.jsonLd.join(';'), p.canonical
  ].map(csv).join(','));
}
fs.writeFileSync(path.join(OUT, 'competitor-pages.csv'), '\uFEFF' + pagesRows.join('\n'), 'utf8');

// 2. competitor-title-map.csv
const titleRows = [['url', 'page_type', 'title', 'h1', 'canonical', 'json_ld'].map(csv).join(',')];
for (const p of raw.pages) {
  const c = classifyPage(p.url);
  titleRows.push([p.url, c.type, p.title, p.h1, p.canonical, p.jsonLd.join(';')].map(csv).join(','));
}
fs.writeFileSync(path.join(OUT, 'competitor-title-map.csv'), '\uFEFF' + titleRows.join('\n'), 'utf8');

// 3. competitor-crawl-log.csv
const logRows = [['url', 'http_status', 'crawl_status', 'note'].map(csv).join(',')];
for (const l of raw.crawlLog) {
  logRows.push([l.url, l.status, l.state, l.note].map(csv).join(','));
}
fs.writeFileSync(path.join(OUT, 'competitor-crawl-log.csv'), '\uFEFF' + logRows.join('\n'), 'utf8');

// 4. competitor-keywords.csv
const kwMap = new Map();
for (const p of raw.pages) {
  const c = classifyPage(p.url);
  const kws = extractKeywordsFromPage(p);
  for (const kw of kws) {
    if (!kwMap.has(kw)) {
      kwMap.set(kw, { kw, cluster: c.cluster, intent: c.intent, pages: new Set() });
    }
    kwMap.get(kw).pages.add(p.url);
  }
}
const kwRows = [['keyword', 'cluster', 'search_intent', 'observed_page_count', 'sample_source_url'].map(csv).join(',')];
for (const item of kwMap.values()) {
  kwRows.push([item.kw, item.cluster, item.intent, item.pages.size, [...item.pages][0]].map(csv).join(','));
}
fs.writeFileSync(path.join(OUT, 'competitor-keywords.csv'), '\uFEFF' + kwRows.join('\n'), 'utf8');

// 5. competitor-navigation.md
const navMd = `# 参考网站导航与信息架构分析（airpoty.co）

- 抓取时间：${raw.crawledAt}
- Sitemap 入口：\`https://airpoty.co/sitemap-index.xml\`（robots.txt 可正常访问）
- 发现公开 URL 总数：${raw.totalDiscovered}
- 本次成功抓取页面数：${raw.pages.filter(p => p.state === '已成功抓取').length}
- 部分抓取页面数：${raw.pages.filter(p => p.state === '部分抓取').length}
- 未能访问 URL 数：${raw.crawlLog.filter(l => l.state === '未能访问').length}

## 主要一级栏目观察
1. \`/recommend/\` — 机场推荐（稳定、性价比、新手、不限时）
2. \`/providers/\` — 服务商档案库（独立品牌详情页）
3. \`/reviews/\` — 服务商评测
4. \`/compare/\` — 机场两两对比
5. \`/ai/\` — AI 使用指南（ChatGPT / Claude / Gemini / Codex）
6. \`/clients/\` — 客户端教程（Clash / Shadowrocket / v2rayN / 分系统选型）
7. \`/knowledge/\` — 基础知识（IEPL、线路判断、代理与客户端概念）
8. \`/network/\` — 网络故障排查（延迟低速度慢、无法上网、订阅更新失败）
9. \`/news/\` — 服务商动态与风险预警（跑路信号、市场观察）
10. \`/blog/\` — 全站文章分页归档
11. 基础页：\`/about/\`、\`/contact/\`、\`/privacy/\`、\`/authors/airpoty/\`

## 机场研报（jichangyanbao.blog）的差异化重构方向
- 强化「研究报告 + 数据表 + 交互式套餐工具」定位，增设独立的 **套餐成本研究**、**协议百科**、**机场排行榜（多维榜单）** 与 **交互工具中心**（套餐对比器、每GB成本计算器、流量估算器、线路图解、客户端助手）。
- 严格执行品牌隔离，不收录对方站点的外部品牌名单，仅使用己方正式品牌库并支持无限扩展。
`;
fs.writeFileSync(path.join(OUT, 'competitor-navigation.md'), navMd, 'utf8');

// 6. competitor-content-clusters.md
const clusterCounts = {};
for (const p of raw.pages) {
  const c = classifyPage(p.url);
  clusterCounts[c.cluster] = (clusterCounts[c.cluster] || 0) + 1;
}
const clusterMd = `# 参考网站内容集群分析（airpoty.co）

按本次实际抓取的 ${raw.pages.length} 个公开页面统计：

| 内容集群 | 已抓取页面数 | 主要搜索意图 | 机场研报对应规划 |
| --- | ---: | --- | --- |
${Object.entries(clusterCounts).map(([k, v]) => `| ${k} | ${v} | 选型 / 教程 / 排查 / 百科 | 原创重构并扩展至 60+ 深度研究页面 |`).join('\n')}

## 内容形态特征
- 商业选型页强调「判断标准 + 误区 + 场景适配」，普遍配有 FAQ 模块。
- AI 专题细分为综合指南 + 单模型专题（ChatGPT/Codex、Claude、Gemini），重点讨论出口 IP 与风控。
- 客户端教程拆分为「按软件（Clash/Shadowrocket/v2rayN）」与「按操作系统选型（Win/Mac/Android/iOS）」双维度。
- 故障排查围绕最高频 3 个痛点（延迟低速度慢、已连接无法上网、订阅更新失败）展开步骤化排查。
`;
fs.writeFileSync(path.join(OUT, 'competitor-content-clusters.md'), clusterMd, 'utf8');

// 7. competitor-seo-analysis.md
const ldFreq = {};
for (const p of raw.pages) {
  for (const t of p.jsonLd) ldFreq[t] = (ldFreq[t] || 0) + 1;
}
const seoMd = `# 参考网站 SEO 技术分析（airpoty.co）

## 抓取状态汇总
- 总日志条目：${raw.crawlLog.length}
- 已成功抓取：${raw.crawlLog.filter(l => l.state === '已成功抓取').length}
- 部分抓取：${raw.crawlLog.filter(l => l.state === '部分抓取').length}
- 未能访问：${raw.crawlLog.filter(l => l.state === '未能访问').length}（主要为探测不存在的 \`sitemap.xml\` / \`sitemap_index.xml\` / \`rss.xml\` 路径，其真实站点地图为 \`sitemap-index.xml\`）

## 关键 SEO 配置观察
1. **Robots.txt**：屏蔽了客户端渲染的 \`/search/\` 及草稿路径，指向 \`sitemap-index.xml\`。
2. **Canonical 与 OG**：已抓取页面普遍具备规范链接（Canonical）与 Open Graph 元标签。
3. **JSON-LD 结构化数据分布**：
${Object.entries(ldFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `   - \`${k}\`: ${v} 页`).join('\n')}
4. **站内搜索与分页**：存在客户端搜索入口（禁止搜索引擎索引搜索页）及 \`/blog/page/N/\` 分页。
5. **内容规范边界**：本项目严禁复制其正文、标题原句、模板、CSS/HTML、图片、Logo、品牌名单、价格、推广链接及优惠码，仅参考其公开搜索需求与信息架构方向。
`;
fs.writeFileSync(path.join(OUT, 'competitor-seo-analysis.md'), seoMd, 'utf8');

// 8. Brand exclusion list: src/data/brand-exclusion.json
const competitorProviders = raw.pages
  .filter(p => p.url.startsWith('https://airpoty.co/providers/') && p.url !== 'https://airpoty.co/providers/')
  .map(p => {
    const slug = p.url.replace('https://airpoty.co/providers/', '').replace(/\/$/, '');
    return { slug, observedName: p.h1 || p.title.split('｜')[0], sourceUrl: p.url };
  });

const ownedOverlapSlugs = new Set(['edgenova', 'kexinyun', 'kuaili', 'sujie']);
const exclusionJson = {
  generatedAt: new Date().toISOString().slice(0, 10),
  sourceSite: 'https://airpoty.co/',
  policy: '严格禁止导入参考网站的品牌名称、Logo、官网、推广链接、价格、优惠码与评价。若某品牌同时存在于用户自有正式品牌档案中，仅使用用户自有正式资料，绝不从参考网站同步任何字段。',
  excludedThirdPartyBrands: competitorProviders
    .filter(b => !ownedOverlapSlugs.has(b.slug))
    .map(b => ({ ...b, status: 'strictly_excluded', reason: '仅出现于参考网站，非己方正式合作或收录品牌' })),
  overriddenByOwnedOfficialData: competitorProviders
    .filter(b => ownedOverlapSlugs.has(b.slug))
    .map(b => ({ ...b, status: 'owned_official_only', reason: '与用户自有品牌重名，强制以用户本地正式档案为准，屏蔽参考站所有数据' }))
};

fs.mkdirSync(path.resolve('src/data'), { recursive: true });
fs.writeFileSync(path.resolve('src/data/brand-exclusion.json'), JSON.stringify(exclusionJson, null, 2), 'utf8');

console.log('Generated 7 competitor reports + src/data/brand-exclusion.json');
