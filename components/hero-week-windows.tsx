"use client"

import { motion } from "framer-motion"
import { useEffect, useRef } from "react"

// Four small macOS-style windows that float beside the hero text and spell out
// the 30-day timeline. Each idles with its own motion, leans toward a nearby
// mouse pointer, and drifts back home once the pointer moves away.

type Idle = "circle" | "bob" | "orbit" | "wander"

type WeekWindow = {
  title: string
  heading: string
  body: string
  idle: Idle
  side: "left" | "right"
  // distance of the window's outer edge from the page centre line, in px
  fromCentre: number
  top: number
}

const WINDOWS: WeekWindow[] = [
  {
    title: "Week 1",
    heading: "Your app, designed.",
    body: "AI drafts every screen in hours, our designers refine them. Full design ready by day 7.",
    idle: "circle",
    side: "left",
    fromCentre: 640,
    top: 200,
  },
  {
    title: "Week 2",
    heading: "The backend works.",
    body: "Database, sign-in and APIs wired up and running by the second week.",
    idle: "bob",
    side: "right",
    fromCentre: 620,
    top: 290,
  },
  {
    title: "Week 3",
    heading: "It all comes together.",
    body: "Design meets backend. By the third week you can tap through the real, usable app.",
    idle: "orbit",
    side: "left",
    fromCentre: 670,
    top: 530,
  },
  {
    title: "Week 4",
    heading: "On your phone.",
    body: "A test build installed on your own phone by day 28. Launch-ready by day 30.",
    idle: "wander",
    side: "right",
    fromCentre: 680,
    top: 620,
  },
]

const PULL_RADIUS = 280 // how close the pointer must be before a window leans in
const MAX_PULL = 46 // furthest a window travels toward the pointer

function idleOffset(kind: Idle, t: number): [number, number] {
  switch (kind) {
    case "circle":
      return [10 * Math.cos(t * 0.55), 10 * Math.sin(t * 0.55)]
    case "bob":
      return [0, 13 * Math.sin(t * 0.85)]
    case "orbit":
      // clockwise ellipse on screen (y points down)
      return [15 * Math.cos(t * 0.45), 8 * Math.sin(t * 0.45)]
    case "wander": {
      // incommensurate sines read as an unpredictable drift that never repeats
      const x = 9 * Math.sin(t * 0.37) + 5 * Math.sin(t * 0.91 + 1.3)
      const y = 8 * Math.sin(t * 0.53 + 2.1) + 6 * Math.sin(t * 1.27)
      return [x, y]
    }
  }
}

