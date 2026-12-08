import AmbientMotionPlate from './AmbientMotionPlate'

function ArtifactIcon({ type }) {
  if (type === 'app') {
    return (
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" rx="3" />
        <path d="M6 2v12M2 6h12" />
      </svg>
    )
  }
  if (type === 'game') {
    return (
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="1.8" y="4.2" width="12.4" height="7.6" rx="3.4" />
        <path d="M5.2 6.5v3M3.7 8h3" />
        <circle cx="10.6" cy="7.3" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="12" cy="8.7" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3.5C6.2 2.5 4 2.5 2.2 3.2v9.4c1.8-.7 4-.7 5.8.4 1.8-1.1 4-1.1 5.8-.4V3.2C12 2.5 9.8 2.5 8 3.5Z" />
      <path d="M8 3.5v9.5" />
    </svg>
  )
}

function HuntlineAppPreview() {
  return (
    <div className="hunt-mini-stage hunt-app-shell" aria-hidden="true">
      <div className="hunt-mini-bar">
        <span className="hunt-mini-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="hunt-mini-title">Huntline · 猎光桌面工作台</span>
        <span className="hunt-mini-pill">桌面 App</span>
      </div>
      <div className="hunt-app-body">
        <aside className="hunt-app-rail">
          <span className="hunt-rail-item is-on">人选库</span>
          <span className="hunt-rail-item">AI 检索</span>
          <span className="hunt-rail-item">推荐信</span>
          <span className="hunt-rail-item">进度板</span>
        </aside>
        <div className="hunt-mini-cols">
          <div className="hunt-mini-pane">
            <span className="hunt-mini-label">简历原文</span>
            <p>
              负责华东消费品供应链，带队 <mark>12 人完成 3 条冷链仓改造</mark>，旺季准点率提至 <mark>98.4%</mark>。
            </p>
          </div>
          <div className="hunt-mini-pane hunt-mini-pane-out">
            <span className="hunt-mini-label">证据摘要</span>
            <p className="hunt-mini-strong">冷链仓改造经验扎实，交付可验证</p>
            <div className="hunt-mini-tags">
              <span>团队 12 人</span>
              <span>+7.4%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkArtifactFrame({ work, isDark = false }) {
  const showFilm = Boolean(work.media?.av1) && (!work.nightFilmOnly || isDark)

  if (work.hasHuntlineDemo && showFilm) {
    return (
      <div className="artifact-frame artifact-film artifact-film-dark">
        <AmbientMotionPlate
          key={`${work.slug}-film`}
          av1Src={work.media.av1}
          h264Src={work.media.h264}
          poster={work.media.poster}
          aspectRatio={work.media.aspectRatio}
          alt={work.media.alt}
          className="work-card-motion"
        />
      </div>
    )
  }

  if (work.hasHuntlineDemo) {
    return <HuntlineAppPreview />
  }

  if (work.hasRexBlueprint && showFilm) {
    return (
      <div className="artifact-frame artifact-film artifact-film-dark">
        <AmbientMotionPlate
          key={`${work.slug}-film`}
          av1Src={work.media.av1}
          h264Src={work.media.h264}
          poster={work.media.poster}
          aspectRatio={work.media.aspectRatio}
          alt={work.media.alt}
          className="work-card-motion"
        />
      </div>
    )
  }

  if (work.hasRexBlueprint) {
    return (
      <div className="artifact-frame artifact-rex-blueprint">
        <div className="rex-blueprint-bar" aria-hidden="true">
          <span className="rex-blueprint-tag">工作流架构图</span>
          <span className="rex-blueprint-hint">点开看高清大图 ↗</span>
        </div>
        <div className="rex-blueprint-well">
          <img
            className="rex-blueprint-img"
            src={isDark ? work.posterDark : work.posterLight}
            alt={work.media?.alt || work.title}
            width="1600"
            height="1032"
            loading="lazy"
          />
        </div>
      </div>
    )
  }

  if (work.artifactType === 'game') {
    return (
      <div className="artifact-frame artifact-game">
        <AmbientMotionPlate
          src={work.media.video}
          poster={work.media.poster}
          alt={work.media.alt}
          className="work-card-motion"
        />
        <span className="artifact-game-hud" aria-hidden="true">
          <span className="artifact-game-dot" />
          <span>▶ 可直接试玩 · 3D 群岛</span>
        </span>
      </div>
    )
  }

  if (work.artifactType === 'app') {
    if (showFilm) {
      return (
        <div className="artifact-frame artifact-app artifact-film artifact-film-dark">
          <AmbientMotionPlate
            key={`${work.slug}-film`}
            av1Src={work.media.av1}
            h264Src={work.media.h264}
            poster={work.media.poster}
            aspectRatio={work.media.aspectRatio}
            alt={work.media.alt}
            className="work-card-motion"
          />
        </div>
      )
    }

    const real = work.realMedia || work.media
    return (
      <div className="artifact-frame artifact-app artifact-app-real">
        <div className="artifact-app-bar" aria-hidden="true">
          <span className="artifact-app-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="artifact-app-tabs">
            {(work.appTabs || [work.shortTitle]).map((tab, i) => (
              <span key={tab} className={i === 0 ? 'is-on' : ''}>{tab}</span>
            ))}
          </span>
        </div>
        <AmbientMotionPlate
          key={`${work.slug}-real`}
          src={real.video}
          poster={real.poster}
          alt={real.alt}
          className="work-card-motion"
        />
      </div>
    )
  }

  return (
    <div className="artifact-frame artifact-reading">
      <div className="artifact-folio-bar" aria-hidden="true">
        <span className="artifact-folio-spine" />
        <span>{work.folioLabel || work.shortTitle}</span>
        <span className="artifact-folio-no">VOL.{work.no}</span>
      </div>
      <AmbientMotionPlate
        src={work.media.video}
        poster={work.media.poster}
        alt={work.media.alt}
        className="work-card-motion"
      />
    </div>
  )
}

export default function WorkCard({ work, onOpen, isDark = false }) {
  const isDarkFilmWell = Boolean(work.media?.av1) && (!work.nightFilmOnly || isDark)
  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(work.slug, e.currentTarget)
  }

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    if (document.documentElement.dataset.theme !== 'dark') return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--card-mx', `${(e.clientX - rect.left).toFixed(1)}px`)
    e.currentTarget.style.setProperty('--card-my', `${(e.clientY - rect.top).toFixed(1)}px`)
  }

  return (
    <article
      className={`work-card work-card-${work.artifactType}${work.featured ? ' work-card-featured' : ''}${work.hasRexBlueprint ? ' work-card-blueprint' : ''}${isDarkFilmWell ? ' work-card-film-well' : ''} rv`}
      style={{
        '--tone-l': isDarkFilmWell ? '#151413' : work.toneLight,
        '--tone-d': isDarkFilmWell ? '#0B0A09' : work.toneDark,
      }}
    >
      <a
        href={`/works/${work.slug}`}
        className="work-card-link"
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        aria-label={`查看项目详情：${work.title}`}
      >
        <div className="work-card-canvas">
          <WorkArtifactFrame work={work} isDark={isDark} />
        </div>

        <div className="work-card-meta">
          <div className="work-card-top">
            <span className="work-card-no">N° {work.no}</span>
            <span className={`work-form-chip work-form-${work.artifactType}`}>
              <ArtifactIcon type={work.artifactType} />
              <span>{work.artifactLabel}</span>
            </span>
            <span className="work-card-badge">{work.badge}</span>
          </div>
          <h3 className="work-card-title">
            {work.title}
            <span className="work-card-arrow" aria-hidden="true">↗</span>
          </h3>
          <p className="work-card-summary">{work.summary}</p>
          {work.featured && work.stats && (
            <div className="work-card-highlights">
              {work.stats.map((s) => (
                <div key={s.value}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </a>
    </article>
  )
}
