import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ghUrl } from '../config'

const BASE = import.meta.env.BASE_URL
const DRAG_SLOP = 8
const SWIPE_DISTANCE = 36
const WHEEL_IDLE_MS = 220
const WHEEL_EARLY_REPEAT_GAP_MS = 90
const WHEEL_REPEAT_GAP_MS = 140
const WHEEL_REPEAT_WINDOW_MS = 180
const WHEEL_REPEAT_JITTER = 3
const WHEEL_RESTART_TAIL_MAX = 3
const WHEEL_EARLY_RESTART_TAIL_MAX = 2
const WHEEL_RESTART_DROP_RATIO = 2 / 3
const WHEEL_PREVIEW_IDLE_MS = 110
const WHEEL_AXIS_CHANGE_RATIO = 2
const WHEEL_REVERSE_PULSE = 16
const WHEEL_REVERSE_DISTANCE = 52
const SWIPE_TARGET = '.hero-photo-flip, .hero-stack-back, .hero-stack-mid'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const PREVIEW_LIMIT = 12
const PREVIEW_FOLLOW = 0.4
const PREVIEW_RETURN_MS = 110
const CUT_DURATION_MS = 170
const CUT_TURN = 0.56
const CUT_OUT_EASE = 'cubic-bezier(0.35, 0.25, 0.50, 1)'
const CUT_IN_EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)'
const useCutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function readCardStyle(card) {
  const { transform, boxShadow, translate, zIndex } = getComputedStyle(card)
  return { transform, boxShadow, x: parseFloat(translate) || 0, zIndex: Number(zIndex) }
}

