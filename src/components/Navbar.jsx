import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
  const [scrolled, setScrolled] = useState(false)
  const [activeHref, setActiveHref] = useState('')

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

  useEffect(() => {
    let rafId = 0

    const syncScrollState = () => {
      rafId = 0
      const y = window.scrollY
      const nextScrolled = y > 24
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))

      let nextActive = ''
      if (y >= 160) {
        const atBottom =
          window.innerHeight + y >= document.documentElement.scrollHeight - 48
        if (atBottom && NAV_LINKS.length) {
          nextActive = NAV_LINKS[NAV_LINKS.length - 1].href
        } else {
          for (const link of NAV_LINKS) {
            const el = document.querySelector(link.href)
            if (el && el.getBoundingClientRect().top <= 160) {
              nextActive = link.href
            }
          }
        }
      }
      setActiveHref((prev) => (prev === nextActive ? prev : nextActive))
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(syncScrollState)
    }

    syncScrollState()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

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

    const linkChildren = linksRowRef.current ? Array.from(linksRowRef.current.children) : []
    tl.set(linkChildren, { opacity: 0, y: -4 })
    proxies.forEach((proxy, idx) => {
      tl.to(
        proxy,
        {
          b: 0,
          duration: 0.22,
          ease: 'power3.out',
          onUpdate: () => {
            layerBottomsRef.current[idx] = proxy.b
            const target = [layerRedRef.current, layerYellowRef.current, layerSurfaceRef.current][idx]
            if (target) target.style.clipPath = `inset(0% 0% ${proxy.b.toFixed(2)}% 0%)`
          },
        },
        idx * 0.045
      )
    })
    tl.to(
      linkChildren,
      {
        opacity: 1,
        y: 0,
        duration: 0.16,
        stagger: 0.018,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
      '-=0.12'
    )

    return () => {
      drawerTlRef.current?.kill()
    }
  }, [drawerMounted])

  const closeDrawer = useCallback(
    (onAfterClose) => {
      setMobileOpen(false)
      onAfterClose?.()

      const layerEls = [layerSurfaceRef.current, layerYellowRef.current, layerRedRef.current]
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!drawerMounted || prefersReduced || layerEls.some((el) => !el)) {
        setDrawerMounted(false)
        return
      }

      drawerTlRef.current?.kill()
      const reverseIndices = [2, 1, 0]
      const proxies = reverseIndices.map((idx) => ({ b: layerBottomsRef.current[idx] }))

      const tl = gsap.timeline({
        onComplete: () => {
          setDrawerMounted(false)
        },
      })
      drawerTlRef.current = tl

      tl.to(linksRowRef.current, {
        opacity: 0,
        y: -4,
        duration: 0.12,
        ease: 'power2.in',
      })

      proxies.forEach((proxy, stepIdx) => {
        const layerIdx = reverseIndices[stepIdx]
        const targetEl = layerEls[stepIdx]
        tl.to(
          proxy,
          {
            b: 100,
            duration: 0.18,
            ease: 'power2.in',
            onUpdate: () => {
              layerBottomsRef.current[layerIdx] = proxy.b
              if (targetEl) targetEl.style.clipPath = `inset(0% 0% ${proxy.b.toFixed(2)}% 0%)`
            },
          },
          0.03 + stepIdx * 0.035
        )
      })
    },
    [drawerMounted]
  )

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeDrawer()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDrawer, mobileOpen])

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
    <>
      {drawerMounted && (
        <div
          aria-hidden="true"
          onClick={() => closeDrawer()}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}
      <header
        className={`fixed top-0 right-0 left-0 z-40 border-b text-[var(--ink-primary)] transition-[background-color,border-color,opacity] duration-200 motion-reduce:transition-none ${
          scrolled || mobileOpen
            ? 'border-[var(--hairline)] bg-[var(--bg-canvas)]/88 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        } ${cutReady ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-3 sm:px-8">
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '#hero', drawerMounted)}
            className="font-display inline-flex min-h-[44px] min-w-0 items-center truncate text-[length:var(--text-body)] font-bold tracking-[0.14em] text-[var(--ink-primary)] transition-transform duration-150 active:scale-[0.98] sm:tracking-[0.18em]"
          >
            {PROFILE.name}
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeHref === link.href
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative inline-flex min-h-[44px] items-center font-mono text-[length:var(--text-micro)] tracking-[0.18em] transition-colors duration-150 active:scale-[0.97] ${
                    isActive
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-0 bottom-2 left-0 h-[1.5px] origin-left bg-[var(--crimson)] transition-transform duration-150 ease-out motion-reduce:transition-none ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-cursor="search"
              onClick={() => {
                if (drawerMounted) {
                  closeDrawer(onOpenPalette)
                } else {
                  onOpenPalette()
                }
              }}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-transparent text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--hairline)] hover:bg-[var(--bg-surface)] active:scale-[0.96]"
              title={`Open Command Palette (${shortcutLabel})`}
              aria-label="Open command palette"
            >
              <Search className="h-4 w-4 text-[var(--crimson-ink)]" />
            </button>

            <button
              type="button"
              data-cursor="theme"
              onClick={onToggleTheme}
              className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-transparent text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--hairline)] hover:bg-[var(--bg-surface)] active:scale-[0.96] md:inline-flex"
              title={theme === 'dark' ? 'Switch to Quartz light theme' : 'Switch to Charcoal dark theme'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--signal-yellow)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--crimson-ink)]" />
              )}
            </button>

            <button
              type="button"
              data-cursor="replay"
              onClick={() => {
                if (drawerMounted) {
                  closeDrawer(onReplay)
                } else {
                  onReplay()
                }
              }}
              className="group hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-transparent text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--hairline)] hover:bg-[var(--bg-surface)] active:scale-[0.96] md:inline-flex"
              title="Replay opening sequence"
              aria-label="Replay opening sequence"
            >
              <RotateCcw className="h-4 w-4 text-[var(--ink-muted)] transition-colors duration-150 group-hover:text-[var(--ink-primary)]" />
            </button>

            <button
              type="button"
              onClick={handleToggleMobile}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-transparent text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--hairline)] hover:bg-[var(--bg-surface)] active:scale-[0.96] md:hidden"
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
              aria-label="Mobile navigation"
              className="relative z-30 border-b border-[var(--hairline)] bg-[var(--bg-canvas)] px-5 py-3"
              style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            >
              <div
                ref={linksRowRef}
                className="flex flex-col divide-y divide-[var(--hairline)]"
              >
                {NAV_LINKS.map((link) => {
                  const isActive = activeHref === link.href
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => handleNavClick(e, link.href, true)}
                      className={`flex min-h-[44px] items-center justify-center font-mono text-[length:var(--text-micro)] font-medium tracking-[0.18em] transition-colors duration-150 active:scale-[0.98] ${
                        isActive
                          ? 'text-[var(--crimson-ink)]'
                          : 'text-[var(--ink-primary)] hover:text-[var(--crimson-ink)]'
                      }`}
                    >
                      {link.label}
                    </a>
                  )
                })}

              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <button
                  type="button"
                  data-cursor="theme"
                  onClick={() => closeDrawer(onToggleTheme)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.97]"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                      <span>QUARTZ</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[var(--crimson-ink)]" />
                      <span>CHARCOAL</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-cursor="replay"
                  onClick={() => closeDrawer(onReplay)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.97]"
                >
                  <span>REPLAY</span>
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
    </>
  )
}
