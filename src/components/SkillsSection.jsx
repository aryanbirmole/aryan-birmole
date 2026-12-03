import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SKILL_GROUPS } from '../data/portfolioData'

gsap.registerPlugin(ScrollTrigger)

export default function SkillsSection() {
  const sectionRef = useRef(null)
  const colRefs = useRef([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      colRefs.current.filter(Boolean).forEach((el, idx) => {
        const proxy = { bottom: 100, opacity: 0.15, y: 16 }
        const apply = () => {
          el.style.clipPath = `inset(0% 0% ${proxy.bottom.toFixed(2)}% 0%)`
          el.style.opacity = String(proxy.opacity)
          el.style.transform = `translate3d(0, ${proxy.y.toFixed(2)}px, 0)`
        }

        apply()

        gsap.to(proxy, {
          bottom: 0,
          opacity: 1,
          y: 0,
          duration: 0.78,
          delay: idx * 0.08,
          ease: 'power3.out',
          onUpdate: apply,
          onComplete: () => {
            el.style.clipPath = ''
            el.style.opacity = ''
            el.style.transform = ''
          },
          scrollTrigger: {
            trigger: el,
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
      id="skills"
      ref={sectionRef}
      className="bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-26">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-strong)] pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--crimson-ink)]">
              03 // CAPABILITIES
            </p>
            <h2 className="font-display mt-2 text-[2.25rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
              SKILLS &amp; TOOLKIT
            </h2>
          </div>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
            FULL-STACK &amp; CORE WEB
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SKILL_GROUPS.map((group, gIdx) => (
            <div
              key={group.category}
              ref={(el) => {
                colRefs.current[gIdx] = el
              }}
              className="rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6"
            >
              <p className="border-b border-[var(--hairline-strong)] pb-3.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--ink-primary)]">
                {group.category}
              </p>
              <ul className="mt-2 divide-y divide-[var(--hairline)]">
                {group.items.map((skill, idx) => (
                  <li
                    key={skill}
                    className="group flex items-center justify-between py-2.5 text-sm text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                  >
                    <span>{skill}</span>
                    <span className="font-mono text-[11px] tracking-widest opacity-75 transition-opacity group-hover:text-[var(--crimson-ink)] group-hover:opacity-100">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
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
