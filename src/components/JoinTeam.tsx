import { useState } from 'react'
import * as Auth from '@localfirst/auth'
import { initializeAuthRepo } from '../util/initializeAuthRepo.js'
import { createDevice } from '../util/createDevice.js'
import { parseInvitationCode } from '../util/parseInvitationCode.js'
import type { JoinTeamResult } from '../types.js'

interface JoinTeamProps {
  user: Auth.UserWithSecrets
  onComplete: (result: JoinTeamResult) => void
  onBack: () => void
}

export const JoinTeam = ({ user, onComplete, onBack }: JoinTeamProps) => {
  const [invitationCode, setInvitationCode] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string>()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!invitationCode.trim()) return

    setIsJoining(true)
    setError(undefined)

    try {
      const device = createDevice(user)
      const { auth, repo } = await initializeAuthRepo({ user, device })
      
      const { shareId, seed } = parseInvitationCode(invitationCode.trim())
      
      const team = auth.joinTeam(shareId, seed)
      
      onComplete({ team, auth, repo, device })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join team')
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <div className="text-center space-y-4">
      <button onClick={onBack} className="button button-white button-sm mb-4">
        ← Back
      </button>
      
      <h2 className="text-lg font-bold">Join Team</h2>
      <p className="text-gray-600">
        Enter the invitation code you received from a team member.
      </p>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="invitationCode" className="block text-sm font-medium text-gray-700 mb-2">
            Invitation code
          </label>
          <input
            type="text"
            id="invitationCode"
            value={invitationCode}
            onChange={(e) => setInvitationCode(e.target.value)}
            placeholder="Paste invitation code here"
            className="textbox-auth w-full max-w-xs"
            required
            disabled={isJoining}
            autoFocus
          />
        </div>
        
        <button
          type="submit"
          className="button button-primary button-md"
          disabled={!invitationCode.trim() || isJoining}
        >
          {isJoining ? 'Joining...' : 'Join Team'}
        </button>
      </form>
    </div>
  )
}