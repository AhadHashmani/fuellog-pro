import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import test from 'node:test'
import assert from 'node:assert/strict'
import { PACKAGED } from '../src/data/foods.js'
import { foodOnly, parseProduct, portion, proteinPick, unique } from '../src/nutrition/foods.js'
import { parseSurvey, searchSurvey, suggestions } from '../src/nutrition/survey.js'
import { dateKey, load, mealTotals, reducer } from '../src/store/store.js'

const survey = parseSurvey(readFileSync('public/catalog/survey.tsv', 'utf8'))

test('visual labels resolve to a specific serving and duplicate pizza styles collapse', () => {
  const foods = suggestions(survey, ['pizza', 'Neapolitan pizza', 'banana'])
  assert.equal(foods.length, 2)
  assert.equal(foods[0].serving, '1 slice · 119 g')
  assert.equal(foods[0].kcal, 317)
  assert.equal(foods[0].protein, 13.6)
  assert.equal(foods[1].name, 'Banana, raw')
  assert.deepEqual(suggestions(survey, ['not a food']), [])
  assert.equal(searchSurvey(survey, 'apple raw')[0].name, 'Apple, raw')
})

test('every product is in its barcode shard and the instant shelf matches USDA', () => {
  let total = 0
  const found = new Map()
  const codes = new Set(PACKAGED.map((item) => item.code))
  for (let index = 0; index < 32; index++) {
    const chunk = gunzipSync(readFileSync('public/catalog/usda-' + index + '.gz')).toString()
    for (const line of chunk.trim().split('\n')) {
      const item = parseProduct(line)
      assert.equal(Number(item.code) % 32, index)
      assert.ok([item.protein, item.kcal, item.carbs, item.fat].every((v) => Number.isFinite(v) && v >= 0))
      if (codes.has(item.code)) found.set(item.code, item)
      total++
    }
  }
  assert.equal(total, 390324)
  for (const item of PACKAGED) assert.deepEqual({ ...found.get(item.code), name: item.name }, item)
})

test('portions scale and repeated UPCs are unique with or without leading zeros', () => {
  const food = PACKAGED[0]
  assert.deepEqual(portion(food, 0.5), { ...food, kcal: 75, protein: 1, carbs: 9, fat: 4 })
  assert.equal(unique([food, { ...food, code: '00' + food.code }]).length, 1)
  assert.equal(foodOnly({ ...food, id: 'old', date: '2026-01-01' }).id, undefined)
})

test('protein picks stay inside the available calories and stop at the target', () => {
  const goals = { kcal: 500, protein: 40 }
  const totals = { kcal: 350, protein: 10 }
  assert.equal(proteinPick(PACKAGED, goals, totals).protein, 30)
  assert.equal(proteinPick(PACKAGED, goals, { ...totals, kcal: 490 }), undefined)
  assert.equal(proteinPick(PACKAGED, goals, goals), null)
})

test('a local evening stays on the same calendar day', () => {
  const original = process.env.TZ
  try {
    process.env.TZ = 'America/Chicago'
    assert.equal(dateKey(new Date('2026-12-24T04:30:00Z')), '2026-12-23')
  } finally {
    if (original) process.env.TZ = original
    else delete process.env.TZ
  }
})

test('existing diaries migrate, edits replace entries, demo reset preserves nutrition', (t) => {
  const legacy = {
    plan: Array.from({ length: 7 }, () => []),
    meals: [{ id: 'old', ...PACKAGED[0] }],
    goals: { kcal: 2400 },
  }
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => JSON.stringify(legacy) },
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  const migrated = load()
  assert.deepEqual(migrated, { ...legacy, savedFoods: [] })
  const edited = reducer(migrated, { type: 'editMeal', meal: { id: 'old', ...PACKAGED[1] } })
  assert.deepEqual(mealTotals(edited.meals), { kcal: 150, protein: 30, carbs: 3, fat: 2.5 })
  const saved = reducer(edited, { type: 'setSavedFoods', foods: PACKAGED })
  const reset = reducer(saved, { type: 'reset' })
  assert.deepEqual(reset.meals, edited.meals)
  assert.deepEqual(reset.savedFoods, PACKAGED)
  assert.deepEqual(reset.goals, legacy.goals)
})
