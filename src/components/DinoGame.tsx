// DinoGame.tsx — Quest-based side-scroller for the Play move of the Dino Lesson.
// Plain canvas (no PixiJS). Physics from PopIsland.
// Props: quest (item + position) + onCollect callback.
// Controls: ← → walk | SPACE / ↑ icon = silent jump (never called "jump" in narration).
// Art: flat pop-sticker style — cream sky, sun, trees, leaf-green ground.

import { useEffect, useRef } from 'react'
import { speak } from '../lib/tts'

// ── exported constants used by DinoLesson to position quests ──
export const GROUND_Y = 442  // virtual y when dino stands on the ground
export const HIGH_Y   = 242  // virtual y when dino stands on a low platform

// ── physics ──
const VH       = 500
const GRAVITY  = 1500
const JUMP_V   = -820  // ≈ 224 virtual-unit max height → clears the 200-unit platform

// ── dino sprite (768×1024, foot at ~968/1024 from top) ──
const DINO_W   = 118   // virtual units
const DINO_H   = 157   // virtual units (157/118 ≈ 768/1024 aspect)
const FOOT_OFF = 148   // pixels from top of drawn rect to foot (157 × 968/1024 ≈ 148)
const DINO_HB_HW = 32  // hitbox half-width
const DINO_HB_HH = 54  // hitbox half-height (measured from foot)

// ── item sizes (virtual) ──
const ITEM_R = 26       // half-size for overlap test

// ── scene ──
const WORLD_W   = 1600  // virtual world width per quest
const TREE_XS   = [220, 500, 820, 1150, 1480]
const PLATFORM_W = 160
const PLATFORM_H = 22

type Palette = { ink:string; cream:string; sky:string; sun:string; mint:string; leaf:string; pink:string }
function pal(): Palette {
  const s = getComputedStyle(document.documentElement)
  const v = (n: string) => s.getPropertyValue(n).trim()
  return { ink: v('--color-ink'), cream: v('--color-cream'), sky: v('--color-sky'), sun: v('--color-sun'), mint: v('--color-mint'), leaf: v('--color-leaf'), pink: v('--color-pink') }
}

type Shard = { x:number; y:number; vx:number; vy:number; size:number; color:string; life:number; rot:number; vr:number }
type Flash = { text:string; life:number; x:number; y:number }

export type Quest = { kind: 'egg'|'rock'|'leaf'; x: number; y: number }

interface Props {
  quest: Quest
  onCollect: (kind: Quest['kind']) => void
}

