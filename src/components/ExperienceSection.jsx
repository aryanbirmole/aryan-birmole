import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { COURSEWORK_AND_FOCUS, EXPERIENCE } from '../data/portfolioData'

gsap.registerPlugin(ScrollTrigger)

export default function ExperienceSection() {
  const sectionRef = useRef(null)
  const cardRefs = useRef([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      cardRefs.current.filter(Boolean).forEach((el, idx) => {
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
          delay: idx * 0.09,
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
      id="experience"
      ref={sectionRef}
      className="bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-26">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-strong)] pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--signal-yellow)]">
              02 // BACKGROUND
            </p>
            <h2 className="font-display mt-2 text-[2.25rem] font-bold leading-none tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
              EXPERIENCE &amp; EDUCATION
            </h2>
          </div>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
            MUMBAI, INDIA
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {EXPERIENCE.map((item, idx) => {
            const accentColor =
              item.accent === '#FACC15' ? 'var(--signal-yellow)' : 'var(--crimson-ink)'

            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                className="rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--hairline-strong)] sm:p-7"
              >
                <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4 font-mono text-[11px] tracking-[0.16em]">
                  <span className="font-semibold" style={{ color: accentColor }}>
                    {item.period}
                  </span>
                  <span className="text-[var(--ink-muted)]">{item.org}</span>
                </div>

                <h3 className="font-display mt-5 text-[1.618rem] font-bold leading-tight tracking-wide text-[var(--ink-primary)]">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-[1.618] text-[var(--ink-muted)] sm:text-base">
                  {item.detail}
                </p>
              </div>
            )
          })}
        </div>

        <div
          ref={(el) => {
            cardRefs.current[2] = el
          }}
          className="mt-6 grid gap-6 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6 lg:grid-cols-[1.618fr_1fr] lg:p-7"
        >
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--ink-primary)]">
              CORE B.SC. IT COURSEWORK
            </p>
            <p className="mt-2.5 font-mono text-xs leading-relaxed tracking-[0.08em] text-[var(--ink-muted)]">
              {COURSEWORK_AND_FOCUS.coursework.join('  /  ')}
            </p>
          </div>

          <div className="border-t border-[var(--hairline)] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[var(--crimson-ink)]">
              CURRENTLY EXPLORING
            </p>
            <p className="mt-2.5 font-mono text-xs leading-relaxed tracking-[0.08em] text-[var(--ink-muted)]">
              {COURSEWORK_AND_FOCUS.exploring.join('  /  ')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
