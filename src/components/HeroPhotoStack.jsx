import { useCallback, useEffect, useRef, useState } from 'react'
import { ghUrl } from '../config'
import { playPaperFlip } from '../lib/sound'

const BASE = import.meta.env.BASE_URL

export const HERO_PHOTOS = [
  {
    id: 'health',
    slug: 'health',
    src: `${BASE}shots/health-heystone.webp`,
    alt: '懂点健康网站首页：用图解、动画和证据真正懂点健康',
    caption: '懂点健康 · 用图解与证据懂点健康',
    href: 'https://health.heystone.site/',
    linkLabel: '查看懂点健康作品详情',
  },
  {
    id: 'youdang',
    slug: 'youdang',
    src: `${BASE}shots/youdang.png`,
    alt: '游荡集网站预览：海浪背景与播客精读主题',
    caption: '游荡集 · 把播客读成一本书',
    href: 'https://youdang.heystone.site/',
    linkLabel: '查看游荡集作品详情',
  },
  {
    id: 'quest',
    slug: 'product-quest',
    src: `${BASE}media/quest-island-poster.jpg`,
    alt: 'Product Quest 星火岛的游戏实景',
    caption: 'Product Quest · 星火岛实景',
    href: ghUrl('Product-quest/'),
    linkLabel: '查看 Product Quest 作品详情',
  },
  {
    id: 'research',
    slug: 'research',
    src: `${BASE}shots/research-edition.webp`,
    alt: 'Research Edition 首页：AI 产业长文与报告',
    caption: 'Research Edition · 深度阅读室',
    href: 'https://read.heystone.site',
    linkLabel: '查看 Research Edition 作品详情',
  },
]

const COUNT = HERO_PHOTOS.length
const DRAG_DEADZONE_PX = 4
const FLICK_VELOCITY = 0.18

function lerp(a, b, t) {
  return a + (b - a) * t
}

function getPoses(isMobile) {
  const frontRot = isMobile ? -0.8 : -1.2
  const midX = isMobile ? 8 : 10
  const midY = 6
  const midRot = isMobile ? 2.1 : 2.5
  const backX = isMobile ? -6 : -8
  const backY = isMobile ? 9 : 10
  const backRot = isMobile ? -2.8 : -3.4
  return {
    frontRot,
    front: `translate3d(0px, 0px, 0) rotate(${frontRot}deg)`,
    midX,
    midY,
    midRot,
    mid: `translate3d(${midX}px, ${midY}px, 0) rotate(${midRot}deg) scale(0.985)`,
    backX,
    backY,
    backRot,
    back: `translate3d(${backX}px, ${backY}px, 0) rotate(${backRot}deg) scale(0.965)`,
  }
}

