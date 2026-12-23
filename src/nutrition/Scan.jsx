import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import { loadSurvey, searchSurvey, suggestions } from './survey'
import { lookupWorker } from './worker'
import Review from './Review'

async function readImage(file, barcode) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    const ratio = Math.min(1, (barcode ? 1800 : 768) / Math.max(img.width, img.height))
    canvas.width = Math.max(1, Math.round(img.width * ratio))
    canvas.height = Math.max(1, Math.round(img.height * ratio))
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function Scan({ barcode, saved, onManual, ...review }) {
  const camera = useRef(null)
  const upload = useRef(null)
  const worker = useRef(null)
  const [preview, setPreview] = useState('')
  const [code, setCode] = useState('')
  const [choices, setChoices] = useState([])
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [rows, setRows] = useState([])
  const [query, setQuery] = useState('')
  const [labels, setLabels] = useState([])
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      worker.current?.terminate()
    }
  }, [])

  function lookup(value) {
    setSelected(null)
    setCode(value)
    setError('')
    setBusy('')
    if (!/^(\d{8}|\d{12,14})$/.test(value)) return setError('Enter the 8, 12, 13 or 14 digits on the package.')
    const known = saved.find((row) => Number(row.code) === Number(value))
    if (known) return setSelected(known)
    setBusy('Looking up the barcode…')
    worker.current ??= lookupWorker()
    worker.current.onmessage = ({ data }) => {
      setBusy('')
      if (data.error) return setError('Catalog unavailable. Check your connection or enter the label below.')
      if (data.foods.length) setSelected(data.foods[0])
      else setError('No product found. Enter the label and save it for your next scan.')
    }
    worker.current.onerror = () => {
      setBusy('')
      setError('Barcode lookup unavailable. Enter the label manually.')
    }
    worker.current.postMessage({ query: value })
  }

  async function analyze(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setSelected(null)
    setChoices([])
    setLabels([])
    setQuery('')
    setPreview('')
    setError('')
    setCode('')
    setBusy('Reading your photo…')
    let canvas
    try {
      canvas = await readImage(file, barcode)
    } catch {
      setBusy('')
      return setError('This image couldn’t be opened. Try a JPEG or PNG.')
    }
    if (!active.current) return
    setPreview(canvas.toDataURL('image/jpeg', 0.72))
    if (barcode) {
      try {
        const { decode } = await import('./barcode')
        if (active.current) lookup(decode(canvas))
      } catch {
        setBusy('')
        setError('Couldn’t read the bars. Try a closer, straight-on photo or enter the digits.')
      }
      return
    }
    setBusy('Identifying food on your device. The first scan downloads about 37 MB…')
    try {
      const [{ identify }, survey] = await Promise.all([import('./vision'), loadSurvey()])
      setRows(survey)
      if (!active.current) return
      const names = await identify(canvas)
      const matches = suggestions(survey, names)
      setLabels(names)
      setChoices(matches)
      setSelected(matches[0])
      if (!matches.length)
        setError(
          names.length
            ? 'No close nutrition match for “' + names[0] + '”. Search for a similar food.'
            : 'No clear food match. Try a closer shot of one dish or search below.',
        )
    } catch {
      setError('Photo analysis couldn’t start. Check your connection and browser support, or add the food manually.')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="scan">
      {preview && <img className="scan-preview" src={preview} alt="Your selected photo" />}
      <p className="muted">
        {barcode
          ? 'Center the full barcode with the bars upright. Leave space on both sides.'
          : 'Fill the frame with one dish. The photo stays on this device and is discarded after review.'}
      </p>
      <div className="capture">
        <input hidden ref={camera} type="file" accept="image/*" capture="environment" onChange={analyze} />
        <input hidden ref={upload} type="file" accept="image/*" onChange={analyze} />
        <button className="btn btn-primary" disabled={!!busy} onClick={() => camera.current.click()}>
          <Icon name="camera" size={18} />
          Take photo
        </button>
        <button className="btn btn-ghost" disabled={!!busy} onClick={() => upload.current.click()}>
          <Icon name="image" size={18} />
          Upload
        </button>
      </div>
      {barcode && (
        <form
          className="code-search"
          onSubmit={(e) => {
            e.preventDefault()
            lookup(code.trim())
          }}
        >
          <input
            className="input"
            disabled={!!busy}
            aria-label="Barcode number"
            placeholder="UPC or EAN"
            inputMode="numeric"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setSelected(null)
              setError('')
            }}
          />
          <button className="btn btn-ghost" disabled={!!busy}>
            Look up
          </button>
        </form>
      )}
      {busy && (
        <p role="status" className="scan-busy">
          {busy}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {!barcode && preview && !busy && rows.length > 0 && (
        <>
          {!!choices.length && (
            <>
              <p className="field-label">Possible matches · USDA estimates</p>
              {choices.map((food) => (
                <button
                  key={food.name}
                  className="candidate"
                  aria-pressed={selected === food}
                  onClick={() => {
                    setSelected(food)
                    setQuery('')
                  }}
                >
                  <strong>{food.name}</strong>
                  <span>
                    {food.serving} · {food.kcal} kcal · {food.protein} g protein
                  </span>
                </button>
              ))}
            </>
          )}
          <input
            type="search"
            className="input"
            aria-label="Find another food"
            placeholder="Find another food"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query &&
            searchSurvey(rows, query, 5).map((f, i) => (
              <button
                className="candidate"
                key={i}
                onClick={() => {
                  setQuery('')
                  setSelected(f)
                  setError('')
                }}
              >
                {f.name} · {f.serving}
              </button>
            ))}
          {selected && (
            <p className="food-meta">
              Check the food and portion. A photo can’t measure weight or account for hidden ingredients.
            </p>
          )}
        </>
      )}
      {selected && <Review key={selected.name + selected.serving} food={selected} {...review} />}
      {!busy && (
        <button
          className="text-link"
          onClick={() =>
            onManual({ name: labels[0] || '', code: /^([0-9]{8}|[0-9]{12,14})$/.test(code) ? code : undefined })
          }
        >
          Enter manually
        </button>
      )}
    </div>
  )
}
