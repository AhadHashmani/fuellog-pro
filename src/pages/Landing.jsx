import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import BodyMap from '../components/BodyMap'
import { FAMILIES, FAMILY_ORDER } from '../data/muscles'
import { DAY_NAMES, muscleSets, useStore } from '../store/store'
import './Landing.css'

export const REPO_URL = 'https://github.com/AhadHashmani/fuellog-pro'

const FEATURES = [
  {
    title: 'Plan the week',
    text: 'Pick from 33 lifts, set sets, reps and load, and move sessions between days. A balance panel tells you which muscle groups are under-trained.',
  },
  {
    title: 'See the map',
    text: 'Every exercise lights up the muscles it works, front and back. Check a lift off and the map updates as you train.',
  },
  {
    title: 'Fuel to match',
    text: 'One tap logs common foods. Calories, protein, carbs and fat track against targets you set.',
  },
]

function Landing() {
  const { state } = useStore()
  const reduce = useReducedMotion()
  const [day, setDay] = useState(reduce ? 6 : -1)
  const [run, setRun] = useState(0)

  // Walk through the week one day at a time so the map fills in
  useEffect(() => {
    if (reduce) return
    let d = -1
    const id = setInterval(() => {
      d += 1
      setDay(d)
      if (d >= 6) clearInterval(id)
    }, 650)
    return () => clearInterval(id)
  }, [run, reduce])

  const sets = useMemo(() => muscleSets(state.plan.slice(0, day + 1)), [state.plan, day])

  return (
    <div className="landing">
      <header className="landing-bar">
        <span className="landing-mark">
          <span className="wordmark-plate" aria-hidden="true" />
          FuelLog
        </span>
        <nav className="landing-nav">
          <a href={REPO_URL} className="landing-link">
            Source on GitHub
          </a>
          <Link to="/app" className="btn btn-primary">
            Open the app
          </Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Train the whole map.
          </motion.h1>
          <p className="hero-lede">
            FuelLog plans your training week, lights up every muscle you work, and tracks the food that fuels it.
          </p>
          <div className="hero-actions">
            <Link to="/app" className="btn btn-primary hero-cta">
              Open your week
            </Link>
            <button className="btn btn-ghost" onClick={() => {
                setDay(-1)
                setRun((r) => r + 1)
              }}>
              Replay the week
            </button>
          </div>
          <ul className="hero-legend" aria-label="Colour key">
            {FAMILY_ORDER.map((f) => (
              <li key={f}>
                <span className="plate-dot" style={{ background: FAMILIES[f].color }} />
                {FAMILIES[f].label}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-map">
          <div className="hero-day" aria-live="polite">
            <span className="hero-day-name">{day < 0 ? 'Monday' : DAY_NAMES[Math.min(day, 6)]}</span>
            <span className="hero-days">
              {DAY_NAMES.map((d, i) => (
                <span key={d} className={'hero-tick' + (i <= day ? ' is-on' : '')} />
              ))}
            </span>
          </div>
          <BodyMap sets={sets} />
        </div>
      </section>

      <section className="features" aria-label="What FuelLog does">
        {FEATURES.map((f) => (
          <div key={f.title} className="feature">
            <h2>{f.title}</h2>
            <p className="muted">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="landing-foot muted">
        <span>Built by Ahad Hashmani with React, React Router and Framer Motion.</span>
        <span>Your data stays in this browser.</span>
      </footer>
    </div>
  )
}

export default Landing
