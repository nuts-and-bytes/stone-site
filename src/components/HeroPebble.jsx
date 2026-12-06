import { useEffect, useRef, useState } from 'react'
import { playSoftTap } from '../lib/sound'

const PEBBLE_NOTES = [
  {
    text: '“技术越是跑得飞快，那些肯慢下来把一件小事做顺手的心意，才越显得珍贵。”',
    from: '书桌便笺 · 01',
  },
  {
    text: '“好工具像一把趁手的铅笔——用起来顺滑，放下时安静，不抢走你的注意力。”',
    from: '书桌便笺 · 02',
  },
  {
    text: '“读完一本书最迷人的时刻，不是记住结论，而是它在两周后的某个午后突然浮出来帮你看清一件事。”',
    from: '读书笔记 · 03',
  },
  {
    text: '“遇到生活里反复别扭的小地方，先别将就，拉着 AI 花一个周末敲个小应用试试看。”',
    from: '折腾心得 · 04',
  },
  {
    text: '“把声音整理成文字，把直觉对照给证据，其实都是在替自己留下一张能回头的地图。”',
    from: '书桌便笺 · 05',
  },
  {
    text: '“AI 负责把繁琐的砖瓦搬齐，而审美、好奇心和为什么出发，永远属于人。”',
    from: '书桌便笺 · 06',
  },
]

export default function HeroPebble() {
  const [open, setOpen] = useState(false)
  const [noteIndex, setNoteIndex] = useState(0)
  const [hopping, setHopping] = useState(false)
  const [nudge, setNudge] = useState({ x: 0, y: 0, rot: 0 })
  const wrapRef = useRef(null)
  const hopTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const triggerHop = () => {
    setHopping(false)
    requestAnimationFrame(() => {
      setHopping(true)
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current)
      hopTimerRef.current = window.setTimeout(() => setHopping(false), 460)
    })
  }

  const handleClick = () => {
    playSoftTap()
    triggerHop()
    if (!open) {
      setOpen(true)
    } else {
      setNoteIndex((prev) => (prev + 1) % PEBBLE_NOTES.length)
    }
  }

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 5
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 4
    setNudge({ x: Number(dx.toFixed(1)), y: Number(dy.toFixed(1)), rot: Number((dx * 2.2).toFixed(1)) })
  }

  const resetNudge = () => setNudge({ x: 0, y: 0, rot: 0 })

  const note = PEBBLE_NOTES[noteIndex]

  return (
    <span className="hero-pebble-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`hero-pebble-btn${hopping ? ' is-hopping' : ''}${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-label="戳一下桌角的小石头，看看今日书桌便笺"
        title="戳一下小石头，翻一句书桌便笺"
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetNudge}
      >
        <svg
          className="hero-pebble-svg"
          viewBox="0 0 36 28"
          width="28"
          height="22"
          aria-hidden="true"
          style={{
            transform: `translate3d(${nudge.x}px, ${nudge.y}px, 0) rotate(${nudge.rot}deg)`,
          }}
        >
          <ellipse cx="18" cy="24.5" rx="12" ry="2.2" fill="currentColor" opacity="0.16" />
          <path
            d="M5.5 18.8 C4.2 12.6, 8.6 5.4, 17.4 4.8 C25.8 4.2, 31.6 10.2, 30.8 17.4 C30.1 22.8, 24.4 24.4, 17.8 24.2 C10.8 24.0, 6.4 22.8, 5.5 18.8 Z"
            fill="var(--accent)"
          />
          <path
            d="M11.2 10.6 C14.1 8.4, 18.8 7.8, 22.4 9.0"
            fill="none"
            stroke="rgba(255, 248, 238, 0.55)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="14.2" cy="15.2" r="1.15" fill="rgba(255, 248, 238, 0.85)" />
          <circle cx="21.2" cy="15.0" r="1.15" fill="rgba(255, 248, 238, 0.85)" />
          <path
            d="M16.2 17.6 Q17.8 19.1 19.4 17.5"
            fill="none"
            stroke="rgba(255, 248, 238, 0.78)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
        <span className="hero-pebble-hint">{open ? '再戳换一句' : '戳一下'}</span>
      </button>

      {open && (
        <div className="hero-pebble-note" role="status" aria-live="polite">
          <p className="hero-pebble-quote">{note.text}</p>
          <div className="hero-pebble-foot">
            <span>{note.from}</span>
            <div className="hero-pebble-actions">
              <button
                type="button"
                onClick={() => {
                  playSoftTap()
                  triggerHop()
                  setNoteIndex((prev) => (prev + 1) % PEBBLE_NOTES.length)
                }}
              >
                换一句 ↻
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="收起便笺">
                收起
              </button>
            </div>
          </div>
        </div>
      )}
    </span>
  )
}
