import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import BodyMap from '../components/BodyMap'
import ExerciseRow from '../components/ExerciseRow'
import MacroBars from '../components/MacroBars'
import Count from '../components/Count'
import Icon from '../components/Icon'
import { useOpenPicker } from '../components/picker-context'
import { DAYS, DAY_NAMES, muscleSets, todayIndex, useStore, useLocalDay, volume } from '../store/store'
import './Today.css'

function Today() {
  const { state } = useStore()
  const openPicker = useOpenPicker()
  const day = useLocalDay()
  const meals = state.meals.filter((m) => m.date === day)
  const [mapMode, setMapMode] = useState('planned')
  const t = todayIndex()
  const session = state.plan[t]
  const done = session.filter((e) => e.done).length
  const pct = session.length ? done / session.length : 0
  const sets = muscleSets(state.plan, { doneOnly: mapMode === 'done' })
  const dateLabel = new Date(day + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' })

  return (
    <div className="today">
      <header className="today-head">
        <div>
          <p className="today-date muted">{dateLabel}</p>
          <h1 className="today-title">{DAY_NAMES[t]}</h1>
        </div>
        <Link className="btn photo-cta today-scan" to="/app/fuel?scan=meal">
          <Icon name="camera" size={19} />
          Scan meal
        </Link>
        <div className="today-summary">
          {session.length ? (
            <p>
              <strong className="num">{done}</strong> of <span className="num">{session.length}</span> exercises done ·{' '}
              <Count value={volume(session.filter((e) => e.done))} /> kg moved
            </p>
          ) : (
            <p>Rest day. Recovery counts as training.</p>
          )}
          <div className="today-progress" aria-hidden="true">
            <motion.div
              className="today-progress-fill"
              initial={false}
              animate={{ scaleX: pct }}
              transition={{ type: 'spring', stiffness: 160, damping: 26 }}
            />
          </div>
        </div>
      </header>

      <div className="today-grid">
        <section className="panel today-session" aria-labelledby="session-title">
          <div className="panel-title">
            <h2 id="session-title">Today’s session</h2>
            <button className="btn btn-ghost" onClick={() => openPicker(t)}>
              <Icon name="plus" size={16} />
              Add
            </button>
          </div>

          {session.length === 0 ? (
            <div className="today-empty">
              <p>Nothing planned for today.</p>
              <button className="btn btn-primary" onClick={() => openPicker(t)}>
                Plan a session
              </button>
            </div>
          ) : (
            <ul className="xlist">
              <AnimatePresence initial={false}>
                {session.map((item, i) => (
                  <ExerciseRow key={item.id} item={item} day={t} index={i} />
                ))}
              </AnimatePresence>
            </ul>
          )}

          <AnimatePresence>
            {session.length > 0 && done === session.length && (
              <motion.p
                className="today-finished"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                Session complete. Every muscle you hit today is lit up on the map.
              </motion.p>
            )}
          </AnimatePresence>
        </section>

        <section className="panel today-map" aria-labelledby="map-title">
          <div className="panel-title">
            <h2 id="map-title">This week’s map</h2>
            <div className="seg" role="group" aria-label="Map shows">
              {['planned', 'done'].map((m) => (
                <button key={m} className={'seg-btn' + (mapMode === m ? ' is-on' : '')} onClick={() => setMapMode(m)}>
                  {mapMode === m && <motion.span layoutId="seg-on" className="seg-on" />}
                  <span>{m === 'planned' ? 'Planned' : 'Done'}</span>
                </button>
              ))}
            </div>
          </div>
          <BodyMap sets={sets} />
        </section>

        <section className="panel today-fuel" aria-labelledby="fuel-title">
          <div className="panel-title">
            <h2 id="fuel-title">Fuel today</h2>
            <Link to="/app/fuel" className="muted">
              Log food
            </Link>
          </div>
          <MacroBars meals={meals} goals={state.goals} />
        </section>

        <section className="panel" aria-labelledby="week-title">
          <div className="panel-title">
            <h2 id="week-title">The week</h2>
            <Link to="/app/plan" className="muted">
              Open plan
            </Link>
          </div>
          <ol className="weekstrip">
            {state.plan.map((list, i) => {
              const d = list.filter((e) => e.done).length
              const status = list.length === 0 ? 'rest' : d === list.length ? 'done' : i < t ? 'missed' : 'planned'
              return (
                <li key={DAYS[i]} className={'weekstrip-day is-' + status + (i === t ? ' is-today' : '')}>
                  <span className="weekstrip-label">{DAYS[i]}</span>
                  <span className="weekstrip-plate" />
                  <span className="weekstrip-count num">{list.length ? `${d}/${list.length}` : 'Rest'}</span>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </div>
  )
}

export default Today
