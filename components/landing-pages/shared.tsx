"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { siteConfig } from "@/data/site-config"

// Opens the booking calendar. Pass the sample a visitor liked and it is
// filled into the booking notes for them.
export const BookingContext = createContext<(liked?: string) => void>(() => {})
export const useBooking = () => useContext(BookingContext)

export const WHATSAPP_URL = `https://wa.me/${(siteConfig.contact.phone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(
  "Hi SCULPT, I'd like a landing page. Here is a website I like: ",
)}`

export function useMedia(query: string) {
  const [match, setMatch] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatch(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [query])
  return match
}

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAEFFF]"

// The site's outlined pill that fills from the left on hover.
// `solid` is the dark version for the light price card.
export function BookButton({ children, solid = false, className = "" }: { children: ReactNode; solid?: boolean; className?: string }) {
  const book = useBooking()
  return (
    <button
      type="button"
      onClick={() => book()}
      className={`group relative overflow-hidden rounded-full border-2 px-[1.85em] py-[0.95em] text-[clamp(16px,1.2vw,32px)] font-bold leading-normal transition-all duration-300 hover:scale-105 hover:text-[#101010] ${
        solid ? "border-[#101010] bg-[#101010] text-[#EAEFFF] focus-visible:outline-[#101010]" : "border-[#EAEFFF] text-[#EAEFFF]"
      } ${FOCUS} ${className}`}
    >
      <span className="absolute inset-0 -translate-x-full bg-[#EAEFFF] transition-transform duration-300 ease-out group-hover:translate-x-0" />
      <span className="relative z-10">{children}</span>
    </button>
  )
}

// The site's quiet underlined link.
export function QuietLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const outside = href.startsWith("http")
  return (
    <a
      href={href}
      {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-block text-[clamp(16px,1.15vw,30px)] text-[#EAEFFF]/65 underline underline-offset-4 transition-colors duration-300 hover:text-[#EAEFFF] ${FOCUS} ${className}`}
    >
      {children}
    </a>
  )
}

export const H2 = "text-[clamp(2.25rem,4.9vw,7rem)] font-medium leading-[1.02] text-[#EAEFFF] text-balance"
export const WRAP = "mx-auto w-full max-w-[min(1600px,92vw)] px-2 md:px-6 min-[1900px]:max-w-[84vw]"
