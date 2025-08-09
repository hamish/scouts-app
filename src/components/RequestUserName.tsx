import { useState } from 'react'
import * as Auth from '@localfirst/auth'

interface RequestUserNameProps {
  onSubmit: (user: Auth.UserWithSecrets) => void
}

export const RequestUserName = ({ onSubmit }: RequestUserNameProps) => {
  const [userName, setUserName] = useState('')
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userName.trim()) {
      const user = Auth.createUser(userName.trim())
      onSubmit(user)
    }
  }

  return (
    <div className="text-center">
      <h2 className="text-lg font-bold mb-4">Welcome to LocalFirst Auth Demo</h2>
      <p className="text-gray-600 mb-6">
        This is a collaborative todo app that demonstrates local-first authentication.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-2">
            Choose your username
          </label>
          <input
            type="text"
            id="userName"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
            className="textbox-auth w-full max-w-xs"
            required
            autoFocus
          />
        </div>
        
        <button
          type="submit"
          className="button button-primary button-md"
          disabled={!userName.trim()}
        >
          Continue
        </button>
      </form>
    </div>
  )
}