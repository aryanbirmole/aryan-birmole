import { useEffect, useRef, useState } from 'react'

function resolveCursorCategory(target) {
  if (!(target instanceof Element)) {
    return { category: 'default', isInteractive: false }
  }

  if (target.closest('input, textarea, [contenteditable="true"]')) {
    return { category: 'text', isInteractive: false }
  }

  const interactive = target.closest('button, a, [role="tab"]')
  if (interactive) {
    const explicit = interactive.getAttribute('data-cursor')
    if (explicit) return { category: explicit, isInteractive: true }
    if (interactive.tagName === 'A' && interactive.getAttribute('target') === '_blank') {
      return { category: 'external', isInteractive: true }
    }
    return { category: 'nav', isInteractive: true }
  }

  const zone = target.closest('[data-cursor]')
  if (zone) {
    return {
      category: zone.getAttribute('data-cursor') || 'default',
      isInteractive: false,
    }
  }

  return { category: 'default', isInteractive: false }
}

export default function Cursor() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return finePointer && !reduced
  })

  const canvasRef = useRef(null)
  const coreRef = useRef(null)
  const bracketRef = useRef(null)
  const burstRef = useRef(null)
  const burstStageRef = useRef(null)

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncCapability = () => {
      setEnabled(fineMq.matches && !reduceMq.matches)
    }

    fineMq.addEventListener('change', syncCapability)
    reduceMq.addEventListener('change', syncCapability)
    return () => {
      fineMq.removeEventListener('change', syncCapability)
      reduceMq.removeEventListener('change', syncCapability)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (!enabled) {
      root.classList.remove('has-tactical-cursor')
      return
    }

    root.classList.add('has-tactical-cursor')

    const canvas = canvasRef.current
    const ctx = canvas ? canvas.getContext('2d') : null

    const resizeCanvas = () => {
      if (!canvas || !ctx) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const rays = []

    const state = {
      visible: false,
      mouseX: -120,
      mouseY: -120,
      prevX: -120,
      prevY: -120,
      lagX: -120,
      lagY: -120,
      pressed: false,
      category: 'default',
      isInteractive: false,
      searchLocked: false,
      width: 28,
      height: 28,
      rotation: 45,
      targetW: 28,
      targetH: 28,
      targetRot: 45,
      rafId: 0,
    }

    const syncModeAttributes = (effectiveMode) => {
      if (bracketRef.current) bracketRef.current.dataset.mode = effectiveMode
      if (coreRef.current) coreRef.current.dataset.mode = effectiveMode

      if (effectiveMode === 'text') {
        state.targetW = 8
        state.targetH = 22
        state.targetRot = 0
      } else if (
        effectiveMode === 'button' ||
        effectiveMode === 'search-zone'
      ) {
        state.targetW = 36
        state.targetH = 36
        state.targetRot = 0
      } else {
        state.targetW = 28
        state.targetH = 28
        state.targetRot = 45
      }
    }

    const getPalette = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light'
      return {
        crimson: '#E11D48',
        yellow: '#FACC15',
        ink: isLight ? '#111216' : '#F5F5F2',
      }
    }

    const spawnDirectionalRays = (angleRad, count = 4) => {
      const colorKeys = ['crimson', 'yellow', 'ink']
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 0.34
        const angle = angleRad + spread
        const spd = 115 + Math.random() * 55
        rays.push({
          x: state.mouseX + (Math.random() - 0.5) * 6,
          y: state.mouseY + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          len: 22 + Math.random() * 14,
          life: 1,
          decay: 2.3,
          width: 2.4,
          colorKey: colorKeys[i % colorKeys.length],
        })
      }
      if (rays.length > 56) rays.splice(0, rays.length - 56)
    }

    let burstClearTimer = 0

    const clearBursting = () => {
      if (burstClearTimer) {
        clearTimeout(burstClearTimer)
        burstClearTimer = 0
      }
      if (bracketRef.current) {
        delete bracketRef.current.dataset.bursting
      }
    }

    const triggerClickEffect = (category) => {
      const burst = burstRef.current
      const stage = burstStageRef.current
      if (!burst || !stage) return

      state.lagX = state.mouseX
      state.lagY = state.mouseY

      if (bracketRef.current) {
        bracketRef.current.dataset.bursting = 'true'
      }
      if (burstClearTimer) clearTimeout(burstClearTimer)
      const clearMs = category === 'replay' ? 650 : 490
      burstClearTimer = setTimeout(clearBursting, clearMs)

      burst.dataset.kind = category
      stage.className = 'tactical-burst-stage'
      void stage.offsetWidth
      stage.classList.add(`is-${category}`)

      burst.style.transform = `translate3d(${state.mouseX.toFixed(1)}px, ${state.mouseY.toFixed(1)}px, 0) translate(-50%, -50%)`

      if (category === 'external') {
        spawnDirectionalRays((Math.PI * 3) / 4, 4)
      } else if (category === 'arrow-up') {
        spawnDirectionalRays(Math.PI / 2, 4)
      }
    }

    const setVisibility = (show) => {
      state.visible = show
      const op = show ? '1' : '0'
      if (coreRef.current) coreRef.current.style.opacity = op
      if (bracketRef.current) bracketRef.current.style.opacity = op
      if (!show && canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }

    const syncTargetUnderPointer = () => {
      if (!state.visible) return
      const el = document.elementFromPoint(state.mouseX, state.mouseY)
      if (!el) return
      const resolved = resolveCursorCategory(el)
      if (resolved.category !== state.category) {
        state.category = resolved.category
        state.isInteractive = resolved.isInteractive
        state.searchLocked = false
      } else {
        state.isInteractive = resolved.isInteractive
      }
    }

    let prevTs = performance.now()

    const render = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000))
      prevTs = now

      if (!state.visible) {
        state.rafId = requestAnimationFrame(render)
        return
      }

      const speedX = state.mouseX - state.prevX
      const speedY = state.mouseY - state.prevY
      const distMoved = Math.hypot(speedX, speedY)
      state.prevX = state.mouseX
      state.prevY = state.mouseY

      let effectiveMode = 'default'
      if (state.category === 'text') {
        effectiveMode = 'text'
      } else if (state.isInteractive) {
        effectiveMode = 'button'
      } else if (state.category === 'search' && !state.searchLocked) {
        effectiveMode = 'search-zone'
      }

      if (bracketRef.current?.dataset.mode !== effectiveMode) {
        syncModeAttributes(effectiveMode)
      }

      const lerp = 0.42
      state.lagX += (state.mouseX - state.lagX) * lerp
      state.lagY += (state.mouseY - state.lagY) * lerp

      const pressMul = state.pressed ? 0.84 : 1
      const goalW = state.targetW * pressMul
      const goalH = state.targetH * pressMul
      state.width += (goalW - state.width) * 0.28
      state.height += (goalH - state.height) * 0.28

      state.rotation += (state.targetRot - state.rotation) * 0.25

      if (coreRef.current) {
        const coreScale = state.pressed ? 0.78 : 1
        const coreRot = effectiveMode === 'default' ? 45 : 0
        coreRef.current.style.transform = `translate3d(${state.mouseX.toFixed(2)}px, ${state.mouseY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${coreRot}deg) scale(${coreScale})`
      }

      if (bracketRef.current) {
        bracketRef.current.style.width = `${state.width.toFixed(2)}px`
        bracketRef.current.style.height = `${state.height.toFixed(2)}px`
        bracketRef.current.style.transform = `translate3d(${state.lagX.toFixed(2)}px, ${state.lagY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${state.rotation.toFixed(2)}deg)`
      }

      if (burstRef.current) {
        burstRef.current.style.transform = `translate3d(${state.mouseX.toFixed(2)}px, ${state.mouseY.toFixed(2)}px, 0) translate(-50%, -50%)`
      }

      if (canvas && ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

        const colors = getPalette()
        const colorKeys = ['crimson', 'yellow', 'ink']

        if (effectiveMode !== 'text' && distMoved > 1.2) {
          const spawnCount = Math.min(5, Math.ceil(distMoved / 9))
          const moveAngle = Math.atan2(-speedY, -speedX)
          for (let s = 0; s < spawnCount; s++) {
            const spread = (Math.random() - 0.5) * 0.5
            const angle = moveAngle + spread
            const spd = 48 + Math.min(165, distMoved * 3.2) + Math.random() * 28
            rays.push({
              x: state.lagX + (Math.random() - 0.5) * 8,
              y: state.lagY + (Math.random() - 0.5) * 8,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              len: 18 + Math.min(38, distMoved * 1.05),
              life: 1,
              decay: 2.2 + Math.random() * 1.0,
              width: Math.random() > 0.35 ? 2.6 : 1.9,
              colorKey: colorKeys[Math.floor(Math.random() * colorKeys.length)],
            })
          }
          if (rays.length > 56) rays.splice(0, rays.length - 56)
        }

        for (let i = rays.length - 1; i >= 0; i--) {
          const r = rays[i]
          r.x += r.vx * dt
          r.y += r.vy * dt
          r.vx *= 0.94
          r.vy *= 0.94
          r.life -= r.decay * dt
          if (r.life <= 0) {
            rays.splice(i, 1)
            continue
          }
          const mag = Math.hypot(r.vx, r.vy) || 1
          const ux = r.vx / mag
          const uy = r.vy / mag

          ctx.beginPath()
          ctx.strokeStyle = colors[r.colorKey]
          ctx.globalAlpha = Math.max(0, r.life * 0.92)
          ctx.lineWidth = r.width
          ctx.moveTo(r.x, r.y)
          ctx.lineTo(r.x + ux * r.len * r.life, r.y + uy * r.len * r.life)
          ctx.stroke()
        }

        ctx.globalAlpha = 1
      }

      state.rafId = requestAnimationFrame(render)
    }

    state.rafId = requestAnimationFrame(render)

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return

      if (!state.visible) {
        state.lagX = e.clientX
        state.lagY = e.clientY
        state.prevX = e.clientX
        state.prevY = e.clientY
        setVisibility(true)
      }

      state.mouseX = e.clientX
      state.mouseY = e.clientY

      const resolved = resolveCursorCategory(e.target)
      if (resolved.category !== state.category) {
        state.category = resolved.category
        state.isInteractive = resolved.isInteractive
        state.searchLocked = false
      } else {
        state.isInteractive = resolved.isInteractive
      }
    }

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      state.pressed = true
      const resolved = resolveCursorCategory(e.target)

      if (resolved.isInteractive) {
        triggerClickEffect(resolved.category)
      } else if (resolved.category === 'search') {
        state.searchLocked = true
        triggerClickEffect('search')
      }
    }

    let syncRafId = 0
    const scheduleSyncUnderPointer = () => {
      if (syncRafId) return
      syncRafId = requestAnimationFrame(() => {
        syncRafId = 0
        syncTargetUnderPointer()
      })
    }

    const onPointerUp = () => {
      state.pressed = false
      scheduleSyncUnderPointer()
    }

    const onWheel = () => {
      scheduleSyncUnderPointer()
    }

    const onDocumentLeave = () => {
      setVisibility(false)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('scroll', scheduleSyncUnderPointer, { passive: true })
    document.addEventListener('mouseleave', onDocumentLeave)
    window.addEventListener('blur', onDocumentLeave)

    const stageEl = burstStageRef.current
    stageEl?.addEventListener('animationend', clearBursting)

    return () => {
      root.classList.remove('has-tactical-cursor')
      if (state.rafId) cancelAnimationFrame(state.rafId)
      if (syncRafId) cancelAnimationFrame(syncRafId)
      if (burstClearTimer) clearTimeout(burstClearTimer)
      stageEl?.removeEventListener('animationend', clearBursting)
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', scheduleSyncUnderPointer)
      document.removeEventListener('mouseleave', onDocumentLeave)
      window.removeEventListener('blur', onDocumentLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      <div
        ref={bracketRef}
        data-mode="default"
        className="tactical-reticle-bracket fixed top-0 left-0 opacity-0 transition-opacity duration-150"
      >
        <span className="reticle-corner reticle-tl" />
        <span className="reticle-corner reticle-tr" />
        <span className="reticle-corner reticle-bl" />
        <span className="reticle-corner reticle-br" />
        <span className="reticle-search-sweep" />
      </div>

      <div
        ref={burstRef}
        data-kind="nav"
        className="tactical-burst fixed top-0 left-0 pointer-events-none"
      >
        <div ref={burstStageRef} className="tactical-burst-stage">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tactical-svg tactical-svg-replay"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tactical-svg tactical-svg-external"
          >
            <path d="M6 18 18 6" />
            <path d="M8 6h10v10" />
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tactical-svg tactical-svg-arrow-up"
          >
            <path d="M12 18.5V5.5" />
            <path d="m6 11.5 6-6 6 6" />
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tactical-svg tactical-svg-search"
          >
            <circle cx="11.5" cy="11.5" r="6.5" />
            <path d="m20 20-3.8-3.8" />
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tactical-svg tactical-svg-copy"
          >
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>

          <span className="tactical-ring tactical-ring-theme" />
          <span className="tactical-ring tactical-ring-pulse" />
        </div>
      </div>

      <div
        ref={coreRef}
        data-mode="default"
        className="tactical-reticle-core fixed top-0 left-0 opacity-0 transition-opacity duration-150"
      />
    </div>
  )
}
