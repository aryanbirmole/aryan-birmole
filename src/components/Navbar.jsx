import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Menu, Moon, RotateCcw, Search, Sun, X } from 'lucide-react'
import { NAV_LINKS, PROFILE } from '../data/portfolioData'

export default function Navbar({
  onReplay,
  cutReady,
  theme,
  onToggleTheme,
  onOpenPalette,
  onScrollTo,
}) {
  const [drawerMounted, setDrawerMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAppleDevice =
    typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.userAgent)
  const shortcutLabel = isAppleDevice ? '⌘K' : 'Ctrl K'

  const drawerRef = useRef(null)
  const layerRedRef = useRef(null)
  const layerYellowRef = useRef(null)
  const layerSurfaceRef = useRef(null)
  const linksRowRef = useRef(null)
  const drawerTlRef = useRef(null)
  const layerBottomsRef = useRef([100, 100, 100])

  const applyLayerClips = () => {
    const els = [layerRedRef.current, layerYellowRef.current, layerSurfaceRef.current]
    els.forEach((el, idx) => {
      if (!el) return
      el.style.clipPath = `inset(0% 0% ${layerBottomsRef.current[idx].toFixed(2)}% 0%)`
    })
  }

  useLayoutEffect(() => {
    if (!drawerMounted) return

    const layers = [layerRedRef.current, layerYellowRef.current, layerSurfaceRef.current].filter(
      Boolean
    )
    if (!layers.length) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      layerBottomsRef.current = [0, 0, 0]
      applyLayerClips()
      if (linksRowRef.current) {
        linksRowRef.current.style.opacity = '1'
        linksRowRef.current.style.transform = 'none'
      }
      return
    }

    drawerTlRef.current?.kill()
    const proxies = [{ b: 100 }, { b: 100 }, { b: 100 }]
    layerBottomsRef.current = [100, 100, 100]
    applyLayerClips()

    const tl = gsap.timeline()
    drawerTlRef.current = tl

    tl.set(linksRowRef.current, { opacity: 0, y: -6 })
    proxies.forEach((proxy, idx) => {
      tl.to(
        proxy,
        {
          b: 0,
          duration: 0.38,
          ease: 'power2.inOut',
          onUpdate: () => {
            layerBottomsRef.current[idx] = proxy.b
            const target = [layerRedRef.current, layerYellowRef.current, layerSurfaceRef.current][idx]
            if (target) target.style.clipPath = `inset(0% 0% ${proxy.b.toFixed(2)}% 0%)`
          },
        },
        idx * 0.075
      )
    })
    tl.to(
      linksRowRef.current,
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        ease: 'power2.out',
      },
      '-=0.18'
    )

    return () => {
      drawerTlRef.current?.kill()
    }
  }, [drawerMounted])

  const closeDrawer = (onAfterClose) => {
    setMobileOpen(false)

    const layerEls = [layerSurfaceRef.current, layerYellowRef.current, layerRedRef.current]
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!drawerMounted || prefersReduced || layerEls.some((el) => !el)) {
      setDrawerMounted(false)
      onAfterClose?.()
      return
    }

    drawerTlRef.current?.kill()
    const reverseIndices = [2, 1, 0]
    const proxies = reverseIndices.map((idx) => ({ b: layerBottomsRef.current[idx] }))

    const tl = gsap.timeline({
      onComplete: () => {
        setDrawerMounted(false)
        onAfterClose?.()
      },
    })
    drawerTlRef.current = tl

    tl.to(linksRowRef.current, {
      opacity: 0,
      y: -4,
      duration: 0.18,
      ease: 'sine.inOut',
    })

    proxies.forEach((proxy, stepIdx) => {
      const layerIdx = reverseIndices[stepIdx]
      const targetEl = layerEls[stepIdx]
      tl.to(
        proxy,
        {
          b: 100,
          duration: 0.34,
          ease: 'power2.inOut',
          onUpdate: () => {
            layerBottomsRef.current[layerIdx] = proxy.b
            if (targetEl) targetEl.style.clipPath = `inset(0% 0% ${proxy.b.toFixed(2)}% 0%)`
          },
        },
        0.08 + stepIdx * 0.065
      )
    })
  }

  const handleToggleMobile = () => {
    if (mobileOpen) {
      closeDrawer()
    } else {
      setMobileOpen(true)
      setDrawerMounted(true)
    }
  }

  const navigateTarget = (href) => {
    if (onScrollTo) {
      onScrollTo(href === '#hero' ? 0 : href)
      return
    }
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleNavClick = (e, href, fromMobile = false) => {
    e.preventDefault()
    if (fromMobile || drawerMounted) {
      closeDrawer(() => navigateTarget(href))
    } else {
      navigateTarget(href)
    }
  }

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-canvas)]/92 text-[var(--ink-primary)] backdrop-blur-xs transition-opacity duration-500 ${
        cutReady ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8">
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, '#hero', drawerMounted)}
          className="font-display text-lg font-bold tracking-[0.14em] text-[var(--ink-primary)] sm:text-xl"
        >
          {PROFILE.name}
        </a>

        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="font-mono text-[11px] tracking-[0.18em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              if (drawerMounted) {
                closeDrawer(onOpenPalette)
              } else {
                onOpenPalette()
              }
            }}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] font-mono text-[11px] tracking-[0.12em] text-[var(--ink-muted)] transition-colors hover:border-[var(--crimson)] hover:text-[var(--ink-primary)] sm:w-auto sm:px-3"
            title={`Open Command Palette (${shortcutLabel})`}
            aria-label="Open command palette"
          >
            <Search className="h-3.5 w-3.5 text-[var(--crimson-ink)]" />
            <span className="hidden sm:inline">{shortcutLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-[116px] sm:px-3"
            title="Toggle Charcoal / Quartz theme"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 shrink-0 text-[var(--signal-yellow)]" />
                <span className="hidden sm:inline">QUARTZ</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 shrink-0 text-[var(--crimson-ink)]" />
                <span className="hidden sm:inline">CHARCOAL</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (drawerMounted) {
                closeDrawer(onReplay)
              } else {
                onReplay()
              }
            }}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-[104px] sm:gap-2 sm:px-3"
            title="Replay opening sequence"
            aria-label="Replay opening sequence"
          >
            <span className="hidden h-1.5 w-1.5 bg-[var(--crimson)] sm:inline-block" />
            <span className="hidden sm:inline">REPLAY</span>
            <RotateCcw className="h-3.5 w-3.5 text-[var(--signal-yellow)] sm:h-3 sm:w-3" />
          </button>

          <button
            type="button"
            onClick={handleToggleMobile}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {drawerMounted && (
        <div
          ref={drawerRef}
          className="relative overflow-hidden border-t border-[var(--hairline)] md:hidden"
        >
          <div
            ref={layerRedRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[#E11D48]"
            style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          />
          <div
            ref={layerYellowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#FACC15]"
            style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          />
          <nav
            ref={layerSurfaceRef}
            className="relative z-30 border-b border-[var(--hairline)] bg-[var(--bg-canvas)] px-4 py-2"
            style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          >
            <div
              ref={linksRowRef}
              className="flex flex-col divide-y divide-[var(--hairline)]"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href, true)}
                  className="flex items-center justify-center py-3 font-mono text-xs font-medium tracking-[0.18em] text-[var(--ink-primary)] transition-colors hover:text-[var(--crimson-ink)]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
