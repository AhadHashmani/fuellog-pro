import Icon from './Icon'
import './Stepper.css'

// Number input with − / + buttons
function Stepper({ label, value, onChange, step = 1, min = 0, max = 999, suffix }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, v)))
  return (
    <div className="stepper">
      <span className="field-label">{label}</span>
      <div className="stepper-row">
        <button type="button" className="stepper-btn" onClick={() => set(value - step)} aria-label={`Decrease ${label}`}>
          <Icon name="minus" size={16} />
        </button>
        <input
          className="stepper-input num"
          inputMode="decimal"
          value={value}
          aria-label={label}
          onChange={(e) => {
            const n = Number(e.target.value)
            if (!Number.isNaN(n)) set(n)
          }}
        />
        {suffix && <span className="stepper-suffix">{suffix}</span>}
        <button type="button" className="stepper-btn" onClick={() => set(value + step)} aria-label={`Increase ${label}`}>
          <Icon name="plus" size={16} />
        </button>
      </div>
    </div>
  )
}

export default Stepper
