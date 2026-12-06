import { useEffect, useState } from 'react'

const VISITS_KEY = 'stone-desk-visits'
const SESSION_KEY = 'stone-desk-seen'

function buildGreeting(hour, visits) {
  const isNight = hour >= 21 || hour < 5
  const isMorning = hour >= 5 && hour < 9
  const isForenoon = hour >= 9 && hour < 12
  const isAfternoon = hour >= 12 && hour < 17

  if (visits >= 2) {
    if (isNight) {
      return {
        tag: `第 ${visits} 次来坐坐`,
        text: '这么晚又来书房逛了，台灯一直给你留着。',
        isReturning: true,
      }
    }
    return {
      tag: `又见面了 · 第 ${visits} 次`,
      text: '书房门一直虚掩着，桌面上最近又新添了几件小东西。',
      isReturning: true,
    }
  }

  if (isMorning) {
    return {
      tag: '早安',
      text: '刚泡好一杯热咖啡，书桌也刚收拾出来。',
      isReturning: false,
    }
  }
  if (isForenoon) {
    return {
      tag: '上午好',
      text: '阳光正好落在书页上，挑一件顺眼的作品翻翻看。',
      isReturning: false,
    }
  }
  if (isAfternoon) {
    return {
      tag: '午后好',
      text: '窗边刚好有光，书房门虚掩着，随便逛逛。',
      isReturning: false,
    }
  }
  if (!isNight) {
    return {
      tag: '傍晚好',
      text: '天色慢慢暗下来了，可以拉一下右上角的书房灯。',
      isReturning: false,
    }
  }
  return {
    tag: '深夜好',
    text: '这么晚还没睡？书房台灯给你留着，慢慢翻。',
    isReturning: false,
  }
}

export function useTimeGreeting() {
  const [greeting, setGreeting] = useState(null)

  useEffect(() => {
    let visits = 1
    try {
      const prev = parseInt(window.localStorage.getItem(VISITS_KEY) || '0', 10)
      const safePrev = Number.isFinite(prev) && prev > 0 ? prev : 0
      const alreadyCounted = window.sessionStorage.getItem(SESSION_KEY) === '1'
      if (alreadyCounted) {
        visits = Math.max(1, safePrev)
      } else {
        visits = safePrev + 1
        window.localStorage.setItem(VISITS_KEY, String(visits))
        window.sessionStorage.setItem(SESSION_KEY, '1')
      }
    } catch {
      visits = 1
    }

    const hour = new Date().getHours()
    setGreeting(buildGreeting(hour, visits))
  }, [])

  return greeting
}
