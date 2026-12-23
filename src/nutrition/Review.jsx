import { useState } from 'react'
import { SLOTS } from '../data/foods'
import { foodOnly, portion } from './foods'
import Icon from '../components/Icon'

export function Slots({ slot, onChange }) {
  return (
    <div className="seg fuel-slots" role="group" aria-label="Meal">
      {SLOTS.map((s) => (
        <button
          type="button"
          key={s}
          className={'seg-btn' + (slot === s ? ' is-on' : '')}
          aria-pressed={s === slot}
          onClick={() => onChange(s)}
        >
          {s}
        </button>
      ))}
    </div>
  )
}

const fields = [
  ['kcal', 'Calories'],
  ['protein', 'Protein (g)'],
  ['carbs', 'Carbs (g)'],
  ['fat', 'Fat (g)'],
]

export default function Review({ food, initialSlot, onLog, onSave, edit, combo }) {
  const [form, setForm] = useState(food)
  const [slot, setSlot] = useState(initialSlot)
  const [qty, setQty] = useState('1')
  const [weight, setWeight] = useState(null)
  const [error, setError] = useState('')
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const size = !form.serving?.includes('×') && form.serving?.match(/(\d+(?:\.\d+)?)\s*(g|ml)$/i)
  const units = size && Number(size[1])
  const amount = units && weight !== null ? Number(weight) / units : Number(qty)
  function changeServings(value) {
    setWeight(null)
    setQty(value)
  }
  const valid = amount > 0 && amount <= 100
  const base = foodOnly({ ...form, name: form.name.trim(), serving: form.serving?.trim() })
  for (const [key] of fields) base[key] = Number(form[key] || 0)
  const total = portion(base, valid ? amount : 0)
  function submit(e) {
    e.preventDefault()
    if (!base.name) return setError('Enter a food name.')
    if (
      String(form.kcal ?? '').trim() === '' ||
      fields.some(([key]) => !Number.isFinite(base[key]) || base[key] < 0 || base[key] > 10000)
    ) {
      return setError('Enter calories and use numbers between 0 and 10,000 for each value.')
    }
    if (combo || e.nativeEvent.submitter?.value === 'save') return onSave(portion(base, 1))
    if (!valid) return setError('Enter more than 0 and up to 100 servings.')
    let serving = base.serving
    if (amount !== 1) {
      serving = units
        ? Number((amount * units).toFixed(2)) + ' ' + size[2]
        : amount + ' × ' + (base.serving || '1 serving')
    }
    onLog({ ...total, serving }, slot)
  }
  return (
    <form className="review" onSubmit={submit}>
      {!combo && <Slots slot={slot} onChange={setSlot} />}
      <label>
        {combo ? 'Meal name' : 'Food'}
        <input
          className="input"
          value={form.name}
          onChange={update('name')}
          maxLength={300}
          placeholder="Turkey sandwich"
        />
      </label>
      <label>
        Reference serving
        <input
          className="input"
          value={form.serving || ''}
          onChange={(e) => {
            changeServings('1')
            update('serving')(e)
          }}
          placeholder="1 bag, 28 g"
          maxLength={180}
        />
      </label>
      <p className="field-label">Nutrition per serving</p>
      <div className="review-fields">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              className="input num"
              inputMode="decimal"
              type="number"
              min="0"
              max="10000"
              step="any"
              value={form[key] ?? ''}
              placeholder="0"
              onChange={update(key)}
            />
          </label>
        ))}
      </div>
      {food.code && <p className="food-meta">UPC / EAN {food.code} · Check values against your package.</p>}
      {!combo && (
        <>
          <div className="amount">
            <label>
              Servings
              <input
                type="number"
                inputMode="decimal"
                step="any"
                className="input"
                value={units && weight !== null ? Number(amount.toFixed(3)) : qty}
                onChange={(e) => changeServings(e.target.value)}
              />
            </label>
            {[0.5, 1, 1.5, 2].map((v) => (
              <button
                type="button"
                key={v}
                className="btn btn-ghost"
                aria-pressed={v === amount}
                onClick={() => changeServings(String(v))}
              >
                {v}×
              </button>
            ))}
          </div>
          {units > 0 && (
            <label className="by-weight">
              Or enter the amount in {size[2]}
              <input
                className="input"
                type="number"
                step="any"
                inputMode="decimal"
                value={weight ?? Number((amount * units).toFixed(2))}
                onChange={(e) => setWeight(e.target.value)}
              />
            </label>
          )}
          {valid && (
            <strong aria-live="polite" className="review-total">
              {total.kcal || 0} kcal · {total.protein || 0} g protein
            </strong>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {!combo && (
        <button className="btn btn-primary" type="submit">
          {edit ? 'Update entry' : 'Log to ' + slot.toLowerCase()}
        </button>
      )}
      {!edit && (
        <button className={'btn ' + (combo ? 'btn-primary' : 'btn-ghost')} value="save" type="submit">
          <Icon name="save" size={17} />
          {combo ? 'Save meal' : 'Save one serving to library'}
        </button>
      )}
    </form>
  )
}
