import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { COURSEWORK_AND_FOCUS, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolioData'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

export default function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onReplay,
  onSelectProject,
  onOpenCaseStudy,
  onScrollTo,
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const backdropRef = useRef(null)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const itemRefs = useRef([])
  const previousFocusRef = useRef(null)
  const isClosingRef = useRef(false)
  const activeTlRef = useRef(null)

  const handleClose = useCallback(
    (afterClose) => {
      if (isClosingRef.current) return

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const dialog = dialogRef.current
      const backdrop = backdropRef.current

      if (prefersReduced || !dialog || !backdrop) {
        onClose()
        afterClose?.()
        return
      }

      isClosingRef.current = true
      activeTlRef.current?.kill()

      const tl = gsap.timeline({
        onComplete: () => {
          isClosingRef.current = false
          onClose()
          afterClose?.()
        },
      })
      activeTlRef.current = tl

      tl.to(dialog, {
        opacity: 0,
        y: -8,
        scale: 0.985,
        duration: 0.2,
        ease: 'power2.inOut',
      }).to(
        backdrop,
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.inOut',
        },
        '<'
      )
    },
    [onClose]
  )

  const executeCommand = useCallback(
    (cmd) => {
      if (!cmd) return

      const scrollAfterClose = (target) => {
        handleClose(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (onScrollTo) {
                onScrollTo(target)
              } else {
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
              }
            })
          })
        })
      }

      switch (cmd.type) {
        case 'project':
          onSelectProject?.(cmd.projectId)
          scrollAfterClose('#work')
          break
        case 'case-study': {
          const easeacad = PROJECTS.find((p) => p.id === 'easeacad')
          handleClose(() => {
            requestAnimationFrame(() => {
              if (easeacad) onOpenCaseStudy?.(easeacad)
            })
          })
          break
        }
        case 'section':
          scrollAfterClose(cmd.target)
          break
        case 'theme':
          handleClose(onToggleTheme)
          break
        case 'copy-email':
          navigator.clipboard
            ?.writeText(PROFILE.email)
            .then(() => {
              setCopiedEmail(true)
              setTimeout(() => {
                setCopiedEmail(false)
                handleClose()
              }, 550)
            })
            .catch(() => handleClose())
          break
        case 'replay':
          handleClose(onReplay)
          break
        case 'external':
          handleClose(() => {
            window.open(cmd.url, '_blank', 'noopener,noreferrer')
          })
          break
        default:
          handleClose()
      }
    },
    [handleClose, onOpenCaseStudy, onReplay, onScrollTo, onSelectProject, onToggleTheme]
  )

  const commands = useMemo(
    () => [
      ...PROJECTS.map((p) => ({
        id: `project-${p.id}`,
        type: 'project',
        projectId: p.id,
        group: 'PROJECTS',
        label: `${p.index} — ${p.title}`,
        hint: `${p.subtitle} · ${p.stack.join(' ')}`,
      })),
      {
        id: 'easeacad-case-study',
        type: 'case-study',
        group: 'CASE STUDY',
        label: 'Read EaseAcad Architecture & Scope',
        hint: 'React · Express · MySQL · JWT · Vercel · Render · Aiven',
      },
      {
        id: 'nav-work',
        type: 'section',
        target: '#work',
        group: 'SECTIONS',
        label: '01 — Project Index',
        hint: '#work',
      },
      {
        id: 'nav-experience',
        type: 'section',
        target: '#experience',
        group: 'SECTIONS',
        label: '02 — Experience, Education & Coursework',
        hint: '#experience · Prodigy InfoTech · Jai Hind College',
        keywords: [
          ...COURSEWORK_AND_FOCUS.coursework,
          ...COURSEWORK_AND_FOCUS.exploring,
        ].join(' '),
      },
      {
        id: 'nav-skills',
        type: 'section',
        target: '#skills',
        group: 'SECTIONS',
        label: '03 — Skills & Toolkit',
        hint: '#skills · React · Node.js · MySQL · CSS3',
        keywords: SKILL_GROUPS.flatMap((g) => g.items).join(' '),
      },
      {
        id: 'nav-contact',
        type: 'section',
        target: '#contact',
        group: 'SECTIONS',
        label: '04 — Contact & Direct Email',
        hint: '#contact',
      },
      {
        id: 'action-theme',
        type: 'theme',
        group: 'ACTIONS',
        label: `Switch to ${theme === 'dark' ? 'Quartz Light' : 'Charcoal Dark'} Mode`,
        hint: 'THEME',
      },
      {
        id: 'action-copy-email',
        type: 'copy-email',
        group: 'ACTIONS',
        label: copiedEmail ? `Copied ${PROFILE.email}` : `Copy Email (${PROFILE.email})`,
        hint: 'CLIPBOARD',
      },
      {
        id: 'action-replay',
        type: 'replay',
        group: 'ACTIONS',
        label: 'Replay Opening Sequence',
        hint: 'HERO',
      },
      {
        id: 'link-github',
        type: 'external',
        url: PROFILE.github,
        group: 'LINKS',
        label: 'Open GitHub Profile',
        hint: 'EXTERNAL',
      },
      {
        id: 'link-linkedin',
        type: 'external',
        url: PROFILE.linkedin,
        group: 'LINKS',
        label: 'Open LinkedIn Profile',
        hint: 'EXTERNAL',
      },
    ],
    [copiedEmail, theme]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.keywords && c.keywords.toLowerCase().includes(q))
    )
  }, [commands, query])

  useEffect(() => {
    if (!open) return
    isClosingRef.current = false
    previousFocusRef.current = document.activeElement
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    const timer = setTimeout(() => inputRef.current?.focus(), 20)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!prefersReduced && backdropRef.current && dialogRef.current) {
      activeTlRef.current?.kill()
      const tl = gsap.timeline()
      activeTlRef.current = tl

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out' }
      ).fromTo(
        dialogRef.current,
        { opacity: 0, y: -10, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.26,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '<'
      )
    }

    return () => {
      activeTlRef.current?.kill()
      clearTimeout(timer)
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus()
      }
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        )
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault()
        executeCommand(filtered[activeIndex])
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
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
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, executeCommand, filtered, handleClose, open])

  if (!open) return null

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={() => handleClose()}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--crimson)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder="Search projects, skills, sections, or actions..."
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleClose()}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            aria-label="Close command palette"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="max-h-80 overflow-y-auto overscroll-contain"
        >
          <div className="divide-y divide-[var(--hairline)]">
            {filtered.length === 0 ? (
              <p className="px-4 py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
                NO MATCHING COMMANDS
              </p>
            ) : (
              filtered.map((cmd, idx) => {
                const isSelected = idx === activeIndex
                return (
                  <button
                    key={cmd.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el
                    }}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeCommand(cmd)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-surface-hover)] text-[var(--ink-primary)]'
                        : 'bg-transparent text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="min-w-0 truncate">
                      <span className="mr-2.5 font-mono text-[11px] tracking-[0.14em] text-[var(--crimson-ink)]">
                        {cmd.group}
                      </span>
                      <span className="text-sm font-medium text-[var(--ink-primary)]">
                        {cmd.label}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tracking-wider text-[var(--ink-muted)]">
                      <span className="hidden max-w-[160px] truncate sm:inline">{cmd.hint}</span>
                      {isSelected && <CornerDownLeft className="h-3 w-3 text-[var(--signal-yellow)]" />}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-2 font-mono text-[11px] tracking-wider text-[var(--ink-muted)]">
          <span>↑↓ NAVIGATE · ↵ SELECT</span>
          <span>ESC CLOSE</span>
        </div>
      </div>
    </div>
  )
}
