import { useEffect, useRef } from 'react'

export default function NightLampGlow() {
  const spotRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return

    let targetX = window.innerWidth * 0.72
    let targetY = window.innerHeight * 0.24
    let curX = targetX
    let curY = targetY
    let rafId = null
    let hasMoved = false

    const render = () => {
      curX += (targetX - curX) * 0.09
      curY += (targetY - curY) * 0.09
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`
      }
      if (Math.hypot(targetX - curX, targetY - curY) > 0.6) {
        rafId = window.requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      if (document.documentElement.dataset.theme !== 'dark') return
      targetX = e.clientX
      targetY = e.clientY
      if (!hasMoved && spotRef.current) {
        hasMoved = true
        curX = targetX
        curY = targetY
        spotRef.current.classList.add('is-active')
      }
      if (rafId == null) {
        rafId = window.requestAnimationFrame(render)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (rafId != null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="night-lamp-ambient" aria-hidden="true">
      <div className="night-vignette" />
      <div className="night-lamp-cone" />
      <div ref={spotRef} className="night-lamp-cursor" />
    </div>
  )
}
