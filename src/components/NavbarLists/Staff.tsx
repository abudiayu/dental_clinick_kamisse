import {
  motion, AnimatePresence, useReducedMotion,
  useMotionValue, useSpring, useMotionTemplate,
} from 'motion/react'
import {
  ArrowUpRight, X, ChevronLeft, ChevronRight, Sparkles, Quote,
  GraduationCap, Award, CalendarCheck, Users,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/* =====================================================================
   EDIT THE TEAM HERE
   - photo: paste an image link, or leave '' for the built-in illustrated
     avatar. Use only photos you have permission to use.
   - Names, degrees and years below come from your translation files
     where available. Items marked SAMPLE are placeholders: replace them
     with your real team and real details before publishing.
   ===================================================================== */

type Group = 'dentist' | 'hygienist' | 'coordinator'

type Member = {
  id: string
  group: Group
  photo: string
  skin: string
  hair: string
  long: boolean
  name: string
  role: string
  years: string
  badge1: string
  badge2: string
  quote: string
  bio: string
  education: string
  skills: string[]
  stats?: [string, string][]
}

const TEAM: Member[] = [
  {
    id: 'm1', group: 'dentist', photo: '', skin: '#f1c9a5', hair: '#3b2a20', long: true,
    name: 'Dr. Sarah Chen', role: 'Cosmetic Dentist', years: '14+', // years: SAMPLE
    badge1: 'Harvard', badge2: 'Cosmetic Dentistry',
    quote: 'Every smile has a story, and I’m honored to help write the happiest chapter.', // SAMPLE
    bio: 'Dr. Chen specialises in smile makeovers, veneers and natural-looking colour matching.',
    education: 'DDS, Harvard · MSc Cosmetic Dentistry, King’s College London',
    skills: ['Porcelain veneers', 'Digital smile design', 'Composite bonding'],
  },
  {
    id: 'm2', group: 'dentist', photo: '', skin: '#b97a56', hair: '#1f1612', long: false,
    name: 'Dr. James Okafor', role: 'Oral Surgeon', years: '15+',
    badge1: 'Johns Hopkins', badge2: 'FFDRCSI',
    quote: 'Restoring both confidence and function is the most rewarding work I can do.', // SAMPLE
    bio: 'Dr. Okafor has over 15 years of surgical experience in implants and complex extractions.',
    education: 'BDS, Univ. of Lagos · FFDRCSI · Cert. Oral Surgery, Johns Hopkins',
    skills: ['Implant surgery', 'Bone grafting', 'Wisdom teeth'],
  },
  {
    id: 'm3', group: 'dentist', photo: '', skin: '#e3b896', hair: '#6b4426', long: true,
    name: 'Dr. Lena Müller', role: 'Orthodontist', years: '9+', // years: SAMPLE
    badge1: 'LMU Munich', badge2: 'Invisalign',
    quote: 'Seeing patients bloom when their smile is transformed never gets old.', // SAMPLE
    bio: 'Dr. Müller specialises in clear aligners, ceramic braces and orthodontics for children.',
    education: 'Dr. med. dent., LMU · MSc Orthodontics, Univ. of Manchester',
    skills: ['Invisalign', 'Ceramic braces', 'Children’s orthodontics'],
  },
  {
    id: 'm4', group: 'dentist', photo: '', skin: '#d9a37c', hair: '#161616', long: false,
    name: 'Dr. Ravi Patel', role: 'Implantologist', years: '12+', // years: SAMPLE
    badge1: 'AIIMS Delhi', badge2: 'Implantology',
    quote: 'A tooth that looks, feels and works like your own is the goal every time.', // SAMPLE
    bio: 'Dr. Patel has placed 2,700+ implants with a 99.2% success rate.',
    education: 'BDS, Manipal · MDS Implantology, AIIMS New Delhi',
    skills: ['Full-arch implants', 'All-on-4', 'Advanced surgery'],
    stats: [['2,700+', 'Implants placed'], ['99.2%', 'Success rate']],
  },
  // SAMPLE people below: replace with your real hygienist and coordinator
  {
    id: 'm5', group: 'hygienist', photo: '', skin: '#c58d68', hair: '#2b1d14', long: true,
    name: 'Hanna Tesfaye', role: 'Lead Dental Hygienist', years: '8+',
    badge1: 'Hygiene Lead', badge2: 'Preventive Care',
    quote: 'Your comfort is my top priority during every cleaning.',
    bio: 'Hanna leads our hygiene team, focusing on gentle cleaning, gum health and prevention.',
    education: 'Diploma in Dental Hygiene',
    skills: ['Deep cleaning', 'Gum care', 'Oral health coaching'],
  },
  {
    id: 'm6', group: 'coordinator', photo: '', skin: '#8d5a3b', hair: '#140f0b', long: true,
    name: 'Selam Bekele', role: 'Patient Care Coordinator', years: '5+',
    badge1: 'Patient Care', badge2: 'Scheduling',
    quote: 'My job is to make every visit easy from the first call.',
    bio: 'Selam is the friendly voice who books your visit, answers questions and follows up after treatment.',
    education: 'Healthcare Administration',
    skills: ['Appointments', 'Treatment plans', 'Follow-up care'],
  },
]

const FILTERS: ('all' | Group)[] = ['all', 'dentist', 'hygienist', 'coordinator']
const FILTER_LABEL: Record<'all' | Group, string> = {
  all: 'All Team',
  dentist: 'Dentists & Specialists',
  hygienist: 'Hygienists',
  coordinator: 'Care Coordinators',
}

const COAT: Record<Group, string> = { dentist: '#ffffff', hygienist: '#2dd4bf', coordinator: '#6366f1' }

/* ---------- One typography scale for the whole section ---------- */
const T = {
  h1: 'text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight',
  h2: 'text-2xl sm:text-3xl font-bold tracking-tight',
  h3: 'text-lg font-semibold',
  body: 'text-base',
  small: 'text-sm',
  btn: 'text-sm font-semibold',
}

/* =====================================================================
   3D scene (three.js): floating tooth, orbiting teeth, mirror, sparkles
   ===================================================================== */
function makeTooth(white: THREE.Material, root: THREE.Material) {
  const g = new THREE.Group()
  const geo = new THREE.SphereGeometry(1, 64, 48)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const a = Math.atan2(v.z, v.x)
    if (v.y > 0) v.y += 0.16 * Math.cos(2 * a) * v.y // cusps on top
    if (v.y < 0) {
      const k = 1 - 0.28 * Math.min(1, -v.y) // taper towards the roots
      v.x *= k
      v.z *= k
    }
    v.x *= 1.18
    v.z *= 0.92
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  g.add(new THREE.Mesh(geo, white))

  const rootGeo = new THREE.ConeGeometry(0.3, 1.25, 32, 1)
  ;[-0.42, 0.42].forEach((x, i) => {
    const r = new THREE.Mesh(rootGeo, root)
    r.position.set(x, -1.45, 0)
    r.rotation.z = Math.PI + (i === 0 ? 0.12 : -0.12)
    g.add(r)
  })
  return g
}

function Scene3D({ reduce }: { reduce: boolean }) {
  const mount = useRef<HTMLDivElement>(null)
  const [ok, setOk] = useState(true)

  useEffect(() => {
    const el = mount.current
    if (!el) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setOk(false)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    camera.position.set(0, 0.2, 9)

    // reflections + lights
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex
    scene.add(new THREE.AmbientLight(0xffffff, 0.35))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(4, 5, 6)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.6)
    rim.position.set(-5, 2, -4)
    scene.add(rim)

    // materials
    const enamel = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1,
    })
    const rootMat = new THREE.MeshPhysicalMaterial({ color: 0xefe6d2, roughness: 0.4, clearcoat: 0.4 })
    const gold = new THREE.MeshStandardMaterial({
      color: 0xf5c76b, metalness: 0.9, roughness: 0.22, emissive: 0x6b4a00, emissiveIntensity: 0.35,
    })
    const steel = new THREE.MeshStandardMaterial({ color: 0xdbe4f0, metalness: 1, roughness: 0.14 })
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xbfe3ff, metalness: 0.2, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.55,
    })

    const rig = new THREE.Group()
    scene.add(rig)

    // main tooth
    const main = makeTooth(enamel, rootMat)
    main.scale.setScalar(1.05)
    main.position.y = 0.45
    rig.add(main)

    // glow rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 })
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.025, 16, 160), ringMat)
    ring1.rotation.x = 1.25
    rig.add(ring1)
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.018, 16, 160),
      new THREE.MeshBasicMaterial({ color: 0xf5c76b, transparent: true, opacity: 0.55 }),
    )
    ring2.rotation.set(1.05, 0.4, 0)
    rig.add(ring2)

    // orbiting small teeth
    const orbit: { o: THREE.Object3D; r: number; s: number; p: number; y: number }[] = []
    for (let i = 0; i < 6; i++) {
      const t = makeTooth(enamel, rootMat)
      const sc = 0.26 + (i % 3) * 0.08
      t.scale.setScalar(sc)
      rig.add(t)
      orbit.push({ o: t, r: 2.7 + (i % 2) * 0.35, s: 0.28 + i * 0.045, p: (i / 6) * Math.PI * 2, y: -0.6 + (i % 3) * 0.7 })
    }

    // sparkles
    const sparkles: { o: THREE.Mesh; x: number; y: number; z: number; p: number }[] = []
    const sparkGeo = new THREE.OctahedronGeometry(0.13)
    ;[[-2.4, 1.9, 0.6], [2.5, 2.1, -0.4], [-2.9, -1.4, 0.4], [1.9, -1.9, 0.8], [0.2, 2.9, -0.8]].forEach(([x, y, z], i) => {
      const m = new THREE.Mesh(sparkGeo, gold)
      m.scale.set(0.7, 1.8, 0.7)
      m.position.set(x, y, z)
      rig.add(m)
      sparkles.push({ o: m, x, y, z, p: i * 1.3 })
    })

    // dental mirror
    const mirror = new THREE.Group()
    mirror.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 24, 64), steel))
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), glass)
    disc.position.z = 0.01
    mirror.add(disc)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 20), steel)
    handle.position.y = -1.5
    mirror.add(handle)
    mirror.position.set(2.85, 0.9, 0.3)
    mirror.rotation.z = -0.5
    rig.add(mirror)

    // sizing
    const resize = () => {
      const w = el.clientWidth || 1
      const h = el.clientHeight || 1
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      // keep everything in view on narrow screens
      camera.position.z = camera.aspect < 0.9 ? 11.5 : camera.aspect < 1.2 ? 10 : 9
    }
    resize()
    const ro = new ResizeObserver(() => { resize(); if (reduce) renderer.render(scene, camera) })
    ro.observe(el)

    // pointer parallax
    const target = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    const onLeave = () => { target.x = 0; target.y = 0 }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    // render loop (paused when off-screen or tab hidden)
    let visible = true
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting }, { threshold: 0.01 })
    io.observe(el)
    const clock = new THREE.Clock()
    let raf = 0

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) return
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime

      main.rotation.y += dt * 0.45
      main.position.y = 0.45 + Math.sin(t * 1.1) * 0.12
      ring1.rotation.z += dt * 0.25
      ring2.rotation.z -= dt * 0.35

      orbit.forEach(({ o, r, s, p, y }) => {
        const a = t * s + p
        o.position.set(Math.cos(a) * r, y + Math.sin(t * 0.9 + p) * 0.22, Math.sin(a) * r * 0.55)
        o.rotation.y += dt * 0.8
        o.rotation.z = Math.sin(t * 0.7 + p) * 0.3
      })
      sparkles.forEach(({ o, p }) => {
        o.rotation.y += dt * 1.4
        o.scale.y = 1.4 + Math.sin(t * 2.2 + p) * 0.6
      })
      mirror.rotation.y = Math.sin(t * 0.8) * 0.5
      mirror.position.y = 0.9 + Math.sin(t * 1.2) * 0.12

      rig.rotation.y += (target.x * 0.5 - rig.rotation.y) * 0.06
      rig.rotation.x += (target.y * 0.25 - rig.rotation.x) * 0.06

      renderer.render(scene, camera)
    }

    if (reduce) {
      main.rotation.y = 0.6
      orbit.forEach(({ o, r, p, y }) => o.position.set(Math.cos(p) * r, y, Math.sin(p) * r * 0.55))
      renderer.render(scene, camera)
    } else {
      frame()
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material
        if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose())
      })
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reduce])

  if (!ok) {
    return (
      <div className="w-full h-full flex items-center justify-center text-8xl" aria-hidden>
        🦷
      </div>
    )
  }
  return <div ref={mount} className="w-full h-full touch-pan-y" aria-hidden />
}

