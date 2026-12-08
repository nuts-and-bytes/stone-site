import { useState } from 'react'
import { playSoftTap } from '../lib/sound'

const SCENES = [
  {
    id: 'fanout',
    step: '①',
    label: '单入口扇出异构沙箱',
    zone: '01-03',
  },
  {
    id: 'gate',
    step: '②',
    label: '<15ms 硬门禁拦半成品',
    zone: '02',
  },
  {
    id: 'hotrule',
    step: '③',
    label: '秒级热纠偏与领悟回执',
    zone: '04-01',
  },
  {
    id: 'flywheel',
    step: '④',
    label: '项目 A 训练项目 B',
    zone: '04-03',
  },
]

const FANOUT_PROMPTS = [
  {
    id: 'site',
    prompt: '「同步重构开源封面、写一篇技术博客长文，并在个人网站做可交互架构沙盘」',
    routerReply: '已拆为 4 条互不踩踏的最小闭环并行推进，我这边保持 0 阻塞，随时等你新指令：',
    ramActive: '214 MB（较默认多开省 1.6 GB）',
    ramReaped: '18 MB（完结 15s 窗格已回收）',
    lanes: [
      { id: '#01', engine: 'Lean Codex', badge: '~50 MB · 0 MCP', branch: 'worktree/sanitized-oss', task: '剥离个人路径并跑通 go test 全绿推送仓库', state: '已交卷' },
      { id: '#02', engine: 'Antigravity', badge: 'UI · 单实例验货', branch: 'worktree/interactive-lab', task: '构建昼夜自适应架构全图与 390px 响应式沙盘', state: '硬门禁核验中' },
      { id: '#03', engine: 'Grok CLI', badge: '一手公开信源', branch: 'read-only/x-research', task: '对照 DeepSeek Harness 原文梳理四项工程演进点', state: '已交卷' },
      { id: '#04', engine: 'Local Ollama', badge: '0 Cloud Token', branch: 'local/distill-batch', task: '后台聚类 98 次历史战绩，更新跨项目配方效用分', state: '后台静默运行' },
    ],
  },
  {
    id: 'portal',
    prompt: '「对全库 635 条行业资讯做厚度分级，精读厚稿生成双语编辑级信息图并预审」',
    routerReply: '重算力分级交给本地模型零成本跑，视觉打样派 AGY，采集修复走独立 worktree：',
    ramActive: '196 MB（3 路沙箱物理隔离）',
    ramReaped: '16 MB（完结 15s 窗格已回收）',
    lanes: [
      { id: '#42', engine: 'Local Qwen', badge: '0 Cloud Token', branch: 'local/thickness-grade', task: '全库 635 篇资讯厚度分级（0 报错筛出 339 篇厚稿）', state: '已交卷' },
      { id: '#44', engine: 'Lean Codex', badge: '~50 MB · 0 MCP', branch: 'worktree/rss-filter', task: '修复采集误挡并补 180 项隔离单测，零触碰线上定时链路', state: '已交卷' },
      { id: '#47', engine: 'Antigravity', badge: '编辑级视觉打样', branch: 'worktree/infographic-v2', task: '深挖 6 篇厚稿原文绘出 6 种高信息密度双语对照图', state: '在跑 3/6' },
    ],
  },
]

