import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { User, Phone, Mail, Calendar, MessageSquare, Stethoscope, ArrowUpRight, Loader, FlaskConical } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { bookingApi } from '../../lib/api'
import './Booking.css'

function DemoBanner() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-700 mb-4">
      <FlaskConical className="w-3.5 h-3.5 shrink-0" />
      <span>Demo mode: bookings are not sent to the clinic.</span>
    </div>
  )
}

const inputClass = 'bg-transparent w-full min-w-0 text-[#202B4D] text-sm outline-none placeholder:text-[#5E6470]/50'

// EXAMPLE HOURS: replace with the doctor's real working times.
// 0 = Sunday, 1 = Monday ... 6 = Saturday. An empty list means no times that day.
const morning = ['09:00', '10:00', '11:00']
const afternoon = ['14:00', '15:00', '16:00']
const doctorHours: Record<number, string[]> = {
  0: [],
  1: [...morning, ...afternoon],
  2: [...morning, ...afternoon],
  3: [...morning, ...afternoon],
  4: [...morning, ...afternoon],
  5: [...morning, ...afternoon],
  6: morning,
}

function Field({ label, icon: Icon, children }: { label: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="booking-field-label text-xs font-semibold text-[#5E6470]">{label}</span>
      <span className="booking-field-wrapper flex items-start gap-3 bg-[#f6f8fc] border border-[#dbe3f0] rounded-2xl px-4 py-3.5 transition-all focus-within:border-[#38bdf8] focus-within:ring-4 focus-within:ring-[#38bdf8]/20">
        <Icon className="booking-field-icon w-5 h-5 text-[#0369a1] shrink-0" />
        {children}
      </span>
    </label>
  )
}

