import * as Auth from '@localfirst/auth'
import { getDeviceNameFromUa } from './getDeviceNameFromUa.js'

export const createDevice = (user: Auth.UserWithSecrets): Auth.DeviceWithSecrets => {
  const deviceName = getDeviceNameFromUa()
  return Auth.createDevice({
    userId: user.userId,
    deviceName,
  })
}