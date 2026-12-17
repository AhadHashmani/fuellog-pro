import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MacroBars from '../components/MacroBars'
import Icon from '../components/Icon'
import Sheet from '../components/Sheet'
import Stepper from '../components/Stepper'
import { useToast } from '../components/toast-context'
import { FOODS, SLOTS } from '../data/foods'
import { useActions, useStore, useTodayMeals } from '../store/store'
import './Fuel.css'

// Pick a sensible meal slot for the current time of day
function slotForNow() {
  const h = new Date().getHours()
  if (h < 11) return 'Breakfast'
  if (h < 16) return 'Lunch'
  if (h < 21) return 'Dinner'
  return 'Snacks'
}

const EMPTY = { name: '', kcal: '', protein: '', carbs: '', fat: '' }

function Fuel() {
  const { state } = useStore()
  const meals = useTodayMeals()
  const { addMeal, removeMeal, restoreMeal, setGoals } = useActions()
  const toast = useToast()
  const [slot, setSlot] = useState(slotForNow)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [draftGoals, setDraftGoals] = useState(state.goals)

  function quickAdd(food) {
    addMeal({ ...food, slot })
    toast({ message: `Logged ${food.name} to ${slot.toLowerCase()}` })
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) return setError('Give the food a name.')
    const kcal = Number(form.kcal)
    if (!kcal || kcal <= 0) return setError('Calories must be more than 0.')
    const n = (v) => Math.max(0, Number(v) || 0)
    addMeal({ slot, name: form.name.trim(), kcal, protein: n(form.protein), carbs: n(form.carbs), fat: n(form.fat) })
    toast({ message: `Logged ${form.name.trim()} to ${slot.toLowerCase()}` })
    setForm(EMPTY)
    setError('')
  }

  function remove(meal) {
    removeMeal(meal.id)
    toast({ message: `Removed ${meal.name}`, actionLabel: 'Undo', onAction: () => restoreMeal(meal) })
  }

  return (
    <div className="fuel">
      <header className="page-head">
        <h1>Fuel</h1>
        <p className="muted">Log what you eat today and see how far you are from your targets.</p>
      </header>

      <div className="fuel-grid">
        <div className="fuel-left">
          <section className="panel" aria-labelledby="targets-title">
            <div className="panel-title">
              <h2 id="targets-title">Today against targets</h2>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setDraftGoals(state.goals)
                  setGoalsOpen(true)
                }}
              >
                Edit targets
              </button>
            </div>
            <MacroBars meals={meals} goals={state.goals} large />
          </section>

          <section className="panel" aria-labelledby="log-title">
            <div className="panel-title">
              <h2 id="log-title">Log food</h2>
            </div>

            <div className="seg fuel-slots" role="group" aria-label="Meal">
              {SLOTS.map((s) => (
                <button key={s} className={'seg-btn' + (slot === s ? ' is-on' : '')} onClick={() => setSlot(s)}>
                  {slot === s && <motion.span layoutId="slot-on" className="seg-on" />}
                  <span>{s}</span>
                </button>
              ))}
            </div>

            <p className="field-label fuel-sub">Quick add</p>
            <div className="fuel-quick">
              {FOODS.map((f) => (
                <button key={f.name} className="fuel-food" onClick={() => quickAdd(f)}>
                  <span className="fuel-food-name">{f.name}</span>
                  <span className="fuel-food-meta num">
                    {f.kcal} kcal · {f.protein} g protein
                  </span>
                </button>
              ))}
            </div>

            <form className="fuel-form" onSubmit={submit} noValidate>
              <p className="field-label fuel-sub">Something else</p>
              <div className="field fuel-form-name">
                <label htmlFor="food-name">Food</label>
                <input
                  id="food-name"
                  className="input"
                  value={form.name}
                  placeholder="Turkey sandwich"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              {[
                ['kcal', 'Calories'],
                ['protein', 'Protein g'],
                ['carbs', 'Carbs g'],
                ['fat', 'Fat g'],
              ].map(([key, label]) => (
                <div className="field" key={key}>
                  <label htmlFor={`food-${key}`}>{label}</label>
                  <input
                    id={`food-${key}`}
                    className="input num"
                    inputMode="numeric"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ))}
              <button className="btn btn-primary fuel-form-submit" type="submit">
                <Icon name="plus" size={18} />
                Log to {slot.toLowerCase()}
              </button>
              <AnimatePresence>
                {error && (
                  <motion.p
                    className="fuel-error"
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </section>
        </div>

        <section className="panel fuel-log" aria-labelledby="today-log-title">
          <div className="panel-title">
            <h2 id="today-log-title">Today’s log</h2>
          </div>
          {SLOTS.map((s) => {
            const list = meals.filter((m) => m.slot === s)
            const kcal = list.reduce((t, m) => t + m.kcal, 0)
            return (
              <div key={s} className="fuel-slot">
                <div className="fuel-slot-head">
                  <h3>{s}</h3>
                  <span className="muted num">{kcal ? `${kcal} kcal` : ''}</span>
                </div>
                {list.length === 0 ? (
                  <p className="muted fuel-slot-empty">Nothing logged.</p>
                ) : (
                  <ul className="fuel-meals">
                    <AnimatePresence initial={false}>
                      {list.map((m) => (
                        <motion.li
                          key={m.id}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="fuel-meal"
                        >
                          <div className="fuel-meal-inner">
                            <span className="fuel-meal-name">{m.name}</span>
                            <span className="muted num fuel-meal-macros">
                              {m.kcal} kcal · P {m.protein} · C {m.carbs} · F {m.fat}
                            </span>
                            <button className="btn-icon" onClick={() => remove(m)} aria-label={`Remove ${m.name}`}>
                              <Icon name="trash" size={16} />
                            </button>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>
            )
          })}
        </section>
      </div>

      <Sheet open={goalsOpen} onClose={() => setGoalsOpen(false)} title="Daily targets">
        <div className="fuel-goals">
          <Stepper label="Calories" value={draftGoals.kcal} step={50} max={6000} onChange={(v) => setDraftGoals({ ...draftGoals, kcal: v })} />
          <Stepper label="Protein" value={draftGoals.protein} step={5} max={400} suffix="g" onChange={(v) => setDraftGoals({ ...draftGoals, protein: v })} />
          <Stepper label="Carbs" value={draftGoals.carbs} step={5} max={800} suffix="g" onChange={(v) => setDraftGoals({ ...draftGoals, carbs: v })} />
          <Stepper label="Fat" value={draftGoals.fat} step={5} max={300} suffix="g" onChange={(v) => setDraftGoals({ ...draftGoals, fat: v })} />
          <button
            className="btn btn-primary fuel-goals-save"
            onClick={() => {
              setGoals(draftGoals)
              setGoalsOpen(false)
              toast({ message: 'Targets saved' })
            }}
          >
            Save targets
          </button>
        </div>
      </Sheet>
    </div>
  )
}

export default Fuel
