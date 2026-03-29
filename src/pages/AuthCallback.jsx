import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    const handleCallback = async () => {
      const params = new URLSearchParams(window.location.search)
      const hashParams = new URLSearchParams(window.location.hash.substring(1))

      // PKCE flow: code in query params
      const code = params.get('code')
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          setError(error.message)
          return
        }
        navigate('/', { replace: true })
        return
      }

      // Token hash flow (email OTP)
      const tokenHash = params.get('token_hash')
      const type = params.get('type')
      if (tokenHash && type) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type,
        })
        if (error) {
          setError(error.message)
          return
        }
        navigate('/', { replace: true })
        return
      }

      // Implicit flow: tokens in hash fragment
      const accessToken = hashParams.get('access_token')
      if (accessToken) {
        // supabase client auto-detects hash tokens via getSession
        navigate('/', { replace: true })
        return
      }

      // No auth params found — redirect to login
      navigate('/login', { replace: true })
    }

    handleCallback()
  }, [navigate])

  if (error) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6">
        <div className="text-4xl mb-4">😕</div>
        <h2 className="font-serif text-xl text-white mb-2">Link Expired</h2>
        <p className="text-white/70 text-sm text-center mb-6">
          {error}
        </p>
        <button
          onClick={() => navigate('/login', { replace: true })}
          className="bg-gold text-navy font-bold px-6 py-3 rounded-xl"
        >
          Back to Login
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-gold border-t-transparent mx-auto mb-4" />
        <p className="text-white/70 text-sm">Signing you in...</p>
      </div>
    </div>
  )
}
