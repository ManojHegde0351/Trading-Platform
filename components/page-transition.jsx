"use client"

import { useEffect, useRef } from 'react'

export default function PageTransition({ children }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.classList.add('page-transition-enter')
    requestAnimationFrame(() => {
      el.classList.add('page-transition-enter-active')
    })
    return () => {
      // cleanup classes
      try { el.classList.remove('page-transition-enter', 'page-transition-enter-active') } catch (e) {}
    }
  }, [])

  return (
    <div ref={ref} className="page-transition">
      {children}
    </div>
  )
}
