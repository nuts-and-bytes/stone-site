import { useEffect, useRef, useState } from 'react'

/**
 * Editorial ambient looping video plate for heystone.site.
 * - Optional minimalist warm-paper browser topbar (`url`) to distinguish live site windows.
 * - Zero layout shift: renders with exact 16:9 aspect ratio and instant poster.
 * - Respects prefers-reduced-motion & pauses offscreen to save battery.
 */
export default function AmbientMotionPlate({
  src,
  poster,
  alt,
  url = null,
  className = '',
}) {
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.25 }
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  return (
    <div className={`motion-plate-shell ${url ? 'has-chrome' : ''} ${className}`}>
      {url && (
        <div className="motion-chrome" aria-hidden="true">
          <span className="motion-chrome-dots">
            <i /><i /><i />
          </span>
          <span className="motion-chrome-url">{url}</span>
          <span className="motion-chrome-live">LIVE</span>
        </div>
      )}
      <div className={`motion-plate ${ready ? 'is-ready' : ''}`}>
        <video
          ref={videoRef}
          className="motion-plate-video"
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={alt}
          onLoadedData={() => setReady(true)}
        />
      </div>
    </div>
  )
}
