import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import RollText from './RollText'

const CURRENT_YEAR = new Date().getFullYear()

export default function AboutFooter({ onScrollTo }) {
  const [copyFeedback, setCopyFeedback] = useState(null)
  const feedbackTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current)
    }
  }, [])

  const showFeedback = (status, message) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current)
    setCopyFeedback({ status, message })
    feedbackTimerRef.current = setTimeout(() => setCopyFeedback(null), 3500)
  }

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email)
      } else {
        throw new Error('Clipboard API unavailable')
      }
      showFeedback('success', `Copied ${PROFILE.email} to clipboard.`)
    } catch {
      showFeedback(
        'error',
        'Clipboard access was blocked. Use the direct email link instead.'
      )
    }
  }

  return (
    <footer
      id="contact"
      className="velocity-grid pushback-sheet flex min-h-dvh flex-col justify-between border-t border-[var(--hairline-strong)] bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-5 pt-24 pb-10 sm:px-8 sm:pt-32 sm:pb-14">
        <div className="my-auto grid gap-10 py-6 lg:grid-cols-[1.618fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <h2 className="font-display text-[length:var(--text-heading)] font-bold leading-[0.95] tracking-wide text-[var(--ink-primary)]">
              OPEN TO INTERNSHIPS &amp; WEB PROJECTS.
            </h2>
            <p className="mt-5 max-w-xl text-[length:var(--text-body)] leading-[1.618] text-[var(--ink-muted)]">
              Currently in my 2nd year of B.Sc. IT at Jai Hind College and interning at Prodigy InfoTech. Open to frontend &amp; full-stack opportunities using React 19, Framer Motion, Node.js, Express 5, and MySQL / TiDB Cloud.
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-7 border-t border-[var(--hairline)] pt-7 lg:border-t-0 lg:pt-0">
            <div>
              <h3 className="font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.16em] text-[var(--crimson-ink)]">
                CONTACT
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  data-cursor="copy"
                  className="inline-flex min-h-[44px] items-center break-all text-[length:var(--text-body)] font-medium text-[var(--ink-primary)] underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:decoration-[var(--crimson)]"
                >
                  {PROFILE.email}
                </a>

                <button
                  type="button"
                  data-cursor="copy"
                  onClick={handleCopyEmail}
                  className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-4 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.97]"
                  title="Copy email address"
                >
                  {copyFeedback?.status === 'success' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      <RollText>COPIED</RollText>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
                      <RollText>COPY EMAIL</RollText>
                    </>
                  )}
                </button>
              </div>

              {copyFeedback && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-2.5 text-[length:var(--text-micro)] ${
                    copyFeedback.status === 'success'
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--crimson-ink)]'
                  }`}
                >
                  {copyFeedback.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-6 border-t border-[var(--hairline)] pt-4 font-mono text-[length:var(--text-micro)] tracking-[0.16em] text-[var(--ink-muted)]">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 transition duration-150 hover:text-[var(--ink-primary)] active:scale-[0.97]"
              >
                <RollText>GITHUB</RollText>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--crimson)]" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 transition duration-150 hover:text-[var(--ink-primary)] active:scale-[0.97]"
              >
                <RollText>LINKEDIN</RollText>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--signal-yellow)]" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6 font-mono text-[length:var(--text-micro)] tracking-[0.1em] text-[var(--ink-muted)]">
          <span>
            &copy; {CURRENT_YEAR} {PROFILE.name} — Web Developer
          </span>
          <div className="flex w-full flex-wrap items-center justify-between gap-4 sm:w-auto sm:justify-start">
            <span>{PROFILE.location} (IST)</span>
            <button
              type="button"
              data-cursor="arrow-up"
              onClick={() => {
                if (onScrollTo) {
                  onScrollTo(0)
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
              className="group inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3.5 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-primary)] transition duration-150 hover:border-[var(--crimson)] active:scale-[0.97]"
              aria-label="Scroll back to top"
            >
              <RollText>TOP</RollText>
              <ArrowUp className="h-3.5 w-3.5 text-[var(--crimson)]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
