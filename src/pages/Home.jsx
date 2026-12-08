import { useEffect, useState } from 'react'
import Footer from '../components/Footer'
import CopyEmail from '../components/CopyEmail'
import ContactIcon from '../components/ContactIcon'
import StoneCorner from '../components/StoneCorner'
import HeroPhotoStack from '../components/HeroPhotoStack'
import HeroPebble from '../components/HeroPebble'
import WorkCard from '../components/WorkCard'
import WorkModal from '../components/WorkModal'
import { WORKS, WORK_FILTERS } from '../data/works'
import { blogUrl, ghUrl } from '../config'
import { playSoftTap } from '../lib/sound'
import { useTimeGreeting } from '../lib/greeting'
import { useTheme } from '../lib/theme'

/* ---------- 数据 ---------- */

const now = [
  '北京外国语大学 · 国际商务硕士在读',
  '打磨私域商业情报助手（GraphRAG）',
  '在博客记录 AI 工作流的实验与踩坑',
]

const heroPills = [
  { id: 'health', slug: 'health', label: '懂点健康 App', hasPhoto: true },
  { id: 'youdang', slug: 'youdang', label: '游荡集', hasPhoto: true },
  { id: 'quest', slug: 'product-quest', label: 'Product Quest', hasPhoto: true },
  { id: 'research', slug: 'research', label: 'Research Edition', hasPhoto: true },
  { id: 'huntline', slug: 'huntline', label: '猎光工作台', hasPhoto: false },
  { id: 'rex-harness', slug: 'rex-harness', label: 'RexHarness 中控室', hasPhoto: false },
]

const TOOL_CATEGORIES = ['全部', '日常记录', '语言学习', '运动健康']

const experiments = [
  {
    kind: 'tree',
    category: '日常记录',
    title: 'Daily Tree · 记忆森林',
    tag: '本地手记应用 · Canvas',
    desc: '想让每天攒下的小事有一点看得见的生命力。每天写下一句话、贴一张图，屏幕里的小树就会跟着你的记录慢慢抽枝长叶。',
    note: '记录保存在当前浏览器里；导出备份时记得顺手留好原图。',
    link: ghUrl('daily-tree/app/'),
    repo: 'https://github.com/nuts-and-bytes/daily-tree',
    cta: '打开应用',
  },
  {
    kind: 'stars',
    category: '语言学习',
    title: 'Word Universe · 词义星系',
    tag: '词义图谱应用 · D3.js · Embedding',
    desc: '总觉得背单词不该只是死磕列表，词与词之间本来就有引力。于是把学过的词放进一片能漫游的星空，意思相近的词会彼此靠近，生疏与熟悉一眼就能看清。',
    note: '打开即用本地算法排布；也可接入 OpenAI 语义向量看更细腻的引力。',
    link: ghUrl('word-universe/app/'),
    repo: 'https://github.com/nuts-and-bytes/word-universe',
    cta: '打开应用',
  },
  {
    kind: 'plaque',
    category: '运动健康',
    title: '铁证 IRONPROOF · 训练与营养记录',
    tag: 'PWA 随身应用 · TypeScript · Cloudflare',
    desc: '健身和吃饭最怕「凭感觉」，干脆给自己打了个可安装到手机桌面的随身账本。练完记一组、随手记下体重与三餐，攒久了能回看趋势，也能生成一张给自己打气的训练海报。',
    note: '核心数据本地优先保存；支持添加到手机主屏幕当 App 使用，可选 AI 饮食估算互不打扰。',
    link: 'https://tiezheng.pages.dev',
    repo: 'https://github.com/nuts-and-bytes/tiezheng',
    cta: '打开应用',
  },
  {
    kind: 'page',
    category: '日常记录',
    title: '哦莫日常 · 日常记录原型',
    tag: '单文件小应用 · 早期留档',
    desc: '更早之前学着做东西时留下的一个小脚印，用来装每天的心情、待办和一点自我对话。虽然青涩但舍不得删，就把它封存成了一张随时能翻看的原型快照。',
    note: '作为历史原型原样保留，里面的 AI 入口暂未接通。',
    link: ghUrl('omm-daily-happy/'),
    repo: 'https://github.com/nuts-and-bytes/omm-daily-happy',
    cta: '翻看原型',
  },
]

