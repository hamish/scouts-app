import { useDocument } from '@automerge/automerge-repo-react-hooks'
import type { SharedState } from '../types.js'
import { useAuth } from './useAuth.js'

export const useRootDocument = () => {
  const { rootDocumentId } = useAuth()
  return useDocument<SharedState>(rootDocumentId)
}