export default function HeroPhotoStack({ activePhotoId = null, onActiveChange = null, onOpenWork = null }) {
  const [index, setIndex] = useState(0)

  const indexRef = useRef(0)
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const animsRef = useRef({})
  const suppressClickRef = useRef(false)

  const dragRef = useRef({
    active: false,
    locked: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    samples: [],
    frontIdx: 0,
    nextIdx: 1,
    prevIdx: COUNT - 1,
    isMobile: false,
  })

  const cancelCardAnim = useCallback((idx) => {
    const anim = animsRef.current[idx]
    if (anim) {
      anim.onfinish = null
      anim.cancel()
      delete animsRef.current[idx]
    }
    const el = cardRefs.current[idx]
    if (el) {
      el.style.zIndex = ''
      el.style.pointerEvents = ''
    }
  }, [])

  const clearCardInlineStyles = useCallback(() => {
    cardRefs.current.forEach((el) => {
      if (!el) return
      el.style.transform = ''
      el.style.opacity = ''
    })
  }, [])

  useEffect(() => {
    return () => {
      Object.keys(animsRef.current).forEach((k) => {
        const anim = animsRef.current[k]
        if (anim) {
          anim.onfinish = null
          anim.cancel()
        }
      })
      animsRef.current = {}
    }
  }, [])

  const animateToIndex = useCallback(
    (nextIdx, dir = 1, fromState = null, silent = false) => {
      const currentIdx = indexRef.current
      if (nextIdx === currentIdx) return

      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      indexRef.current = nextIdx
      setIndex(nextIdx)
      onActiveChange?.(HERO_PHOTOS[nextIdx].id)
      if (!silent) playPaperFlip()

      if (reduced || typeof window === 'undefined') {
        clearCardInlineStyles()
        return
      }

      const poses = getPoses(isMobile)
      const outEl = cardRefs.current[currentIdx]
      const inEl = cardRefs.current[nextIdx]

      cancelCardAnim(currentIdx)
      cancelCardAnim(nextIdx)

      const outFrom = fromState?.frontTransform || poses.front
      const speed = Math.min(2.4, Math.abs(fromState?.vx || 0))
      const outDuration = Math.round(fromState ? 185 - speed * 28 : 200)
      const exitX = dir > 0 ? '-112%' : '112%'
      const exitRot = dir > 0 ? -12 : 12
      const outTo = `translate3d(${exitX}, -6px, 0) rotate(${exitRot}deg)`

      if (outEl && outEl.animate) {
        outEl.style.zIndex = '5'
        outEl.style.pointerEvents = 'none'
        const anim = outEl.animate(
          [
            { transform: outFrom, opacity: 1 },
            { transform: outTo, opacity: 0 },
          ],
          {
            duration: outDuration,
            easing: 'cubic-bezier(0.12, 0.85, 0.28, 1)',
            fill: 'forwards',
          }
        )
        animsRef.current[currentIdx] = anim
        anim.onfinish = () => {
          if (animsRef.current[currentIdx] !== anim) return
          anim.cancel()
          delete animsRef.current[currentIdx]
          outEl.style.zIndex = ''
          outEl.style.pointerEvents = ''
          if (outEl.animate) {
            const settleOpacity = dir > 0 ? 0.86 : 0.94
            const fade = outEl.animate([{ opacity: 0 }, { opacity: settleOpacity }], {
              duration: 120,
              easing: 'ease-out',
            })
            animsRef.current[currentIdx] = fade
            fade.onfinish = () => {
              if (animsRef.current[currentIdx] === fade) {
                delete animsRef.current[currentIdx]
              }
            }
          }
        }
      }

      if (inEl && inEl.animate) {
        const inFrom = fromState?.inTransform || (dir > 0 ? poses.mid : poses.back)
        const inOpacity = fromState?.inOpacity ?? (dir > 0 ? 0.94 : 0.86)
        const inAnim = inEl.animate(
          [
            { transform: inFrom, opacity: inOpacity },
            { transform: poses.front, opacity: 1 },
          ],
          {
            duration: 195,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        )
        animsRef.current[nextIdx] = inAnim
        inAnim.onfinish = () => {
          if (animsRef.current[nextIdx] === inAnim) {
            delete animsRef.current[nextIdx]
          }
        }
      }
    },
    [cancelCardAnim, clearCardInlineStyles, onActiveChange]
  )

  const animateFlip = useCallback(
    (delta, fromState = null) => {
      const currentIdx = indexRef.current
      const dir = delta >= 0 ? 1 : -1
      const nextIdx = (currentIdx + delta + COUNT) % COUNT
      animateToIndex(nextIdx, dir, fromState, false)
    },
    [animateToIndex]
  )

  useEffect(() => {
    if (!activePhotoId) return
    const targetIdx = HERO_PHOTOS.findIndex((p) => p.id === activePhotoId)
    if (targetIdx >= 0 && targetIdx !== indexRef.current) {
      const forwardDist = (targetIdx - indexRef.current + COUNT) % COUNT
      const dir = forwardDist <= COUNT / 2 ? 1 : -1
      animateToIndex(targetIdx, dir, null, true)
    }
  }, [activePhotoId, animateToIndex])

  const step = useCallback(
    (delta) => {
      animateFlip(delta, null)
    },
    [animateFlip]
  )

  const applyDragTransform = useCallback((d) => {
    const stageWidth = stageRef.current?.offsetWidth || 360
    const progress = Math.min(1, Math.abs(d.dx) / (stageWidth * 0.3))
    const poses = getPoses(d.isMobile)

    const frontEl = cardRefs.current[d.frontIdx]
    if (frontEl) {
      const rot = poses.frontRot + d.dx * 0.048
      const dampY = d.dy * 0.08
      frontEl.style.transform = `translate3d(${d.dx.toFixed(1)}px, ${dampY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`
    }

    const nextEl = cardRefs.current[d.nextIdx]
    const prevEl = cardRefs.current[d.prevIdx]

    if (d.dx <= 0) {
      if (nextEl) {
        const mx = lerp(poses.midX, 0, progress)
        const my = lerp(poses.midY, 0, progress)
        const mrot = lerp(poses.midRot, poses.frontRot, progress)
        const mscale = lerp(0.985, 1, progress)
        nextEl.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) rotate(${mrot.toFixed(2)}deg) scale(${mscale.toFixed(4)})`
        nextEl.style.opacity = lerp(0.94, 1, progress).toFixed(3)
      }
      if (prevEl) {
        prevEl.style.transform = ''
        prevEl.style.opacity = ''
      }
    } else {
      if (prevEl) {
        const bx = lerp(poses.backX, 0, progress)
        const by = lerp(poses.backY, 0, progress)
        const brot = lerp(poses.backRot, poses.frontRot, progress)
        const bscale = lerp(0.965, 1, progress)
        prevEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) rotate(${brot.toFixed(2)}deg) scale(${bscale.toFixed(4)})`
        prevEl.style.opacity = lerp(0.86, 1, progress).toFixed(3)
      }
      if (nextEl) {
        nextEl.style.transform = ''
        nextEl.style.opacity = ''
      }
    }
  }, [])

  const computeVelocity = (samples, now) => {
    if (samples.length < 2) return 0
    const recent = samples.filter((s) => now - s.t <= 85)
    const list = recent.length >= 2 ? recent : samples.slice(-2)
    const first = list[0]
    const last = list[list.length - 1]
    const dt = last.t - first.t
    return dt > 0 ? (last.x - first.x) / dt : 0
  }

  const finishDrag = useCallback(
    (cancelled = false) => {
      const d = dragRef.current
      if (!d.active) return

      const wasHorizontal = d.locked === 'x'
      const dx = d.dx
      const vx = computeVelocity(d.samples, performance.now())
      const pointerId = d.pointerId
      const isMobile = d.isMobile
      const frontIdx = d.frontIdx
      const nextIdx = d.nextIdx
      const prevIdx = d.prevIdx

      d.active = false
      d.locked = null
      d.pointerId = null
      d.samples = []

      const stage = stageRef.current
      if (stage) {
        stage.classList.remove('is-dragging')
        if (pointerId != null) {
          try {
            if (stage.hasPointerCapture(pointerId)) {
              stage.releasePointerCapture(pointerId)
            }
          } catch {
            // Ignore
          }
        }
      }

      if (!wasHorizontal) return

      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)

      const frontEl = cardRefs.current[frontIdx]
      const incomingIdx = dx <= 0 ? nextIdx : prevIdx
      const incomingEl = cardRefs.current[incomingIdx]

      const frontTransform = frontEl?.style.transform || ''
      const inTransform = incomingEl?.style.transform || ''
      const inOpacity = incomingEl?.style.opacity ? parseFloat(incomingEl.style.opacity) : undefined

      clearCardInlineStyles()

      const stageWidth = stage?.offsetWidth || 360
      const distanceThreshold = Math.max(32, stageWidth * 0.09)
      const isQuickFlick = Math.abs(vx) >= FLICK_VELOCITY && Math.abs(dx) >= 12
      const shouldCommit = !cancelled && (Math.abs(dx) >= distanceThreshold || isQuickFlick)

      if (shouldCommit) {
        const swipeDir = dx < 0 ? 1 : -1
        animateFlip(swipeDir, {
          frontTransform,
          inTransform,
          inOpacity,
          vx,
        })
      } else {
        const poses = getPoses(isMobile)
        if (frontEl && frontTransform && frontEl.animate) {
          cancelCardAnim(frontIdx)
          const backAnim = frontEl.animate(
            [{ transform: frontTransform }, { transform: poses.front }],
            { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          )
          animsRef.current[frontIdx] = backAnim
          backAnim.onfinish = () => {
            if (animsRef.current[frontIdx] === backAnim) {
              delete animsRef.current[frontIdx]
            }
          }
        }
        if (incomingEl && inTransform && incomingEl.animate) {
          cancelCardAnim(incomingIdx)
          const restTransform = dx <= 0 ? poses.mid : poses.back
          const restOpacity = dx <= 0 ? 0.94 : 0.86
          const restAnim = incomingEl.animate(
            [
              { transform: inTransform, opacity: inOpacity ?? restOpacity },
              { transform: restTransform, opacity: restOpacity },
            ],
            { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          )
          animsRef.current[incomingIdx] = restAnim
          restAnim.onfinish = () => {
            if (animsRef.current[incomingIdx] === restAnim) {
              delete animsRef.current[incomingIdx]
            }
          }
        }
      }
    },
    [animateFlip, cancelCardAnim, clearCardInlineStyles]
  )

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (e.target.closest('a, button.hero-flip-btn')) return

    const currentIdx = indexRef.current
    const nextIdx = (currentIdx + 1) % COUNT
    const prevIdx = (currentIdx - 1 + COUNT) % COUNT

    cancelCardAnim(currentIdx)
    cancelCardAnim(nextIdx)
    cancelCardAnim(prevIdx)

    const now = performance.now()
    const d = dragRef.current
    d.active = true
    d.locked = null
    d.pointerId = e.pointerId
    d.startX = e.clientX
    d.startY = e.clientY
    d.dx = 0
    d.dy = 0
    d.samples = [{ x: e.clientX, t: now }]
    d.frontIdx = currentIdx
    d.nextIdx = nextIdx
    d.prevIdx = prevIdx
    d.isMobile = window.innerWidth <= 640
  }

  const handlePointerMove = (e) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return

    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY

    if (d.locked === null) {
      const dist = Math.hypot(dx, dy)
      if (dist < DRAG_DEADZONE_PX) return

      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        d.locked = 'y'
        d.active = false
        return
      }

      d.locked = 'x'
      const stage = stageRef.current
      if (stage) {
        stage.classList.add('is-dragging')
        try {
          stage.setPointerCapture(e.pointerId)
        } catch {
          // Ignore
        }
      }
    }

    if (d.locked !== 'x') return

    const now = performance.now()
    d.samples.push({ x: e.clientX, t: now })
    if (d.samples.length > 6) d.samples.shift()

    d.dx = dx
    d.dy = dy
    applyDragTransform(d)
  }

  const handlePointerUp = (e) => {
    if (dragRef.current.pointerId !== e.pointerId) return
    finishDrag(false)
  }

  const handlePointerCancel = (e) => {
    if (dragRef.current.pointerId !== e.pointerId) return
    finishDrag(true)
  }

  const handleLostPointerCapture = (e) => {
    if (dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      finishDrag(false)
    }
  }

  const handlePhotoClick = () => {
    if (suppressClickRef.current) return
    step(1)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    }
  }

  const handleCardHoverMove = (e, isFront) => {
    if (!isFront || e.pointerType !== 'mouse' || dragRef.current.active) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const inner = e.currentTarget.querySelector('.hero-photo-tilt')
    if (!inner) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    const rx = ((0.5 - py) * 5.2).toFixed(2)
    const ry = ((px - 0.5) * 6.4).toFixed(2)
    inner.style.setProperty('--tilt-rx', `${rx}deg`)
    inner.style.setProperty('--tilt-ry', `${ry}deg`)
    inner.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`)
    inner.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`)
    inner.style.setProperty('--sheen-o', '1')
  }

  const handleCardHoverLeave = (e) => {
    const inner = e.currentTarget.querySelector('.hero-photo-tilt')
    if (!inner) return
    inner.style.setProperty('--tilt-rx', '0deg')
    inner.style.setProperty('--tilt-ry', '0deg')
    inner.style.setProperty('--sheen-o', '0')
  }

  const handleCaptionClick = (e, photo) => {
    if (!onOpenWork) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpenWork(photo.slug, e.currentTarget)
  }

  const current = HERO_PHOTOS[index]

  return (
    <figure className="hero-shot hero-stack in-3" onKeyDown={handleKeyDown}>
      <div
        ref={stageRef}
        className="hero-stack-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handleLostPointerCapture}
      >
        <div className="hero-stack-sizer" aria-hidden="true">
          <div className="hero-stack-sizer-media" />
          <div className="hero-stack-sizer-caption" />
        </div>

        {HERO_PHOTOS.map((photo, i) => {
          const offset = (i - index + COUNT) % COUNT
          const isFront = offset === 0
          const isMid = offset === 1
          const isBack = offset === COUNT - 1

          let roleClass = 'hero-stack-hidden'
          if (isFront) {
            roleClass = 'hero-stack-front'
          } else if (isMid) {
            roleClass = 'hero-stack-mid'
          } else if (isBack) {
            roleClass = 'hero-stack-back'
          }

          return (
            <div
              key={photo.id}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className={`hero-stack-card ${roleClass}`}
              aria-hidden={!isFront}
              onPointerMove={(e) => handleCardHoverMove(e, isFront)}
              onPointerLeave={handleCardHoverLeave}
              onClick={
                isMid
                  ? () => step(1)
                  : isBack
                    ? () => step(-1)
                    : undefined
              }
            >
              <div className="hero-photo-tilt">
                <button
                  type="button"
                  className="hero-photo-flip"
                  onClick={isFront ? handlePhotoClick : undefined}
                  tabIndex={isFront ? 0 : -1}
                  aria-label={
                    isFront
                      ? `当前第 ${index + 1} 张，共 ${COUNT} 张作品照：${photo.caption}。点击或左右轻扫翻看下一张`
                      : undefined
                  }
                >
                  <span className="hero-photo-frame">
                    <img
                      src={photo.src}
                      sizes="(max-width: 900px) 92vw, 440px"
                      alt={isFront ? photo.alt : ''}
                      width="1280"
                      height="720"
                      loading="eager"
                      decoding="async"
                      draggable={false}
                    />
                    <span className="hero-photo-sheen" aria-hidden="true" />
                  </span>
                </button>

                <figcaption className="hero-stack-caption">
                  <a
                    className="hero-caption-link"
                    href={`/works/${photo.slug}`}
                    tabIndex={isFront ? 0 : -1}
                    aria-label={photo.linkLabel}
                    onClick={(e) => handleCaptionClick(e, photo)}
                  >
                    <span>{photo.caption}</span>
                    <span aria-hidden="true"> ↗</span>
                  </a>
                  <button
                    type="button"
                    className="hero-flip-btn"
                    tabIndex={isFront ? 0 : -1}
                    onClick={() => step(1)}
                    aria-label={`翻看下一张作品照（当前第 ${index + 1} 张，共 ${COUNT} 张）`}
                  >
                    <span className="hero-flip-count">{i + 1}/{COUNT}</span>
                    <span className="hero-flip-label">翻一张</span>
                  </button>
                </figcaption>
              </div>
            </div>
          )
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        当前作品照：{current.caption}（第 {index + 1} 张，共 {COUNT} 张）
      </p>
    </figure>
  )
}
