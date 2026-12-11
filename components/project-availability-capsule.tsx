"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { motion } from "framer-motion"
import type { SiteConfig } from "@/data/site-config"

type CapsuleState = SiteConfig["availabilityCapsule"]["available"]

interface ProjectAvailabilityCapsuleProps {
  config: SiteConfig["availabilityCapsule"]
  heroRef: RefObject<HTMLElement | null>
}

function HighlightedDescription({
  description,
  highlight,
}: {
  description: string
  highlight: string
}) {
  if (!highlight || !description.includes(highlight)) {
    return <>{description}</>
  }

  const [before, after] = description.split(highlight, 2)

  return (
    <>
      {before}
      <strong className="font-semibold text-white">{highlight}</strong>
      {after}
    </>
  )
}

export default function ProjectAvailabilityCapsule({
  config,
  heroRef,
}: ProjectAvailabilityCapsuleProps) {
  const [isHeroVisible, setIsHeroVisible] = useState(true)
  const [isExpanded, setIsExpanded] = useState(false)
  const capsuleRef = useRef<HTMLDivElement>(null)
  const collapseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const heroElement = heroRef.current
    if (!heroElement) return

    // Hide the capsule as soon as whatever follows the hero (the testimonials
    // divider) starts entering the screen, i.e. once the hero's bottom edge
    // rises above the bottom of the viewport. On short screens where that is
    // already true at load, it stays until the visitor starts scrolling.
    const MIN_SCROLL = 120
    const LEAD = 80 // start fading slightly before the next section shows up
    const HYSTERESIS = 24 // keeps it from flickering at the boundary
    let raf = 0

    const update = () => {
      raf = 0
      const heroBottom = heroElement.getBoundingClientRect().bottom + window.scrollY
      const hideAt = Math.max(heroBottom - window.innerHeight - LEAD, MIN_SCROLL)
      const y = window.scrollY
      setIsHeroVisible((visible) => (visible ? y < hideAt : y < hideAt - HYSTERESIS))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [heroRef])

  // Clear any pending auto-collapse timer on unmount
  useEffect(() => {
    return () => {
      if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current)
    }
  }, [])

  // Touch devices don't fire hover events, so tapping the capsule expands it
  // for exactly 5 seconds before it auto-collapses.
  const expandWithAutoCollapse = () => {
    setIsExpanded(true)
    if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current)
    collapseTimeoutRef.current = setTimeout(() => setIsExpanded(false), 5000)
  }

  // Tapping anywhere else collapses it immediately, even before the 5s timer fires.
  useEffect(() => {
    if (!isExpanded) return

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (capsuleRef.current && !capsuleRef.current.contains(event.target as Node)) {
        setIsExpanded(false)
        if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current)
      }
    }

    document.addEventListener("pointerdown", handlePointerDownOutside)
    return () => document.removeEventListener("pointerdown", handlePointerDownOutside)
  }, [isExpanded])

  const currentState: CapsuleState = config.acceptingProjects ? config.available : config.unavailable
  const pulseColor = config.acceptingProjects ? "#3DFF7A" : "#FF5A5A"
  const glowColor = config.acceptingProjects ? "rgba(61, 255, 122, 0.35)" : "rgba(255, 90, 90, 0.35)"

  return (
        <motion.div
          ref={capsuleRef}
          onHoverStart={() => {
            setIsExpanded(true)
            if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current)
          }}
          onHoverEnd={() => {
            setIsExpanded(false)
            if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current)
          }}
          onClick={expandWithAutoCollapse}
          aria-label={`${currentState.label} ${currentState.description}`}
          aria-hidden={!isHeroVisible}
          // Always mounted: framer alone drives opacity and position, so there is
          // no remount and no CSS transition fighting it (that caused the pop).
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={
            isHeroVisible
              ? { opacity: isExpanded ? 0.92 : 0.72, y: 0, scale: 1 }
              : { opacity: 0, y: 40, scale: 0.96 }
          }
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ pointerEvents: isHeroVisible ? "auto" : "none" }}
          className="group fixed bottom-5 right-4 z-40 flex w-[min(calc(100vw-2rem),22rem)] cursor-default items-start rounded-full bg-[#101010]/70 px-4 py-3 text-left shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-[width] duration-300 ease-out sm:bottom-7 sm:right-7 sm:w-[22rem] sm:hover:w-[30rem]"
        >
          <motion.span
            initial={false}
            animate={{
              width: isExpanded ? 0 : 12,
              opacity: isExpanded ? 0 : 1,
              scale: isExpanded ? 0.7 : 1,
            }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative mt-1 flex h-3 shrink-0 items-center justify-center"
          >
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.9, 1.9], opacity: [0.7, 0, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              className="absolute h-3 w-3 rounded-full"
              style={{ backgroundColor: pulseColor, boxShadow: `0 0 18px ${glowColor}` }}
            />
            <span
              aria-hidden="true"
              className="relative h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: pulseColor, boxShadow: `0 0 14px ${glowColor}` }}
            />
          </motion.span>

          <span className={`${isExpanded ? "ml-0 pl-3" : "ml-3 pl-1"} min-w-0 flex-1 transition-[margin,padding] duration-200 ease-out`}>
            <span className="flex items-center">
              <span className="truncate text-sm font-medium text-white sm:text-[15px]">
                {currentState.label}
              </span>
            </span>

            <motion.span
              initial={false}
              animate={{
                opacity: isExpanded ? 1 : 0,
                maxHeight: isExpanded ? 80 : 0,
                marginTop: isExpanded ? 8 : 0,
              }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="block overflow-hidden pr-2 text-xs leading-relaxed text-white/70 sm:text-sm"
            >
              <HighlightedDescription
                description={currentState.description}
                highlight={currentState.highlight}
              />
            </motion.span>
          </span>
        </motion.div>
  )
}
