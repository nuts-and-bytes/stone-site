import { useCallback, useEffect, useRef, useState } from 'react'
import { ghUrl } from '../config'

const BASE = import.meta.env.BASE_URL
const DRAG_SLOP = 8
const SWIPE_DISTANCE = 36
const WHEEL_IDLE_MS = 220
const WHEEL_AXIS_CHANGE_RATIO = 2
const SWIPE_TARGET = '.hero-photo-flip, .hero-stack-back, .hero-stack-mid'
const MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const CUT_DURATION_MS = 240

const photos = [
  {
    id: 'health',
    src: `${BASE}shots/health-heystone.webp`,
    alt: '懂点健康网站首页：用图解、动画和证据真正懂点健康',
    caption: '懂点健康 · 用图解与证据懂点健康',
    href: 'https://health.heystone.site/',
    linkLabel: '打开懂点健康，体验谣言法庭与身体百科',
  },
  {
    id: 'youdang',
    src: `${BASE}shots/youdang.png`,
    alt: '游荡集网站预览：海浪背景与播客精读主题',
    caption: '游荡集 · 把播客读成一本书',
    href: 'https://youdang.heystone.site/',
    linkLabel: '打开游荡集，阅读播客精读',
  },
  {
    id: 'quest',
    src: `${BASE}media/quest-island-poster.jpg`,
    alt: 'Product Quest 星火岛的游戏实景',
    caption: 'Product Quest · 星火岛实景',
    href: ghUrl('Product-quest/'),
    linkLabel: '新窗口打开 Product Quest 星火岛',
  },
  {
    id: 'research',
    src: `${BASE}shots/research-edition.webp`,
    alt: 'Research Edition 首页：AI 产业长文与报告',
    caption: 'Research Edition · 深度阅读室',
    href: 'https://read.heystone.site',
    linkLabel: '打开 Research Edition 深度阅读室',
  },
]

