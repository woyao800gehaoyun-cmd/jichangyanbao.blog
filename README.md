# jichangyanbao.blog｜机场研报

2026–2027 机场推荐、品牌档案、套餐成本研究、线路百科、AI 网络环境与全平台客户端教程平台。

- 正式域名：`https://jichangyanbao.blog/`
- 技术栈：Astro 5 + TypeScript + Pagefind
- 部署方式：GitHub + Cloudflare Pages

## 构建与验收命令

```bash
npm install
npm run check      # Astro + TypeScript 类型检查
npm run build      # 构建 dist/ 并生成 Pagefind 中文全文索引
npm run audit      # 自动化全站 SEO、内链、品牌隔离与产物验收
npm run indexnow   # IndexNow 干跑（上线后传 -- --submit 推送）
```

## Cloudflare Pages 配置

- Framework preset: `Astro`
- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `22`

## 动态新增机场品牌

在 `src/data/airports/entries/` 目录中参照 `_template.json` 新增 `<slug>.json` 文件，重新构建即可自动更新首页摘要、品牌档案库、独立档案页、多维排行榜、套餐对比工具与 Pagefind 检索索引。
