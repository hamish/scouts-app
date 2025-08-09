import { useLocalState } from '../hooks/useLocalState.js'

export const SignOutButton = () => {
  const { clearLocalState } = useLocalState()

  const handleSignOut = () => {
    if (confirm('Are you sure you want to sign out? You will need an invitation code to rejoin your team.')) {
      clearLocalState()
      window.location.reload()
    }
  }

  return (
    <button
      onClick={handleSignOut}
      className="button button-danger button-sm"
    >
      Sign Out
    </button>
  )
}