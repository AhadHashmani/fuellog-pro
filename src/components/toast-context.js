import { createContext, useContext } from 'react'

export const ToastContext = createContext(() => {})

// Returns show({ message, actionLabel, onAction })
export function useToast() {
  return useContext(ToastContext)
}
