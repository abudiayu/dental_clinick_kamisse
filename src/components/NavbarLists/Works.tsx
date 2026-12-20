import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowUpRight, X, ChevronLeft, ChevronRight, Star, Stethoscope, Clock,
  CalendarCheck, Quote, Sparkles, MoveHorizontal, CheckCircle2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/* =====================================================================
   HOW TO ADD YOUR IMAGES (links)
   In CASES below, paste an image link into `before` and `after`.
   Example: before: 'https://example.com/photo.jpg'
   Tip: open the image in its own tab, right click > "Copy image address",
   and paste it. Leave '' to show the colored placeholder.
   The names, quotes and numbers are SAMPLE content: replace them
   with your real cases.
   ===================================================================== */

type Cat = 'smile' | 'implants' | 'veneers' | 'ortho' | 'whitening' | 'family'

type CaseItem = {
  id: string
  cat: Cat
  title: string
  treatment: string
  doctor: string
  duration: string
  visits: string
  rating: number
  quote: string
  patient: string
  before: string // image link
  after: string  // image link
}

const CASES: CaseItem[] = [
  {
    id: 'c1', cat: 'smile', title: 'Full Smile Transformation', treatment: 'Porcelain veneers · 8 teeth',
    doctor: 'Dr. Sarah Chen', duration: '3 weeks', visits: '2 appointments', rating: 5,
    quote: 'I can finally smile with confidence again!', patient: 'A. M.',
    before: 'https://media.istockphoto.com/id/177419223/photo/destructed-teeth.jpg?s=612x612&w=0&k=20&c=wbrZl0OK8mxlTswlTPgaqwGNhMw9N_Cm6rDfglafj2g=',
    after: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaY7adriLXa4edzzyq0E3_plRcAiqJ_g9jw9bosxwIaA9U5CSeMscHCn4&s=10',
  },
  {
    id: 'c2', cat: 'implants', title: 'Advanced Dental Implant', treatment: 'Implant restoration · single molar',
    doctor: 'Dr. Ravi Patel', duration: '4 months', visits: '3 appointments', rating: 5,
    quote: 'Feels exactly like my own tooth. No pain at all.', patient: 'T. K.',
    before: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDCuOmdS-EJiPNVh_hCuJBE4BJQ5JQOoUO10emcf7QIx9wfrlT0PKV5Qjm&s=10',
     after: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5QNv5XhwevYD5tAZLg2YO0uWzFJ77CulU9pmTxleX28IGktRe7upJySg&s=10',
  },
{
    id: 'c3', cat: 'ortho', title: 'Clear Aligners', treatment: 'Invisible aligners · 12 months',
    doctor: 'Dr. Lena Müller', duration: '12 months', visits: 'Monthly checks', rating: 5,
    quote: 'Nobody noticed I was wearing them, but everyone sees the result.', patient: 'S. B.',
    before: 'https://www.shutterstock.com/image-photo/oral-health-irregular-shaped-teeth-260nw-1396461383.jpg',
    after: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2bjZRQ_3uDUkXIIXkgPs5lAg8cef1_dZFeh2_FuNP7DHIDDnfH3azwJs8&s=10',
  },
  {
    id: 'c4', cat: 'veneers', title: 'Natural Composite Bonding', treatment: 'Chipped tooth repair · bonding',
    doctor: 'Dr. Sarah Chen', duration: '1 visit', visits: '1 appointment', rating: 5,
    quote: 'Fixed in one visit. I couldn’t believe how natural it looks.', patient: 'F. A.',
    before: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
    after: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c5', cat: 'whitening', title: 'Professional Laser Whitening', treatment: 'In-clinic whitening · 1 session',
    doctor: 'Dental hygiene team', duration: '60 minutes', visits: '1 appointment', rating: 5,
    quote: 'Brighter by several shades in a single hour.', patient: 'M. H.',
    before: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=800&q=80',
    after: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'c6', cat: 'family', title: 'Family Care Programme', treatment: 'Check-ups · sealants · cleaning',
    doctor: 'Dr. Lena Müller', duration: 'Ongoing', visits: 'Every 6 months', rating: 5,
    quote: 'The whole family comes here now, even the kids are relaxed.', patient: 'L. B.',
    before: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
    after: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
  },
]

const CATS: Cat[] = ['smile', 'implants', 'veneers', 'ortho', 'whitening', 'family']

