import { useEffect, useRef, useState } from 'react'
import { navItems } from '../data'

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const easeOutQuart = (t) => 1 - (1 - t) ** 4

/**
 * Animates a number from 0 (on mount) or from its previous value (on change).
 * With reduced motion enabled it simply returns `target`.
 */
export function useCountUp(target, duration = 1100) {
  const animate = !prefersReducedMotion()
  const [value, setValue] = useState(animate ? 0 : target)
  const from = useRef(animate ? 0 : target)

  useEffect(() => {
    if (!animate) {
      from.current = target
      return undefined
    }
    const start = performance.now()
    const begin = from.current
    let frame
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const next = begin + (target - begin) * easeOutQuart(progress)
      from.current = next
      setValue(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [animate, target, duration])

  return animate ? value : target
}

const ROUTES = navItems.map((item) => item.id)
const DEFAULT_ROUTE = ROUTES[0]

const readHash = () => {
  const route = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(route) ? route : DEFAULT_ROUTE
}

/** Tiny hash router so the site works on GitHub Pages without server config. */
export function useHashRoute() {
  const [route, setRoute] = useState(readHash)
  useEffect(() => {
    const onHash = () => {
      setRoute(readHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export const navigate = (route) => {
  window.location.hash = route === DEFAULT_ROUTE ? '/' : `/${route}`
}

/** Layout size (unaffected by CSS zoom) of an element. */
export function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width: Math.round(width), height: Math.round(height) })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size]
}

/** Closes a popover when clicking outside of it or pressing Escape. */
export function useDismiss(open, onClose) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose()
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])
  return ref
}