export function HeroWeekWindows() {
  const containerRef = useRef<HTMLDivElement>(null)
  const anchorRefs = useRef<(HTMLDivElement | null)[]>([])
  const floatRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) return
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches

    const pointer = { x: -9999, y: -9999 }
    const pull = WINDOWS.map(() => ({ x: 0, y: 0 }))
    let raf = 0
    let visible = true
    const start = performance.now()
    let last = start

    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    const tick = (now: number) => {
      const t = (now - start) / 1000
      // frame-rate independent easing (same feel at 60 Hz and 120 Hz)
      const frames = Math.min((now - last) / (1000 / 60), 30)
      last = now
      WINDOWS.forEach((w, i) => {
        const anchor = anchorRefs.current[i]
        const float = floatRefs.current[i]
        if (!anchor || !float) return

        // The anchor never moves, so its rect is the window's resting place.
        const r = anchor.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const dx = pointer.x - cx
        const dy = pointer.y - cy
        const dist = Math.hypot(dx, dy)

        let tx = 0
        let ty = 0
        if (finePointer && dist < PULL_RADIUS && dist > 0) {
          const strength = (1 - dist / PULL_RADIUS) * MAX_PULL
          tx = (dx / dist) * strength
          ty = (dy / dist) * strength
        }
        // lean in quickly, settle back slowly
        const ease = 1 - Math.pow(1 - (tx || ty ? 0.09 : 0.025), frames)
        pull[i].x += (tx - pull[i].x) * ease
        pull[i].y += (ty - pull[i].y) * ease

        const [ix, iy] = idleOffset(w.idle, t + i * 1.7)
        float.style.transform = `translate3d(${(ix + pull[i].x).toFixed(2)}px, ${(iy + pull[i].y).toFixed(2)}px, 0)`
      })
      if (visible) raf = requestAnimationFrame(tick)
    }

    // Only animate while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => {
      const wasVisible = visible
      visible = entry.isIntersecting
      if (visible && !wasVisible) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    if (containerRef.current) io.observe(containerRef.current)

    window.addEventListener("mousemove", onMove, { passive: true })
    document.addEventListener("mouseleave", onLeave)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("mousemove", onMove)
      document.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-label="How your app comes together in 30 days"
      role="list"
      className="pointer-events-none absolute inset-0 z-30 hidden xl:block"
    >
      {WINDOWS.map((w, i) => (
        <div
          key={w.title}
          ref={(el) => {
            anchorRefs.current[i] = el
          }}
          role="listitem"
          className="absolute w-[300px]"
          style={{
            top: w.top,
            [w.side]: `max(28px, calc(50% - ${w.fromCentre}px))`,
          }}
        >
          <motion.div
            // No CSS filter here: a filter on an ancestor stops the window's
            // backdrop blur from seeing what is behind it.
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6 + i * 0.18, duration: 0.7, ease: "easeOut" }}
          >
            <div ref={(el) => { floatRefs.current[i] = el }} className="will-change-transform">
              <MacWindow title={w.title} heading={w.heading} body={w.body} />
            </div>
          </motion.div>
        </div>
      ))}
    </div>
  )
}

function MacWindow({ title, heading, body }: { title: string; heading: string; body: string }) {
  return (
    <div className="group pointer-events-auto overflow-hidden rounded-[14px] border border-[#EAEFFF]/[0.12] bg-[#202020]/60 shadow-[0_10px_40px_rgba(0,0,0,0.28)] backdrop-blur-[9px]">
      {/* Title bar */}
      <div className="relative flex h-9 items-center border-b border-[#EAEFFF]/[0.07] bg-[#EAEFFF]/[0.03] px-3.5">
        <div className="flex items-center gap-2" aria-hidden="true">
          <TrafficLight color="#FF5F57" glyph="close" />
          <TrafficLight color="#FEBC2E" glyph="minimize" />
          <TrafficLight color="#28C840" glyph="maximize" />
        </div>
        <span className="absolute inset-x-0 text-center text-[13px] font-medium text-[#EAEFFF]/50 pointer-events-none">
          {title}
        </span>
      </div>
      {/* Content */}
      <div className="px-5 pb-5 pt-4">
        <p className="text-[20px] font-medium leading-snug text-[#EAEFFF]">{heading}</p>
        <p className="mt-2 text-[15px] leading-[1.45] text-[#EAEFFF]/55" style={{ letterSpacing: "-0.02em" }}>
          {body}
        </p>
      </div>
    </div>
  )
}

function TrafficLight({ color, glyph }: { color: string; glyph: "close" | "minimize" | "maximize" }) {
  return (
    <span
      className="relative flex h-[13px] w-[13px] items-center justify-center rounded-full"
      style={{ background: color, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.25)" }}
    >
      {/* Like macOS, the symbols show only while the window is hovered */}
      <svg
        viewBox="0 0 12 12"
        className="h-[8px] w-[8px] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        fill="none"
        stroke="rgba(0,0,0,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        {glyph === "close" && <path d="M3 3l6 6M9 3l-6 6" />}
        {glyph === "minimize" && <path d="M2.5 6h7" />}
        {glyph === "maximize" && <path d="M6 2.5v7M2.5 6h7" />}
      </svg>
    </span>
  )
}
