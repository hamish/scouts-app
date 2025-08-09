import { useAuth } from '../hooks/useAuth.js'
import { pluralize } from '../util/pluralize.js'

export const TeamMembers = () => {
  const { team, user } = useAuth()

  const members = team.members()
  const memberCount = members.length

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">
        Team Members ({memberCount} {pluralize('member', memberCount)})
      </h3>
      
      <div className="space-y-2">
        {members.map((member) => {
          const isCurrentUser = member.userId === user.userId
          const isAdmin = team.memberIsAdmin(member.userId)
          
          return (
            <div
              key={member.userId}
              className="flex items-center justify-between p-2 bg-gray-50 rounded"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {member.userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium">
                    {member.userName}
                    {isCurrentUser && ' (you)'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {isAdmin ? 'Admin' : 'Member'}
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-gray-400">
                {member.userId.slice(0, 8)}...
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}