const photos = [
  {
    src: `${BASE}shots/health-heystone.webp`,
    alt: '懂点健康网站首页：用图解、动画和证据真正懂点健康',
    caption: '懂点健康 · 用图解与证据懂点健康',
    href: 'https://health.heystone.site/',
    linkLabel: '打开懂点健康，体验谣言法庭与身体百科',
  },
  {
    src: `${BASE}shots/youdang.png`,
    alt: '游荡集网站预览：海浪背景与播客精读主题',
    caption: '游荡集 · 把播客读成一本书',
    href: 'https://youdang.heystone.site/',
    linkLabel: '打开游荡集，阅读播客精读',
  },
  {
    src: `${BASE}media/quest-island-poster.jpg`,
    alt: 'Product Quest 星火岛的游戏实景',
    caption: 'Product Quest · 星火岛实景',
    href: ghUrl('Product-quest/'),
    linkLabel: '新窗口打开 Product Quest 星火岛',
  },
  {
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
  const touchStartRef = useRef(null)
  const suppressClickRef = useRef(false)
  const previewRef = useRef(null)
  const reducedMotionRef = useRef(null)

  const current = photos[index]
  const nextPhoto = photos[(index + 1) % photos.length]
  const backPhoto = photos[(index - 1 + photos.length) % photos.length]
  const outgoing = cut && photos[cut.from]

  const clearPreview = useCallback(() => {
    previewRef.current?.animation.cancel()
    previewRef.current = null
  }, [])

  const showPreview = useCallback((dx, source) => {
    const front = frontRef.current
    if (!front?.animate || reducedMotionRef.current?.matches) return

    let preview = previewRef.current
    if (preview?.source !== source || preview.returning) {
      clearPreview()
      // Scrub an additive translation so a new gesture can move a card that's still settling.
      const animation = front.animate([
        { translate: `-${PREVIEW_LIMIT}px 0` },
        { translate: `${PREVIEW_LIMIT}px 0` },
      ], { duration: PREVIEW_LIMIT * 2, fill: 'both', composite: 'add' })
      animation.pause()
      preview = { animation, source, offset: 0, returning: false }
      previewRef.current = preview
    }
    preview.offset = Math.max(-PREVIEW_LIMIT, Math.min(PREVIEW_LIMIT, dx * PREVIEW_FOLLOW))
    preview.animation.currentTime = PREVIEW_LIMIT + preview.offset
  }, [clearPreview])

  const returnPreview = useCallback((source) => {
    const preview = previewRef.current
    if (preview?.source !== source || preview.returning) return

    preview.returning = true
    const { animation, offset } = preview
    animation.effect.setKeyframes([{ translate: `${offset}px 0` }, { translate: '0px 0' }])
    animation.effect.updateTiming({ duration: PREVIEW_RETURN_MS, easing: CUT_IN_EASE })
    animation.currentTime = 0
    animation.onfinish = () => {
      if (previewRef.current === preview) clearPreview()
    }
    animation.play()
  }, [clearPreview])

  useCutEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION)
    reducedMotionRef.current = preference
    const handleChange = () => {
      if (preference.matches) clearPreview()
    }
    preference.addEventListener('change', handleChange)
    return () => {
      preference.removeEventListener('change', handleChange)
      clearPreview()
    }
  }, [clearPreview])

  const step = useCallback((delta) => {
    const front = frontRef.current
    let motion = null
    let previousPaper = null
    if (front?.animate && !reducedMotionRef.current?.matches) {
      const direction = -delta
      const card = readCardStyle(front)
      const { left, right, width } = front.getBoundingClientRect()
      // The exit starts where the card is drawn, but its limit is measured from rest.
      const available = direction < 0 ? left - card.x : document.documentElement.clientWidth - right + card.x
      const distance = Math.max(0, Math.min(width * 0.15, 60, available - 3))
      motion = { travel: direction * distance, ...card }
      if (outgoingRef.current) previousPaper = readCardStyle(outgoingRef.current)
    }
    setStack(({ index, cut: previousCut }) => {
      const nextIndex = (index + delta + photos.length) % photos.length
      return {
        index: nextIndex,
        cut: motion && {
          ...motion,
          from: index,
          returning: previousCut?.from === nextIndex ? previousPaper : null,
        },
      }
    })
  }, [])

  useCutEffect(() => {
    if (!cut) return

    clearPreview()
    const motion = reducedMotionRef.current
    const clearCut = () => setStack((current) => current.cut === cut ? { ...current, cut: null } : current)
    if (motion.matches) {
      clearCut()
      return
    }

    const options = { duration: CUT_DURATION_MS, fill: 'both' }
    const returningAbove = cut.returning?.zIndex > cut.zIndex
    const departingLayer = returningAbove ? 3 : 4
    const edge = `${cut.travel}px 0`
    // Keep both paper faces opaque. At the farthest point the old one passes under the new one.
    const departure = outgoingRef.current.animate([
      { translate: `${cut.x}px 0`, zIndex: departingLayer, easing: CUT_OUT_EASE },
      { translate: edge, zIndex: departingLayer, offset: CUT_TURN },
      { translate: edge, zIndex: 2, offset: CUT_TURN, easing: CUT_IN_EASE },
      { translate: '0px 0', zIndex: 2 },
    ], options)
    // A quick reversal starts the returning card where it was drawn in the previous cut.
    const arrivingLayer = returningAbove ? 4 : 3
    const arrival = frontRef.current.animate(cut.returning ? [
      { translate: `${cut.returning.x}px 0`, transform: cut.returning.transform, zIndex: arrivingLayer },
      { translate: '0px 0', transform: cut.transform, zIndex: arrivingLayer },
    ] : [
      { translate: `${-cut.travel * 0.24}px 0` },
      { translate: '0px 0' },
    ], { ...options, easing: CUT_IN_EASE })

    const handleMotionChange = (event) => {
      if (event.matches) clearCut()
    }
    departure.onfinish = clearCut
    motion.addEventListener('change', handleMotionChange)
    return () => {
      motion.removeEventListener('change', handleMotionChange)
      departure.onfinish = null
      departure.cancel()
      arrival.cancel()
    }
  }, [cut, clearPreview])

  useEffect(() => {
    const stage = stageRef.current
    let wheel = null
    let previewTimer

    const returnWheelPreview = () => {
      window.clearTimeout(previewTimer)
      returnPreview('wheel')
    }

    const previewWheel = (x) => {
      if (pointerRef.current || touchStartRef.current) return
      showPreview(-x, 'wheel')
      window.clearTimeout(previewTimer)
      previewTimer = window.setTimeout(returnWheelPreview, WHEEL_PREVIEW_IDLE_MS)
    }

    const handleWheel = (event) => {
      if (event.ctrlKey) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientWidth : 1
      const dx = event.deltaX * unit
      const dy = event.deltaY * unit
      if (!dx && !dy) return

      const gap = wheel ? event.timeStamp - wheel.lastAt : Infinity
      const repeatGap = gap >= WHEEL_REPEAT_GAP_MS
      const magnitude = Math.abs(dx)
      const horizontalPulse = magnitude >= WHEEL_AXIS_CHANGE_RATIO * Math.abs(dy)
      const sameDirection = wheel?.axis === 'horizontal'
        && dx * wheel.direction > 0
        && horizontalPulse
      const repeatedSwipe = repeatGap && sameDirection
        && magnitude >= Math.max(SWIPE_DISTANCE, Math.abs(wheel.lastDx))
      const quietRestart = sameDirection && magnitude >= DRAG_SLOP
        && wheel.lastHorizontal && wheel.lastDx * wheel.direction > 0
        && Math.abs(wheel.lastDx) <= WHEEL_RESTART_TAIL_MAX
      const earlyRestart = quietRestart && gap >= WHEEL_EARLY_REPEAT_GAP_MS
        && wheel.lowTailFell && Math.abs(wheel.lastDx) <= WHEEL_EARLY_RESTART_TAIL_MAX
      if (gap >= WHEEL_IDLE_MS || repeatedSwipe) {
        wheel = { x: 0, y: 0, axis: null, crossDelta: 0, direction: 0, reverse: 0, repeat: null }
      } else if (repeatGap || earlyRestart) {
        const restarted = quietRestart
        // With no sampled tail, wait for a second pulse after a distinctly softer onset.
        const softerStart = sameDirection && magnitude >= DRAG_SLOP && magnitude < SWIPE_DISTANCE / 2
          && wheel.lastAt === wheel.lastStepAt
          && magnitude <= Math.abs(wheel.lastDx) * WHEEL_RESTART_DROP_RATIO
        if (wheel.repeat?.preview && !restarted) returnWheelPreview()
        wheel.repeat = sameDirection
          ? { x: dx, startedAt: event.timeStamp, firstMagnitude: magnitude, grew: false, restarted, softerStart, preview: restarted }
          : null
      } else if (wheel.repeat) {
        const repeat = wheel.repeat
        const expired = event.timeStamp - repeat.startedAt >= WHEEL_REPEAT_WINDOW_MS
        const fading = magnitude < Math.abs(wheel.lastDx) - WHEEL_REPEAT_JITTER
        if (!sameDirection || expired || fading) {
          if (repeat.preview) returnWheelPreview()
          wheel.repeat = null
        } else {
          repeat.grew ||= magnitude > repeat.firstMagnitude + WHEEL_REPEAT_JITTER
          // A clear restart can sustain its starting strength without needing to grow.
          const sustained = magnitude >= repeat.firstMagnitude
          repeat.preview ||= repeat.softerStart && sustained
          const sustainedRestart = repeat.restarted && sustained
          if ((repeat.grew || sustainedRestart) && Math.abs(repeat.x + dx) >= SWIPE_DISTANCE) {
            // The horizontal path below adds the current pulse once.
            wheel.x = repeat.x
            wheel.direction = 0
            wheel.reverse = 0
            wheel.repeat = null
          } else {
            repeat.x += dx
          }
        }
      }
      // The shorter interval is reserved for an observed, descending low tail.
      wheel.lowTailFell = sameDirection && wheel.lastHorizontal
        && wheel.lastDx * wheel.direction > 0
        && Math.abs(wheel.lastDx) < DRAG_SLOP && magnitude < Math.abs(wheel.lastDx)
      wheel.lastAt = event.timeStamp
      wheel.lastDx = dx
      wheel.lastHorizontal = horizontalPulse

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
          wheel.direction = 0
          wheel.reverse = 0
        } else if (wasHorizontal && !wheel.direction) {
          wheel.x += dx
        }
      }
      if (wheel.axis === 'vertical' || Math.abs(dx) <= Math.abs(dy)) {
        returnWheelPreview()
        return
      }
      event.preventDefault()
      if (wheel.axis !== 'horizontal') return

      if (wheel.direction) {
        // Ignore momentum tails unless a strong, sustained turn starts in the opposite direction.
        const reversing = dx * wheel.direction < 0
          && Math.abs(dx) >= Math.max(WHEEL_REVERSE_PULSE, WHEEL_AXIS_CHANGE_RATIO * Math.abs(dy))
        wheel.reverse = reversing ? wheel.reverse + dx : 0
        if (Math.abs(wheel.reverse) < WHEEL_REVERSE_DISTANCE) {
          if (wheel.repeat?.preview) previewWheel(wheel.repeat.x)
          return
        }
        wheel.x = wheel.reverse
        wheel.reverse = 0
      }
      if (Math.abs(wheel.x) >= SWIPE_DISTANCE) {
        window.clearTimeout(previewTimer)
        wheel.direction = Math.sign(wheel.x)
        wheel.lastStepAt = event.timeStamp
        step(wheel.direction)
      } else if (Math.abs(wheel.x) >= DRAG_SLOP && horizontalPulse) {
        previewWheel(wheel.x)
      }
    }

    stage.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      window.clearTimeout(previewTimer)
      stage.removeEventListener('wheel', handleWheel)
    }
  }, [step, showPreview, returnPreview])

  const trackDrag = (start, x, y, source) => {
    const dx = x - start.x
    const dy = y - start.y
    const horizontal = Math.abs(dx) > Math.abs(dy)
    if (start.axis === null) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return
      suppressClickRef.current = true
      start.axis = horizontal ? 'horizontal' : 'vertical'
    }
    if (start.axis !== 'horizontal') return
    if (horizontal) showPreview(dx, source)
    else returnPreview(source)
  }

  const finishDrag = (start, x, y, source) => {
    const dx = x - start.x
    const dy = y - start.y
    if (Math.hypot(dx, dy) >= DRAG_SLOP) suppressClickRef.current = true
    if (start.axis !== 'vertical' && Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1)
    } else {
      returnPreview(source)
    }
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return

    suppressClickRef.current = false
    const target = event.target.closest(SWIPE_TARGET)
    if (!target) return
    pointerRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null }
    target.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') {
      // Pointer moves arrive before touch moves that wait for native scrolling arbitration.
      const touch = touchStartRef.current
      if (touch && event.isPrimary) trackDrag(touch, event.clientX, event.clientY, 'touch')
      return
    }
    const start = pointerRef.current
    if (start?.id === event.pointerId) trackDrag(start, event.clientX, event.clientY, 'pointer')
  }

  const handlePointerUp = (event) => {
    const start = pointerRef.current
    if (start?.id !== event.pointerId) return
    pointerRef.current = null

    finishDrag(start, event.clientX, event.clientY, 'pointer')
  }

  const cancelPointer = (event) => {
    if (pointerRef.current?.id !== event.pointerId) return
    pointerRef.current = null
    suppressClickRef.current = true
    returnPreview('pointer')
  }

  const handleTouchStart = (event) => {
    if (event.touches.length !== 1) {
      touchStartRef.current = null
      suppressClickRef.current = true
      returnPreview('touch')
      return
    }
    suppressClickRef.current = false
    if (!event.target.closest(SWIPE_TARGET)) return
    const { identifier, clientX, clientY } = event.touches[0]
    touchStartRef.current = { identifier, x: clientX, y: clientY, axis: null }
  }

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = Array.from(event.changedTouches).find(({ identifier }) => identifier === start.identifier)
    if (touch) finishDrag(start, touch.clientX, touch.clientY, 'touch')
    else returnPreview('touch')
  }

  const cancelTouch = () => {
    if (!touchStartRef.current) return
    touchStartRef.current = null
    suppressClickRef.current = true
    returnPreview('touch')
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
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={cancelTouch}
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
              <span>{current.caption}</span>
              <span aria-hidden="true"> ↗</span>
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
          <div
            ref={outgoingRef}
            className="hero-stack-card hero-stack-outgoing"
            style={{ transform: cut.transform, boxShadow: cut.boxShadow }}
            aria-hidden="true"
          >
            <span className="hero-photo-frame">
              <img src={outgoing.src} alt="" width="1280" height="720" draggable={false} />
            </span>
            <div className="hero-stack-caption">
              <span className="hero-stack-title">
                <span>{outgoing.caption}</span>
                <span> ↗</span>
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
