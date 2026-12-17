# 参考网站 SEO 技术分析（airpoty.co）

## 抓取状态汇总
- 总日志条目：71
- 已成功抓取：69
- 部分抓取：0
- 未能访问：2（主要为探测不存在的 `sitemap.xml` / `sitemap_index.xml` / `rss.xml` 路径，其真实站点地图为 `sitemap-index.xml`）

## 关键 SEO 配置观察
1. **Robots.txt**：屏蔽了客户端渲染的 `/search/` 及草稿路径，指向 `sitemap-index.xml`。
2. **Canonical 与 OG**：已抓取页面普遍具备规范链接（Canonical）与 Open Graph 元标签。
3. **JSON-LD 结构化数据分布**：
   - `BreadcrumbList`: 64 页
   - `FAQPage`: 32 页
   - `Product`: 20 页
   - `WebPage`: 18 页
   - `BlogPosting`: 15 页
   - `TechArticle`: 14 页
   - `CollectionPage`: 13 页
   - `HowTo`: 7 页
   - `Article`: 2 页
   - `Organization`: 1 页
   - `WebSite`: 1 页
   - `ProfilePage`: 1 页
   - `NewsArticle`: 1 页
4. **站内搜索与分页**：存在客户端搜索入口（禁止搜索引擎索引搜索页）及 `/blog/page/N/` 分页。
5. **内容规范边界**：本项目严禁复制其正文、标题原句、模板、CSS/HTML、图片、Logo、品牌名单、价格、推广链接及优惠码，仅参考其公开搜索需求与信息架构方向。