const GATE_CASES = [
  {
    id: 'unclosed',
    label: '模拟谎报：HTML 残缺未闭合',
    verdict: 'blocked',
    elapsed: '9.4 ms',
    workerSay: '#02 助手尝试提交 [回报]：已完成预览页 /tmp/preview/index.html',
    gateAction: '已拦截并原地打回 #02 窗格自修（第 1/2 次）· 人类 0 打扰',
    checks: [
      { name: '产物文件存在且非 0 字节', ok: true, detail: 'index.html (14.2 KB)' },
      { name: 'HTML DOM 闭合且无冲突标记', ok: false, detail: '缺少闭合 </html> 且检出未解冲突符 <<<<<<<' },
      { name: '本地预览端口 HTTP 2xx 存活', ok: true, detail: '127.0.0.1:4329 -> 200 OK' },
    ],
  },
  {
    id: 'deadport',
    label: '模拟谎报：本地服务已挂掉',
    verdict: 'blocked',
    elapsed: '12.8 ms',
    workerSay: '#03 助手尝试提交 [回报]：服务已启动于 http://127.0.0.1:4329 可直接验收',
    gateAction: '已拦截并原地打回 #03 窗格重启验证（第 1/2 次）· 人类 0 打扰',
    checks: [
      { name: '产物文件存在且非 0 字节', ok: true, detail: 'dist/index.html (38.6 KB)' },
      { name: 'HTML DOM 闭合且无冲突标记', ok: true, detail: 'DOM 完整 · 0 冲突符' },
      { name: '本地预览端口 HTTP 2xx 存活', ok: false, detail: 'connect ECONNREFUSED 127.0.0.1:4329（进程已退出）' },
    ],
  },
  {
    id: 'repaired',
    label: '子助手自修重交：3/3 全绿放行',
    verdict: 'passed',
    elapsed: '11.1 ms',
    workerSay: '#02 助手修复闭合标签并实测无溢出后重新提交 [回报]',
    gateAction: '3/3 硬门禁全绿通过 · 已向 #00 总控推送高信噪比 [回报]',
    checks: [
      { name: '产物文件存在且非 0 字节', ok: true, detail: 'index.html (28.4 KB)' },
      { name: 'HTML DOM 闭合且无冲突标记', ok: true, detail: 'DOM 完整 · 0 冲突符' },
      { name: '本地预览端口 HTTP 2xx 存活', ok: true, detail: '127.0.0.1:4329 -> 200 OK' },
    ],
  },
]

const HOT_RULES = [
  {
    id: 'implicit-edit',
    channel: '隐式偷师 · 产物库按 e 提改稿',
    userAction: '你在产物库随手批注：「架构图与信息图别做浅层标题摘抄，必须从真实机制深挖完整链路」',
    extractedRule: '[全局防呆准则 #rule-9544] 技术图解严禁单一模板硬套，必须体现真实架构链路、关键量化指标与闭环关系。',
    syncedWorkers: '已 <1s 热推至 #47（在跑视觉助手）与后续派单模板',
    routerAck: '✓ #00 总控已领悟：后续凡涉及架构/信息图任务，派单提示词强制附带「机制链路 + 量化锚点 + 昼夜对比自查」三项验收标准。',
  },
  {
    id: 'mobile-overflow',
    channel: '显式立规 · sa learn 一句话纠偏',
    userAction: '你对总控说一句：「以后所有网页交付前必须测 390px 手机端零横向溢出，别让我点开才发现破版」',
    extractedRule: '[全局硬门禁 #rule-390px] 凡可运行网页交付，单实例浏览器自验必须同时断言 1440px 与 390px scrollWidth <= innerWidth。',
    syncedWorkers: '已 <1s 热推至在跑前端窗格，并挂载至 checks/verify-responsive.sh',
    routerAck: '✓ #00 总控已领悟：已写入当前与跨项目前端必跑清单，未附 390px 零溢出实测证据的网页一律不准报完工。',
  },
  {
    id: 'auto-approve',
    channel: '权限进化 · 动态免批前缀 + hardDeny 兜底',
    userAction: '你在待拍板勾选：「go test -count=1 ./... 这类纯本地单测以后直接放行，不用每次弹窗问我」',
    extractedRule: '[快路径白名单 #rule-gotest] 允许前缀 "go test" 4s 探针毫秒免批；若含 rm / > / git push / $(...) 仍由 hardDeny 强制熔断。',
    syncedWorkers: '纯 Go 守护进程已热加载（0 LLM Token 消耗）',
    routerAck: '✓ #00 总控已领悟：常规单测已转交 Go 快路径自动放行；涉及写远端、删文件或改生产配置仍第一时间报你拍板。',
  },
]

