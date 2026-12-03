import { useEffect, useRef, useState } from 'react'

export default function ThemeScrollbar({ hidden = false, onScrollTo }) {
  const trackRef = useRef(null)
  const dragRef = useRef({ active: false, startY: 0, startScroll: 0 })
  const [metrics, setMetrics] = useState({
    scrollable: false,
    thumbHeight: 40,
    thumbTop: 0,
  })

  useEffect(() => {
    let rafId = 0

    const update = () => {
      const doc = document.documentElement
      const scrollHeight = doc.scrollHeight
      const clientHeight = window.innerHeight
      const maxScroll = scrollHeight - clientHeight

      if (maxScroll <= 2) {
        setMetrics((prev) =>
          prev.scrollable ? { scrollable: false, thumbHeight: 0, thumbTop: 0 } : prev
        )
        return
      }

      const ratio = clientHeight / scrollHeight
      const thumbHeight = Math.max(36, Math.round(clientHeight * ratio))
      const maxThumbTop = clientHeight - thumbHeight
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const thumbTop = Math.round(progress * maxThumbTop)

      setMetrics({ scrollable: true, thumbHeight, thumbTop })
    }

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)

    const resizeObserver = new ResizeObserver(onScrollOrResize)
    resizeObserver.observe(document.body)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!dragRef.current.active) return
      const doc = document.documentElement
      const clientHeight = window.innerHeight
      const maxScroll = doc.scrollHeight - clientHeight
      const maxThumbTop = Math.max(1, clientHeight - metrics.thumbHeight)
      const deltaY = e.clientY - dragRef.current.startY
      const deltaScroll = (deltaY / maxThumbTop) * maxScroll
      const nextTop = Math.min(maxScroll, Math.max(0, dragRef.current.startScroll + deltaScroll))
      if (onScrollTo) {
        onScrollTo(nextTop, { immediate: true })
      } else {
        window.scrollTo({ top: nextTop, behavior: 'instant' })
      }
    }

    const onMouseUp = () => {
      dragRef.current.active = false
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [metrics.thumbHeight, onScrollTo])

  if (hidden || !metrics.scrollable) return null

  const handleTrackClick = (e) => {
    if (e.target !== trackRef.current) return
    const doc = document.documentElement
    const clientHeight = window.innerHeight
    const maxScroll = doc.scrollHeight - clientHeight
    const clickRatio = Math.min(1, Math.max(0, e.clientY / clientHeight))
    const targetTop = clickRatio * maxScroll
    if (onScrollTo) {
      onScrollTo(targetTop)
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' })
    }
  }

  const handleThumbMouseDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    dragRef.current = {
      active: true,
      startY: e.clientY,
      startScroll: window.scrollY,
    }
  }

  return (
    <div
      ref={trackRef}
      onClick={handleTrackClick}
      aria-hidden="true"
      className="fixed top-0 right-0 bottom-0 z-[55] hidden w-[8px] bg-[var(--scroll-track)] md:block"
    >
      <div
        onMouseDown={handleThumbMouseDown}
        className="mx-auto w-[6px] cursor-pointer rounded-[2px] bg-[var(--scroll-thumb)] transition-colors hover:bg-[var(--crimson)]"
        style={{
          height: `${metrics.thumbHeight}px`,
          transform: `translate3d(0, ${metrics.thumbTop}px, 0)`,
        }}
      />
    </div>
  )
}
