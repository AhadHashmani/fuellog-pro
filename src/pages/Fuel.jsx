import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import Sheet from '../components/Sheet'
import Stepper from '../components/Stepper'
import { useToast } from '../components/toast-context'
import { FOODS, PACKAGED, SLOTS } from '../data/foods'
import { dateKey, mealTotals, useActions, useLocalDay, useStore } from '../store/store'
import { foodKey, foodOnly, portion, proteinPick, unique } from '../nutrition/foods'
import Library from '../nutrition/Library'
import Review, { Slots } from '../nutrition/Review'
import Scan from '../nutrition/Scan'
import './Fuel.css'

function slotForNow() {
  const h = new Date().getHours()
  return h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snacks'
}

const metrics = [
  ['kcal', 'Calories', 50, 6000],
  ['protein', 'Protein', 5, 400],
  ['carbs', 'Carbs', 5, 800],
  ['fat', 'Fat', 5, 300],
]
const fraction = (value, target) => Math.min(value / Math.max(target, 1), 1)
function shifted(day, offset) {
  const d = new Date(day + 'T12:00:00')
  d.setDate(d.getDate() + offset)
  return dateKey(d)
}

function Summary({ totals, goals, onEdit, date, today, select }) {
  const left = goals.kcal - totals.kcal
  return (
    <section className="fuel-summary" aria-label="Daily nutrition">
      <div className="energy">
        <div className="energy-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="54" />
            <circle
              cx="60"
              cy="60"
              r="54"
              pathLength="100"
              strokeDasharray={100 * fraction(totals.kcal, goals.kcal) + ' 100'}
              style={{ stroke: left < 0 ? '#ff8f76' : 'var(--lime)' }}
            />
          </svg>
          <strong>{Math.abs(Math.round(left)).toLocaleString()}</strong>
          <span>kcal {left >= 0 ? 'left' : 'over'}</span>
        </div>
        <div>
          <p className="fuel-caption">Calories</p>
          <p className="energy-value">
            {totals.kcal.toLocaleString()} <span>/ {goals.kcal.toLocaleString()}</span>
          </p>
          <button className="edit-targets" onClick={onEdit}>
            <Icon name="edit" size={14} />
            Edit targets
          </button>
        </div>
      </div>
      <div className="fuel-tracks">
        {metrics.slice(1).map(([key, label]) => (
          <div key={key}>
            <div>
              <strong>{label}</strong>
              <span className="num">
                {Math.round(totals[key])} / {goals[key]} g
              </span>
            </div>
            <div className={'track ' + key}>
              <div style={{ width: 100 * fraction(totals[key], goals[key]) + '%' }} />
            </div>
          </div>
        ))}
      </div>
      <div className="fuel-week">
        <p className="fuel-caption">Last 7 days</p>
        <Week date={date} today={today} select={select} target={goals.protein} />
      </div>
    </section>
  )
}

function Week({ date, today, select, target }) {
  const { state } = useStore()
  return (
    <div className="mini-week">
      {Array.from({ length: 7 }, (_, i) => {
        const day = shifted(today, i - 6)
        const logged = state.meals.filter((m) => m.date === day)
        const value = Math.round(mealTotals(logged).protein)
        const description = day + ' · ' + (logged.length ? value + ' g protein' : 'No entries')
        return (
          <button
            key={day}
            aria-label={description}
            title={description}
            aria-pressed={day === date}
            onClick={() => select(day)}
          >
            <span>
              <i style={{ height: 100 * fraction(value, target) + '%' }} />
            </span>
            {new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}
          </button>
        )
      })}
      <p>Protein vs. target</p>
    </div>
  )
}

const titles = {
  photo: 'Scan a meal',
  barcode: 'Scan a barcode',
  manual: 'Add food',
  details: 'Adjust serving',
  edit: 'Edit entry',
  combo: 'Save this meal',
  goals: 'Daily targets',
}

