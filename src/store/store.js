import { useCallback, useContext, useEffect, useState } from 'react'
import { StoreContext } from './context.js'
import { EXERCISE_BY_ID } from '../data/exercises.js'
import { MUSCLES } from '../data/muscles.js'

export const STORAGE_KEY = 'fuellog-pro-v2'
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Monday = 0 … Sunday = 6
export const todayIndex = () => (new Date().getDay() + 6) % 7
export const dateKey = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
const uid = () => Math.random().toString(36).slice(2, 10)

function entry(exId, sets, reps, weight, done = false) {
  return { id: uid(), exId, sets, reps, weight, done }
}

// A realistic training week arranged around today, so the app never opens on an empty day.
// Days before today are finished, today is half done, later days are still to come.
function demoPlan() {
  const t = todayIndex()
  const sessions = [
    [['bench', 4, 6, 80], ['incline-db', 3, 10, 28], ['lateral', 3, 15, 10], ['pushdown', 3, 12, 30]],
    [['pullup', 3, 8, 0], ['row', 3, 8, 70], ['face-pull', 3, 15, 20], ['curl', 3, 10, 35]],
    [['squat', 4, 5, 110], ['leg-press', 3, 12, 180], ['leg-curl', 3, 12, 45], ['pallof', 3, 12, 20]],
    [],
    [['ohp', 3, 8, 45], ['dips', 3, 10, 0], ['cable-row', 3, 12, 55], ['cable-crunch', 3, 15, 40]],
    [['rdl', 3, 8, 90], ['hip-thrust', 3, 10, 100], ['calf-raise', 3, 12, 60], ['hanging-raise', 3, 12, 0]],
    [],
  ]
  return Array.from({ length: 7 }, (_, day) => {
    const offset = (day - t + 7) % 7
    return sessions[offset].map(([exId, sets, reps, weight], i) => {
      const done = day < t || (day === t && i < 2)
      return entry(exId, sets, reps, weight, done)
    })
  })
}

// Ten past weeks of training volume, trending up toward this week's full plan (about 31,000 kg)
function demoHistory() {
  const weeks = []
  const now = new Date()
  for (let i = 10; i >= 1; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i * 7)
    const base = 23500 + (10 - i) * 620
    const wobble = Math.round(Math.sin(i * 1.7) * 1100)
    weeks.push({ week: dateKey(d), volume: base + wobble, sessions: 3 + ((i * 7) % 3) })
  }
  return weeks
}

// Which days in the last 12 weeks had a finished session
function demoStreak() {
  const log = {}
  const now = new Date()
  for (let i = 1; i <= 84; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const wd = (d.getDay() + 6) % 7
    const trained = [0, 1, 2, 4, 5].includes(wd) && (i * 37) % 11 !== 0
    if (trained) log[dateKey(d)] = 3 + ((i * 13) % 4)
  }
  return log
}

function initialState() {
  return {
    plan: demoPlan(),
    meals: [],
    savedFoods: [],
    goals: { kcal: 2600, protein: 170, carbs: 290, fat: 80 },
    history: demoHistory(),
    streak: demoStreak(),
    theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  }
}

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Array.isArray(saved.plan) && saved.plan.length === 7) return { savedFoods: [], ...saved }
  } catch {
    // ignore unreadable storage and start fresh
  }
  return initialState()
}

export function reducer(state, action) {
  switch (action.type) {
    case 'addExercise': {
      const plan = state.plan.map((list, i) =>
        i === action.day ? [...list, entry(action.exId, action.sets, action.reps, action.weight)] : list,
      )
      return { ...state, plan }
    }
    case 'updateExercise': {
      const plan = state.plan.map((list) => list.map((e) => (e.id === action.id ? { ...e, ...action.changes } : e)))
      return { ...state, plan }
    }
    case 'toggleExercise': {
      const plan = state.plan.map((list) => list.map((e) => (e.id === action.id ? { ...e, done: !e.done } : e)))
      return { ...state, plan }
    }
    case 'removeExercise': {
      const plan = state.plan.map((list) => list.filter((e) => e.id !== action.id))
      return { ...state, plan }
    }
    case 'restoreExercise': {
      const plan = state.plan.map((list, i) => {
        if (i !== action.day) return list
        const next = [...list]
        next.splice(action.index, 0, action.item)
        return next
      })
      return { ...state, plan }
    }
    case 'moveExercise': {
      let moved
      const removed = state.plan.map((list) =>
        list.filter((e) => {
          if (e.id === action.id) moved = e
          return e.id !== action.id
        }),
      )
      if (!moved) return state
      const plan = removed.map((list, i) => (i === action.day ? [...list, moved] : list))
      return { ...state, plan }
    }
    case 'addMeal':
      return { ...state, meals: [...state.meals, { id: uid(), date: dateKey(), ...action.meal }] }
    case 'editMeal':
      return { ...state, meals: state.meals.map((meal) => meal.id === action.meal.id ? action.meal : meal) }
    case 'setSavedFoods':
      return { ...state, savedFoods: action.foods }
    case 'removeMeal':
      return { ...state, meals: state.meals.filter((m) => m.id !== action.id) }
    case 'restoreMeal':
      return { ...state, meals: [...state.meals, action.meal] }
    case 'setGoals':
      return { ...state, goals: { ...state.goals, ...action.goals } }
    case 'setTheme':
      return { ...state, theme: action.theme }
    case 'reset':
      return { ...state, plan: demoPlan(), history: demoHistory(), streak: demoStreak() }
    default:
      return state
  }
}

