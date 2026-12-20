import { motion, AnimatePresence } from 'motion/react'
import {
  Phone, MapPin, Clock, MessageCircle, Check, LocateFixed, ExternalLink,
  X, CalendarCheck, Car, Footprints, Bus, Bike, Loader2, RotateCcw, Route, Search,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/* ---------- Clinic details (edit these) ---------- */
const CLINIC = {
  lat: 10.7157272,
  lng: 39.8657737,
  phone: '+251 913 909 509',
  phoneHref: 'tel:+251913909509',
  whatsappHref: 'https://wa.me/251913909509',
  hours: 'Mon–Sat 8:00 AM – 6:00 PM', // TODO: put your real opening hours
}

/* ---------- One typography scale for the whole section ---------- */
const T = {
  h1: 'text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight',
  h3: 'text-xl font-semibold',
  body: 'text-base',
  small: 'text-sm',
  btn: 'text-sm font-semibold',
}

type Mode = 'd' | 'w' | 'r' | 'b' // Google: driving, walking, transit, bicycling
type Origin = { value: string; label: string; coords?: { lat: number; lng: number } }

const TRAVEL_MODE: Record<Mode, string> = {
  d: 'driving',
  w: 'walking',
  r: 'transit',
  b: 'bicycling',
}

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function formatKm(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

export default function Location() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const mapRef = useRef<HTMLDivElement>(null)

  const [origin, setOrigin] = useState<Origin | null>(null)
  const [mode, setMode] = useState<Mode>('d')
  const [typed, setTyped] = useState('')
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const [showInfo, setShowInfo] = useState(true)

  const modes: { key: Mode; label: string; icon: LucideIcon }[] = [
    { key: 'd', label: t('location.modeCar', { defaultValue: 'Car' }),   icon: Car },
    { key: 'w', label: t('location.modeWalk', { defaultValue: 'Walk' }), icon: Footprints },
    { key: 'r', label: t('location.modeBus', { defaultValue: 'Bus' }),   icon: Bus },
    { key: 'b', label: t('location.modeBike', { defaultValue: 'Bike' }), icon: Bike },
  ]

  const perks = [
    t('location.perk1', { defaultValue: 'Easy to find in the city centre' }),
    t('location.perk2', { defaultValue: 'Friendly, welcoming team' }),
    t('location.perk3', { defaultValue: 'Walk-ins and emergencies welcome' }),
  ]

  const destination = `${CLINIC.lat},${CLINIC.lng}`

  // Map: clinic pin by default, full route once a start point is chosen
  const mapSrc = useMemo(() => {
    if (!origin) return `https://www.google.com/maps?q=${destination}&z=17&output=embed`
    return (
      `https://www.google.com/maps?saddr=${encodeURIComponent(origin.value)}` +
      `&daddr=${destination}&dirflg=${mode}&output=embed`
    )
  }, [origin, mode, destination])

  const openInMaps = () => {
    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${destination}` +
      `&travelmode=${TRAVEL_MODE[mode]}` +
      (origin ? `&origin=${encodeURIComponent(origin.value)}` : '')
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const km = origin?.coords ? distanceKm(origin.coords, { lat: CLINIC.lat, lng: CLINIC.lng }) : null

  function revealMap() {
    // On phones/tablets the map is below the form, so bring it into view
    if (window.innerWidth < 1024) {
      setTimeout(() => mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150)
    }
  }

  function useMyLocation() {
    setError('')
    if (!navigator.geolocation) {
      setError(t('location.errUnsupported', { defaultValue: 'Your browser can’t share your location. Type your starting point instead.' }))
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setLocating(false)
        setTyped('')
        setOrigin({
          value: `${lat},${lng}`,
          label: t('location.yourLocation', { defaultValue: 'Your location' }),
          coords: { lat, lng },
        })
        revealMap()
      },
      (err) => {
        setLocating(false)
        setError(
          err.code === err.PERMISSION_DENIED
            ? t('location.errDenied', { defaultValue: 'Location permission was blocked. Allow it in your browser, or type your starting point.' })
            : t('location.errFailed', { defaultValue: 'We couldn’t find your location. Type your starting point instead.' }),
        )
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  function submitTyped(e: FormEvent) {
    e.preventDefault()
    const v = typed.trim()
    if (!v) return
    setError('')
    setOrigin({ value: v, label: v })
    revealMap()
  }

  function clearRoute() {
    setOrigin(null)
    setTyped('')
    setError('')
  }

  const btnPrimary =
    `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-4 ${T.btn} bg-[rgb(30,50,90)] text-white hover:bg-[rgb(20,35,70)] transition-colors cursor-pointer`
  const btnLight =
    `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-4 ${T.btn} bg-white text-slate-800 border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors cursor-pointer`
  const card = 'bg-white rounded-3xl p-5 sm:p-8 shadow-[0_20px_60px_-25px_rgba(30,50,90,0.35)]'

  return (
    <section id="contact" className="font-sans text-slate-800 bg-[#f4f6fa]">
      {/* ===== Hero band (also keeps the transparent navbar readable) ===== */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[rgb(20,35,70)] via-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white text-center px-6 pt-32 md:pt-40 pb-28 md:pb-32">
        <div className="pointer-events-none absolute -top-20 -start-20 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -end-16 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative max-w-3xl mx-auto"
        >
          <h2 className={T.h1}>{t('location.title', { defaultValue: 'Visit Us' })}</h2>
          <p className={`mt-4 text-white/80 ${T.body}`}>
            {t('location.subtitle', {
              defaultValue: 'Your neighbourhood dental family • Easy to reach from anywhere in Dessie',
            })}
          </p>
        </motion.div>
      </div>

      {/* ===== Content ===== */}
      <div className="relative -mt-16 md:-mt-20 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 lg:gap-8 items-stretch">
          {/* ---------- Left column ---------- */}
          <div className="flex flex-col gap-6 lg:gap-8">
            {/* Contact card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className={card}
            >
              <h3 className={`${T.h3} text-slate-900`}>
                {t('location.cardTitle', { defaultValue: 'Contact & visitor information' })}
              </h3>
              <p className={`${T.small} text-slate-500 mt-1`}>
                {t('location.cardSub', { defaultValue: 'Warm care, clear directions, no stress.' })}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="relative w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center">
                  <span aria-hidden>🦷</span>
                  <span className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <span className={`${T.small} bg-slate-100 text-slate-700 rounded-full px-4 py-2`}>
                  {t('location.welcome', { defaultValue: 'We’re here to welcome you! • Call or text anytime' })}
                </span>
              </div>

              <div className="h-px bg-slate-200 my-6" />

              <ul className={`space-y-4 ${T.body}`}>
                <li className="flex items-center gap-3 flex-wrap">
                  <Phone className="w-5 h-5 text-[rgb(30,50,90)] shrink-0" />
                  <span>
                    <b className="font-semibold">{t('location.talk', { defaultValue: 'Talk to us:' })}</b>{' '}
                    <a href={CLINIC.phoneHref} dir="ltr" className="hover:text-sky-700 transition-colors">
                      {CLINIC.phone}
                    </a>
                  </span>
                  <a
                    href={CLINIC.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 ${T.small} bg-slate-100 hover:bg-slate-200 rounded-full px-3 py-1 transition-colors`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('location.textOrCall', { defaultValue: 'Text or Call' })}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[rgb(30,50,90)] shrink-0 mt-0.5" />
                  <span>
                    <b className="font-semibold">{t('location.visit', { defaultValue: 'Visit us:' })}</b>{' '}
                    {t('location.address', { defaultValue: 'Yesuf Hajii Building, Dessie, Amhara, Ethiopia' })}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[rgb(30,50,90)] shrink-0 mt-0.5" />
                  <span>
                    <b className="font-semibold">{t('location.hoursLabel', { defaultValue: 'Hours:' })}</b>{' '}
                    {t('location.hours', { defaultValue: CLINIC.hours })}
                  </span>
                </li>
              </ul>

              <div className="h-px bg-slate-200 my-6" />

              <ul className={`space-y-2 ${T.small} text-slate-700`}>
                {perks.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span className="w-5 h-5 shrink-0 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Directions card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className={card}
            >
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[rgb(30,50,90)] text-white flex items-center justify-center">
                  <Route className="w-5 h-5" />
                </span>
                <div>
                  <h3 className={`${T.h3} text-slate-900`}>
                    {t('location.findWay', { defaultValue: 'Get directions to us' })}
                  </h3>
                  <p className={`${T.small} text-slate-500`}>
                    {t('location.findWaySub', { defaultValue: 'The route appears on the map.' })}
                  </p>
                </div>
              </div>

              {/* Step 1 */}
              <p className={`mt-6 ${T.small} font-semibold text-slate-900`}>
                <span className="inline-flex w-6 h-6 me-2 rounded-full bg-sky-100 text-sky-700 items-center justify-center">1</span>
                {t('location.step1', { defaultValue: 'Where are you starting from?' })}
              </p>

              <button onClick={useMyLocation} disabled={locating} className={`${btnPrimary} w-full mt-3 disabled:opacity-70`}>
                {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                {locating
                  ? t('location.locating', { defaultValue: 'Finding your location…' })
                  : t('location.useMyLocationBtn', { defaultValue: 'Use my current location' })}
              </button>

              <div className={`flex items-center gap-3 my-3 ${T.small} text-slate-400`}>
                <span className="h-px flex-1 bg-slate-200" />
                {t('location.or', { defaultValue: 'or' })}
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <form onSubmit={submitTyped} className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder={t('location.placeholder', { defaultValue: 'Type an address or place' })}
                    className={`w-full rounded-xl border border-slate-200 bg-white ps-10 pe-3 py-3 ${T.small} outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 transition`}
                  />
                </div>
                <button type="submit" className={`${btnLight} shrink-0`}>
                  {t('location.go', { defaultValue: 'Go' })}
                </button>
              </form>

              {error && (
                <p role="alert" className={`mt-3 ${T.small} text-red-600 bg-red-50 rounded-lg px-3 py-2`}>
                  {error}
                </p>
              )}

              {/* Step 2 */}
              <p className={`mt-6 ${T.small} font-semibold text-slate-900`}>
                <span className="inline-flex w-6 h-6 me-2 rounded-full bg-sky-100 text-sky-700 items-center justify-center">2</span>
                {t('location.step2', { defaultValue: 'How will you travel?' })}
              </p>

              <div className="mt-3 grid grid-cols-4 gap-2" role="tablist">
                {modes.map(({ key, label, icon: Icon }) => {
                  const active = mode === key
                  return (
                    <button
                      key={key}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMode(key)}
                      className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 ${T.small} font-medium transition-colors cursor-pointer
                        ${active
                          ? 'bg-[rgb(30,50,90)] border-[rgb(30,50,90)] text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300'}`}
                    >
                      <Icon className="w-5 h-5" />
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* Result */}
              <AnimatePresence>
                {origin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-6 rounded-2xl bg-sky-50 border border-sky-100 p-4">
                      <p className={`${T.small} text-slate-500`}>{t('location.routeFrom', { defaultValue: 'Route from' })}</p>
                      <p className={`${T.body} font-semibold text-slate-900 break-words`}>{origin.label}</p>
                      {km !== null && (
                        <p className={`${T.small} text-slate-600 mt-1`}>
                          {t('location.distance', { defaultValue: 'About {{distance}} away in a straight line', distance: formatKm(km) })}
                        </p>
                      )}
                      <div className="mt-4 flex flex-col sm:flex-row gap-2">
                        <button onClick={openInMaps} className={`${btnPrimary} flex-1`}>
                          <ExternalLink className="w-4 h-4" />
                          {t('location.stepByStep', { defaultValue: 'Step-by-step in Google Maps' })}
                        </button>
                        <button onClick={clearRoute} className={btnLight}>
                          <RotateCcw className="w-4 h-4" />
                          {t('location.clear', { defaultValue: 'Clear' })}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button onClick={() => navigate('/booking')} className={`${btnLight} w-full mt-6`}>
                <CalendarCheck className="w-4 h-4" />
                {t('location.bookVisit', { defaultValue: 'Book Your Visit' })}
              </button>
            </motion.div>
          </div>

          {/* ---------- Right column: map ---------- */}
          <motion.div
            ref={mapRef}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative h-[420px] sm:h-[520px] lg:h-auto lg:min-h-[640px] rounded-3xl overflow-hidden border-4 border-white shadow-[0_20px_60px_-25px_rgba(30,50,90,0.45)] bg-slate-200 scroll-mt-24"
          >
            <iframe
              key={mapSrc}
              title={t('location.mapTitle', { defaultValue: 'Clinic location on Google Maps' })}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />

            {/* Clinic info card (only when no route is shown) */}
            <AnimatePresence>
              {showInfo && !origin && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="absolute top-4 start-4 end-4 sm:start-auto sm:w-80 bg-white/95 backdrop-blur rounded-2xl shadow-xl p-4 flex gap-3"
                >
                  <div className="w-11 h-11 shrink-0 rounded-full bg-amber-100 flex items-center justify-center" aria-hidden>
                    🦷
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`${T.body} font-semibold text-slate-900 leading-snug`}>
                      {t('location.clinicName', { defaultValue: 'Dr. Mohammed Zein Dental Clinic' })}
                    </p>
                    <p className={`${T.small} text-slate-500`}>
                      {t('location.shortAddress', { defaultValue: 'Yesuf Hajii Building, Dessie' })}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowInfo(false)}
                    aria-label={t('menu.closeMenu', { defaultValue: 'Close' })}
                    className="self-start text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom actions */}
            <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-3">
              <button
                onClick={openInMaps}
                className={`inline-flex items-center gap-2 bg-white/95 backdrop-blur hover:bg-white rounded-full px-4 py-2.5 ${T.btn} text-slate-800 shadow-lg transition cursor-pointer`}
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">{t('location.openMaps', { defaultValue: 'Open in Google Maps' })}</span>
                <span className="sm:hidden">{t('location.openMapsShort', { defaultValue: 'Maps' })}</span>
              </button>
              <a
                href={CLINIC.phoneHref}
                className={`inline-flex items-center gap-2 bg-[rgb(30,50,90)] hover:bg-[rgb(20,35,70)] text-white rounded-full px-4 py-2.5 ${T.btn} shadow-lg transition-colors`}
              >
                <Phone className="w-4 h-4" />
                {t('location.callNow', { defaultValue: 'Call now' })}
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}