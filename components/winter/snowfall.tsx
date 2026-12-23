"use client"

import { useEffect, useRef } from "react"

// Snow over the whole site. Two canvases that never take a click:
//  - the falling snow and the blizzard haze, above the page but behind the nav bar and pop-ups
//  - the snow that has settled along the bottom of the screen
// Calm snow is broken up by blizzards: more snow, blown sideways, with fog drifting through.

type Flake = { x: number; y: number; z: number; r: number; alpha: number; phase: number; sway: number; on: boolean }

const TAU = Math.PI * 2
const COL = 4 // width of one column of settled snow, in px
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)

// Smooth 1D noise from 0 to 1, for wind and for the uneven shape of the drifts.
const lattice = Array.from({ length: 256 }, () => Math.random())
const noise = (x: number) => {
  const i = Math.floor(x)
  const a = lattice[((i % 256) + 256) % 256]
  const b = lattice[(((i + 1) % 256) + 256) % 256]
  return a + (b - a) * ease(x - i)
}

function makeFlake() {
  const c = document.createElement("canvas")
  c.width = c.height = 32
  const g = c.getContext("2d")!
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, "rgba(250,252,255,1)")
  grad.addColorStop(0.45, "rgba(244,248,255,.85)")
  grad.addColorStop(1, "rgba(236,242,255,0)")
  g.fillStyle = grad
  g.fillRect(0, 0, 32, 32)
  return c
}

// A tile of patchy cloud that repeats without a seam.
function makeFog() {
  const S = 256
  const c = document.createElement("canvas")
  c.width = c.height = S
  const g = c.getContext("2d")!
  const img = g.createImageData(S, S)
  const octaves = [4, 8, 16, 32].map((n) => ({ n, v: Array.from({ length: n * n }, () => Math.random()) }))
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let sum = 0
      let weight = 0.5
      for (const { n, v } of octaves) {
        const fx = (x / S) * n
        const fy = (y / S) * n
        const x0 = Math.floor(fx)
        const y0 = Math.floor(fy)
        const tx = ease(fx - x0)
        const ty = ease(fy - y0)
        const at = (i: number, j: number) => v[(j % n) * n + (i % n)]
        const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx
        const low = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx
        sum += (top * (1 - ty) + low * ty) * weight
        weight /= 2
      }
      const o = (y * S + x) * 4
      img.data[o] = 226
      img.data[o + 1] = 234
      img.data[o + 2] = 250
      img.data[o + 3] = clamp((sum - 0.36) / 0.34, 0, 1) * 255
    }
  g.putImageData(img, 0, 0)
  return c
}

