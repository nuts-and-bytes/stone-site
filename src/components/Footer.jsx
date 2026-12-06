import { useEffect, useState } from 'react'
import { useSoundPreference } from '../lib/sound'
import { useTheme } from '../lib/theme'

function formatBeijingTime() {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return ''
  }
}

export default function Footer({ light = false }) {
  const [clock, setClock] = useState('')
  const { enabled: soundOn, toggleSound } = useSoundPreference()
  const { isDark } = useTheme()

  useEffect(() => {
    setClock(formatBeijingTime())
    const timer = window.setInterval(() => setClock(formatBeijingTime()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <footer className={`footer${light ? ' footer-light' : ''}`}>
      <div className="footer-inner">
        <p className="footer-brand">
          <span>© 2026 stone · 朱鑫垚 · 为 AI 世界留一点人味</span>
          {isDark && (
            <span className="footer-night-lamp">
              <span className="footer-lamp-ember" aria-hidden="true" />
              书房台灯亮着
            </span>
          )}
        </p>
        <div className="footer-meta">
          {clock && <span className="footer-clock">北京 {clock}</span>}
          <span className="footer-kbd-hint">按 L 开关书房灯</span>
          <button
            type="button"
            className={`footer-sound-btn${soundOn ? ' is-on' : ''}`}
            aria-pressed={soundOn}
            onClick={toggleSound}
          >
            <span className="footer-sound-dot" aria-hidden="true" />
            {soundOn ? '交互轻音：开' : '交互轻音：关'}
          </button>
        </div>
      </div>
    </footer>
  )
}
