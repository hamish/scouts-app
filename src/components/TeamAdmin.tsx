import * as Auth from '@localfirst/auth'
import { getShareId } from '@localfirst/auth-provider-automerge-repo'
import { MutableRefObject, useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { SignOutButton } from './SignOutButton.js'
import { TeamMembers } from './TeamMembers.js'

const SHOW_MEMBERS = 'showMembers'
const CREATE_INVITATION = 'createInvitation'

type State = typeof SHOW_MEMBERS | typeof CREATE_INVITATION

export const TeamAdmin = () => {
  const [state, setState] = useState<State>(SHOW_MEMBERS)
  const [invitationCode, setInvitationCode] = useState<string>()

  const maxUsesSelect = useRef() as MutableRefObject<HTMLSelectElement>
  const expirationSelect = useRef() as MutableRefObject<HTMLSelectElement>
  const copyInvitationCodeButton = useRef() as MutableRefObject<HTMLButtonElement>

  const { user, team } = useAuth()
  const userBelongsToTeam = team?.has(user.userId)
  const userIsAdmin = userBelongsToTeam && team?.memberIsAdmin(user.userId)

  // Wire up copy button when there's a code to be copied
  useEffect(() => {
    if (invitationCode && copyInvitationCodeButton.current) {
      const copyToClipboard = async () => {
        try {
          await navigator.clipboard.writeText(invitationCode)
        } catch (err) {
          console.warn('Failed to copy to clipboard:', err)
        }
      }

      const button = copyInvitationCodeButton.current
      button.onclick = copyToClipboard

      return () => {
        button.onclick = null
      }
    }
  }, [invitationCode])

  const createInvitationCode = (seed: string) => {
    const shareId = getShareId(team)
    setInvitationCode(`${shareId}${seed}`)
  }

  const inviteMembers = () => {
    if (!maxUsesSelect.current || !expirationSelect.current) return

    const maxUses = Number(maxUsesSelect.current.value)
    const now = Date.now()
    const expirationMs = Number(expirationSelect.current.value) * 1000
    const expiration = (now + expirationMs) as Auth.UnixTimestamp

    const { seed } = team.invite({
      maxUses: maxUses || undefined,
      expiration: expiration || undefined,
    })

    createInvitationCode(seed)
  }

  const resetInvitation = () => {
    setInvitationCode(undefined)
    setState(SHOW_MEMBERS)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Team</h2>
        <SignOutButton />
      </div>

      {state === SHOW_MEMBERS && (
        <>
          <TeamMembers />

          {userIsAdmin && (
            <div className="space-y-2">
              <h3 className="font-semibold">Admin Actions</h3>
              <button
                onClick={() => setState(CREATE_INVITATION)}
                className="button button-primary button-sm"
              >
                Invite Members
              </button>
            </div>
          )}
        </>
      )}

      {state === CREATE_INVITATION && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Create Invitation</h3>
            <button
              onClick={resetInvitation}
              className="button button-white button-xs"
            >
              ← Back
            </button>
          </div>

          {!invitationCode ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Maximum uses
                </label>
                <select
                  ref={maxUsesSelect}
                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  defaultValue="1"
                >
                  <option value="1">1 use</option>
                  <option value="5">5 uses</option>
                  <option value="10">10 uses</option>
                  <option value="">Unlimited</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Expires in
                </label>
                <select
                  ref={expirationSelect}
                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  defaultValue="86400"
                >
                  <option value="3600">1 hour</option>
                  <option value="86400">1 day</option>
                  <option value="604800">1 week</option>
                  <option value="2592000">1 month</option>
                  <option value="">Never</option>
                </select>
              </div>

              <button
                onClick={inviteMembers}
                className="button button-primary button-sm w-full"
              >
                Create Invitation Code
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Invitation Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={invitationCode}
                    readOnly
                    className="flex-1 text-xs font-mono border border-gray-300 rounded px-2 py-1 bg-gray-50"
                  />
                  <button
                    ref={copyInvitationCodeButton}
                    className="button button-white button-xs"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <p className="text-xs text-gray-600">
                Share this code with people you want to invite to your team.
                They can paste it when joining a team.
              </p>

              <button
                onClick={resetInvitation}
                className="button button-neutral button-sm w-full"
              >
                Create Another Invitation
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}