export default function HeroPhotoStack() {
  const [{ index, cut }, setStack] = useState({ index: 0, cut: null })
  const stageRef = useRef(null)
  const frontRef = useRef(null)
  const outgoingRef = useRef(null)
  const pointerRef = useRef(null)
  const suppressClickRef = useRef(false)

  const current = photos[index]
  const nextPhoto = photos[(index + 1) % photos.length]
  const backPhoto = photos[(index - 1 + photos.length) % photos.length]
  const outgoing = cut && photos[cut.from]

  const step = useCallback((delta) => {
    const animate = frontRef.current?.animate && !window.matchMedia(MOTION_QUERY).matches
    setStack((previous) => ({
      index: (previous.index + delta + photos.length) % photos.length,
      cut: animate ? { from: previous.index, delta } : null,
    }))
  }, [])

  useEffect(() => {
    if (!cut) return
    const finishCut = () => setStack((previous) => previous.cut === cut ? { ...previous, cut: null } : previous)
    const motion = window.matchMedia(MOTION_QUERY)
    if (motion.matches) {
      finishCut()
      return
    }

    const direction = -cut.delta
    const options = { duration: CUT_DURATION_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
    const departure = outgoingRef.current.animate([
      { translate: '0 0', rotate: '0deg', opacity: 1 },
      { opacity: 1, offset: 0.92 },
      { translate: `${direction * 56}% -8px`, rotate: `${direction * 7}deg`, opacity: 0 },
    ], options)
    const arrival = frontRef.current.animate([
      { translate: `${-direction * 7}% 8px`, rotate: `${-direction * 3}deg`, scale: 0.96 },
      { translate: '0 0', rotate: '0deg', scale: 1 },
    ], options)

    const handleMotionChange = () => {
      if (motion.matches) finishCut()
    }
    departure.onfinish = finishCut
    motion.addEventListener('change', handleMotionChange)
    return () => {
      motion.removeEventListener('change', handleMotionChange)
      departure.onfinish = null
      departure.cancel()
      arrival.cancel()
    }
  }, [cut])

  useEffect(() => {
    const stage = stageRef.current
    let wheel = null

    const handleWheel = (event) => {
      if (event.ctrlKey) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1
      const dx = event.deltaX * unit
      const dy = event.deltaY * unit
      if (!dx && !dy) return

      if (!wheel || event.timeStamp - wheel.lastAt >= WHEEL_IDLE_MS) {
        wheel = { lastAt: event.timeStamp, x: 0, y: 0, axis: null, crossDelta: 0, flipped: false }
      }
      wheel.lastAt = event.timeStamp

      if (wheel.axis === null) {
        wheel.x += dx
        wheel.y += dy
        if (Math.max(Math.abs(wheel.x), Math.abs(wheel.y)) >= DRAG_SLOP) {
          wheel.axis = Math.abs(wheel.x) > Math.abs(wheel.y) ? 'horizontal' : 'vertical'
        }
      } else {
        const wasHorizontal = wheel.axis === 'horizontal'
        const across = wasHorizontal ? dy : dx
        const along = wasHorizontal ? dx : dy

        // A clear turn starts a new gesture. Brief diagonal drift keeps the momentum lock.
        wheel.crossDelta = Math.abs(across) >= WHEEL_AXIS_CHANGE_RATIO * Math.abs(along)
          ? wheel.crossDelta + across
          : 0
        if (Math.abs(wheel.crossDelta) >= DRAG_SLOP) {
          wheel.axis = wasHorizontal ? 'vertical' : 'horizontal'
          wheel.x = wasHorizontal ? 0 : wheel.crossDelta
          wheel.crossDelta = 0
          wheel.flipped = false
        } else if (wasHorizontal) {
          wheel.x += dx
        }
      }
      if (wheel.axis === 'vertical') return
      if (wheel.axis === 'horizontal' || Math.abs(dx) > Math.abs(dy)) event.preventDefault()
      if (wheel.axis === 'horizontal' && !wheel.flipped && Math.abs(wheel.x) >= SWIPE_DISTANCE) {
        wheel.flipped = true
        step(wheel.x > 0 ? 1 : -1)
      }
    }

    stage.addEventListener('wheel', handleWheel, { passive: false })
    return () => stage.removeEventListener('wheel', handleWheel)
  }, [step])

  const handlePointerDown = (event) => {
    if (!event.isPrimary) {
      if (event.pointerType === 'touch' && pointerRef.current) {
        pointerRef.current = null
        suppressClickRef.current = true
      }
      return
    }
    if (event.button !== 0) return

    suppressClickRef.current = false
    const target = event.target.closest(SWIPE_TARGET)
    if (!target) return
    pointerRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    target.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const start = pointerRef.current
    if (start?.id !== event.pointerId) return
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= DRAG_SLOP) {
      suppressClickRef.current = true
    }
  }

  const handlePointerUp = (event) => {
    const start = pointerRef.current
    if (start?.id !== event.pointerId) return
    pointerRef.current = null

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.hypot(dx, dy) >= DRAG_SLOP) suppressClickRef.current = true
    if (Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1)
    }
  }

  const cancelPointer = (event) => {
    if (pointerRef.current?.id !== event.pointerId) return
    pointerRef.current = null
    suppressClickRef.current = true
  }

  const handleClickCapture = (event) => {
    if (event.detail === 0 || !suppressClickRef.current) return
    suppressClickRef.current = false
    event.preventDefault()
    event.stopPropagation()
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

  return (
    <figure className="hero-shot hero-stack in-3" onKeyDown={handleKeyDown}>
      <div
        ref={stageRef}
        className="hero-stack-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={cancelPointer}
        onLostPointerCapture={cancelPointer}
        onClickCapture={handleClickCapture}
      >
        {/* 后两张只露出微斜纸角，像书桌上随手叠着的作品照 */}
        <button
          type="button"
          className="hero-stack-card hero-stack-back"
          onClick={() => step(-1)}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={backPhoto.src}
            alt=""
            width="1280"
            height="720"
            loading="eager"
            decoding="async"
            draggable={false}
          />
          <span className="hero-stack-mat" />
        </button>

        <button
          type="button"
          className="hero-stack-card hero-stack-mid"
          onClick={() => step(1)}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={nextPhoto.src}
            alt=""
            width="1280"
            height="720"
            loading="eager"
            decoding="async"
            draggable={false}
          />
          <span className="hero-stack-mat" />
        </button>

        <div ref={frontRef} className="hero-stack-card hero-stack-front">
          <button
            type="button"
            className="hero-photo-flip"
            onClick={() => step(1)}
            aria-label={`当前第 ${index + 1} 张，共 ${photos.length} 张作品照：${current.caption}。点击或左右轻扫翻看下一张`}
          >
            <span className="hero-photo-frame">
              <img
                src={current.src}
                alt={current.alt}
                width="1280"
                height="720"
                draggable={false}
              />
            </span>
          </button>

          <figcaption className="hero-stack-caption">
            <a
              className="hero-stack-title hero-caption-link"
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={current.linkLabel}
            >
              <span><span className="hero-stack-title-text">{current.caption}</span><span aria-hidden="true"> ↗</span></span>
            </a>
            <button
              type="button"
              className="hero-stack-turn hero-flip-btn"
              onClick={() => step(1)}
              aria-label={`翻看下一张作品照（当前第 ${index + 1} 张，共 ${photos.length} 张）`}
            >
              <span className="hero-stack-count hero-flip-count">{index + 1}/{photos.length}</span>
              <span className="hero-flip-label">翻一张</span>
            </button>
          </figcaption>
        </div>

        {outgoing && (
          <div key={outgoing.id} ref={outgoingRef} className="hero-stack-card hero-stack-outgoing" aria-hidden="true">
            <span className="hero-photo-frame">
              <img src={outgoing.src} alt="" width="1280" height="720" draggable={false} />
            </span>
            <div className="hero-stack-caption">
              <span className="hero-stack-title">
                <span><span className="hero-stack-title-text">{outgoing.caption}</span><span> ↗</span></span>
              </span>
              <span className="hero-stack-turn">
                <span className="hero-stack-count">{cut.from + 1}/{photos.length}</span>
                <span>翻一张</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        当前作品照：{current.caption}（第 {index + 1} 张，共 {photos.length} 张）
      </p>
    </figure>
  )
}
