import { useRef } from 'react'
import { COURSEWORK_AND_FOCUS, EXPERIENCE } from '../data/portfolioData'
import { usePushBack } from '../hooks/usePushBack'
import { useScrollReveal } from '../hooks/useScrollReveal'

export default function ExperienceSection() {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const dimRef = useRef(null)
  const itemRefs = useRef([])

  useScrollReveal(sectionRef, itemRefs, {
    direction: 'bottom',
    duration: 0.78,
    stagger: 0.09,
    yOffset: 16,
  })

  usePushBack(sectionRef, frameRef, dimRef)

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="velocity-grid pushback-sheet relative z-[3] flex min-h-svh flex-col justify-center overflow-hidden border-t border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
    >
      <div
        ref={frameRef}
        className="mx-auto w-full max-w-6xl px-5 pt-24 pb-16 will-change-transform sm:px-8 sm:py-24"
      >
        <div className="border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[length:var(--text-heading)] font-bold leading-none tracking-wide text-[var(--ink-primary)]">
            EXPERIENCE &amp; EDUCATION
          </h2>
        </div>

        <div className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
          {EXPERIENCE.map((item, idx) => {
            const accentColor =
              item.accent === '#FACC15' ? 'var(--signal-yellow)' : 'var(--crimson-ink)'

            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                className="grid gap-4 py-8 md:grid-cols-[220px_1fr] md:items-baseline md:gap-10"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 md:flex-col">
                  <span
                    className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em]"
                    style={{ color: accentColor }}
                  >
                    {item.period}
                  </span>
                  <span className="font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                    {item.org}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="text-[length:var(--text-body)] font-bold tracking-tight text-[var(--ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]">
                    {item.detail}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div
          ref={(el) => {
            itemRefs.current[EXPERIENCE.length] = el
          }}
          className="grid gap-8 pt-8 md:grid-cols-[1.618fr_1fr] md:gap-12"
        >
          <div>
            <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--ink-primary)]">
              CORE B.SC. IT COURSEWORK
            </h3>
            <p className="mt-3 text-[length:var(--text-body)] leading-relaxed text-[var(--ink-muted)]">
              {COURSEWORK_AND_FOCUS.coursework.join(' / ')}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--crimson-ink)]">
              CURRENTLY EXPLORING
            </h3>
            <p className="mt-3 text-[length:var(--text-body)] leading-relaxed text-[var(--ink-muted)]">
              {COURSEWORK_AND_FOCUS.exploring.join(' / ')}
            </p>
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
