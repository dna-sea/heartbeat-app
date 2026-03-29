import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import LoginForm from '../components/auth/LoginForm'

export default function Login() {
  const { user, needsOnboarding } = useAuth()

  if (user && needsOnboarding) return <Navigate to="/onboarding" replace />
  if (user) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-navy flex flex-col">
      <div className="px-4 pt-4">
        <img
          src="/gjla-logo.svg"
          alt="Gender Justice League Action — Dignity. Rights. Power."
          className="w-52"
        />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-4xl text-gold mb-2">Campaign Heartbeat</h1>
          <p className="text-white/80 text-sm">
            Leadership Lab Field Intelligence
          </p>
        </div>

        <LoginForm />
      </div>

      <footer className="px-6 py-4 text-center text-white/40 text-xs leading-relaxed">
        Paid for by No Hate in WA State &middot; PO Box 21961, Seattle, WA 98111 &middot;
        Top 5 Contributors: SEIU 775 Ballot Fund, ACLU of Washington, Washington Education
        Association, Gender Justice League, Pro-Choice Washington
      </footer>
    </div>
  )
}
