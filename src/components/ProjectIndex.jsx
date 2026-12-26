import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowUpRight, Layers } from 'lucide-react'
import { PROJECTS } from '../data/portfolioData'
import { usePushBack } from '../hooks/usePushBack'
import { useScrollReveal } from '../hooks/useScrollReveal'
import ProjectTurntable from './ProjectTurntable'
import RollText from './RollText'

export default function ProjectIndex({
  activeId,
  selectionSeq,
  selectionDir,
  onSelectProject,
  onOpenProjectModal,
}) {
  const activeIdx = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === activeId)
  )
  const activeProject = PROJECTS[activeIdx] || PROJECTS[0]

  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const dimRef = useRef(null)
  const contentRefs = useRef([])
  const titleLineRef = useRef(null)
  const summaryLineRef = useRef(null)
  const stackLineRef = useRef(null)
  const layer1Ref = useRef(null)
  const layer2Ref = useRef(null)
  const layer3Ref = useRef(null)
  const prevIdxRef = useRef(activeIdx)
  const handledSeqRef = useRef(0)
  const barTlRef = useRef(null)
  const textTlRef = useRef(null)

  useScrollReveal(sectionRef, contentRefs, {
    direction: 'bottom',
    duration: 0.78,
    stagger: 0.1,
    yOffset: 16,
  })

  usePushBack(sectionRef, frameRef, dimRef)

  useLayoutEffect(() => {
    const layers = [layer1Ref.current, layer2Ref.current, layer3Ref.current].filter(Boolean)
    gsap.set(layers, { xPercent: prevIdxRef.current * 100 })
  }, [])

  useLayoutEffect(() => {
    const prevIdx = prevIdxRef.current
    if (activeIdx === prevIdx && selectionSeq === handledSeqRef.current) return

    const seqChanged = selectionSeq > 0 && selectionSeq !== handledSeqRef.current
    const idxChanged = activeIdx !== prevIdx
    handledSeqRef.current = selectionSeq
    prevIdxRef.current = activeIdx

    if (!idxChanged && !seqChanged) return

    const layers = [layer1Ref.current, layer2Ref.current, layer3Ref.current].filter(Boolean)
    const textLines = [
      titleLineRef.current,
      summaryLineRef.current,
      stackLineRef.current,
    ].filter(Boolean)
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      gsap.set(layers, { xPercent: activeIdx * 100 })
      return
    }

    if (idxChanged && layers.length) {
      barTlRef.current?.kill()
      const targetX = activeIdx * 100
      const dir = selectionDir >= 0 ? 1 : -1
      const wrapsRight = dir > 0 && activeIdx < prevIdx
      const wrapsLeft = dir < 0 && activeIdx > prevIdx

      const tl = gsap.timeline()
      barTlRef.current = tl

      if (wrapsRight || wrapsLeft) {
        const exitX = wrapsRight ? 305 : -105
        const enterX = wrapsRight ? -105 : 305

        layers.forEach((layer, idx) => {
          tl.to(
            layer,
            {
              xPercent: exitX,
              duration: 0.14,
              ease: 'power2.in',
            },
            idx * 0.03
          )
            .set(layer, { xPercent: enterX })
            .to(layer, {
              xPercent: targetX,
              duration: 0.28,
              ease: 'power3.out',
            })
        })
      } else {
        layers.forEach((layer, idx) => {
          tl.to(
            layer,
            {
              xPercent: targetX,
              duration: 0.26 + idx * 0.06,
              ease: 'power3.out',
              overwrite: 'auto',
            },
            idx * 0.025
          )
        })
      }
    }

    if (idxChanged && textLines.length) {
      textTlRef.current?.kill()
      textTlRef.current = gsap.fromTo(
        textLines,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.26,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      )
    }
  }, [activeIdx, selectionDir, selectionSeq])

  const handleBarPointerMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width) return

    const slotWidth = rect.width / PROJECTS.length
    const relX = Math.min(rect.width - 1, Math.max(0, e.clientX - rect.left))
    const hoverIdx = Math.min(
      PROJECTS.length - 1,
      Math.max(0, Math.floor(relX / slotWidth))
    )

    if (hoverIdx === activeIdx) return

    const movingRight = hoverIdx > activeIdx
    const penetration = movingRight
      ? (relX - hoverIdx * slotWidth) / slotWidth
      : ((hoverIdx + 1) * slotWidth - relX) / slotWidth

    if (penetration < 0.3) return

    const targetProject = PROJECTS[hoverIdx]
    const dir = movingRight ? 1 : -1
    onSelectProject?.(targetProject.id, dir)
  }

  const handleInspectActive = useCallback(
    (project) => {
      onOpenProjectModal?.(project || activeProject, 'overview')
    },
    [activeProject, onOpenProjectModal]
  )

  useEffect(() => {
    return () => {
      barTlRef.current?.kill()
      textTlRef.current?.kill()
    }
  }, [])

  const indicatorWidthPct = 100 / PROJECTS.length

  return (
    <section
      id="work"
      ref={sectionRef}
      className="velocity-grid pushback-sheet relative z-[2] flex min-h-svh flex-col justify-center overflow-hidden border-t border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
    >
      <div
        ref={frameRef}
        className="mx-auto w-full max-w-6xl px-5 pt-24 pb-16 will-change-transform sm:px-8 sm:py-24"
      >
        <div className="border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[length:var(--text-heading)] font-bold leading-none tracking-wide text-[var(--ink-primary)]">
            PROJECT INDEX
          </h2>
        </div>

        <div
          ref={(el) => {
            contentRefs.current[0] = el
          }}
          className="mt-4"
        >
          <ProjectTurntable
            projects={PROJECTS}
            activeId={activeId}
            selectionSeq={selectionSeq}
            selectionDir={selectionDir}
            onSelectProject={onSelectProject}
            onInspectProject={handleInspectActive}
          />

          <div
            role="tablist"
            aria-label="Select project"
            onPointerMove={handleBarPointerMove}
            className="surface-bevel relative mt-6 grid h-11 w-full grid-cols-3 overflow-hidden rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)]"
          >
            <div
              ref={layer1Ref}
              aria-hidden="true"
              style={{ width: `${indicatorWidthPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 bg-[#E11D48]"
            />

            <div
              ref={layer2Ref}
              aria-hidden="true"
              style={{ width: `${indicatorWidthPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 z-20 bg-[#FACC15]"
            />

            <div
              ref={layer3Ref}
              aria-hidden="true"
              style={{ width: `${indicatorWidthPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 z-30 bg-[var(--crimson)]"
            >
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FACC15]" />
            </div>

            {PROJECTS.map((project, idx) => {
              const isSelected = idx === activeIdx
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault()
                      const prevIdx = (idx - 1 + PROJECTS.length) % PROJECTS.length
                      onSelectProject?.(PROJECTS[prevIdx].id, -1)
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault()
                      const nextIdx = (idx + 1) % PROJECTS.length
                      onSelectProject?.(PROJECTS[nextIdx].id, 1)
                    }
                  }}
                  onClick={() => {
                    const dir =
                      activeIdx === PROJECTS.length - 1 && idx === 0
                        ? 1
                        : activeIdx === 0 && idx === PROJECTS.length - 1
                          ? -1
                          : idx >= activeIdx
                            ? 1
                            : -1
                    onSelectProject?.(project.id, dir)
                  }}
                  className={`relative z-40 flex h-11 min-w-0 cursor-pointer items-center justify-center px-1.5 font-mono text-[11px] font-semibold tracking-[0.02em] active:scale-[0.98] sm:px-4 sm:text-[length:var(--text-micro)] sm:tracking-[0.14em] ${
                    isSelected
                      ? 'text-[#F5F5F2]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="truncate">{project.title}</span>
                </button>
              )
            })}
          </div>

          <div
            id="project-inspect-bar"
            className="mt-7 overflow-hidden border-t border-[var(--hairline)] pt-7"
          >
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div className="min-w-0">
                <div className="overflow-hidden">
                  <div
                    ref={titleLineRef}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                  >
                    <h3 className="text-[length:var(--text-body)] font-bold uppercase tracking-[0.06em] text-[var(--ink-primary)]">
                      {activeProject.title}
                    </h3>
                    <span className="font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                      {activeProject.subtitle} ({activeProject.year})
                    </span>
                  </div>
                </div>

                <div className="mt-2 overflow-hidden">
                  <p
                    ref={summaryLineRef}
                    className="max-w-2xl text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]"
                  >
                    {activeProject.summary}
                  </p>
                </div>

                <div className="mt-2.5 overflow-hidden">
                  <p
                    ref={stackLineRef}
                    className="font-mono text-[length:var(--text-micro)] tracking-[0.12em] text-[var(--ink-muted)]"
                  >
                    {activeProject.stack.join(' / ')}
                  </p>
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
                <button
                  type="button"
                  data-cursor="inspect"
                  onClick={() => onOpenProjectModal(activeProject, 'overview')}
                  className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98]"
                >
                  <Layers className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                  <RollText>INSPECT SUBSECTIONS</RollText>
                </button>

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 items-center justify-center gap-2 rounded-[2px] bg-[var(--crimson)] px-5 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.15em] text-[#F5F5F2] transition duration-150 hover:bg-[#BE123C] active:scale-[0.98]"
                  >
                    <RollText>LIVE DEMO</RollText>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FACC15] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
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
