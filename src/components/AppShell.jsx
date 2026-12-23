import { useCallback, useEffect, useState } from 'react'
import { PickerContext } from './picker-context'
import { NavLink, Link, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon'
import ExercisePicker from './ExercisePicker'
import { todayIndex, useActions, useStore } from '../store/store'
import { useToast } from './toast-context'
import './AppShell.css'

const NAV = [
  { to: '/app', label: 'Today', icon: 'today', end: true },
  { to: '/app/plan', label: 'Plan', icon: 'plan' },
  { to: '/app/fuel', label: 'Fuel', icon: 'fuel' },
  { to: '/app/progress', label: 'Progress', icon: 'progress' },
]

function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()
  const { state } = useStore()
  const { setTheme, reset } = useActions()
  const toast = useToast()
  const [picker, setPicker] = useState({ open: false, day: todayIndex(), key: 0 })

  const openPicker = useCallback((day = todayIndex()) => setPicker((p) => ({ open: true, day, key: p.key + 1 })), [])
  const closePicker = useCallback(() => setPicker((p) => ({ ...p, open: false })), [])

  // Press N anywhere (outside a text field) to add an exercise
  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)
      if (
        !document.querySelector('[role="dialog"]') &&
        !typing &&
        !e.metaKey &&
        !e.ctrlKey &&
        e.key.toLowerCase() === 'n'
      ) {
        e.preventDefault()
        openPicker()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openPicker])

  const dark = state.theme === 'dark'

  return (
    <PickerContext.Provider value={openPicker}>
      <div className="shell">
        <aside className="rail">
          <Link to="/" className="wordmark" aria-label="FuelLog home">
            <span className="wordmark-plate" aria-hidden="true" />
            FuelLog
          </Link>

          <nav className="nav" aria-label="App">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="nav-active"
                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      />
                    )}
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="rail-footer">
            <button className="btn btn-primary rail-add" onClick={() => openPicker()}>
              <Icon name="plus" size={18} />
              Add exercise
              <kbd>N</kbd>
            </button>
            <div className="rail-tools">
              <button
                className="btn-icon"
                onClick={() => setTheme(dark ? 'light' : 'dark')}
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                <Icon name={dark ? 'sun' : 'moon'} />
              </button>
              <button
                className="btn-icon"
                onClick={() => {
                  if (
                    !window.confirm(
                      'Replace your training plan with the demo week? Your food log and targets will stay.',
                    )
                  )
                    return
                  reset()
                  toast({ message: 'Demo week restored' })
                }}
                aria-label="Restore the demo week"
                title="Restore the demo week"
              >
                <Icon name="reset" />
              </button>
            </div>
          </div>
        </aside>

        <main className="stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>

        {location.pathname.replace(/\/$/, '') !== '/app/fuel' && (
          <button className="fab" onClick={() => openPicker()} aria-label="Add exercise">
            <Icon name="plus" size={24} />
          </button>
        )}
      </div>

      <ExercisePicker key={picker.key} open={picker.open} onClose={closePicker} defaultDay={picker.day} />
    </PickerContext.Provider>
  )
}

export default AppShell
