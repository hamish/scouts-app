export const getDeviceNameFromUa = (): string => {
  const userAgent = navigator.userAgent
  
  // Check for mobile devices
  if (/Android/i.test(userAgent)) {
    return 'Android device'
  }
  if (/iPhone/i.test(userAgent)) {
    return 'iPhone'
  }
  if (/iPad/i.test(userAgent)) {
    return 'iPad'
  }
  
  // Check for desktop browsers
  if (/Chrome/i.test(userAgent) && !/Edge/i.test(userAgent)) {
    return 'Chrome'
  }
  if (/Firefox/i.test(userAgent)) {
    return 'Firefox'
  }
  if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) {
    return 'Safari'
  }
  if (/Edge/i.test(userAgent)) {
    return 'Edge'
  }
  
  // Default fallback
  return 'Unknown device'
}