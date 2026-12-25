import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { ArrowUpRight, Check, Link2, X } from 'lucide-react'
import VelocityMedia from './VelocityMedia'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

export default function CaseStudyModal({ project, initialTab = 'overview', onClose }) {
  const backdropRef = useRef(null)
  const panelRef = useRef(null)
  const contentRef = useRef(null)
  const closeBtnRef = useRef(null)
  const tabRefs = useRef([])
  const previousFocusRef = useRef(null)
  const copyTimerRef = useRef(null)
  const isClosingRef = useRef(false)
  const activeTlRef = useRef(null)
  const [linkFeedback, setLinkFeedback] = useState(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyProjectLink = useCallback(async () => {
    if (!project) return
    const shareUrl = `${window.location.origin}/?project=${project.id}`
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
      } else {
        throw new Error('Clipboard API unavailable')
      }
      setLinkFeedback({ status: 'success', message: `Copied link for ${project.title}.` })
    } catch {
      setLinkFeedback({
        status: 'error',
        message: 'Clipboard blocked. Copy the URL from the browser bar.',
      })
    }
    copyTimerRef.current = setTimeout(() => setLinkFeedback(null), 2600)
  }, [project])

  const tabs = useMemo(() => {
    if (!project) return []
    const base = [
      { id: 'overview', label: 'OVERVIEW' },
      { id: 'highlights', label: 'HIGHLIGHTS' },
    ]
    if (project.caseStudy) {
      base.push(
        { id: 'architecture', label: 'ARCHITECTURE' },
        { id: 'modules', label: 'MODULES & SCOPE' }
      )
    }
    return base
  }, [project])

  const [activeTab, setActiveTab] = useState(() =>
    tabs.some((t) => t.id === initialTab) ? initialTab : 'overview'
  )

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
      y: 12,
      duration: 0.18,
      ease: 'power2.in',
      onUpdate: apply,
    }).to(
      backdrop,
      {
        opacity: 0,
        duration: 0.16,
        ease: 'power2.in',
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
        { opacity: 1, duration: 0.2, ease: 'power2.out' }
      ).to(
        clipProxy,
        {
          inset: 0,
          opacity: 1,
          y: 0,
          duration: 0.26,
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

  if (!project) return null

  const { caseStudy } = project

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={handleClose}
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl sm:max-h-[90vh] sm:rounded-[2px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={contentRef}>
          <div className="sticky top-0 z-10 border-b border-[var(--hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-xs">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-7">
              <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-mono text-[length:var(--text-micro)] font-semibold text-[var(--crimson-ink)]">
                  PROJECT SUBSECTIONS
                </span>
                <span className="font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                  {project.role} ({project.year})
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  data-cursor="copy"
                  onClick={handleCopyProjectLink}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.95]"
                  aria-label="Copy shareable project link"
                >
                  {linkFeedback?.status === 'success' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                      <span className="hidden sm:inline">COPY LINK</span>
                      <span className="sm:hidden">LINK</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  data-cursor="inspect"
                  onClick={handleClose}
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.95]"
                  aria-label="Close project details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {linkFeedback?.status === 'error' && (
              <p
                role="status"
                aria-live="polite"
                className="border-t border-[var(--hairline)] px-5 py-2 font-mono text-[length:var(--text-micro)] text-[var(--crimson-ink)] sm:px-7"
              >
                {linkFeedback.message}
              </p>
            )}

            <div
              role="tablist"
              aria-label="Project subsections"
              className="flex flex-wrap gap-1.5 border-t border-[var(--hairline)] px-5 py-2.5 sm:px-7"
            >
              {tabs.map((tab, tabIdx) => {
                const selected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tabIdx] = el
                    }}
                    role="tab"
                    id={`case-tab-${tab.id}`}
                    aria-controls={`case-panel-${tab.id}`}
                    type="button"
                    data-cursor="inspect"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onKeyDown={(e) => {
                      let nextIdx = -1
                      if (e.key === 'ArrowRight') {
                        nextIdx = (tabIdx + 1) % tabs.length
                      } else if (e.key === 'ArrowLeft') {
                        nextIdx = (tabIdx - 1 + tabs.length) % tabs.length
                      } else if (e.key === 'Home') {
                        nextIdx = 0
                      } else if (e.key === 'End') {
                        nextIdx = tabs.length - 1
                      }
                      if (nextIdx !== -1) {
                        e.preventDefault()
                        setActiveTab(tabs[nextIdx].id)
                        tabRefs.current[nextIdx]?.focus()
                      }
                    }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-[2px] border px-3.5 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] transition duration-150 active:scale-[0.97] ${
                      selected
                        ? 'border-[var(--crimson)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                        : 'border-transparent bg-transparent text-[var(--ink-muted)] hover:border-[var(--hairline)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-7 p-5 sm:p-8">
            <div>
              <h2
                id="project-modal-title"
                className="font-display text-[length:var(--text-heading)] font-bold tracking-wide text-[var(--ink-primary)]"
              >
                {project.title} — {project.subtitle}
              </h2>
            </div>

            {activeTab === 'overview' && (
              <div
                key="overview"
                role="tabpanel"
                id="case-panel-overview"
                aria-labelledby="case-tab-overview"
                className="tab-panel-enter space-y-6"
              >
                <div className="overflow-hidden rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)]">
                  <div className="aspect-video w-full">
                    <VelocityMedia
                      src={project.image}
                      alt={project.title}
                      width={project.imageWidth}
                      height={project.imageHeight}
                      fit={project.previewFit || 'cover'}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--crimson-ink)]">
                    PROJECT OVERVIEW
                  </h3>
                  <p className="mt-3 text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]">
                    {caseStudy ? caseStudy.overview : project.summary}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'highlights' && (
              <div
                key="highlights"
                role="tabpanel"
                id="case-panel-highlights"
                aria-labelledby="case-tab-highlights"
                className="tab-panel-enter"
              >
                <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--signal-yellow)]">
                  KEY HIGHLIGHTS
                </h3>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-primary)]/90">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'architecture' && caseStudy && (
              <div
                key="architecture"
                role="tabpanel"
                id="case-panel-architecture"
                aria-labelledby="case-tab-architecture"
                className="tab-panel-enter"
              >
                <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--signal-yellow)]">
                  SYSTEM ARCHITECTURE
                </h3>
                <div className="mt-3 grid divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {caseStudy.architecture.map((node) => (
                    <div key={node.layer} className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                      <div className="font-mono text-[length:var(--text-micro)] tracking-[0.16em] text-[var(--ink-muted)]">
                        {node.layer}
                      </div>
                      <p className="mt-2 font-mono text-[length:var(--text-micro)] font-semibold text-[var(--ink-primary)]">
                        {node.tech}
                      </p>
                      <p className="mt-1 font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                        Hosted on {node.host}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'modules' && caseStudy && (
              <div
                key="modules"
                role="tabpanel"
                id="case-panel-modules"
                aria-labelledby="case-tab-modules"
                className="tab-panel-enter grid gap-8 lg:grid-cols-[1.618fr_1fr]"
              >
                <div>
                  <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--crimson-ink)]">
                    SHIPPED MODULES
                  </h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[length:var(--text-body)] text-[var(--ink-primary)]/90">
                    {caseStudy.modulesShipped.map((mod) => (
                      <li key={mod}>{mod}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--ink-primary)]">
                    SCOPE DISCIPLINE
                  </h3>
                  <p className="mt-3 text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]">
                    {caseStudy.intentionalScope}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col justify-between gap-4 border-t border-[var(--hairline)] pt-5 sm:flex-row sm:items-center">
              <span className="font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                {project.stack.join(' / ')}
              </span>

              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 w-full items-center justify-between gap-2 rounded-[2px] bg-[var(--crimson)] px-4 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[#F5F5F2] transition duration-150 hover:bg-[#BE123C] active:scale-[0.98] sm:w-auto sm:justify-center"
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
                    className="group inline-flex h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.98] sm:w-auto sm:justify-center"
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
                    className="group inline-flex h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.98] sm:w-auto sm:justify-center"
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
                    className="group inline-flex h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.98] sm:w-auto sm:justify-center"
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
