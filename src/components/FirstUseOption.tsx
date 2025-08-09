interface FirstUseOptionProps {
  onCreateTeam: () => void
  onJoinTeam: () => void
}

export const FirstUseOption = ({ onCreateTeam, onJoinTeam }: FirstUseOptionProps) => {
  return (
    <div className="text-center space-y-6">
      <h2 className="text-lg font-bold">Get Started</h2>
      <p className="text-gray-600">
        You can either create a new team or join an existing one with an invitation code.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onCreateTeam}
          className="button button-primary button-lg"
        >
          Create New Team
        </button>
        
        <button
          onClick={onJoinTeam}
          className="button button-secondary button-lg"
        >
          Join Existing Team
        </button>
      </div>
    </div>
  )
}