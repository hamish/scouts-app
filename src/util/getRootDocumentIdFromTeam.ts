import type { AutomergeUrl } from '@automerge/automerge-repo'
import type * as Auth from '@localfirst/auth'

export const getRootDocumentIdFromTeam = (team: Auth.Team): AutomergeUrl => {
  const messages = team.messages<{ type: string; value: AutomergeUrl }>()
  const rootDocumentMessage = messages.find(msg => msg.type === 'rootDocumentId')
  if (rootDocumentMessage) {
    return rootDocumentMessage.value
  }
  throw new Error('Root document ID not found in team messages')
}