import { useEffect, useMemo, useReducer } from 'react'
import { StoreContext } from './context'
import { STORAGE_KEY, load, reducer } from './store'

// Holds app state, saves it to localStorage and applies the theme
function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full or blocked: the app keeps working for this visit
    }
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export default StoreProvider
