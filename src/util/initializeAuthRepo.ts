import { Repo } from '@automerge/automerge-repo'
import { BroadcastChannelNetworkAdapter } from '@automerge/automerge-repo-network-broadcastchannel'
import { BrowserWebSocketClientAdapter } from '@automerge/automerge-repo-network-websocket'
import { IndexedDBStorageAdapter } from '@automerge/automerge-repo-storage-indexeddb'
import type * as Auth from '@localfirst/auth'
import { AuthProvider } from '@localfirst/auth-provider-automerge-repo'
import { SYNC_SERVER_URL } from './syncServerUrl.js'

interface InitializeAuthRepoParams {
  user: Auth.UserWithSecrets
  device: Auth.DeviceWithSecrets
}

interface InitializeAuthRepoResult {
  auth: AuthProvider
  repo: Repo
}

export const initializeAuthRepo = async ({
  user,
  device,
}: InitializeAuthRepoParams): Promise<InitializeAuthRepoResult> => {
  // Create the repository with adapters
  const repo = new Repo({
    network: [
      new BroadcastChannelNetworkAdapter(),
      new BrowserWebSocketClientAdapter(SYNC_SERVER_URL),
    ],
    storage: new IndexedDBStorageAdapter(),
  })

  // Initialize the auth provider
  const auth = new AuthProvider({ user, device, repo })

  return { auth, repo }
}