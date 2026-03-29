import { useNavigate, useLocation } from 'react-router-dom'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const showBack = location.pathname !== '/dashboard'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-navy text-white h-14 flex items-center px-4 safe-area-top">
      {showBack && (
        <button
          onClick={() => navigate(-1)}
          className="mr-3 p-1 -ml-1 text-gold"
          aria-label="Go back"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      <img
        src="/gjla-logo.svg"
        alt="GJLA"
        className="h-8 mr-2"
      />
      <h1 className="font-serif text-xl text-gold tracking-wide">
        Campaign Heartbeat
      </h1>
    </header>
  )
}
