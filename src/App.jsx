import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import AboutFooter from './components/AboutFooter'
import CaseStudyModal from './components/CaseStudyModal'
import CommandPalette from './components/CommandPalette'
import Cursor from './components/Cursor'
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

  const [isUnknownRoute] = useState(() => {
    if (typeof window === 'undefined') return false
    const path = window.location.pathname
    return path !== '/' && path !== '/index.html'
  })
  const [initialDeepLink] = useState(() => {
    if (typeof window === 'undefined') return false
    const id = new URLSearchParams(window.location.search).get('project')
    return Boolean(id && PROJECTS.some((p) => p.id === id))
  })
  const [cutReady, setCutReady] = useState(initialDeepLink || isUnknownRoute)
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
  const [projectSelection, setProjectSelection] = useState(() => {
    const deepId =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('project')
        : null
    const matched = deepId ? PROJECTS.find((p) => p.id === deepId) : null
    return {
      id: matched ? matched.id : PROJECTS[0].id,
      seq: 0,
      dir: 1,
      mode: 'spin',
      zoom: false,
    }
  })
  const [modalState, setModalState] = useState(() => {
    if (typeof window === 'undefined') return null
    const id = new URLSearchParams(window.location.search).get('project')
    const matched = id ? PROJECTS.find((p) => p.id === id) : null
    return matched ? { project: matched, tab: 'overview' } : null
  })
  const [paletteOpen, setPaletteOpen] = useState(false)

  const handleSelectProject = useCallback(
    (nextId, explicitDir, mode = 'spin', zoom = true) => {
      setProjectSelection((prev) => {
        const prevIdx = PROJECTS.findIndex((p) => p.id === prev.id)
        const nextIdx = PROJECTS.findIndex((p) => p.id === nextId)
        const dir =
          explicitDir !== undefined
            ? explicitDir
            : nextIdx >= prevIdx
              ? 1
              : -1
        return {
          id: nextId,
          seq: prev.seq + 1,
          dir,
          mode,
          zoom,
        }
      })
    },
    []
  )

  const handleUnlockCarousel = useCallback(() => {
    setProjectSelection((prev) =>
      prev.seq === 0 && !prev.zoom ? prev : { ...prev, seq: 0, zoom: false }
    )
  }, [])

  const handlePeekProject = useCallback((nextId, explicitDir) => {
    setProjectSelection((prev) => {
      const prevIdx = PROJECTS.findIndex((p) => p.id === prev.id)
      const nextIdx = PROJECTS.findIndex((p) => p.id === nextId)
      const dir =
        explicitDir !== undefined
          ? explicitDir
          : nextIdx >= prevIdx
            ? 1
            : -1
      return {
        id: nextId,
        seq: 0,
        dir,
        mode: 'direct',
        zoom: false,
      }
    })
  }, [])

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
      void 0
    }
    document
      .getElementById('meta-theme-color')
      ?.setAttribute('content', theme === 'light' ? '#F7F7F5' : '#09090B')
  }, [theme])

  useEffect(() => {
    if (isUnknownRoute) return
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isUnknownRoute])

  useEffect(() => {
    if (isUnknownRoute) return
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
  }, [isUnknownRoute])

  useEffect(() => {
    if (!cutReady || modalState || paletteOpen) {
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
  }, [cutReady, modalState, paletteOpen])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (!cutReady || modalState || paletteOpen) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [cutReady, modalState, paletteOpen])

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
    if (isUnknownRoute) {
      document.title = '404 — Route Not Found | Aryan Birmole'
      return
    }
    document.title = modalState?.project
      ? `${modalState.project.title} — Aryan Birmole`
      : 'Aryan Birmole — Web Developer | Portfolio'
  }, [isUnknownRoute, modalState])

  const openProjectModal = useCallback((project, tab = 'overview') => {
    if (!project) return
    setModalState({ project, tab })
    const url = new URL(window.location.href)
    url.searchParams.set('project', project.id)
    window.history.replaceState(null, '', url.pathname + url.search)
  }, [])

  const closeProjectModal = useCallback(() => {
    setModalState(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project')
      window.history.replaceState(null, '', url.pathname + url.search)
    }
  }, [])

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

  if (isUnknownRoute) {
    return (
      <div className="velocity-grid flex min-h-svh flex-col items-center justify-center overflow-x-clip bg-[var(--bg-canvas)] px-5 py-16 text-[var(--ink-primary)]">
        <Cursor />
        <main className="w-full max-w-xl rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-7 sm:p-10">
          <p className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--crimson-ink)]">
            404 // ROUTE NOT FOUND
          </p>
          <h1 className="font-display mt-3 text-[length:var(--text-heading)] font-bold leading-[0.94] tracking-wide text-[var(--ink-primary)]">
            THIS PAGE DOES NOT EXIST.
          </h1>
          <p className="mt-4 text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]">
            The requested URL was not found on this portfolio. Return to the main page to browse projects, experience, and contact details.
          </p>
          <a
            href="/"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[2px] bg-[#E11D48] px-6 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.15em] text-[#F5F5F2] transition duration-150 hover:bg-[#BE123C] active:scale-[0.98]"
          >
            RETURN HOME
          </a>
        </main>
      </div>
    )
  }

  return (
    <div className="velocity-grid relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <ThemeScrollbar
        hidden={!cutReady || Boolean(modalState || paletteOpen)}
        onScrollTo={scrollToTarget}
      />

      <Cursor />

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
          skipIntro={revealKey === 0 && initialDeepLink}
          onSequenceComplete={handleSequenceComplete}
          onScrollTo={scrollToTarget}
        />

        <ProjectIndex
          activeId={projectSelection.id}
          selectionSeq={projectSelection.seq}
          selectionDir={projectSelection.dir}
          selectionMode={projectSelection.mode}
          isZoomed={projectSelection.zoom}
          onSelectProject={handleSelectProject}
          onPeekProject={handlePeekProject}
          onUnlockCarousel={handleUnlockCarousel}
          onOpenProjectModal={openProjectModal}
          onScrollTo={scrollToTarget}
        />

        <ExperienceSection />

        <SkillsSection />
      </main>

      <div className="relative z-10">
        <AboutFooter onScrollTo={scrollToTarget} />
      </div>

      <CaseStudyModal
        key={modalState ? `${modalState.project.id}-${modalState.tab}` : 'closed'}
        project={modalState?.project ?? null}
        initialTab={modalState?.tab ?? 'overview'}
        onClose={closeProjectModal}
      />

      <CommandPalette
        key={paletteOpen ? 'open' : 'closed'}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onReplay={handleReplay}
        onSelectProject={(id) => handleSelectProject(id, undefined, 'spin')}
        onOpenCaseStudy={(proj) => openProjectModal(proj, 'architecture')}
        onScrollTo={scrollToTarget}
      />
    </div>
  )
}