export default function Fuel() {
  const { state } = useStore()
  const { addMeal, editMeal, removeMeal, restoreMeal, setSavedFoods, setGoals } = useActions()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [slot, setSlot] = useState(slotForNow)
  const [dialog, setDialog] = useState(() => (params.get('scan') === 'meal' ? { type: 'photo' } : {}))
  const [draft, setDraft] = useState(state.goals)
  const today = useLocalDay()
  const [past, setPast] = useState(null)
  const date = past || today
  const select = (key) => setPast(key === today ? null : key)
  const meals = state.meals.filter((m) => m.date === date)
  const totals = mealTotals(meals)
  const saved = state.savedFoods
  const recent = unique([...state.meals].reverse().map(foodOnly))
  const pick = proteinPick(unique([...saved, ...recent, ...FOODS, ...PACKAGED]), state.goals, totals)
  const dateLabel = new Date(date + 'T12:00:00').toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const open = (type, food) => setDialog({ type, food })
  function close() {
    setDialog({})
    if (params.has('scan')) setParams({}, { replace: true })
  }

  function save(food, toggle = false) {
    const others = saved.filter((item) => foodKey(item) !== foodKey(food))
    const removing = toggle && others.length !== saved.length
    setSavedFoods(removing ? others : [foodOnly(food), ...others])
    toast({ message: removing ? 'Removed from saved foods' : 'Saved to your library' })
    if (!toggle) close()
  }

  function log(food, mealSlot = slot) {
    const entry = { ...foodOnly(food), slot: mealSlot, date }
    if (dialog.type === 'edit') {
      editMeal({ ...entry, id: dialog.food.id })
      toast({ message: 'Entry updated', actionLabel: 'Undo', onAction: () => editMeal(dialog.food) })
    } else {
      const id = crypto.randomUUID()
      addMeal({ ...entry, id })
      toast({ message: 'Added to ' + mealSlot.toLowerCase(), actionLabel: 'Undo', onAction: () => removeMeal(id) })
    }
    setSlot(mealSlot)
    close()
  }

  function remove(meal) {
    removeMeal(meal.id)
    toast({ message: 'Entry removed', actionLabel: 'Undo', onAction: () => restoreMeal(meal) })
  }

  const review = { initialSlot: dialog.food?.slot || slot, onLog: log, onSave: save }
  return (
    <div className="fuel">
      <header className="fuel-head">
        <h1>Fuel</h1>
        <div className="fuel-date">
          <button className="btn-icon" aria-label="Previous day" onClick={() => select(shifted(date, -1))}>
            <Icon name="previous" size={17} />
          </button>
          <label>
            <Icon name="today" size={16} />
            {date === today ? 'Today' : dateLabel}
            <input
              type="date"
              aria-label="Log date"
              value={date}
              max={today}
              onChange={(e) => {
                if (e.target.value && e.target.value <= today) select(e.target.value)
              }}
            />
          </label>
          <button
            className="btn-icon"
            aria-label="Next day"
            disabled={date >= today}
            onClick={() => select(shifted(date, 1))}
          >
            <Icon name="next" size={17} />
          </button>
        </div>
      </header>
      <Summary
        date={date}
        today={today}
        select={select}
        goals={state.goals}
        totals={totals}
        onEdit={() => {
          setDraft(state.goals)
          open('goals')
        }}
      />
      <div className="fuel-grid">
        <section className="panel food-panel">
          <div className="panel-title">
            <h2>Log food</h2>
            <Slots slot={slot} onChange={setSlot} />
          </div>
          <div className="food-actions">
            <button className="btn photo-cta" onClick={() => open('photo')}>
              <Icon name="camera" />
              Scan meal
            </button>
            <button className="btn btn-ghost" onClick={() => open('barcode')}>
              <Icon name="barcode" />
              Barcode
            </button>
            <button className="btn btn-ghost" onClick={() => open('manual', { name: '' })}>
              <Icon name="plus" />
              Manual
            </button>
          </div>
          <Library
            saved={saved}
            recent={recent}
            onSave={(food) => save(food, true)}
            onOpen={(food) => open('details', food)}
            onAdd={log}
            onCustom={(name) => open('manual', { name })}
          />
        </section>
        <div className="diary">
          <section className="panel">
            <div className="panel-title">
              <h2>{date === today ? 'Today’s log' : dateLabel}</h2>
              <span className="muted num">{totals.kcal} kcal</span>
            </div>
            {SLOTS.map((s) => {
              const list = meals.filter((m) => m.slot === s)
              const amount = mealTotals(list)
              return (
                <div key={s} className="meal-group">
                  <div className="meal-label">
                    <h3>{s}</h3>
                    {!!list.length && <span className="food-meta">{amount.kcal} kcal</span>}
                    <button
                      className="btn-icon"
                      aria-label={'Add to ' + s}
                      onClick={() => {
                        setSlot(s)
                        document.querySelector('.food-panel').scrollIntoView({ block: 'nearest' })
                        document.querySelector('.food-search input')?.focus()
                      }}
                    >
                      <Icon name="plus" size={17} />
                    </button>
                  </div>
                  {list.map((meal) => (
                    <div className="food-row" key={meal.id}>
                      <button className="food-info" onClick={() => open('edit', meal)}>
                        <span className="food-name">{meal.name}</span>
                        <span className="food-meta">
                          {meal.serving && meal.serving + ' · '}
                          {meal.kcal} kcal · {meal.protein} g protein
                        </span>
                      </button>
                      <button className="btn-icon" aria-label={'Remove ' + meal.name} onClick={() => remove(meal)}>
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  ))}
                  {list.length > 1 && (
                    <button
                      className="text-link"
                      onClick={() =>
                        open('combo', {
                          ...portion(amount, 1),
                          name: 'My ' + s.toLowerCase(),
                          serving: '1 meal · ' + list.length + ' items',
                        })
                      }
                    >
                      <Icon name="save" size={15} /> Save {s.toLowerCase()} as one food
                    </button>
                  )}
                </div>
              )
            })}
            <p className="food-meta diary-note">
              {meals.length
                ? 'Tap an entry to edit its portion or move it to another meal.'
                : 'Choose a meal and tap + next to any food to log one serving.'}
            </p>
          </section>
          {pick && (
            <section className="panel pick">
              <div className="pick-tag">
                <Icon name="bolt" size={17} />
                Protein pick
              </div>
              <h3>{pick.name}</h3>
              <p className="muted">
                One serving adds {pick.protein} g of protein and fits your remaining {state.goals.kcal - totals.kcal}{' '}
                kcal.
              </p>
              <button className="btn btn-ghost" onClick={() => open('details', pick)}>
                Review serving · {pick.kcal} kcal <Icon name="move" size={17} />
              </button>
            </section>
          )}
        </div>
      </div>
      <footer className="food-meta">
        Food data from <a href="https://fdc.nal.usda.gov/download-datasets/">USDA FoodData Central</a>. Portions and
        nutrition are estimates. Saved on this browser.
      </footer>
      <Sheet open={!!dialog.type} onClose={close} title={titles[dialog.type]}>
        {dialog.type === 'goals' && (
          <div className="fuel-goals">
            {metrics.map(([key, label, step, max]) => (
              <Stepper
                key={key}
                label={label}
                value={draft[key]}
                step={step}
                min={0}
                max={max}
                suffix={key === 'kcal' ? '' : 'g'}
                onChange={(v) => setDraft({ ...draft, [key]: v })}
              />
            ))}
            <button
              className="btn btn-primary"
              disabled={!draft.kcal}
              onClick={() => {
                setGoals(draft)
                close()
                toast({ message: 'Targets saved' })
              }}
            >
              Save targets
            </button>
          </div>
        )}
        {['photo', 'barcode'].includes(dialog.type) && (
          <Scan
            barcode={dialog.type === 'barcode'}
            saved={saved}
            onManual={(food) => open('manual', food)}
            {...review}
          />
        )}
        {dialog.food && (
          <Review food={dialog.food} edit={dialog.type === 'edit'} combo={dialog.type === 'combo'} {...review} />
        )}
      </Sheet>
    </div>
  )
}
