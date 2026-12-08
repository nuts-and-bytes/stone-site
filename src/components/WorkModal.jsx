import { useEffect, useRef, useState } from 'react'
import { WORKS, getWorkIndexBySlug } from '../data/works'
import AmbientMotionPlate from './AmbientMotionPlate'
import HuntlineResumeDemo from './HuntlineResumeDemo'
import HuntlineProgress from './HuntlineProgress'
import RexHarnessLab from './RexHarnessLab'
import LoadingScene from './LoadingScene'
import { playPaperFlip, playSoftTap } from '../lib/sound'

export default function WorkModal({ slug, onSelect, onClose, isDark = false }) {
  const dialogRef = useRef(null)
  const bodyRef = useRef(null)
  const [questLoaded, setQuestLoaded] = useState(false)
  const [questFrameReady, setQuestFrameReady] = useState(false)
  const [stageView, setStageView] = useState('real')

  const index = slug ? getWorkIndexBySlug(slug) : -1
  const work = index >= 0 ? WORKS[index] : null
  const prevWork = index >= 0 ? WORKS[(index - 1 + WORKS.length) % WORKS.length] : null
  const nextWork = index >= 0 ? WORKS[(index + 1) % WORKS.length] : null

  const hasDualStage = Boolean(
    work && (work.hasRexHarnessDemo || (work.media?.av1 && (work.hasHuntlineDemo || work.realMedia)))
  )

  useEffect(() => {
    setQuestLoaded(false)
    setQuestFrameReady(false)
    if (work?.hasRexHarnessDemo) {
      setStageView('real')
    } else {
      // 首页展示原实机卡时（例如白天的懂点健康）→ 弹窗默认呈现暗夜微距短片；首页已在播短片时 → 弹窗默认看实机/互动演示
      const cardShowsFilm = Boolean(work?.media?.av1) && (!work?.nightFilmOnly || isDark)
      setStageView(cardShowsFilm ? 'real' : 'film')
    }
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }
  }, [slug, isDark, work])

  useEffect(() => {
    if (!questLoaded || questFrameReady) return
    const timer = window.setTimeout(() => setQuestFrameReady(true), 8000)
    return () => window.clearTimeout(timer)
  }, [questLoaded, questFrameReady])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (work) {
      if (!dialog.open) {
        try {
          dialog.showModal()
        } catch {
          dialog.setAttribute('open', '')
        }
      }
      document.documentElement.classList.add('has-modal-open')
    } else if (dialog.open) {
      dialog.close()
      document.documentElement.classList.remove('has-modal-open')
    }

    return () => {
      document.documentElement.classList.remove('has-modal-open')
    }
  }, [work])

  useEffect(() => {
    if (!work) return
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight' && nextWork) {
        e.preventDefault()
        playPaperFlip()
        onSelect(nextWork.slug)
      } else if (e.key === 'ArrowLeft' && prevWork) {
        e.preventDefault()
        playPaperFlip()
        onSelect(prevWork.slug)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [work, prevWork, nextWork, onSelect])

  const handleDialogCancel = (e) => {
    e.preventDefault()
    onClose()
  }

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose()
    }
  }

  const jumpTo = (targetSlug, e) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return
    if (e) e.preventDefault()
    playPaperFlip()
    onSelect(targetSlug)
  }

  const handleInternalCta = (e, href) => {
    e.preventDefault()
    onClose(href)
  }

  return (
    <dialog
      ref={dialogRef}
      className="work-modal"
      aria-labelledby={work ? 'work-modal-title' : undefined}
      onCancel={handleDialogCancel}
      onClick={handleBackdropClick}
    >
      {work && (
        <div className="work-modal-sheet" ref={bodyRef}>
          <header className="work-modal-head">
            <div className="work-modal-crumb">
              <span className="work-modal-no">N° {work.no} / {String(WORKS.length).padStart(2, '0')}</span>
              <span className="work-modal-sep" aria-hidden="true">·</span>
              <span className="work-modal-short">{work.shortTitle}</span>
            </div>
            <div className="work-modal-controls">
              <span className="work-modal-kbd" aria-hidden="true">← → 翻页 · ESC 关闭</span>
              <button
                type="button"
                className="work-modal-close"
                onClick={() => onClose()}
                aria-label="关闭作品详情"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          </header>

          <div className="work-modal-content">
            <div className="work-modal-hero">
              <p className="work-modal-kicker">{work.kicker}</p>
              <h2 id="work-modal-title" className="work-modal-title">{work.title}</h2>
              <p className="work-modal-lead">{work.summary}</p>
              <div className="work-modal-actions">
                {work.liveUrl && (
                  <a className="work-modal-primary" href={work.liveUrl} target="_blank" rel="noopener noreferrer">
                    {work.liveLabel}
                  </a>
                )}
                {work.explorerUrl && (
                  <a className="work-modal-secondary" href={work.explorerUrl} target="_blank" rel="noopener noreferrer">
                    交互拓扑浏览器 ↗
                  </a>
                )}
                {work.ctaHref && work.ctaInternal && (
                  <a
                    className="work-modal-primary"
                    href={work.ctaHref}
                    onClick={(e) => handleInternalCta(e, work.ctaHref)}
                  >
                    {work.ctaLabel}
                  </a>
                )}
                {work.repoUrl && (
                  <a className="work-modal-secondary" href={work.repoUrl} target="_blank" rel="noopener noreferrer">
                    查看源码 ↗
                  </a>
                )}
              </div>
            </div>

            <div
              className={`work-modal-stage${hasDualStage && !work.hasRexHarnessDemo && stageView === 'film' ? ' is-film-stage' : ''}`}
              style={{
                '--tone-l': hasDualStage && !work.hasRexHarnessDemo && stageView === 'film' ? '#151413' : work.toneLight,
                '--tone-d': hasDualStage && !work.hasRexHarnessDemo && stageView === 'film' ? '#0B0A09' : work.toneDark,
              }}
            >
              {hasDualStage && (
                <div className="modal-stage-switch" role="group" aria-label="切换展示视角">
                  {work.hasRexHarnessDemo ? (
                    <>
                      <button
                        type="button"
                        className={`modal-stage-btn${stageView === 'real' ? ' is-active' : ''}`}
                        aria-pressed={stageView === 'real'}
                        onClick={() => {
                          playSoftTap()
                          setStageView('real')
                        }}
                      >
                        交互架构沙盘
                      </button>
                      <button
                        type="button"
                        className={`modal-stage-btn${stageView === 'film' ? ' is-active' : ''}`}
                        aria-pressed={stageView === 'film'}
                        onClick={() => {
                          playSoftTap()
                          setStageView('film')
                        }}
                      >
                        产品宣贯架构全图
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={`modal-stage-btn${stageView === 'film' ? ' is-active' : ''}`}
                        aria-pressed={stageView === 'film'}
                        onClick={() => {
                          playSoftTap()
                          setStageView('film')
                        }}
                      >
                        微距短片
                      </button>
                      <button
                        type="button"
                        className={`modal-stage-btn${stageView === 'real' ? ' is-active' : ''}`}
                        aria-pressed={stageView === 'real'}
                        onClick={() => {
                          playSoftTap()
                          setStageView('real')
                        }}
                      >
                        {work.hasHuntlineDemo ? '互动演示' : '实机原界面'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {work.hasRexHarnessDemo && stageView === 'real' && (
                <div className="work-modal-huntline">
                  <RexHarnessLab />
                </div>
              )}

              {work.hasRexHarnessDemo && stageView === 'film' && (
                <figure className="plate site-preview work-modal-plate rex-pitch-plate">
                  <a
                    href={isDark ? work.posterDark : work.posterLight}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="在新窗口打开 3200px 高清产品宣贯架构全图"
                  >
                    <img
                      className="rex-pitch-img"
                      src={isDark ? work.posterDark : work.posterLight}
                      alt="RexHarness 产品宣贯与三速自进化技术架构全图"
                      width="1600"
                      height="1032"
                    />
                  </a>
                  <figcaption>{work.media?.caption}</figcaption>
                </figure>
              )}

              {work.hasHuntlineDemo && (!hasDualStage || stageView === 'real') && (
                <div className="work-modal-huntline">
                  <HuntlineResumeDemo />
                  <HuntlineProgress />
                </div>
              )}

              {work.hasHuntlineDemo && hasDualStage && stageView === 'film' && (
                <figure className="plate site-preview work-modal-plate work-modal-film-plate">
                  <AmbientMotionPlate
                    av1Src={work.media.av1}
                    h264Src={work.media.h264}
                    poster={work.media.poster}
                    aspectRatio={work.media.aspectRatio}
                    alt={work.media.alt}
                  />
                  <figcaption>{work.media.caption}</figcaption>
                </figure>
              )}

              {work.hasQuestPlayable && (
                <figure className="plate quest-demo">
                  {questLoaded ? (
                    <div className="quest-frame-wrap">
                      <iframe
                        src={work.liveUrl}
                        title="Product Quest 试玩"
                        onLoad={() => setQuestFrameReady(true)}
                      />
                      {!questFrameReady && (
                        <div className="quest-loading">
                          <LoadingScene
                            dark
                            title="小石头正在铺好通往群岛的路…"
                            detail="正在唤醒 3D 小岛，第一次登岛稍微等几秒就好"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="quest-showcase">
                      <button
                        type="button"
                        className="quest-hero-frame"
                        onClick={() => setQuestLoaded(true)}
                        aria-label="点击画面直接试玩 Product Quest"
                      >
                        <AmbientMotionPlate
                          className="quest-hero-motion"
                          src={work.media.video}
                          poster={work.media.poster}
                          alt={work.media.alt}
                        />
                      </button>
                      <button type="button" className="quest-try" onClick={() => setQuestLoaded(true)}>
                        <span aria-hidden="true">▶</span> 点这里直接登岛试玩{' '}
                        <span className="quest-try-note">不用懂产品也能上手</span>
                      </button>
                    </div>
                  )}
                  {questLoaded && (
                    <a className="quest-open" href={work.liveUrl} target="_blank" rel="noopener noreferrer">
                      新窗口打开 ↗
                    </a>
                  )}
                  <figcaption>{work.media.caption}</figcaption>
                </figure>
              )}

              {!work.hasHuntlineDemo && !work.hasRexHarnessDemo && !work.hasQuestPlayable && work.media && (() => {
                const activeMedia = hasDualStage && stageView === 'real' ? work.realMedia : work.media
                const isFilm = hasDualStage && stageView === 'film'
                return (
                  <figure className={`plate site-preview work-modal-plate${isFilm ? ' work-modal-film-plate' : ''}`}>
                    <a href={work.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`打开 ${work.title}`}>
                      <AmbientMotionPlate
                        key={`${work.slug}-${stageView}`}
                        src={activeMedia.video}
                        av1Src={activeMedia.av1}
                        h264Src={activeMedia.h264}
                        poster={activeMedia.poster}
                        aspectRatio={activeMedia.aspectRatio}
                        url={work.artifactType === 'reading' ? work.folioLabel : (!isFilm ? activeMedia.url : null)}
                        alt={activeMedia.alt}
                      />
                    </a>
                    <figcaption>{activeMedia.caption}</figcaption>
                  </figure>
                )
              })()}
            </div>

            <div className="work-modal-grid">
              <dl className="work-modal-specs">
                <div>
                  <dt>类型</dt>
                  <dd>{work.category}</dd>
                </div>
                <div>
                  <dt>形态</dt>
                  <dd>{work.form}</dd>
                </div>
                <div>
                  <dt>状态</dt>
                  <dd>{work.status}</dd>
                </div>
                <div>
                  <dt>亮点</dt>
                  <dd>{work.badge}</dd>
                </div>
                {work.liveUrl && (
                  <div>
                    <dt>主页</dt>
                    <dd>
                      <a href={work.liveUrl} target="_blank" rel="noopener noreferrer">
                        {work.media?.url || '在线体验'} ↗
                      </a>
                    </dd>
                  </div>
                )}
                {work.repoUrl && (
                  <div>
                    <dt>仓库</dt>
                    <dd>
                      <a href={work.repoUrl} target="_blank" rel="noopener noreferrer">
                        GitHub ↗
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              <div className="work-modal-story">
                <h3 className="case-h">缘起与体验</h3>
                <p>{work.purpose}</p>
                {work.detailsBody && (
                  <>
                    <h3 className="case-h">{work.detailsHeading}</h3>
                    <p>{work.detailsBody}</p>
                  </>
                )}
              </div>
            </div>

            {work.stats && (
              <div className="case-nums case-nums-static work-modal-stats">
                {work.stats.map((s) => (
                  <div key={s.value}>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            )}

            <nav className="work-modal-pager" aria-label="切换相邻作品">
              {prevWork && (
                <a
                  href={`/works/${prevWork.slug}`}
                  className="work-pager-card"
                  onClick={(e) => jumpTo(prevWork.slug, e)}
                >
                  <span className="work-pager-dir">← 上一个 · N° {prevWork.no}</span>
                  <strong>{prevWork.shortTitle}</strong>
                </a>
              )}
              {nextWork && (
                <a
                  href={`/works/${nextWork.slug}`}
                  className="work-pager-card work-pager-next"
                  onClick={(e) => jumpTo(nextWork.slug, e)}
                >
                  <span className="work-pager-dir">下一个 · N° {nextWork.no} →</span>
                  <strong>{nextWork.shortTitle}</strong>
                </a>
              )}
            </nav>
          </div>
        </div>
      )}
    </dialog>
  )
}
