import { useCallback, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import StudyLampCord from './components/StudyLampCord'
import NightLampGlow from './components/NightLampGlow'
import ChapterBookmark from './components/ChapterBookmark'
import Home from './pages/Home'
import Moments from './pages/Moments'
import { getWorkBySlug } from './data/works'
import { internalRoute, isWorkPath, navigate } from './lib/navigation'
import { toggleDayNight } from './lib/theme'

function parseWorkSlug(routeStr) {
  const path = routeStr.split(/[?#]/)[0]
  const match = path.match(/^\/works\/([a-z0-9-]+)$/i)
  if (!match) return null
  const slug = match[1].toLowerCase()
  return getWorkBySlug(slug) ? slug : null
}

export default function App() {
  const [route, setRoute] = useState(() => location.pathname + location.search + location.hash)
  const prevPathRef = useRef(location.pathname)
  const modalTriggerRef = useRef(null)

  const isMoments = route.startsWith('/moments')
  const workSlug = parseWorkSlug(route)
  const [visited, setVisited] = useState(isMoments)

  useEffect(() => {
    const update = () => {
      setRoute(location.pathname + location.search + location.hash)
      if (location.pathname === '/moments') setVisited(true)
    }
    const click = (e) => {
      const url = internalRoute(e, location.origin)
      if (url) {
        e.preventDefault()
        if (isWorkPath(url.pathname)) {
          modalTriggerRef.current = e.target.closest?.('a, button') || null
        }
        navigate(url)
      }
    }
    window.addEventListener('popstate', update)
    document.addEventListener('click', click)
    return () => {
      window.removeEventListener('popstate', update)
      document.removeEventListener('click', click)
    }
  }, [])

  useEffect(() => {
    const currentPath = location.pathname
    const prevPath = prevPathRef.current
    prevPathRef.current = currentPath

    if (isWorkPath(currentPath)) return
    if (isWorkPath(prevPath) && currentPath === '/' && !location.hash) return

    const frame = requestAnimationFrame(() => {
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
      if (target) target.scrollIntoView()
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [route])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return
      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault()
        const cord = document.querySelector('.study-cord-knob') || document.querySelector('.nav-theme-btn')
        toggleDayNight(cord)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleOpenWork = useCallback((slug, triggerEl = null) => {
    modalTriggerRef.current = triggerEl || document.activeElement
    navigate(`/works/${slug}`)
  }, [])

  const handleSelectWork = useCallback((slug) => {
    const url = new URL(`/works/${slug}`, location.origin)
    history.replaceState(null, '', url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, [])

  const handleCloseWork = useCallback((redirectHref = null) => {
    if (redirectHref && typeof redirectHref === 'string') {
      modalTriggerRef.current = null
      navigate(redirectHref)
      return
    }
    const trigger = modalTriggerRef.current
    modalTriggerRef.current = null
    navigate('/')
    if (trigger?.isConnected) {
      requestAnimationFrame(() => trigger.focus({ preventScroll: true }))
    }
  }, [])

  return (
    <>
      <NightLampGlow />
      <Navbar route={route} />
      <StudyLampCord />
      <ChapterBookmark active={!isMoments} />
      <div hidden={isMoments}>
        <Home
          workSlug={workSlug}
          onOpenWork={handleOpenWork}
          onSelectWork={handleSelectWork}
          onCloseWork={handleCloseWork}
        />
      </div>
      {visited && (
        <div hidden={!isMoments}>
          <Moments route={route} active={isMoments} />
        </div>
      )}
    </>
  )
}
