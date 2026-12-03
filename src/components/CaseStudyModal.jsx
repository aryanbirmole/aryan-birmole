import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

export default function CaseStudyModal({ project, onClose }) {
  const backdropRef = useRef(null)
  const panelRef = useRef(null)
  const contentRef = useRef(null)
  const closeBtnRef = useRef(null)
  const previousFocusRef = useRef(null)
  const isClosingRef = useRef(false)
  const activeTlRef = useRef(null)

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const panel = panelRef.current
    const backdrop = backdropRef.current

    if (prefersReduced || !panel || !backdrop) {
      onClose()
      return
    }

    isClosingRef.current = true
    activeTlRef.current?.kill()

    const clipProxy = { inset: 0, opacity: 1, y: 0 }
    const apply = () => {
      panel.style.clipPath = `inset(${clipProxy.inset.toFixed(2)}% 0% ${clipProxy.inset.toFixed(2)}% 0%)`
      panel.style.opacity = String(clipProxy.opacity)
      panel.style.transform = `translate3d(0, ${clipProxy.y.toFixed(2)}px, 0)`
    }

    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false
        onClose()
      },
    })
    activeTlRef.current = tl

    tl.to(clipProxy, {
      inset: 8,
      opacity: 0,
      y: 14,
      duration: 0.28,
      ease: 'power2.inOut',
      onUpdate: apply,
    }).to(
      backdrop,
      {
        opacity: 0,
        duration: 0.26,
        ease: 'power2.inOut',
      },
      '<'
    )
  }, [onClose])

  useEffect(() => {
    if (!project) return

    isClosingRef.current = false
    previousFocusRef.current = document.activeElement

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose()
        return
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 30)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!prefersReduced && panelRef.current && backdropRef.current) {
      const panel = panelRef.current
      const clipProxy = { inset: 8, opacity: 0.2, y: 18 }
      const apply = () => {
        panel.style.clipPath = `inset(${clipProxy.inset.toFixed(2)}% 0% ${clipProxy.inset.toFixed(2)}% 0%)`
        panel.style.opacity = String(clipProxy.opacity)
        panel.style.transform = `translate3d(0, ${clipProxy.y.toFixed(2)}px, 0)`
      }

      apply()
      activeTlRef.current?.kill()
      const tl = gsap.timeline()
      activeTlRef.current = tl

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' }
      ).to(
        clipProxy,
        {
          inset: 0,
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power3.out',
          onUpdate: apply,
          onComplete: () => {
            panel.style.clipPath = ''
            panel.style.opacity = ''
            panel.style.transform = ''
          },
        },
        '<'
      )
    }

    let modalLenis = null
    let rafId = 0
    if (!prefersReduced && panelRef.current && contentRef.current) {
      modalLenis = new Lenis({
        wrapper: panelRef.current,
        content: contentRef.current,
        duration: 1.05,
        smoothWheel: true,
      })

      const raf = (time) => {
        modalLenis?.raf(time)
        rafId = requestAnimationFrame(raf)
      }
      rafId = requestAnimationFrame(raf)
    }

    return () => {
      activeTlRef.current?.kill()
      clearTimeout(focusTimer)
      cancelAnimationFrame(rafId)
      modalLenis?.destroy()
      document.removeEventListener('keydown', onKeyDown)
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus()
      }
    }
  }, [project, handleClose])

  if (!project || !project.caseStudy) return null

  const { caseStudy } = project

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={handleClose}
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl sm:rounded-[2px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={contentRef}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--bg-canvas)]/95 px-5 py-4 backdrop-blur-xs sm:px-7">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold text-[var(--crimson-ink)]">
                {project.index} // CASE STUDY
              </span>
              <span className="hidden font-mono text-[11px] text-[var(--ink-muted)] sm:inline">
                {project.role} · {project.year}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={handleClose}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
              aria-label="Close case study"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-7 p-5 sm:p-8">
            <div>
              <h2
                id="case-study-title"
                className="font-display text-3xl font-bold tracking-wide text-[var(--ink-primary)] sm:text-4xl"
              >
                {project.title} — {project.subtitle}
              </h2>
              <p className="mt-3 text-sm leading-[1.618] text-[var(--ink-muted)] sm:text-base">
                {caseStudy.overview}
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--signal-yellow)]">
                SYSTEM ARCHITECTURE
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {caseStudy.architecture.map((node, idx) => (
                  <div
                    key={node.layer}
                    className="relative rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] text-[var(--ink-muted)]">
                      <span>{node.layer}</span>
                      {idx < caseStudy.architecture.length - 1 && (
                        <ArrowRight className="hidden h-3 w-3 text-[var(--crimson-ink)] sm:inline" />
                      )}
                    </div>
                    <p className="mt-2 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {node.tech}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                      Hosted on {node.host}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 border-t border-[var(--hairline)] pt-6 lg:grid-cols-[1.618fr_1fr]">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--crimson-ink)]">
                  SHIPPED MODULES
                </p>
                <ul className="mt-3 space-y-2 border-l border-[var(--hairline-strong)] pl-4 text-sm text-[var(--ink-primary)]/90">
                  {caseStudy.modulesShipped.map((mod) => (
                    <li key={mod}>{mod}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-4">
                <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--ink-primary)]">
                  SCOPE DISCIPLINE
                </p>
                <p className="mt-2 text-xs leading-[1.618] text-[var(--ink-muted)] sm:text-sm">
                  {caseStudy.intentionalScope}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-[var(--hairline)] pt-5 sm:flex-row sm:items-center">
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                {project.stack.join(' / ')}
              </span>

              <div className="flex flex-wrap gap-2.5">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 items-center gap-2 rounded-[2px] bg-[var(--crimson)] px-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#F5F5F2] transition-colors hover:bg-[#BE123C]"
                  >
                    <span>LIVE DEMO</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FACC15] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
                {project.frontendRepoUrl && (
                  <a
                    href={project.frontendRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 items-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                  >
                    <span>FRONTEND REPO</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--crimson)]" />
                  </a>
                )}
                {project.backendRepoUrl && (
                  <a
                    href={project.backendRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 items-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                  >
                    <span>BACKEND REPO</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 items-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                  >
                    <span>VIEW ON GITHUB</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--crimson-ink)]" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
