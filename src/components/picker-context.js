import { createContext, useContext } from 'react'

export const PickerContext = createContext(() => {})

// openPicker(dayIndex) opens the add-exercise sheet
export function useOpenPicker() {
  return useContext(PickerContext)
}