const FLYWHEEL_PROJECTS = {
  source: {
    badge: '训练源 · 项目 A（累计调度 98 名助手）',
    headline: '从 98 次真实派单、返工与改稿轨迹里，自动蒸馏出高胜率配方与优胜劣汰账本',
    playbooks: [
      { name: '跨模块同仓并行配方', rate: '一次通过率 94%', score: '效用分 96 · Top-1 注入', active: true, note: '写操作强制 --worktree 独立分支 + Lean Codex (~50MB) 并发，完工 15s 自动收窗。' },
      { name: '高审美前端与图解打样配方', rate: '一次通过率 91%', score: '效用分 93 · Top-2 注入', active: true, note: '强制派 AGY + 先查本地 UI 素材库 + 单实例浏览器昼夜/双宽截图目视复查。' },
      { name: '长程多轮防失忆压缩配方', rate: '窗口瘦身 -97%', score: '效用分 91 · Top-3 注入', active: true, note: '28 轮冷却触发 /compact，2,560 字主记忆落盘 .md，窗口仅回灌 99 字指针。' },
      { name: '宽泛口号式提示词规则（反例）', rate: '护航 6 次仍返工 4 次', score: '效用分 24 · 已自动折叠', active: false, note: '「写代码要仔细优雅」因无具体可验标准导致注意力稀释，已被飞轮自动淘汰。' },
    ],
    foot: '不仅沉淀经验，还能做减法：每次派单严格只注入效用分 Top-4 精锐准则，杜绝规则越攒越多拖慢模型。',
  },
  target: {
    badge: '受益方 · 全新空仓库 Project B（第 1 次启动）',
    headline: '新项目第一天开张，无需从零踩坑——自动预装项目 A 淬炼出的 Top-4 准则与门禁脚本',
    playbooks: [
      { name: '开箱即享 #1：完结硬门禁 + checks/*.sh', rate: '0 次空文件打扰', score: '首单即生效', active: true, note: '新仓库首个助手交卷即自动校验文件非空、HTML 闭合与端口 HTTP 200。' },
      { name: '开箱即享 #2：动态零 MCP 省内存编排', rate: '单窗格 ~50 MB', score: '首单即生效', active: true, note: '无需重新调优，6 路并发同跑内存稳压在 350 MB 内，笔记本风扇不狂转。' },
      { name: '开箱即享 #3：你的审美与安全边界随身带走', rate: '跨项目偏好继承', score: 'Top-4 精锐预装', active: true, note: '暖纸编辑审美、390px 零溢出自查、hardDeny 安全红线在新项目首轮对话即就位。' },
      { name: '隔离源码自迭代（evolve --code）', rate: '.prev 1s 原子回滚', score: '运行时自进化', active: true, note: '发现新卡点时，RexHarness 可在独立 worktree 自改 Go 源码、跑通单测后安全晋升。' },
    ],
    foot: '这就是三速飞轮的终极目标：你做的每一个项目都在训练下一个项目，系统想在你前面。',
  },
}

/* 首页精选卡片右侧：微缩中控拓扑舞台（SSR 安全，日夜自适应） */
export function RexHarnessCardPreview() {
  return (
    <div className="rex-mini-stage" aria-hidden="true">
      <div className="rex-mini-bar">
        <span className="hunt-mini-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="rex-mini-title">RexHarness · 本地多 Agent 守护内核</span>
        <span className="rex-mini-pill">0-Token Go 快路径</span>
      </div>

      <div className="rex-mini-tabs">
        <span className="is-on">中控画布</span>
        <span>待拍板</span>
        <span>产物库</span>
        <span>项目复盘</span>
        <span className="is-on">自进化</span>
        <span>对话归类</span>
      </div>

      <div className="rex-mini-flow">
        <div className="rex-mini-node">
          <span className="rex-mini-kicker">01 · 唯一入口</span>
          <strong>#00 总控</strong>
          <small>99字指针 · 秒回</small>
        </div>

        <span className="rex-mini-arrow">➔</span>

        <div className="rex-mini-node rex-mini-node-gate">
          <span className="rex-mini-kicker">02 · 完结硬门禁</span>
          <strong>&lt;15ms 拦截</strong>
          <small>半成品打回自修</small>
        </div>

        <span className="rex-mini-arrow">➔</span>

        <div className="rex-mini-stack">
          <div><span>Codex</span><em>~50MB · 独立分支</em></div>
          <div><span>AGY</span><em>视觉与实机自验</em></div>
          <div><span>Local</span><em>0 Token 批处理</em></div>
        </div>
      </div>

      <div className="rex-mini-rsi">
        <span className="rex-mini-loop">↺ 三速 RSI 飞轮</span>
        <span className="rex-mini-ack">✓ #00 总控已领悟</span>
        <span className="rex-mini-cta">点开拨动交互沙盘 ↗</span>
      </div>
    </div>
  )
}