const CAT_LABEL: Record<Cat, string> = {
  smile: 'Smile Makeovers',
  implants: 'Dental Implants',
  veneers: 'Veneers & Bonding',
  ortho: 'Orthodontics',
  whitening: 'Teeth Whitening',
  family: 'Family Care',
}

const CAT_SHORT: Record<Cat, string> = {
  smile: 'Smile Makeover',
  implants: 'Implants',
  veneers: 'Cosmetic Care',
  ortho: 'Orthodontics',
  whitening: 'Whitening',
  family: 'Family Care',
}

// Placeholder look while an image link is empty or fails to load
const TONE: Record<Cat, string> = {
  smile:     'from-rose-200 via-pink-300 to-fuchsia-400',
  implants:  'from-sky-200 via-blue-300 to-indigo-400',
  veneers:   'from-amber-200 via-orange-300 to-rose-300',
  ortho:     'from-teal-200 via-emerald-300 to-cyan-400',
  whitening: 'from-cyan-100 via-sky-200 to-blue-300',
  family:    'from-violet-200 via-purple-300 to-indigo-300',
}

// "What we did": 3 steps per treatment type
const STEPS: Record<Cat, [string, string][]> = {
  smile:     [['Smile analysis', 'We studied the face, lips and tooth shape to design the ideal smile.'], ['Digital preview', 'The patient saw the new smile before any treatment started.'], ['Veneers fitted', 'Custom porcelain veneers were bonded for a natural, lasting result.']],
  implants:  [['3D scan & plan', 'A 3D scan mapped the bone to place the implant with precision.'], ['Implant placement', 'The titanium implant was placed comfortably under local anaesthesia.'], ['Crown fitted', 'After healing, a custom crown completed the tooth.']],
  veneers:   [['Assessment', 'We checked the tooth and matched the exact shade.'], ['Shaping & bonding', 'Tooth-coloured resin was layered and sculpted by hand.'], ['Polish & finish', 'The surface was polished to blend with the neighbouring teeth.']],
  ortho:     [['Scan & plan', 'A digital scan created a step-by-step movement plan.'], ['Aligner stages', 'A series of clear aligners gently moved the teeth.'], ['Retainer', 'A retainer keeps the new position for the long term.']],
  whitening: [['Shade check', 'We recorded the starting shade and protected the gums.'], ['Laser whitening', 'Professional gel and light were applied in short cycles.'], ['Aftercare', 'The patient received tips to keep the result bright.']],
  family:    [['Exam & cleaning', 'A gentle check-up and professional cleaning for every age.'], ['Prevention', 'Sealants and fluoride to protect young teeth.'], ['Regular plan', 'A simple reminder schedule for the whole family.']],
}

/* ---------- One typography scale for the whole section ---------- */
const T = {
  h1: 'text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight',
  h2: 'text-2xl sm:text-3xl font-bold tracking-tight',
  h3: 'text-lg font-semibold',
  body: 'text-base',
  small: 'text-sm',
  btn: 'text-sm font-semibold',
}

