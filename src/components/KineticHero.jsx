import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { SkipForward } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import { usePushBack } from '../hooks/usePushBack'
import RollText from './RollText'
import VelocityMedia from './VelocityMedia'

const CURRENT_YEAR = new Date().getFullYear()

export default function KineticHero({
  revealKey,
  skipIntro = false,
  onSequenceComplete,
  onScrollTo,
}) {
  const wrapperRef = useRef(null)
  const frameRef = useRef(null)
  const dimRef = useRef(null)
  const maskRef = useRef(null)
  const leftOuterRef = useRef(null)
  const rightOuterRef = useRef(null)
  const topOuterRef = useRef(null)
  const bottomOuterRef = useRef(null)
  const headlineRef = useRef(null)
  const summaryRef = useRef(null)
  const ctaRef = useRef(null)
  const skipBtnRef = useRef(null)
  const introTlRef = useRef(null)
  const [showSkip, setShowSkip] = useState(() =>
    typeof window !== 'undefined'
      ? !skipIntro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : !skipIntro
  )
  const [raysActive, setRaysActive] = useState(() =>
    typeof window !== 'undefined'
      ? skipIntro || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : skipIntro
  )

  usePushBack(wrapperRef, frameRef, dimRef)

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const mask = maskRef.current
    if (!wrapper || !mask) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || skipIntro) {
      mask.style.clipPath = 'inset(0% 0% 0% 0% round 0px)'
      mask.style.transform = 'none'
      onSequenceComplete?.()
      return
    }

    const maskState = {
      top: 18,
      right: 49.85,
      bottom: 18,
      left: 49.85,
      radius: 4,
      scale: 0.94,
    }

    const applyMask = () => {
      mask.style.clipPath = `inset(${maskState.top.toFixed(3)}% ${maskState.right.toFixed(3)}% ${maskState.bottom.toFixed(3)}% ${maskState.left.toFixed(3)}% round ${maskState.radius.toFixed(2)}px)`
      mask.style.transform = `translate3d(0, 0, 0) scale(${maskState.scale.toFixed(4)})`
    }

    mask.style.willChange = 'clip-path, transform'
    applyMask()

    let cancelled = false
    let waitTimer = 0

    const ctx = gsap.context(() => {
      gsap.set(leftOuterRef.current, { x: 85, y: 12, opacity: 0.75, force3D: true })
      gsap.set(rightOuterRef.current, { x: -85, y: -12, opacity: 0.75, force3D: true })
      gsap.set([topOuterRef.current, bottomOuterRef.current], { opacity: 0.5 })

      gsap.set(headlineRef.current, { x: 65, y: -80, scale: 0.8, opacity: 0.9, force3D: true })
      gsap.set(summaryRef.current, { x: -50, y: 65, opacity: 0, force3D: true })
      gsap.set(ctaRef.current, { y: 16, opacity: 0, force3D: true })

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          mask.style.clipPath = 'none'
          mask.style.transform = 'none'
          mask.style.willChange = 'auto'
          introTlRef.current = null
          setShowSkip(false)
          setRaysActive(true)
          onSequenceComplete?.()
        },
      })
      introTlRef.current = tl

      tl.to(maskState, {
        top: 16,
        right: 34,
        bottom: 16,
        left: 34,
        radius: 12,
        scale: 0.94,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: applyMask,
      })
        .to(
          leftOuterRef.current,
          { x: 16, y: -4, opacity: 0.95, duration: 0.9, ease: 'power2.inOut' },
          '<'
        )
        .to(
          rightOuterRef.current,
          { x: -16, y: 4, opacity: 0.95, duration: 0.9, ease: 'power2.inOut' },
          '<'
        )
        .to(
          [topOuterRef.current, bottomOuterRef.current],
          { opacity: 1, duration: 0.75, ease: 'sine.out' },
          '<'
        )
        .to(leftOuterRef.current, {
          x: 0,
          y: -8,
          opacity: 1,
          duration: 0.65,
          ease: 'power2.out',
        })
        .to(
          rightOuterRef.current,
          { x: 0, y: 8, opacity: 1, duration: 0.65, ease: 'power2.out' },
          '<'
        )
        .to(maskState, {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          radius: 0,
          scale: 1,
          duration: 0.65,
          ease: 'power3.inOut',
          onUpdate: applyMask,
        })
        .to(
          leftOuterRef.current,
          { x: -75, opacity: 0, duration: 0.5, ease: 'power2.inOut', force3D: true },
          '<'
        )
        .to(
          rightOuterRef.current,
          { x: 75, opacity: 0, duration: 0.5, ease: 'power2.inOut', force3D: true },
          '<'
        )
        .to(
          [topOuterRef.current, bottomOuterRef.current],
          { opacity: 0, duration: 0.45, ease: 'power2.out' },
          '<'
        )
        .to(
          [headlineRef.current, summaryRef.current],
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.inOut',
            force3D: true,
            clearProps: 'transform,opacity',
          },
          '<'
        )
        .to(
          ctaRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          '-=0.25'
        )

      if (skipBtnRef.current) {
        gsap.set(skipBtnRef.current, { opacity: 1, y: 0 })
        tl.to(
          skipBtnRef.current,
          {
            opacity: 0,
            y: 4,
            duration: 0.65,
            ease: 'power2.inOut',
            onStart: () => {
              if (skipBtnRef.current) skipBtnRef.current.style.pointerEvents = 'none'
            },
            onComplete: () => {
              setShowSkip(false)
            },
          },
          1.0
        )
      }
    }, wrapper)

    const fontsReady = document.fonts?.ready
    if (fontsReady && typeof fontsReady.then === 'function') {
      Promise.race([
        fontsReady.catch(() => {}),
        new Promise((resolve) => {
          waitTimer = setTimeout(resolve, 450)
        }),
      ]).then(() => {
        clearTimeout(waitTimer)
        if (!cancelled) {
          introTlRef.current?.play()
        }
      })
    } else {
      introTlRef.current?.play()
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && introTlRef.current) {
        introTlRef.current.progress(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      cancelled = true
      clearTimeout(waitTimer)
      window.removeEventListener('keydown', onKeyDown)
      introTlRef.current = null
      ctx.revert()
    }
  }, [revealKey, skipIntro, onSequenceComplete])

  const handleSkipIntro = () => {
    if (introTlRef.current) {
      introTlRef.current.progress(1)
    }
  }

  return (
    <section
      id="hero"
      ref={wrapperRef}
      className="relative z-[1] h-svh min-h-[520px] w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] sm:min-h-[620px]"
    >
      <div ref={frameRef} className="relative h-full w-full will-change-transform">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between bg-[#E11D48] p-6 text-white sm:p-10"
        >
        <div
          ref={topOuterRef}
          className="flex items-center justify-between font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.18em]"
        >
          <span>{PROFILE.name} // {CURRENT_YEAR}</span>
          <span>INIT SEQUENCE</span>
        </div>

        <div className="mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-2 sm:gap-4">
          <div ref={leftOuterRef} className="col-span-4 pr-2 text-right sm:pr-8">
            <p className="font-display text-[length:var(--text-body)] font-extrabold tracking-tight text-white sm:text-[length:var(--text-heading)]">
              ENGINEERED
            </p>
            <p className="mt-1.5 inline-block rounded-[2px] bg-[#121316] px-1.5 py-0.5 font-mono text-[length:var(--text-micro)] font-semibold text-[#FACC15]">
              BUILD
            </p>
          </div>
          <div className="col-span-4" />
          <div ref={rightOuterRef} className="col-span-4 pl-2 sm:pl-8">
            <p className="font-display text-[length:var(--text-body)] font-extrabold tracking-tight text-white sm:text-[length:var(--text-heading)]">
              VELOCITY
            </p>
            <p className="mt-1 font-mono text-[length:var(--text-micro)] font-semibold text-white">
              PRECISION
            </p>
          </div>
        </div>

        <div
          ref={bottomOuterRef}
          className="flex flex-col items-start gap-1.5 pr-28 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.18em] sm:flex-row sm:items-center sm:gap-3 sm:pr-32"
        >
          <span>{PROFILE.role.toUpperCase()}</span>
          <span className="rounded-[2px] bg-[#121316] px-2 py-0.5 text-[#FACC15]">
            OPENING
          </span>
        </div>
      </div>

      <div
        ref={maskRef}
        className="velocity-grid relative z-20 flex h-full w-full flex-col justify-between bg-[var(--bg-canvas)]"
        style={{
          clipPath: 'inset(18% 49.85% 18% 49.85% round 4px)',
          transform: 'scale(0.94)',
        }}
      >
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-240 ${
            raysActive ? 'opacity-85' : 'opacity-0'
          }`}
        >
          <VelocityMedia src={PROFILE.heroImage} active={raysActive} loading="eager" fetchPriority="high" />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-5 pt-24 pb-8 sm:px-8 sm:pt-28 sm:pb-16">
          <div ref={summaryRef} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <span className="font-mono text-[length:var(--text-micro)] tracking-[0.16em] text-[var(--ink-muted)]">
              {PROFILE.location.toUpperCase()}
            </span>
            <p className="max-w-xs text-[length:var(--text-body)] leading-relaxed text-[var(--ink-primary)]/85">
              {PROFILE.summary}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 sm:gap-8 lg:flex-row lg:items-end">
            <div ref={headlineRef}>
              <h1 className="font-display text-[length:var(--text-display)] font-extrabold leading-[0.88] tracking-[-0.02em] text-[var(--ink-primary)]">
                ENGINEERED FOR
                <br />
                VELOCITY <span className="text-[#E11D48]">&amp;</span> PRECISION
              </h1>
              <p className="mt-4 font-mono text-[length:var(--text-micro)] tracking-[0.14em] text-[var(--ink-muted)]">
                {PROFILE.name} — {PROFILE.role}
              </p>
            </div>

            <div ref={ctaRef} className="flex flex-wrap items-center gap-3">
              <a
                href="#work"
                onClick={(e) => {
                  if (!onScrollTo) return
                  e.preventDefault()
                  onScrollTo('#work')
                }}
                className="group inline-flex h-11 items-center justify-center rounded-[2px] bg-[#E11D48] px-6 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.15em] text-[#F5F5F2] transition duration-150 hover:bg-[#BE123C] active:scale-[0.98]"
              >
                <RollText>PROJECT INDEX</RollText>
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  if (!onScrollTo) return
                  e.preventDefault()
                  onScrollTo('#contact')
                }}
                className="group inline-flex h-11 items-center justify-center rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-6 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition duration-150 hover:border-[#E11D48] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98]"
              >
                <RollText>CONTACT</RollText>
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div
        ref={dimRef}
        aria-hidden="true"
        className="pushback-dim pointer-events-none absolute inset-0 z-25 opacity-0"
      />

      {showSkip && (
        <button
          ref={skipBtnRef}
          type="button"
          onClick={handleSkipIntro}
          className="fixed z-30 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/25 bg-[#121316]/95 px-3.5 py-1 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.18em] text-[#F5F5F2] shadow-lg backdrop-blur-xs transition duration-150 hover:border-[#FACC15] hover:text-[#FACC15] active:scale-[0.96] sm:px-3.5 [bottom:max(1.5rem,env(safe-area-inset-bottom))] [right:max(1.5rem,env(safe-area-inset-right))] sm:[bottom:max(2.5rem,env(safe-area-inset-bottom))] sm:[right:max(2.5rem,env(safe-area-inset-right))]"
          aria-label="Skip opening sequence"
        >
          <span>SKIP</span>
          <SkipForward className="h-3 w-3 text-[#FACC15]" />
        </button>
      )}
    </section>
  )
}
