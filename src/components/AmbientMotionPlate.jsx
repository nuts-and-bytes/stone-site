import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Editorial ambient looping video plate for heystone.site.
 * - True lazy mounting: <video> is NOT rendered until the card enters the viewport
 *   (or `eager` is true inside a modal), keeping initial page load at 0 KB video traffic
 *   so hero & card poster images never stall on browser connection limits.
 * - Bulletproof muted autoplay across Safari / Chrome / iOS (sets defaultMuted + muted
 *   imperatively and retries play on metadata/canplay/inView).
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
  eager = false,
  className = '',
}) {
  const videoRef = useRef(null)
  const shellRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [inView, setInView] = useState(eager)
  const [shouldMountVideo, setShouldMountVideo] = useState(eager)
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
    if (eager) {
      setInView(true)
      setShouldMountVideo(true)
      return
    }
    const host = shellRef.current
    if (!host || !hasVideo || reducedMotion) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      setShouldMountVideo(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting
        setInView(visible)
        if (visible) {
          setShouldMountVideo(true)
        }
      },
      { rootMargin: '60px 0px', threshold: 0.05 }
    )
    io.observe(host)
    return () => io.disconnect()
  }, [eager, hasVideo, reducedMotion])

  const tryPlay = useCallback(() => {
    const video = videoRef.current
    if (!video || reducedMotion || userPaused || !inView) return
    video.defaultMuted = true
    video.muted = true
    video.playsInline = true
    const p = video.play()
    if (p && typeof p.then === 'function') {
      p.catch(() => {})
    }
  }, [inView, reducedMotion, userPaused])

  useEffect(() => {
    const video = videoRef.current
    if (!video || reducedMotion) return
    video.defaultMuted = true
    video.muted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')

    if (inView && !userPaused) {
      tryPlay()
    } else {
      video.pause()
    }
  }, [shouldMountVideo, inView, userPaused, reducedMotion, tryPlay])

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
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {hasVideo && shouldMountVideo && !reducedMotion && (
          <video
            ref={videoRef}
            className="motion-plate-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={alt}
            onLoadedMetadata={tryPlay}
            onLoadedData={tryPlay}
            onCanPlay={tryPlay}
            onPlaying={() => setPlaying(true)}
            onTimeUpdate={(e) => {
              if (!playing && e.currentTarget.currentTime > 0) {
                setPlaying(true)
              }
            }}
          >
            {av1Src && <source src={av1Src} type='video/mp4; codecs="av01.0.08M.10"' />}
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
