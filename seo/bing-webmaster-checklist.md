# Bing Webmaster Tools 与 IndexNow 接入准备清单（jichangyanbao.blog）

> **声明**：当前尚未获得站点所有者对 Bing Webmaster Tools / Google Search Console / DNS 的实际登录授权，以下项目均为**已完成本地准备、待上线后由站点所有者授权执行**的配置。不声称已完成外部验证或收录。

## 1. 站点所有权验证准备
- **推荐方式 1（DNS TXT）**：在 Cloudflare DNS 中添加 Bing Webmaster Tools 提供的 `TXT` 验证记录（当前未改动 DNS）。
- **推荐方式 2（XML 文件）**：将 Bing 生成的 `BingSiteAuth.xml` 放入 `public/BingSiteAuth.xml` 后重新构建部署。

## 2. XML Sitemap 提交准备
- 站点地图索引地址：`https://jichangyanbao.blog/sitemap-index.xml`
- 站点地图分片地址：`https://jichangyanbao.blog/sitemap-0.xml`
- `robots.txt` 声明地址：`https://jichangyanbao.blog/robots.txt`（已指向 `sitemap-index.xml`）
- 包含 `<lastmod>` 时间戳，并过滤 `/404/` 页面。

## 3. IndexNow 配置与推送说明
- 密钥文件位置：`public/jcyb202620279f4a8e1c3b7d5024a6e9.txt`
- 上线后公开访问地址：`https://jichangyanbao.blog/jcyb202620279f4a8e1c3b7d5024a6e9.txt`
- 本地预检（不发外部请求）：`npm run indexnow -- --dry-run`
- 上线后正式推送：`npm run indexnow -- --submit`
- 日志路径：`seo/indexing-log/indexnow-log.csv`、`seo/indexing-log/url-status.csv`
- **重要边界**：IndexNow API 返回 HTTP 200/202 仅代表通知已接收，不代表搜索引擎已收录或获得排名。

## 4. 抓取监控与搜索表现记录
- URL 检查与索引状态台账：`seo/indexing-log/url-status.csv`（当前 Bing/Google 状态均如实标记为 `未知`）
- 全站自动化 SEO 验收报告：`seo/indexing-log/audit-report.json`
