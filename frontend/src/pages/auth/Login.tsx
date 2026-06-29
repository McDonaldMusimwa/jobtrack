import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SkyBackground } from '@/components/SkyBackground'
import { SocialButton, GoogleIcon, FacebookIcon, AppleIcon } from '@/components/SocialButton'
import { useSignin } from '@/feat/auth/useAuth'
import { toast } from 'sonner'

export default function Login() {
  const navigate = useNavigate()
  const signin = useSignin()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    signin.mutate(
      { email, password },
      {
        onSuccess: () => {
          toast.success('Welcome back! Signed in successfully.')
          navigate({ to: '/dashboard' })
        },
        onError: (err) => toast.error(err.message),
      },
    )
  }

  return (
    <SkyBackground>
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="w-full max-w-[420px] bg-white/60 backdrop-blur-2xl border border-white/75 rounded-3xl shadow-2xl px-8 py-10">

          {/* Icon */}
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center">
              <LogIn className="w-7 h-7 text-gray-800" strokeWidth={2} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="text-[1.6rem] font-bold text-gray-900 leading-tight">
              Sign in with email
            </h1>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">
              Track your applications, interviews,<br />and land your dream job. For free.
            </p>
          </div>

          {/* Error */}
          {signin.isError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {signin.error.message}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 pl-10 bg-white/70 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus-visible:ring-gray-300"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 pl-10 pr-11 bg-white/70 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus-visible:ring-gray-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>

            <div className="flex justify-end pt-0.5">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
                Forgot password?
              </a>
            </div>

            <Button
              type="submit"
              disabled={signin.isPending}
              className="w-full h-12 rounded-full bg-gray-900 hover:bg-gray-700 text-white text-base font-semibold tracking-wide mt-1 disabled:opacity-60"
            >
              {signin.isPending ? 'Signing in…' : 'Get Started'}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 flex gap-[5px] items-center">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-gray-300 inline-block" />
              ))}
            </span>
            <span className="text-xs text-gray-400 whitespace-nowrap">Or sign in with</span>
            <span className="flex-1 flex gap-[5px] items-center justify-end">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-gray-300 inline-block" />
              ))}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SocialButton icon={<GoogleIcon />} label="Sign in with Google" />
            <SocialButton icon={<FacebookIcon />} label="Sign in with Facebook" />
            <SocialButton icon={<AppleIcon />} label="Sign in with Apple" />
          </div>

          <p className="text-center text-sm text-gray-500 mt-7">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-gray-900 hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </SkyBackground>
  )
}
