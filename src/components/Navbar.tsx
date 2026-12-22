import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowUpRight, Phone, ChevronDown, Menu, X,
  MapPin, Award, ClipboardList, Users, Smile, CalendarCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import NaveIcons from './navePages/naveIcons/naveIcons.js'
import LanguageDropdown from './languages/LanguageDropdown'

type MenuKey = 'about' | 'services'

// The theme recolors `bg-white`, so a dark `bg-white` means dark mode is on
function isDarkTheme(el: HTMLElement | null) {
  const ctx = document.createElement('canvas').getContext('2d')
  if (!el || !ctx) return false
  ctx.fillStyle = getComputedStyle(el).backgroundColor
  ctx.fillRect(0, 0, 1, 1)
  const [red, green, blue] = ctx.getImageData(0, 0, 1, 1).data
  return red + green + blue < 384
}

type MenuItem = {
  label: string
  anchor: string      // section id to scroll to on the home page
  to?: string         // if set, go to this page instead of scrolling
  desc?: string
  icon?: LucideIcon
}

export default function Navbar() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null)
  const [mobileExpanded, setMobileExpanded] = useState<MenuKey | null>(null)

  const [isDark, setIsDark] = useState(false)
  const probe = useRef<HTMLSpanElement>(null)

  const navItems: { label: string; anchor: string; menu?: MenuKey }[] = [
    { label: t('nav.home'),    anchor: 'home'                       },
    { label: t('nav.about'),   anchor: 'about',    menu: 'about'    },
    { label: t('nav.service'), anchor: 'services', menu: 'services' },
    { label: t('nav.contact'), anchor: 'contact'                    },
  ]

  // Content of the two dropdowns (all text comes from the locale files)
  const menus: Record<
    MenuKey,
    {
      title: string
      items: MenuItem[]
      card: { eyebrow: string; title: string; cta: string; icon: LucideIcon }
    }
  > = {
    services: {
      title: t('menu.services.title'),
      items: [
        { label: t('menu.services.general'),    anchor: 'services', to: '/services/general' },
        { label: t('menu.services.cleaning'),   anchor: 'services', to: '/services/cleaning' },
        { label: t('menu.services.whitening'),  anchor: 'services', to: '/services/whitening' },
        { label: t('menu.services.implants'),   anchor: 'services', to: '/services/implants' },
        { label: t('menu.services.ortho'),      anchor: 'services', to: '/services/orthodontics' },
        { label: t('menu.services.rootCanal'),  anchor: 'services', to: '/services/root-canal' },
        { label: t('menu.services.crowns'),     anchor: 'services', to: '/services/crowns' },
        { label: t('menu.services.cosmetic'),   anchor: 'services', to: '/services/cosmetic' },
        { label: t('menu.services.pediatric'),  anchor: 'services', to: '/services/children' },
        { label: t('menu.services.extraction'), anchor: 'services', to: '/services/extraction' },
        { label: t('menu.services.gum'),        anchor: 'services', to: '/services/gum' },
        { label: t('menu.services.emergency'),  anchor: 'services', to: '/services/emergency' },
      ],
      card: {
        eyebrow: t('menu.services.cardEyebrow'),
        title:   t('menu.services.cardTitle'),
        cta:     t('nav.bookNow'),
        icon:    CalendarCheck,
      },
    },
    about: {
      title: t('menu.about.title'),
      items: [
        // "Where we are" opens the /location page
        { label: t('menu.about.where'), desc: t('menu.about.whereDesc'), anchor: 'about', to: '/location', icon: MapPin },
        { label: t('menu.about.done'),  desc: t('menu.about.doneDesc'),  anchor: 'about', to: '/works', icon: Award },
        { label: t('menu.about.how'),   desc: t('menu.about.howDesc'),   anchor: 'about', to: '/howwe-work', icon: ClipboardList },
        { label: t('menu.about.staff'), desc: t('menu.about.staffDesc'), anchor: 'about', to: '/staff', icon: Users },
      ],
      card: {
        eyebrow: t('menu.about.cardEyebrow'),
        title:   t('menu.about.cardTitle'),
        cta:     t('nav.bookNow'),
        icon:    Smile,
      },
    },
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Close menus if the screen size changes
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false)
      else setActiveMenu(null)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Close mega menu with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenu(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function scrollTo(anchor: string) {
    const el = document.getElementById(anchor)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      navigate('/')
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 300)
    }
  }

  // Go to a page (if `to` is given) or scroll to a section
  function go(anchor: string, to?: string) {
    if (to) {
      navigate(to)
      window.scrollTo({ top: 0 })
    } else {
      scrollTo(anchor)
    }
  }

  function handleDesktopItem(anchor: string, to?: string) {
    setActiveMenu(null)
    go(anchor, to)
  }

  function handleMobileNav(anchor: string, to?: string) {
    setMenuOpen(false)
    setMobileExpanded(null)
    // small delay so the body scroll lock is released before scrolling
    setTimeout(() => go(anchor, to), 150)
  }

  function handleMobileBook() {
    setMenuOpen(false)
    navigate('/booking')
  }

  function handleCardBook() {
    setActiveMenu(null)
    navigate('/booking')
  }

  const current = activeMenu ? menus[activeMenu] : null

  return (
    <>
      <nav
        onMouseLeave={() => setActiveMenu(null)}
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between py-3 px-6 md:px-10 w-full border-b transition-all duration-300
        ${scrolled || activeMenu
          ? 'bg-black/60 backdrop-blur-md border-white/10'
          : 'bg-transparent border-transparent'
        }`}
      >
        <span ref={probe} aria-hidden="true" className="absolute w-0 h-0 bg-white" />

        {/* Left: logo + phone */}
        <div className="flex-1 flex items-center gap-4">
          <img
            src="/logodesign.png"
            alt="Dr Logo"
            className="h-20 w-auto object-contain cursor-pointer drop-shadow-[0_2px_8px_rgba(255,255,255,0.6)]"
            onClick={() => navigate('/')}
          />
          <a
            href="tel:+251913909509"
            dir="ltr"
            className="hidden md:flex items-center gap-2 text-white hover:text-white/80 text-base font-semibold transition-colors"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.35)' }}
            aria-label="+251 913 909 509"
          >
            <Phone className="w-4 h-4" />
            +251 913 909 509
          </a>
        </div>

        {/* Center menu (desktop only) */}
        <ul
          className="hidden md:flex items-center gap-8 text-white font-normal text-base absolute left-1/2 -translate-x-1/2"
          style={{ textShadow: '0 1px 8px rgba(0,0,0,0.2)' }}
        >
          {navItems.map(({ label, anchor, menu }) => (
            <motion.li
              key={anchor}
              onClick={() => handleDesktopItem(anchor)}
              onMouseEnter={() => {
                setIsDark(isDarkTheme(probe.current))
                setActiveMenu(menu ?? null)
              }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`cursor-pointer transition-opacity flex items-center gap-1 text-white py-6
                ${activeMenu && activeMenu !== menu ? 'opacity-70' : 'opacity-100'}`}
            >
              {label}
              {menu && (
                <ChevronDown
                  className={`w-4 h-4 stroke-[2.5] transition-transform duration-300
                    ${activeMenu === menu ? 'rotate-180' : ''}`}
                />
              )}
            </motion.li>
          ))}
        </ul>

        {/* Right: Language + Theme + (desktop) Book Now / (mobile) Hamburger */}
        <div className="flex-1 flex justify-end items-center gap-2">
          <LanguageDropdown />
          <div className="theam_changer">
            <NaveIcons />
          </div>

          {/* Book Now - desktop only */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/booking')}
            className="hidden md:flex items-center bg-[rgba(30,50,90,0.8)] text-white rounded-full pl-2 pr-6 py-2 gap-3 hover:bg-[rgba(30,50,90,1)] transition-colors group cursor-pointer"
          >
            <div className="bg-white/20 p-1.5 rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-normal">{t('nav.bookNow')}</span>
          </motion.button>

          {/* Hamburger - mobile only */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setMenuOpen(true)}
            aria-label={t('menu.openMenu')}
            aria-expanded={menuOpen}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(30,50,90,0.8)] text-white hover:bg-[rgba(30,50,90,1)] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        </div>

        {/* ===== Desktop mega dropdown ===== */}
        <AnimatePresence>
          {activeMenu && current && (
            <motion.div
              key="mega"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`hidden md:block absolute top-full left-0 right-0 backdrop-blur-xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.35)] border-t ${isDark ? 'bg-[#111827] text-[#f8fafc] border-[#334155]' : 'bg-[#e6e8ee]/95 text-[#0f172a] border-black/5'}`}
            >
              <motion.div
                key={activeMenu}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="max-w-7xl mx-auto px-10 py-12 grid grid-cols-[1fr_400px] gap-16"
              >
                {/* Left: heading + links */}
                <div>
                  <h3 className={`text-3xl font-semibold tracking-tight ${isDark ? 'text-[#f8fafc]' : 'text-[#0f172a]'}`}>{current.title}</h3>
                  <div className="w-24 h-px bg-slate-400 mt-5 mb-9" />

                  <ul className={`grid gap-x-14 gap-y-1 ${activeMenu === 'services' ? 'grid-cols-2' : 'grid-cols-1 max-w-xl'}`}>
                    {current.items.map((item, i) => {
                      const Icon = item.icon
                      return (
                        <motion.li
                          key={item.label}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.04 * i, duration: 0.25 }}
                        >
                          <button
                            onClick={() => handleDesktopItem(item.anchor, item.to)}
                            className="group w-full flex items-center gap-4 text-start py-2.5 cursor-pointer"
                          >
                            {Icon && (
                              <span className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center group-hover:text-white transition-colors duration-300 ${isDark ? 'bg-[#1f2937] text-[#38bdf8] group-hover:bg-[#0369a1]' : 'bg-[#ffffff] shadow-sm text-[#1e325a] group-hover:bg-[#1e325a]'}`}>
                                <Icon className="w-5 h-5" />
                              </span>
                            )}
                            <span className="flex-1 min-w-0">
                              <span className={`block text-2xl font-semibold leading-tight transition-all duration-300 group-hover:translate-x-1 ${isDark ? 'text-[#f8fafc] group-hover:text-[#38bdf8]' : 'text-[#0f172a] group-hover:text-[#1e46a0]'}`}>
                                {item.label}
                              </span>
                              {item.desc && (
                                <span className={`block text-sm mt-0.5 group-hover:translate-x-1 transition-transform duration-300 ${isDark ? 'text-[#a8b3c5]' : 'text-[#64748b]'}`}>
                                  {item.desc}
                                </span>
                              )}
                            </span>
                            <ArrowUpRight className={`w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ${isDark ? 'text-[#38bdf8]' : 'text-[#1e46a0]'}`} />
                          </button>
                        </motion.li>
                      )
                    })}
                  </ul>
                </div>

                {/* Right: feature card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className={`self-start rounded-xl p-6 shadow-md ${isDark ? 'bg-[#1f2937]' : 'bg-[#ffffff]'}`}
                >
                  <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-[#f8fafc]' : 'text-[#0f172a]'}`}>{current.card.eyebrow}</p>
                  <h4 className={`font-serif text-2xl font-bold leading-snug mt-3 mb-6 ${isDark ? 'text-[#f8fafc]' : 'text-[#0f172a]'}`}>{current.card.title}</h4>

                  <div className="relative h-52 rounded-lg overflow-hidden bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-700 flex items-center justify-center">
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/20" />
                    <div className="absolute -bottom-12 -left-8 w-44 h-44 rounded-full bg-white/10" />
                    <current.card.icon className="relative w-24 h-24 text-white drop-shadow-lg" strokeWidth={1.5} />
                  </div>

                  <button
                    onClick={handleCardBook}
                    className="mt-5 w-full flex items-center justify-center gap-2 bg-[rgb(30,50,90)] text-white rounded-full py-3 font-medium hover:bg-[rgb(20,35,70)] transition-colors cursor-pointer"
                  >
                    {current.card.cta}
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ===== Mobile drawer ===== */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="md:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            />

            {/* Side panel */}
            <motion.aside
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
              className="md:hidden fixed top-0 right-0 bottom-0 z-[70] w-72 max-w-[85%] bg-[rgba(20,35,70,0.97)] text-white flex flex-col shadow-2xl overflow-y-auto"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <span className="text-lg font-semibold">{t('menu.drawerTitle')}</span>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label={t('menu.closeMenu')}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Links */}
              <ul className="flex flex-col px-4 py-4 gap-1">
                {navItems.map(({ label, anchor, menu }) => (
                  <li key={anchor}>
                    <button
                      onClick={() =>
                        menu
                          ? setMobileExpanded(mobileExpanded === menu ? null : menu)
                          : handleMobileNav(anchor)
                      }
                      className="w-full flex items-center justify-between text-start px-3 py-3 rounded-lg text-base hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      {label}
                      {menu && (
                        <ChevronDown
                          className={`w-4 h-4 stroke-[2.5] transition-transform duration-300 ${mobileExpanded === menu ? 'rotate-180' : ''}`}
                        />
                      )}
                    </button>

                    {/* Accordion sub-items */}
                    <AnimatePresence initial={false}>
                      {menu && mobileExpanded === menu && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden ms-3 border-s border-white/15"
                        >
                          {menus[menu].items.map((item) => (
                            <li key={item.label}>
                              <button
                                onClick={() => handleMobileNav(item.anchor, item.to)}
                                className="w-full text-start ps-4 pe-3 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                              >
                                {item.label}
                              </button>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                ))}

                {/* Book Now after the list */}
                <li className="mt-4">
                  <button
                    onClick={handleMobileBook}
                    className="w-full flex items-center justify-center gap-3 bg-white text-[rgb(30,50,90)] rounded-full pl-2 pr-6 py-2.5 font-medium hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    <span className="bg-[rgba(30,50,90,0.9)] p-1.5 rounded-full flex items-center justify-center">
                      <ArrowUpRight className="w-4 h-4 text-white" />
                    </span>
                    <span className="text-sm">{t('nav.bookNow')}</span>
                  </button>
                </li>
              </ul>

              {/* Phone at the bottom */}
              <a
                href="tel:+251913909509"
                dir="ltr"
                className="mt-auto flex items-center gap-2 px-6 py-5 border-t border-white/10 text-white/90 hover:text-white text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                +251 913 909 509
              </a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}