import type { AutomergeUrl } from '@automerge/automerge-repo'
import type * as Auth from '@localfirst/auth'
import type { AuthProvider } from '@localfirst/auth-provider-automerge-repo'
import type { Repo } from '@automerge/automerge-repo'

export interface TodoData {
  content: string
  completed: boolean
  created: number
  updated: number
}

export interface SharedState {
  todos: ExtendedArray<AutomergeUrl>
}

export interface LocalState {
  user?: Auth.UserWithSecrets
  device?: Auth.DeviceWithSecrets
  shareId?: string
  rootDocumentId?: AutomergeUrl
}

export interface AuthState {
  user: Auth.UserWithSecrets
  device: Auth.DeviceWithSecrets
  team: Auth.Team
  auth: AuthProvider
  repo: Repo
  rootDocumentId: AutomergeUrl
}

export interface ExtendedArray<T> extends Array<T> {
  insertAt(index: number, ...items: T[]): void
  deleteAt(index: number, count?: number): T[]
}

export enum Filter {
  all = 'all',
  completed = 'completed',
  incomplete = 'incomplete',
}

export interface FirstUseSetupResult {
  user: Auth.UserWithSecrets
  device: Auth.DeviceWithSecrets
  team: Auth.Team
  auth: AuthProvider
  repo: Repo
}

export interface CreateTeamResult {
  team: Auth.Team
  auth: AuthProvider
  repo: Repo
  device: Auth.DeviceWithSecrets
}

export interface JoinTeamResult {
  team: Auth.Team
  auth: AuthProvider
  repo: Repo
  device: Auth.DeviceWithSecrets
}