/* 详情弹窗内：四幕可交互架构与三速飞轮沙盘 */
export default function RexHarnessLab() {
  const [sceneId, setSceneId] = useState('fanout')
  const [promptIdx, setPromptIdx] = useState(0)
  const [reaped, setReaped] = useState(false)
  const [gateId, setGateId] = useState('unclosed')
  const [ruleId, setRuleId] = useState('implicit-edit')
  const [projectMode, setProjectMode] = useState('source')

  const activeSceneIdx = SCENES.findIndex((s) => s.id === sceneId)
  const currentPrompt = FANOUT_PROMPTS[promptIdx] || FANOUT_PROMPTS[0]
  const currentGate = GATE_CASES.find((g) => g.id === gateId) || GATE_CASES[0]
  const currentRule = HOT_RULES.find((r) => r.id === ruleId) || HOT_RULES[0]
  const currentProject = FLYWHEEL_PROJECTS[projectMode] || FLYWHEEL_PROJECTS.source

  const switchScene = (id) => {
    playSoftTap()
    setSceneId(id)
  }

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SCENES.length
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SCENES.length) % SCENES.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = SCENES.length - 1
    if (nextIdx !== null) {
      e.preventDefault()
      const next = SCENES[nextIdx]
      switchScene(next.id)
      document.getElementById(`rex-tab-${next.id}`)?.focus()
    }
  }

  return (
    <section className="rex-lab" id="rex-harness-lab" aria-labelledby="rex-lab-title">
      <header className="rex-lab-head">
        <div>
          <h4 id="rex-lab-title">亲手拨动 RexHarness 架构沙盘：看看一套会自进化的本地系统怎么转起来</h4>
          <p className="rex-lab-sub">
            点下方任意一幕（或直接点架构图上的模块），试着派一次跨引擎并发单、故意交一份残缺网页测硬门禁，或者提一句改稿看总控怎么秒级领悟。
          </p>
        </div>
        <span className="hunt-demo-badge">98+ 实战子助手已验证</span>
      </header>

      {/* 可直接点选联动的四区闭环架构导览条 */}
      <div className="rex-circuit" role="group" aria-label="架构核心四区联动导览">
        <button
          type="button"
          className={`rex-circuit-node${sceneId === 'fanout' || sceneId === 'hotrule' ? ' is-lit' : ''}`}
          onClick={() => switchScene('fanout')}
        >
          <span className="rex-circuit-no">01 · 唯一入口</span>
          <strong>#00 Chief Bot</strong>
          <small>99 字内联记忆 (-97%)</small>
        </button>

        <span className="rex-circuit-wire" aria-hidden="true">⇄</span>

        <button
          type="button"
          className={`rex-circuit-node rex-circuit-gate${sceneId === 'gate' ? ' is-lit' : ''}`}
          onClick={() => switchScene('gate')}
        >
          <span className="rex-circuit-no">02 · 0-Token 纯 Go</span>
          <strong>4s 探针 + 硬门禁</strong>
          <small>&lt;15ms 原地打回半成品</small>
        </button>

        <span className="rex-circuit-wire" aria-hidden="true">➔</span>

        <button
          type="button"
          className={`rex-circuit-node${sceneId === 'fanout' || sceneId === 'flywheel' ? ' is-lit' : ''}`}
          onClick={() => switchScene('fanout')}
        >
          <span className="rex-circuit-no">03 · 物理隔离池</span>
          <strong>≤6 异构 Worktree</strong>
          <small>~50 MB 零 MCP 沙箱</small>
        </button>

        <button
          type="button"
          className={`rex-circuit-flywheel${sceneId === 'hotrule' || sceneId === 'flywheel' ? ' is-lit' : ''}`}
          onClick={() => switchScene(sceneId === 'hotrule' ? 'flywheel' : 'hotrule')}
        >
          <span>↺ 04 · 三速 RSI 递归自进化飞轮：Speed 1 秒级热纠偏（✓ 总控领悟回执） ➔ Speed 2 盘中预判自愈 ➔ Speed 3 跨项目 Top-4 配方蒸馏</span>
          <em>点击切换飞轮视角</em>
        </button>
      </div>

      {/* 四幕切换 Tabs */}
      <div className="hunt-demo-tabs rex-lab-tabs" role="tablist" aria-label="切换 RexHarness 架构核心机制">
        {SCENES.map((sc, idx) => {
          const selected = sc.id === sceneId
          return (
            <button
              key={sc.id}
              id={`rex-tab-${sc.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="rex-lab-panel"
              tabIndex={selected ? 0 : -1}
              className={`hunt-demo-tab${selected ? ' is-active' : ''}`}
              onClick={() => switchScene(sc.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <span className="hunt-demo-step" aria-hidden="true">{sc.step}</span>
              <span>{sc.label}</span>
            </button>
          )
        })}
      </div>

      {/* 动态交互面板 */}
      <div
        id="rex-lab-panel"
        className="rex-lab-stage"
        role="tabpanel"
        aria-labelledby={`rex-tab-${SCENES[activeSceneIdx]?.id || 'fanout'}`}
        aria-live="polite"
      >
        {sceneId === 'fanout' && (
          <div className="rex-scene">
            <div className="rex-toolbar">
              <div className="rex-subpills" role="group" aria-label="选择真实多模块需求">
                {FANOUT_PROMPTS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`rex-subpill${promptIdx === idx ? ' is-on' : ''}`}
                    onClick={() => {
                      playSoftTap()
                      setPromptIdx(idx)
                      setReaped(false)
                    }}
                  >
                    案例 {idx + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`rex-toggle-btn${reaped ? ' is-done' : ''}`}
                onClick={() => {
                  playSoftTap()
                  setReaped((v) => !v)
                }}
              >
                {reaped ? '↺ 恢复并发运行态' : '⚡ 模拟完结 15s 自动收窗释内存'}
              </button>
            </div>

            <div className="rex-two-col">
              <div className="hunt-demo-pane">
                <div className="hunt-demo-pane-label">
                  <span>你只需在唯一窗口说一句话</span>
                  <span>#00 总控 0ms 阻塞</span>
                </div>
                <p className="rex-quote">{currentPrompt.prompt}</p>
                <p className="rex-router-note">{currentPrompt.routerReply}</p>
                <div className="rex-stat-bar">
                  <span>后台总内存占用</span>
                  <strong>{reaped ? currentPrompt.ramReaped : currentPrompt.ramActive}</strong>
                </div>
              </div>

              <div className="hunt-demo-pane hunt-demo-output">
                <div className="hunt-demo-pane-label">
                  <span>异构物理隔离执行池（Git Worktree）</span>
                  <span>{reaped ? '窗格已销毁 · 产物已归档' : `${currentPrompt.lanes.length} 路并行推进中`}</span>
                </div>
                <ul className="rex-lane-list">
                  {currentPrompt.lanes.map((lane) => (
                    <li key={lane.id} className={reaped ? 'is-reaped' : ''}>
                      <div className="rex-lane-top">
                        <strong>{lane.id} · {lane.engine}</strong>
                        <span className="rex-chip">{lane.badge}</span>
                        <em className="rex-lane-state">{reaped ? '已回收释放' : lane.state}</em>
                      </div>
                      <p>{lane.task}</p>
                      <small>{lane.branch}</small>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {sceneId === 'gate' && (
          <div className="rex-scene">
            <div className="rex-toolbar">
              <div className="rex-subpills" role="group" aria-label="注入不同完结载荷测试硬门禁">
                {GATE_CASES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`rex-subpill${gateId === g.id ? ' is-on' : ''}`}
                    onClick={() => {
                      playSoftTap()
                      setGateId(g.id)
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <span className="rex-mono-tag">纯 Go 校验耗时：{currentGate.elapsed} · 0 Token</span>
            </div>

            <div className="rex-two-col">
              <div className="hunt-demo-pane">
                <div className="hunt-demo-pane-label">
                  <span>子助手交卷事件拦截器</span>
                  <span>ValidateCompletionGate</span>
                </div>
                <p className="rex-quote">{currentGate.workerSay}</p>
                <div className={`rex-verdict-box ${currentGate.verdict === 'passed' ? 'is-pass' : 'is-block'}`}>
                  <strong>{currentGate.verdict === 'passed' ? '✓ 门禁放行' : '✕ 硬门禁拦截打回'}</strong>
                  <p>{currentGate.gateAction}</p>
                </div>
                <p className="hunt-demo-foot">
                  过去 Agent 常在文件没写完或服务崩溃时就自信满满报「已完成」；现在任何半成品都会在唤醒你之前被纯 Go 代码当场拦回去重修。
                </p>
              </div>

              <div className="hunt-demo-pane hunt-demo-output">
                <div className="hunt-demo-pane-label">
                  <span>三项确定性硬指标逐条核验</span>
                  <span>{currentGate.verdict === 'passed' ? '3 / 3 通过' : '检出致命缺陷'}</span>
                </div>
                <ul className="rex-check-list">
                  {currentGate.checks.map((chk) => (
                    <li key={chk.name} className={chk.ok ? 'is-ok' : 'is-fail'}>
                      <span className="rex-check-icon" aria-hidden="true">{chk.ok ? '✓' : '✕'}</span>
                      <div>
                        <strong>{chk.name}</strong>
                        <small>{chk.detail}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {sceneId === 'hotrule' && (
          <div className="rex-scene">
            <div className="rex-toolbar">
              <div className="rex-subpills" role="group" aria-label="选择一次你的日常反馈或改稿动作">
                {HOT_RULES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`rex-subpill${ruleId === r.id ? ' is-on' : ''}`}
                    onClick={() => {
                      playSoftTap()
                      setRuleId(r.id)
                    }}
                  >
                    {r.channel}
                  </button>
                ))}
              </div>
            </div>

            <div className="rex-two-col">
              <div className="hunt-demo-pane">
                <div className="hunt-demo-pane-label">
                  <span>你的随手动作（无需手写复杂配置文件）</span>
                  <span>Speed 1 · &lt;1s 捕获</span>
                </div>
                <p className="rex-quote">{currentRule.userAction}</p>
                <div className="rex-rule-card">
                  <span>飞轮自动提炼准则</span>
                  <p>{currentRule.extractedRule}</p>
                </div>
                <div className="rex-spill-meter">
                  <span>Inline &amp; Spill 记忆瘦身：</span>
                  <strong>2,560 字落盘 .md ➔ 窗口仅占 99 字 (-97%)</strong>
                </div>
              </div>

              <div className="hunt-demo-pane hunt-demo-output">
                <div className="hunt-demo-pane-label">
                  <span>反黑盒双端闭环验证</span>
                  <span>杜绝「写了规则但没听进去」</span>
                </div>
                <div className="rex-ack-card">
                  <span className="rex-ack-pill">总控领悟回执已点亮</span>
                  <p>{currentRule.routerAck}</p>
                </div>
                <p className="rex-sync-line">
                  <strong>在跑窗格热同步：</strong>{currentRule.syncedWorkers}
                </p>
                <p className="hunt-demo-foot">
                  传统 System Prompt 改完像石沉大海；RexHarness 要求 #00 总控必须结合当前项目亲口回写执行方案，在中控室点亮绿标才算生效。
                </p>
              </div>
            </div>
          </div>
        )}

        {sceneId === 'flywheel' && (
          <div className="rex-scene">
            <div className="rex-toolbar">
              <div className="rex-subpills" role="group" aria-label="切换跨项目经验蒸馏与迁移视角">
                <button
                  type="button"
                  className={`rex-subpill${projectMode === 'source' ? ' is-on' : ''}`}
                  onClick={() => {
                    playSoftTap()
                    setProjectMode('source')
                  }}
                >
                  ① 在项目 A 实战淬炼 &amp; 淘汰废规则
                </button>
                <button
                  type="button"
                  className={`rex-subpill${projectMode === 'target' ? ' is-on' : ''}`}
                  onClick={() => {
                    playSoftTap()
                    setProjectMode('target')
                  }}
                >
                  ② 开新项目 B 首日直接继承战力
                </button>
              </div>
              <span className="rex-mono-tag">{currentProject.badge}</span>
            </div>

            <p className="rex-flywheel-lead">{currentProject.headline}</p>

            <div className="rex-playbook-grid">
              {currentProject.playbooks.map((pb) => (
                <div key={pb.name} className={`rex-playbook-card${pb.active ? '' : ' is-folded'}`}>
                  <div className="rex-playbook-top">
                    <strong>{pb.name}</strong>
                    <span className={`rex-score-pill${pb.active ? '' : ' is-muted'}`}>{pb.score}</span>
                  </div>
                  <p>{pb.note}</p>
                  <small>{pb.rate}</small>
                </div>
              ))}
            </div>

            <p className="hunt-demo-foot" style={{ marginTop: '14px' }}>{currentProject.foot}</p>
          </div>
        )}
      </div>
    </section>
  )
}
