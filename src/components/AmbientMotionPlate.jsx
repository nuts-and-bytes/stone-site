import { useEffect, useRef, useState } from 'react'

/**
 * Editorial ambient looping video plate for heystone.site.
 * - Supports dual-source cinema films: AV1 10-bit master + H.264 fallback (or legacy single `src`).
 * - Always renders a crisp static poster `<img>` underneath; fades `<video>` over it once playing.
 * - Plays only inside viewport via IntersectionObserver; pauses offscreen.
 * - Under `prefers-reduced-motion: reduce`, renders ONLY the static poster image.
 * - Includes an accessible WCAG 2.2.2 pause/play toggle button for animations > 5s.
 */
export default function AmbientMotionPlate({
  src = null,
  av1Src = null,
  h264Src = null,
  poster,
  alt,
  url = null,
  aspectRatio = null,
  showPause = true,
  className = '',
}) {
  const videoRef = useRef(null)
  const shellRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const hasVideo = Boolean(av1Src || h264Src || src)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(Boolean(mq?.matches))
    sync()
    mq?.addEventListener?.('change', sync)
    return () => mq?.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    const host = shellRef.current
    if (!host || !hasVideo || reducedMotion) return
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
      },
      { threshold: 0.2 }
    )
    io.observe(host)
    return () => io.disconnect()
  }, [hasVideo, reducedMotion])

  useEffect(() => {
    const video = videoRef.current
    if (!video || reducedMotion) return
    if (inView && !userPaused) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [inView, userPaused, reducedMotion])

  const handleTogglePause = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setUserPaused((prev) => !prev)
  }

  const plateStyle = aspectRatio ? { aspectRatio } : undefined

  return (
    <div ref={shellRef} className={`motion-plate-shell ${url ? 'has-chrome' : ''} ${className}`}>
      {url && (
        <div className="motion-chrome" aria-hidden="true">
          <span className="motion-chrome-dots">
            <i /><i /><i />
          </span>
          <span className="motion-chrome-url">{url}</span>
          <span className="motion-chrome-live">LIVE</span>
        </div>
      )}
      <div className={`motion-plate${playing && !reducedMotion ? ' is-ready' : ''}`} style={plateStyle}>
        <img
          className="motion-plate-poster"
          src={poster}
          alt={alt}
          loading="lazy"
          decoding="async"
        />
        {hasVideo && !reducedMotion && (
          <video
            ref={videoRef}
            className="motion-plate-video"
            poster={poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={alt}
            onPlaying={() => setPlaying(true)}
            onLoadedData={() => {
              if (inView && !userPaused) {
                videoRef.current?.play().catch(() => {})
              }
            }}
          >
            {av1Src && <source src={av1Src} type='video/mp4; codecs="av01.0.12M.10"' />}
            {h264Src && <source src={h264Src} type="video/mp4" />}
            {!av1Src && !h264Src && src && <source src={src} type="video/mp4" />}
          </video>
        )}
        {hasVideo && !reducedMotion && showPause && (
          <button
            type="button"
            className={`motion-pause-btn${userPaused ? ' is-paused' : ''}`}
            aria-label={userPaused ? `继续播放：${alt}` : `暂停动画：${alt}`}
            aria-pressed={userPaused}
            title={userPaused ? '继续播放' : '暂停动画'}
            onClick={handleTogglePause}
          >
            {userPaused ? (
              <svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor" aria-hidden="true">
                <path d="M3 2.2L10 6L3 9.8V2.2Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor" aria-hidden="true">
                <rect x="2.4" y="2.2" width="2.4" height="7.6" rx="0.6" />
                <rect x="7.2" y="2.2" width="2.4" height="7.6" rx="0.6" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
