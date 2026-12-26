import { useEffect, useRef, useState } from 'react'

export default function VelocityMedia({
  src,
  alt = 'Kinetic velocity visual',
  width,
  height,
  active = true,
  loading = 'lazy',
  fetchPriority,
  fit = 'cover',
  className = '',
}) {
  const canvasRef = useRef(null)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (src || !active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let frameId = 0
    let inView = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const trails = Array.from({ length: 22 }, (_, i) => ({
      progress: Math.random(),
      lane: (i - 11) * 0.08,
      speed: 0.005 + Math.random() * 0.009,
      isYellow: i % 4 === 0,
      isWhite: i % 7 === 0,
      width: i % 3 === 0 ? 2.2 : 1.1,
    }))

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const render = () => {
      if (!inView) return

      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) {
        frameId = requestAnimationFrame(render)
        return
      }

      const isLight =
        document.documentElement.getAttribute('data-theme') === 'light'

      ctx.fillStyle = isLight
        ? 'rgba(244, 244, 246, 0.28)'
        : 'rgba(14, 14, 16, 0.24)'
      ctx.fillRect(0, 0, w, h)

      const vx = w * 0.72
      const vy = h * 0.24

      trails.forEach((t) => {
        const p1 = t.progress
        const p2 = Math.min(1, p1 + 0.14)

        const x1 = vx + (t.lane * w * 1.4 - vx * 0.55) * (p1 * p1)
        const y1 = vy + (h * 0.95 - vy) * (p1 * p1)

        const x2 = vx + (t.lane * w * 1.4 - vx * 0.55) * (p2 * p2)
        const y2 = vy + (h * 0.95 - vy) * (p2 * p2)

        ctx.beginPath()
        ctx.strokeStyle = isLight
          ? t.isWhite
            ? '#111216'
            : t.isYellow
              ? '#B45309'
              : '#E11D48'
          : t.isWhite
            ? '#F5F5F2'
            : t.isYellow
              ? '#FACC15'
              : '#E11D48'
        ctx.globalAlpha = Math.min(1, (isLight ? 0.3 : 0.45) + p1 * 0.65)
        ctx.lineWidth = t.width * (0.85 + p1 * 1.6)
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()

        if (!prefersReduced) {
          t.progress += t.speed
          if (t.progress > 1.05) t.progress = 0.02
        }
      })

      ctx.globalAlpha = 1
      if (!prefersReduced) {
        frameId = requestAnimationFrame(render)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        if (inView && !prefersReduced) {
          cancelAnimationFrame(frameId)
          frameId = requestAnimationFrame(render)
        } else {
          cancelAnimationFrame(frameId)
        }
      },
      { threshold: 0.02 }
    )

    observer.observe(canvas)
    render()

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [src, active])

  if (src) {
    if (imgError) {
      return (
        <div
          className={`flex h-full w-full items-center justify-center bg-[var(--bg-surface)] px-4 text-center font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)] ${className}`}
        >
          Preview unavailable for {alt}
        </div>
      )
    }

    if (fit === 'contain') {
      return (
        <div
          className={`flex h-full w-full items-center justify-center bg-[#121318] p-2.5 sm:p-4 ${className}`}
        >
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={loading}
            fetchPriority={fetchPriority}
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full rounded-[2px] border border-white/10 object-contain shadow-lg"
          />
        </div>
      )
    }

    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover object-top ${className}`}
      />
    )
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-transparent ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
