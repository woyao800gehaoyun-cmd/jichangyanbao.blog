export const SITE = {
  domain: 'https://jichangyanbao.blog',
  brandCn: '机场研报',
  brandEn: 'Jichang Yanbao Research',
  tagline: '网络服务研究与机场信息数据库',
  edition: '2026–2027 年度研究',
  reportId: 'JCYB-2026-2027-V1.0',
  publishedDate: '2026-12-17',
  updatedDate: '2026-12-17',
  homeTitle: '2026–2027年机场推荐：品牌评测、套餐研究与线路指南｜机场研报',
  homeH1: '2026–2027年机场推荐',
  homeSubtitle: '机场品牌、套餐价格、线路结构与客户端选择研究。',
  homeDescription:
    '机场研报整理2026–2027年机场推荐与梯子推荐信息，涵盖机场品牌档案、套餐价格对比、中转机场、BGP机场、直连机场、IPLC、IEPL、原生IP、家宽IP，以及Clash、小火箭、V2RayN和Windows、Mac、Android、iOS、Linux客户端教程，提供网络线路研究、AI使用指南与常见故障排查。',
  indexNowKey: 'jcyb202620279f4a8e1c3b7d5024a6e9'
};

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const PRIMARY_NAV: NavItem[] = [
  { label: '首页', href: '/' },
  {
    label: '机场推荐',
    href: '/recommend/',
    children: [
      { label: '2026–2027机场推荐', href: '/articles/airport-recommendation-2026-2027/' },
      { label: '2026–2027梯子推荐', href: '/articles/tizi-recommendation-2026-2027/' },
      { label: '稳定机场推荐', href: '/articles/stable-airport-guide/' },
      { label: '便宜机场推荐', href: '/articles/cheap-airport-guide/' },
      { label: '性价比机场推荐', href: '/articles/value-airport-guide/' },
      { label: '专线机场推荐', href: '/articles/iplc-vs-iepl-guide/' },
      { label: '新手机场推荐', href: '/articles/beginner-airport-guide/' },
      { label: '不限时机场推荐', href: '/articles/unlimited-time-package-research/' }
    ]
  },
  {
    label: '机场排行榜',
    href: '/rankings/',
    children: [
      { label: '综合推荐', href: '/rankings/#overall' },
      { label: '稳定性维度', href: '/rankings/#stability' },
      { label: '性价比维度', href: '/rankings/#cost' },
      { label: '月付榜单', href: '/rankings/#monthly' },
      { label: '年付榜单', href: '/rankings/#yearly' },
      { label: '不限时与备用', href: '/rankings/#onetime' }
    ]
  },
  {
    label: '品牌数据库',
    href: '/brands/',
    children: [
      { label: '全部品牌档案', href: '/brands/' },
      { label: '品牌深度评测', href: '/articles/airport-brand-reviews/' },
      { label: '品牌横向对比', href: '/articles/airport-brand-comparison/' },
      { label: '服务商档案说明', href: '/articles/airport-provider-database-guide/' }
    ]
  },
  {
    label: '套餐研究',
    href: '/packages/',
    children: [
      { label: '套餐成本总表', href: '/packages/' },
      { label: '月付机场研究', href: '/articles/monthly-airport-guide/' },
      { label: '年付机场研究', href: '/articles/yearly-airport-guide/' },
      { label: '不限时流量包', href: '/articles/one-time-traffic-packages/' },
      { label: '每GB成本与倍率', href: '/articles/cost-per-gb-calculation/' },
      { label: '套餐交互计算器', href: '/tools/' }
    ]
  },
  {
    label: 'AI网络研究',
    href: '/ai/',
    children: [
      { label: 'ChatGPT 网络研究', href: '/articles/chatgpt-airport-guide/' },
      { label: 'Claude 网络研究', href: '/articles/claude-airport-guide/' },
      { label: 'Gemini 网络研究', href: '/articles/gemini-airport-guide/' },
      { label: 'Codex 网络环境', href: '/articles/codex-network-environment/' },
      { label: 'AI编程工具配置', href: '/articles/ai-coding-tools-network/' },
      { label: 'AI出口IP研究', href: '/articles/ai-egress-ip-research/' }
    ]
  },
  {
    label: '线路百科',
    href: '/routes/',
    children: [
      { label: 'IPLC 与 IEPL 区别', href: '/articles/iplc-vs-iepl-guide/' },
      { label: '中转机场指南', href: '/articles/transit-airport-guide/' },
      { label: 'BGP 机场指南', href: '/articles/bgp-airport-guide/' },
      { label: '直连机场指南', href: '/articles/direct-airport-guide/' },
      { label: '原生IP与家宽IP', href: '/articles/native-ip-airport-guide/' }
    ]
  },
  {
    label: '客户端中心',
    href: '/clients/',
    children: [
      { label: 'Windows 客户端', href: '/articles/windows-airport-clients/' },
      { label: 'macOS 客户端', href: '/articles/mac-airport-clients/' },
      { label: 'Android 客户端', href: '/articles/android-airport-clients/' },
      { label: 'iOS 客户端', href: '/articles/ios-airport-clients/' },
      { label: 'Linux 客户端', href: '/articles/linux-airport-clients/' }
    ]
  },
  {
    label: '协议百科',
    href: '/protocols/'
  },
  {
    label: '使用教程',
    href: '/guides/'
  },
  {
    label: '故障排查',
    href: '/troubleshooting/',
    children: [
      { label: '机场连接失败排查', href: '/articles/connection-failed-troubleshooting/' },
      { label: '节点超时排查', href: '/articles/node-timeout-troubleshooting/' },
      { label: '速度慢原因排查', href: '/articles/slow-speed-troubleshooting/' },
      { label: '订阅更新失败', href: '/articles/subscription-update-failed/' },
      { label: '已连接无法上网', href: '/articles/connected-no-internet/' },
      { label: 'DNS 故障排查', href: '/articles/dns-troubleshooting/' }
    ]
  },
  {
    label: '风险观察',
    href: '/risk/'
  }
];

export const RISK_OBSERVATIONS: {
  date: string;
  type: 'verification' | 'advisory' | 'incident';
  title: string;
  detail: string;
}[] = [
  {
    date: '2026-12-17',
    type: 'verification',
    title: '首批 6 家自有收录品牌套餐报价核验建档完成',
    detail: '已完成光年梯、极连云、快狸、速界、边缘节点、可信云 6 家品牌的公开标价（打折前）、流量档位与优惠码建档；未提供书面证明的线路类型、设备上限与退款条款统一标注为“待核验”。'
  },
  {
    date: '2026-12-17',
    type: 'advisory',
    title: '风险事件监测状态：当前收录品牌暂无确认跑路或停服事件记录',
    detail: '本库坚持“无真实事件不虚构”。如发现域名变更、订阅异常或服务条款调整，请通过纠错入口提交可核实线索。'
  }
];
