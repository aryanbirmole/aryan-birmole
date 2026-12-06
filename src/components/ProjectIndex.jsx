import { useRef } from 'react'
import { ArrowUpRight, FileText, Minus, Plus } from 'lucide-react'
import { PROJECTS } from '../data/portfolioData'
import { useScrollReveal } from '../hooks/useScrollReveal'
import VelocityMedia from './VelocityMedia'

export default function ProjectIndex({
  expandedId,
  onToggleExpand,
  onOpenCaseStudy,
}) {
  const sectionRef = useRef(null)
  const rowRefs = useRef([])

  useScrollReveal(sectionRef, rowRefs, {
    direction: 'right',
    duration: 0.8,
    stagger: 0.08,
    yOffset: 14,
  })

  return (
    <section id="work" ref={sectionRef} className="relative bg-transparent">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[2.25rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
            PROJECT INDEX
          </h2>
          <span className="font-mono text-xs tracking-[0.12em] text-[var(--ink-muted)]">
            Click a project row to inspect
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
                className={`px-2 py-7 transition-colors duration-300 sm:px-6 ${
                  isOpen
                    ? 'bg-[var(--bg-surface)]/45'
                    : 'hover:bg-[var(--bg-surface)]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
                  <button
                    type="button"
                    onClick={() => onToggleExpand(isOpen ? null : project.id)}
                    className="group flex min-h-[44px] min-w-0 flex-1 cursor-pointer flex-col justify-center gap-1.5 text-left"
                  >
                    <span className="font-display text-[1.618rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-1 sm:text-[2.15rem]">
                      {project.title}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.1em] text-[var(--ink-muted)] sm:hidden">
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
                      className="inline-flex h-11 w-[98px] cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                      aria-expanded={isOpen}
                    >
                      <span>{isOpen ? 'CLOSE' : 'INSPECT'}</span>
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5 text-[var(--crimson)]" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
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
                          <span className="truncate font-mono text-[11px] tracking-[0.08em] text-[var(--ink-muted)]">
                            {previewHost}
                          </span>
                        </div>
                        <div className="aspect-video w-full bg-[var(--bg-surface)]">
                          <VelocityMedia
                            src={project.image}
                            alt={project.title}
                            width={project.imageWidth}
                            height={project.imageHeight}
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="font-mono text-xs tracking-[0.1em] text-[var(--ink-muted)]">
                          {project.subtitle} ({project.year})
                        </div>
                        <p className="mt-2.5 text-sm leading-[1.618] text-[var(--ink-primary)]/90 sm:text-base">
                          {project.summary}
                        </p>
                        <ul className="mt-4 list-disc space-y-2 pl-5 text-xs leading-[1.618] sm:text-sm">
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
                            className="group inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[2px] bg-[var(--crimson)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[#F5F5F2] transition-colors hover:bg-[#BE123C] sm:w-auto lg:w-[184px] lg:justify-between"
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
                            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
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
                            className="group inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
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
                            className="group inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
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
                            className="group inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)] hover:bg-[var(--bg-surface-hover)] sm:w-auto lg:w-[184px] lg:justify-between"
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
