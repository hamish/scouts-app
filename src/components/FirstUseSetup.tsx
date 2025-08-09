import { useState } from 'react'
import * as Auth from '@localfirst/auth'
import { RequestUserName } from './RequestUserName.js'
import { FirstUseOption } from './FirstUseOption.js'
import { CreateTeam } from './CreateTeam.js'
import { JoinTeam } from './JoinTeam.js'
import type { FirstUseSetupResult, CreateTeamResult, JoinTeamResult } from '../types.js'

interface FirstUseSetupProps {
  onSetup: (result: FirstUseSetupResult) => void
}

type Step = 'requestUserName' | 'chooseOption' | 'createTeam' | 'joinTeam'

export const FirstUseSetup = ({ onSetup }: FirstUseSetupProps) => {
  const [step, setStep] = useState<Step>('requestUserName')
  const [user, setUser] = useState<Auth.UserWithSecrets>()

  const handleUserNameSubmit = (newUser: Auth.UserWithSecrets) => {
    setUser(newUser)
    setStep('chooseOption')
  }

  const handleCreateTeamComplete = (result: CreateTeamResult) => {
    if (!user) return
    
    onSetup({
      user,
      device: result.device,
      team: result.team,
      auth: result.auth,
      repo: result.repo,
    })
  }

  const handleJoinTeamComplete = (result: JoinTeamResult) => {
    if (!user) return
    
    onSetup({
      user,
      device: result.device,
      team: result.team,
      auth: result.auth,
      repo: result.repo,
    })
  }

  const handleBack = () => {
    setStep('chooseOption')
  }

  switch (step) {
    case 'requestUserName':
      return <RequestUserName onSubmit={handleUserNameSubmit} />
      
    case 'chooseOption':
      return (
        <FirstUseOption
          onCreateTeam={() => setStep('createTeam')}
          onJoinTeam={() => setStep('joinTeam')}
        />
      )
      
    case 'createTeam':
      return user ? (
        <CreateTeam
          user={user}
          onComplete={handleCreateTeamComplete}
          onBack={handleBack}
        />
      ) : null
      
    case 'joinTeam':
      return user ? (
        <JoinTeam
          user={user}
          onComplete={handleJoinTeamComplete}
          onBack={handleBack}
        />
      ) : null
      
    default:
      return null
  }
}