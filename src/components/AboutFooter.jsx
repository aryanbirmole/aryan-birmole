import { useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'

export default function AboutFooter({ onScrollTo }) {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <footer id="contact" className="scroll-mt-20 bg-transparent">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-26">
        <div className="grid gap-10 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-7 sm:p-11 lg:grid-cols-[1.618fr_1fr]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--signal-yellow)]">
              04 // GET IN TOUCH
            </p>
            <h2 className="font-display mt-2 text-[2.25rem] font-bold leading-[0.95] tracking-wide text-[var(--ink-primary)] sm:text-[2.618rem]">
              OPEN TO INTERNSHIPS &amp; WEB PROJECTS.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-[1.618] text-[var(--ink-muted)] sm:text-base">
              Currently in my 2nd year of B.Sc. IT at Jai Hind College and interning at Prodigy InfoTech. Open to frontend &amp; full-stack opportunities using React, Node.js, Express, and MySQL.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-7 border-t border-[var(--hairline)] pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--crimson-ink)]">
                DIRECT EMAIL
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="group inline-flex items-center gap-1.5 text-base font-medium text-[var(--ink-primary)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:decoration-[var(--crimson)] sm:text-lg"
                >
                  <span>{PROFILE.email}</span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--crimson)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-live="polite"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
                  title="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#10B981]" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-[var(--signal-yellow)]" />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 border-t border-[var(--hairline)] pt-5 font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--ink-primary)]"
              >
                <span>GITHUB</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--crimson)]" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--ink-primary)]"
              >
                <span>LINKEDIN</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.16em] text-[var(--ink-muted)]">
          <span>{PROFILE.name} // WEB DEVELOPER</span>
          <div className="flex items-center gap-4">
            <span>{PROFILE.location.toUpperCase()} (IST) · 2026</span>
            <button
              type="button"
              onClick={() => {
                if (onScrollTo) {
                  onScrollTo(0)
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-[11px] tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson)]"
              aria-label="Scroll back to top"
            >
              <span>TOP</span>
              <ArrowUp className="h-3 w-3 text-[var(--crimson)]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
