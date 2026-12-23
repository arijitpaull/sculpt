"use client"

import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { X } from "lucide-react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { sampleImage, samplePhone, sampleSites, sampleVideo, type SampleSite } from "@/data/sample-sites"
import { useBooking, useMedia } from "./shared"

// Each sample site gets a card in its own colour, only as tall as the site inside it needs.
// The next one slides over it.
// With a mouse, pointing at the site plays the recording. On touch screens the site you
// have scrolled to plays by itself. Clicking opens the recording large, with controls.

const N = sampleSites.length

function SiteWindow({ site, playing, near, hover, onHover, onOpen }: {
  site: SampleSite
  playing: boolean
  near: boolean
  hover: boolean
  onHover: (on: boolean) => void
  onOpen: () => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (!playing) {
      v.pause()
      return
    }
    v.muted = true
    v.play().catch(() => {})
    let raf = requestAnimationFrame(function tick() {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [playing])

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover(true)}
      onBlur={() => onHover(false)}
      aria-label={`Watch the ${site.name} website full screen`}
      className="group/window relative block w-full overflow-hidden rounded-[clamp(12px,1.1vw,24px)] bg-[#101010] text-left shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <span className="flex h-[clamp(20px,1.9vw,40px)] items-center gap-[0.45em] px-[1em] text-[clamp(10px,0.9vw,18px)]" aria-hidden="true">
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-[0.6em] w-[0.6em] rounded-full bg-[#EAEFFF]/30" />
        ))}
      </span>
      <span className="relative block aspect-[16/10]">
        <video
          ref={video}
          src={near ? sampleVideo(site.id) : undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setStarted(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <Image
          src={sampleImage(site.id)}
          alt={`${site.name}, a ${site.kind.toLowerCase()} with scroll animation, designed and built by SCULPT`}
          fill
          sizes="(max-width: 1023px) 92vw, 64vw"
          className={`object-cover transition-opacity duration-300 ${started ? "opacity-0" : "opacity-100"}`}
        />
        <span
          className={`absolute bottom-[4%] left-[3%] rounded-full bg-[#101010]/80 px-[1.1em] py-[0.55em] text-[clamp(13px,1vw,20px)] text-[#EAEFFF] backdrop-blur-md transition-opacity duration-300 ${playing ? "opacity-0" : "opacity-100"}`}
        >
          {hover ? "Hover to watch" : "Tap to watch"}
        </span>
        <span ref={bar} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left bg-[#EAEFFF]" style={{ transform: "scaleX(0)" }} />
      </span>
    </button>
  )
}

function Panel({ site, i, progress, active, visible, onOpen }: {
  site: SampleSite
  i: number
  progress: MotionValue<number>
  active: number
  visible: boolean
  onOpen: () => void
}) {
  const book = useBooking()
  const reduce = useReducedMotion()
  const mouse = useMedia("(hover: hover) and (pointer: fine)")
  const [hovered, setHovered] = useState(false)
  // Shrinks back a little while the next sites slide over it.
  const scale = useTransform(progress, [i / (N - 1), 1], [1, 1 - (N - 1 - i) * 0.018])
  const here = visible && active === i
  const playing = here && (mouse ? hovered : !reduce)

  return (
    <div className="sticky top-0 flex h-[100svh] min-h-[600px] items-center justify-center lg:pt-[84px]" style={{ zIndex: i + 1 }}>
      <motion.article
        style={{ backgroundColor: site.bg, color: site.fg, scale, transformOrigin: "50% 0%", marginTop: `${i * 1.2}svh` }}
        className="relative flex h-[calc(100svh-24px)] w-[calc(100vw-16px)] flex-col gap-6 overflow-hidden rounded-[clamp(24px,2.2vw,48px)] px-4 pt-24 md:w-[calc(100vw-32px)] md:px-8 lg:grid lg:h-auto lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] lg:items-end lg:gap-[2.5vw] lg:p-[clamp(28px,3vw,80px)]"
      >
        <div className="order-2 flex flex-col items-start lg:order-1">
          <h3 className="text-[clamp(2rem,3.7vw,6rem)] font-medium leading-[0.98]">{site.name}</h3>
          <p className="mt-3 text-[clamp(1.05rem,1.35vw,2rem)] font-medium lg:mt-5">{site.kind}</p>
          <p className="mt-1 max-w-[26em] text-[clamp(1.05rem,1.35vw,2rem)] leading-[1.35] opacity-80">{site.moves}</p>
          <button
            type="button"
            onClick={() => book(site.name)}
            style={{ borderColor: site.fg }}
            className="group mt-5 rounded-full border-2 px-[1.6em] py-[0.8em] text-[clamp(16px,1.15vw,30px)] font-bold leading-normal transition-transform duration-300 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current lg:mt-8 lg:text-[clamp(1rem,1.05vw,1.6rem)]"
          >
            Get one like this
          </button>
        </div>

        {/* The phone and the button on the left end on the same line, so the site window sits a little higher. */}
        <div className="relative order-1 lg:order-2 lg:ml-auto lg:w-full lg:max-w-[calc((100svh-130px-10vw)*1.6)] lg:pb-[2.2vw] lg:pr-[2.6vw]">
          <div>
            <SiteWindow
              site={site}
              playing={playing}
              near={visible && Math.abs(active - i) <= 1}
              hover={mouse}
              onHover={setHovered}
              onOpen={onOpen}
            />
          </div>
          <div className="pointer-events-none absolute bottom-0 right-0 hidden w-[clamp(110px,11.5vw,260px)] overflow-hidden rounded-[clamp(16px,1.7vw,38px)] border-[clamp(4px,0.4vw,9px)] border-[#101010] bg-[#101010] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] lg:block">
            <Image src={samplePhone(site.id)} alt={`${site.name} website on a phone`} width={640} height={1385} sizes="16vw" className="block h-auto w-full" />
          </div>
        </div>

        {/* phones: the mobile version fills whatever height is left */}
        <div className="order-3 mx-auto min-h-0 w-[58%] max-w-[260px] flex-1 overflow-hidden rounded-t-[26px] border-x-[5px] border-t-[5px] border-[#101010] bg-[#101010] lg:hidden" aria-hidden="true">
          <Image src={samplePhone(site.id)} alt="" width={640} height={1385} sizes="60vw" className="block h-auto w-full rounded-t-[20px]" />
        </div>
      </motion.article>
    </div>
  )
}

function Viewer({ site, onClose }: { site: SampleSite; onClose: () => void }) {
  const book = useBooking()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
      back?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${site.name} website recording`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-5 bg-[#101010]/95 p-4 backdrop-blur-md md:p-8"
    >
      <div className="flex w-full max-w-[calc((100svh-190px)*1.6)] items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
        <p className="text-lg font-medium text-[#EAEFFF] md:text-2xl">{site.name}</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 transition-opacity hover:opacity-70">
          <X className="h-6 w-6" />
        </button>
      </div>
      <motion.video
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        src={sampleVideo(site.id)}
        poster={sampleImage(site.id)}
        controls
        autoPlay
        muted
        loop
        playsInline
        onClick={(e) => e.stopPropagation()}
        className="aspect-[16/10] w-full max-w-[calc((100svh-190px)*1.6)] rounded-2xl bg-black"
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
          book(site.name)
        }}
        className="rounded-full bg-[#EAEFFF] px-7 py-3 font-bold text-[#101010] transition-transform duration-300 hover:scale-105"
      >
        Get one like this
      </button>
    </motion.div>
  )
}

export default function Showcase() {
  const list = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ["start start", "end end"] })
  const visible = useInView(list, { margin: "20% 0px" })
  const [active, setActive] = useState(0)
  const [watching, setWatching] = useState<SampleSite | null>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(N - 1, Math.max(0, Math.round(p * (N - 1))))))
  const close = useCallback(() => setWatching(null), [])

  return (
    <>
      <div ref={list} className="relative">
        {sampleSites.map((site, i) => (
          <Panel
            key={site.id}
            site={site}
            i={i}
            progress={scrollYProgress}
            active={active}
            visible={visible && !watching}
            onOpen={() => setWatching(site)}
          />
        ))}
      </div>
      {mounted
        ? createPortal(<AnimatePresence>{watching ? <Viewer key={watching.id} site={watching} onClose={close} /> : null}</AnimatePresence>, document.body)
        : null}
    </>
  )
}
