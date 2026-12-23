import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon'
import './Sheet.css'

// Modal that slides up from the bottom on phones and scales in on desktop
function Sheet({ open, onClose, title, children }) {
  const panelRef = useRef(null)

  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const lastFocus = document.activeElement
    const frame = requestAnimationFrame(() => {
      if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus()
    })
    const onKey = (e) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const panel = panelRef.current
      const controls = [...panel.querySelectorAll('button, input, select, a[href]')].filter(
        (el) => !el.disabled && el.offsetWidth,
      )
      const first = controls[0],
        last = controls.at(-1)
      if (e.shiftKey && [first, panel].includes(document.activeElement)) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      lastFocus?.focus?.()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <div className="sheet-root">
          <motion.div
            className="sheet-backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          >
            <header className="sheet-header">
              <h2>{title}</h2>
              <button className="btn-icon" onClick={onClose} aria-label="Close">
                <Icon name="x" />
              </button>
            </header>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default Sheet
