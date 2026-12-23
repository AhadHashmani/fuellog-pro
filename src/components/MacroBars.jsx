import { motion } from 'framer-motion'
import Count from './Count'
import { mealTotals } from '../store/store'
import './MacroBars.css'

const MACROS = [
  { key: 'protein', label: 'Protein', color: 'var(--plate-red)' },
  { key: 'carbs', label: 'Carbs', color: 'var(--plate-yellow)' },
  { key: 'fat', label: 'Fat', color: 'var(--plate-blue)' },
]

// Calories left as the headline number, then one bar per macro
function MacroBars({ meals, goals, large = false }) {
  const t = mealTotals(meals)
  const left = goals.kcal - t.kcal
  const kcalPct = Math.min(1, t.kcal / Math.max(goals.kcal, 1))

  return (
    <div className={'macros' + (large ? ' macros--large' : '')}>
      <div className="macros-kcal">
        <span className="macros-kcal-num">
          <Count value={Math.abs(left)} />
        </span>
        <span className="muted">{left >= 0 ? 'kcal left' : 'kcal over'} of {goals.kcal.toLocaleString()}</span>
      </div>
      <div className="macros-track macros-track--kcal" aria-hidden="true">
        <motion.span
          className="macros-fill"
          style={{ background: left >= 0 ? 'var(--ink)' : 'var(--plate-red)' }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: kcalPct }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>

      <dl className="macros-list">
        {MACROS.map((m) => {
          const pct = Math.min(1, t[m.key] / Math.max(goals[m.key], 1))
          return (
            <div key={m.key} className="macros-row">
              <dt>{m.label}</dt>
              <dd className="num">
                {Math.round(t[m.key])} / {goals[m.key]} g
              </dd>
              <div className="macros-track" aria-hidden="true">
                <motion.span
                  className="macros-fill"
                  style={{ background: m.color }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: pct }}
                  transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.05 }}
                />
              </div>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

export default MacroBars