function start(sky: HTMLCanvasElement, ground: HTMLCanvasElement) {
  const ctx = sky.getContext("2d")!
  const gtx = ground.getContext("2d")!
  const sprite = makeFlake()
  const fog = ctx.createPattern(makeFog(), "repeat")!
  const still = window.matchMedia("(prefers-reduced-motion: reduce)")

  let w = 0
  let h = 0
  let gh = 0
  let small = false
  let flakes: Flake[] = []
  let calmCount = 0
  let quality = 1

  // Settled snow: `want` is where the snow has landed, `have` follows it so nothing jumps.
  let want = new Float32Array(0)
  let have = new Float32Array(0)
  let driftOffset = rand(0, 200)

  // How deep the snow may get at a column. Uneven on purpose: long drifts with lumps on top.
  const limit = (i: number) => {
    const x = i * COL + driftOffset
    const shape = noise(x / 310) * 0.68 + noise(x / 120 + 40) * 0.27 + noise(x / 34 + 90) * 0.05
    return Math.min(small ? 40 : 72, (small ? 5 : 6) + Math.pow(shape, 2.3) * (small ? 62 : 118))
  }

  const reset = (f: Flake, anywhere: boolean, wind: number) => {
    f.z = Math.pow(Math.random(), Math.abs(wind) > 120 ? 2.4 : 1.6)
    const close = Math.random() < 0.025 // a few big, soft ones right by the camera
    f.r = close ? rand(6, 10) : 1.1 + f.z * 2.9
    f.alpha = close ? 0.16 : 0.34 + f.z * 0.5
    f.phase = rand(0, TAU)
    f.sway = rand(5, 18)
    f.x = rand(-20, w + 20)
    f.y = anywhere ? rand(-20, h) : rand(-60, -10)
    // In strong wind snow also comes in from the side it is blowing from.
    if (!anywhere && Math.abs(wind) > 120 && Math.random() < 0.6) {
      f.x = wind > 0 ? rand(-60, -10) : rand(w + 10, w + 60)
      f.y = rand(-40, h * 0.8)
    }
    f.on = true
  }

  const size = () => {
    const nw = sky.clientWidth
    const nh = sky.clientHeight
    if (!nw || !nh || (nw === w && nh === h)) return
    const widthChanged = nw !== w
    w = nw
    h = nh
    small = w < 768
    gh = ground.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5)
    sky.width = w * dpr
    sky.height = h * dpr
    ground.width = w * dpr
    ground.height = gh * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    gtx.setTransform(dpr, 0, 0, dpr, 0, 0)

    calmCount = Math.round(clamp((w * h) / 9500, 38, 240))
    const total = Math.round(calmCount * 4.5)
    flakes = Array.from({ length: total }, (_, i) => {
      const f = flakes[i] ?? ({ on: false, x: 0, y: 0 } as Flake)
      if (!flakes[i] && i < calmCount) reset(f, true, 0)
      return f
    })
    if (widthChanged) {
      const n = Math.ceil(w / COL) + 2
      want = new Float32Array(n)
      for (let i = 0; i < n; i++) want[i] = limit(i) * (still.matches ? 0.7 : 0.3)
      have = want.slice()
    }
  }

  const land = (x: number, r: number, storm: number) => {
    const c = Math.round(x / COL)
    const reach = 4
    const amount = r * 0.45 * (small ? 0.7 : 1)
    for (let k = -reach; k <= reach; k++) {
      const i = c + k
      if (i < 0 || i >= want.length) continue
      // More of it gathers where the drifts are, so the snow is uneven from the start.
      const deep = limit(i)
      const room = clamp(1 - want[i] / deep, 0, 1)
      want[i] += amount * (deep / (small ? 16 : 26)) * room * Math.exp((-k * k) / 6)
    }
  }

  const settle = (dt: number, storm: number) => {
    const n = want.length
    for (let i = 0; i < n; i++) {
      const over = want[i] - limit(i)
      if (over > 0) want[i] -= over * Math.min(1, dt * (0.05 + storm * 0.35)) // the wind reshapes drifts
    }
    // Loose snow slides off slopes that are too steep.
    for (let i = 1; i < n; i++) {
      const d = want[i] - want[i - 1]
      const steep = Math.abs(d) - COL * 0.4
      if (steep > 0) {
        const move = Math.sign(d) * steep * 0.25
        want[i] -= move
        want[i - 1] += move
      }
    }
    const k = 1 - Math.exp(-dt * 2.2)
    for (let i = 0; i < n; i++) have[i] += (want[i] - have[i]) * k
  }

  // At the end of a page the snow sinks, so it never covers the footer links.
  let sink = 1
  let sinkTo = 1
  const checkPageEnd = () => {
    const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
    sinkTo = 0.42 + 0.58 * clamp(left / 260, 0, 1)
  }

  // Fixed little differences that make the edge powdery and the surface grainy.
  const powder = Array.from({ length: 1024 }, () => [rand(1.2, 3), rand(-1.5, 1.5), rand(0.15, 0.7), Math.random()])

  const drawGround = () => {
    gtx.clearRect(0, 0, w, gh)
    const last = have.length - 1
    const bank = (height: (i: number) => number, top: string, bottom: string, seed: number) => {
      const grad = gtx.createLinearGradient(0, gh - (small ? 26 : 46), 0, gh)
      grad.addColorStop(0, top)
      grad.addColorStop(1, bottom)
      gtx.fillStyle = grad
      gtx.beginPath()
      gtx.moveTo(-COL, gh)
      gtx.lineTo(-COL, gh - height(0))
      for (let i = 0; i < last; i++) {
        const y = gh - height(i)
        gtx.quadraticCurveTo(i * COL, y, i * COL + COL / 2, (y + gh - height(i + 1)) / 2)
      }
      gtx.lineTo(w + COL, gh)
      gtx.closePath()
      gtx.fill()
      for (let i = 0; i <= last; i++) {
        const [size, nudge, alpha] = powder[(i + seed) % 1024]
        gtx.globalAlpha = alpha
        gtx.drawImage(sprite, i * COL + nudge - size, gh - height(i) - size * 0.9, size * 2, size * 2)
      }
      gtx.globalAlpha = 1
    }
    // A shaded bank further back, then the lit snow in front.
    bank((i) => (have[last - i] * 0.5 + have[i] * 0.6) * sink, "#D3DBEA", "#AEBAD2", 500)
    bank((i) => have[i] * sink, "#FFFFFF", "#DFE6F2", 0)
    // Soft shadows in the surface, so it does not look like a flat shape.
    gtx.fillStyle = "#9FAECB"
    for (let i = 0; i <= last; i++) {
      const [size, nudge, alpha, depth] = powder[(i * 7) % 1024]
      const deep = have[i] * sink
      if (deep < 6) continue
      gtx.globalAlpha = alpha * 0.35
      gtx.beginPath()
      gtx.ellipse(i * COL + nudge, gh - deep * (0.1 + depth * 0.7), size * 0.8, size * 0.28, 0, 0, TAU)
      gtx.fill()
    }
    gtx.globalAlpha = 1
  }

  // Wind and blizzards
  let time = 0
  let storm = 0
  let dir = Math.random() < 0.5 ? -1 : 1
  let phaseStart = 0
  let phase: "calm" | "rising" | "blowing" | "easing" = "calm"
  let phaseLength = rand(12, 18) // the first blizzard comes fairly soon
  const weather = () => {
    const t = clamp((time - phaseStart) / phaseLength, 0, 1)
    storm = phase === "rising" ? ease(t) : phase === "blowing" ? 1 : phase === "easing" ? 1 - ease(t) : 0
    if (t < 1) return
    phaseStart = time
    if (phase === "calm") {
      phase = "rising"
      phaseLength = rand(5, 7)
      dir = Math.random() < 0.5 ? -1 : 1
    } else if (phase === "rising") {
      phase = "blowing"
      phaseLength = rand(9, 15)
    } else if (phase === "blowing") {
      phase = "easing"
      phaseLength = rand(6, 9)
    } else {
      phase = "calm"
      phaseLength = rand(28, 55)
    }
  }

  let fogX = 0
  const drawFog = (wind: number, dt: number) => {
    if (storm < 0.01) return
    fogX += wind * dt
    ctx.fillStyle = fog
    const layer = (scale: number, speed: number, y: number, alpha: number) => {
      // A pattern repeats without a seam, however far the wind has carried it.
      const sx = (Math.max(w, 900) * scale) / 256
      const sy = (h * 1.5) / 256
      const gust = 0.7 + noise(time * 0.35 + scale * 9) * 0.6
      const x = (fogX * speed) % (256 * sx)
      ctx.globalAlpha = Math.min(0.24, alpha * storm * gust)
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(sx, sy)
      ctx.fillRect(-x / sx, -y / sy, w / sx, h / sy)
      ctx.restore()
    }
    layer(2.1, 0.45, -h * 0.3 + Math.sin(time * 0.21) * h * 0.08, 0.18)
    layer(1.2, 1, -h * 0.1 + Math.sin(time * 0.33 + 2) * h * 0.08, 0.14)
  }

  let frame = 0
  let before = 0
  let slow = 0
  let ticks = 0
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const gap = (now - before) / 1000
    before = now
    const dt = clamp(gap, 0, 0.05)
    time += dt
    // If the device cannot keep up, use less snow rather than slow the site down.
    slow = gap > 0.028 && gap < 0.3 ? slow + 1 : Math.max(0, slow - 0.5)
    if (slow > 45) {
      quality = Math.max(0.35, quality * 0.7)
      slow = 0
    }

    weather()
    const gust = noise(time * 0.55) * 0.7 + noise(time * 1.7 + 30) * 0.3
    const breeze = (noise(time * 0.07 + 11) - 0.5) * 70
    const wind = breeze * (1 - storm) + dir * storm * (230 + gust * 300)
    const fall = 1 + storm * (1.3 + gust * 0.9)
    const count = Math.round(calmCount * (1 + storm * 3.5) * quality)
    // Read every frame: phone browsers change the visible height as their bars hide.
    const floor = Math.min(h, window.innerHeight)

    ctx.clearRect(0, 0, w, h)
    drawFog(wind, dt)

    // Bring extra snow in a little at a time so a blizzard builds up instead of appearing.
    let joining = Math.ceil(calmCount * dt * 1.6)
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i]
      if (!f.on) {
        if (i >= count || joining <= 0) continue
        joining--
        reset(f, false, wind)
      }
      const near = 0.55 + f.z * 0.75
      const vx = wind * near + Math.sin(time * 0.9 + f.phase) * f.sway + Math.sin(f.y * 0.008 + time * 1.4) * storm * 60
      const vy = (26 + f.z * 58) * fall
      f.x += vx * dt
      f.y += vy * dt

      const settled = have[clamp(Math.round(f.x / COL), 0, have.length - 1)] * sink || 0
      if (f.y > floor - settled + 1) {
        if (f.x > -10 && f.x < w + 10) land(f.x, Math.min(f.r, 4), storm)
        if (i < count) reset(f, false, wind)
        else f.on = false
        continue
      }
      if (f.x < -70) f.x += w + 130
      else if (f.x > w + 70) f.x -= w + 130

      ctx.globalAlpha = f.alpha
      const d = f.r * 2
      if (storm > 0.05) {
        // Fast snow smears along the way it is going.
        const stretch = 1 + storm * near * 2.2
        ctx.save()
        ctx.translate(f.x, f.y)
        ctx.rotate(Math.atan2(vy, vx))
        ctx.drawImage(sprite, (-d * stretch) / 2, -d / 2.3, d * stretch, d / 1.15)
        ctx.restore()
      } else ctx.drawImage(sprite, f.x - f.r, f.y - f.r, d, d)
    }
    ctx.globalAlpha = 1

    driftOffset -= wind * storm * dt * 0.05
    settle(dt, storm)
    if (++ticks % 12 === 0) checkPageEnd()
    sink += (sinkTo - sink) * (1 - Math.exp(-dt * 5))
    drawGround()
  }

  const run = () => {
    cancelAnimationFrame(frame)
    size()
    if (still.matches) {
      // Less motion asked for: the snow on the ground stays, nothing falls.
      ctx.clearRect(0, 0, w, h)
      drawGround()
      return
    }
    before = performance.now()
    frame = requestAnimationFrame(tick)
  }
  const onResize = () => {
    size()
    if (still.matches) drawGround()
  }
  run()
  window.addEventListener("resize", onResize)
  still.addEventListener("change", run)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("resize", onResize)
    still.removeEventListener("change", run)
  }
}

export default function Snowfall() {
  const sky = useRef<HTMLCanvasElement>(null)
  const ground = useRef<HTMLCanvasElement>(null)
  useEffect(() => (sky.current && ground.current ? start(sky.current, ground.current) : undefined), [])

  return (
    <div aria-hidden="true" className="print:hidden">
      <canvas ref={ground} className="pointer-events-none fixed inset-x-0 bottom-0 z-[35] h-[52px] w-full md:h-[88px]" />
      <canvas ref={sky} className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[100lvh] w-full" />
      {/* iPhone Safari colours its bottom bar from what sits at the bottom edge. This keeps it black, not snow white. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[36] h-1 bg-[#101010] md:hidden" />
    </div>
  )
}
