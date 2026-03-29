import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import OnboardingFlow from '../components/auth/OnboardingFlow'

export default function Onboarding() {
  const { needsOnboarding } = useAuth()

  if (!needsOnboarding) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-off-white">
      <div className="px-4 py-8 max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-navy mb-2">Welcome to Heartbeat</h1>
          <p className="text-mid-gray">Let's set up your profile so you can start logging conversations.</p>
        </div>
        <OnboardingFlow />
      </div>
    </div>
  )
}
