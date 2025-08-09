import type { AutomergeUrl } from '@automerge/automerge-repo'
import type * as Auth from '@localfirst/auth'

export const storeRootDocumentIdOnTeam = (team: Auth.Team, rootDocumentId: AutomergeUrl): void => {
  team.addMessage({ type: 'rootDocumentId', value: rootDocumentId })
}