function ToolStage({ kind }) {
  if (kind === 'tree') {
    return (
      <div className="tool-stage tool-stage-tree" aria-hidden="true">
        <svg className="tool-svg-tree" viewBox="0 0 200 92" fill="none">
          <ellipse cx="96" cy="80" rx="50" ry="4.5" fill="var(--stage-tree-shadow, #5D7A58)" opacity="0.18" />
          <path d="M22 80 Q96 75 174 80" stroke="var(--stage-tree-ground, #C0C3B4)" strokeWidth="1" strokeLinecap="round" />
          <g className="tree-crown">
            <path d="M96 79 C95 62 94 49 97 30" stroke="var(--stage-tree-trunk, #4A4137)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M95 57 C83 51 74 46 66 37" stroke="var(--stage-tree-trunk, #4A4137)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M96 42 C87 35 81 28 78 20" stroke="var(--stage-tree-trunk, #4A4137)" strokeWidth="1.5" strokeLinecap="round" />
            <path className="tree-twig" d="M96 49 C108 43 118 39 128 31" stroke="var(--stage-tree-trunk, #4A4137)" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M66 37 C54 36 48 28 53 22 C59 19 68 25 66 37 Z" fill="#68885E" />
            <path d="M65 35 C60 31 56 28 53 24" stroke="#EBF2E4" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M78 20 C68 14 70 6 79 5 C86 7 86 16 78 20 Z" fill="#4E6F49" />
            <path d="M97 30 C91 18 97 7 106 11 C112 16 108 27 97 30 Z" fill="#76976A" />
            <path d="M98 28 C100 22 103 17 105 13" stroke="#EBF2E4" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M113 41 C116 51 126 53 130 46 C129 39 120 37 113 41 Z" fill="#5B7C53" />
            <circle className="tree-bud" cx="128" cy="31" r="2.4" fill="var(--accent)" opacity="0.78" />
            <g className="tree-new-leaf">
              <path d="M128 31 C132 15 149 9 160 17 C155 30 141 36 128 31 Z" fill="#74B050" stroke="#3D682F" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M129 30 C138 25 147 21 156 18" stroke="#F1F8EB" strokeWidth="1.1" strokeLinecap="round" />
              <circle cx="164" cy="11" r="2.3" fill="var(--accent)" opacity="0.9" />
            </g>
          </g>
          <g className="tree-fireflies" aria-hidden="true">
            <circle className="tree-firefly tree-firefly-1" cx="44" cy="40" r="2.1" fill="#FDE08D" />
            <circle className="tree-firefly tree-firefly-2" cx="144" cy="48" r="1.8" fill="#F9C97C" />
            <circle className="tree-firefly tree-firefly-3" cx="84" cy="14" r="1.6" fill="#FFE8A3" />
            <circle className="tree-firefly tree-firefly-4" cx="166" cy="30" r="1.9" fill="#FDE08D" />
          </g>
        </svg>
      </div>
    )
  }

  if (kind === 'stars') {
    return (
      <div className="tool-stage tool-stage-stars" aria-hidden="true">
        <svg className="tool-svg-stars" viewBox="0 0 220 92" fill="none">
          <ellipse className="star-nebula" cx="110" cy="46" rx="86" ry="34" fill="var(--stage-star-ink, #2E3F5E)" opacity="0.09" />
          <circle className="star-core-halo" cx="110" cy="46" r="18" fill="var(--accent)" opacity="0" />
          <circle className="star-orbit" cx="110" cy="46" r="28" stroke="var(--stage-star-ink, #2E3F5E)" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="2 4" />
          <circle cx="110" cy="46" r="42" stroke="var(--stage-star-ink, #2E3F5E)" strokeOpacity="0.14" strokeWidth="1" />
          <g className="star-links" stroke="var(--stage-star-ink, #2E3F5E)" strokeWidth="1.1" strokeLinecap="round">
            <line x1="110" y1="46" x2="72" y2="33" />
            <line x1="110" y1="46" x2="148" y2="32" />
            <line x1="110" y1="46" x2="78" y2="60" />
            <line x1="110" y1="46" x2="142" y2="59" />
            <line x1="110" y1="46" x2="111" y2="26" />
          </g>
          <g className="star-core" transform="translate(110 46)">
            <path d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z" fill="var(--accent)" />
          </g>
          <g className="star-orbiter star-1">
            <g transform="translate(36 21)">
              <path d="M0 -7.5 L2 -2 L7.5 0 L2 2 L0 7.5 L-2 2 L-7.5 0 L-2 -2 Z" fill="var(--stage-star-ink, #273854)" />
            </g>
          </g>
          <g className="star-orbiter star-2">
            <g transform="translate(184 19)">
              <path d="M0 -7 L1.9 -1.9 L7 0 L1.9 1.9 L0 7 L-1.9 1.9 L-7 0 L-1.9 -1.9 Z" fill="var(--stage-star-warm, #B86B35)" />
            </g>
          </g>
          <g className="star-orbiter star-3">
            <g transform="translate(46 73)">
              <path d="M0 -6.5 L1.7 -1.7 L6.5 0 L1.7 1.7 L0 6.5 L-1.7 1.7 L-6.5 0 L-1.7 -1.7 Z" fill="var(--stage-star-sub, #3B4E70)" />
            </g>
          </g>
          <g className="star-orbiter star-4">
            <g transform="translate(174 71)">
              <circle cx="0" cy="0" r="4" fill="var(--stage-star-ink, #2A3C5B)" />
              <circle cx="0" cy="0" r="6.8" stroke="var(--stage-star-ink, #2A3C5B)" strokeOpacity="0.32" strokeWidth="1" />
            </g>
          </g>
          <g className="star-orbiter star-5">
            <g transform="translate(111 11)">
              <path d="M0 -5.5 L1.4 -1.4 L5.5 0 L1.4 1.4 L0 5.5 L-1.4 1.4 L-5.5 0 L-1.4 -1.4 Z" fill="var(--stage-star-warm, #C27A3B)" />
            </g>
          </g>
          <circle cx="22" cy="52" r="1.5" fill="var(--stage-star-sub, #465978)" opacity="0.55" />
          <circle cx="198" cy="48" r="1.5" fill="var(--stage-star-sub, #465978)" opacity="0.55" />
          <circle cx="70" cy="14" r="1.2" fill="var(--stage-star-warm, #B86B35)" opacity="0.5" />
          <circle cx="152" cy="79" r="1.2" fill="var(--stage-star-sub, #465978)" opacity="0.5" />
        </svg>
      </div>
    )
  }

  if (kind === 'plaque') {
    return (
      <div className="tool-stage tool-stage-plaque" aria-hidden="true">
        <div className="plaque-badge">
          <span className="plaque-pin" />
          <span className="plaque-grooves">
            <span />
            <span />
          </span>
          <span className="plaque-pin" />
        </div>
      </div>
    )
  }

  return (
    <div className="tool-stage tool-stage-page" aria-hidden="true">
      <div className="page-header-mark">
        <span className="page-header-dot" />
        <span className="page-rule-lines" />
      </div>
    </div>
  )
}