export function DinoGame({ quest, onCollect }: Props) {
  const wrapRef   = useRef<HTMLDivElement>(null)
  const cvRef     = useRef<HTMLCanvasElement>(null)
  const collected = useRef(false)
  const spokenWalk = useRef(false)
  // key/button state shared between keyboard + on-screen buttons
  const keys = useRef({ left: false, right: false, up: false })

  useEffect(() => {
    const cv  = cvRef.current!
    const box = wrapRef.current!
    const ctx = cv.getContext('2d')!
    const C   = pal()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ── load dino sprite ──
    const dino = new Image()
    dino.src = '/dino-side.svg'
    let dinoLoaded = false
    dino.onload = () => { dinoLoaded = true }

    // ── sizing ──
    let W = 0, H = 0, dpr = 1, scale = 1, VW = 800

    const resize = () => {
      const r = box.getBoundingClientRect()
      if (!r.width) return
      W = r.width; H = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width  = W * dpr; cv.height = H * dpr
      cv.style.width  = W + 'px'; cv.style.height = H + 'px'
      scale = H / VH
      VW = W / scale
    }

    // ── game state ──
    const isHigh = quest.y <= HIGH_Y + 10
    const platX1 = quest.x - PLATFORM_W / 2
    const platX2 = quest.x + PLATFORM_W / 2

    let dx = 100   // dino foot x (world coords)
    let dy = GROUND_Y
    let vy2 = 0
    let onGround = true
    let walkT = 0
    let cam = 0
    let shards: Shard[] = []
    let flash: Flash | null = null
    let flashDelay = 0  // seconds to wait before calling onCollect after collect
    let done = false
    let raf = 0, last = 0

    // ── burst ──
    const burst = (x: number, y: number) => {
      if (reduce) return
      const colors = [C.sun, C.pink, C.mint, C.sky, C.cream]
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2
        const spd = 100 + Math.random() * 280
        shards.push({
          x, y, vx: Math.cos(a)*spd, vy: Math.sin(a)*spd - 150,
          size: 5 + Math.random() * 9,
          color: colors[i % colors.length],
          life: 1, rot: 0, vr: (Math.random()-.5) * 10
        })
      }
    }

    // ── item narration on collect ──
    const collectItem = () => {
      if (collected.current || done) return
      collected.current = true
      burst(quest.x - cam, quest.y)
      const word = quest.kind === 'leaf' ? 'Yum!' : quest.kind === 'egg' ? 'Egg!' : 'Rock!'
      flash = { text: word, life: 1.4, x: quest.x, y: quest.y - 50 }
      speak(word)
      flashDelay = 1.5
    }

    // ── update ──
    const update = (dt: number) => {
      if (done) return

      // movement
      const K = keys.current
      const speed = 160
      let moving = false
      if (K.left  && dx > 20)       { dx -= speed * dt; moving = true }
      if (K.right && dx < WORLD_W)  { dx += speed * dt; moving = true }
      if (moving) {
        walkT += dt * 8
        if (!spokenWalk.current) {
          spokenWalk.current = true
          speak('The dino is walking!')
        }
      }

      // jump
      if (K.up && onGround) {
        vy2 = JUMP_V; onGround = false; K.up = false
      }

      // gravity
      if (!onGround) vy2 += GRAVITY * dt
      dy += vy2 * dt

      // platform landing (only for high quests)
      if (isHigh && vy2 > 0 && dy >= HIGH_Y && dx >= platX1 && dx <= platX2) {
        dy = HIGH_Y; vy2 = 0; onGround = true
      }
      // platform fall-off
      if (isHigh && onGround && dy <= HIGH_Y + 2 && (dx < platX1 - 5 || dx > platX2 + 5)) {
        onGround = false
      }

      // ground
      if (dy >= GROUND_Y) {
        dy = GROUND_Y; vy2 = 0; onGround = true
      }

      // camera
      const target = dx - VW * 0.3
      cam = Math.max(0, Math.min(target, WORLD_W - VW))

      // collect overlap
      if (!collected.current) {
        const cx = dx, cy = dy - FOOT_OFF + DINO_HB_HH
        const ix = quest.x, iy = quest.y
        if (Math.abs(cx - ix) < DINO_HB_HW + ITEM_R && Math.abs(cy - iy) < DINO_HB_HH + ITEM_R) {
          collectItem()
        }
      }

      // flash delay → onCollect
      if (collected.current && flashDelay > 0) {
        flashDelay -= dt
        if (flashDelay <= 0 && !done) {
          done = true
          onCollect(quest.kind)
        }
      }

      // shards
      for (const s of shards) {
        s.x += s.vx * dt; s.y += s.vy * dt
        s.vy += GRAVITY * 0.3 * dt
        s.rot += s.vr * dt
        s.life -= dt * 0.9
      }
      shards = shards.filter(s => s.life > 0)
      if (flash) flash.life -= dt * 1.1
      if (flash && flash.life <= 0) flash = null
    }

    // ── draw helpers ──
    const drawEgg = (x: number, y: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.ellipse(0, 0, 18, 24, 0, 0, Math.PI*2)
      ctx.fillStyle = C.sun
      ctx.fill()
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke()
      // speckles
      ctx.fillStyle = C.ink
      const sp: [number,number,number][] = [[6,-4,2.5],[-5,2,2],[8,8,1.5]]
      sp.forEach(([ex,ey,er]) => {
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI*2); ctx.fill()
      })
      ctx.restore()
    }

    const drawRock = (x: number, y: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.moveTo(-20, 2)
      ctx.bezierCurveTo(-24,-14, -8,-24, 6,-20)
      ctx.bezierCurveTo(20,-17, 25,-4, 20, 8)
      ctx.bezierCurveTo(14,18, -4,20, -18, 10)
      ctx.closePath()
      ctx.fillStyle = '#b8b0a3'
      ctx.fill()
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke()
      // crack line
      ctx.beginPath(); ctx.moveTo(-2,-14); ctx.lineTo(4,0); ctx.lineTo(-1,8)
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke()
      ctx.restore()
    }

    const drawLeaf = (x: number, y: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.moveTo(0,-20)
      ctx.bezierCurveTo(22,-20, 28,4, 0,12)
      ctx.bezierCurveTo(-28,4, -22,-20, 0,-20)
      ctx.fillStyle = '#5fcf9a'
      ctx.fill()
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke()
      // vein
      ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(0,10)
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke()
      ctx.restore()
    }

    const drawTree = (tx: number) => {
      const x = tx - cam
      if (x < -80 || x > VW + 80) return
      ctx.save()
      // trunk
      ctx.fillStyle = '#c98a4b'
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.roundRect(x-10, GROUND_Y-50, 20, 50, 2)
      ctx.fill(); ctx.stroke()
      // canopy
      ctx.fillStyle = C.mint
      ctx.beginPath()
      ctx.roundRect(x-38, GROUND_Y-130, 76, 90, 38)
      ctx.fill(); ctx.stroke()
      ctx.restore()
    }

    const drawSun = () => {
      const sx = VW - 70, sy = 65
      ctx.save()
      ctx.beginPath(); ctx.arc(sx, sy, 42, 0, Math.PI*2)
      ctx.fillStyle = C.sun; ctx.fill()
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke()
      ctx.restore()
    }

    const drawDots = () => {
      ctx.save()
      ctx.globalAlpha = 0.07
      ctx.fillStyle = C.ink
      const sp = 24
      for (let gy = 0; gy < GROUND_Y; gy += sp)
        for (let gx = 0; gx < VW; gx += sp) {
          ctx.beginPath(); ctx.arc(gx + (gy%2)*sp/2, gy, 1.8, 0, Math.PI*2); ctx.fill()
        }
      ctx.restore()
    }

    const drawPlatform = () => {
      if (!isHigh) return
      ctx.save()
      const px = platX1 - cam, pw = platX2 - platX1
      ctx.fillStyle = '#c98a4b'
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3
      ctx.beginPath()
      ctx.roundRect(px, HIGH_Y, pw, PLATFORM_H, 4)
      ctx.fill(); ctx.stroke()
      // halftone dots on platform
      ctx.fillStyle = C.ink; ctx.globalAlpha = 0.12
      for (let i = 8; i < pw - 8; i += 14) {
        ctx.beginPath(); ctx.arc(px+i, HIGH_Y+11, 3, 0, Math.PI*2); ctx.fill()
      }
      ctx.restore()
    }

    const drawItem = () => {
      if (collected.current) return
      const ix = quest.x - cam, iy = quest.y
      if (quest.kind === 'egg')  drawEgg(ix, iy)
      if (quest.kind === 'rock') drawRock(ix, iy)
      if (quest.kind === 'leaf') drawLeaf(ix, iy)
    }

    const drawDino = () => {
      const sx = dx - cam
      const bob = onGround && walkT > 0 ? Math.sin(walkT) * 2.5 : 0
      const lean = keys.current.right ? 0.06 : keys.current.left ? -0.06 : 0
      ctx.save()
      ctx.translate(sx, dy - FOOT_OFF + bob)
      ctx.rotate(lean)
      if (keys.current.left) { ctx.scale(-1, 1); ctx.translate(-DINO_W, 0) }
      if (dinoLoaded) {
        ctx.drawImage(dino, 0, 0, DINO_W, DINO_H)
      } else {
        // placeholder rectangle while sprite loads
        ctx.fillStyle = C.mint
        ctx.fillRect(0, 0, DINO_W, DINO_H)
      }
      ctx.restore()
    }

    const drawShards = () => {
      for (const s of shards) {
        ctx.save()
        ctx.globalAlpha = Math.max(0, s.life)
        ctx.translate(s.x - cam, s.y)
        ctx.rotate(s.rot)
        ctx.fillStyle = s.color
        ctx.strokeStyle = C.ink
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.rect(-s.size/2, -s.size/2, s.size, s.size)
        ctx.fill(); ctx.stroke()
        ctx.restore()
      }
    }

    const drawFlash = () => {
      if (!flash || flash.life <= 0) return
      const alpha = Math.min(1, flash.life)
      const scale2 = flash.life > 1 ? 1 + (1.4-flash.life)*0.4 : 1
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(flash.x - cam, flash.y)
      ctx.scale(scale2, scale2)
      ctx.font = `bold ${Math.round(28 * scale2)}px var(--font-display, sans-serif)`
      ctx.textAlign = 'center'
      ctx.fillStyle = C.sun
      ctx.strokeStyle = C.ink
      ctx.lineWidth = 4
      ctx.strokeText(flash.text, 0, 0)
      ctx.fillText(flash.text, 0, 0)
      ctx.restore()
    }

    // ── draw full frame ──
    const draw = () => {
      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.scale(scale, scale)

      // sky
      ctx.fillStyle = C.cream
      ctx.fillRect(0, 0, VW, VH)
      drawDots()
      drawSun()
      TREE_XS.forEach(drawTree)

      // ground
      ctx.fillStyle = C.leaf
      ctx.fillRect(0, GROUND_Y, VW, VH - GROUND_Y)
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(VW, GROUND_Y); ctx.stroke()

      drawPlatform()
      drawItem()
      drawDino()
      drawShards()
      drawFlash()

      ctx.restore()
    }

    // ── loop ──
    const loop = (ts: number) => {
      if (!last) last = ts
      const dt = Math.min((ts - last) / 1000, 0.05)
      last = ts
      update(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }

    // ── keyboard ──
    const onKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.current.left = down
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.right = down
      if (down && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W')) {
        keys.current.up = true
        e.preventDefault()
      }
      if (!down) keys.current.up = false
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    window.addEventListener('keydown',  e => onKey(e, true))
    window.addEventListener('keyup',    e => onKey(e, false))
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown',  e => onKey(e, true))
      window.removeEventListener('keyup',    e => onKey(e, false))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])  // quest is stable per mount; parent remounts via key= for each quest

  // ── on-screen controls (tablet) ──
  const press   = (k: 'left'|'right'|'up', v: boolean) => () => { keys.current[k] = v }
  const pressUp = (down: boolean) => () => { keys.current.up = down }

  return (
    <div ref={wrapRef} className="relative w-full h-full select-none touch-none" style={{ background: 'var(--color-cream)' }}>
      <canvas ref={cvRef} className="block w-full h-full" aria-label="Dino walks through the forest looking for items" role="img" />

      {/* On-screen d-pad — ← ↑ → */}
      <div className="absolute bottom-4 left-4 flex items-end gap-2">
        <button
          className="btn btn-ghost btn-sm text-xl px-3 py-2 active:scale-95"
          onPointerDown={press('left', true)}
          onPointerUp={press('left', false)}
          onPointerLeave={press('left', false)}
          aria-label="Walk left"
        >◀</button>
        <button
          className="btn btn-sun btn-sm text-xl px-3 py-2 active:scale-95"
          onPointerDown={pressUp(true)}
          onPointerUp={pressUp(false)}
          onPointerLeave={pressUp(false)}
          aria-label="Go up"
        >↑</button>
        <button
          className="btn btn-ghost btn-sm text-xl px-3 py-2 active:scale-95"
          onPointerDown={press('right', true)}
          onPointerUp={press('right', false)}
          onPointerLeave={press('right', false)}
          aria-label="Walk right"
        >▶</button>
      </div>
    </div>
  )
}
