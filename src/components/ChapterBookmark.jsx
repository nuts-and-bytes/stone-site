import { useEffect, useState } from 'react'
import { playSoftTap } from '../lib/sound'

const CHAPTERS = [
  { id: 'hero', mark: '序', label: '书桌' },
  { id: 'cases', mark: '壹', label: '项目' },
  { id: 'experiments', mark: '贰', label: '工具' },
  { id: 'writing', mark: '叁', label: '博客' },
  { id: 'about', mark: '肆', label: '关于' },
]

export default function ChapterBookmark({ active = true }) {
  const [current, setCurrent] = useState('hero')
  const [stamped, setStamped] = useState(false)

  useEffect(() => {
    if (!active || typeof window === 'undefined') return

    const onScroll = () => {
      const scrollY = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setStamped(max > 240 && scrollY / max >= 0.88)

      if (scrollY < 180) {
        setCurrent('hero')
        return
      }

      const probe = scrollY + window.innerHeight * 0.38
      let matched = 'hero'
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id)
        if (el && el.offsetTop <= probe) {
          matched = ch.id
        }
      }
      setCurrent(matched)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [active])

  if (!active) return null

  const jump = (id) => {
    playSoftTap()
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    }
  }

  return (
    <aside className={`chapter-bookmark${stamped ? ' is-stamped' : ''}`} aria-label="页面章节书签">
      <div className="chapter-bookmark-ribbon">
        <span className="chapter-bookmark-notch" aria-hidden="true" />
        <ol className="chapter-bookmark-list">
          {CHAPTERS.map((ch) => {
            const isCurrent = current === ch.id
            return (
              <li key={ch.id}>
                <button
                  type="button"
                  className={`chapter-item${isCurrent ? ' is-current' : ''}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  aria-label={`跳到${ch.mark}·${ch.label}`}
                  onClick={() => jump(ch.id)}
                >
                  <span className="chapter-mark">{ch.mark}</span>
                  <span className="chapter-label">{ch.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="chapter-seal" aria-hidden="true" title="读完啦 · stone">
          <span>石</span>
        </div>
      </div>
    </aside>
  )
}