/* ---------- Image (from a link) with graceful fallback ---------- */
function Visual({ src, alt, tone, label }: { src: string; alt: string; tone: string; label?: string }) {
  const [failed, setFailed] = useState(false)

  // try again whenever the link changes
  useEffect(() => setFailed(false), [src])

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    )
  }
  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${tone} flex items-center justify-center`} aria-label={alt}>
      <div className="absolute -top-8 -end-8 w-32 h-32 rounded-full bg-white/25" />
      <div className="absolute -bottom-10 -start-6 w-36 h-36 rounded-full bg-white/15" />
      <span className="relative text-5xl drop-shadow" aria-hidden>🦷</span>
      {label && <span className={`absolute bottom-3 ${T.small} font-semibold text-white/90`}>{label}</span>}
    </div>
  )
}

/* ---------- Draggable before / after slider (used in the detail view) ---------- */
function Compare({ item, beforeLabel, afterLabel }: { item: CaseItem; beforeLabel: string; afterLabel: string }) {
  const [pos, setPos] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const update = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    const rtl = getComputedStyle(box.current!).direction === 'rtl'
    const x = rtl ? r.right - clientX : clientX - r.left
    setPos(Math.min(100, Math.max(0, (x / r.width) * 100)))
  }
  const down = (e: PointerEvent) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX) }
  const move = (e: PointerEvent) => { if (dragging.current) update(e.clientX) }
  const up = () => { dragging.current = false }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5))
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5))
  }

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={`${beforeLabel} / ${afterLabel}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onKeyDown={key}
      className="relative aspect-[4/3] w-full select-none touch-none overflow-hidden rounded-2xl bg-slate-200 cursor-ew-resize outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
    >
      <Visual src={item.after} alt={afterLabel} tone={TONE[item.cat]} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Visual src={item.before} alt={beforeLabel} tone="from-slate-300 via-slate-400 to-slate-500" />
      </div>

      <span className={`absolute top-3 start-3 rounded-full bg-black/55 text-white px-3 py-1 ${T.small} font-medium backdrop-blur`}>{beforeLabel}</span>
      <span className={`absolute top-3 end-3 rounded-full bg-white/90 text-slate-800 px-3 py-1 ${T.small} font-medium backdrop-blur`}>{afterLabel}</span>

      <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]" style={{ insetInlineStart: `${pos}%` }}>
        <span className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-xl flex items-center justify-center text-[rgb(30,50,90)]">
          <MoveHorizontal className="w-5 h-5" />
        </span>
      </div>
    </div>
  )
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} / 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < n ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
      ))}
    </span>
  )
}

