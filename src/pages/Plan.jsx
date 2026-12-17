import { AnimatePresence, motion } from 'framer-motion'
import ExerciseRow from '../components/ExerciseRow'
import Icon from '../components/Icon'
import { useOpenPicker } from '../components/picker-context'
import { FAMILIES, FAMILY_ORDER, WEEKLY_SET_TARGET } from '../data/muscles'
import { DAY_NAMES, familySets, todayIndex, useStore, volume } from '../store/store'
import './Plan.css'

const SCALE_MAX = 30 // sets shown across the full bar

function Plan() {
  const { state } = useStore()
  const openPicker = useOpenPicker()
  const t = todayIndex()
  const fam = familySets(state.plan)
  const totalSets = state.plan.flat().reduce((s, e) => s + e.sets, 0)

  return (
    <div className="plan">
      <header className="page-head">
        <h1>Weekly plan</h1>
        <p className="muted">
          <span className="num">{totalSets}</span> working sets across{' '}
          <span className="num">{state.plan.filter((d) => d.length).length}</span> training days. Tap an exercise to change
          it or move it to another day.
        </p>
      </header>

      <div className="plan-grid">
        <div className="plan-days">
          {state.plan.map((list, day) => (
            <section key={day} className={'plan-day' + (day === t ? ' is-today' : '')} aria-labelledby={`day-${day}`}>
              <header className="plan-day-head">
                <h2 id={`day-${day}`}>
                  {DAY_NAMES[day]}
                  {day === t && <span className="plan-today">Today</span>}
                </h2>
                <span className="plan-day-stats muted num">
                  {list.length ? `${list.reduce((s, e) => s + e.sets, 0)} sets · ${volume(list).toLocaleString()} kg` : 'Rest'}
                </span>
                <button className="btn-icon" onClick={() => openPicker(day)} aria-label={`Add exercise to ${DAY_NAMES[day]}`}>
                  <Icon name="plus" />
                </button>
              </header>
              {list.length === 0 ? (
                <button className="plan-rest" onClick={() => openPicker(day)}>
                  Rest day. Add an exercise to train.
                </button>
              ) : (
                <ul className="xlist">
                  <AnimatePresence initial={false}>
                    {list.map((item, i) => (
                      <ExerciseRow key={item.id} item={item} day={day} index={i} />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="panel plan-balance" aria-labelledby="balance-title">
          <h2 id="balance-title">Weekly balance</h2>
          <p className="muted plan-balance-note">
            Most lifters grow well with {WEEKLY_SET_TARGET.min}–{WEEKLY_SET_TARGET.max} sets per muscle group each week. The
            shaded band marks that range.
          </p>
          <ul className="balance">
            {FAMILY_ORDER.map((f) => {
              const sets = fam[f] || 0
              const status =
                sets < WEEKLY_SET_TARGET.min ? 'Under' : sets > WEEKLY_SET_TARGET.max ? 'Over' : 'On target'
              return (
                <li key={f} className="balance-row">
                  <span className="balance-name">
                    <span className="plate-dot" style={{ background: FAMILIES[f].color }} />
                    {FAMILIES[f].label}
                  </span>
                  <span className={'balance-status is-' + status.replace(' ', '-').toLowerCase()}>
                    <span className="num">{Math.round(sets)}</span> sets · {status}
                  </span>
                  <div className="balance-track" aria-hidden="true">
                    <span
                      className="balance-band"
                      style={{
                        left: `${(WEEKLY_SET_TARGET.min / SCALE_MAX) * 100}%`,
                        width: `${((WEEKLY_SET_TARGET.max - WEEKLY_SET_TARGET.min) / SCALE_MAX) * 100}%`,
                      }}
                    />
                    <motion.span
                      className="balance-fill"
                      style={{ background: FAMILIES[f].color }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(1, sets / SCALE_MAX) }}
                      transition={{ type: 'spring', stiffness: 140, damping: 24 }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </aside>
      </div>
    </div>
  )
}

export default Plan
