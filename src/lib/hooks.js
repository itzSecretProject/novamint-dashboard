import { useEffect, useRef, useState } from 'react'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Animates a number from 0 (on mount) or from its previous value (on change). */
export function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(() => (reducedMotion() ? target : 0))
  const from = useRef(reducedMotion() ? target : 0)

  useEffect(() => {
    if (reducedMotion()) {
      from.current = target
      setValue(target)
      return undefined
    }
    const start = performance.now()
    const begin = from.current
    let raf
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 4)
      const v = begin + (target - begin) * eased
      from.current = v
      setValue(v)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return value
}

const ROUTES = ['home', 'analytics', 'transactions', 'payment', 'plan', 'cards']

const readHash = () => {
  const r = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(r) ? r : 'home'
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
  window.location.hash = route === 'home' ? '/' : `/${route}`
}

/** Layout size (unaffected by CSS zoom) of an element. */
export function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width: Math.round(width), height: Math.round(height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

/** Closes a popover when clicking outside of it or pressing Escape. */
export function useDismiss(open, onClose) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  return ref
}