export default function Booking() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const services: string[] = t('booking.services', { returnObjects: true }) as string[]

  const [loading,  setLoading]  = useState(false)
  const [apiError, setApiError] = useState('')
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '',
    service: '', date: '', time: '', message: '',
  })

  const slots = form.date ? doctorHours[new Date(`${form.date}T00:00`).getDay()] : []

  // Share of the required fields that are filled in
  const required = [form.fullName, form.phone, form.service, form.date, form.time]
  const progress = (required.filter(Boolean).length / required.length) * 100

  function setField(k: string, v: string) {
    setForm(f => ({ ...f, [k]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setApiError('')
    if (!form.time) {
      setApiError(t('booking.chooseTime', 'Please choose a time.'))
      return
    }
    setLoading(true)

    try {
      await bookingApi.submit({
        full_name:      form.fullName,
        phone:          form.phone,
        email:          form.email || undefined,
        service_type:   form.service,
        preferred_date: form.date,
        // The API has no time field, so the time is sent inside the message
        message:        [`Preferred time: ${form.time}`, form.message].filter(Boolean).join('\n'),
      })
      // Success → go to queue page so patient can see their position
      navigate('/queue', { state: { booked: true } })
    } catch (err) {
      console.error('[Booking] submit failed:', err)
      setApiError(err instanceof Error ? err.message : t('auth.serverUnreachable'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="booking-page min-h-screen bg-gradient-to-br from-[#e0f2fe] via-[#f4f6fb] to-[#e0e7ff] px-4 pt-28 pb-12 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto w-full max-w-6xl"
      >
        <button type="button" onClick={() => navigate('/')} className="booking_back cursor-pointer">
          <span className="bg-white/20 p-1.5 rounded-full flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4 text-white" />
          </span>
          <span>{t('booking.back')}</span>
        </button>

        <div className="mt-4 grid gap-6 lg:grid-cols-[2fr_3fr]">
          {/* Welcome panel */}
          <aside className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b1730] via-[#1e325a] to-[#35509a] p-8 md:p-10 text-[#ffffff] flex flex-col gap-6 shadow-xl">
            <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[#38bdf8]/25" />
            <p className="relative text-sm font-semibold text-[#7dd3fc]">{t('booking.clinicName')}</p>
            <h1 className="relative text-4xl md:text-5xl font-bold leading-tight text-[#ffffff]">{t('booking.title')}</h1>
            <p className="relative leading-relaxed text-[#d5def2]">{t('booking.subtitle')}</p>
            <div className="relative flex flex-1 min-h-48 items-center justify-center rounded-t-full rounded-b-3xl bg-gradient-to-br from-[#7dd3fc] to-[#3730a3]">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
                <Calendar className="h-28 w-28 text-[#ffffff]" strokeWidth={1.2} />
              </motion.div>
            </div>
            <a href="tel:+251913909509" dir="ltr" className="relative flex items-center justify-center gap-2 rounded-full border border-[#ffffff55] py-3 font-semibold">
              <Phone className="h-4 w-4" /> +251 913 909 509
            </a>
          </aside>

          {/* Form card */}
          <div className="booking-card bg-white rounded-[2rem] p-6 md:p-10 shadow-[0_20px_60px_rgba(30,50,90,0.15)]">
            <DemoBanner />

          <div className="mb-8 h-2 overflow-hidden rounded-full bg-[#e2e8f0]" aria-hidden="true">
              <div className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#4f46e5] transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>

            {apiError && (
              <div role="alert" className="mb-6 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <Field label={t('booking.fullName')} icon={User}>
                <input type="text" required value={form.fullName} onChange={e => setField('fullName', e.target.value)}
                  placeholder={t('booking.fullNamePlaceholder')} className={inputClass} />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('booking.phone')} icon={Phone}>
                  <input type="tel" required value={form.phone} onChange={e => setField('phone', e.target.value)}
                    placeholder={t('booking.phonePlaceholder')} className={inputClass} />
                </Field>
                <Field label={t('booking.email')} icon={Mail}>
                  <input type="email" value={form.email} onChange={e => setField('email', e.target.value)}
                    placeholder={t('booking.emailPlaceholder')} className={inputClass} />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('booking.service')} icon={Stethoscope}>
                  <select required value={form.service} onChange={e => setField('service', e.target.value)}
                    className={`${inputClass} cursor-pointer`}>
                    <option value="" disabled>{t('booking.selectService')}</option>
                    {services.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label={t('booking.preferredDate')} icon={Calendar}>
                  <input type="date" required value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value, time: '' }))}
                    min={new Date().toISOString().slice(0, 10)} className={`${inputClass} cursor-pointer`} />
                </Field>
              </div>

              <fieldset>
                <legend className="booking-field-label mb-2 text-xs font-semibold text-[#5E6470]">
                  {t('booking.availableTimes', 'Available times')}
                </legend>
                {slots.length === 0 ? (
                  <p className="text-sm text-[#5E6470]">
                    {form.date
                      ? t('booking.noTimes', 'No times on this day. Please choose another date.')
                      : t('booking.pickDate', 'Choose a date to see times.')}
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {slots.map(slot => (
                      <button key={slot} type="button" dir="ltr" aria-pressed={form.time === slot}
                        onClick={() => setField('time', slot)}
                        className={`rounded-xl border py-3 text-sm font-semibold cursor-pointer transition-colors ${
                          form.time === slot ? 'bg-[#1e325a] border-[#1e325a] text-[#ffffff]' : 'bg-[#f6f8fc] border-[#dbe3f0] text-[#202B4D] hover:border-[#38bdf8]'
                        }`}>
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </fieldset>

              <Field label={t('booking.message')} icon={MessageSquare}>
                <textarea rows={4} value={form.message} onChange={e => setField('message', e.target.value)}
                  placeholder={t('booking.messagePlaceholder')} className={`${inputClass} resize-none`} />
              </Field>

              <motion.button
                type="submit"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                disabled={loading}
                className="booking-submit-btn mt-2 w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1e325a] to-[#4f46e5] py-4 font-semibold text-white shadow-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" />}
                {t('booking.confirm')}
                {!loading && <ArrowUpRight className="w-5 h-5" />}
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  )
}