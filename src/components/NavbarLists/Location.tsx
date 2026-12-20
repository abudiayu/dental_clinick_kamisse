import { motion, AnimatePresence } from 'motion/react'
import {
  Phone, MapPin, Clock, MessageCircle, Check, Navigation,
  LocateFixed, ExternalLink, X, CalendarCheck, Footprints,
} from 'lucide-react'
import { useState } from 'react'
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

const MAP_EMBED = `https://www.google.com/maps?q=${CLINIC.lat},${CLINIC.lng}&z=17&output=embed`
const MAP_PLACE = `https://www.google.com/maps/search/?api=1&query=${CLINIC.lat},${CLINIC.lng}`

export default function Location() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [origin, setOrigin] = useState('')
  const [locating, setLocating] = useState(false)
  const [showInfo, setShowInfo] = useState(true)

  const perks = [
    t('location.perk1', { defaultValue: 'Easy to find in the city centre' }),
    t('location.perk2', { defaultValue: 'Friendly, welcoming team' }),
    t('location.perk3', { defaultValue: 'Walk-ins and emergencies welcome' }),
  ]

  function openDirections(from?: string) {
    const start = (from ?? origin).trim()
    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${CLINIC.lat},${CLINIC.lng}` +
      (start ? `&origin=${encodeURIComponent(start)}` : '')
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function useMyLocation() {
    if (!navigator.geolocation) return openDirections('')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const here = `${pos.coords.latitude},${pos.coords.longitude}`
        setOrigin(t('location.myLocation', { defaultValue: 'My location' }))
        openDirections(here)
      },
      () => {
        setLocating(false)
        openDirections('')
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden px-6 md:px-10 py-20 md:py-28 bg-gradient-to-b from-[#faf7f2] via-[#f4efe7] to-[#eef1f6]"
    >
      {/* soft background blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-200/40 blur-3xl" />

      <div className="relative max-w-7xl mx-auto">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-wide text-[rgb(30,50,90)] uppercase">
            {t('location.title', { defaultValue: 'Visit Us' })}
          </h2>
          <p className="mt-4 text-base md:text-lg text-slate-600">
            {t('location.subtitle', {
              defaultValue: 'Your neighbourhood dental family • Easy to reach from anywhere in Dessie',
            })}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-stretch">
          {/* ================= Left: contact card ================= */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_20px_60px_-20px_rgba(30,50,90,0.35)] border border-white"
          >
            <h3 className="text-2xl font-bold text-slate-900 leading-snug">
              {t('location.cardTitle', { defaultValue: 'Contact & visitor information' })}
            </h3>
            <p className="text-slate-500 mt-1">
              {t('location.cardSub', { defaultValue: 'Warm care, clear directions, no stress.' })}
            </p>

            {/* welcome chip */}
            <div className="mt-5 flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
                <span className="text-lg">🦷</span>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
              </div>
              <span className="text-sm bg-[#f3efe8] text-slate-700 rounded-full px-4 py-2">
                {t('location.welcome', { defaultValue: 'We’re here to welcome you! • Call or text anytime' })}
              </span>
            </div>

            <div className="h-px bg-slate-200 my-6" />

            {/* contact rows */}
            <ul className="space-y-4 text-slate-800">
              <li className="flex items-center gap-3 flex-wrap">
                <Phone className="w-5 h-5 text-[rgb(30,50,90)] shrink-0" />
                <span>
                  <b>{t('location.talk', { defaultValue: 'Talk to us:' })}</b>{' '}
                  <a href={CLINIC.phoneHref} dir="ltr" className="hover:text-sky-700 transition-colors">
                    {CLINIC.phone}
                  </a>
                </span>
                <a
                  href={CLINIC.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm bg-[#f3efe8] hover:bg-[#ebe5da] rounded-full px-3 py-1 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t('location.textOrCall', { defaultValue: 'Text or Call' })}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[rgb(30,50,90)] shrink-0 mt-0.5" />
                <span>
                  <b>{t('location.visit', { defaultValue: 'Visit us:' })}</b>{' '}
                  {t('location.address', { defaultValue: 'Yesuf Hajii Building, Dessie, Amhara, Ethiopia' })}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[rgb(30,50,90)] shrink-0" />
                <span>
                  <b>{t('location.hoursLabel', { defaultValue: 'Hours:' })}</b>{' '}
                  {t('location.hours', { defaultValue: CLINIC.hours })}
                </span>
              </li>
            </ul>

            <div className="h-px bg-slate-200 my-6" />

            {/* perks */}
            <ul className="space-y-2 text-sm text-slate-700">
              {perks.map((p, i) => (
                <motion.li
                  key={p}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                  {p}
                </motion.li>
              ))}
            </ul>

            {/* Find your way */}
            <div className="mt-6 rounded-2xl bg-[#f8f3ea] border border-[#eadfca] p-5">
              <h4 className="font-bold text-lg text-slate-900">
                {t('location.findWay', { defaultValue: 'Find your way here' })}
              </h4>

              <div className="mt-3 relative">
                <Navigation className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && openDirections()}
                  placeholder={t('location.placeholder', { defaultValue: 'Enter your starting point…' })}
                  className="w-full rounded-xl border border-slate-200 bg-white ps-10 pe-12 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 transition"
                />
                <button
                  onClick={useMyLocation}
                  aria-label={t('location.useMyLocation', { defaultValue: 'Use my location' })}
                  title={t('location.useMyLocation', { defaultValue: 'Use my location' })}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-sky-700 hover:bg-sky-50 transition cursor-pointer"
                >
                  <LocateFixed className={`w-4 h-4 ${locating ? 'animate-pulse' : ''}`} />
                </button>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openDirections()}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-white border border-slate-200 hover:border-sky-300 rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 shadow-sm cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-red-500" />
                  {t('location.getDirections', { defaultValue: 'Get Google Maps Directions' })}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/booking')}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[rgb(30,50,90)] hover:bg-[rgb(20,35,70)] text-white rounded-xl py-3 px-4 text-sm font-semibold shadow-md transition-colors cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  {t('location.bookVisit', { defaultValue: 'Book Your Visit' })}
                </motion.button>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2 text-sm text-slate-600">
              <Footprints className="w-4 h-4 mt-0.5 shrink-0" />
              {t('location.tip', {
                defaultValue: 'Tip: tap the locate icon to share your position and get step-by-step directions.',
              })}
            </p>
          </motion.div>

          {/* ================= Right: map ================= */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative min-h-[420px] lg:min-h-[640px] rounded-3xl overflow-hidden shadow-[0_20px_60px_-20px_rgba(30,50,90,0.45)] border-4 border-white bg-slate-200"
          >
            <iframe
              title={t('location.mapTitle', { defaultValue: 'Clinic location on Google Maps' })}
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />

            {/* floating clinic info card */}
            <AnimatePresence>
              {showInfo && (
                <motion.div
                  initial={{ opacity: 0, y: -16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.96 }}
                  transition={{ delay: 0.4, duration: 0.35 }}
                  className="absolute top-4 right-4 left-4 sm:left-auto sm:w-80 bg-white/95 backdrop-blur rounded-2xl shadow-xl p-4 flex gap-3"
                >
                  <div className="relative w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <span className="absolute inset-0 rounded-full bg-amber-300/50 animate-ping" />
                    <span className="relative text-2xl">🦷</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 leading-snug">
                      {t('location.clinicName', { defaultValue: 'Dr. Mohammed Zein Dental Clinic' })}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t('location.clinicType', { defaultValue: 'Dental clinic' })}
                    </p>
                    <p className="text-xs text-slate-500">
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

            {/* open in maps button */}
            <a
              href={MAP_PLACE}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-white/95 backdrop-blur hover:bg-white rounded-full px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-lg transition"
            >
              <ExternalLink className="w-4 h-4" />
              {t('location.openMaps', { defaultValue: 'Open in Google Maps' })}
            </a>

            {/* call button */}
            <a
              href={CLINIC.phoneHref}
              className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-[rgb(30,50,90)] hover:bg-[rgb(20,35,70)] text-white rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg transition-colors"
            >
              <Phone className="w-4 h-4" />
              {t('location.callNow', { defaultValue: 'Call now' })}
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  )
}