import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Clock, Phone } from 'lucide-react'
import { services, cases, stepImage, type Case, type ServiceSlug } from './servicesData'

function Photo({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false)
  return missing ? (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#7dd3fc] to-[#3730a3] p-4 text-center text-sm text-[#ffffff]">
      Add photo: public{src}
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setMissing(true)} className="h-full w-full object-cover" />
  )
}

function BeforeAfter({ c }: { c: Case }) {
  const [pos, setPos] = useState(50)
  return (
    <article className="overflow-hidden rounded-3xl bg-[#ffffff] shadow-lg transition-transform hover:-translate-y-1">
      <div className="relative aspect-square">
        <Photo src={c.after} alt={`After: ${c.title}`} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Photo src={c.before} alt={`Before: ${c.title}`} />
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-[#000000aa] px-3 py-1 text-xs text-[#ffffff]">Before</span>
        <span className="absolute right-3 top-3 rounded-full bg-[#ffffffdd] px-3 py-1 text-xs text-[#14233d]">After</span>
        <div className="absolute inset-y-0 w-0.5 bg-[#ffffff]" style={{ left: `${pos}%` }} />
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare before and after" className="absolute inset-x-0 bottom-3 mx-auto w-11/12 cursor-ew-resize" />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold text-[#14233d]">{c.title}</h3>
        <p className="text-sm text-[#5b6b85]">{c.detail}<br />{c.doctor}</p>
        {c.quote && <p className="mt-3 border-t border-[#e2e8f0] pt-3 text-sm">“{c.quote}”</p>}
      </div>
    </article>
  )
}

export default function ServicePage({ slug }: { slug: ServiceSlug }) {
  const s = services[slug]
  const results = cases[slug] ?? []

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  const book = (
    <Link to="/booking" className="inline-flex items-center gap-2 rounded-full bg-[#38bdf8] px-6 py-3 font-semibold text-[#0b1730]">
      Book Now <ArrowUpRight className="h-4 w-4" />
    </Link>
  )

  return (
    <main key={slug} className="min-h-screen bg-[#f4f6fb] text-[#14233d]">
      <header className="bg-gradient-to-br from-[#1b2b52] to-[#35509a] px-6 pb-20 pt-32 text-center text-[#ffffff]">
        <h1 className="text-4xl font-bold text-[#ffffff] sm:text-6xl">{s.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-[#d5def2]">{s.tagline}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {book}
          <a href="tel:+251913909509" className="inline-flex items-center gap-2 rounded-full border border-[#ffffff66] px-6 py-3">
            <Phone className="h-4 w-4" /> +251 913 909 509
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <nav className="relative -mt-8 flex gap-2 overflow-x-auto rounded-2xl bg-[#ffffff] p-2 shadow-xl">
          {Object.entries(services).map(([key, item]) => (
            <Link key={key} to={`/services/${key}`}
              className={`whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold ${key === slug ? 'bg-[#1e325a] text-[#ffffff]' : 'text-[#475569]'}`}>
              {item.title}
            </Link>
          ))}
        </nav>

        <section className="grid items-center gap-10 py-16 md:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-lg">
            <Photo src={s.image} alt={s.title} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-[#14233d]">About this treatment</h2>
            <p className="mt-4 leading-relaxed">{s.about}</p>
            <ul className="mt-6 space-y-3">
              {s.benefits.map((b) => (
                <li key={b} className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-[#0369a1]" />{b}</li>
              ))}
            </ul>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#e0f2fe] px-4 py-2 text-sm font-semibold text-[#075985]">
              <Clock className="h-4 w-4" /> {s.time}
            </p>
          </div>
        </section>

        <section className="pb-16">
          <h2 className="text-center text-3xl font-bold text-[#14233d]">How it works</h2>
          <ol className="mt-8 grid gap-7 md:grid-cols-3">
            {s.steps.map((step, i) => (
              <li key={step} className="overflow-hidden rounded-3xl bg-[#ffffff] shadow-lg transition-transform hover:-translate-y-1">
                <div className="aspect-[4/3]"><Photo src={stepImage(slug, i + 1)} alt={step} /></div>
                <div className="flex items-center gap-4 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1e325a] font-bold text-[#ffffff]">{i + 1}</span>
                  <p className="font-semibold">{step}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {results.length > 0 && (
          <section className="pb-16">
            <h2 className="text-center text-3xl font-bold text-[#14233d]">Our results</h2>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((c) => <BeforeAfter key={c.title} c={c} />)}
            </div>
          </section>
        )}

        <div className="pb-16">
          <div className="rounded-3xl bg-[#0b1730] p-8 text-center text-[#ffffff]">
            <p className="mb-5 text-2xl font-semibold">Ready to see us?</p>
            {book}
          </div>
        </div>
      </div>
    </main>
  )
}