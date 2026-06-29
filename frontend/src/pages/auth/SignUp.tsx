import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { User, Mail, Lock, Eye, EyeOff, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SkyBackground } from '@/components/SkyBackground'
import { SocialButton, GoogleIcon, FacebookIcon, AppleIcon } from '@/components/SocialButton'
import { useSignup } from '@/feat/auth/useAuth'
import { toast } from 'sonner'

export default function SignUp() {
  const navigate = useNavigate()
  const signup = useSignup()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [confirmError, setConfirmError] = useState('')

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (field === 'confirm' || field === 'password') setConfirmError('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setConfirmError('Passwords do not match')
      return
    }
    signup.mutate(
      { fullname: form.name, email: form.email, password: form.password },
      {
        onSuccess: () => {
          toast.success('Account created! Please sign in.')
          navigate({ to: '/' })
        },
        onError: (err) => toast.error(err.message),
      },
    )
  }

  return (
    <SkyBackground>
      <div className="flex flex-col items-center justify-center min-h-screen py-6">
        <div className="w-full max-w-[420px] bg-white/60 backdrop-blur-2xl border border-white/75 rounded-3xl shadow-2xl px-8 py-10">

          {/* Icon */}
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center">
              <UserPlus className="w-7 h-7 text-gray-800" strokeWidth={2} />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="text-[1.6rem] font-bold text-gray-900 leading-tight">
              Create an account
            </h1>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">
              Start tracking your job search today.<br />It&apos;s completely free.
            </p>
          </div>

          {/* API error */}
          {signup.isError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {signup.error.message}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={set('name')}
                required
                className="h-12 pl-10 bg-white/70 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus-visible:ring-gray-300"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={set('email')}
                required
                className="h-12 pl-10 bg-white/70 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus-visible:ring-gray-300"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password (min 8 characters)"
                value={form.password}
                onChange={set('password')}
                required
                minLength={8}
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

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <Input
                type={showConfirm ? 'text' : 'password'}
                placeholder="Confirm password"
                value={form.confirm}
                onChange={set('confirm')}
                required
                className={`h-12 pl-10 pr-11 bg-white/70 rounded-xl text-sm placeholder:text-gray-400 focus-visible:ring-gray-300 ${
                  confirmError ? 'border-red-400' : 'border-gray-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>

            {confirmError && (
              <p className="text-xs text-red-500 -mt-1">{confirmError}</p>
            )}

            <Button
              type="submit"
              disabled={signup.isPending}
              className="w-full h-12 rounded-full bg-gray-900 hover:bg-gray-700 text-white text-base font-semibold tracking-wide mt-1 disabled:opacity-60"
            >
              {signup.isPending ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 flex gap-[5px] items-center">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-gray-300 inline-block" />
              ))}
            </span>
            <span className="text-xs text-gray-400 whitespace-nowrap">Or sign up with</span>
            <span className="flex-1 flex gap-[5px] items-center justify-end">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="w-1 h-1 rounded-full bg-gray-300 inline-block" />
              ))}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SocialButton icon={<GoogleIcon />} label="Sign up with Google" />
            <SocialButton icon={<FacebookIcon />} label="Sign up with Facebook" />
            <SocialButton icon={<AppleIcon />} label="Sign up with Apple" />
          </div>

          <p className="text-center text-sm text-gray-500 mt-7">
            Already have an account?{' '}
            <Link to="/" className="font-semibold text-gray-900 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </SkyBackground>
  )
}
