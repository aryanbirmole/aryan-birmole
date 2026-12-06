import { useRef } from 'react'
import { SKILL_GROUPS } from '../data/portfolioData'
import { useScrollReveal } from '../hooks/useScrollReveal'

export default function SkillsSection() {
  const sectionRef = useRef(null)
  const colRefs = useRef([])

  useScrollReveal(sectionRef, colRefs, {
    direction: 'bottom',
    duration: 0.78,
    stagger: 0.08,
    yOffset: 16,
  })

  return (
    <section id="skills" ref={sectionRef} className="bg-transparent">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-strong)] pb-6">
          <h2 className="font-display text-[2.25rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
            SKILLS &amp; TOOLKIT
          </h2>
          <span className="font-mono text-xs tracking-[0.12em] text-[var(--ink-muted)]">
            Full-Stack and Core Web
          </span>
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
              <h3 className="border-b border-[var(--hairline-strong)] pb-3 font-mono text-xs font-semibold tracking-[0.16em] text-[var(--ink-primary)]">
                {group.category}
              </h3>
              <ul className="mt-1 divide-y divide-[var(--hairline)]">
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="py-3 text-sm text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
