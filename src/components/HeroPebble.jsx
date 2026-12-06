import { useEffect, useRef, useState } from 'react'
import { playSoftTap } from '../lib/sound'
import { useTheme } from '../lib/theme'

const DAY_NOTES = [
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

const NIGHT_NOTES = [
  {
    text: '“白天适合赶路，夜里开一盏小台灯，才听得清自己真正想做什么。”',
    from: '深夜书房 · 01',
  },
  {
    text: '“很多好点子不是开会逼出来的，而是在夜深人静、窗外车声稀疏时自己浮上桌面的。”',
    from: '深夜书房 · 02',
  },
  {
    text: '“世界很吵的时候，关掉大灯、翻几页书或听完半期播客，心就会慢慢沉回自己手里。”',
    from: '深夜书房 · 03',
  },
  {
    text: '“给一个个人小站留一盏台灯，其实是想告诉路过的人：这里不是冰冷的服务器，有人在这儿坐着。”',
    from: '深夜书房 · 04',
  },
  {
    text: '“早点休息，明天醒来再接着把脑子里那个小念头做成真的。”',
    from: '深夜书房 · 05',
  },
]

export default function HeroPebble() {
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)
  const [noteIndex, setNoteIndex] = useState(0)
  const [hopping, setHopping] = useState(false)
  const [nudge, setNudge] = useState({ x: 0, y: 0, rot: 0 })
  const wrapRef = useRef(null)
  const hopTimerRef = useRef(null)

  const notes = isDark ? NIGHT_NOTES : DAY_NOTES
  const safeIndex = noteIndex % notes.length

  useEffect(() => {
    setNoteIndex(0)
  }, [isDark])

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
      setNoteIndex((prev) => (prev + 1) % notes.length)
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

  const note = notes[safeIndex]

  return (
    <span className="hero-pebble-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`hero-pebble-btn${hopping ? ' is-hopping' : ''}${open ? ' is-open' : ''}${isDark ? ' is-night' : ''}`}
        aria-expanded={open}
        aria-label={isDark ? '戳一下夜灯下的小石头，看看深夜书房便笺' : '戳一下桌角的小石头，看看今日书桌便笺'}
        title={isDark ? '戳一下小石头，翻一句深夜书房便笺' : '戳一下小石头，翻一句书桌便笺'}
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
            stroke="rgba(255, 248, 238, 0.58)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {isDark ? (
            <>
              <path d="M12.8 15.6 Q14.3 14.3 15.8 15.6" fill="none" stroke="rgba(255, 248, 238, 0.88)" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M19.8 15.4 Q21.3 14.1 22.8 15.4" fill="none" stroke="rgba(255, 248, 238, 0.88)" strokeWidth="1.2" strokeLinecap="round" />
              <path
                className="pebble-night-spark"
                d="M31 3 L31.7 4.8 L33.5 5.5 L31.7 6.2 L31 8 L30.3 6.2 L28.5 5.5 L30.3 4.8 Z"
                fill="#FFE1A8"
              />
            </>
          ) : (
            <>
              <circle cx="14.2" cy="15.2" r="1.15" fill="rgba(255, 248, 238, 0.85)" />
              <circle cx="21.2" cy="15.0" r="1.15" fill="rgba(255, 248, 238, 0.85)" />
              <path
                d="M16.2 17.6 Q17.8 19.1 19.4 17.5"
                fill="none"
                stroke="rgba(255, 248, 238, 0.78)"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
        <span className="hero-pebble-hint">{open ? '再戳换一句' : isDark ? '夜笺' : '戳一下'}</span>
      </button>

      {open && (
        <div className={`hero-pebble-note${isDark ? ' is-night' : ''}`} role="status" aria-live="polite">
          <p className="hero-pebble-quote">{note.text}</p>
          <div className="hero-pebble-foot">
            <span>{note.from}</span>
            <div className="hero-pebble-actions">
              <button
                type="button"
                onClick={() => {
                  playSoftTap()
                  triggerHop()
                  setNoteIndex((prev) => (prev + 1) % notes.length)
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
