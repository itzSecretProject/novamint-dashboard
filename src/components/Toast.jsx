import { useEffect } from 'react'
import { useStore } from '../store/context'

const VISIBLE_MS = 2800

export function Toast() {
  const { state, actions } = useStore()
  const { toast } = state

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => actions.dismissToast(toast.id), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [toast, actions])

  if (!toast) return null

  return (
    <div className="toast" role="status" key={toast.id}>
      <span className="toast__dot" />
      {toast.text}
    </div>
  )
}
