import { useRef } from 'react'
import { SKILL_GROUPS } from '../data/portfolioData'
import { usePushBack } from '../hooks/usePushBack'
import { useScrollReveal } from '../hooks/useScrollReveal'

export default function SkillsSection() {
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const dimRef = useRef(null)
  const colRefs = useRef([])

  useScrollReveal(sectionRef, colRefs, {
    direction: 'bottom',
    duration: 0.78,
    stagger: 0.08,
    yOffset: 16,
  })

  usePushBack(sectionRef, frameRef, dimRef)

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="velocity-grid pushback-sheet relative z-[4] flex min-h-svh flex-col justify-center overflow-hidden border-t border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
    >
      <div
        ref={frameRef}
        className="mx-auto w-full max-w-6xl px-5 py-20 will-change-transform sm:px-8 sm:py-24"
      >
        <div className="border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[length:var(--text-heading)] font-bold leading-none tracking-wide text-[var(--ink-primary)]">
            SKILLS &amp; TOOLKIT
          </h2>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
          {SKILL_GROUPS.map((group, gIdx) => (
            <div
              key={group.category}
              ref={(el) => {
                colRefs.current[gIdx] = el
              }}
              className="min-w-0"
            >
              <h3 className="border-b border-[var(--hairline-strong)] pb-3 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--ink-primary)]">
                {group.category}
              </h3>
              <ul className="mt-1 divide-y divide-[var(--hairline)]">
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="py-3 text-[length:var(--text-body)] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