/* ---------- 页面 ---------- */

export default function Home({
  workSlug = null,
  onOpenWork = null,
  onSelectWork = null,
  onCloseWork = null,
}) {
  const [activePhotoId, setActivePhotoId] = useState('health')
  const [workFilter, setWorkFilter] = useState('全部')
  const [toolFilter, setToolFilter] = useState('全部')
  const { isDark } = useTheme()
  const greeting = useTimeGreeting()

  const openWork = (slug, triggerEl = null) => {
    if (onOpenWork) {
      onOpenWork(slug, triggerEl)
    }
  }

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const loadScript = (src) =>
      new Promise((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve()
          return
        }
        const s = document.createElement('script')
        s.src = src
        s.async = false
        s.onload = () => resolve()
        s.onerror = () => resolve()
        document.body.appendChild(s)
      })
    loadScript(`${base}scenes/stick.js`).then(() => loadScript(`${base}scenes/stone-desk-crew.js`))
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const path = document.querySelector('.hero-ink path')
    if (!path) return
    let rafId = null
    let lastVal = ''
    const onScroll = () => {
      if (rafId != null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        const progress = Math.min(1, Math.max(0, window.scrollY / 520))
        const nextVal = (progress * 0.42).toFixed(3)
        if (nextVal !== lastVal) {
          lastVal = nextVal
          path.style.strokeDashoffset = nextVal
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId != null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const visibleWorks =
    workFilter === '全部'
      ? WORKS
      : WORKS.filter((item) => item.filterGroup === workFilter)

  const visibleExperiments =
    toolFilter === '全部'
      ? experiments
      : experiments.filter((item) => item.category === toolFilter)

  const handlePillEnter = (pill) => {
    if (pill.hasPhoto && activePhotoId !== pill.id) {
      setActivePhotoId(pill.id)
    }
  }

  const handlePillClick = (pill, e) => {
    playSoftTap()
    if (pill.hasPhoto && activePhotoId !== pill.id) {
      setActivePhotoId(pill.id)
      return
    }
    openWork(pill.slug, e.currentTarget)
  }

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <header className="hero" id="hero">
        <div className="hero-stars" aria-hidden="true" />
        <div className="container hero-container">
          <p className="hero-vertical" aria-hidden="true">EXPLORE · LEARN · BUILD · SHIP</p>
          <svg className="hero-ink" viewBox="0 0 400 400" aria-hidden="true">
            <path className="hero-ink-base" pathLength="1" d="M200 40 C320 30 380 150 300 260 S120 380 110 240 S150 90 240 120 S300 220 220 250" />
            <path className="hero-ink-tracer" pathLength="1" d="M200 40 C320 30 380 150 300 260 S120 380 110 240 S150 90 240 120 S300 220 220 250" />
          </svg>
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker-row in-1">
                <p className="hero-kicker">Xinyao Zhu · 北京</p>
                <HeroPebble />
              </div>

              <h1 className="hero-title in-2">
                为 AI 世界，<br />留一点<span className="nowrap">人味<span className="accent-dot">。</span></span>
              </h1>
              <p className="hero-epi in-2">Humans thrive when we do the creative work that we love, and that only we can do.</p>

              {greeting && (
                <p className="hero-greeting in-3" role="status">
                  <span className="hero-greeting-tag">{greeting.tag}</span>
                  <span>{greeting.text}</span>
                </p>
              )}

              <p className="hero-lede in-3">
                Hi，我是石头。闲下来喜欢看书、听播客，遇到生活或工作里的小麻烦，也爱拉着 AI 敲敲打打做成顺手的应用、游戏或书志。这里像我敞着门的书桌，随便翻翻，有共鸣处随时来聊聊。
              </p>

              <div className="hero-pills in-3" aria-label="快速预览代表作品">
                <span className="hero-pills-label">桌面上摊开：</span>
                {heroPills.map((pill) => {
                  const isActive = pill.hasPhoto && activePhotoId === pill.id
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      className={`hero-pill${isActive ? ' is-active' : ''}`}
                      aria-pressed={pill.hasPhoto ? isActive : undefined}
                      onMouseEnter={() => handlePillEnter(pill)}
                      onFocus={() => handlePillEnter(pill)}
                      onClick={(e) => handlePillClick(pill, e)}
                    >
                      <span>{pill.label}</span>
                      <span className="hero-pill-cue" aria-hidden="true">
                        {isActive || !pill.hasPhoto ? '↗' : '·'}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="hero-now in-4">
                <p className="now-label"><span className="now-dot" />Now · 正在进行</p>
                <ul>
                  {now.map((n) => <li key={n}>{n}</li>)}
                </ul>
              </div>

              <div className="hero-links in-5">
                <button className="link-strong" onClick={() => document.getElementById('cases')?.scrollIntoView({ behavior: 'smooth' })}>
                  逛逛作品 ↓
                </button>
                <a href={blogUrl('')} target="_blank" rel="noopener noreferrer">去读博客 ↗</a>
              </div>
            </div>

            <HeroPhotoStack
              activePhotoId={activePhotoId}
              onActiveChange={setActivePhotoId}
              onOpenWork={openWork}
            />
          </div>
        </div>
      </header>

      {/* ══════════ 01 代表作（按应用 / 游戏 / 书志区分形态 + 详情弹窗） ══════════ */}
      <section id="cases" className="section">
        <div className="container">
          <div className="section-head rv works-section-head">
            <div>
              <p className="sec-no">壹</p>
              <h2 className="sec-title">项目<span className="sec-en">Projects</span></h2>
              <p className="sec-lede">桌面工作台、交互式 App、3D 小游戏与数字书志——点开任意一张即可在页内翻看幕后与实景试玩，支持 ← → 连续翻阅。</p>
            </div>
            <div className="tool-filters" role="group" aria-label="按形态筛选代表作品">
              {WORK_FILTERS.map((cat) => {
                const count = cat === '全部' ? WORKS.length : WORKS.filter((item) => item.filterGroup === cat).length
                const active = workFilter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`tool-filter-pill${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => {
                      playSoftTap()
                      setWorkFilter(cat)
                    }}
                  >
                    <span>{cat}</span>
                    <span className="tool-filter-count">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="works-gallery">
            {visibleWorks.map((work) => (
              <WorkCard key={work.slug} work={work} isDark={isDark} onOpen={openWork} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 02 工具箱：小树、星星、铭牌与折页 ══════════ */}
      <section id="experiments" className="section section-alt">
        <div className="container">
          <div className="section-head rv tools-head-row">
            <div>
              <p className="sec-no">贰</p>
              <h2 className="sec-title">工具箱<span className="sec-en">Tools &amp; Apps</span></h2>
              <p className="sec-lede">遇到生活里的小痒处，顺手给自己打的随身小应用和练手玩具。不用注册，点开即用。</p>
            </div>
            <div className="tool-filters" role="group" aria-label="按类别筛选小工具">
              {TOOL_CATEGORIES.map((cat) => {
                const count = cat === '全部' ? experiments.length : experiments.filter((item) => item.category === cat).length
                const active = toolFilter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`tool-filter-pill${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => {
                      playSoftTap()
                      setToolFilter(cat)
                    }}
                  >
                    <span>{cat}</span>
                    <span className="tool-filter-count">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="exp-grid">
            {visibleExperiments.map((e, i) => (
              <article key={e.title} className={`exp-card tool-card tool-card-${e.kind} rv`}>
                <div className="tool-frame">
                  {e.kind === 'plaque' && (
                    <>
                      <span className="plaque-sheen" aria-hidden="true" />
                      <span className="plaque-rivet plaque-rivet-tl" aria-hidden="true" />
                      <span className="plaque-rivet plaque-rivet-tr" aria-hidden="true" />
                      <span className="plaque-rivet plaque-rivet-bl" aria-hidden="true" />
                      <span className="plaque-rivet plaque-rivet-br" aria-hidden="true" />
                    </>
                  )}
                  {e.kind === 'page' && <span className="page-under" aria-hidden="true" />}
                  <div
                    className="tool-surface"
                    onPointerMove={(ev) => {
                      if (ev.pointerType !== 'mouse') return
                      if (document.documentElement.dataset.theme !== 'dark') return
                      const rect = ev.currentTarget.getBoundingClientRect()
                      ev.currentTarget.style.setProperty('--card-mx', `${(ev.clientX - rect.left).toFixed(1)}px`)
                      ev.currentTarget.style.setProperty('--card-my', `${(ev.clientY - rect.top).toFixed(1)}px`)
                    }}
                  >
                    <ToolStage kind={e.kind} />
                    <p className="exp-tag"><span className="exp-no">No.{String(i + 1).padStart(2, '0')}</span>{e.tag}</p>
                    <h3>{e.title}</h3>
                    <p className="exp-desc">{e.desc}</p>
                    {e.note && <p className="exp-note">{e.note}</p>}
                    <div className="project-actions">
                      <a className="exp-cta" href={e.link} target="_blank" rel="noopener noreferrer">{e.cta} ↗</a>
                      <a className="case-repo" href={e.repo} target="_blank" rel="noopener noreferrer">查看源码 ↗</a>
                    </div>
                  </div>
                  {e.kind === 'page' && <span className="page-corner" aria-hidden="true" />}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 03 写作 ══════════ */}
      <section id="writing" className="section">
        <div className="container">
          <div className="section-head rv">
            <p className="sec-no">叁</p>
            <h2 className="sec-title">博客<span className="sec-en">Blog</span></h2>
            <p className="sec-lede">把过程写下来，是我消化世界的方式。</p>
          </div>

          <a className="post rv" href={blogUrl('posts/如何用-claude-code-搭一个会自动整理的知识库.html')} target="_blank" rel="noopener noreferrer">
            <p className="post-date" aria-hidden="true">二〇二六年十月更新</p>
            <div className="post-body">
              <p className="post-meta">长文教程 · Obsidian × AI · 附起步包</p>
              <h3>用 Obsidian 打造你的第二大脑</h3>
              <p className="post-desc">
                读过的资料总像指缝里的沙子，收藏了也很少再翻开？这篇长文写了我自己正在用的笨办法：怎么从读完一篇文章开始，让 AI 帮忙攒出有出处、找得回、还能彼此长出关联的笔记。附上了真实图谱、完整提示词和拿走就能用的起步包。
              </p>
            </div>
            <img className="post-preview" src={`${import.meta.env.BASE_URL}images/second-brain.webp`} alt="我的 Obsidian 知识库真实关系图谱" width="1920" height="1080" loading="lazy" />
            <span className="post-arrow" aria-hidden="true">→</span>
          </a>
          <p className="writing-more rv">
            更多折腾心得、读书笔记和踩坑实录，都收在独立博客 <a href={blogUrl('')} target="_blank" rel="noopener noreferrer">stone ↗</a>
          </p>
        </div>
      </section>

      {/* ══════════ 04 关于 ══════════ */}
      <section id="about" className="section about-paper">
        <div className="container container-narrow">
          <div className="section-head rv">
            <p className="sec-no">肆</p>
            <h2 className="sec-title">关于<span className="sec-en">About</span></h2>
          </div>

          <div className="about-layout">
            <div className="about about-short rv">
              <p className="about-intro">我是 xinyao，朋友们也叫我石头。</p>
              <p>在北外读国际商务，虽非科班，但喜欢用 AI 把身边遇到的真问题做成能用的作品。建这个小站就像把书房门虚掩着留盏灯——比起单向展示，更期待顺着这些作品和文字，遇上同频的朋友，互相学习、交换好奇。</p>
            </div>
            <div className="contact contact-compact rv">
              <h3>写封信聊聊，或者顺路打个招呼。</h3>
              <ul className="contact-prompts">
                <li>也在折腾 AI 工作流、知识库或小工具，想交流切磋；</li>
                <li>最近读到了后劲很长的书或播客，想找人分享；</li>
                <li>试玩了上面的作品有反馈，或者单纯想说句「嗨」。</li>
              </ul>
              <div className="contact-email-line">
                <a href="mailto:zhuxinyao99@gmail.com" className="contact-mail"><ContactIcon type="mail" /><span>zhuxinyao99@gmail.com</span></a>
                <CopyEmail email="zhuxinyao99@gmail.com" />
              </div>
              <div className="contact-row">
                <a href="https://github.com/nuts-and-bytes" target="_blank" rel="noopener noreferrer"><ContactIcon type="github" /><span>GitHub</span></a>
                <a href={blogUrl('')} target="_blank" rel="noopener noreferrer"><ContactIcon type="book" /><span>博客</span></a>
                <a href="https://t.me/ericlibro" target="_blank" rel="noopener noreferrer"><ContactIcon type="telegram" /><span>Telegram</span></a>
              </div>
            </div>
          </div>

          <figure className="desk-crew-stage rv">
            <stick-scene scene="stone-desk-crew" play="view" no-font style={{ height: '210px', width: '100%' }} />
            <figcaption>书桌日常：贴出一个小念头，拉着 AI 敲敲打打把它做成能用的东西（点击画面可重播）。</figcaption>
          </figure>
        </div>
      </section>

      <StoneCorner />
      <Footer light />

      <WorkModal
        slug={workSlug}
        isDark={isDark}
        onSelect={(slug) => onSelectWork?.(slug)}
        onClose={(redirectHref) => onCloseWork?.(redirectHref)}
      />
    </>
  )
}