export function useStore() {
  return useContext(StoreContext)
}

// ---- derived numbers -------------------------------------------------------

// Working sets per muscle (primary = 1, secondary = 0.5). Only finished work if doneOnly.
export function muscleSets(plan, { doneOnly = false } = {}) {
  const totals = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]))
  plan.flat().forEach((e) => {
    if (doneOnly && !e.done) return
    const ex = EXERCISE_BY_ID[e.exId]
    if (!ex) return
    ex.primary.forEach((m) => (totals[m] += e.sets))
    ex.secondary.forEach((m) => (totals[m] += e.sets / 2))
  })
  return totals
}

// Working sets per muscle group. Each exercise counts once per group:
// full sets for groups it mainly works, half sets for groups it helps.
export function familySets(plan, { doneOnly = false } = {}) {
  const totals = {}
  plan.flat().forEach((e) => {
    if (doneOnly && !e.done) return
    const ex = EXERCISE_BY_ID[e.exId]
    if (!ex) return
    const main = new Set(ex.primary.map((m) => MUSCLES[m].family))
    const helps = new Set(ex.secondary.map((m) => MUSCLES[m].family).filter((f) => !main.has(f)))
    main.forEach((f) => (totals[f] = (totals[f] || 0) + e.sets))
    helps.forEach((f) => (totals[f] = (totals[f] || 0) + e.sets / 2))
  })
  return totals
}

// Total kilograms moved (sets x reps x weight)
export function volume(list) {
  return list.reduce((sum, e) => sum + e.sets * e.reps * (e.weight || 0), 0)
}

// Sum calories and macros across meals
export function mealTotals(meals) {
  return meals.reduce(
    (t, m) => ({
      kcal: t.kcal + m.kcal,
      protein: t.protein + m.protein,
      carbs: t.carbs + m.carbs,
      fat: t.fat + m.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function useLocalDay() {
  const [day, setDay] = useState(() => dateKey())
  useEffect(() => {
    const refresh = () => setDay(dateKey())
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return day
}

export function useActions() {
  const { dispatch } = useStore()
  return {
    addExercise: useCallback((p) => dispatch({ type: 'addExercise', ...p }), [dispatch]),
    updateExercise: useCallback((id, changes) => dispatch({ type: 'updateExercise', id, changes }), [dispatch]),
    toggleExercise: useCallback((id) => dispatch({ type: 'toggleExercise', id }), [dispatch]),
    removeExercise: useCallback((id) => dispatch({ type: 'removeExercise', id }), [dispatch]),
    restoreExercise: useCallback((p) => dispatch({ type: 'restoreExercise', ...p }), [dispatch]),
    moveExercise: useCallback((id, day) => dispatch({ type: 'moveExercise', id, day }), [dispatch]),
    addMeal: useCallback((meal) => dispatch({ type: 'addMeal', meal }), [dispatch]),
    editMeal: useCallback((meal) => dispatch({ type: 'editMeal', meal }), [dispatch]),
    setSavedFoods: useCallback((foods) => dispatch({ type: 'setSavedFoods', foods }), [dispatch]),
    removeMeal: useCallback((id) => dispatch({ type: 'removeMeal', id }), [dispatch]),
    restoreMeal: useCallback((meal) => dispatch({ type: 'restoreMeal', meal }), [dispatch]),
    setGoals: useCallback((goals) => dispatch({ type: 'setGoals', goals }), [dispatch]),
    setTheme: useCallback((theme) => dispatch({ type: 'setTheme', theme }), [dispatch]),
    reset: useCallback(() => dispatch({ type: 'reset' }), [dispatch]),
  }
}
