import { ghUrl } from '../config'

const BASE = import.meta.env.BASE_URL

export const WORK_FILTERS = ['全部', '应用', '游戏', '阅读']

export const WORKS = [
  {
    slug: 'huntline',
    no: '01',
    kicker: 'Case 01 · 桌面效率应用',
    title: '猎光 · 智能招聘工作台',
    shortTitle: '猎光',
    artifactType: 'app',
    filterGroup: '应用',
    artifactLabel: '桌面应用',
    category: '生产力 App · AI 工作流',
    form: '桌面级全栈应用',
    status: '真实业务运行中',
    badge: '桌面工作台 · 可体验',
    summary: '为猎头顾问打造的日常工作台 App——把简历解析、人选检索与推荐报告收进一套顺手的多栏应用里，不再在十几个窗口间来回切换。',
    purpose:
      '猎头顾问的日常，很容易被淹没在散落的简历文档、沟通记录和推荐报告里。我帮他们把这些琐碎动作收进了同一张顺手的工作台——从录入简历、检索人选，到生成报告、跟进客户，不用再在十几个窗口间来回腾挪，把心力留给真正需要判断的「看人」与沟通。',
    detailsHeading: '为什么这样做',
    detailsBody:
      '系统坚持「证据可回溯」：每一句结构化摘要和推荐理由都能直接反查简历原句，降低顾问核对成本，让 AI 做繁琐整理、人做关键判断。',
    toneLight: '#F3ECE2',
    toneDark: '#1E1A16',
    featured: true,
    hasHuntlineDemo: true,
    ctaLabel: '对业务应用落地感兴趣？来聊聊 ↓',
    ctaHref: '/#about',
    ctaInternal: true,
    stats: [
      { value: '证据回溯', label: '摘要逐条高亮简历原文' },
      { value: '一站闭环', label: '录入、检索到推荐报告' },
      { value: '持续迭代', label: '跟随真实顾问节奏打磨' },
    ],
  },
  {
    slug: 'product-quest',
    no: '02',
    kicker: 'Case 02 · 3D 开放群岛游戏',
    title: 'Product Quest · 产品经理大冒险',
    shortTitle: 'Product Quest',
    artifactType: 'game',
    filterGroup: '游戏',
    artifactLabel: '3D 独立游戏',
    category: '独立游戏 · 交互叙事',
    form: '3D 可玩游戏应用',
    status: '即开即玩',
    badge: '4 座小岛 · 可试玩',
    summary: '把学做产品搬进四座相连的 3D 小岛——走进蓝山咖啡馆和常客聊天，动手试错并亲眼看见店里人的反应变化。',
    purpose:
      '如果学做产品不是背框架，而是推门走进一家遇到麻烦的咖啡馆呢？在这片由四座小岛连成的世界里，你可以捏个角色四处晃悠，在「蓝山咖啡馆」和店员、常客聊天，把零散观察拼成线索去动手试错，亲眼看看店里的生意和人物反应会怎么随你的决定改变。',
    detailsHeading: '岛上的门道与幕后设计',
    detailsBody:
      '开放群岛、蓝山咖啡馆调查，还有最早那版产品经理主线剧情，都串在同一份存档里。你可以对比「周三早高峰」和「周末手冲日」两种截然不同的忙乱现场，自己圈线索、改方案。所有反馈都由实时状态演出驱动，没有接联网 AI 打分——好坏不在分数里，而在店里人的反应里。',
    toneLight: '#E5EFEF',
    toneDark: '#121D21',
    heroPhotoId: 'quest',
    hasQuestPlayable: true,
    media: {
      video: `${BASE}media/quest-island.mp4`,
      poster: `${BASE}media/quest-island-poster.jpg`,
      alt: 'Product Quest 星火岛的游戏实景',
      caption: '星火岛实景。点画面就能直接上手试玩；要是初次加载稍慢，也可以开个新窗口慢慢逛。',
    },
    liveUrl: ghUrl('Product-quest/'),
    liveLabel: '新窗口登岛试玩 ↗',
    repoUrl: 'https://github.com/nuts-and-bytes/Product-quest',
    stats: [
      { value: '4 座小岛', label: '步行相连的探索世界' },
      { value: '2 种营业现场', label: '早高峰与周末手冲日对照' },
      { value: '双线并存', label: '自由调查与主线共用存档' },
    ],
  },
  {
    slug: 'health',
    no: '03',
    kicker: 'Case 03 · 交互科普与播客 AI 应用',
    title: '懂点健康 · 图解、动画与播客精读',
    shortTitle: '懂点健康',
    artifactType: 'app',
    filterGroup: '应用',
    artifactLabel: '交互式 App',
    appTabs: ['谣言法庭', '肌群图谱', '播客 AI'],
    category: '交互应用 · AI 精读工作台',
    form: '多模块交互应用',
    status: '持续更新中',
    badge: '40 份判决书 · AI 问答',
    summary: '先凭直觉站队、再看原理动画与论文证据的交互科普 App，内置 12 块解剖肌群动画与三栏播客 AI 精读工作台。',
    purpose:
      '朋友圈里总有「跑步伤膝盖」「每天必须走一万步」这类半真半假的说法，查论文门槛高，刷短视频又越看越焦虑。于是做了一个先凭直觉站队、再翻开原理动画与原始证据的小站——除了 40 份谣言判决书和 12 块解剖肌群小人动画，还顺手搭了三栏播客精读工作台，能同步读逐字稿、生成「一图读懂」海报，或者直接让 AI 基于整期内容答疑。',
    detailsHeading: '应用里的三个核心模块',
    detailsBody:
      '每一条结论都附上 WHO、荟萃分析等原始出处，并用轻量交互把抽象机制画成一眼就能看懂的图解与动画，让科普不靠吓人、靠讲理。',
    toneLight: '#ECF2EA',
    toneDark: '#161D17',
    heroPhotoId: 'health',
    media: {
      video: `${BASE}media/health-live.mp4`,
      poster: `${BASE}shots/health-heystone.webp`,
      url: 'health.heystone.site',
      alt: '懂点健康应用界面：谣言法庭、身体图解与播客精读',
      caption: '先猜真假，再看原理动画与 WHO、荟萃分析等原始证据。',
    },
    liveUrl: 'https://health.heystone.site/',
    liveLabel: '打开「懂点健康」体验 ↗',
    repoUrl: 'https://github.com/nuts-and-bytes/health-heystone',
    stats: [
      { value: '40 份判决书', label: '谣言法庭先站队再看证据' },
      { value: '12 块肌群图谱', label: '真实解剖图配橙线小人动画' },
      { value: '三栏播客精读', label: '逐字稿、一图读懂与流式 AI 问答' },
    ],
  },
  {
    slug: 'youdang',
    no: '04',
    kicker: 'Case 04 · 播客精读数字书志',
    title: '游荡集 · 把播客读成一本书',
    shortTitle: '游荡集',
    artifactType: 'reading',
    filterGroup: '阅读',
    artifactLabel: '数字书志',
    folioLabel: 'BOOK FOLIO · 游荡集',
    category: '人文阅读 · 播客归档',
    form: '专题数字书志',
    status: '在线阅读',
    badge: '游荡地图 & 书影音索引',
    summary: '把许知远《游荡集》里绵密的长谈排成一本安静的数字书，顺着游荡地图、人物书影音索引慢慢翻阅。',
    purpose:
      '有些播客里的长谈太绵密，耳机里听过一遍总觉得意犹未尽，很想能像翻书一样停下来细读。于是我把许知远《游荡集》里的声音整理成了安静的精读文章——你可以顺着游荡地图、人物书影音索引或是跨集线索慢慢翻阅，读到动心处，随时回到那一段原声。',
    detailsHeading: '阅读设计',
    detailsBody:
      '因喜欢而整理的个人非官方小站。按书本排版打磨行距与留白，挑一期顺眼的标题就能沉下心读进去，也可以通过游荡足迹和书影音卡片跨集串读。',
    toneLight: '#ECE7E0',
    toneDark: '#1A1816',
    heroPhotoId: 'youdang',
    media: {
      video: `${BASE}media/youdang-live.mp4`,
      poster: `${BASE}shots/youdang.png`,
      url: 'youdang.heystone.site',
      alt: '游荡集阅读界面：海浪背景与播客精读目录',
      caption: '在声音里游荡世界，把长篇谈话留在纸上。',
    },
    liveUrl: 'https://youdang.heystone.site/',
    liveLabel: '翻开《游荡集》开始阅读 ↗',
    stats: [
      { value: '游荡地图', label: '按地理与足迹串起每一集' },
      { value: '书影音索引', label: '延伸人物、书目与电影线索' },
      { value: '随时回听', label: '文字精读与原声相互对照' },
    ],
  },
  {
    slug: 'research',
    no: '05',
    kicker: 'Case 05 · AI 产业深度阅读室',
    title: 'Research Edition · 产业长文与报告',
    shortTitle: 'Research Edition',
    artifactType: 'reading',
    filterGroup: '阅读',
    artifactLabel: '深度阅读室',
    folioLabel: 'MONOGRAPH · AI RESEARCH',
    category: '行业研究 · 深度阅读',
    form: '沉浸式长文阅读室',
    status: '在线阅读',
    badge: '中文导读 · 去噪长文',
    summary: '把投资与研究机构几十页的深度长文配上中文导读，覆盖产业史观、竞争格局与具身智能，一次静心读完。',
    purpose:
      'AI 圈每天都在刷屏碎片快讯，但真正帮人建立坐标系的好研究，往往藏在几十页长报告里。我把自己在读的投资与研究机构深度长文挑出来，覆盖产业史观、竞争格局与具身智能，配上梳理脉络的中文导读——去掉杂音，留给愿意静下心一次读完的人。',
    detailsHeading: '选篇与排版',
    detailsBody:
      '去掉侧边栏干扰与信息流推送，只保留清晰的目录层级、核心脉络导读和舒适的纸面对比度，让长报告真正“读得下去”。',
    toneLight: '#EFECE5',
    toneDark: '#191815',
    heroPhotoId: 'research',
    media: {
      video: `${BASE}media/research-live.mp4`,
      poster: `${BASE}shots/research-edition.webp`,
      url: 'read.heystone.site',
      alt: 'Research Edition 阅读室：AI 产业长文与报告',
      caption: '从目录挑一篇，一次读完。',
    },
    liveUrl: 'https://read.heystone.site',
    liveLabel: '走进阅读室，挑一篇长文 ↗',
    stats: [
      { value: '中文导读', label: '提炼核心论证与阅读坐标系' },
      { value: '三大主线', label: '产业史观、竞争格局、具身智能' },
      { value: '沉浸排版', label: '无打扰纸本阅读体验' },
    ],
  },
]

export function getWorkBySlug(slug) {
  return WORKS.find((w) => w.slug === slug) || null
}

export function getWorkIndexBySlug(slug) {
  return WORKS.findIndex((w) => w.slug === slug)
}
