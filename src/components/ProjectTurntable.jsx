import { useCallback, useEffect, useRef, useState } from 'react'

function wrappedDelta(diff, count) {
  let d = ((diff % count) + count) % count
  if (d > count / 2) d -= count
  return d
}

export default function ProjectTurntable({
  projects,
  activeId,
  selectionSeq = 0,
  selectionDir = 1,
  onSelectProject,
  onInspectProject,
}) {
  const stageRef = useRef(null)
  const slideRefs = useRef([])
  const mediaRefs = useRef([])
  const shadeRefs = useRef([])
  const scheduleTickRef = useRef(null)

  const count = projects.length
  const initialIdx = Math.max(
    0,
    projects.findIndex((p) => p.id === activeId)
  )

  const stateRef = useRef({
    pos: initialIdx,
    targetPos: initialIdx,
    velocity: 0,
    dragging: false,
    dragMoved: false,
    dragLockedVertical: false,
    dragStartPos: initialIdx,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    frontIdx: initialIdx,
    width: 960,
    lastSeq: 0,
    lastId: activeId,
  })

  const [frontIndex, setFrontIndex] = useState(initialIdx)
  const [stageWidth, setStageWidth] = useState(960)
  const [failedImages, setFailedImages] = useState({})

  const layoutFrame = useCallback(
    (now, prevTs, prefersReduced) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000))
      const s = stateRef.current

      let settled = true
      if (!s.dragging) {
        const diff = s.targetPos - s.pos
        if (prefersReduced || Math.abs(diff) < 0.0008) {
          s.pos = s.targetPos
        } else {
          const ease = 1 - Math.exp(-10.5 * dt)
          s.pos += diff * ease
          settled = false
        }
      } else {
        settled = false
      }

      const w = s.width || 960
      const isMobile = w < 640
      const isTablet = w < 900

      const activeW = isMobile
        ? Math.min(440, Math.round(w * 0.82))
        : isTablet
          ? Math.min(540, Math.round(w * 0.64))
          : Math.min(620, Math.round(w * 0.56))

      const sideW = isMobile
        ? Math.round(w * 0.42)
        : isTablet
          ? Math.round(w * 0.28)
          : Math.min(264, Math.round(w * 0.23))

      const activeImgH = Math.round((activeW * 9) / 16)
      const sideImgH = Math.round(activeImgH * 0.54)
      const gap = isMobile ? 12 : 24
      const stride = activeW * 0.5 + gap + sideW * 0.5

      let closestIdx = 0
      let smallestDist = 999

      for (let i = 0; i < count; i++) {
        const slide = slideRefs.current[i]
        const media = mediaRefs.current[i]
        if (!slide || !media) continue

        const rel = wrappedDelta(i - s.pos, count)
        const absRel = Math.abs(rel)
        const linearWeight = Math.max(0, 1 - absRel)
        const focus = linearWeight * linearWeight * (3 - 2 * linearWeight)

        const curW = Math.round(sideW + (activeW - sideW) * focus)
        const curImgH = Math.round(sideImgH + (activeImgH - sideImgH) * focus)
        const tx = rel * stride
        const edgeFade = Math.max(0, 1 - Math.max(0, absRel - 1.0) / 0.3)
        const opacity = (0.58 + 0.42 * focus) * edgeFade

        slide.style.width = `${curW}px`
        slide.style.transform = `translate3d(${tx.toFixed(2)}px, 0px, 0px)`
        slide.style.opacity = opacity.toFixed(3)
        slide.style.zIndex = String(Math.round(focus * 30 + 10))
        slide.style.pointerEvents = edgeFade < 0.2 ? 'none' : 'auto'

        media.style.height = `${curImgH}px`

        const shade = shadeRefs.current[i]
        if (shade) {
          shade.style.opacity = ((1 - focus) * 0.28).toFixed(3)
        }

        if (absRel < smallestDist) {
          smallestDist = absRel
          closestIdx = i
        }
      }

      if (closestIdx !== s.frontIdx) {
        s.frontIdx = closestIdx
        setFrontIndex(closestIdx)
      }

      return settled
    },
    [count]
  )

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let prevTs = performance.now()
    let running = false

    const tick = (now) => {
      const settled = layoutFrame(now, prevTs, prefersReduced)
      prevTs = now
      if (!settled) {
        rafId = requestAnimationFrame(tick)
      } else {
        running = false
        rafId = 0
      }
    }

    const wake = () => {
      if (running) return
      running = true
      prevTs = performance.now()
      rafId = requestAnimationFrame(tick)
    }

    scheduleTickRef.current = wake
    layoutFrame(performance.now(), prevTs, true)

    return () => {
      scheduleTickRef.current = null
      cancelAnimationFrame(rafId)
    }
  }, [layoutFrame])

  useEffect(() => {
    const s = stateRef.current
    if (selectionSeq === s.lastSeq && activeId === s.lastId) return
    s.lastSeq = selectionSeq
    s.lastId = activeId

    const idx = projects.findIndex((p) => p.id === activeId)
    if (idx === -1) return

    let delta = wrappedDelta(idx - s.pos, count)
    if (selectionDir > 0 && delta < -0.1) delta += count
    if (selectionDir < 0 && delta > 0.1) delta -= count

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      s.pos = idx
      s.targetPos = idx
      s.velocity = 0
      layoutFrame(performance.now(), performance.now(), true)
      return
    }

    s.targetPos = s.pos + delta
    s.velocity = 0
    scheduleTickRef.current?.()
  }, [activeId, count, layoutFrame, projects, selectionDir, selectionSeq])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateWidth = () => {
      const w = el.clientWidth
      if (w > 0) {
        stateRef.current.width = w
        setStageWidth(w)
        layoutFrame(performance.now(), performance.now(), true)
      }
    }

    updateWidth()
    const ro = new ResizeObserver(updateWidth)
    ro.observe(el)
    return () => ro.disconnect()
  }, [layoutFrame])

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return
    const s = stateRef.current
    s.dragging = true
    s.dragMoved = false
    s.dragLockedVertical = false
    s.dragStartPos = s.pos
    s.pointerId = e.pointerId
    s.velocity = 0
    s.startX = e.clientX
    s.startY = e.clientY
    s.lastX = e.clientX
    s.lastTime = performance.now()
  }

  const handlePointerMove = (e) => {
    const s = stateRef.current
    if (!s.dragging || s.dragLockedVertical) return

    const absX = Math.abs(e.clientX - s.startX)
    const absY = Math.abs(e.clientY - s.startY)

    if (!s.dragMoved) {
      if (absY > 10 && absY >= absX) {
        s.dragging = false
        s.dragLockedVertical = true
        return
      }
      if (absX > 8 && absX > absY * 1.15) {
        s.dragMoved = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
        scheduleTickRef.current?.()
      }
    }
    if (!s.dragMoved) return

    const dx = e.clientX - s.lastX
    const now = performance.now()
    const dt = Math.max(8, now - s.lastTime)
    const dragScale = s.width < 640 ? 220 : 380
    const deltaPos = -dx / dragScale

    s.pos += deltaPos
    s.targetPos = s.pos
    s.velocity = (deltaPos / dt) * 16
    s.lastX = e.clientX
    s.lastTime = now
  }

  const handlePointerUp = (e) => {
    const s = stateRef.current
    if (!s.dragging) return
    const wasDragged = s.dragMoved
    s.dragging = false
    if (!wasDragged) return

    e.currentTarget.releasePointerCapture?.(e.pointerId)
    const flickBias = Math.abs(s.velocity) > 0.015 ? Math.sign(s.velocity) * 0.38 : 0
    const target = Math.round(s.pos + flickBias)
    const idx = ((target % count) + count) % count
    const dir =
      target !== Math.round(s.dragStartPos)
        ? target > Math.round(s.dragStartPos)
          ? 1
          : -1
        : s.velocity >= 0
          ? 1
          : -1
    s.targetPos = target
    scheduleTickRef.current?.()

    const proj = projects[idx]
    if (proj) {
      onSelectProject?.(proj.id, dir)
    }
  }

  const handleSlideClick = (idx) => {
    const s = stateRef.current
    if (s.dragMoved) return
    const proj = projects[idx]
    if (!proj) return

    if (idx === s.frontIdx) {
      onInspectProject?.(proj)
      return
    }

    const rel = wrappedDelta(idx - s.pos, count)
    const dir = rel >= 0 ? 1 : -1
    onSelectProject?.(proj.id, dir)
  }

  const mobileActiveH = Math.round((Math.min(440, Math.round(stageWidth * 0.82)) * 9) / 16)
  const stageHeight =
    stageWidth < 640 ? Math.max(232, mobileActiveH + 74) : stageWidth < 900 ? 370 : 420

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Project preview carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          const prevIdx = (stateRef.current.frontIdx - 1 + count) % count
          onSelectProject?.(projects[prevIdx].id, -1)
        } else if (e.key === 'ArrowRight') {
          e.preventDefault()
          const nextIdx = (stateRef.current.frontIdx + 1) % count
          onSelectProject?.(projects[nextIdx].id, 1)
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-cursor="drag"
      style={{ height: `${stageHeight}px`, touchAction: 'pan-y' }}
      className="relative -mx-5 mt-4 flex w-[calc(100%+2.5rem)] cursor-grab items-center justify-center overflow-hidden select-none active:cursor-grabbing focus:outline-none sm:mx-0 sm:w-full"
    >
      <div
        aria-hidden="true"
        style={{ background: 'var(--turntable-floor-shadow)' }}
        className="pointer-events-none absolute bottom-1.5 left-1/2 flex h-8 w-[64%] max-w-[440px] -translate-x-1/2 items-center justify-center rounded-[50%] opacity-90 sm:bottom-2 sm:h-10 sm:w-[56%]"
      >
        <span
          style={{ background: 'var(--turntable-floor-line)' }}
          className="block h-[1px] w-[72%] opacity-80"
        />
      </div>

      <div className="relative flex h-full w-full items-center justify-center">
        {projects.map((project, idx) => {
          const isFront = idx === frontIndex
          const accentBarColor =
            project.accent === '#FACC15' ? 'var(--signal-yellow)' : 'var(--crimson)'

          return (
            <div
              key={project.id}
              ref={(el) => {
                slideRefs.current[idx] = el
              }}
              data-cursor={isFront ? 'inspect' : 'drag'}
              onClick={() => handleSlideClick(idx)}
              style={{
                boxShadow: isFront
                  ? 'var(--slide-shadow-front)'
                  : 'var(--slide-shadow-rear)',
                transition: 'box-shadow 260ms ease, border-color 240ms ease',
              }}
              className={`group absolute cursor-pointer overflow-hidden rounded-[2px] border bg-[var(--bg-canvas)] will-change-transform ${
                isFront
                  ? 'border-[var(--crimson)]/80'
                  : 'border-[var(--hairline-strong)] hover:border-[var(--crimson)]/45'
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

              <div className="surface-bevel flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-[3px] shrink-0"
                    style={{ backgroundColor: accentBarColor }}
                  />
                  <span className="truncate font-mono text-[length:var(--text-micro)] font-semibold tracking-[0.12em] text-[var(--ink-primary)]">
                    {project.title}
                  </span>
                </div>
                <div className="overflow-hidden">
                  <span
                    className={`hidden shrink-0 font-mono text-[length:var(--text-micro)] text-[var(--ink-muted)] transition-[opacity,transform] duration-250 ease-out motion-reduce:transition-none sm:inline-block ${
                      isFront ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                    }`}
                  >
                    {project.role} ({project.year})
                  </span>
                </div>
              </div>

              <div
                ref={(el) => {
                  mediaRefs.current[idx] = el
                }}
                className="relative w-full overflow-hidden bg-[var(--bg-surface)]"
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
                    className="pointer-events-none h-full w-full object-cover object-top"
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
            </div>
          )
        })}
      </div>
    </div>
  )
}
