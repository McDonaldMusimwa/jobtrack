import { useNavigate } from '@tanstack/react-router'
import { clearToken } from '@/feat/auth/useAuth'
import { LogOut, Briefcase } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()

  const handleSignOut = () => {
    clearToken()
    navigate({ to: '/' })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-gray-800" />
          <span className="font-semibold text-gray-900 text-lg">JobTrack</span>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </header>

      {/* Body */}
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto">
            <Briefcase className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome to the dashboard</h1>
          <p className="text-gray-400 text-sm">Your job tracking workspace is ready.</p>
        </div>
      </main>
    </div>
  )
}
