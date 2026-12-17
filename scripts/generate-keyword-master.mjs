import fs from 'node:fs';
import path from 'node:path';

const rows = [
  // Core Recommend Cluster (1-12)
  ['机场推荐', '商业调研', '核心词/airpoty', '核心机场', 'P0', '/', '首页', '2026–2027年机场推荐：品牌评测、套餐研究与线路指南｜机场研报', '2026–2027年机场推荐', '已规划', '/recommend/;/brands/;/packages/'],
  ['2026机场推荐', '商业调研', '核心词/airpoty', '核心机场', 'P0', '/articles/airport-recommendation-2026-2027/', '核心专题', '2026–2027年机场推荐完整指南：选型框架、套餐成本与风险核验｜机场研报', '2026–2027年机场推荐完整指南', '已规划', '/brands/;/packages/;/rankings/'],
  ['2027机场推荐', '商业调研', '核心词', '核心机场', 'P0', '/articles/airport-recommendation-2026-2027/', '核心专题', '2026–2027年机场推荐完整指南：选型框架、套餐成本与风险核验｜机场研报', '2026–2027年机场推荐完整指南', '已规划', '/brands/;/packages/'],
  ['2026–2027机场推荐', '商业调研', '核心词', '核心机场', 'P0', '/articles/airport-recommendation-2026-2027/', '核心专题', '2026–2027年机场推荐完整指南：选型框架、套餐成本与风险核验｜机场研报', '2026–2027年机场推荐完整指南', '已规划', '/recommend/;/tools/'],
  ['梯子推荐', '商业调研', '核心词', '核心机场', 'P0', '/articles/tizi-recommendation-2026-2027/', '核心专题', '2026–2027年梯子推荐指南：机场代理与传统VPN架构差异与选型｜机场研报', '2026–2027年梯子推荐指南', '已规划', '/articles/airport-recommendation-2026-2027/;/clients/'],
  ['2026–2027年梯子推荐', '商业调研', '核心词', '核心机场', 'P0', '/articles/tizi-recommendation-2026-2027/', '核心专题', '2026–2027年梯子推荐指南：机场代理与传统VPN架构差异与选型｜机场研报', '2026–2027年梯子推荐指南', '已规划', '/brands/;/clients/'],
  ['机场排行榜', '商业调研', '核心词', '核心机场', 'P0', '/rankings/', '榜单中心', '2026–2027年机场排行榜：多维透明排序与成本效率对照｜机场研报', '2026–2027年机场排行榜', '已规划', '/brands/;/packages/'],
  ['机场排名', '商业调研', '核心词', '核心机场', 'P1', '/rankings/', '榜单中心', '2026–2027年机场排行榜：多维透明排序与成本效率对照｜机场研报', '2026–2027年机场排行榜', '已规划', '/brands/'],
  ['稳定机场推荐', '商业调研', '核心词/airpoty', '核心机场', 'P0', '/articles/stable-airport-guide/', '专题研究', '稳定机场推荐指南（2026–2027）：晚高峰表现、可用性判断与多线冗余策略｜机场研报', '稳定机场推荐指南', '已规划', '/routes/;/risk/'],
  ['高速机场推荐', '商业调研', '核心词', '核心机场', 'P1', '/articles/stable-airport-guide/', '专题研究', '稳定机场推荐指南（2026–2027）：晚高峰表现、可用性判断与多线冗余策略｜机场研报', '稳定机场推荐指南', '已规划', '/articles/latency-vs-speed-guide/'],
  ['性价比机场推荐', '商业调研', '核心词/airpoty', '核心机场', 'P0', '/articles/value-airport-guide/', '专题研究', '性价比机场推荐指南：从每GB标价到计费周期的量化拆解｜机场研报', '性价比机场推荐指南', '已规划', '/packages/;/tools/'],
  ['便宜机场推荐', '商业调研', '核心词', '核心机场', 'P0', '/articles/cheap-airport-guide/', '专题研究', '便宜机场推荐指南：低预算月付与百元内年付套餐的边界与风险｜机场研报', '便宜机场推荐指南', '已规划', '/packages/;/articles/airport-pitfalls-guide/'],
  ['新手机场推荐', '商业调研', '核心词/airpoty', '选型与套餐', 'P0', '/articles/beginner-airport-guide/', '专题研究', '新手机场选择指南：从第一份订阅到客户端上线的完整路径｜机场研报', '新手机场选择指南', '已规划', '/clients/;/articles/monthly-airport-guide/'],
  ['不限时机场推荐', '商业调研', '核心词/airpoty', '选型与套餐', 'P0', '/articles/unlimited-time-package-research/', '专题研究', '不限时机场套餐研究：适用人群、折算单价与存续风险分析｜机场研报', '不限时机场套餐研究', '已规划', '/brands/jilianyun/;/packages/'],
  ['机场大全', '信息/导航', '核心词', '核心机场', 'P1', '/articles/airport-brand-directory/', '专题研究', '机场品牌大全与分类索引：按计费形态与适用场景检索｜机场研报', '机场品牌大全', '已规划', '/brands/;/rankings/'],
  ['机场品牌库', '信息/导航', '核心词/airpoty', '核心机场', 'P1', '/brands/', '品牌数据库', '机场品牌档案数据库：自有核验服务商报价与资料总览｜机场研报', '机场品牌档案数据库', '已规划', '/packages/;/rankings/'],
  ['机场评测', '商业调研', '核心词/airpoty', '核心机场', 'P0', '/articles/airport-brand-reviews/', '专题研究', '机场品牌深度评测方法论与首批收录服务商横评｜机场研报', '机场品牌深度评测', '已规划', '/brands/;/articles/airport-brand-comparison/'],
  ['机场服务商评测', '商业调研', 'airpoty', '核心机场', 'P1', '/articles/airport-brand-reviews/', '专题研究', '机场品牌深度评测方法论与首批收录服务商横评｜机场研报', '机场品牌深度评测', '已规划', '/brands/'],
  ['机场对比', '决策对比', '核心词/airpoty', '核心机场', 'P0', '/articles/airport-brand-comparison/', '专题研究', '机场品牌对比分析：6家核验服务商套餐梯度与适用场景矩阵｜机场研报', '机场品牌对比', '已规划', '/tools/;/packages/'],
  ['机场购买避坑', '风险评估', '核心词', '风险观察', 'P0', '/articles/airport-pitfalls-guide/', '专题研究', '机场购买避坑指南：低价陷阱、虚假专线宣传与付款风控｜机场研报', '机场购买避坑指南', '已规划', '/risk/;/articles/airport-shutdown-risk-identification/'],
  ['机场选购指南', '商业调研', '核心词/airpoty', '核心机场', 'P1', '/articles/airport-provider-database-guide/', '专题研究', '机场服务商档案数据库使用说明与核验标准｜机场研报', '机场服务商档案数据库', '已规划', '/brands/;/risk/'],

  // Packages Cluster (13-19)
  ['月付机场推荐', '商业调研', '核心词', '选型与套餐', 'P0', '/articles/monthly-airport-guide/', '专题研究', '月付机场推荐与套餐成本研究：为何优先从月付起步｜机场研报', '月付机场推荐', '已规划', '/packages/;/tools/'],
  ['年付机场推荐', '商业调研', '核心词', '选型与套餐', 'P0', '/articles/yearly-airport-guide/', '专题研究', '年付机场推荐与风险折现：百元级年付小包值不值得买｜机场研报', '年付机场推荐', '已规划', '/brands/guangnianti/;/brands/jilianyun/'],
  ['永久流量机场', '商业调研', '核心词', '选型与套餐', 'P1', '/articles/one-time-traffic-packages/', '专题研究', '不限时流量套餐详解：一次性买断流量包的成本与备用价值｜机场研报', '不限时流量套餐', '已规划', '/brands/jilianyun/;/tools/'],
  ['机场每GB价格', '工具/计算', '核心词', '选型与套餐', 'P0', '/articles/cost-per-gb-calculation/', '专题研究', '机场每GB成本计算方法：标价、折算月费与有效流量公式｜机场研报', '机场每GB成本计算', '已规划', '/tools/;/packages/'],
  ['机场倍率怎么算', '信息获取', '核心词/airpoty', '选型与套餐', 'P0', '/articles/traffic-multiplier-research/', '专题研究', '机场倍率研究：0.5x/1x/2x/5x 节点倍率如何影响实际可用流量｜机场研报', '机场倍率研究', '已规划', '/articles/cost-per-gb-calculation/;/tools/'],
  ['机场流量怎么算', '工具/计算', '核心词', '选型与套餐', 'P1', '/articles/traffic-usage-estimation/', '专题研究', '机场流量估算模型：视频、AI对话、办公与开发月耗流量测算｜机场研报', '机场流量估算', '已规划', '/tools/;/packages/'],
  ['机场退款政策', '风险评估', '核心词', '选型与套餐', 'P1', '/articles/airport-refund-policy-comparison/', '专题研究', '机场退款政策比较与下单前条款核验清单｜机场研报', '机场退款政策比较', '已规划', '/risk/;/articles/airport-pitfalls-guide/'],
  ['机场套餐对比', '工具/计算', '核心词', '选型与套餐', 'P0', '/packages/', '套餐研究', '机场套餐成本研究与实时报价总表｜机场研报', '机场套餐成本研究', '已规划', '/tools/;/brands/'],

  // Routes Cluster (20-27)
  ['中转机场', '信息/选型', '核心词/airpoty', '线路百科', 'P0', '/articles/transit-airport-guide/', '线路百科', '中转机场指南：国内入口转发机制、晚高峰表现与成本结构｜机场研报', '中转机场指南', '已规划', '/routes/;/articles/iplc-vs-iepl-guide/'],
  ['BGP机场', '信息/选型', '核心词', '线路百科', 'P0', '/articles/bgp-airport-guide/', '线路百科', 'BGP机场指南：多线BGP入口如何改善跨运营商连通性｜机场研报', 'BGP机场指南', '已规划', '/routes/;/articles/transit-airport-guide/'],
  ['直连机场', '信息/选型', '核心词/airpoty', '线路百科', 'P0', '/articles/direct-airport-guide/', '线路百科', '直连机场指南：公网直连路由特征、优缺点与适用边界｜机场研报', '直连机场指南', '已规划', '/routes/;/articles/three-carrier-optimization-guide/'],
  ['IPLC机场', '信息/选型', '核心词/airpoty', '线路百科', 'P0', '/articles/iplc-vs-iepl-guide/', '线路百科', 'IPLC与IEPL区别详解：专线架构、计费成本与真假专线辨别方法｜机场研报', 'IPLC与IEPL区别', '已规划', '/routes/;/tools/'],
  ['IEPL机场', '信息/选型', '核心词/airpoty', '线路百科', 'P0', '/articles/iplc-vs-iepl-guide/', '线路百科', 'IPLC与IEPL区别详解：专线架构、计费成本与真假专线辨别方法｜机场研报', 'IPLC与IEPL区别', '已规划', '/routes/'],
  ['三网优化机场', '信息/选型', '核心词', '线路百科', 'P1', '/articles/three-carrier-optimization-guide/', '线路百科', '三网优化线路指南：电信CN2 GIA、联通9929与移动CMIN2解析｜机场研报', '三网优化线路指南', '已规划', '/routes/;/articles/peak-hour-stability-guide/'],
  ['节点延迟', '信息获取', '核心词/airpoty', '线路百科', 'P0', '/articles/latency-vs-speed-guide/', '线路百科', '节点延迟和速度区别：为什么低延迟依然可能加载缓慢｜机场研报', '节点延迟和速度区别', '已规划', '/articles/slow-speed-troubleshooting/;/routes/'],
  ['机场晚高峰', '信息获取', '核心词/airpoty', '线路百科', 'P0', '/articles/peak-hour-stability-guide/', '线路百科', '晚高峰稳定性判断：20:00–23:30 丢包率、抖动与路由拥塞分析｜机场研报', '晚高峰稳定性判断', '已规划', '/articles/stable-airport-guide/;/routes/'],
  ['机场出口IP', '信息获取', '核心词/airpoty', 'IP研究', 'P0', '/articles/egress-ip-research/', '线路百科', '出口IP研究：共享出口、风控评分与跨区服务稳定性｜机场研报', '出口IP研究', '已规划', '/ai/;/articles/native-ip-airport-guide/'],

  // IP Cluster (28-31)
  ['原生IP机场', '信息/选型', '核心词', 'IP研究', 'P0', '/articles/native-ip-airport-guide/', 'IP专题', '原生IP机场指南：WHOIS归属、流媒体解锁与常见认知误区｜机场研报', '原生IP机场指南', '已规划', '/articles/datacenter-vs-residential-ip/'],
  ['家宽IP机场', '信息/选型', '核心词', 'IP研究', 'P0', '/articles/home-broadband-ip-guide/', 'IP专题', '家宽IP机场指南：ISP属性、风控容忍度与成本现实｜机场研报', '家宽IP机场指南', '已规划', '/articles/residential-ip-airport-guide/'],
  ['住宅IP机场', '信息/选型', '核心词', 'IP研究', 'P0', '/articles/residential-ip-airport-guide/', 'IP专题', '住宅IP机场指南：静态住宅与动态住宅IP的适用场景分析｜机场研报', '住宅IP机场指南', '已规划', '/articles/ai-egress-ip-research/'],
  ['机房IP和住宅IP区别', '信息获取', '核心词', 'IP研究', 'P0', '/articles/datacenter-vs-residential-ip/', 'IP专题', '机房IP与住宅IP区别：ASN类型、延迟特征与账号风控对比｜机场研报', '机房IP与住宅IP区别', '已规划', '/articles/native-ip-airport-guide/;/ai/'],

  // AI Cluster (32-38)
  ['AI机场推荐', '商业调研', '核心词/airpoty', 'AI网络研究', 'P0', '/ai/', 'AI专题中心', 'AI网络研究：ChatGPT、Claude、Gemini 与 Codex 代理网络环境指南｜机场研报', 'AI网络研究', '已规划', '/articles/chatgpt-airport-guide/;/articles/claude-airport-guide/'],
  ['ChatGPT机场推荐', '场景选型', '核心词/airpoty', 'AI网络研究', 'P0', '/articles/chatgpt-airport-guide/', 'AI专题', 'ChatGPT机场推荐与访问环境配置：解决降级、验证与无法登录｜机场研报', 'ChatGPT机场推荐', '已规划', '/ai/;/articles/ai-egress-ip-research/'],
  ['Claude机场推荐', '场景选型', '核心词/airpoty', 'AI网络研究', 'P0', '/articles/claude-airport-guide/', 'AI专题', 'Claude机场推荐与风控规避：为什么出口IP洁净度与固定性更关键｜机场研报', 'Claude机场推荐', '已规划', '/ai/;/articles/ai-egress-ip-research/'],
  ['Gemini机场推荐', '场景选型', '核心词/airpoty', 'AI网络研究', 'P0', '/articles/gemini-airport-guide/', 'AI专题', 'Gemini机场推荐与地区可用性：Google账号区域与节点匹配策略｜机场研报', 'Gemini机场推荐', '已规划', '/ai/;/articles/ai-connection-troubleshooting/'],
  ['Codex机场网络', '场景选型', '核心词/airpoty', 'AI网络研究', 'P0', '/articles/codex-network-environment/', 'AI专题', 'Codex网络环境配置：终端CLI、HTTP代理与长连接稳定性研究｜机场研报', 'Codex网络环境', '已规划', '/articles/ai-coding-tools-network/'],
  ['AI编程机场', '场景选型', '核心词', 'AI网络研究', 'P0', '/articles/ai-coding-tools-network/', 'AI专题', 'AI编程工具网络配置：IDE、CLI、API与分流规则实战｜机场研报', 'AI编程工具网络配置', '已规划', '/articles/codex-network-environment/;/clients/'],
  ['AI出口IP', '信息获取', '核心词/airpoty', 'AI网络研究', 'P0', '/articles/ai-egress-ip-research/', 'AI专题', 'AI服务出口IP研究：ASN信誉、IPv6泄露与固定节点分流方案｜机场研报', 'AI服务出口IP研究', '已规划', '/articles/datacenter-vs-residential-ip/;/ai/'],
  ['AI访问异常', '问题解决', '核心词', 'AI网络研究', 'P0', '/articles/ai-connection-troubleshooting/', '故障排查', 'AI服务连接故障排查：403拒绝、频繁人机验证与流式输出中断｜机场研报', 'AI服务连接故障', '已规划', '/troubleshooting/;/ai/'],

  // Clients Cluster (39-52)
  ['Clash教程', '操作指南', '核心词/airpoty', '客户端中心', 'P0', '/articles/clash-complete-guide/', '客户端教程', 'Clash完整教程（2026–2027）：内核演进、订阅导入与规则分流｜机场研报', 'Clash完整教程', '已规划', '/clients/;/articles/clash-verge-rev-guide/'],
  ['Clash Verge Rev教程', '操作指南', '核心词/airpoty', '客户端中心', 'P0', '/articles/clash-verge-rev-guide/', '客户端教程', 'Clash Verge Rev教程：安装、TUN模式、Mihomo内核与分流配置｜机场研报', 'Clash Verge Rev教程', '已规划', '/articles/windows-airport-clients/;/articles/mac-airport-clients/'],
  ['Clash Meta教程', '操作指南', '核心词/airpoty', '客户端中心', 'P1', '/articles/clash-meta-guide/', '客户端教程', 'Clash Meta（Mihomo）核心教程：VLESS/Hysteria2支持与规则语法｜机场研报', 'Clash Meta教程', '已规划', '/protocols/;/articles/clash-verge-rev-guide/'],
  ['Windows机场客户端', '选型/教程', '核心词/airpoty', '客户端中心', 'P0', '/articles/windows-airport-clients/', '客户端教程', 'Windows机场客户端选型指南：Clash Verge Rev、v2rayN、FlClash对比｜机场研报', 'Windows机场客户端', '已规划', '/clients/;/tools/'],
  ['v2rayN教程', '操作指南', '核心词/airpoty', '客户端中心', 'P0', '/articles/v2rayn-guide/', '客户端教程', 'v2rayN教程：下载配置、Xray/sing-box内核切换与路由分流｜机场研报', 'v2rayN教程', '已规划', '/articles/windows-airport-clients/;/protocols/'],
  ['Mac机场客户端', '选型/教程', '核心词/airpoty', '客户端中心', 'P0', '/articles/mac-airport-clients/', '客户端教程', 'Mac机场客户端选型指南：Clash Verge Rev、ClashX Meta、Stash对比｜机场研报', 'Mac机场客户端', '已规划', '/clients/;/tools/'],
  ['Android机场客户端', '选型/教程', '核心词/airpoty', '客户端中心', 'P0', '/articles/android-airport-clients/', '客户端教程', 'Android机场客户端选型指南：v2rayNG、FlClash、Clash Meta对比｜机场研报', 'Android机场客户端', '已规划', '/clients/;/articles/v2rayng-guide/'],
  ['v2rayNG教程', '操作指南', '核心词', '客户端中心', 'P0', '/articles/v2rayng-guide/', '客户端教程', 'v2rayNG教程：安卓订阅导入、分应用代理与后台保活设置｜机场研报', 'v2rayNG教程', '已规划', '/articles/android-airport-clients/'],
  ['iOS机场客户端', '选型/教程', '核心词/airpoty', '客户端中心', 'P0', '/articles/ios-airport-clients/', '客户端教程', 'iOS机场客户端选型指南：Shadowrocket、Stash、Quantumult X对比｜机场研报', 'iOS机场客户端', '已规划', '/clients/;/articles/shadowrocket-guide/'],
  ['Shadowrocket教程', '操作指南', '核心词/airpoty', '客户端中心', 'P0', '/articles/shadowrocket-guide/', '客户端教程', 'Shadowrocket（小火箭）教程：订阅添加、分流配置与连通性测试｜机场研报', 'Shadowrocket教程', '已规划', '/articles/ios-airport-clients/'],
  ['小火箭机场', '操作指南', '核心词', '客户端中心', 'P0', '/articles/shadowrocket-guide/', '客户端教程', 'Shadowrocket（小火箭）教程：订阅添加、分流配置与连通性测试｜机场研报', 'Shadowrocket教程', '已规划', '/brands/'],
  ['Quantumult X教程', '操作指南', '核心词', '客户端中心', 'P1', '/articles/quantumult-x-guide/', '客户端教程', 'Quantumult X教程：策略组、分流规则与资源解析配置指南｜机场研报', 'Quantumult X教程', '已规划', '/articles/ios-airport-clients/'],
  ['Stash教程', '操作指南', '核心词/airpoty', '客户端中心', 'P1', '/articles/stash-guide/', '客户端教程', 'Stash教程：iOS/macOS 兼容Clash配置与覆写规则详解｜机场研报', 'Stash教程', '已规划', '/articles/ios-airport-clients/;/articles/mac-airport-clients/'],
  ['Linux机场客户端', '选型/教程', '核心词', '客户端中心', 'P1', '/articles/linux-airport-clients/', '客户端教程', 'Linux机场客户端指南：Clash Verge Rev、sing-box与CLI代理配置｜机场研报', 'Linux机场客户端', '已规划', '/clients/;/articles/sing-box-guide/'],
  ['sing-box教程', '操作指南', '核心词/airpoty', '客户端中心', 'P0', '/articles/sing-box-guide/', '客户端教程', 'sing-box教程：新一代通用代理内核配置结构与多平台部署｜机场研报', 'sing-box教程', '已规划', '/protocols/;/clients/'],

  // Protocols Hub
  ['VLESS机场', '信息获取', '核心词', '协议百科', 'P1', '/protocols/', '协议百科', '代理协议百科：SS、SSR、VMess、VLESS、Trojan、sing-box与Hysteria2对比｜机场研报', '代理协议百科', '已规划', '/clients/;/routes/'],
  ['Hysteria2机场', '信息获取', '核心词', '协议百科', 'P1', '/protocols/', '协议百科', '代理协议百科：SS、SSR、VMess、VLESS、Trojan、sing-box与Hysteria2对比｜机场研报', '代理协议百科', '已规划', '/clients/'],
  ['Trojan机场', '信息获取', '核心词', '协议百科', 'P1', '/protocols/', '协议百科', '代理协议百科：SS、SSR、VMess、VLESS、Trojan、sing-box与Hysteria2对比｜机场研报', '代理协议百科', '已规划', '/clients/'],

  // Troubleshooting & Risk Cluster (53-60)
  ['机场连接失败', '问题解决', '核心词', '故障排查', 'P0', '/articles/connection-failed-troubleshooting/', '故障排查', '机场连接失败排查手册：本地网络、系统时间与协议兼容性检查｜机场研报', '机场连接失败排查', '已规划', '/troubleshooting/;/clients/'],
  ['节点超时', '问题解决', '核心词', '故障排查', 'P0', '/articles/node-timeout-troubleshooting/', '故障排查', '节点超时排查指南：区分单节点波动、入口拥塞与本地防火墙拦截｜机场研报', '节点超时排查', '已规划', '/troubleshooting/;/routes/'],
  ['机场速度慢', '问题解决', '核心词/airpoty', '故障排查', 'P0', '/articles/slow-speed-troubleshooting/', '故障排查', '机场速度慢排查指南：宽带QoS、MTU、并发连接与节点负载定位｜机场研报', '机场速度慢排查', '已规划', '/articles/latency-vs-speed-guide/;/troubleshooting/'],
  ['机场订阅更新失败', '问题解决', '核心词/airpoty', '故障排查', 'P0', '/articles/subscription-update-failed/', '故障排查', '机场订阅更新失败排查：域名拦截、格式不匹配与代理拉取方案｜机场研报', '机场订阅更新失败', '已规划', '/articles/airport-domain-change-guide/;/troubleshooting/'],
  ['连接成功无法上网', '问题解决', '核心词/airpoty', '故障排查', 'P0', '/articles/connected-no-internet/', '故障排查', '连接成功无法上网排查：系统代理、TUN虚拟网卡与规则模式8步定位｜机场研报', '连接成功无法上网', '已规划', '/articles/dns-troubleshooting/;/troubleshooting/'],
  ['DNS错误', '问题解决', '核心词', '故障排查', 'P0', '/articles/dns-troubleshooting/', '故障排查', 'DNS故障排查指南：Fake-IP、DNS污染、DoH配置与泄露检测｜机场研报', 'DNS故障', '已规划', '/articles/connected-no-internet/;/troubleshooting/'],
  ['机场更换域名', '问题解决', '核心词', '风险观察', 'P0', '/articles/airport-domain-change-guide/', '风险观察', '机场域名变化与官网打不开应对指南：安全核验最新入口｜机场研报', '机场域名变化', '已规划', '/risk/;/articles/subscription-update-failed/'],
  ['机场跑路预警', '风险评估', '核心词/airpoty', '风险观察', 'P0', '/articles/airport-shutdown-risk-identification/', '风险观察', '机场跑路风险识别指南：7类异常信号与降低资金损失的实用原则｜机场研报', '机场跑路风险识别', '已规划', '/risk/;/articles/airport-pitfalls-guide/']
];

const header = ['keyword', 'search_intent', 'source_page', 'keyword_cluster', 'priority', 'target_url', 'page_type', 'title', 'h1', 'status', 'internal_links'];
const csvEsc = (v) => {
  const s = String(v ?? '');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const lines = [header.map(csvEsc).join(','), ...rows.map((r) => r.map(csvEsc).join(','))];
fs.mkdirSync(path.resolve('seo/indexing-log'), { recursive: true });
fs.writeFileSync(path.resolve('seo/keyword-master.csv'), '\uFEFF' + lines.join('\n'), 'utf8');
console.log(`Wrote seo/keyword-master.csv with ${rows.length} keyword mappings.`);
