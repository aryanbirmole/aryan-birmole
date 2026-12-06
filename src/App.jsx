import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import AboutFooter from './components/AboutFooter'
import CaseStudyModal from './components/CaseStudyModal'
import CommandPalette from './components/CommandPalette'
import ExperienceSection from './components/ExperienceSection'
import KineticHero from './components/KineticHero'
import Navbar from './components/Navbar'
import ProjectIndex from './components/ProjectIndex'
import SkillsSection from './components/SkillsSection'
import ThemeScrollbar from './components/ThemeScrollbar'
import { PROJECTS } from './data/portfolioData'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const THEME_STORAGE_KEY = 'aryan-portfolio-theme'

export default function App() {
  const lenisRef = useRef(null)
  const blackoutRef = useRef(null)
  const replayCurtainRef = useRef(null)
  const isTransitioningRef = useRef(false)

  const [cutReady, setCutReady] = useState(false)
  const [revealKey, setRevealKey] = useState(0)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'light' || saved === 'dark' ? saved : 'dark'
    } catch {
      return 'dark'
    }
  })
  const [expandedProjectId, setExpandedProjectId] = useState(PROJECTS[0].id)
  const [activeCaseStudy, setActiveCaseStudy] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [])

  useEffect(() => {
    const forceTop = () => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }
    window.addEventListener('load', forceTop)
    return () => {
      window.removeEventListener('load', forceTop)
    }
  }, [])

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage access restrictions in hardened/private browsing contexts
    }
    document
      .getElementById('meta-theme-color')
      ?.setAttribute('content', theme === 'light' ? '#F3F3F5' : '#0E0E10')
  }, [theme])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    })
    lenisRef.current = lenis
    lenis.scrollTo(0, { immediate: true })

    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!cutReady) {
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
    } else {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }

    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }, [cutReady])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (!cutReady || activeCaseStudy || paletteOpen) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [cutReady, activeCaseStudy, paletteOpen])

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 440)
    return () => clearTimeout(timer)
  }, [expandedProjectId])

  const scrollToTarget = useCallback((target, options = {}) => {
    const isSectionSelector = typeof target === 'string' && target.startsWith('#')
    const mobileOffset =
      isSectionSelector && typeof window !== 'undefined' && window.innerWidth < 768 ? -24 : 0
    const resolvedOptions =
      isSectionSelector && options.offset === undefined
        ? { ...options, offset: mobileOffset }
        : options

    const lenis = lenisRef.current
    if (lenis) {
      lenis.start()
      lenis.scrollTo(target, resolvedOptions)
      return
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options.immediate ? 'instant' : 'smooth' })
    } else if (typeof target === 'string') {
      const el = document.querySelector(target)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY + mobileOffset
      window.scrollTo({ top: Math.max(0, top), behavior: options.immediate ? 'instant' : 'smooth' })
    }
  }, [])

  const handleSequenceComplete = useCallback(() => {
    setCutReady(true)
    ScrollTrigger.refresh()
  }, [])

  const resetScrollToTop = useCallback(() => {
    lenisRef.current?.stop()
    lenisRef.current?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [])

  const handleReplay = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const curtain = replayCurtainRef.current

    if (prefersReduced || !curtain || window.scrollY < 10) {
      resetScrollToTop()
      setCutReady(false)
      setRevealKey((prev) => prev + 1)
      return
    }

    if (isTransitioningRef.current) return
    isTransitioningRef.current = true

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false
      },
    })

    tl.set(curtain, { display: 'block', opacity: 0 })
      .to(curtain, {
        opacity: 1,
        duration: 0.24,
        ease: 'power2.out',
      })
      .add(() => {
        resetScrollToTop()
        setCutReady(false)
        setRevealKey((prev) => prev + 1)
      })
      .to(
        curtain,
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        },
        '+=0.05'
      )
      .set(curtain, { display: 'none' })
  }

  useEffect(() => {
    document.title = activeCaseStudy
      ? `${activeCaseStudy.title} Case Study — Aryan Birmole`
      : 'Aryan Birmole — Web Developer | Portfolio'
  }, [activeCaseStudy])

  const handleToggleTheme = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const overlay = blackoutRef.current

    if (prefersReduced || !overlay) {
      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
      return
    }

    if (isTransitioningRef.current) return
    isTransitioningRef.current = true

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false
      },
    })

    tl.set(overlay, { display: 'block', opacity: 0 })
      .to(overlay, {
        opacity: 1,
        duration: 0.28,
        ease: 'sine.inOut',
      })
      .add(() => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
      })
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.42,
          ease: 'sine.out',
        },
        '+=0.08'
      )
      .set(overlay, { display: 'none' })
  }

  return (
    <div className="velocity-grid relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <ThemeScrollbar
        hidden={!cutReady || Boolean(activeCaseStudy || paletteOpen)}
        onScrollTo={scrollToTarget}
      />

      <div
        ref={blackoutRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] hidden bg-[#0A0A0C]"
      />
      <div
        ref={replayCurtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] hidden bg-[#E11D48]"
      />

      <Navbar
        onReplay={handleReplay}
        cutReady={cutReady}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
        onScrollTo={scrollToTarget}
      />

      <main className="relative z-10">
        <KineticHero
          key={revealKey}
          revealKey={revealKey}
          onSequenceComplete={handleSequenceComplete}
          onScrollTo={scrollToTarget}
        />

        <ProjectIndex
          expandedId={expandedProjectId}
          onToggleExpand={setExpandedProjectId}
          onOpenCaseStudy={setActiveCaseStudy}
        />

        <ExperienceSection />

        <SkillsSection />
      </main>

      <div className="relative z-10">
        <AboutFooter onScrollTo={scrollToTarget} />
      </div>

      <CaseStudyModal
        project={activeCaseStudy}
        onClose={() => setActiveCaseStudy(null)}
      />

      <CommandPalette
        key={paletteOpen ? 'open' : 'closed'}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onReplay={handleReplay}
        onSelectProject={setExpandedProjectId}
        onOpenCaseStudy={setActiveCaseStudy}
        onScrollTo={scrollToTarget}
      />
    </div>
  )
}
