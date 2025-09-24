"use client"

import { useEffect, useState } from 'react'
import { useNavigation } from 'next/navigation'

export default function GlobalProgress() {
  const navigation = useNavigation?.() || { state: 'idle' }
  const [visible, setVisible] = useState(false)
  const [width, setWidth] = useState(0)
  const [blocking, setBlocking] = useState(0)

  useEffect(() => {
    let timer
    const onStart = () => {
      setVisible(true)
      setWidth(6)
      // begin gentle increments
      timer = setInterval(() => setWidth((w) => Math.min(98, w + Math.random() * 6)), 400)
    }
    const onStop = () => {
      setWidth(100)
      setTimeout(() => {
        setVisible(false)
        setWidth(0)
        clearInterval(timer)
      }, 300)
    }

    const onGlobalStart = () => onStart()
    const onGlobalStop = () => onStop()

  window.addEventListener('global-loading-start', onGlobalStart)
  window.addEventListener('global-loading-stop', onGlobalStop)
  window.addEventListener('global-loading-blocking-start', () => setBlocking((b) => b + 1))
  window.addEventListener('global-loading-blocking-stop', () => setBlocking((b) => Math.max(0, b - 1)))

    return () => {
      clearInterval(timer)
      window.removeEventListener('global-loading-start', onGlobalStart)
      window.removeEventListener('global-loading-stop', onGlobalStop)
      window.removeEventListener('global-loading-blocking-start', () => setBlocking((b) => b + 1))
      window.removeEventListener('global-loading-blocking-stop', () => setBlocking((b) => Math.max(0, b - 1)))
    }
  }, [])

  // react to route navigation state too
  useEffect(() => {
    if (!navigation) return
    if (navigation.state === 'loading') {
      window.dispatchEvent(new Event('global-loading-start'))
    } else {
      window.dispatchEvent(new Event('global-loading-stop'))
    }
  }, [navigation?.state])

  // Do not hide while blocking operations remain
  if (!visible && blocking === 0) return null

  const barStyle = {
    position: 'fixed', left: 0, top: 0, height: 3, width: '100%', zIndex: 9999, pointerEvents: 'none'
  }
  const innerStyle = {
    height: 3,
    width: `${width}%`,
    background: 'linear-gradient(90deg,#0ea5e9,#7c3aed)',
    transition: 'width 260ms linear, opacity 200ms linear',
    opacity: blocking > 0 ? 1 : 0.95
  }

  return (
    <div style={barStyle} aria-hidden>
      <div style={innerStyle} />
    </div>
  )
}
