import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, FileText, Minus, Plus } from 'lucide-react'
import { PROJECTS } from '../data/portfolioData'
import VelocityMedia from './VelocityMedia'

gsap.registerPlugin(ScrollTrigger)

export default function ProjectIndex({
  expandedId,
  onToggleExpand,
  onOpenCaseStudy,
}) {
  const sectionRef = useRef(null)
  const rowRefs = useRef([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      rowRefs.current.filter(Boolean).forEach((row, idx) => {
        const proxy = { right: 100, opacity: 0.15, y: 14 }
        const apply = () => {
          row.style.clipPath = `inset(0% ${proxy.right.toFixed(2)}% 0% 0%)`
          row.style.opacity = String(proxy.opacity)
          row.style.transform = `translate3d(0, ${proxy.y.toFixed(2)}px, 0)`
        }

        apply()

        gsap.to(proxy, {
          right: 0,
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: idx * 0.08,
          ease: 'power3.out',
          onUpdate: apply,
          onComplete: () => {
            row.style.clipPath = ''
            row.style.opacity = ''
            row.style.transform = ''
          },
          scrollTrigger: {
            trigger: row,
            start: 'top 88%',
            once: true,
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-26">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-strong)] pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--crimson-ink)]">
              01 // SELECTED WORK
            </p>
            <h2 className="font-display mt-2 text-[2.25rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
              PROJECT INDEX
            </h2>
          </div>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
            03 PROJECTS · CLICK ROW TO INSPECT
          </span>
        </div>

        <div className="divide-y divide-[var(--hairline)]">
          {PROJECTS.map((project, idx) => {
            const isOpen = expandedId === project.id
            const accentColor =
              project.accent === '#FACC15' ? 'var(--signal-yellow)' : 'var(--crimson-ink)'
            const previewHost = project.liveUrl
              ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
              : project.title.toLowerCase()

            return (
              <div
                key={project.id}
                ref={(el) => {
                  rowRefs.current[idx] = el
                }}
                className={`px-3 py-7 transition-colors duration-300 sm:px-6 ${
                  isOpen
                    ? 'bg-[var(--bg-surface)]/45'
                    : 'hover:bg-[var(--bg-surface)]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-4 sm:items-center">
                  <button
                    type="button"
                    onClick={() => onToggleExpand(isOpen ? null : project.id)}
                    className="group flex cursor-pointer flex-col gap-2 text-left sm:flex-row sm:items-baseline sm:gap-4"
                  >
                    <div className="flex items-baseline gap-3 sm:gap-4">
                      <span
                        className="font-mono text-xs font-semibold tracking-widest"
                        style={{ color: accentColor }}
                      >
                        {project.index}
                      </span>
                      <span className="font-display text-[1.618rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-1 sm:text-[2.15rem]">
                        {project.title}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] tracking-[0.12em] text-[var(--ink-muted)] sm:hidden">
                      {project.stack.join(' / ')}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-4 sm:gap-5">
                    <p className="hidden font-mono text-[11px] tracking-[0.12em] text-[var(--ink-muted)] sm:block">
                      {project.stack.join(' / ')}
                    </p>

                    <button
                      type="button"
                      onClick={() => onToggleExpand(isOpen ? null : project.id)}
                      className="inline-flex h-8 w-[92px] cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                      aria-expanded={isOpen}
                    >
                      <span>{isOpen ? 'CLOSE' : 'INSPECT'}</span>
                      {isOpen ? (
                        <Minus className="h-3 w-3 text-[var(--crimson)]" />
                      ) : (
                        <Plus className="h-3 w-3 text-[var(--signal-yellow)]" />
                      )}
                    </button>
                  </div>
                </div>

                <div
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                  aria-hidden={!isOpen}
                >
                  <div className="overflow-hidden">
                    <div className="mt-6 grid items-start gap-6 border-t border-[var(--hairline)] pt-6 lg:grid-cols-[1fr_1.618fr_auto] lg:gap-7">
                      <div className="overflow-hidden rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-canvas)]">
                        <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5">
                          <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="h-1.5 w-1.5 rounded-[1px] bg-[var(--crimson)]" />
                            <span className="h-1.5 w-1.5 rounded-[1px] bg-[var(--signal-yellow)]" />
                            <span className="h-1.5 w-1.5 rounded-[1px] bg-[var(--hairline-strong)]" />
                          </div>
                          <span className="truncate pl-3 font-mono text-[11px] tracking-[0.08em] text-[var(--ink-muted)]">
                            {previewHost}
                          </span>
                        </div>
                        <div className="aspect-video w-full bg-[var(--bg-surface)]">
                          <VelocityMedia src={project.image} alt={project.title} />
                        </div>
                      </div>

                      <div>
                        <div className="font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
                          {project.subtitle.toUpperCase()} · {project.year}
                        </div>
                        <p className="mt-2.5 text-sm leading-[1.618] text-[var(--ink-primary)]/90 sm:text-base">
                          {project.summary}
                        </p>
                        <ul className="mt-4 space-y-2 border-l border-[var(--hairline-strong)] pl-4 text-xs leading-[1.618] sm:text-sm">
                          {project.highlights.map((item) => (
                            <li key={item} className="text-[var(--ink-muted)]">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:flex-col lg:items-end">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isOpen ? undefined : -1}
                            className="group inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-[2px] bg-[var(--crimson)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[#F5F5F2] transition-colors hover:bg-[#BE123C] sm:w-auto lg:w-[184px] lg:justify-between"
                          >
                            <span>LIVE DEMO</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#FACC15] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        )}

                        {project.caseStudy && (
                          <button
                            type="button"
                            tabIndex={isOpen ? undefined : -1}
                            onClick={() => onOpenCaseStudy(project)}
                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
                          >
                            <span>CASE STUDY</span>
                            <FileText className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                          </button>
                        )}

                        {project.frontendRepoUrl && (
                          <a
                            href={project.frontendRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isOpen ? undefined : -1}
                            className="group inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
                          >
                            <span>FRONTEND REPO</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: accentColor }}
                            />
                          </a>
                        )}

                        {project.backendRepoUrl && (
                          <a
                            href={project.backendRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isOpen ? undefined : -1}
                            className="group inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
                          >
                            <span>BACKEND REPO</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: accentColor }}
                            />
                          </a>
                        )}

                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isOpen ? undefined : -1}
                            className="group inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
                          >
                            <span>VIEW ON GITHUB</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: accentColor }}
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
