"use client"

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { ArrowDown } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { priceRange } from "@/data/landing-pages"
import { sampleImage, sampleSites } from "@/data/sample-sites"
import { BookButton, useMedia } from "./shared"

// Opening: a closed deck of websites deals itself into a fan under the headline.
// Scrolling gathers the fan back into one deck. Once the cards are together the top one
// turns into a reel of the sites opening, and grows until it fills the screen.
//
// Every card is laid out at its final full size and scaled down, so it stays sharp.

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const part = (v: number, a: number, b: number) => clamp01((v - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const REEL = 3 // position of the card that grows
const LAYER = [1, 3, 5, 6, 4, 2]
// left to right in the fan; the reel starts with the kiln site
const DECK = ["ironbark", "wren", "sidra", "kiln", "bayfour", "secondcoat"]

type FanShape = { scale: number; step: number; arc: number; drop: number; tilt: number }
const WIDE: FanShape = { scale: 0.29, step: 14.2, arc: 1.15, drop: 28, tilt: 4.5 }
const NARROW: FanShape = { scale: 0.56, step: 19, arc: 2.2, drop: 29, tilt: 5 }

function Card({ i, open, scroll, fan, reel }: { i: number; open: MotionValue<number>; scroll: MotionValue<number>; fan: FanShape; reel: boolean }) {
  const pos = i - 2.5
  const x = useTransform(() => `${pos * fan.step * open.get() * (1 - smooth(part(scroll.get(), 0.04, 0.46)))}vw`)
  const rotate = useTransform(() => pos * fan.tilt * open.get() * (1 - smooth(part(scroll.get(), 0.04, 0.46))))
  const grow = useTransform(() => smooth(part(scroll.get(), 0.12, 0.84)))
  const scale = useTransform(() => mix(fan.scale, reel ? 1 : fan.scale * 1.2, grow.get()))
  const y = useTransform(() => {
    const out = open.get() * (1 - smooth(part(scroll.get(), 0.04, 0.46)))
    const drop = mix(fan.drop + (1 - open.get()) * 10, 0, grow.get())
    return `calc(${drop}svh + ${pos * pos * fan.arc * out}vw)`
  })
  const opacity = useTransform(() => Math.min(clamp01(open.get() * 5), reel ? 1 : 1 - part(scroll.get(), 0.4, 0.52)))
  const site = sampleSites.find((s) => s.id === DECK[i])!

  return (
    <motion.div
      style={{ x, y, rotate, scale, opacity, zIndex: LAYER[i] }}
      className="absolute inset-0 overflow-hidden rounded-[clamp(18px,2vw,40px)] bg-[#1a1a1a] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.85)] will-change-transform"
    >
      <Image
        src={sampleImage(site.id)}
        alt={`${site.kind} designed by SCULPT`}
        fill
        priority={reel}
        sizes={reel ? "90vw" : "(max-width: 768px) 55vw, 30vw"}
        className="object-cover"
      />
      {reel ? <Reel scroll={scroll} /> : null}
    </motion.div>
  )
}

const TOGETHER = 0.36 // scroll position where the fan has gathered into one deck

function Reel({ scroll }: { scroll: MotionValue<number> }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const [on, setOn] = useState(false)
  const [seen, setSeen] = useState(true)
  const update = (p: number) => {
    // Fetched on the first scroll, so it is ready by the time the cards meet.
    if (p > 0.01 && ref.current?.preload === "none") ref.current.preload = "auto"
    setOn(p >= TOGETHER)
  }
  useMotionValueEvent(scroll, "change", update)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    update(scroll.get())
    // Off screen it stops, so it never costs battery further down the page.
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    io.observe(v)
    return () => io.disconnect()
  }, [scroll])

  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    v.muted = true
    if (on && seen) v.play().catch(() => {})
    else v.pause()
    if (on) return
    // Back at the top it is a still page again, and the reel restarts next time.
    const t = setTimeout(() => (v.currentTime = 0), 400)
    return () => clearTimeout(t)
  }, [on, seen, reduce])

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${on && !reduce ? "opacity-100" : "opacity-0"}`}
    >
      <source src="/videos/samples/reel.mp4" type="video/mp4" />
    </video>
  )
}

// One word of the headline, fading in on its turn.
function Word({ n, className = "", children }: { n: number; className?: string; children: string }) {
  return (
    <span className={`lp-word glyph-room ${className}`} style={{ animationDelay: `${0.05 + n * 0.07}s` }}>
      {children}
    </span>
  )
}

// A brush stroke that sweeps right, then flicks back under itself. The shape is filled, so it
// swells and tapers like a real pen; the line in the mask follows it and draws it in.
function Underline() {
  return (
    <svg
      viewBox="0 0 400 44"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute left-[-2%] top-[86%] h-[0.2em] w-[104%] md:top-[92%] md:h-[0.27em] overflow-visible"
    >
      <mask id="lp-pen" maskUnits="userSpaceOnUse" x="-10" y="-10" width="420" height="64">
        <path className="lp-draw" pathLength={1} d="M-4 21C110 6 270 4 398 11C300 16 200 23 108 38" fill="none" stroke="#fff" strokeWidth="22" />
      </mask>
      <path
        mask="url(#lp-pen)"
        fill="currentColor"
        d="M2 21C100 5 262 -4 394 5C401 6 401 12 394 13C300 17 214 26 120 42C112 43 110 38 117 35C188 24 246 19 306 16C206 13 104 15 4 25C-1 25 -2 22 2 21Z"
      />
    </svg>
  )
}

// Plain CSS, so the headline shows as soon as the page arrives instead of waiting for
// the scripts to load. On a slow phone that is the difference between text and a blank screen.
// - The words drop their blur completely when they finish (backwards, not both), or some
//   browsers leave one slightly soft.
// - The cursive word has a shorter line, so it needs more room than .glyph-room gives.
// - The underline starts as the last word of the headline lands (0.75s + 0.5s).
const CURSIVE = "/fonts/PlayfairDisplay-MediumItalic.woff2"
const OPENING = `
@font-face { font-family: "Playfair Display"; src: url("${CURSIVE}") format("woff2"); font-style: italic; font-weight: 500; font-display: swap }
.lp-word.lp-cursive { font: italic 500 1.06em/.7 "Playfair Display", Georgia, serif; letter-spacing: -0.03em; padding: .4em .2em; margin: -.4em -.2em }
@keyframes lp-word { from { opacity: 0; filter: blur(8px) } }
@keyframes lp-rise { from { opacity: 0; transform: translateY(14px) } }
.lp-word { animation: lp-word .5s ease-out backwards }
.lp-rise { animation: lp-rise .7s ease-out both }
@keyframes lp-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
.lp-draw { stroke-dasharray: 1; animation: lp-draw .95s cubic-bezier(.6,0,.2,1) 1.25s both }
@media (prefers-reduced-motion: reduce) { .lp-word, .lp-rise, .lp-draw { animation: none } }`

export default function Hero() {
  const track = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const wide = useMedia("(min-width: 768px)")
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] })
  const still = useMotionValue(0)
  const scroll = reduce ? still : scrollYProgress

  const open = useMotionValue(0)
  useEffect(() => {
    if (reduce) {
      open.set(1)
      return
    }
    const c = animate(open, 1, { type: "spring", stiffness: 46, damping: 12, delay: 0.4 })
    return () => c.stop()
  }, [open, reduce])

  const textOpacity = useTransform(() => 1 - part(scroll.get(), 0.06, 0.3))
  const textY = useTransform(() => `${-12 * part(scroll.get(), 0, 0.34)}svh`)
  const textEvents = useTransform(() => (scroll.get() > 0.28 ? "none" : "auto"))

  return (
    <section ref={track} className={reduce ? "relative" : "relative h-[230svh] md:h-[260svh]"}>
      <link rel="preload" as="font" href={CURSIVE} type="font/woff2" crossOrigin="anonymous" />
      <style>{OPENING}</style>
      <div className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        <motion.div
          style={{ opacity: textOpacity, y: textY, pointerEvents: textEvents }}
          // Fills the space between the nav bar and the top of the fan, and centres in it.
          // The height is the resting place of the front card (drop and scale from WIDE and NARROW).
          className="absolute inset-x-0 top-0 z-10 flex h-[calc(79svh+34px-0.28*min(57.5vw,100svh-150px))] flex-col items-center justify-center px-5 pt-[88px] text-center md:h-[calc(78svh+34px-0.15*min(57.5vw,100svh-150px))] md:pt-[92px]"
        >
          <h1 className="text-balance text-[clamp(2.1rem,min(11.5vw,6.2svh),3.6rem)] [@media(max-width:767px)_and_(max-height:700px)]:text-[2rem] font-medium leading-[1.12] text-[#EAEFFF] md:text-[min(5.6vw,10svh)]">
            <span className="md:block">
              <Word n={0}>Landing</Word> <Word n={1}>pages</Word> <Word n={2}>at</Word>{" "}
              <span className="whitespace-nowrap">
                <span className="relative mb-[0.12em] inline-block md:mb-0">
                  <Word n={3}>AI</Word> <Word n={4}>speed</Word>
                  <Underline />
                </span>
                <Word n={4}>,</Word>
              </span>{" "}
            </span>
            <span className="md:mt-[0.1em] md:block">
              <Word n={5}>with</Word> <Word n={6}>the</Word> <Word n={7}>service</Word> <Word n={8}>of</Word>{" "}
              <span className="whitespace-nowrap">
                <Word n={9}>an</Word>{" "}
                <Word n={10} className="lp-cursive">
                  agency.
                </Word>
              </span>
            </span>
          </h1>
          <p
            style={{ animationDelay: "0.75s" }}
            className="lp-rise mt-5 [@media(max-width:767px)_and_(max-height:700px)]:mt-3 max-w-[34em] text-balance text-[clamp(1.05rem,min(1.45vw,2.5svh),2.4rem)] leading-normal text-[#EAEFFF]/70 md:mt-6"
          >
            We are an AI-native agency. Tell us about your business, and our designers and developers take your website
            from idea to live in 7 days, for {priceRange}.
          </p>
          <div
            style={{ animationDelay: "0.95s" }}
            className="lp-rise mt-6 [@media(max-width:767px)_and_(max-height:700px)]:mt-5 flex flex-col items-center gap-4 sm:flex-row sm:gap-7 md:mt-8"
          >
            <BookButton>Get a demo</BookButton>
            <button
              type="button"
              onClick={() => document.getElementById("examples")?.scrollIntoView({ behavior: "smooth" })}
              // Short phones have no room for it between the button and the cards.
              className="inline-flex [@media(max-width:767px)_and_(max-height:700px)]:hidden items-center gap-1 text-[clamp(16px,1.15vw,30px)] text-[#EAEFFF]/65 underline underline-offset-4 transition-colors duration-300 hover:text-[#EAEFFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAEFFF]"
            >
              See the websites
              <ArrowDown className="h-[1em] w-[1em]" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        <div className="pointer-events-none absolute left-1/2 top-[calc(50%+34px)] aspect-[16/10] w-[min(92vw,calc((100svh-150px)*1.6))] -translate-x-1/2 -translate-y-1/2">
          {DECK.map((id, i) => (
            <Card key={id} i={i} open={open} scroll={scroll} fan={wide ? WIDE : NARROW} reel={i === REEL} />
          ))}
        </div>
      </div>
    </section>
  )
}
