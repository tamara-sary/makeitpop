import { useEffect, useRef, useState, type ReactNode } from 'react'

// Dino Egg Hunt — the "Play" move of the Made in English 20-min lesson.
// Canvas, PopIsland-style physics: walk ← →, jump SPACE, collect 3 eggs + 3 rocks
// (two on low platforms so jumping is required). Nouns reused aloud on each pick-up.

const PAL = {
  ink: '#161616', mint: '#8fe3c1', cream: '#fff6e5', leaf: '#56633c',
  sky: '#a9d8ff', sun: '#ffe14d', pink: '#ff7ac6', paper: '#ffffff',
  trunk: '#a9855c', rock: '#b8b0a3',
}

const GH = 540          // logical height
const GROUND = 442      // ground line y
const GRAVITY = 1500
const JUMP_V = -640
const MOVE_V = 300      // horizontal speed
const DINO_W = 150
const DINO_H = 200      // 768x1024 sprite at 150 wide

type ItemKind = 'egg' | 'rock'
type Item = { kind: ItemKind; x: number; y: number; dead: boolean }
type Particle = { x: number; y: number; vx: number; vy: number; r: number; color: string; life: number }
type Phase = 'title' | 'play' | 'win'

export function DinoGame() {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>('title')
  const [eggs, setEggs] = useState(0)
  const [rocks, setRocks] = useState(0)
  const api = useRef({ start: () => {}, jump: () => {}, moveLeft: () => {}, moveRight: () => {}, stopLeft: () => {}, stopRight: () => {} })

  useEffect(() => {
    const cv = canvas.current!
    const box = wrap.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dinoImg = new Image()
    dinoImg.src = '/dino-game/dino-side.svg'

    let W = 0, dpr = 1, scale = 1, VW = 860
    let raf = 0, last = 0
    let ph: Phase = 'title'

    // run state
    let dinoX = 120, feetY = GROUND, vy = 0, onGround = true, facing = 1
    let eggsN = 0, rocksN = 0
    let items: Item[] = []
    let parts: Particle[] = []
    let flash: { text: string; life: number } | null = null
    let shake = 0
    const keys: Record<string, boolean> = {}

    const reset = () => {
      dinoX = 120; feetY = GROUND; vy = 0; onGround = true; facing = 1
      eggsN = 0; rocksN = 0; parts = []; flash = null; shake = 0
      items = [
        { kind: 'egg',  x: 300, y: GROUND, dead: false },
        { kind: 'rock', x: 470, y: GROUND, dead: false },
        { kind: 'egg',  x: 640, y: GROUND, dead: false },
        { kind: 'rock', x: 790, y: GROUND, dead: false },
        { kind: 'egg',  x: 250, y: GROUND - 158, dead: false },  // on platform
        { kind: 'rock', x: 560, y: GROUND - 158, dead: false },  // on platform
      ]
      setEggs(0); setRocks(0)
    }

    const resize = () => {
      const r = box.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width
      cv.width = W * dpr; cv.height = r.height * dpr
      cv.style.width = W + 'px'; cv.style.height = r.height + 'px'
      scale = r.height / GH
      VW = W / scale
      if (ph !== 'play') draw(0)
    }

    const speak = (text: string) => {
      try {
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.1
        const voices = speechSynthesis.getVoices()
        const v = voices.find(x => /male|Josh|Daniel|David|George|Google UK English Male/i.test(x.name))
          || voices.find(x => x.lang === 'en-GB') || voices[0]
        if (v) u.voice = v
        speechSynthesis.speak(u)
      } catch { /* audio unavailable */ }
    }

    const burst = (x: number, y: number, colors: string[], n: number) => {
      const k = reduce ? Math.ceil(n / 3) : n
      for (let i = 0; i < k; i++) {
        const a = Math.random() * Math.PI * 2, s = 90 + Math.random() * 240
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 160, r: 2 + Math.random() * 6, color: colors[i % colors.length], life: 1 })
      }
    }

    const collect = (it: Item) => {
      it.dead = true
      const word = it.kind
      if (word === 'egg') { eggsN++; setEggs(eggsN) } else { rocksN++; setRocks(rocksN) }
      flash = { text: word + '!', life: 1 }
      speak(word)
      burst(it.x, it.y - 18, [PAL.sun, PAL.pink, PAL.paper], 20)
      if (!reduce) shake = 5
      if (eggsN >= 3 && rocksN >= 3) {
        setTimeout(() => { ph = 'win'; setPhase('win'); speak('You found the lost egg!'); burst(VW / 2, 200, [PAL.sun, PAL.pink, PAL.sky, PAL.leaf], 60) }, 450)
      }
    }

    const update = (dt: number) => {
      let vx = 0
      if (keys.left) { vx = -MOVE_V; facing = -1 }
      if (keys.right) { vx = MOVE_V; facing = 1 }
      dinoX += vx * dt
      dinoX = Math.max(50, Math.min(VW - 50, dinoX))

      vy += GRAVITY * dt
      feetY += vy * dt
      if (feetY >= GROUND) { feetY = GROUND; vy = 0; onGround = true } else { onGround = false }

      // collect on overlap
      const pl = dinoX - 40, pr = dinoX + 40, pt = feetY - 150, pb = feetY
      for (const it of items) {
        if (it.dead) continue
        const il = it.x - 22, ir = it.x + 22, it_ = it.y - 40, ib = it.y + 6
        if (ir < pl || il > pr || ib < pt || it_ > pb) continue
        collect(it)
      }

      for (const p of parts) { p.vy += GRAVITY * 0.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.1 }
      parts = parts.filter(p => p.life > 0)
      if (flash) { flash.life -= dt * 1.4; if (flash.life <= 0) flash = null }
    }

    // --- drawing ---
    const outline = (w = 3) => { ctx.lineWidth = w; ctx.strokeStyle = PAL.ink; ctx.stroke() }

    const drawBackdrop = () => {
      ctx.fillStyle = PAL.cream; ctx.fillRect(0, 0, VW, GROUND)
      // halftone dots
      ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = PAL.ink
      for (let y = 20; y < GROUND - 20; y += 22) for (let x = 14 + (y % 44); x < VW; x += 44) ctx.fillRect(x, y, 2.5, 2.5)
      ctx.restore()
      // sun
      ctx.beginPath(); ctx.arc(VW - 80, 62, 30, 0, Math.PI * 2); ctx.fillStyle = PAL.sun; ctx.fill(); outline(4)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        ctx.beginPath(); ctx.moveTo(VW - 80 + Math.cos(a) * 38, 62 + Math.sin(a) * 38)
        ctx.lineTo(VW - 80 + Math.cos(a) * 48, 62 + Math.sin(a) * 48); ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink; ctx.stroke()
      }
      // trees
      const tree = (tx: number, s: number) => {
        ctx.fillStyle = PAL.trunk; ctx.beginPath(); ctx.roundRect(tx - 8 * s, GROUND - 130 * s, 16 * s, 130 * s, 4); ctx.fill(); outline(3)
        ctx.fillStyle = PAL.leaf
        ctx.beginPath(); ctx.arc(tx, GROUND - 150 * s, 46 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(tx - 40 * s, GROUND - 122 * s, 30 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(tx + 40 * s, GROUND - 122 * s, 30 * s, 0, Math.PI * 2); ctx.fill(); outline(3)
      }
      tree(50, 0.9); tree(VW - 40, 1); tree(VW / 2, 0.8)
      // ground
      ctx.fillStyle = PAL.leaf; ctx.fillRect(0, GROUND, VW, GH - GROUND)
      ctx.fillStyle = PAL.mint; ctx.fillRect(0, GROUND, VW, 10)
      ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(VW, GROUND); ctx.moveTo(0, GROUND + 10); ctx.lineTo(VW, GROUND + 10); outline()
    }

    const drawItem = (it: Item) => {
      ctx.save(); ctx.translate(it.x, it.y)
      if (it.kind === 'egg') {
        ctx.beginPath(); ctx.ellipse(0, -20, 18, 24, 0, 0, Math.PI * 2); ctx.fillStyle = PAL.cream; ctx.fill(); outline(3)
        ctx.beginPath(); ctx.arc(-7, -18, 3.5, 0, Math.PI * 2); ctx.fillStyle = PAL.pink; ctx.fill()
        ctx.beginPath(); ctx.arc(6, -30, 3.5, 0, Math.PI * 2); ctx.fillStyle = PAL.pink; ctx.fill()
      } else {
        ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(-12, -22); ctx.lineTo(0, -26); ctx.lineTo(14, -18); ctx.lineTo(16, 0); ctx.lineTo(6, 6); ctx.lineTo(-10, 7); ctx.closePath()
        ctx.fillStyle = PAL.rock; ctx.fill(); outline(3)
        ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-3, -10); ctx.lineTo(3, -12); ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.paper; ctx.stroke()
      }
      ctx.restore()
    }

    const drawDino = (t: number) => {
      const running = ph === 'play' && (keys.left || keys.right)
      const step = running && onGround ? Math.abs(Math.sin(t * 11)) : 0
      const sq = !onGround ? (vy < 0 ? 1.06 : 0.92) : 1 - step * 0.06
      ctx.save()
      ctx.translate(dinoX, feetY - step * 5)
      if (facing === -1) ctx.scale(-1, 1)
      ctx.rotate(running ? facing * step * 0.05 : 0)
      ctx.scale(1 / Math.sqrt(sq), sq)
      if (dinoImg.complete && dinoImg.naturalWidth) {
        ctx.drawImage(dinoImg, -DINO_W / 2, -DINO_H, DINO_W, DINO_H)
      } else {
        ctx.beginPath(); ctx.arc(0, -100, 55, 0, Math.PI * 2); ctx.fillStyle = PAL.mint; ctx.fill(); outline(4)
      }
      ctx.restore()
      // shadow
      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink
      ctx.beginPath(); ctx.ellipse(dinoX, GROUND + 4, 55 - (GROUND - feetY) * 0.15, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore()
    }

    const draw = (t = 0) => {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
      ctx.save()
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; if (shake < 0.3) shake = 0 }
      drawBackdrop()
      // platforms
      for (const px of [250, 560]) {
        ctx.fillStyle = PAL.trunk; ctx.beginPath(); ctx.roundRect(px - 45, GROUND - 158, 90, 14, 6); ctx.fill(); outline(3)
        ctx.beginPath(); ctx.moveTo(px - 45, GROUND - 158); ctx.lineTo(px + 45, GROUND - 158); outline(2)
      }
      for (const it of items) if (!it.dead) drawItem(it)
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
      if (ph === 'play') update(dt)
      draw(now / 1000)
      raf = requestAnimationFrame(loop)
    }
    const run = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop) }

    const start = () => { reset(); ph = 'play'; setPhase('play'); run() }
    const jump = () => { if (ph === 'play' && onGround) { vy = JUMP_V; onGround = false } }
    const moveLeft = () => { if (ph !== 'play') return; keys.left = true; facing = -1 }
    const moveRight = () => { if (ph !== 'play') return; keys.right = true; facing = 1 }
    const stopLeft = () => { keys.left = false }
    const stopRight = () => { keys.right = false }
    api.current = { start, jump, moveLeft, moveRight, stopLeft, stopRight }

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (ph !== 'play') return
      if (k === 'arrowleft' || k === 'a') { keys.left = true; e.preventDefault() }
      if (k === 'arrowright' || k === 'd') { keys.right = true; e.preventDefault() }
      if ((k === ' ' || k === 'arrowup' || k === 'w') && onGround) { vy = JUMP_V; onGround = false; e.preventDefault() }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') keys.left = false
      if (k === 'arrowright' || k === 'd') keys.right = false
    }

    resize()
    dinoImg.onload = () => { if (ph !== 'play') draw(0) }
    const ro = new ResizeObserver(resize); ro.observe(box)
    box.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      box.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  return (
    <div className="grid gap-3">
      <div ref={wrap} tabIndex={0} aria-label="Dino Egg Hunt game. Arrows to walk, space to jump."
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-ink bg-cream sm:aspect-[16/9]">
        <canvas ref={canvas} className="block h-full w-full touch-none select-none" role="img" aria-label="A dinosaur walks a forest collecting eggs and rocks" />

        {phase === 'title' && (
          <Overlay>
            <p className="font-pixel text-ui">PLAY · DINO EGG HUNT</p>
            <h3 className="font-display text-title-sm leading-none">Find the lost eggs!</h3>
            <p className="hidden max-w-[38ch] text-body-sm sm:block">Walk with the arrows, jump with SPACE, and collect 3 eggs 🥚 and 3 rocks 🪨. Some are up high — jump to reach them.</p>
            <button type="button" className="btn btn-sun" onClick={() => api.current.start()}>Start ▶</button>
          </Overlay>
        )}

        {phase === 'win' && (
          <Overlay>
            <div className="text-5xl">🥚</div>
            <h3 className="font-display text-title-sm leading-none">You found the lost egg!</h3>
            <p className="text-body-sm">3 eggs and 3 rocks. The baby dinosaur has its egg back — well done, explorer!</p>
            <button type="button" className="btn btn-sun" onClick={() => api.current.start()}>Play again ▶</button>
          </Overlay>
        )}

        {phase === 'play' && (
          <>
            <div className="pointer-events-none absolute left-3 top-3 flex gap-3 rounded-xl border-2 border-ink bg-paper px-3 py-1.5 text-sm font-extrabold shadow-pop-sm">
              <span>🥚 <b>{eggs}</b>/3</span>
              <span>🪨 <b>{rocks}</b>/3</span>
            </div>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-end gap-2">
              <button type="button" className="btn btn-ghost btn-sm px-3 text-lg"
                onPointerDown={(e) => { e.preventDefault(); api.current.moveLeft() }}
                onPointerUp={() => api.current.stopLeft()} onPointerLeave={() => api.current.stopLeft()}>←</button>
              <button type="button" className="btn btn-sun btn-sm px-4"
                onPointerDown={(e) => { e.preventDefault(); api.current.jump() }}>⬆ Jump</button>
              <button type="button" className="btn btn-ghost btn-sm px-3 text-lg"
                onPointerDown={(e) => { e.preventDefault(); api.current.moveRight() }}
                onPointerUp={() => api.current.stopRight()} onPointerLeave={() => api.current.stopRight()}>→</button>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-ui text-muted">
        <span className="font-pixel text-caption">← → walk · SPACE jump</span>
        <span className="ml-auto">Tap the buttons on a tablet.</span>
      </div>
    </div>
  )
}

function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-2 sm:p-4">
      <div className="win grid max-h-full max-w-md justify-items-center gap-2 overflow-auto p-3 text-center sm:gap-3 sm:p-5">{children}</div>
    </div>
  )
}
