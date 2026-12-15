import { useEffect, useRef } from 'react'
import { speak } from '../lib/tts'

export type QuestKind = 'egg' | 'rock' | 'leaf'
export type Quest = { kind: QuestKind; x: number; y: number }
export const GROUND_Y = 442
export const HIGH_Y = 242

const PAL = {
  ink: '#161616', mint: '#8fe3c1', cream: '#fff6e5', leaf: '#56633c',
  sky: '#a9d8ff', sun: '#ffe14d', pink: '#ff7ac6', paper: '#ffffff',
  trunk: '#a9855c', rock: '#b8b0a3', leafItem: '#a8e063',
}

const GH = 540
const GRAVITY = 1500
const JUMP_V = -640
const MOVE_V = 300
const DINO_W = 150
const DINO_H = 200
const FLASH: Record<QuestKind, string> = { egg: 'egg!', rock: 'rock!', leaf: 'yum! 🍃' }

export function DinoGame({ quest, onCollect }: { quest: Quest; onCollect: (kind: QuestKind) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cb = useRef(onCollect)
  cb.current = onCollect

  useEffect(() => {
    const cv = canvas.current!
    const box = wrap.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const img = new Image()
    img.src = '/dino-game/dino-side.svg'

    let W = 0, dpr = 1, scale = 1, VW = 860, raf = 0, last = 0
    let dinoX = 120, feetY = GROUND_Y, vy = 0, onGround = true, facing = 1
    let itemDead = false, done = false, walkSaid = false
    let celebrate = 0, shake = 0
    let parts: { x: number; y: number; vx: number; vy: number; r: number; color: string; life: number }[] = []
    let flash: { text: string; life: number } | null = null
    const keys: Record<string, boolean> = {}

    const resize = () => {
      const r = box.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width
      cv.width = W * dpr
      cv.height = r.height * dpr
      cv.style.width = W + 'px'
      cv.style.height = r.height + 'px'
      scale = r.height / GH
      VW = W / scale
    }

    const burst = (x: number, y: number, colors: string[], n: number) => {
      const k = reduce ? Math.ceil(n / 3) : n
      for (let i = 0; i < k; i++) {
        const a = Math.random() * Math.PI * 2, s = 90 + Math.random() * 240
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 160, r: 2 + Math.random() * 6, color: colors[i % colors.length], life: 1 })
      }
    }

    const collect = () => {
      if (done) return
      done = true
      itemDead = true
      flash = { text: FLASH[quest.kind], life: 1 }
      celebrate = 1
      burst(quest.x, quest.y - 18, [PAL.sun, PAL.pink, PAL.paper], 22)
      if (!reduce) shake = 5
      setTimeout(() => cb.current(quest.kind), 650)
    }

    const update = (dt: number) => {
      if (!done) {
        let vx = 0
        if (keys.left) { vx = -MOVE_V; facing = -1 }
        if (keys.right) { vx = MOVE_V; facing = 1 }
        if (vx !== 0 && onGround && !walkSaid) { walkSaid = true; speak('The dino is walking!') }
        dinoX += vx * dt
        dinoX = Math.max(50, Math.min(VW - 50, dinoX))
        vy += GRAVITY * dt
        feetY += vy * dt
        if (feetY >= GROUND_Y) { feetY = GROUND_Y; vy = 0; onGround = true } else { onGround = false }
        const pl = dinoX - 40, pr = dinoX + 40, pt = feetY - 150, pb = feetY
        const il = quest.x - 22, ir = quest.x + 22, it = quest.y - 40, ib = quest.y + 6
        if (!(ir < pl || il > pr || ib < pt || it > pb)) collect()
      }
      for (const p of parts) { p.vy += GRAVITY * 0.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.1 }
      parts = parts.filter((p) => p.life > 0)
      if (flash) { flash.life -= dt * 1.4; if (flash.life <= 0) flash = null }
      if (celebrate > 0) celebrate -= dt * 3
    }

    const outline = (w = 3) => { ctx.lineWidth = w; ctx.strokeStyle = PAL.ink; ctx.stroke() }

    const drawBackdrop = () => {
      ctx.fillStyle = PAL.cream; ctx.fillRect(0, 0, VW, GROUND_Y)
      ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = PAL.ink
      for (let y = 20; y < GROUND_Y - 20; y += 22) for (let x = 14 + (y % 44); x < VW; x += 44) ctx.fillRect(x, y, 2.5, 2.5)
      ctx.restore()
      ctx.beginPath(); ctx.arc(VW - 80, 62, 30, 0, Math.PI * 2); ctx.fillStyle = PAL.sun; ctx.fill(); outline(4)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        ctx.beginPath(); ctx.moveTo(VW - 80 + Math.cos(a) * 38, 62 + Math.sin(a) * 38)
        ctx.lineTo(VW - 80 + Math.cos(a) * 48, 62 + Math.sin(a) * 48); ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink; ctx.stroke()
      }
      const tree = (tx: number, s: number) => {
        ctx.fillStyle = PAL.trunk; ctx.beginPath(); ctx.roundRect(tx - 8 * s, GROUND_Y - 130 * s, 16 * s, 130 * s, 4); ctx.fill(); outline(3)
        ctx.fillStyle = PAL.leaf
        ctx.beginPath(); ctx.arc(tx, GROUND_Y - 150 * s, 46 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(tx - 40 * s, GROUND_Y - 122 * s, 30 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(tx + 40 * s, GROUND_Y - 122 * s, 30 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
      }
      tree(50, 0.9); tree(VW - 40, 1); tree(VW / 2, 0.8)
      ctx.fillStyle = PAL.leaf; ctx.fillRect(0, GROUND_Y, VW, GH - GROUND_Y)
      ctx.fillStyle = PAL.mint; ctx.fillRect(0, GROUND_Y, VW, 10)
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(VW, GROUND_Y); ctx.moveTo(0, GROUND_Y + 10); ctx.lineTo(VW, GROUND_Y + 10); outline()
    }

    const drawItem = () => {
      if (itemDead) return
      const high = quest.y < GROUND_Y - 20
      const bob = high ? Math.sin(performance.now() / 250) * 4 : 0
      ctx.save(); ctx.translate(quest.x, quest.y + bob)
      if (quest.kind === 'egg') {
        ctx.beginPath(); ctx.ellipse(0, -20, 18, 24, 0, 0, Math.PI * 2); ctx.fillStyle = PAL.cream; ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(-7, -18, 3.5, 0, Math.PI * 2); ctx.fillStyle = PAL.pink; ctx.fill()
        ctx.beginPath(); ctx.arc(6, -30, 3.5, 0, Math.PI * 2); ctx.fillStyle = PAL.pink; ctx.fill()
      } else if (quest.kind === 'rock') {
        ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(-12, -22); ctx.lineTo(0, -26); ctx.lineTo(14, -18); ctx.lineTo(16, 0); ctx.lineTo(6, 6); ctx.lineTo(-10, 7); ctx.closePath()
        ctx.fillStyle = PAL.rock; ctx.fill(); outline(3)
        ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-3, -10); ctx.lineTo(3, -12); ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.paper; ctx.stroke()
      } else {
        ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(18, -12, 0, 2); ctx.quadraticCurveTo(-18, -12, 0, -36); ctx.closePath()
        ctx.fillStyle = PAL.leafItem; ctx.fill(); outline(3)
        ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, -2); ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.paper; ctx.stroke()
      }
      ctx.restore()
    }

    const drawDino = (t: number) => {
      const running = !done && (keys.left || keys.right)
      const step = running && onGround ? Math.abs(Math.sin(t * 11)) : 0
      const pulse = celebrate > 0 ? 1 + celebrate * 0.25 : 1
      const sq = !onGround ? (vy < 0 ? 1.06 : 0.92) : 1 - step * 0.06
      ctx.save()
      ctx.translate(dinoX, feetY - step * 5)
      if (facing === -1) ctx.scale(-1, 1)
      ctx.rotate(running ? facing * step * 0.05 : 0)
      ctx.scale(pulse / Math.sqrt(sq), pulse * sq)
      if (img.complete && img.naturalWidth) ctx.drawImage(img, -DINO_W / 2, -DINO_H, DINO_W, DINO_H)
      else { ctx.beginPath(); ctx.arc(0, -100, 55, 0, Math.PI * 2); ctx.fillStyle = PAL.mint; ctx.fill(); outline(4) }
      ctx.restore()
      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink
      ctx.beginPath(); ctx.ellipse(dinoX, GROUND_Y + 4, 55 - (GROUND_Y - feetY) * 0.15, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore()
    }

    const draw = (t = 0) => {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
      ctx.save()
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; if (shake < 0.3) shake = 0 }
      drawBackdrop()
      if (quest.y < GROUND_Y - 20) {
        ctx.fillStyle = PAL.trunk; ctx.beginPath(); ctx.roundRect(quest.x - 45, quest.y - 14, 90, 14, 6); ctx.fill(); outline(3)
      }
      drawItem()
      drawDino(t)
      for (const p of parts) {
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y)
        ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r, p.r); ctx.lineTo(-p.r, p.r * 0.6); ctx.closePath()
        ctx.fillStyle = p.color; ctx.fill(); ctx.restore()
      }
      if (flash) {
        ctx.save(); ctx.globalAlpha = Math.min(1, flash.life * 1.6)
        ctx.font = '800 46px "Bricolage Grotesque", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.lineWidth = 6; ctx.strokeStyle = PAL.paper; ctx.strokeText(flash.text, dinoX, feetY - 190)
        ctx.fillStyle = PAL.pink; ctx.fillText(flash.text, dinoX, feetY - 190); ctx.restore()
      }
      ctx.restore()
    }

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0)
      last = now
      update(dt)
      draw(now / 1000)
      raf = requestAnimationFrame(loop)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') { keys.left = true; e.preventDefault() }
      if (k === 'arrowright' || k === 'd') { keys.right = true; e.preventDefault() }
      if ((k === ' ' || k === 'arrowup' || k === 'w') && onGround && !done) { vy = JUMP_V; onGround = false; e.preventDefault() }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') keys.left = false
      if (k === 'arrowright' || k === 'd') keys.right = false
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    raf = requestAnimationFrame((n) => { last = n; loop(n) })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [quest])

  const press = (k: string, down: boolean) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k }))

  return (
    <div ref={wrap} tabIndex={0} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-ink bg-cream sm:aspect-[16/9]">
      <canvas ref={canvas} className="block h-full w-full touch-none select-none" role="img" aria-label="A dinosaur walks a forest to find an item" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-end gap-2">
        <button type="button" className="btn btn-ghost btn-sm px-3 text-lg" onPointerDown={(e) => { e.preventDefault(); press('ArrowLeft', true) }} onPointerUp={() => press('ArrowLeft', false)} onPointerLeave={() => press('ArrowLeft', false)}>←</button>
        <button type="button" className="btn btn-sun btn-sm px-4 text-lg" onPointerDown={(e) => { e.preventDefault(); press(' ', true) }} onPointerUp={() => press(' ', false)}>⬆</button>
        <button type="button" className="btn btn-ghost btn-sm px-3 text-lg" onPointerDown={(e) => { e.preventDefault(); press('ArrowRight', true) }} onPointerUp={() => press('ArrowRight', false)} onPointerLeave={() => press('ArrowRight', false)}>→</button>
      </div>
    </div>
  )
}
