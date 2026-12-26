import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function usePushBack(sectionRef, frameRef, dimRef) {
  useEffect(() => {
    const section = sectionRef.current
    const frame = frameRef.current
    const dim = dimRef.current
    if (!section || !frame || !dim) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.set(frame, { transformOrigin: '50% 85%' })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'bottom bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      tl.to(
        frame,
        {
          y: () => Math.min(220, Math.round(window.innerHeight * 0.24)),
          scale: 0.92,
          ease: 'none',
        },
        0
      ).to(
        dim,
        {
          opacity: 1,
          ease: 'none',
        },
        0
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [sectionRef, frameRef, dimRef])
}
