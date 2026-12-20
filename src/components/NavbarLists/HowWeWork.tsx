import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import {
  Check, Clock, Phone, CalendarDays, ChevronLeft, ChevronRight, ChevronDown,
  ArrowUpRight, Sparkles, Siren,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/* =====================================================================
   EDIT THESE
   - HOURS: opening hours per weekday (0 = Sunday ... 6 = Saturday),
     as [open, close] in 24h decimals (19.5 = 7:30 PM), or null = closed.
     These are SAMPLE hours, put your real hours here.
   - STEPS: texts + optional photo links. Paste a link in `image` to show
     a photo; leave '' to show the built-in animated illustration.
   ===================================================================== */
const PHONE = { display: '+251 913 909 509', href: 'tel:+251913909509' }

const HOURS: Record<number, [number, number] | null> = {
  0: null,
  1: [8, 19.5], 2: [8, 19.5], 3: [8, 19.5], 4: [8, 19.5], 5: [8, 19.5],
  6: [9, 15],
}

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
const DAY_DEFAULT = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

type StepDef = {
  id: 's1' | 's2' | 's3' | 's4'
  image: string
  title: string
  desc: string
  chips: string[]
}

const STEPS: StepDef[] = [
  {
    id: 's1', image: '',
    title: 'Quick Online Booking',
    desc: 'Pick your treatment and a time that fits your day. It takes about a minute.',
    chips: ['Choose your treatment', 'Pick a time', 'Works on your phone'],
  },
  {
    id: 's2', image: '',
    title: 'Personal Confirmation',
    desc: 'Our team calls or texts to confirm your details and answer any questions.',
    chips: ['Phone or text support', 'Questions answered'],
  },
  {
    id: 's3', image: '',
    title: 'Your Relaxed Visit',
    desc: 'Arrive, get a gentle check-up, and review a clear care plan made for you.',
    chips: ['Gentle check-up', 'Clear care plan', 'Transparent pricing'],
  },
  {
    id: 's4', image: '',
    title: 'Ongoing Care & Follow-Up',
    desc: 'Leave with care tips and your next check-up plan, with reminders to keep you on track.',
    chips: ['Care tips', 'Reminders', 'Next check-up plan'],
  },
]

const TREATMENTS: { key: string; label: string }[] = [
  { key: 'general', label: 'General Dentistry' },
  { key: 'cleaning', label: 'Teeth Cleaning' },
  { key: 'whitening', label: 'Teeth Whitening' },
  { key: 'implants', label: 'Dental Implants' },
  { key: 'ortho', label: 'Braces & Orthodontics' },
  { key: 'rootCanal', label: 'Root Canal Treatment' },
  { key: 'crowns', label: 'Crowns & Bridges' },
  { key: 'cosmetic', label: 'Cosmetic Dentistry' },
  { key: 'pediatric', label: 'Children’s Dentistry' },
  { key: 'extraction', label: 'Tooth Extraction' },
  { key: 'gum', label: 'Gum Treatment' },
  { key: 'emergency', label: 'Emergency Care' },
]

/* ---------- One typography scale for the whole section ---------- */
const T = {
  h1: 'text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight',
  h2: 'text-2xl sm:text-3xl font-bold tracking-tight',
  h3: 'text-lg font-semibold',
  body: 'text-base',
  small: 'text-sm',
  btn: 'text-sm font-semibold',
}

/* ---------- Helpers ---------- */
function fmt(h: number) {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`
}

function clinicNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Addis_Ababa', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, hour: Number(get('hour')) + Number(get('minute')) / 60 }
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function slotsFor(d: Date): number[] {
  const hrs = HOURS[d.getDay()]
  if (!hrs) return []
  const span = hrs[1] - hrs[0] - 1
  return [0.1, 0.35, 0.65, 0.95].map((f) => Math.round((hrs[0] + span * f) * 4) / 4)
}

/* =====================================================================
   Built-in illustrations (used when `image` is empty or fails to load)
   ===================================================================== */
const TOOTH = 'M0 -28 C-18 -34 -34 -22 -30 -2 C-28 14 -22 34 -14 34 C-8 34 -8 14 0 14 C8 14 8 34 14 34 C22 34 28 14 30 -2 C34 -22 18 -34 0 -28Z'
const fb = { transformBox: 'fill-box' as const, transformOrigin: 'center' }

function Scene({ id, reduce }: { id: StepDef['id']; reduce: boolean }) {
  const pulse = reduce ? {} : { animate: { scale: [1, 1.12, 1] }, transition: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' as const } }
  const bob = reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' as const } }
  const wave = reduce ? {} : { animate: { rotate: [0, 18, -6, 18, 0] }, transition: { repeat: Infinity, duration: 2.4, ease: 'easeInOut' as const } }
  const scan = reduce ? {} : { animate: { y: [-26, 26, -26] }, transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' as const } }

  const frame = (children: React.ReactNode, from: string, to: string) => (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#bg-${id})`} />
      <circle cx="350" cy="30" r="80" fill="#fff" opacity="0.35" />
      <circle cx="40" cy="250" r="90" fill="#fff" opacity="0.25" />
      {children}
    </svg>
  )

  if (id === 's1') {
    return frame(
      <>
        <rect x="150" y="22" width="112" height="216" rx="20" fill="#1e293b" />
        <rect x="158" y="34" width="96" height="192" rx="12" fill="#fff" />
        <rect x="166" y="44" width="50" height="8" rx="4" fill="#1e3a8a" />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <circle key={`${r}${c}`} cx={178 + c * 22} cy={80 + r * 22} r="7" fill={r === 1 && c === 2 ? '#0ea5e9' : '#e2e8f0'} />
        )))}
        <rect x="166" y="150" width="80" height="10" rx="5" fill="#e2e8f0" />
        <rect x="166" y="168" width="56" height="10" rx="5" fill="#e2e8f0" />
        <rect x="166" y="194" width="80" height="22" rx="11" fill="#1e3a8a" />
        <motion.circle cx="262" cy="56" r="17" fill="#10b981" style={fb} {...pulse} />
        <path d="M254 56 l6 6 l11 -12" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <motion.g {...bob}>
          <rect x="40" y="84" width="92" height="58" rx="14" fill="#fff" />
          <text x="86" y="122" fontSize="30" textAnchor="middle">🦷</text>
        </motion.g>
        <motion.g {...bob} transition={{ ...(bob as any).transition, delay: 0.8 }}>
          <rect x="290" y="150" width="76" height="50" rx="14" fill="#fff" />
          <circle cx="314" cy="175" r="11" fill="none" stroke="#1e3a8a" strokeWidth="3" />
          <path d="M314 168 v7 l5 3" stroke="#1e3a8a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="332" y="170" width="22" height="6" rx="3" fill="#cbd5e1" />
        </motion.g>
      </>,
      '#e0f2fe', '#c7d2fe',
    )
  }

  if (id === 's2') {
    return frame(
      <>
        <path d="M110 262 Q114 190 200 188 Q286 190 290 262Z" fill="#0ea5e9" />
        <path d="M184 190 L200 222 L216 190Z" fill="#fff" />
        <circle cx="200" cy="124" r="36" fill="#f1c9a5" />
        <path d="M160 124 Q158 72 200 72 Q242 72 240 124 Q228 98 200 98 Q172 98 160 124Z" fill="#3b2a20" />
        <circle cx="187" cy="126" r="3.5" fill="#3b2a20" />
        <circle cx="213" cy="126" r="3.5" fill="#3b2a20" />
        <path d="M186 140 Q200 154 214 140" stroke="#b4535f" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M160 124 Q158 74 200 74 Q242 74 240 124" stroke="#1e3a8a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <rect x="152" y="112" width="14" height="28" rx="7" fill="#1e3a8a" />
        <rect x="234" y="112" width="14" height="28" rx="7" fill="#1e3a8a" />
        <path d="M158 138 Q162 168 196 164" stroke="#1e3a8a" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="198" cy="164" r="6" fill="#1e3a8a" />
        <motion.g style={{ ...fb, transformOrigin: '270px 210px' }} {...wave}>
          <path d="M270 210 L290 160" stroke="#0ea5e9" strokeWidth="22" strokeLinecap="round" />
          <circle cx="292" cy="148" r="14" fill="#f1c9a5" />
        </motion.g>
        {[0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M${88 - i * 14} ${108} Q${70 - i * 14} ${128} ${88 - i * 14} ${148}`}
            stroke="#1e3a8a" strokeWidth="4" fill="none" strokeLinecap="round"
            animate={reduce ? undefined : { opacity: [0.15, 1, 0.15] }}
            transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.25 }}
          />
        ))}
        <motion.g {...bob}>
          <rect x="268" y="30" width="104" height="52" rx="16" fill="#fff" />
          <circle cx="296" cy="56" r="13" fill="#10b981" />
          <path d="M289 56 l5 5 l9 -10" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="316" y="48" width="44" height="7" rx="3.5" fill="#cbd5e1" />
          <rect x="316" y="60" width="30" height="7" rx="3.5" fill="#e2e8f0" />
        </motion.g>
      </>,
      '#fef3c7', '#fecdd3',
    )
  }

  if (id === 's3') {
    return frame(
      <>
        <rect x="24" y="24" width="96" height="74" rx="10" fill="#fff" opacity="0.7" />
        <path d="M72 24 v74 M24 61 h96" stroke="#bae6fd" strokeWidth="3" />
        <path d="M312 0 V52 L282 86" stroke="#94a3b8" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="276" cy="92" rx="28" ry="12" fill="#64748b" />
        <motion.path d="M252 100 L214 220 H338Z" fill="#fde68a" style={fb}
          animate={reduce ? undefined : { opacity: [0.25, 0.5, 0.25] }} transition={{ repeat: Infinity, duration: 2.6 }} />
        <rect x="80" y="214" width="150" height="16" rx="8" fill="#94a3b8" />
        <rect x="146" y="188" width="18" height="30" rx="6" fill="#64748b" />
        <rect x="90" y="158" width="130" height="34" rx="17" fill="#0284c7" />
        <rect x="64" y="86" width="38" height="104" rx="19" fill="#0ea5e9" transform="rotate(-10 83 190)" />
        <circle cx="142" cy="132" r="24" fill="#f1c9a5" />
        <path d="M118 128 Q120 104 144 106 Q166 108 166 128 Q152 116 118 128Z" fill="#5b3a29" />
        <path d="M133 140 Q142 148 152 140" stroke="#b4535f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <g transform="translate(278 168)">
          <motion.g {...pulse}><path d={TOOTH} fill="#fff" stroke="#38bdf8" strokeWidth="3" /></motion.g>
          <clipPath id="toothclip"><path d={TOOTH} /></clipPath>
          <g clipPath="url(#toothclip)"><motion.rect x="-40" y="-2" width="80" height="4" fill="#0ea5e9" opacity="0.8" {...scan} /></g>
          <circle r="46" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="6 8" opacity="0.9" />
        </g>
        <path d="M330 120 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4Z" fill="#fff" />
      </>,
      '#ccfbf1', '#bae6fd',
    )
  }

  return frame(
    <>
      <rect x="112" y="116" width="176" height="108" rx="18" fill="#fff" />
      <rect x="112" y="116" width="176" height="30" rx="14" fill="#1e3a8a" />
      <g transform="translate(200 188) scale(0.9)"><path d={TOOTH} fill="#e0f2fe" stroke="#38bdf8" strokeWidth="3" /></g>
      <g transform="rotate(22 262 120)">
        <rect x="255" y="40" width="16" height="92" rx="8" fill="#38bdf8" />
        <rect x="252" y="30" width="22" height="22" rx="6" fill="#fff" stroke="#38bdf8" strokeWidth="3" />
      </g>
      <path d="M130 96 q-6 -34 10 -50 q22 8 20 38 q-1 14 -12 18Z" fill="#10b981" />
      <rect x="132" y="38" width="30" height="10" rx="5" fill="#0f766e" />
      <motion.g {...bob}>
        <rect x="30" y="40" width="84" height="64" rx="14" fill="#fff" />
        <rect x="30" y="40" width="84" height="18" rx="10" fill="#f59e0b" />
        <path d="M54 82 l9 9 l17 -19" stroke="#10b981" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d="M0 -8 C-10 -18 -22 -6 0 10 C22 -6 10 -18 0 -8Z"
          fill="#f43f5e"
          transform={`translate(${330 + i * 14} ${70 + i * 28})`}
          animate={reduce ? undefined : { y: [0, -12, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.5 }}
        />
      ))}
    </>,
    '#d1fae5', '#e0f2fe',
  )
}

function StepVisual({ step, alt, reduce }: { step: StepDef; alt: string; reduce: boolean }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [step.image])
  if (step.image && !failed) {
    return (
      <img
        src={step.image}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    )
  }
  return <Scene id={step.id} reduce={reduce} />
}

/* =====================================================================
   Main component
   ===================================================================== */
export default function HowWeWork() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const reduce = !!useReducedMotion()

  /* ----- steps ----- */
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduce || paused) return
    const id = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 3200)
    return () => clearInterval(id)
  }, [reduce, paused])

  /* ----- open / closed (clinic time) ----- */
  const [now, setNow] = useState(clinicNow)
  useEffect(() => {
    const id = setInterval(() => setNow(clinicNow()), 60_000)
    return () => clearInterval(id)
  }, [])

  const dayName = (d: number) => t(`how.days.${DAY_KEYS[d]}`, { defaultValue: DAY_DEFAULT[d] })

  const status = useMemo(() => {
    const hrs = HOURS[now.day]
    if (hrs && now.hour >= hrs[0] && now.hour < hrs[1]) {
      return { open: true, text: t('how.closesAt', { defaultValue: 'Closes today at {{time}}', time: fmt(hrs[1]) }) }
    }
    for (let i = 0; i < 8; i++) {
      const d = (now.day + i) % 7
      const h = HOURS[d]
      if (h && (i > 0 || now.hour < h[0])) {
        const when =
          i === 0 ? t('how.today', { defaultValue: 'Today' })
          : i === 1 ? t('how.tomorrow', { defaultValue: 'Tomorrow' })
          : dayName(d)
        return { open: false, text: t('how.opensAt', { defaultValue: 'Opens {{when}} at {{time}}', when, time: fmt(h[0]) }) }
      }
    }
    return { open: false, text: '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, i18n.language])

  const rows = [
    { label: `${dayName(1)} – ${dayName(5)}`, hrs: HOURS[1], days: [1, 2, 3, 4, 5], note: t('how.noteEvening', { defaultValue: 'Late evenings' }) },
    { label: dayName(6), hrs: HOURS[6], days: [6], note: t('how.noteWeekend', { defaultValue: 'Weekend visits' }) },
    { label: dayName(0), hrs: HOURS[0], days: [0], note: '' },
  ]

  /* ----- schedule tool ----- */
  const dates = useMemo(() => {
    const list: Date[] = []
    const base = new Date()
    for (let i = 0; i < 21 && list.length < 10; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
      const hrs = HOURS[d.getDay()]
      if (!hrs) continue
      if (i === 0 && base.getHours() + base.getMinutes() / 60 >= hrs[1] - 0.5) continue
      list.push(d)
    }
    return list
  }, [])

  const [treatment, setTreatment] = useState(TREATMENTS[0].key)
  const [dateIdx, setDateIdx] = useState(0)
  const [slot, setSlot] = useState<number | null>(null)

  const date = dates[dateIdx]
  const slots = date ? slotsFor(date) : []
  const todayIso = isoDate(new Date())
  const nowLocal = new Date().getHours() + new Date().getMinutes() / 60

  const dateLabel = (d: Date) => {
    const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime()) / 86_400_000)
    const lang = i18n.resolvedLanguage || 'en'
    const long = d.toLocaleDateString(lang, { weekday: 'long' })
    const short = d.toLocaleDateString(lang, { month: 'short', day: 'numeric' })
    const tag = diff === 0 ? t('how.today', { defaultValue: 'Today' }) : diff === 1 ? t('how.tomorrow', { defaultValue: 'Tomorrow' }) : long
    return { tag, short, long }
  }

  const treatmentLabel = (k: string, fallback: string) => t(`menu.services.${k}`, { defaultValue: fallback })

  function schedule() {
    if (!date) return navigate('/booking')
    const params = new URLSearchParams({ service: treatment, date: isoDate(date) })
    if (slot !== null) params.set('time', `${String(Math.floor(slot)).padStart(2, '0')}:${String(Math.round((slot % 1) * 60)).padStart(2, '0')}`)
    navigate(`/booking?${params.toString()}`)
    window.scrollTo({ top: 0 })
  }

  const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} bg-gradient-to-r from-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white hover:brightness-110 transition cursor-pointer disabled:opacity-60`
  const panel = 'bg-white rounded-3xl shadow-[0_20px_60px_-25px_rgba(30,50,90,0.35)]'

  return (
    <section id="how-we-work" className="font-sans text-slate-800 bg-[#f4f6fa]">
      {/* ===== Hero band ===== */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[rgb(20,35,70)] via-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white text-center px-6 pt-32 md:pt-40 pb-32 md:pb-40">
        <div className="pointer-events-none absolute -top-20 -start-20 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -end-16 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative max-w-3xl mx-auto">
          <span className={`inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 ${T.small} mb-5`}>
            <Sparkles className="w-4 h-4" />
            {t('how.badge', { defaultValue: 'Our process • Step-by-step care' })}
          </span>
          <h2 className={T.h1}>{t('how.title', { defaultValue: 'How We Work & How to Book' })}</h2>
          <p className={`mt-4 text-white/80 ${T.body}`}>
            {t('how.subtitle', { defaultValue: 'Your journey to a healthy, confident smile in 4 simple, stress-free steps' })}
          </p>
        </motion.div>
      </div>

      <div className="relative -mt-20 md:-mt-28 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          {/* ===== Steps ===== */}
          <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {/* connecting line (desktop) */}
            <div className="hidden lg:block absolute top-[22px] start-[12.5%] end-[12.5%] h-1 rounded-full bg-white/60">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 rtl:bg-gradient-to-l"
                animate={{ width: `${(active / (STEPS.length - 1)) * 100}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {STEPS.map((s, i) => {
                const isActive = active === i
                const reached = i <= active
                const title = t(`how.steps.${s.id}.title`, { defaultValue: s.title })
                return (
                  <motion.li
                    key={s.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="relative pt-6"
                  >
                    {/* number badge */}
                    <motion.span
                      animate={{ scale: isActive ? 1.12 : 1 }}
                      className={`absolute top-0 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-10 w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold border-4 border-[#f4f6fa] shadow-lg transition-colors duration-300
                        ${reached ? 'bg-[rgb(30,50,90)] text-white' : 'bg-white text-[rgb(30,50,90)]'}`}
                    >
                      0{i + 1}
                      {isActive && !reduce && (
                        <span className="absolute inset-0 rounded-full bg-sky-400/40 animate-ping" aria-hidden />
                      )}
                    </motion.span>

                    <button
                      onClick={() => setActive(i)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`group block w-full h-full text-start bg-white rounded-3xl overflow-hidden pt-6 transition-all duration-300 cursor-pointer
                        ${isActive
                          ? '-translate-y-2 shadow-[0_30px_60px_-24px_rgba(30,50,90,0.55)] ring-2 ring-sky-400/70'
                          : 'shadow-[0_16px_40px_-24px_rgba(30,50,90,0.4)] hover:-translate-y-1'}`}
                    >
                      <div className="relative mx-4 aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100">
                        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                          <StepVisual step={s} alt={title} reduce={reduce} />
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className={`${T.h3} text-slate-900 leading-snug`}>{title}</h3>
                        <p className={`mt-2 ${T.small} text-slate-600`}>{t(`how.steps.${s.id}.desc`, { defaultValue: s.desc })}</p>
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {s.chips.map((c, ci) => (
                            <li key={ci} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-600 px-3 py-1 text-xs font-medium">
                              <Check className="w-3.5 h-3.5 text-emerald-600" strokeWidth={3} />
                              {t(`how.steps.${s.id}.chip${ci + 1}`, { defaultValue: c })}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  </motion.li>
                )
              })}
            </ol>

            {/* progress dots (mobile) */}
            <div className="mt-6 flex justify-center gap-2 lg:hidden" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.id} className={`h-2 rounded-full transition-all duration-300 ${active === i ? 'w-8 bg-[rgb(30,50,90)]' : 'w-2 bg-slate-300'}`} />
              ))}
            </div>
          </div>

          {/* ===== Hours + Schedule ===== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className={`${panel} mt-14 p-5 sm:p-8`}
          >
            <h3 className={`${T.h2} text-slate-900`}>{t('how.hoursTitle', { defaultValue: 'Working Hours & Fast Scheduling' })}</h3>

            <div className="mt-6 grid lg:grid-cols-2 gap-6">
              {/* hours */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="flex items-center gap-2 bg-slate-50 px-5 py-3 border-b border-slate-200">
                  <Clock className="w-5 h-5 text-[rgb(30,50,90)]" />
                  <h4 className={`${T.h3} text-slate-900`}>{t('how.workingHours', { defaultValue: 'Working hours' })}</h4>
                </div>

                <ul className="px-5 py-4 space-y-3 flex-1">
                  {rows.map((r) => {
                    const today = r.days.includes(now.day)
                    return (
                      <li key={r.label} className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2 ${today ? 'bg-sky-50 ring-1 ring-sky-100' : ''}`}>
                        <span className={`${T.body} text-slate-800`}>
                          <b className="font-semibold">{r.label}:</b>{' '}
                          {r.hrs ? `${fmt(r.hrs[0])} – ${fmt(r.hrs[1])}` : t('how.closed', { defaultValue: 'Closed' })}
                        </span>
                        {r.hrs && r.note && <span className="rounded-full bg-slate-100 text-slate-600 px-3 py-1 text-xs font-medium">{r.note}</span>}
                      </li>
                    )
                  })}
                </ul>

                <div className="px-5 pb-4">
                  <div className="h-px bg-slate-200 mb-4" />
                  <p className={`flex items-center gap-2 ${T.body}`} aria-live="polite">
                    <span className="relative flex w-3 h-3">
                      {status.open && !reduce && <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />}
                      <span className={`relative w-3 h-3 rounded-full ${status.open ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    </span>
                    <b className={`font-semibold ${status.open ? 'text-emerald-700' : 'text-slate-700'}`}>
                      {status.open ? t('how.openNow', { defaultValue: 'Open now' }) : t('how.closedNow', { defaultValue: 'Closed now' })}
                    </b>
                    <span className="text-slate-600">— {status.text}</span>
                  </p>
                </div>

                <a href={PHONE.href} className={`flex items-center gap-2 bg-rose-50 hover:bg-rose-100 border-t border-rose-100 px-5 py-3 ${T.body} text-rose-800 transition-colors`}>
                  <Siren className="w-5 h-5 shrink-0" />
                  <span>
                    <b className="font-semibold">{t('how.urgent', { defaultValue: 'Urgent dental pain? Call us:' })}</b>{' '}
                    <span dir="ltr">{PHONE.display}</span>
                  </span>
                </a>
              </div>

              {/* schedule tool */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="flex items-center gap-2 bg-slate-50 px-5 py-3 border-b border-slate-200">
                  <CalendarDays className="w-5 h-5 text-[rgb(30,50,90)]" />
                  <h4 className={`${T.h3} text-slate-900`}>{t('how.scheduleTool', { defaultValue: 'Quick schedule tool' })}</h4>
                </div>

                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {/* treatment */}
                    <label className="block">
                      <span className={`${T.small} text-slate-500`}>{t('how.chooseTreatment', { defaultValue: 'Choose treatment' })}</span>
                      <span className="relative block mt-1">
                        <select
                          value={treatment}
                          onChange={(e) => setTreatment(e.target.value)}
                          className={`w-full appearance-none rounded-xl border border-slate-200 bg-white ps-4 pe-10 py-3 ${T.small} font-medium text-slate-800 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 transition cursor-pointer`}
                        >
                          {TREATMENTS.map((tr) => (
                            <option key={tr.key} value={tr.key}>{treatmentLabel(tr.key, tr.label)}</option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      </span>
                    </label>

                    {/* date */}
                    <div>
                      <span className={`${T.small} text-slate-500`}>{t('how.chooseDate', { defaultValue: 'Choose date' })}</span>
                      <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-1.5 py-1.5">
                        <button
                          onClick={() => { setDateIdx((i) => Math.max(0, i - 1)); setSlot(null) }}
                          disabled={dateIdx === 0}
                          aria-label={t('how.prevDay', { defaultValue: 'Previous day' })}
                          className="w-9 h-9 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent flex items-center justify-center cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                        </button>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={dateIdx}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.15 }}
                            className="text-center leading-tight"
                          >
                            {date && (
                              <>
                                <span className={`block ${T.small} font-semibold text-slate-900`}>{dateLabel(date).tag}</span>
                                <span className="block text-xs text-slate-500">{dateLabel(date).short}</span>
                              </>
                            )}
                          </motion.span>
                        </AnimatePresence>
                        <button
                          onClick={() => { setDateIdx((i) => Math.min(dates.length - 1, i + 1)); setSlot(null) }}
                          disabled={dateIdx >= dates.length - 1}
                          aria-label={t('how.nextDay', { defaultValue: 'Next day' })}
                          className="w-9 h-9 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent flex items-center justify-center cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* time */}
                  <div>
                    <span className={`${T.small} text-slate-500`}>{t('how.preferredTime', { defaultValue: 'Preferred time' })}</span>
                    <div className="mt-1 grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup">
                      {slots.map((s) => {
                        const past = date && isoDate(date) === todayIso && s <= nowLocal
                        const selected = slot === s
                        return (
                          <button
                            key={s}
                            role="radio"
                            aria-checked={selected}
                            disabled={!!past}
                            onClick={() => setSlot(s)}
                            className={`rounded-xl border py-2.5 ${T.small} font-medium transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed
                              ${selected
                                ? 'bg-[rgb(30,50,90)] border-[rgb(30,50,90)] text-white shadow-md scale-[1.03]'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'}`}
                          >
                            {fmt(s)}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button onClick={schedule} className={`${btnPrimary} w-full mt-auto`}>
                    {t('how.scheduleBtn', { defaultValue: 'Schedule My Appointment' })}
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <p className={`${T.small} text-slate-500 text-center`}>
                    {t('how.note', { defaultValue: 'We’ll confirm your appointment by phone or text.' })}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}