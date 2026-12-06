import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Reveals items once as they enter the viewport using an inset clip-path and subtle lift.
 */
export function useScrollReveal(
  sectionRef,
  itemRefs,
  { direction = 'bottom', duration = 0.78, stagger = 0.08, yOffset = 16 } = {}
) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      itemRefs.current.filter(Boolean).forEach((el, idx) => {
        const proxy = { inset: 100, opacity: 0.15, y: yOffset }
        const apply = () => {
          el.style.clipPath =
            direction === 'right'
              ? `inset(0% ${proxy.inset.toFixed(2)}% 0% 0%)`
              : `inset(0% 0% ${proxy.inset.toFixed(2)}% 0%)`
          el.style.opacity = String(proxy.opacity)
          el.style.transform = `translate3d(0, ${proxy.y.toFixed(2)}px, 0)`
        }

        apply()

        gsap.to(proxy, {
          inset: 0,
          opacity: 1,
          y: 0,
          duration,
          delay: idx * stagger,
          ease: 'power3.out',
          onUpdate: apply,
          onComplete: () => {
            el.style.clipPath = ''
            el.style.opacity = ''
            el.style.transform = ''
          },
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [direction, duration, itemRefs, sectionRef, stagger, yOffset])
}
