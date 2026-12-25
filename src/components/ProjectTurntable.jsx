import { useCallback, useEffect, useRef, useState } from 'react'
import { Layers } from 'lucide-react'

function normalizeAngle(deg) {
  let wrapped = deg % 360
  if (wrapped > 180) wrapped -= 360
  if (wrapped < -180) wrapped += 360
  return wrapped
}

export default function ProjectTurntable({
  projects,
  activeId,
  selectionSeq = 0,
  selectionDir = 1,
  selectionMode = 'spin',
  isZoomed = false,
  onSelectProject,
  onPeekProject,
  onUnlockCarousel,
  onGoToInspect,
}) {
  const stageRef = useRef(null)
  const slideRefs = useRef([])
  const shadeRefs = useRef([])

  const count = projects.length
  const step = 360 / count

  const stateRef = useRef({
    angle: 0,
    locked: false,
    zoomed: false,
    targetIdx: 0,
    spinAnim: null,
    targetAngle: null,
    velocity: 0,
    dragging: false,
    dragMoved: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    frontIdx: 0,
    zoomProgress: projects.map(() => 0),
    zoomReadyNotified: false,
    width: 960,
    lastSeq: 0,
  })

  const isLocked = selectionSeq > 0
  const [frontIndex, setFrontIndex] = useState(0)
  const [zoomedReady, setZoomedReady] = useState(false)
  const [stageWidth, setStageWidth] = useState(960)
  const [failedImages, setFailedImages] = useState({})

  const moveToIndex = useCallback(
    (idx, dir = 1, mode = 'spin', zoom = true) => {
      const s = stateRef.current
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const desired = -idx * step
      let delta = normalizeAngle(desired - s.angle)

      s.locked = true
      s.zoomed = zoom
      s.targetIdx = idx
      s.velocity = 0
      s.zoomReadyNotified = false

      if (prefersReduced) {
        s.angle = desired
        s.spinAnim = null
        s.targetAngle = null
        return
      }

      if (mode === 'direct') {
        s.spinAnim = null
        s.targetAngle = s.angle + delta
        return
      }

      // Fast multi-revolution kinetic spin before landing and zooming in
      const spinSign = dir >= 0 ? -1 : 1
      if (spinSign < 0 && delta > 0) delta -= 360
      if (spinSign > 0 && delta < 0) delta += 360

      const totalDelta = delta + spinSign * 360 * 2

      s.targetAngle = null
      s.spinAnim = {
        startAngle: s.angle,
        totalDelta,
        elapsed: 0,
        duration: 1.45,
      }
    },
    [step]
  )

  useEffect(() => {
    const s = stateRef.current
    if (selectionSeq === 0) {
      if (s.lastSeq > 0) {
        s.lastSeq = 0
        s.locked = false
        s.zoomed = false
        s.spinAnim = null
        s.targetAngle = null
        s.zoomReadyNotified = false
      }
      return
    }

    if (selectionSeq === s.lastSeq) return
    s.lastSeq = selectionSeq

    const idx = projects.findIndex((p) => p.id === activeId)
    if (idx !== -1) {
      moveToIndex(idx, selectionDir, selectionMode, isZoomed)
    }
  }, [activeId, isZoomed, moveToIndex, projects, selectionDir, selectionMode, selectionSeq])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateWidth = () => {
      const w = el.clientWidth
      if (w > 0) {
        stateRef.current.width = w
        setStageWidth(w)
      }
    }

    updateWidth()
    const ro = new ResizeObserver(updateWidth)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let prevTs = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000))
      prevTs = now

      const s = stateRef.current

      if (!s.dragging) {
        if (s.spinAnim) {
          s.spinAnim.elapsed += dt
          const t = Math.min(1, s.spinAnim.elapsed / s.spinAnim.duration)
          const eased = 1 - Math.pow(1 - t, 4.2)
          s.angle = s.spinAnim.startAngle + s.spinAnim.totalDelta * eased
          if (t >= 1) {
            s.spinAnim = null
          }
        } else if (s.targetAngle !== null) {
          const diff = s.targetAngle - s.angle
          const settleThreshold = s.locked ? 0.08 : 0.6
          if (Math.abs(diff) < settleThreshold) {
            s.angle = s.targetAngle
            s.targetAngle = null
          } else {
            const ease = 1 - Math.exp(-7.5 * dt)
            s.angle += diff * ease
          }
        } else if (Math.abs(s.velocity) > 0.025) {
          s.angle += s.velocity * dt * 60
          s.velocity *= Math.pow(0.935, dt * 60)
          if (Math.abs(s.velocity) <= 0.025) {
            s.velocity = 0
          }
        } else if (!prefersReduced && !s.locked) {
          s.angle -= 15 * dt
        }
      }

      const w = s.width || 960
      const smallWidth =
        w < 420
          ? Math.max(154, Math.round(w * 0.46))
          : w < 768
            ? Math.min(206, Math.round(w * 0.34))
            : Math.min(248, Math.round(w * 0.23))

      const zoomWidth =
        w < 480
          ? Math.round(w * 0.94)
          : w < 768
            ? Math.round(w * 0.86)
            : Math.min(580, Math.round(w * 0.56))

      const radiusX = Math.min(340, Math.max(78, w * (w < 520 ? 0.28 : 0.33)))

      let closestIdx = 0
      let highestDepth = -1

      for (let i = 0; i < count; i++) {
        const slide = slideRefs.current[i]
        if (!slide) continue

        const relDeg = normalizeAngle(s.angle + i * step)
        const rad = (relDeg * Math.PI) / 180
        const cos = Math.cos(rad)
        const sin = Math.sin(rad)

        const x = sin * radiusX
        const depth = (cos + 1) / 2
        const baseScale = 0.66 + 0.34 * depth
        const tiltY = -sin * (depth > 0.45 ? 16 : 24)
        const baseLift = (1 - depth) * -10

        const spinSettling =
          !s.spinAnim || s.spinAnim.elapsed / s.spinAnim.duration > 0.85

        const shouldZoom =
          s.locked &&
          s.zoomed &&
          !s.dragging &&
          spinSettling &&
          i === s.targetIdx &&
          Math.abs(relDeg) < 18

        const targetZoom = shouldZoom ? 1 : 0
        const zoomEase = prefersReduced ? 1 : 1 - Math.exp(-9 * dt)
        s.zoomProgress[i] += (targetZoom - s.zoomProgress[i]) * zoomEase
        const zp = s.zoomProgress[i]

        if (shouldZoom && zp > 0.86 && !s.zoomReadyNotified) {
          s.zoomReadyNotified = true
          setZoomedReady(true)
        } else if (!shouldZoom && i === s.targetIdx && s.zoomReadyNotified) {
          s.zoomReadyNotified = false
          setZoomedReady(false)
        }

        const otherDim =
          s.zoomed && i !== s.targetIdx && spinSettling
            ? Math.max(0.28, 1 - s.zoomProgress[s.targetIdx] * 0.7)
            : 1

        const currentWidth = Math.round(smallWidth + (zoomWidth - smallWidth) * zp)
        const finalX = x * (1 - zp)
        const finalY = baseLift * (1 - zp)
        const finalRotateY = tiltY * (1 - zp)
        const finalScale = baseScale + (1 - baseScale) * zp

        const opacity = (0.42 + 0.58 * Math.pow(depth, 1.05)) * otherDim
        const isSettledZoom =
          zp > 0.992 &&
          Math.abs(finalX) < 0.6 &&
          Math.abs(finalRotateY) < 0.4

        slide.style.width = `${currentWidth}px`
        if (isSettledZoom) {
          // Remove transform/filter at rest so browser renders crisp 1:1 native text and screenshots
          slide.style.transform = 'none'
          slide.style.filter = 'none'
          slide.style.willChange = 'auto'
        } else {
          // Per-slide perspective keeps all slides strictly on z=0 hit plane so left/right clicks work instantly at any angle
          slide.style.transform = `perspective(1200px) translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0px) rotateY(${finalRotateY.toFixed(2)}deg) scale(${finalScale.toFixed(4)})`
          slide.style.filter =
            zp > 0.5 || depth > 0.92
              ? 'none'
              : `brightness(${(0.76 + 0.24 * depth).toFixed(3)})`
          slide.style.willChange = 'transform, opacity'
        }
        slide.style.opacity = Math.min(1, opacity + (1 - opacity) * zp).toFixed(3)
        slide.style.zIndex = String(Math.round(depth * 100 + zp * 60))

        const shade = shadeRefs.current[i]
        if (shade) {
          shade.style.opacity = (Math.max(0, 1 - depth) * 0.2 * (1 - zp)).toFixed(3)
        }

        if (depth > highestDepth) {
          highestDepth = depth
          closestIdx = i
        }
      }

      if (closestIdx !== s.frontIdx) {
        s.frontIdx = closestIdx
        setFrontIndex(closestIdx)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [count, step])

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return
    if (e.target instanceof Element && e.target.closest('[data-stop-stage-drag="true"]')) {
      return
    }
    const s = stateRef.current
    s.dragging = true
    s.dragMoved = false
    s.pointerId = e.pointerId
    s.spinAnim = null
    s.targetAngle = null
    s.velocity = 0
    s.startX = e.clientX
    s.lastX = e.clientX
    s.lastTime = performance.now()
    // Note: Do NOT capture pointer in pointerdown — capturing early steals clicks from child slides and popup buttons
  }

  const handlePointerMove = (e) => {
    const s = stateRef.current
    if (!s.dragging) return
    const totalMoved = Math.abs(e.clientX - s.startX)
    if (!s.dragMoved && totalMoved > 9) {
      s.dragMoved = true
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    if (!s.dragMoved) return

    const dx = e.clientX - s.lastX
    const now = performance.now()
    const dt = Math.max(8, now - s.lastTime)
    const sensitivity = s.width < 520 ? 0.38 : 0.24
    const deltaDeg = dx * sensitivity

    s.angle += deltaDeg
    s.velocity = (deltaDeg / dt) * 16
    s.lastX = e.clientX
    s.lastTime = now
  }

  const handlePointerUp = (e) => {
    const s = stateRef.current
    if (!s.dragging) return
    const wasDragged = s.dragMoved
    s.dragging = false
    if (wasDragged) {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
      const nearestIdx = (((Math.round(-s.angle / step) % count) + count) % count)
      const proj = projects[nearestIdx]
      if (proj) {
        const dir = s.velocity <= 0 ? 1 : -1
        onPeekProject?.(proj.id, dir)
      }
    }
  }

  const handleSlideClick = (idx) => {
    const s = stateRef.current
    if (s.dragMoved) return
    const proj = projects[idx]
    if (!proj) return

    // Inspection only happens via VIEW SUBSECTIONS button; single-clicking side screens rotates smoothly without locking
    if (isLocked && isZoomed && proj.id === activeId && idx === s.frontIdx) {
      return
    }

    const rel = normalizeAngle(s.angle + idx * step)
    const desired = -idx * step
    const delta = normalizeAngle(desired - s.angle)
    const dir = rel >= 0 ? -1 : 1

    s.locked = false
    s.zoomed = false
    s.spinAnim = null
    s.velocity = 0
    s.targetAngle = s.angle + delta
    onPeekProject?.(proj.id, dir)
  }

  const handleSlideDoubleClick = (idx) => {
    const proj = projects[idx]
    if (!proj) return

    if (isLocked && isZoomed && proj.id === activeId && idx === stateRef.current.frontIdx) {
      onUnlockCarousel?.()
    } else {
      const rel = normalizeAngle(stateRef.current.angle + idx * step)
      const dir = rel >= 0 ? -1 : 1
      onSelectProject?.(proj.id, dir, 'direct', true)
    }
  }

  const stageHeight =
    stageWidth < 480 ? 390 : stageWidth < 768 ? 430 : 490

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      data-project-keep-lock="true"
      aria-roledescription="carousel"
      aria-label="360 degree project preview carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          const prevIdx = (stateRef.current.frontIdx - 1 + count) % count
          onSelectProject?.(projects[prevIdx].id, -1, 'spin', true)
        } else if (e.key === 'ArrowRight') {
          e.preventDefault()
          const nextIdx = (stateRef.current.frontIdx + 1) % count
          onSelectProject?.(projects[nextIdx].id, 1, 'spin', true)
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-cursor="drag"
      style={{ height: `${stageHeight}px`, touchAction: 'pan-y' }}
      className="relative mt-4 flex w-full cursor-grab items-center justify-center overflow-hidden select-none active:cursor-grabbing focus:outline-none"
    >
      {/* Subtle floor turntable ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] bottom-4 left-[12%] h-16 rounded-[50%] border border-[var(--hairline-strong)]/55 bg-gradient-to-b from-[var(--bg-surface)]/35 to-transparent"
        style={{ transform: 'perspective(900px) rotateX(78deg)' }}
      >
        <div className="absolute inset-[22%] rounded-[50%] border border-[var(--hairline)]" />
      </div>

      <div className="relative flex h-full w-full items-center justify-center">
        {projects.map((project, idx) => {
          const isFront = idx === frontIndex
          const showMeaningfulZoomInfo =
            isLocked && isZoomed && zoomedReady && project.id === activeId
          const accentBarColor =
            project.accent === '#FACC15' ? 'var(--signal-yellow)' : 'var(--crimson)'

          return (
            <div
              key={project.id}
              ref={(el) => {
                slideRefs.current[idx] = el
              }}
              onClick={() => handleSlideClick(idx)}
              onDoubleClick={(e) => {
                e.stopPropagation()
                handleSlideDoubleClick(idx)
              }}
              style={{
                boxShadow: showMeaningfulZoomInfo || isFront
                  ? 'var(--slide-shadow-front)'
                  : 'var(--slide-shadow-rear)',
                transition: 'box-shadow 420ms ease, border-color 380ms ease',
              }}
              className={`group absolute cursor-pointer overflow-hidden rounded-[2px] border bg-[var(--bg-canvas)] ${
                showMeaningfulZoomInfo
                  ? 'border-[var(--crimson)]'
                  : isFront
                    ? 'border-[var(--crimson)]/75'
                    : 'border-[var(--hairline-strong)]'
              }`}
            >
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, var(--slide-specular), transparent)',
                }}
                className="pointer-events-none h-[1px] w-full"
              />

              <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-[3px] shrink-0"
                    style={{ backgroundColor: accentBarColor }}
                  />
                  <span className="truncate font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.12em] text-[var(--ink-primary)]">
                    {project.title}
                  </span>
                </div>
                {showMeaningfulZoomInfo && (
                  <span className="hidden shrink-0 font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)] sm:inline">
                    {project.role} ({project.year})
                  </span>
                )}
              </div>

              <div
                className={`relative aspect-video w-full overflow-hidden ${
                  project.previewFit === 'contain'
                    ? 'flex items-center justify-center bg-[#121318] p-2 sm:p-3'
                    : 'bg-[var(--bg-surface)]'
                }`}
              >
                {failedImages[project.id] ? (
                  <div className="flex h-full w-full items-center justify-center px-3 text-center font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                    Preview unavailable for {project.title}
                  </div>
                ) : (
                  <img
                    src={project.image}
                    alt={`${project.title} preview`}
                    width={project.imageWidth}
                    height={project.imageHeight}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                    }
                    className={
                      project.previewFit === 'contain'
                        ? 'pointer-events-none h-full w-full rounded-[1px] border border-white/10 object-contain shadow-md'
                        : 'pointer-events-none h-full w-full object-cover object-top'
                    }
                  />
                )}

                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(125deg, var(--slide-glaze) 0%, transparent 44%, transparent 100%)',
                  }}
                  className="pointer-events-none absolute inset-0"
                />
                <div
                  ref={(el) => {
                    shadeRefs.current[idx] = el
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black opacity-0"
                />
              </div>

              {/* Meaningful details drawer revealed after zoom-in — single button scrolling down to inspection bar */}
              <div
                className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  gridTemplateRows: showMeaningfulZoomInfo ? '1fr' : '0fr',
                  opacity: showMeaningfulZoomInfo ? 1 : 0,
                }}
                aria-hidden={!showMeaningfulZoomInfo}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5 sm:py-3.5">
                    <p className="text-[length:var(--text-body)] leading-relaxed text-[var(--ink-primary)]/90">
                      {project.highlights[0]}
                    </p>
                    <div
                      className="mt-3 flex flex-wrap items-center justify-between gap-2.5"
                      data-stop-stage-drag="true"
                    >
                      <span className="font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)]">
                        {project.stack.slice(0, 4).join(' / ')}
                      </span>
                      <button
                        type="button"
                        data-cursor="inspect"
                        onClick={(e) => {
                          e.stopPropagation()
                          onGoToInspect?.(project)
                        }}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[2px] bg-[var(--crimson)] px-4 font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.14em] text-[#F5F5F2] transition duration-150 hover:bg-[#BE123C] active:scale-[0.97]"
                      >
                        <Layers className="h-3.5 w-3.5 text-[#FACC15]" />
                        <span>VIEW SUBSECTIONS</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
