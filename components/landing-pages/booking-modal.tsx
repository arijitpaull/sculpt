"use client"

import { AnimatePresence, motion } from "framer-motion"
import { X } from "lucide-react"
import { useEffect, useRef } from "react"

const CAL_LINK = "sculptvisions/new-project"
const NAMESPACE = "landing-page"

// Cal.com's official embed loader: queues calls until embed.js has arrived.
/* eslint-disable @typescript-eslint/no-explicit-any */
function getCal(): any {
  const w = window as any
  if (!w.Cal) {
    const push = (api: any, args: any) => api.q.push(args)
    w.Cal = function (...args: any[]) {
      const cal = w.Cal
      if (!cal.loaded) {
        cal.ns = {}
        cal.q = cal.q || []
        const s = document.createElement("script")
        s.src = "https://app.cal.com/embed/embed.js"
        document.head.appendChild(s)
        cal.loaded = true
      }
      if (args[0] === "init") {
        const api: any = (...a: any[]) => push(api, a)
        api.q = api.q || []
        const ns = args[1]
        if (typeof ns === "string") {
          cal.ns[ns] = cal.ns[ns] || api
          push(cal.ns[ns], args)
          push(cal, ["initNamespace", ns])
        } else push(cal, args)
        return
      }
      push(cal, args)
    }
  }
  return w.Cal
}

function Calendar({ liked }: { liked?: string }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!box.current) return
    const Cal = getCal()
    Cal("init", NAMESPACE, { origin: "https://app.cal.com" })
    Cal.ns[NAMESPACE]("inline", {
      elementOrSelector: box.current,
      calLink: CAL_LINK,
      config: {
        layout: "column_view",
        theme: "dark",
        notes: liked ? `I'd like a landing page. I liked your sample: ${liked}` : "I'd like a landing page.",
      },
    })
    Cal.ns[NAMESPACE]("ui", {
      cssVarsPerTheme: { light: { "cal-brand": "#101010" }, dark: { "cal-brand": "#eaefff" } },
      hideEventTypeDetails: true,
      layout: "column_view",
    })
  }, [liked])
  return <div ref={box} className="relative z-10 min-h-full w-full" />
}

export default function BookingModal({ open, liked, onClose }: { open: boolean; liked?: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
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
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Get a demo"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[82svh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-[#151515]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252525] p-6">
              <p className="text-xl font-bold">Get a demo</p>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="p-1 transition-opacity hover:opacity-70">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div data-lenis-prevent className="relative flex-1 overflow-y-auto">
              <p className="absolute inset-x-0 top-1/3 px-6 text-center text-[#EAEFFF]/70">
                Loading the calendar. If it doesn&apos;t appear,{" "}
                <a href={`https://cal.com/${CAL_LINK}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 text-[#EAEFFF]">
                  book on Cal.com
                </a>
                .
              </p>
              <Calendar liked={liked} />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
