import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { playLampClick } from './sound'

export const THEME_STORAGE_KEY = 'stone-theme-pref'
const THEME_EVENT = 'stone:themechange'

export const THEME_COLORS = {
  light: '#FAF7F2',
  dark: '#141210',
}

function getSystemTheme() {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function readThemePref() {
  if (typeof window === 'undefined') return 'system'
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch {
    // Ignore storage restriction
  }
  return 'system'
}

export function resolveTheme(pref = readThemePref()) {
  if (pref === 'light' || pref === 'dark') return pref
  return getSystemTheme()
}

export function applyThemeDom(pref, { syncReact = false } = {}) {
  if (typeof document === 'undefined') return 'light'
  const effective = resolveTheme(pref)
  const root = document.documentElement
  root.dataset.theme = effective
  root.dataset.themePref = pref
  root.style.colorScheme = effective

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[effective])
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, pref)
  } catch {
    // Ignore storage restriction
  }

  const emit = () => {
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { pref, effective } }))
  }
  if (syncReact) {
    try {
      flushSync(emit)
    } catch {
      emit()
    }
  } else {
    emit()
  }
  return effective
}

function resolveOrigin(origin) {
  if (typeof window === 'undefined') return { x: 0, y: 0 }
  if (origin && typeof origin.x === 'number' && typeof origin.y === 'number') {
    return origin
  }
  const el = origin?.currentTarget || origin?.target || (origin instanceof Element ? origin : null)
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
  }
  if (origin && typeof origin.clientX === 'number' && typeof origin.clientY === 'number' && (origin.clientX || origin.clientY)) {
    return { x: origin.clientX, y: origin.clientY }
  }
  return { x: window.innerWidth - 40, y: 60 }
}

let activeTransition = null

export function setThemeWithTransition(nextPref, origin = null) {
  if (typeof document === 'undefined') return 'light'
  const currentEffective = document.documentElement.dataset.theme || resolveTheme()
  const nextEffective = resolveTheme(nextPref)

  playLampClick(nextEffective === 'dark')

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (
    reduced ||
    currentEffective === nextEffective ||
    typeof document.startViewTransition !== 'function'
  ) {
    return applyThemeDom(nextPref)
  }

  if (activeTransition) {
    try {
      activeTransition.skipTransition?.()
    } catch {
      // Ignore
    }
    activeTransition = null
  }

  const { x, y } = resolveOrigin(origin)
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const root = document.documentElement
  // Freeze CSS transitions before snapshot capture so ::view-transition-new(root) is 100% crisp final state
  root.dataset.themeReveal = '1'

  let transition
  try {
    transition = document.startViewTransition(() => {
      applyThemeDom(nextPref, { syncReact: true })
    })
  } catch {
    delete root.dataset.themeReveal
    return applyThemeDom(nextPref)
  }

  activeTransition = transition

  transition.ready
    .then(() => {
      const anim = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 580,
          easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
          pseudoElement: '::view-transition-new(root)',
          fill: 'both',
        }
      )
      return anim.finished.catch(() => {})
    })
    .catch(() => {})

  transition.finished.finally(() => {
    if (activeTransition === transition) {
      activeTransition = null
    }
    delete root.dataset.themeReveal
  })

  return nextEffective
}

export function toggleDayNight(origin = null) {
  const current = resolveTheme()
  const next = current === 'dark' ? 'light' : 'dark'
  return setThemeWithTransition(next, origin)
}

export function cycleThemePref(origin = null) {
  const currentPref = readThemePref()
  const currentEffective = resolveTheme(currentPref)
  let nextPref
  if (currentPref === 'system') {
    nextPref = currentEffective === 'dark' ? 'light' : 'dark'
  } else if (currentPref === 'light') {
    nextPref = 'dark'
  } else {
    nextPref = 'system'
  }
  return setThemeWithTransition(nextPref, origin)
}

export function useTheme() {
  const [state, setState] = useState(() => {
    const pref = readThemePref()
    return { pref, effective: resolveTheme(pref) }
  })

  useEffect(() => {
    const sync = () => {
      const pref = readThemePref()
      const effective = resolveTheme(pref)
      document.documentElement.dataset.theme = effective
      document.documentElement.dataset.themePref = pref
      document.documentElement.style.colorScheme = effective
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.setAttribute('content', THEME_COLORS[effective])
      setState({ pref, effective })
    }

    sync()

    const onCustom = (e) => {
      if (e.detail) {
        setState(e.detail)
      } else {
        sync()
      }
    }

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (readThemePref() === 'system') {
        applyThemeDom('system')
      }
    }

    window.addEventListener(THEME_EVENT, onCustom)
    mq?.addEventListener?.('change', onSystemChange)
    return () => {
      window.removeEventListener(THEME_EVENT, onCustom)
      mq?.removeEventListener?.('change', onSystemChange)
    }
  }, [])

  const toggle = useCallback((origin) => toggleDayNight(origin), [])
  const cycle = useCallback((origin) => cycleThemePref(origin), [])
  const setPref = useCallback((pref, origin) => setThemeWithTransition(pref, origin), [])

  return {
    pref: state.pref,
    theme: state.effective,
    isDark: state.effective === 'dark',
    toggle,
    cycle,
    setPref,
  }
}
