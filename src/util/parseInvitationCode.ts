export const parseInvitationCode = (invitationCode: string) => {
  // ShareId is the first 43 characters (base64-encoded 32 bytes)
  const shareId = invitationCode.slice(0, 43)
  const seed = invitationCode.slice(43)
  
  return { shareId, seed }
}