import { Outlet } from 'react-router-dom'
import Header from './Header'
import BottomNav from './BottomNav'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-off-white">
      <Header />
      <main className="pt-14 pb-20 px-4">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
