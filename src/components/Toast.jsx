import { useCallback, useRef, useState } from 'react'
import { ToastContext } from './toast-context'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon'
import './Toast.css'

// show({ message, actionLabel, onAction }) shows a toast for 5 seconds
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const show = useCallback((next) => {
    clearTimeout(timer.current)
    setToast({ ...next, key: Date.now() })
    timer.current = setTimeout(() => setToast(null), 5000)
  }, [])

  const dismiss = () => {
    clearTimeout(timer.current)
    setToast(null)
  }

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.key}
              className="toast"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            >
              <span>{toast.message}</span>
              {toast.actionLabel && (
                <button
                  className="toast-action"
                  onClick={() => {
                    toast.onAction()
                    dismiss()
                  }}
                >
                  <Icon name="undo" size={16} />
                  {toast.actionLabel}
                </button>
              )}
              <button className="toast-close" onClick={dismiss} aria-label="Dismiss">
                <Icon name="x" size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
