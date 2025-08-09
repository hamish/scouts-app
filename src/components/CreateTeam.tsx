import { useState } from 'react'
import * as Auth from '@localfirst/auth'
import { initializeAuthRepo } from '../util/initializeAuthRepo.js'
import { createDevice } from '../util/createDevice.js'
import type { CreateTeamResult } from '../types.js'

interface CreateTeamProps {
  user: Auth.UserWithSecrets
  onComplete: (result: CreateTeamResult) => void
  onBack: () => void
}

export const CreateTeam = ({ user, onComplete, onBack }: CreateTeamProps) => {
  const [teamName, setTeamName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string>()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) return

    setIsCreating(true)
    setError(undefined)

    try {
      const device = createDevice(user)
      const { auth, repo } = await initializeAuthRepo({ user, device })
      
      const localContext: Auth.LocalUserContext = { 
        user, 
        device 
      }
      const team = Auth.createTeam(teamName.trim(), localContext)
      
      onComplete({ team, auth, repo, device })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create team')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="text-center space-y-4">
      <button onClick={onBack} className="button button-white button-sm mb-4">
        ← Back
      </button>
      
      <h2 className="text-lg font-bold">Create Team</h2>
      <p className="text-gray-600">
        Choose a name for your new team. You'll be able to invite others to join.
      </p>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="teamName" className="block text-sm font-medium text-gray-700 mb-2">
            Team name
          </label>
          <input
            type="text"
            id="teamName"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Enter team name"
            className="textbox-auth w-full max-w-xs"
            required
            disabled={isCreating}
            autoFocus
          />
        </div>
        
        <button
          type="submit"
          className="button button-primary button-md"
          disabled={!teamName.trim() || isCreating}
        >
          {isCreating ? 'Creating...' : 'Create Team'}
        </button>
      </form>
    </div>
  )
}