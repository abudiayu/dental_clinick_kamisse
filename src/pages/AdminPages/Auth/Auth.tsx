import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Eye, EyeOff, Loader } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import CornerDot from '../../../components/CornerDot'
import { DEMO_USERS } from '../../../lib/mockApi'

type Position = 'manager' | 'nurse' | 'card'
type AuthUser = { id: string; name: string; email: string; role: Position }

const POSITION_ROUTES: Record<Position, string> = {
  manager: '/manager',
  nurse:   '/Nerse',
  card:    '/card',
}

const INPUT = 'w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none focus:border-[#94A3B8] shadow-inner transition-colors'
const LABEL = 'block text-[10px] uppercase tracking-widest text-[#64748B] mb-1.5'
const REVEAL = {
  initial:    { opacity: 0, height: 0 },
  animate:    { opacity: 1, height: 'auto' },
  exit:       { opacity: 0, height: 0 },
  transition: { duration: 0.2 },
  className:  'overflow-hidden',
}

export default function Auth() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { t }     = useTranslation()

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname

  const POSITIONS: { value: Position; label: string }[] = [
    { value: 'manager', label: t('auth.manager')   },
    { value: 'nurse',   label: t('auth.nurse')     },
    { value: 'card',    label: t('auth.cardStaff') },
  ]

  const [isRegister,   setIsRegister]   = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading,      setLoading]      = useState(false)
  const [position,     setPosition]     = useState<Position>('manager')
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')
  const [form, setForm] = useState({
    name: '', email: 'demo@manager.local', password: 'demo', inviteCode: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  /** Clicking a role button auto-fills the matching demo email */
  function selectPosition(p: Position) {
    setPosition(p)
    const demoUser = DEMO_USERS.find(u => u.role === p)
    if (demoUser) {
      setForm(prev => ({ ...prev, email: demoUser.email, password: 'demo' }))
    }
    setError('')
  }

  /** Clicking a credential row fills everything in one tap */
  function fillCredentials(email: string, role: Position) {
    setPosition(role)
    setForm(prev => ({ ...prev, email, password: 'demo' }))
    setError('')
  }

  function toggleMode() {
    setIsRegister(r => !r)
    setError('')
    setNotice('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')

    if (isRegister) {
      setIsRegister(false)
      setNotice(t('auth.accountCreated', { defaultValue: 'Demo mode: use the credentials shown below to log in.' }))
      return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 350))

    // Match by email + password only — role is derived from the matched user,
    // not the selector, so a mismatch between selector and email never blocks login.
    const match = DEMO_USERS.find(
      u => u.email === form.email.trim().toLowerCase() &&
           u.password === form.password
    )

    if (!match) {
      setError('Wrong email or password. Use the demo credentials above — password is "demo".')
      setLoading(false)
      return
    }

    const user: AuthUser = { id: match.id, name: match.name, email: match.email, role: match.role }
    localStorage.setItem('token', 'demo-token')
    localStorage.setItem('user',  JSON.stringify(user))

    navigate(from || POSITION_ROUTES[user.role] || '/', { replace: true })
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center relative overflow-hidden">
      <div className="grid-overlay" />
      <div className="frame-line frame-line-top"    />
      <div className="frame-line frame-line-bottom" />
      <div className="frame-line frame-line-left"   />
      <div className="frame-line frame-line-right"  />

      <div className="relative w-full max-w-[440px] mx-4 bg-white border border-[#E2E8F0] rounded-2xl p-8 shadow-sm">
        <CornerDot position="tl" />
        <CornerDot position="tr" />
        <CornerDot position="bl" />
        <CornerDot position="br" />

        <div className="flex justify-center mb-6">
          <img
            src="/logodesign.png"
            alt="Dr Logo"
            height={80}
            decoding="async"
            className="h-20 w-auto object-contain cursor-pointer"
            onClick={() => navigate('/')}
          />
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A] uppercase tracking-[0.18em]">
            {isRegister ? t('auth.register') : t('auth.access')}
          </h1>
          <p className="text-[#94A3B8] text-xs uppercase tracking-widest mt-1">
            {isRegister ? t('auth.establishProtocol') : t('auth.authenticateSession')}
          </p>
        </div>

        {/* ── Demo credentials hint ─────────────────────────────────────── */}
        {!isRegister && (
          <div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs text-indigo-700 space-y-1">
            <p className="font-semibold uppercase tracking-widest mb-1.5">Demo credentials — click to fill</p>
            {DEMO_USERS.map(u => (
              <button
                key={u.id}
                type="button"
                onClick={() => fillCredentials(u.email, u.role as Position)}
                className="w-full flex justify-between gap-2 px-2 py-1 rounded-lg hover:bg-indigo-100 transition-colors text-left"
              >
                <span className="font-medium capitalize w-14">{u.role}</span>
                <span className="text-indigo-500 font-mono flex-1">{u.email}</span>
                <span className="text-indigo-400 font-mono">demo</span>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {notice && (
            <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
              {notice}
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}

          <AnimatePresence>
            {isRegister && (
              <motion.div key="name-field" {...REVEAL}>
                <label className={LABEL}>{t('auth.fullName')}</label>
                <input
                  name="name" value={form.name} onChange={handleChange}
                  placeholder={t('auth.fullNamePlaceholder', { defaultValue: 'Your full name' })}
                  className={INPUT} autoComplete="name"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Position selector */}
          <div>
            <label className={LABEL}>{t('auth.position', { defaultValue: 'Position' })}</label>
            <div className="grid grid-cols-3 gap-2">
              {POSITIONS.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => selectPosition(p.value)}
                  className={`py-2 rounded-lg border text-xs font-medium transition-colors ${
                    position === p.value
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0] hover:border-[#94A3B8]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className={LABEL}>{t('auth.email', { defaultValue: 'Email' })}</label>
            <input
              name="email" type="email" value={form.email} onChange={handleChange}
              placeholder={t('auth.emailPlaceholder', { defaultValue: 'you@example.com' })}
              required className={INPUT} autoComplete="email"
            />
          </div>

          {/* Password */}
          <div>
            <label className={LABEL}>{t('auth.password', { defaultValue: 'Password' })}</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className={`${INPUT} pr-10`}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isRegister && (
              <motion.div key="invite-field" {...REVEAL}>
                <label className={LABEL}>{t('auth.inviteCode', { defaultValue: 'Invite Code' })}</label>
                <input
                  name="inviteCode" value={form.inviteCode} onChange={handleChange}
                  placeholder={t('auth.inviteCodePlaceholder', { defaultValue: 'Enter invite code' })}
                  className={INPUT}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] text-white rounded-xl py-3 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-700 transition-colors disabled:opacity-60 mt-1"
          >
            {loading && <Loader className="w-4 h-4 animate-spin" />}
            {isRegister
              ? t('auth.register',     { defaultValue: 'Create Account' })
              : t('auth.login',        { defaultValue: 'Sign In' })
            }
          </button>
        </form>

        <p className="text-center text-xs text-[#94A3B8] mt-5">
          {isRegister
            ? t('auth.alreadyHaveAccount', { defaultValue: 'Already have an account?' })
            : t('auth.noAccount',          { defaultValue: "Don't have an account?" })
          }
          {' '}
          <button
            type="button"
            onClick={toggleMode}
            className="text-[#0F172A] font-semibold hover:underline"
          >
            {isRegister
              ? t('auth.signIn',    { defaultValue: 'Sign in' })
              : t('auth.signUp',    { defaultValue: 'Sign up' })
            }
          </button>
        </p>
      </div>
    </div>
  )
}
