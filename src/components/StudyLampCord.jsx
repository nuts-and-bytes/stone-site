import { useRef, useState } from 'react'
import { useTheme } from '../lib/theme'

const MAX_PULL_PX = 34
const TRIGGER_PULL_PX = 16

export default function StudyLampCord() {
  const { isDark, toggle } = useTheme()
  const [pull, setPull] = useState(0)
  const [pulling, setPulling] = useState(false)
  const [swaying, setSwaying] = useState(false)
  const dragRef = useRef({ active: false, startY: 0, maxDy: 0, pointerId: null })
  const suppressClickRef = useRef(false)
  const swayTimerRef = useRef(null)
  const knobRef = useRef(null)

  const triggerSway = () => {
    setSwaying(false)
    requestAnimationFrame(() => {
      setSwaying(true)
      if (swayTimerRef.current) window.clearTimeout(swayTimerRef.current)
      swayTimerRef.current = window.setTimeout(() => setSwaying(false), 760)
    })
  }

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragRef.current = { active: true, startY: e.clientY, maxDy: 0, pointerId: e.pointerId }
    setPulling(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Ignore capture errors
    }
  }

  const handlePointerMove = (e) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const rawDy = Math.max(0, e.clientY - d.startY)
    const dy = Math.min(MAX_PULL_PX, rawDy * 0.65)
    if (dy > d.maxDy) d.maxDy = dy
    setPull(dy)
  }

  const finishPull = (e, cancelled = false) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const pulledEnough = !cancelled && d.maxDy >= TRIGGER_PULL_PX
    const moved = d.maxDy >= 4
    d.active = false
    d.pointerId = null
    setPulling(false)
    setPull(0)

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore
    }

    if (moved) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 80)
    }

    if (pulledEnough) {
      triggerSway()
      toggle(knobRef.current || e)
    }
  }

  const handleClick = (e) => {
    if (suppressClickRef.current) return
    triggerSway()
    toggle(knobRef.current || e)
  }

  const label = isDark ? '拉灯：回到纸白日间（L）' : '拉灯：点亮暖墨书房灯（L）'

  return (
    <div
      className={`study-cord-wrap${isDark ? ' is-dark' : ''}${pulling ? ' is-pulling' : ''}${swaying ? ' is-swaying' : ''}`}
      style={{ '--cord-pull': `${pull}px` }}
    >
      <div className="study-lamp-fixture" aria-hidden="true">
        <span className="study-lamp-stem" />
        <svg className="study-lamp-shade" viewBox="0 0 44 20" width="44" height="20" fill="none">
          <path
            className="study-lamp-shade-body"
            d="M15 2 C15 1, 29 1, 29 2 L41 16 C41.6 16.8, 41 18, 39.8 18 L4.2 18 C3 18, 2.4 16.8, 3 16 Z"
          />
          <ellipse className="study-lamp-bulb" cx="22" cy="17.5" rx="9" ry="2.2" />
        </svg>
        <span className="study-lamp-spill" />
      </div>

      <span className="study-cord-line" aria-hidden="true" />
      <button
        ref={knobRef}
        type="button"
        className="study-cord-knob"
        aria-label={label}
        title={label}
        aria-pressed={isDark}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPull(e, false)}
        onPointerCancel={(e) => finishPull(e, true)}
        onClick={handleClick}
      >
        <span className="study-cord-bead" aria-hidden="true">
          {isDark ? (
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="8" cy="8" r="3.2" fill="currentColor" fillOpacity="0.24" />
              <path d="M8 1.8v1.5M8 12.7v1.5M1.8 8h1.5M12.7 8h1.5M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.6 9.8A5.2 5.2 0 0 1 6.2 3.4a5.2 5.2 0 1 0 6.4 6.4Z" />
            </svg>
          )}
        </span>
        <span className="study-cord-tip" aria-hidden="true">
          {isDark ? '开昼灯' : '点台灯'}
        </span>
      </button>
    </div>
  )
}
