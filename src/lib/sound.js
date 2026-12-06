import { useCallback, useEffect, useState } from 'react'

const SOUND_STORAGE_KEY = 'stone-sound-enabled'
const SOUND_EVENT = 'stone:soundchange'

let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function isSoundEnabled() {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundEnabled(next) {
  if (typeof window === 'undefined') return false
  const value = Boolean(next)
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, value ? '1' : '0')
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: value }))
  if (value) {
    playSoftTap(true)
  }
  return value
}

export function playLampClick(toDark = true) {
  if (!isSoundEnabled()) return
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(toDark ? 420 : 540, now)
    osc.frequency.exponentialRampToValueAtTime(toDark ? 150 : 240, now + 0.028)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.075, now + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.036)
  } catch {
    // Ignore Web Audio errors
  }
}

export function playPaperFlip() {
  if (!isSoundEnabled()) return
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const length = Math.floor(ctx.sampleRate * 0.042)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      const env = Math.sin((i / length) * Math.PI)
      data[i] = (Math.random() * 2 - 1) * env * 0.35
    }

    const src = ctx.createBufferSource()
    src.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1700, now)
    filter.Q.setValueAtTime(1.1, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.055, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start(now)
  } catch {
    // Ignore Web Audio errors
  }
}

export function playSoftTap(force = false) {
  if (!force && !isSoundEnabled()) return
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(640, now)
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.018)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.04, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.025)
  } catch {
    // Ignore Web Audio errors
  }
}

export function useSoundPreference() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    setEnabled(isSoundEnabled())
    const onChange = (e) => setEnabled(Boolean(e.detail))
    window.addEventListener(SOUND_EVENT, onChange)
    return () => window.removeEventListener(SOUND_EVENT, onChange)
  }, [])

  const toggleSound = useCallback(() => {
    setSoundEnabled(!isSoundEnabled())
  }, [])

  return { enabled, toggleSound }
}
