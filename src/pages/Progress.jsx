import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Count from '../components/Count'
import { DAYS, dateKey, todayIndex, useStore, volume } from '../store/store'
import './Progress.css'

const shortDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

function Progress() {
  const { state } = useStore()
  const [hover, setHover] = useState(null)
  const [now] = useState(() => new Date())

  // Past weeks plus the current week (finished work only)
  const weeks = useMemo(() => {
    const doneThisWeek = state.plan.flat().filter((e) => e.done)
    const sessions = state.plan.filter((d) => d.length && d.every((e) => e.done)).length
    return [...state.history, { week: dateKey(), volume: volume(doneThisWeek), sessions, current: true }]
  }, [state.history, state.plan])

  const max = Math.max(...weeks.map((w) => w.volume)) * 1.1
  const current = weeks[weeks.length - 1]
  const last = weeks[weeks.length - 2]
  const best = Math.max(...state.history.map((w) => w.volume))

  // Training log for the heatmap: 12 columns (weeks) x 7 rows (Mon–Sun), today included
  const grid = useMemo(() => {
    const log = { ...state.streak }
    const todayDone = state.plan[todayIndex()].filter((e) => e.done).length
    if (todayDone) log[dateKey()] = todayDone
    const start = new Date(now)
    start.setDate(start.getDate() - todayIndex() - 7 * 11)
    const cells = []
    for (let i = 0; i < 84; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const key = dateKey(d)
      cells.push({ key, count: log[key] || 0, future: d > now })
    }
    return { cells, log }
  }, [state.streak, state.plan, now])

  // Consecutive training weeks with 3+ sessions
  const streakWeeks = useMemo(() => {
    let n = 0
    for (let w = 10; w >= 0; w--) {
      const slice = grid.cells.slice(w * 7, w * 7 + 7)
      if (slice.filter((c) => c.count).length >= 3) n++
      else if (w !== 11) break
    }
    return n
  }, [grid])

  const trainedDays = grid.cells.filter((c) => c.count).length
  const level = (c) => (c.count === 0 ? 0 : c.count < 4 ? 1 : c.count < 5 ? 2 : 3)

  return (
    <div className="progress">
      <header className="page-head">
        <h1>Progress</h1>
        <p className="muted">Ten weeks of training load, plus every day you showed up.</p>
      </header>

      <div className="stats">
        <div className="stat">
          <span className="stat-num">
            <Count value={current.volume} />
          </span>
          <span className="stat-label">kg moved so far this week</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            <Count value={last.volume} />
          </span>
          <span className="stat-label">kg last week</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            <Count value={best} />
          </span>
          <span className="stat-label">kg in your best week</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            <Count value={streakWeeks} />
          </span>
          <span className="stat-label">weeks in a row with 3+ sessions</span>
        </div>
      </div>

      <section className="panel" aria-labelledby="volume-title">
        <div className="panel-title">
          <h2 id="volume-title">Weekly volume</h2>
          <span className="muted num chart-readout" aria-live="polite">
            {hover != null
              ? `${weeks[hover].current ? 'This week' : 'Week of ' + shortDate(weeks[hover].week)}: ${weeks[hover].volume.toLocaleString()} kg`
              : 'Sets × reps × load, in kilograms'}
          </span>
        </div>
        <div className="chart" role="list">
          {weeks.map((w, i) => (
            <button
              key={w.week}
              role="listitem"
              className={'chart-col' + (w.current ? ' is-current' : '') + (hover === i ? ' is-hover' : '')}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${w.current ? 'This week' : 'Week of ' + shortDate(w.week)}: ${w.volume.toLocaleString()} kilograms`}
            >
              <span className="chart-bar-wrap">
                <motion.span
                  className="chart-bar"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: w.volume / max }}
                  transition={{ type: 'spring', stiffness: 110, damping: 20, delay: i * 0.04 }}
                />
              </span>
              <span className="chart-label">{w.current ? 'Now' : shortDate(w.week)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="consistency-title">
        <div className="panel-title">
          <h2 id="consistency-title">Consistency</h2>
          <span className="muted num">{trainedDays} training days in 12 weeks</span>
        </div>
        <div className="heat">
          <div className="heat-days" aria-hidden="true">
            {DAYS.map((d, i) => (
              <span key={d}>{i % 2 === 0 ? d : ''}</span>
            ))}
          </div>
          <div className="heat-grid">
            {grid.cells.map((c, i) => (
              <motion.span
                key={c.key}
                className={'heat-cell lvl-' + level(c) + (c.future ? ' is-future' : '')}
                title={`${shortDate(c.key)}: ${c.count ? c.count + ' exercises' : 'rest'}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + Math.floor(i / 7) * 0.03, duration: 0.25 }}
              />
            ))}
          </div>
        </div>
        <div className="heat-key muted" aria-hidden="true">
          Rest
          <span className="heat-cell lvl-0" />
          <span className="heat-cell lvl-1" />
          <span className="heat-cell lvl-2" />
          <span className="heat-cell lvl-3" />
          Big day
        </div>
      </section>
    </div>
  )
}

export default Progress