export default function Works() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Cat | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  // Translate every text (falls back to the English defaults above)
  const cases = useMemo(
    () =>
      CASES.map((c) => ({
        ...c,
        title:     t(`works.cases.${c.id}.title`,     { defaultValue: c.title }),
        treatment: t(`works.cases.${c.id}.treatment`, { defaultValue: c.treatment }),
        doctor:    t(`works.cases.${c.id}.doctor`,    { defaultValue: c.doctor }),
        duration:  t(`works.cases.${c.id}.duration`,  { defaultValue: c.duration }),
        visits:    t(`works.cases.${c.id}.visits`,    { defaultValue: c.visits }),
        quote:     t(`works.cases.${c.id}.quote`,     { defaultValue: c.quote }),
      })),
    [t],
  )

  const catLabel = (c: Cat) => t(`works.cat.${c}`, { defaultValue: CAT_LABEL[c] })
  const catShort = (c: Cat) => t(`works.catShort.${c}`, { defaultValue: CAT_SHORT[c] })

  const visible = filter === 'all' ? cases : cases.filter((c) => c.cat === filter)
  const openIdx = openId ? cases.findIndex((c) => c.id === openId) : -1
  const current = openIdx >= 0 ? cases[openIdx] : null

  const go = (dir: 1 | -1) => {
    const list = visible.length ? visible : cases
    const i = list.findIndex((c) => c.id === openId)
    setOpenId(list[(i + dir + list.length) % list.length].id)
  }

  // Lock scroll + keyboard controls while the detail view is open
  useEffect(() => {
    if (!openId) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [openId])

  const beforeLabel = t('works.before', { defaultValue: 'Before' })
  const afterLabel = t('works.after', { defaultValue: 'After' })

  const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} bg-[rgb(30,50,90)] text-white hover:bg-[rgb(20,35,70)] transition-colors cursor-pointer`
  const btnLight = `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} bg-white text-slate-800 border border-slate-200 hover:border-sky-300 transition-colors cursor-pointer`

  return (
    <section id="works" className="font-sans text-slate-800 bg-[#f4f6fa]">
      {/* ===== Hero band ===== */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[rgb(20,35,70)] via-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white text-center px-6 pt-32 md:pt-40 pb-24 md:pb-28">
        <div className="pointer-events-none absolute -top-20 -start-20 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -end-16 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative max-w-3xl mx-auto">
          <span className={`inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 ${T.small} mb-5`}>
            <Sparkles className="w-4 h-4" />
            {t('works.badge', { defaultValue: 'Our work' })}
          </span>
          <h2 className={T.h1}>{t('works.title', { defaultValue: 'Our Work Gallery' })}</h2>
          <p className={`mt-4 text-white/80 ${T.body}`}>
            {t('works.subtitle', { defaultValue: 'Real smiles, real transformations. Browse our treatment results and see what we did.' })}
          </p>
        </motion.div>
      </div>

      <div className="relative -mt-10 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          {/* ===== Filter tabs ===== */}
          <div className="bg-white rounded-2xl shadow-[0_12px_40px_-20px_rgba(30,50,90,0.4)] p-2">
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
              {(['all', ...CATS] as const).map((key) => {
                const active = filter === key
                const count = key === 'all' ? cases.length : cases.filter((c) => c.cat === key).length
                return (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(key)}
                    className={`relative shrink-0 rounded-xl px-4 py-2.5 ${T.small} font-medium transition-colors cursor-pointer
                      ${active ? 'text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    {active && (
                      <motion.span layoutId="works-tab" className="absolute inset-0 rounded-xl bg-[rgb(30,50,90)]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                    )}
                    <span className="relative flex items-center gap-2 whitespace-nowrap">
                      {key === 'all' ? t('works.all', { defaultValue: 'All Results' }) : catLabel(key)}
                      <span className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ===== Gallery grid ===== */}
          <motion.div layout className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {visible.map((c, i) => (
                <motion.article
                  layout
                  key={c.id}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                  className="group bg-white rounded-3xl overflow-hidden shadow-[0_16px_40px_-22px_rgba(30,50,90,0.45)] hover:shadow-[0_26px_60px_-24px_rgba(30,50,90,0.55)] hover:-translate-y-1 transition-all duration-300"
                >
                  <button onClick={() => setOpenId(c.id)} className="block w-full text-start cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 rounded-3xl">
                    {/* media: before | after */}
                    <div className="relative aspect-[4/3] grid grid-cols-2 bg-slate-200 overflow-hidden">
                      <div className="relative overflow-hidden">
                        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                          <Visual src={c.before} alt={beforeLabel} tone="from-slate-300 via-slate-400 to-slate-500" />
                        </div>
                      </div>
                      <div className="relative overflow-hidden">
                        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                          <Visual src={c.after} alt={afterLabel} tone={TONE[c.cat]} />
                        </div>
                      </div>
                      <div className="absolute inset-y-0 start-1/2 w-px bg-white/80" />
                      <span className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center text-[rgb(30,50,90)]">
                        <MoveHorizontal className="w-4 h-4" />
                      </span>

                      <span className="absolute top-3 start-3 rounded-full bg-black/55 text-white px-3 py-1 text-xs font-medium backdrop-blur">{beforeLabel}</span>
                      <span className="absolute top-3 end-3 rounded-full bg-white/90 text-slate-800 px-3 py-1 text-xs font-medium backdrop-blur">{afterLabel}</span>

                      {/* hover overlay */}
                      <div className="absolute inset-0 bg-[rgb(20,35,70)]/0 group-hover:bg-[rgb(20,35,70)]/45 transition-colors duration-300 flex items-end justify-center pb-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 ${T.small} font-semibold text-[rgb(30,50,90)] translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300`}>
                          {t('works.viewCase', { defaultValue: 'View case study' })}
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>

                    {/* text */}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className={`${T.h3} text-slate-900 leading-snug`}>{c.title}</h3>
                        <span className="shrink-0 rounded-full bg-sky-50 text-sky-700 px-3 py-1 text-xs font-medium">{catShort(c.cat)}</span>
                      </div>
                      <p className={`mt-1 ${T.small} text-slate-500`}>{c.treatment}</p>
                      <p className={`${T.small} text-slate-500`}>{c.doctor}</p>
                      <div className="h-px bg-slate-100 my-4" />
                      <div className="flex items-center gap-2">
                        <Stars n={c.rating} />
                        <span className={`${T.small} text-slate-600 line-clamp-1`}>“{c.quote}”</span>
                      </div>
                    </div>
                  </button>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* ===== CTA ===== */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 rounded-3xl bg-gradient-to-r from-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-start"
          >
            <p className={T.h2}>{t('works.cta', { defaultValue: 'Ready for your own transformation? Let’s discuss your smile goals.' })}</p>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
              <button onClick={() => navigate('/booking')} className={`${btnLight} !border-transparent`}>
                <CalendarCheck className="w-4 h-4" />
                {t('works.book', { defaultValue: 'Book a Smile Consultation' })}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ===== Case study detail ===== */}
      <AnimatePresence>
        {current && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenId(null)}
            className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={current.title}
              key={current.id}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl"
            >
              {/* top bar */}
              <div className="sticky top-0 z-10 flex items-center justify-between bg-white/90 backdrop-blur px-4 sm:px-6 py-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <button onClick={() => go(-1)} aria-label={t('works.prev', { defaultValue: 'Previous case' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button onClick={() => go(1)} aria-label={t('works.next', { defaultValue: 'Next case' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <span className={`ms-2 ${T.small} text-slate-500`}>{openIdx + 1} / {cases.length}</span>
                </div>
                <button onClick={() => setOpenId(null)} aria-label={t('menu.closeMenu', { defaultValue: 'Close' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 p-4 sm:p-6 lg:p-8">
                {/* left: compare */}
                <div className="lg:sticky lg:top-20 self-start">
                  <Compare item={current} beforeLabel={beforeLabel} afterLabel={afterLabel} />
                  <p className={`mt-3 ${T.small} text-slate-500 text-center`}>
                    {t('works.drag', { defaultValue: 'Drag the handle to compare before and after' })}
                  </p>
                </div>

                {/* right: details */}
                <div>
                  <span className={`inline-block rounded-full bg-sky-50 text-sky-700 px-3 py-1 ${T.small} font-medium`}>{catLabel(current.cat)}</span>
                  <h3 className={`${T.h2} text-slate-900 mt-3`}>{current.title}</h3>
                  <p className={`${T.body} text-slate-600 mt-1`}>{current.treatment}</p>

                  {/* facts */}
                  <dl className="mt-6 grid grid-cols-2 gap-3">
                    {[
                      { icon: Stethoscope, label: t('works.doctor', { defaultValue: 'Dentist' }), value: current.doctor },
                      { icon: Clock, label: t('works.duration', { defaultValue: 'Duration' }), value: current.duration },
                      { icon: CalendarCheck, label: t('works.visits', { defaultValue: 'Visits' }), value: current.visits },
                      { icon: Star, label: t('works.rating', { defaultValue: 'Patient rating' }), value: `${current.rating} / 5` },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                        <dt className={`flex items-center gap-2 ${T.small} text-slate-500`}>
                          <Icon className="w-4 h-4 text-[rgb(30,50,90)]" />
                          {label}
                        </dt>
                        <dd className={`${T.body} font-semibold text-slate-900 mt-1`}>{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* what we did */}
                  <h4 className={`${T.h3} text-slate-900 mt-8`}>{t('works.whatWeDid', { defaultValue: 'What we did' })}</h4>
                  <ol className="mt-4 space-y-4">
                    {STEPS[current.cat].map(([title, desc], i) => (
                      <li key={i} className="flex gap-4">
                        <span className="relative flex flex-col items-center">
                          <span className="w-8 h-8 rounded-full bg-[rgb(30,50,90)] text-white flex items-center justify-center text-sm font-semibold">{i + 1}</span>
                          {i < STEPS[current.cat].length - 1 && <span className="flex-1 w-px bg-slate-200 mt-1" />}
                        </span>
                        <div className="pb-2">
                          <p className={`${T.body} font-semibold text-slate-900`}>{t(`works.steps.${current.cat}.s${i + 1}Title`, { defaultValue: title })}</p>
                          <p className={`${T.small} text-slate-600 mt-0.5`}>{t(`works.steps.${current.cat}.s${i + 1}Desc`, { defaultValue: desc })}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  {/* result */}
                  <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className={`${T.small} text-emerald-900`}>
                      {t('works.result', { defaultValue: 'Result: a healthier, more natural-looking smile that lasts, planned and checked by our dentist at every stage.' })}
                    </p>
                  </div>

                  {/* testimonial */}
                  <figure className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-5">
                    <Quote className="w-6 h-6 text-sky-400" />
                    <blockquote className={`${T.body} text-slate-800 mt-2`}>“{current.quote}”</blockquote>
                    <figcaption className="mt-3 flex items-center justify-between gap-3">
                      <span className={`${T.small} text-slate-500`}>{t('works.patient', { defaultValue: 'Patient' })} {current.patient}</span>
                      <Stars n={current.rating} />
                    </figcaption>
                  </figure>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button onClick={() => { setOpenId(null); navigate('/booking') }} className={`${btnPrimary} flex-1`}>
                      {t('works.bookSimilar', { defaultValue: 'Book this treatment' })}
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <button onClick={() => setOpenId(null)} className={btnLight}>
                      {t('works.backToGallery', { defaultValue: 'Back to gallery' })}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}