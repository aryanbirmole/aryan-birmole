import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SKILL_GROUPS } from '../data/portfolioData'
import { usePushBack } from '../hooks/usePushBack'

gsap.registerPlugin(ScrollTrigger)

const SHORT_LABELS = {
  'FRONTEND & UI': 'FRONTEND',
  'BACKEND & DATABASE': 'BACKEND',
  'DEPLOYMENT & TOOLS': 'TOOLS',
}

function SuitMark({ index, className = 'h-3.5 w-3.5' }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
        <rect x="2" y="2" width="5" height="5" />
        <rect x="9" y="2" width="5" height="5" opacity="0.55" />
        <rect x="2" y="9" width="5" height="5" opacity="0.55" />
        <rect x="9" y="9" width="5" height="5" />
      </svg>
    )
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
        <rect x="2" y="2" width="12" height="3" />
        <rect x="2" y="6.5" width="12" height="3" opacity="0.7" />
        <rect x="2" y="11" width="12" height="3" opacity="0.4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <polygon points="8,1 15,8 8,15 1,8" />
    </svg>
  )
}

export default function SkillsSection() {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const dimRef = useRef(null)
  const cardWrapRef = useRef(null)
  const flipperRef = useRef(null)
  const rowRefs = useRef([])

  const selectedIdxRef = useRef(0)
  const displayedIdxRef = useRef(0)
  const angleRef = useRef(180)
  const hasRevealedRef = useRef(false)
  const flipTweenRef = useRef(null)
  const dragRef = useRef({
    active: false,
    moved: false,
    lockedVertical: false,
    startX: 0,
    startY: 0,
    dx: 0,
    pointerId: null,
  })

  const [selectedIdx, setSelectedIdx] = useState(0)
  const [displayedIdx, setDisplayedIdx] = useState(0)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const isMobileRef = useRef(isMobile)

  const total = SKILL_GROUPS.length

  usePushBack(sectionRef, frameRef, dimRef)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => {
      const mobile = mq.matches
      isMobileRef.current = mobile
      setIsMobile(mobile)
      const flipper = flipperRef.current
      if (flipper) {
        const current = hasRevealedRef.current ? 0 : 180
        angleRef.current = current
        gsap.set(flipper, {
          rotateY: mobile ? 0 : current,
          rotateX: mobile ? current : 0,
        })
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const applyAngle = useCallback((deg) => {
    angleRef.current = deg
    const flipper = flipperRef.current
    if (!flipper) return
    if (isMobileRef.current) {
      gsap.set(flipper, { rotateX: deg, rotateY: 0 })
    } else {
      gsap.set(flipper, { rotateY: deg, rotateX: 0 })
    }

    const norm = ((deg % 360) + 360) % 360
    const showingBack = norm > 90 && norm < 270
    if (showingBack && displayedIdxRef.current !== selectedIdxRef.current) {
      displayedIdxRef.current = selectedIdxRef.current
      setDisplayedIdx(selectedIdxRef.current)
    }
  }, [])

  const runTwistTo = useCallback(
    (targetDeg, duration = 0.56) => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      flipTweenRef.current?.kill()

      if (prefersReduced) {
        displayedIdxRef.current = selectedIdxRef.current
        setDisplayedIdx(selectedIdxRef.current)
        applyAngle(0)
        return
      }

      const proxy = { deg: angleRef.current }
      flipTweenRef.current = gsap.to(proxy, {
        deg: targetDeg,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => applyAngle(proxy.deg),
        onComplete: () => {
          if (displayedIdxRef.current !== selectedIdxRef.current) {
            displayedIdxRef.current = selectedIdxRef.current
            setDisplayedIdx(selectedIdxRef.current)
          }
          const clean = ((targetDeg % 360) + 360) % 360
          applyAngle(clean)
        },
      })
    },
    [applyAngle]
  )

  useEffect(() => {
    const section = sectionRef.current
    const flipper = flipperRef.current
    if (!section || !flipper) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      hasRevealedRef.current = true
      applyAngle(0)
      return
    }

    if (hasRevealedRef.current) {
      applyAngle(0)
      return
    }

    applyAngle(180)

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 76%',
      once: true,
      onEnter: () => {
        hasRevealedRef.current = true
        runTwistTo(0, 0.58)
      },
    })

    return () => {
      trigger.kill()
      flipTweenRef.current?.kill()
    }
  }, [applyAngle, runTwistTo])

  const selectCategory = useCallback(
    (nextIdx) => {
      const wrapped = ((nextIdx % total) + total) % total
      if (wrapped === selectedIdxRef.current) return

      const prevIdx = selectedIdxRef.current
      selectedIdxRef.current = wrapped
      setSelectedIdx(wrapped)
      hasRevealedRef.current = true

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) {
        displayedIdxRef.current = wrapped
        setDisplayedIdx(wrapped)
        applyAngle(0)
        return
      }

      const forward =
        (prevIdx === total - 1 && wrapped === 0) ||
        (!(prevIdx === 0 && wrapped === total - 1) && wrapped > prevIdx)
      const dir = forward ? 1 : -1

      const cur = angleRef.current
      const targetDeg =
        dir > 0
          ? Math.floor(cur / 360) * 360 + 360
          : Math.ceil(cur / 360) * 360 - 360
      const span = Math.abs(targetDeg - cur)

      runTwistTo(targetDeg, Math.max(0.32, Math.min(0.58, (span / 360) * 0.58)))
    },
    [applyAngle, runTwistTo, total]
  )

  const handleCardPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return
    const d = dragRef.current
    d.active = true
    d.moved = false
    d.lockedVertical = false
    d.startX = e.clientX
    d.startY = e.clientY
    d.dx = 0
    d.pointerId = e.pointerId
  }

  const handleCardPointerMove = (e) => {
    const d = dragRef.current
    if (!d.active || d.lockedVertical) return

    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    const absX = Math.abs(dx)
    const absY = Math.abs(dy)

    if (!d.moved) {
      if (isMobile && absY > 10 && absY >= absX) {
        d.active = false
        d.lockedVertical = true
        return
      }
      if (absX > 8 && (!isMobile || absX > absY * 1.15)) {
        d.moved = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }
    }
    if (!d.moved) return

    d.dx = dx
    if (cardWrapRef.current) {
      gsap.set(cardWrapRef.current, {
        x: dx * 0.45,
        rotationZ: dx * 0.025,
      })
    }
  }

  const handleCardPointerUp = (e) => {
    const d = dragRef.current
    if (!d.active) return
    d.active = false

    if (d.moved) {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
    }

    if (cardWrapRef.current) {
      gsap.to(cardWrapRef.current, {
        x: 0,
        rotationZ: 0,
        duration: 0.28,
        ease: 'power3.out',
      })
    }

    const threshold = isMobile ? 48 : 68
    if (d.moved && Math.abs(d.dx) >= threshold) {
      const step = d.dx < 0 ? 1 : -1
      selectCategory(selectedIdxRef.current + step)
    }
  }

  const activeCardGroup = SKILL_GROUPS[displayedIdx] || SKILL_GROUPS[0]
  const cardAccentColor = displayedIdx === 1 ? 'var(--signal-yellow)' : 'var(--crimson)'
  const backTransform = isMobile ? 'rotateX(180deg)' : 'rotateY(180deg)'

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="velocity-grid pushback-sheet relative z-[4] flex min-h-svh flex-col justify-center overflow-hidden border-t border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
    >
      <div
        ref={frameRef}
        className="mx-auto w-full max-w-6xl px-5 pt-24 pb-16 will-change-transform sm:px-8 sm:py-24"
      >
        <div className="border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[length:var(--text-heading)] font-bold leading-none tracking-wide text-[var(--ink-primary)]">
            SKILLS &amp; TOOLKIT
          </h2>
        </div>

        <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-[1.18fr_0.82fr] lg:gap-14">
          <div
            role="tablist"
            aria-label="Skill categories"
            className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]"
          >
            {SKILL_GROUPS.map((group, idx) => {
              const isSelected = idx === selectedIdx
              const rowAccent = idx === 1 ? 'var(--signal-yellow)' : 'var(--crimson-ink)'

              return (
                <button
                  key={group.category}
                  ref={(el) => {
                    rowRefs.current[idx] = el
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onMouseEnter={() => {
                    if (!isMobile) selectCategory(idx)
                  }}
                  onFocus={() => selectCategory(idx)}
                  onClick={() => selectCategory(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                      e.preventDefault()
                      const next = (idx + 1) % total
                      selectCategory(next)
                      rowRefs.current[next]?.focus()
                    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                      e.preventDefault()
                      const prev = (idx - 1 + total) % total
                      selectCategory(prev)
                      rowRefs.current[prev]?.focus()
                    }
                  }}
                  className="group flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors duration-150 focus:outline-none sm:py-7"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      style={{ color: isSelected ? rowAccent : 'var(--ink-muted)' }}
                      className={`shrink-0 transition-[color,transform] duration-200 ${
                        isSelected ? 'scale-110' : 'opacity-45 group-hover:opacity-80'
                      }`}
                    >
                      <SuitMark index={idx} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </span>

                    <span
                      className={`font-display truncate text-[clamp(1.35rem,4.6vw,3.1rem)] font-extrabold leading-[0.94] tracking-[-0.01em] transition-[color,transform,opacity] duration-200 ease-out motion-reduce:transition-none ${
                        isSelected
                          ? 'translate-x-1.5 text-[var(--ink-primary)] opacity-100'
                          : 'text-[var(--ink-muted)] opacity-55 group-hover:translate-x-1 group-hover:text-[var(--ink-primary)] group-hover:opacity-85'
                      }`}
                    >
                      {group.category}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 font-mono text-[length:var(--text-micro)] tracking-[0.14em] transition-colors duration-150 ${
                      isSelected
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-muted)] opacity-60'
                    }`}
                  >
                    {group.items.length} TOOLS
                  </span>
                </button>
              )
            })}
          </div>

          <div className="skill-deck-stage flex w-full justify-center lg:justify-end">
            <div
              ref={cardWrapRef}
              data-cursor="drag"
              style={{ touchAction: 'pan-y' }}
              onPointerDown={handleCardPointerDown}
              onPointerMove={handleCardPointerMove}
              onPointerUp={handleCardPointerUp}
              onPointerCancel={handleCardPointerUp}
              className="w-full max-w-[390px] cursor-grab select-none will-change-transform active:cursor-grabbing"
            >
              <div
                ref={flipperRef}
                className="skill-card-3d relative h-[430px] w-full sm:h-[446px]"
              >
                <div
                  style={{ boxShadow: 'var(--slide-shadow-front)' }}
                  className="skill-card-face surface-bevel absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[4px] border border-[var(--crimson)]/80 bg-[var(--bg-surface)] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span style={{ color: cardAccentColor }} className="shrink-0">
                        <SuitMark index={displayedIdx} className="h-3.5 w-3.5" />
                      </span>
                      <h3 className="truncate font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[var(--ink-primary)]">
                        {activeCardGroup.category}
                      </h3>
                    </div>
                    <span className="shrink-0 font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                      {activeCardGroup.items.length}
                    </span>
                  </div>

                    <ul className="my-auto divide-y divide-[var(--hairline)]">
                      {activeCardGroup.items.map((skill) => (
                        <li
                          key={skill}
                          className="py-1.5 text-[length:var(--text-body)] text-[var(--ink-primary)]/90 sm:py-2"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>

                  <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-3 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-muted)]">
                    <span className="truncate">
                      {SHORT_LABELS[activeCardGroup.category] || activeCardGroup.category}
                    </span>
                    <span style={{ color: cardAccentColor }} className="rotate-180">
                      <SuitMark index={displayedIdx} className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    transform: backTransform,
                    boxShadow: 'var(--slide-shadow-front)',
                  }}
                  className="skill-card-face surface-bevel velocity-grid absolute inset-0 flex items-center justify-center overflow-hidden rounded-[4px] border border-[var(--hairline-strong)] bg-[var(--bg-canvas)] p-5"
                >
                  <div className="flex h-full w-full flex-col items-center justify-between rounded-[2px] border border-[var(--hairline)] p-4">
                    <div className="flex w-full items-center justify-between">
                      <span style={{ color: cardAccentColor }}>
                        <SuitMark index={displayedIdx} className="h-3.5 w-3.5" />
                      </span>
                      <span className="font-mono text-[length:var(--text-micro)] tracking-[0.16em] text-[var(--ink-muted)]">
                        {SHORT_LABELS[activeCardGroup.category] || activeCardGroup.category}
                      </span>
                    </div>

                    <div className="flex h-20 w-20 flex-col items-center justify-center rounded-[2px] border-2 border-[#E11D48] bg-[#09090b] shadow-xl">
                      <span className="font-display text-3xl font-extrabold leading-none tracking-[0.08em] text-[#F5F5F2]">
                        AB
                      </span>
                      <span className="mt-1.5 block h-[3px] w-10 bg-[#FACC15]" />
                    </div>

                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-[length:var(--text-micro)] tracking-[0.16em] text-[var(--ink-muted)]">
                        {activeCardGroup.items.length} ITEMS
                      </span>
                      <span style={{ color: cardAccentColor }} className="rotate-180">
                        <SuitMark index={displayedIdx} className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={dimRef}
        aria-hidden="true"
        className="pushback-dim pointer-events-none absolute inset-0 z-30 opacity-0"
      />
    </section>
  )
}
