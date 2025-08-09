import { useContext } from 'react'
import { AuthContext } from '../components/AuthContextProvider.js'
import type { AuthState } from '../types.js'

export const useAuth = (): AuthState => {
  const authState = useContext(AuthContext)
  
  if (!authState) {
    throw new Error('useAuth must be used within an AuthContextProvider')
  }
  
  return authState
}