/* =====================================================================
   Avatar: photo link, or an illustrated fallback
   ===================================================================== */
function Avatar({ m, variant }: { m: Member; variant: string }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [m.photo])
  const coat = COAT[m.group]
  const id = `av-${m.id}-${variant}`

  if (m.photo && !failed) {
    return (
      <img
        src={m.photo}
        alt={m.name}
        loading="lazy"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    )
  }
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" role="img" aria-label={m.name}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#c7d2fe" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${id})`} />
      <circle cx="165" cy="35" r="50" fill="#fff" opacity="0.45" />
      {m.long && <ellipse cx="100" cy="102" rx="47" ry="54" fill={m.hair} />}
      <path d="M26 200 Q34 138 100 136 Q166 138 174 200Z" fill={coat} stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="86" y="118" width="28" height="26" rx="10" fill={m.skin} />
      <circle cx="100" cy="92" r="38" fill={m.skin} />
      <path d="M61 90 Q60 48 100 48 Q140 48 139 90 Q126 66 100 66 Q74 66 61 90Z" fill={m.hair} />
      <circle cx="87" cy="96" r="3.6" fill="#2a1a12" />
      <circle cx="113" cy="96" r="3.6" fill="#2a1a12" />
      <path d="M86 110 Q100 124 114 110" stroke="#b4535f" strokeWidth="4" fill="none" strokeLinecap="round" />
      {m.group === 'dentist' ? (
        <>
          <path d="M82 140 L100 176 L118 140Z" fill="#0ea5e9" opacity="0.9" />
          <path d="M70 142 Q62 176 92 182" stroke="#1e3a8a" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="94" cy="183" r="6" fill="#1e3a8a" />
        </>
      ) : m.group === 'hygienist' ? (
        <path d="M84 138 L100 164 L116 138Z" fill={m.skin} />
      ) : (
        <>
          <path d="M62 88 Q60 46 100 46 Q140 46 138 88" stroke="#1e3a8a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="54" y="82" width="12" height="24" rx="6" fill="#1e3a8a" />
          <path d="M60 104 Q64 128 92 124" stroke="#1e3a8a" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="94" cy="124" r="5" fill="#1e3a8a" />
        </>
      )}
    </svg>
  )
}

/* =====================================================================
   3D tilt wrapper (cards react to the mouse, layers pop out)
   ===================================================================== */
function Tilt({ children, disabled }: { children: ReactNode; disabled: boolean }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const sx = useSpring(rx, { stiffness: 180, damping: 16 })
  const sy = useSpring(ry, { stiffness: 180, damping: 16 })
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.65), transparent 55%)`
  const [hover, setHover] = useState(false)

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 16)
    rx.set(-(py - 0.5) * 16)
    gx.set(px * 100)
    gy.set(py * 100)
    setHover(true)
  }
  const leave = () => { rx.set(0); ry.set(0); setHover(false) }

  return (
    <div style={{ perspective: 1100 }} className="h-full" onPointerMove={move} onPointerLeave={leave}>
      <motion.div
        style={{ rotateX: sx, rotateY: sy, transformStyle: 'preserve-3d' }}
        className="relative h-full rounded-3xl bg-white shadow-[0_22px_50px_-24px_rgba(30,50,90,0.5)] hover:shadow-[0_38px_70px_-26px_rgba(30,50,90,0.6)] transition-shadow duration-300"
      >
        {children}
        <motion.div
          aria-hidden
          style={{ background: glare, opacity: hover ? 1 : 0 }}
          className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300 mix-blend-soft-light"
        />
      </motion.div>
    </div>
  )
}

