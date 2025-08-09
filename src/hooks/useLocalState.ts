import { useCallback, useState, useEffect } from 'react'
import type { LocalState } from '../types.js'

const LOCAL_STORAGE_KEY = 'localfirst-auth-demo-state'

export const useLocalState = () => {
  const [localState, setLocalState] = useState<LocalState>({})

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setLocalState(parsed)
      }
    } catch (error) {
      console.warn('Failed to load local state:', error)
    }
  }, [])

  // Update localStorage when state changes
  const updateLocalState = useCallback((updates: Partial<LocalState>) => {
    setLocalState(current => {
      const newState = { ...current, ...updates }
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState))
      } catch (error) {
        console.warn('Failed to save local state:', error)
      }
      return newState
    })
  }, [])

  // Clear all local state
  const clearLocalState = useCallback(() => {
    setLocalState({})
    localStorage.removeItem(LOCAL_STORAGE_KEY)
  }, [])

  return {
    ...localState,
    updateLocalState,
    clearLocalState,
  }
}