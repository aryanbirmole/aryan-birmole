import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowDownRight, ArrowUpRight, SkipForward } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import VelocityMedia from './VelocityMedia'

export default function KineticHero({ revealKey, onSequenceComplete, onScrollTo }) {
  const wrapperRef = useRef(null)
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
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  )
  const [raysActive, setRaysActive] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const mask = maskRef.current
    if (!wrapper || !mask) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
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

    const ctx = gsap.context(() => {
      gsap.set(leftOuterRef.current, { x: 85, y: 12, opacity: 0.75, force3D: true })
      gsap.set(rightOuterRef.current, { x: -85, y: -12, opacity: 0.75, force3D: true })
      gsap.set([topOuterRef.current, bottomOuterRef.current], { opacity: 0.5 })

      gsap.set(headlineRef.current, { x: 65, y: -80, scale: 0.8, opacity: 0.9, force3D: true })
      gsap.set(summaryRef.current, { x: -50, y: 65, opacity: 0, force3D: true })
      gsap.set(ctaRef.current, { y: 16, opacity: 0, force3D: true })

      const tl = gsap.timeline({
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

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && introTlRef.current?.isActive()) {
        introTlRef.current.progress(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      introTlRef.current = null
      ctx.revert()
    }
  }, [revealKey, onSequenceComplete])

  const handleSkipIntro = () => {
    if (introTlRef.current?.isActive()) {
      introTlRef.current.progress(1)
    }
  }

  return (
    <section
      id="hero"
      ref={wrapperRef}
      className="relative h-svh min-h-[620px] w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between bg-[#E11D48] p-6 text-white sm:p-10"
      >
        <div
          ref={topOuterRef}
          className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-[0.18em]"
        >
          <span>{PROFILE.name} // 2026</span>
          <span>INIT SEQUENCE</span>
        </div>

        <div className="mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-2 sm:gap-4">
          <div ref={leftOuterRef} className="col-span-4 pr-2 text-right sm:pr-8">
            <p className="font-display text-lg font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              ENGINEERED
            </p>
            <p className="mt-1.5 inline-block rounded-[2px] bg-[#121316] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#FACC15]">
              0 → 1
            </p>
          </div>
          <div className="col-span-4" />
          <div ref={rightOuterRef} className="col-span-4 pl-2 sm:pl-8">
            <p className="font-display text-lg font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              VELOCITY
            </p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-white">
              PRECISION
            </p>
          </div>
        </div>

        <div
          ref={bottomOuterRef}
          className="flex flex-col items-start gap-1.5 pr-24 font-mono text-[11px] font-semibold tracking-[0.18em] sm:flex-row sm:items-center sm:gap-3 sm:pr-28"
        >
          <span>{PROFILE.role.toUpperCase()}</span>
          <span className="rounded-[2px] bg-[#121316] px-2 py-0.5 text-[#FACC15]">
            OPENING
          </span>
        </div>
      </div>

      {showSkip && (
        <button
          ref={skipBtnRef}
          type="button"
          onClick={handleSkipIntro}
          className="fixed z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/25 bg-[#121316]/95 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] shadow-lg backdrop-blur-xs transition-colors hover:border-[#FACC15] hover:text-[#FACC15] [bottom:max(1.5rem,env(safe-area-inset-bottom))] [right:max(1.5rem,env(safe-area-inset-right))] sm:[bottom:max(2.5rem,env(safe-area-inset-bottom))] sm:[right:max(2.5rem,env(safe-area-inset-right))]"
          aria-label="Skip opening sequence"
        >
          <span>SKIP</span>
          <SkipForward className="h-3 w-3 text-[#FACC15]" />
        </button>
      )}

      <div
        ref={maskRef}
        className="velocity-grid relative z-20 flex h-full w-full flex-col justify-between bg-[var(--bg-canvas)]"
        style={{
          clipPath: 'inset(18% 49.85% 18% 49.85% round 4px)',
          transform: 'scale(0.94)',
        }}
      >
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            raysActive ? 'opacity-85' : 'opacity-0'
          }`}
        >
          <VelocityMedia src={PROFILE.heroImage} active={raysActive} />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-5 pt-20 pb-8 sm:px-8 sm:pt-28 sm:pb-16">
          <div ref={summaryRef} className="flex justify-end">
            <p className="max-w-xs text-xs leading-relaxed text-[var(--ink-primary)]/85 sm:text-sm">
              {PROFILE.summary}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 sm:gap-8 lg:flex-row lg:items-end">
            <div ref={headlineRef}>
              <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[var(--ink-muted)]">
                <span className="h-[2px] w-12 bg-gradient-to-r from-[#E11D48] to-[#FACC15]" />
                <span>
                  {PROFILE.name} · {PROFILE.role.toUpperCase()}
                </span>
              </div>
              <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.88] tracking-tight text-[var(--ink-primary)] sm:text-7xl lg:text-[6rem]">
                ENGINEERED FOR
                <br />
                VELOCITY <span className="text-[#E11D48]">&amp;</span> PRECISION
              </h1>
            </div>

            <div ref={ctaRef} className="flex flex-wrap items-center gap-3">
              <a
                href="#work"
                onClick={(e) => {
                  if (!onScrollTo) return
                  e.preventDefault()
                  onScrollTo('#work')
                }}
                className="group inline-flex h-10 items-center gap-2.5 rounded-[2px] bg-[#E11D48] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[#F5F5F2] transition-colors hover:bg-[#BE123C]"
              >
                <span>PROJECT INDEX</span>
                <ArrowDownRight className="h-4 w-4 text-[#FACC15] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  if (!onScrollTo) return
                  e.preventDefault()
                  onScrollTo('#contact')
                }}
                className="group inline-flex h-10 items-center gap-2.5 rounded-[2px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] transition-colors hover:border-[#E11D48] hover:bg-[var(--bg-surface-hover)]"
              >
                <span>CONTACT</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#E11D48] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