const Z = {
  low:  '[transform:translateZ(22px)]',
  mid:  '[transform:translateZ(38px)]',
  high: '[transform:translateZ(60px)]',
  top:  '[transform:translateZ(85px)]',
}

/* =====================================================================
   Main component
   ===================================================================== */
export default function Staff() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const reduce = !!useReducedMotion()
  const gridRef = useRef<HTMLDivElement>(null)

  const [filter, setFilter] = useState<'all' | Group>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  // translated copy of the team (falls back to the English defaults above)
  const team = useMemo(
    () =>
      TEAM.map((m) => ({
        ...m,
        name:      t(`staff.members.${m.id}.name`,      { defaultValue: m.name }),
        role:      t(`staff.members.${m.id}.role`,      { defaultValue: m.role }),
        badge1:    t(`staff.members.${m.id}.badge1`,    { defaultValue: m.badge1 }),
        badge2:    t(`staff.members.${m.id}.badge2`,    { defaultValue: m.badge2 }),
        quote:     t(`staff.members.${m.id}.quote`,     { defaultValue: m.quote }),
        bio:       t(`staff.members.${m.id}.bio`,       { defaultValue: m.bio }),
        education: t(`staff.members.${m.id}.education`, { defaultValue: m.education }),
        skills:    m.skills.map((s, i) => t(`staff.members.${m.id}.skill${i + 1}`, { defaultValue: s })),
        stats:     m.stats?.map(([v, l], i) => [v, t(`staff.members.${m.id}.stat${i + 1}`, { defaultValue: l })] as [string, string]),
      })),
    [t],
  )

  const visible = filter === 'all' ? team : team.filter((m) => m.group === filter)
  const openIdx = openId ? team.findIndex((m) => m.id === openId) : -1
  const current = openIdx >= 0 ? team[openIdx] : null
  const groupLabel = (g: 'all' | Group) => t(`staff.filter.${g}`, { defaultValue: FILTER_LABEL[g] })
  const yrs = (y: string) => `${y} ${t('staff.yrs', { defaultValue: 'yrs experience' })}`

  const go = (dir: 1 | -1) => {
    const list = visible.length ? visible : team
    const i = list.findIndex((m) => m.id === openId)
    setOpenId(list[(i + dir + list.length) % list.length].id)
  }

  useEffect(() => {
    if (!openId) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenId(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [openId])

  const book = (id?: string) => {
    setOpenId(null)
    navigate(id ? `/booking?doctor=${id}` : '/booking')
    window.scrollTo({ top: 0 })
  }

  const seeSupport = () => {
    setFilter('hygienist')
    setTimeout(() => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }

  const btnPrimary = `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} bg-gradient-to-r from-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white hover:brightness-110 transition cursor-pointer`
  const btnLight = `inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} bg-white text-slate-800 border border-slate-200 hover:border-sky-300 transition-colors cursor-pointer`

  return (
    <section id="staff" className="font-sans text-slate-800 bg-[#f4f6fa]">
      {/* ===== Hero with 3D scene ===== */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[rgb(14,26,56)] via-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white px-6 md:px-10 pt-28 md:pt-32 pb-28 md:pb-36">
        <div className="pointer-events-none absolute -top-24 -start-24 w-80 h-80 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -end-16 w-96 h-96 rounded-full bg-indigo-400/25 blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 items-center gap-6 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-start order-2 lg:order-1"
          >
            <span className={`inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 ${T.small} mb-5`}>
              <Sparkles className="w-4 h-4" />
              {t('staff.badge', { defaultValue: 'Meet our specialists • Care you can trust' })}
            </span>
            <h2 className={T.h1}>{t('staff.title', { defaultValue: 'The Hands & Hearts Behind Your Smile' })}</h2>
            <p className={`mt-4 text-white/80 ${T.body} max-w-xl mx-auto lg:mx-0`}>
              {t('staff.subtitle', { defaultValue: 'A dedicated team of dentists, specialists and care professionals committed to gentle, personalised dentistry.' })}
            </p>
            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-3">
              <button onClick={() => book()} className={`${btnLight} !border-transparent`}>
                <CalendarCheck className="w-4 h-4" />
                {t('staff.ctaBook', { defaultValue: 'Book with Your Dentist' })}
              </button>
              <button
                onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className={`inline-flex items-center gap-2 rounded-xl py-3 px-5 ${T.btn} text-white border border-white/30 hover:bg-white/10 transition cursor-pointer`}
              >
                <Users className="w-4 h-4" />
                {t('staff.meet', { defaultValue: 'Meet the team' })}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative order-1 lg:order-2 h-[300px] sm:h-[380px] lg:h-[460px]"
          >
            <div className="pointer-events-none absolute inset-8 rounded-full bg-sky-300/20 blur-3xl" />
            <Scene3D reduce={reduce} />
          </motion.div>
        </div>
      </div>

      <div className="relative -mt-16 md:-mt-20 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          {/* ===== Filter tabs ===== */}
          <div className="bg-white rounded-2xl shadow-[0_12px_40px_-20px_rgba(30,50,90,0.4)] p-2">
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
              {FILTERS.map((key) => {
                const active = filter === key
                const count = key === 'all' ? team.length : team.filter((m) => m.group === key).length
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
                      <motion.span layoutId="staff-tab" className="absolute inset-0 rounded-xl bg-[rgb(30,50,90)]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                    )}
                    <span className="relative flex items-center gap-2 whitespace-nowrap">
                      {groupLabel(key)}
                      <span className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ===== Team grid ===== */}
          <div ref={gridRef} className="scroll-mt-24" />
          <motion.div layout className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
            <AnimatePresence mode="popLayout">
              {visible.map((m, i) => (
                <motion.div
                  layout
                  key={m.id}
                  initial={{ opacity: 0, y: 30, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <Tilt disabled={reduce}>
                    <div className="h-full flex flex-col items-center text-center p-6 sm:p-7" style={{ transformStyle: 'preserve-3d' }}>
                      {/* avatar + floating badges */}
                      <div className={`relative ${Z.high}`}>
                        <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full p-1.5 bg-gradient-to-br from-sky-300 via-indigo-300 to-amber-200 shadow-xl">
                          <div className="relative w-full h-full rounded-full overflow-hidden bg-white">
                            <Avatar m={m} variant="card" />
                          </div>
                        </div>
                        <span className={`absolute -bottom-2 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 whitespace-nowrap rounded-full bg-[rgb(30,50,90)] text-white px-3 py-1 text-xs font-medium shadow-lg ${Z.top}`}>
                          {m.badge1}
                        </span>
                      </div>

                      <span className={`mt-5 rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-medium ${Z.mid}`}>
                        {m.badge2}
                      </span>

                      <div className={`mt-3 ${Z.mid}`}>
                        <h3 className={`${T.h3} text-slate-900`}>{m.name}</h3>
                        <p className={`${T.small} text-slate-600 mt-0.5`}>{m.role}</p>
                        <p className={`${T.small} text-slate-500`}>{yrs(m.years)}</p>
                      </div>

                      <p className={`mt-4 w-full rounded-2xl bg-amber-50 border border-amber-100 text-slate-700 px-4 py-3 ${T.small} ${Z.low}`}>
                        “{m.quote}”
                      </p>

                      <button
                        onClick={() => setOpenId(m.id)}
                        className={`mt-auto pt-5 ${Z.high}`}
                      >
                        <span className={`inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 px-5 py-2.5 ${T.btn} text-slate-800 shadow-sm transition-colors cursor-pointer`}>
                          {t('staff.viewProfile', { defaultValue: 'View Profile & Bio' })}
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </button>
                    </div>
                  </Tilt>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* ===== Bottom CTA ===== */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-14 rounded-3xl bg-gradient-to-r from-[rgb(30,50,90)] to-[rgb(40,75,140)] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-start"
          >
            <p className={T.h2}>{t('staff.cta', { defaultValue: 'Want to consult with a specific specialist? Choose your dentist when you book.' })}</p>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
              <button onClick={() => book()} className={`${btnLight} !border-transparent`}>
                <CalendarCheck className="w-4 h-4" />
                {t('staff.ctaBook', { defaultValue: 'Book with Your Dentist' })}
              </button>
              <button onClick={seeSupport} className={`inline-flex items-center justify-center gap-2 rounded-xl py-3 px-5 ${T.btn} text-white border border-white/30 hover:bg-white/10 transition cursor-pointer`}>
                <Users className="w-4 h-4" />
                {t('staff.ctaSupport', { defaultValue: 'Meet the Support Staff' })}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ===== Profile modal ===== */}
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
              aria-label={current.name}
              key={current.id}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-white/90 backdrop-blur px-4 sm:px-6 py-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <button onClick={() => go(-1)} aria-label={t('staff.prev', { defaultValue: 'Previous' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button onClick={() => go(1)} aria-label={t('staff.next', { defaultValue: 'Next' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <span className={`ms-2 ${T.small} text-slate-500`}>{openIdx + 1} / {team.length}</span>
                </div>
                <button onClick={() => setOpenId(null)} aria-label={t('menu.closeMenu', { defaultValue: 'Close' })} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-start">
                  <div className="w-36 h-36 shrink-0 rounded-full p-1.5 bg-gradient-to-br from-sky-300 via-indigo-300 to-amber-200 shadow-xl">
                    <div className="w-full h-full rounded-full overflow-hidden bg-white">
                      <Avatar m={current} variant="modal" />
                    </div>
                  </div>
                  <div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      <span className="rounded-full bg-[rgb(30,50,90)] text-white px-3 py-1 text-xs font-medium">{current.badge1}</span>
                      <span className="rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-medium">{current.badge2}</span>
                    </div>
                    <h3 className={`${T.h2} text-slate-900 mt-3`}>{current.name}</h3>
                    <p className={`${T.body} text-slate-600`}>{current.role}</p>
                    <p className={`${T.small} text-slate-500`}>{yrs(current.years)}</p>
                  </div>
                </div>

                <p className={`${T.body} text-slate-700 mt-6`}>{current.bio}</p>

                {current.stats && (
                  <dl className="mt-6 grid grid-cols-2 gap-3">
                    {current.stats.map(([v, l]) => (
                      <div key={l} className="rounded-2xl bg-sky-50 border border-sky-100 p-4 text-center">
                        <dd className={`${T.h2} text-[rgb(30,50,90)]`}>{v}</dd>
                        <dt className={`${T.small} text-slate-600`}>{l}</dt>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-4 flex gap-3">
                  <GraduationCap className="w-5 h-5 text-[rgb(30,50,90)] shrink-0 mt-0.5" />
                  <div>
                    <p className={`${T.small} text-slate-500`}>{t('staff.education', { defaultValue: 'Education & training' })}</p>
                    <p className={`${T.body} font-medium text-slate-900`}>{current.education}</p>
                  </div>
                </div>

                <h4 className={`${T.h3} text-slate-900 mt-6 flex items-center gap-2`}>
                  <Award className="w-5 h-5 text-[rgb(30,50,90)]" />
                  {t('staff.focus', { defaultValue: 'Areas of focus' })}
                </h4>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {current.skills.map((s) => (
                    <li key={s} className={`rounded-full bg-sky-50 text-sky-800 border border-sky-100 px-4 py-1.5 ${T.small} font-medium`}>{s}</li>
                  ))}
                </ul>

                <figure className="mt-6 rounded-2xl bg-amber-50 border border-amber-100 p-5">
                  <Quote className="w-6 h-6 text-amber-400" />
                  <blockquote className={`${T.body} text-slate-800 mt-2`}>“{current.quote}”</blockquote>
                </figure>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button onClick={() => book(current.group === 'dentist' ? current.id : undefined)} className={`${btnPrimary} flex-1`}>
                    {current.group === 'dentist'
                      ? t('staff.bookWith', { defaultValue: 'Book with {{name}}', name: current.name })
                      : t('staff.bookVisit', { defaultValue: 'Book a visit' })}
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button onClick={() => setOpenId(null)} className={btnLight}>
                    {t('staff.back', { defaultValue: 'Back to team' })}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}