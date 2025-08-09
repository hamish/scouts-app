import type { Repo } from '@automerge/automerge-repo'
import { RepoContext } from '@automerge/automerge-repo-react-hooks'
import type * as Auth from '@localfirst/auth'
import { getShareId, type AuthProvider } from '@localfirst/auth-provider-automerge-repo'
import { createContext, useEffect, useState } from 'react'
import { useLocalState } from '../hooks/useLocalState.js'
import type { AuthState, FirstUseSetupResult, SharedState } from '../types.js'
import { initializeAuthRepo } from '../util/initializeAuthRepo.js'
import { getRootDocumentIdFromTeam } from '../util/getRootDocumentIdFromTeam.js'
import { storeRootDocumentIdOnTeam } from '../util/storeRootDocumentIdOnTeam.js'
import { assert } from '@localfirst/shared'
import { Card } from './Card.js'
import { FirstUseSetup } from './FirstUseSetup.js'
import { Layout } from './Layout.js'

export const AuthContext = createContext<AuthState | undefined>(undefined)

export const AuthContextProvider = ({ children }: Props) => {
  const { user, device, shareId, rootDocumentId, updateLocalState } = useLocalState()

  const [team, setTeam] = useState<Auth.Team>()
  const [auth, setAuth] = useState<AuthProvider>()
  const [repo, setRepo] = useState<Repo>()

  useEffect(() => {
    if (device && user && shareId) {
      initializeAuthRepo({ user, device }).then(({ auth, repo }) => {
        const team = auth.getTeam(shareId)
        setTeam(team)
        setAuth(auth)
        setRepo(repo)

        // If we don't have a root document ID, get it from the team or create one
        if (!rootDocumentId) {
          try {
            const existingRootDocumentId = getRootDocumentIdFromTeam(team)
            updateLocalState({ rootDocumentId: existingRootDocumentId })
          } catch {
            // Create a new root document
            const handle = repo.create<SharedState>({ todos: [] })
            const newRootDocumentId = handle.url
            storeRootDocumentIdOnTeam(team, newRootDocumentId)
            updateLocalState({ rootDocumentId: newRootDocumentId })
          }
        }
      })
    }
  }, [device, user, shareId, rootDocumentId, updateLocalState])

  if (!device || !user) {
    return (
      <Layout>
        <Card>
          <FirstUseSetup
            onSetup={({ user, device, team, auth, repo }: FirstUseSetupResult) => {
              const shareId = getShareId(team)
              
              // Create root document
              const handle = repo.create<SharedState>({ todos: [] })
              const rootDocumentId = handle.url
              storeRootDocumentIdOnTeam(team, rootDocumentId)
              
              updateLocalState({ user, device, shareId, rootDocumentId })
              setTeam(team)
              setAuth(auth)
              setRepo(repo)
            }}
          />
        </Card>
      </Layout>
    )
  }

  if (!team || !auth || !repo || !rootDocumentId) {
    return (
      <Layout>
        <Card>
          <div className="text-center p-4">
            <h2 className="text-lg font-bold mb-4">Loading...</h2>
            <p>Initializing your collaborative workspace...</p>
          </div>
        </Card>
      </Layout>
    )
  }

  const authState: AuthState = {
    user,
    device,
    team,
    auth,
    repo,
    rootDocumentId,
  }

  return (
    <AuthContext.Provider value={authState}>
      <RepoContext.Provider value={repo}>
        {children}
      </RepoContext.Provider>
    </AuthContext.Provider>
  )
}

type Props = {
  children: React.ReactNode
}