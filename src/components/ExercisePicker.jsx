import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sheet from './Sheet'
import Stepper from './Stepper'
import Icon from './Icon'
import { EXERCISES } from '../data/exercises'
import { FAMILIES, FAMILY_ORDER, MUSCLES } from '../data/muscles'
import { DAY_NAMES, useActions } from '../store/store'
import { useToast } from './toast-context'
import './ExercisePicker.css'

const familyOf = (ex) => MUSCLES[ex.primary[0]].family

// A fresh instance mounts each time the sheet opens (see AppShell).
// Two steps: choose an exercise, then set sets / reps / load and the day
function ExercisePicker({ open, onClose, defaultDay }) {
  const { addExercise } = useActions()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [family, setFamily] = useState('all')
  const [chosen, setChosen] = useState(null)
  const [sets, setSets] = useState(3)
  const [reps, setReps] = useState(10)
  const [weight, setWeight] = useState(20)
  const [day, setDay] = useState(defaultDay)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXERCISES.filter((ex) => {
      const inFamily = family === 'all' || [...ex.primary].some((m) => MUSCLES[m].family === family)
      const matches = !q || ex.name.toLowerCase().includes(q) || ex.primary.some((m) => MUSCLES[m].label.toLowerCase().includes(q))
      return inFamily && matches
    })
  }, [query, family])

  function choose(ex) {
    setChosen(ex)
    setSets(3)
    setReps(ex.kit === 'Bodyweight' ? 12 : 8)
    setWeight(ex.kit === 'Bodyweight' ? 0 : 20)
  }

  function save() {
    addExercise({ day, exId: chosen.id, sets, reps, weight })
    toast({ message: `Added ${chosen.name} to ${DAY_NAMES[day]}` })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={chosen ? chosen.name : 'Add an exercise'}>
      <AnimatePresence mode="wait" initial={false}>
        {!chosen ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
          >
            <label className="picker-search">
              <Icon name="search" size={18} />
              <span className="visually-hidden">Search exercises</span>
              <input
                autoFocus
                className="picker-search-input"
                placeholder="Search by exercise or muscle"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <div className="picker-chips" role="group" aria-label="Filter by muscle group">
              <button className={'chip' + (family === 'all' ? ' is-on' : '')} onClick={() => setFamily('all')}>
                All
              </button>
              {FAMILY_ORDER.map((f) => (
                <button key={f} className={'chip' + (family === f ? ' is-on' : '')} onClick={() => setFamily(f)}>
                  <span className="plate-dot" style={{ background: FAMILIES[f].color }} />
                  {FAMILIES[f].label}
                </button>
              ))}
            </div>

            {results.length === 0 ? (
              <p className="picker-empty muted">No exercises match “{query}”. Try a muscle name like “glutes”.</p>
            ) : (
              <ul className="picker-list">
                {results.map((ex) => (
                  <li key={ex.id}>
                    <button className="picker-item" onClick={() => choose(ex)}>
                      <span className="plate-dot" style={{ background: FAMILIES[familyOf(ex)].color }} />
                      <span className="picker-item-name">{ex.name}</span>
                      <span className="picker-item-meta">
                        {ex.primary.map((m) => MUSCLES[m].label).join(', ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="config"
            className="picker-config"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.18 }}
          >
            <p className="muted">
              Works {chosen.primary.map((m) => MUSCLES[m].label.toLowerCase()).join(' and ')}
              {chosen.secondary.length > 0 &&
                `, with help from ${chosen.secondary.map((m) => MUSCLES[m].label.toLowerCase()).join(' and ')}`}
              . {chosen.kit}.
            </p>

            <div className="picker-steppers">
              <Stepper label="Sets" value={sets} onChange={setSets} min={1} max={10} />
              <Stepper label="Reps" value={reps} onChange={setReps} min={1} max={50} />
              <Stepper label="Load" value={weight} onChange={setWeight} step={2.5} max={500} suffix="kg" />
            </div>

            <div className="field">
              <label htmlFor="picker-day">Day</label>
              <select id="picker-day" className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                {DAY_NAMES.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="picker-actions">
              <button className="btn btn-ghost" onClick={() => setChosen(null)}>
                Back to list
              </button>
              <button className="btn btn-primary" onClick={save}>
                <Icon name="plus" size={18} />
                Add to {DAY_NAMES[day]}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  )
}

export default ExercisePicker
