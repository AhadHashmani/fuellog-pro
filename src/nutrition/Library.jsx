import { lookupWorker } from './worker'
import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import { FOODS, PACKAGED } from '../data/foods'
import { foodKey, matchFoods, unique } from './foods'
import { loadSurvey, searchSurvey } from './survey'

const tabs = ['All', 'Packaged', 'Saved', 'Recent']

export function FoodRow({ food, saved, onSave, onOpen, onAdd }) {
  return (
    <div className="food-row">
      <button className="food-info" onClick={onOpen}>
        <span className="food-name">{food.name}</span>
        <span className="food-meta">
          {food.serving && food.serving + ' · '}
          {food.kcal} kcal · {food.protein} g protein
        </span>
      </button>
      <button
        className="btn-icon"
        aria-label={(saved ? 'Unsave ' : 'Save ') + food.name}
        aria-pressed={saved}
        onClick={onSave}
      >
        <Icon name={saved ? 'saved' : 'save'} size={18} />
      </button>
      <button className="btn-icon add-food" onClick={onAdd} aria-label={'Quick add ' + food.name}>
        <Icon name="plus" size={19} />
      </button>
    </div>
  )
}

export default function Library({ saved, recent, onSave, onOpen, onAdd, onCustom }) {
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(8)
  const [survey, setSurvey] = useState([])
  const [remote, setRemote] = useState({})
  const worker = useRef(null)
  const term = query.trim()
  const browse = tab === 'Packaged' && !term && limit > PACKAGED.length
  const fullSearch = browse || (['All', 'Packaged'].includes(tab) && term.length >= 2)
  const searchKey = JSON.stringify([term, limit])
  const results = remote.id === searchKey && fullSearch ? remote : {}
  useEffect(() => () => worker.current?.terminate(), [])
  useEffect(() => {
    if (!fullSearch) return
    let active = true
    const timer = setTimeout(() => {
      loadSurvey()
        .then((rows) => {
          if (active) setSurvey(rows)
        })
        .catch(() => {})
      worker.current ??= lookupWorker()
      worker.current.onmessage = ({ data }) => {
        if (active && data.id === searchKey) setRemote(data)
      }
      worker.current.onerror = () => {
        if (active) setRemote({ id: searchKey, error: true })
        worker.current?.terminate()
        worker.current = null
      }
      worker.current.postMessage({ id: searchKey, query: term, limit: limit + PACKAGED.length + 1 })
    }, 260)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [fullSearch, searchKey, term, limit])

  const quick =
    tab === 'Saved'
      ? saved
      : tab === 'Recent'
        ? recent
        : tab === 'Packaged'
          ? [...saved.filter((f) => f.code), ...PACKAGED]
          : [
              ...saved.slice(0, 4),
              ...recent.slice(0, 3),
              ...PACKAGED.slice(0, 4),
              ...FOODS,
              ...PACKAGED.slice(4),
              ...saved,
              ...recent,
            ]
  const local = matchFoods(quick, term)
  const localCodes = new Set(local.map(foodKey))
  const products = (results.foods || []).filter((f) => !localCodes.has(foodKey(f)))
  const basic = tab === 'All' && fullSearch ? searchSurvey(survey, term, limit + 1) : []
  const items = unique([...local, ...basic.slice(0, 3), ...products, ...basic.slice(3)])
  const busy = fullSearch && (!results.id || results.loading)
  const isSaved = new Set(saved.map(foodKey))

  function change(value) {
    setQuery(value)
    setLimit(8)
  }

  return (
    <div className="library">
      <div className="food-search">
        <Icon name="search" size={19} />
        <input
          type="search"
          value={query}
          aria-label="Search foods"
          placeholder={tab === 'Packaged' ? 'Brand, product or barcode' : 'Search foods, brands or barcodes'}
          onChange={(e) => change(e.target.value)}
        />
      </div>
      <div className="food-tabs" role="group" aria-label="Library">
        {tabs.map((name) => (
          <button
            key={name}
            aria-pressed={tab === name}
            onClick={() => {
              setTab(name)
              setLimit(8)
            }}
          >
            {name}
            {name === 'Saved' && saved.length ? ' (' + saved.length + ')' : ''}
          </button>
        ))}
      </div>
      {tab === 'Packaged' && <p className="food-meta">390,324 USDA products · Check servings against the label.</p>}
      {tab === 'Packaged' && !term && (
        <div className="product-filters">
          {['Chips', 'Protein bars', 'Popcorn', 'Yogurt', 'Crackers', 'Cereal'].map((value) => (
            <button key={value} onClick={() => change(value)}>
              {value}
            </button>
          ))}
        </div>
      )}
      {items.slice(0, limit).map((food) => (
        <FoodRow
          key={foodKey(food)}
          food={food}
          saved={isSaved.has(foodKey(food))}
          onSave={() => onSave(food)}
          onOpen={() => onOpen(food)}
          onAdd={() => onAdd(food)}
        />
      ))}
      <div role="status" className="food-meta">
        {busy
          ? 'Searching the USDA catalog…'
          : results.error
            ? 'Catalog unavailable. Check your connection or enter a food manually.'
            : !items.length &&
              (term
                ? 'No matches. Try a shorter name or add your own food.'
                : tab === 'Saved'
                  ? 'Tap a bookmark to save a food here.'
                  : 'Your recently logged foods will appear here.')}
      </div>
      {(items.length > limit || results.more) && (
        <button className="btn btn-ghost more-foods" onClick={() => setLimit(limit + 20)}>
          Show more
        </button>
      )}
      {term && !busy && (
        <button className="text-link" onClick={() => onCustom(term)}>
          Add a custom food
        </button>
      )}
    </div>
  )
}
