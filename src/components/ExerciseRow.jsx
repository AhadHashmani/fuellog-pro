import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon'
import Stepper from './Stepper'
import { EXERCISE_BY_ID } from '../data/exercises'
import { FAMILIES, MUSCLES } from '../data/muscles'
import { DAY_NAMES, useActions } from '../store/store'
import { useToast } from './toast-context'
import './ExerciseRow.css'

// One planned exercise: check off, expand to edit, move to another day, or delete with undo
function ExerciseRow({ item, day, index, showMove = true }) {
  const ex = EXERCISE_BY_ID[item.exId]
  const family = MUSCLES[ex.primary[0]].family
  const color = FAMILIES[family].color
  const { toggleExercise, updateExercise, removeExercise, restoreExercise, moveExercise } = useActions()
  const toast = useToast()
  const [open, setOpen] = useState(false)

  function remove() {
    removeExercise(item.id)
    toast({
      message: `Removed ${ex.name}`,
      actionLabel: 'Undo',
      onAction: () => restoreExercise({ day, index, item }),
    })
  }

  const load = item.weight ? `${item.weight} kg` : 'Bodyweight'

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      className={'xrow' + (item.done ? ' is-done' : '')}
      style={{ '--fam': color }}
    >
      <div className="xrow-main">
        <button
          className="xrow-check"
          onClick={() => toggleExercise(item.id)}
          aria-pressed={item.done}
          aria-label={item.done ? `Mark ${ex.name} as not done` : `Mark ${ex.name} as done`}
        >
          <motion.span
            className="xrow-plate"
            initial={false}
            animate={{ scale: item.done ? 1 : 0.4, opacity: item.done ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 22 }}
          />
          <AnimatePresence>
            {item.done && (
              <motion.span
                className="xrow-tick"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Icon name="check" size={16} strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button className="xrow-body" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <span className="xrow-name">{ex.name}</span>
          <span className="xrow-meta num">
            {item.sets} × {item.reps} · {load}
          </span>
        </button>

        <span className="xrow-muscles" aria-label={`Works ${ex.primary.map((m) => MUSCLES[m].label).join(', ')}`}>
          {ex.primary.map((m) => (
            <span key={m} className="xrow-tag">
              {MUSCLES[m].label}
            </span>
          ))}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="xrow-edit"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="xrow-edit-inner">
              <Stepper label="Sets" value={item.sets} min={1} max={10} onChange={(v) => updateExercise(item.id, { sets: v })} />
              <Stepper label="Reps" value={item.reps} min={1} max={50} onChange={(v) => updateExercise(item.id, { reps: v })} />
              <Stepper
                label="Load"
                value={item.weight}
                step={2.5}
                max={500}
                suffix="kg"
                onChange={(v) => updateExercise(item.id, { weight: v })}
              />
              {showMove && (
                <div className="field">
                  <label htmlFor={`move-${item.id}`}>Day</label>
                  <select
                    id={`move-${item.id}`}
                    className="input"
                    value={day}
                    onChange={(e) => moveExercise(item.id, Number(e.target.value))}
                  >
                    {DAY_NAMES.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button className="btn btn-ghost xrow-delete" onClick={remove}>
                <Icon name="trash" size={16} />
                Remove
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

export default ExerciseRow
