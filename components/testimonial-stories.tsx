"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useCallback, useEffect, useRef, useState } from "react"
import { VIDEO_DIR, VideoLightbox } from "@/components/video-testimonial"
import {
  storyUploadFallback,
  storyUploadUrl,
  videoTestimonials,
  type VideoTestimonial,
} from "@/data/video-testimonials"

// Instagram-style stories for video testimonials.
// - Unseen stories have a bright ring; once watched the ring turns grey. "Seen" is kept in
//   this browser's localStorage, so another browser/device (or cleared site data) starts fresh.
// - The viewer is always portrait. Landscape videos are letterboxed (black above and below).
// - Tap the left third for the previous story, anywhere else for the next; press and hold
//   to pause. The full-screen button hands the video to the regular player (seek, ±5s).
// - The "+" bubble opens a dialog that links clients to the upload form.

const SEEN_KEY = "sculpt:seen-stories"
const HOLD_MS = 200

const readSeen = (): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]")
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const firstName = (name: string) => name.trim().split(/\s+/)[0]

// ─── Icons ───────────────────────────────────────────────────────────────────

const CloseIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
    <path d="M2 2l8 8M10 2l-8 8" />
  </svg>
)

const PlusIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const ExpandIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" />
  </svg>
)

const SoundIcon = ({ muted, className = "h-4 w-4" }: { muted: boolean; className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 6h2.5L8 3v10L4.5 10H2z" fill="currentColor" />
    {muted ? <path d="M11 6l4 4M15 6l-4 4" /> : <path d="M11 5.5a3.5 3.5 0 010 5M12.8 3.5a6 6 0 010 9" />}
  </svg>
)

const ChevronIcon = ({ dir, className = "h-4 w-4" }: { dir: "left" | "right"; className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"} />
  </svg>
)

// ─── Bubbles ─────────────────────────────────────────────────────────────────

const BUBBLE = "h-[78px] w-[78px] md:h-[116px] md:w-[116px]"
const HOVER_GROW =
  "transition-transform duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 group-focus-visible:scale-105"

const StoryBubble = ({ item, seen, onOpen }: { item: VideoTestimonial; seen: boolean; onOpen: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Show a frame from the middle of the video as the bubble's picture.
  const showFrame = (v: HTMLVideoElement) => {
    if (Number.isFinite(v.duration) && v.duration > 0) v.currentTime = v.duration / 2
  }
  useEffect(() => {
    const v = videoRef.current
    if (v && v.readyState >= 1) showFrame(v)
  }, [])

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Watch ${item.name}'s story${seen ? " (watched)" : ""}`}
      className="group flex shrink-0 flex-col items-center gap-2.5 outline-none"
    >
      <span
        className={`block rounded-full p-[3px] ${HOVER_GROW}`}
        style={{
          background: seen
            ? "#353535"
            : "conic-gradient(from 200deg, rgba(234,239,255,0.95), rgba(234,239,255,0.25), rgba(234,239,255,0.95))",
        }}
      >
        <span className={`block overflow-hidden rounded-full border-[3px] border-[#101010] bg-[#1b1b1b] ${BUBBLE}`}>
          <video
            ref={videoRef}
            src={VIDEO_DIR + item.video}
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => showFrame(e.currentTarget)}
            className="pointer-events-none h-full w-full object-cover"
          />
        </span>
      </span>
      <span className={`max-w-[96px] truncate text-xs font-bold md:max-w-[124px] md:text-sm ${seen ? "text-[#EAEFFF]/45" : "text-[#EAEFFF]/85"}`}>
        {firstName(item.name)}
      </span>
    </button>
  )
}

const AddStoryBubble = ({ onOpen }: { onOpen: () => void }) => (
  <button type="button" onClick={onOpen} aria-label="Add your video testimonial" className="group flex shrink-0 flex-col items-center gap-2.5 outline-none">
    <span className={`block rounded-full p-[3px] ${HOVER_GROW}`}>
      <span
        className={`grid place-items-center rounded-full border border-[#353535] bg-[#151515] text-[#EAEFFF]/70 transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#EAEFFF] ${BUBBLE}`}
      >
        <PlusIcon className="h-7 w-7 md:h-9 md:w-9" />
      </span>
    </span>
    <span className="text-xs font-bold text-[#EAEFFF]/60 md:text-sm">Add yours</span>
  </button>
)

// ─── Upload dialog ───────────────────────────────────────────────────────────

const UploadDialog = ({ onClose }: { onClose: () => void }) => {
  useModalBehaviour(onClose)
  const [copied, setCopied] = useState(false)

  // Until the upload form link is set, the button copies the email address instead.
  // (A mailto: link does nothing on devices without a default mail app.)
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(storyUploadFallback)
    } catch {
      // Clipboard blocked: the address is shown in the dialog, so it can still be copied by hand.
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080808]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-upload-title"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-[#252525] bg-[#151515] p-7 md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#252525] text-[#EAEFFF]/70 transition-colors hover:text-[#EAEFFF]"
        >
          <CloseIcon />
        </button>

        <h3 id="story-upload-title" className="pr-10 text-2xl font-medium text-[#EAEFFF]">
          Share your story
        </h3>
        <p className="mt-3 leading-relaxed text-[#EAEFFF]/65">
          Built something with us? Record a short video about how it went, your phone is perfect. We'll share it as a
          story.
        </p>
        {storyUploadUrl && (
          <p className="mt-3 text-sm leading-relaxed text-[#EAEFFF]/45">
            You'll sign in with Google to upload. Only you and our team can see what you send.
          </p>
        )}

        {storyUploadUrl ? (
          <a href={storyUploadUrl} target="_blank" rel="noopener noreferrer" className={UPLOAD_BUTTON}>
            <span className={UPLOAD_BUTTON_FILL} />
            <span className="relative z-10">Upload a story</span>
          </a>
        ) : (
          <>
            <p className="mt-3 leading-relaxed text-[#EAEFFF]/65">
              Send it to <span className="select-all font-medium text-[#EAEFFF]">{storyUploadFallback}</span>
            </p>
            <button type="button" onClick={copyEmail} className={UPLOAD_BUTTON}>
              <span className={UPLOAD_BUTTON_FILL} />
              <span className="relative z-10">{copied ? "Email copied" : "Copy email address"}</span>
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

const UPLOAD_BUTTON =
  "group relative mt-7 flex w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#EAEFFF] px-6 py-3.5 font-bold text-[#EAEFFF] transition-colors duration-300 hover:text-[#101010]"
const UPLOAD_BUTTON_FILL =
  "absolute inset-0 -translate-x-full bg-[#EAEFFF] transition-transform duration-300 ease-out group-hover:translate-x-0"

// ─── Story viewer ────────────────────────────────────────────────────────────

const StoryViewer = ({
  startIndex,
  onClose,
  onSeen,
  onFullscreen,
}: {
  startIndex: number
  onClose: () => void
  onSeen: (video: string) => void
  onFullscreen: (item: VideoTestimonial, at: number) => void
}) => {
  const [index, setIndex] = useState(startIndex)
  const [held, setHeld] = useState(false)
  const [muted, setMuted] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didHold = useRef(false)
  const mutedRef = useRef(false)

  const count = videoTestimonials.length
  const item = videoTestimonials[index]

  const next = useCallback(() => {
    if (index < count - 1) setIndex(index + 1)
    else onClose()
  }, [index, count, onClose])

  const prev = useCallback(() => {
    if (index > 0) setIndex(index - 1)
    else if (videoRef.current) videoRef.current.currentTime = 0 // first story: restart it
  }, [index])

  const togglePause = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }, [])

  useModalBehaviour(onClose, (e) => {
    if (e.key === "ArrowRight") next()
    if (e.key === "ArrowLeft") prev()
    if (e.key === " ") {
      e.preventDefault()
      togglePause()
    }
  })

  // Each new story: mark it seen, then play from the start with sound (falls back to muted
  // if the browser blocks it).
  useEffect(() => {
    onSeen(item.video)
    const v = videoRef.current
    if (!v) return
    v.currentTime = 0
    v.muted = mutedRef.current
    v.play().catch(() => {
      v.muted = true
      mutedRef.current = true
      setMuted(true)
      v.play().catch(() => {})
    })
  }, [item.video, onSeen])

  // Smooth progress for the current segment (timeupdate only fires a few times a second).
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const v = videoRef.current
      if (v && barRef.current && v.duration) barRef.current.style.width = `${(v.currentTime / v.duration) * 100}%`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [index])

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    mutedRef.current = v.muted
    setMuted(v.muted)
  }

  // Press and hold pauses; a quick tap navigates (left third = back, the rest = forward).
  const onPointerDown = () => {
    didHold.current = false
    holdTimer.current = setTimeout(() => {
      didHold.current = true
      setHeld(true)
      videoRef.current?.pause()
    }, HOLD_MS)
  }
  const endHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    holdTimer.current = null
    if (didHold.current) {
      setHeld(false)
      videoRef.current?.play().catch(() => {})
    }
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasHold = didHold.current
    endHold()
    if (wasHold) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (e.clientX - rect.left < rect.width / 3) prev()
    else next()
  }

  const chrome = `transition-opacity duration-200 ${held ? "opacity-0" : "opacity-100"}`

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080808]/90 backdrop-blur-md md:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative h-[100svh] w-full md:h-[min(88vh,880px)] md:w-auto md:aspect-[9/16]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Desktop arrows beside the frame */}
        {index > 0 && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous story"
            className="absolute -left-16 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#252525] bg-[#151515] text-[#EAEFFF] transition-colors hover:bg-[#EAEFFF] hover:text-[#101010] md:grid"
          >
            <ChevronIcon dir="left" />
          </button>
        )}
        {index < count - 1 && (
          <button
            type="button"
            onClick={next}
            aria-label="Next story"
            className="absolute -right-16 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#252525] bg-[#151515] text-[#EAEFFF] transition-colors hover:bg-[#EAEFFF] hover:text-[#101010] md:grid"
          >
            <ChevronIcon dir="right" />
          </button>
        )}

        <div className="relative h-full w-full overflow-hidden bg-black md:rounded-2xl md:border md:border-[#252525] md:shadow-[0_40px_120px_rgba(0,0,0,0.7)]">
          {/* Always portrait: object-contain letterboxes landscape videos (black above/below). */}
          <video
            key={`${item.video}-${index}`}
            ref={videoRef}
            src={VIDEO_DIR + item.video}
            playsInline
            preload="auto"
            onEnded={next}
            className="absolute inset-0 h-full w-full object-contain"
          />

          {/* Tap / hold layer */}
          <div
            className="absolute inset-0 cursor-pointer select-none [-webkit-touch-callout:none]"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            onContextMenu={(e) => e.preventDefault()}
          />

          {/* Top: progress segments + who + controls */}
          <div className={`pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 via-black/30 to-transparent px-3 pb-10 pt-3 ${chrome}`}>
            <div className="flex gap-1">
              {videoTestimonials.map((v, i) => (
                <span key={`${v.video}-${i}`} className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#EAEFFF]/25">
                  <span
                    // Remount when a segment becomes or stops being current, so a width written
                    // by the progress loop never lingers after going back.
                    key={i === index ? `current-${index}` : `segment-${i}`}
                    ref={i === index ? barRef : undefined}
                    className="block h-full bg-[#EAEFFF]"
                    style={{ width: i < index ? "100%" : "0%" }}
                  />
                </span>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#EAEFFF]">{item.name}</p>
                <p className="truncate text-xs text-[#EAEFFF]/65">{item.role}</p>
              </div>
              <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#101010]/50 text-[#EAEFFF] backdrop-blur-sm transition-colors hover:bg-[#101010]/80"
                >
                  <SoundIcon muted={muted} />
                </button>
                <button
                  type="button"
                  onClick={() => onFullscreen(item, videoRef.current?.currentTime ?? 0)}
                  aria-label="Open in full player"
                  title="Full player"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#101010]/50 text-[#EAEFFF] backdrop-blur-sm transition-colors hover:bg-[#101010]/80"
                >
                  <ExpandIcon />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#101010]/50 text-[#EAEFFF] backdrop-blur-sm transition-colors hover:bg-[#101010]/80"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// Escape closes, the page behind stops scrolling, plus optional extra key handling.
function useModalBehaviour(onClose: () => void, onKey?: (e: KeyboardEvent) => void) {
  const keyRef = useRef(onKey)
  keyRef.current = onKey
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else keyRef.current?.(e)
    }
    document.addEventListener("keydown", handler)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handler)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])
}

// ─── Scrolling row ───────────────────────────────────────────────────────────
// About 7 bubbles fit on desktop. Past that the row scrolls sideways (trackpad, shift+wheel,
// touch swipe, or click-and-drag with a mouse) and the edges fade out, like the text
// testimonial rows. Each side only fades while there is more content hidden on that side.

const FADE = 56

const StoryRow = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [fade, setFade] = useState({ left: false, right: false })
  const drag = useRef({ down: false, moved: false, x: 0, scroll: 0 })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setFade({ left: el.scrollLeft > 2, right: el.scrollLeft < max - 2 })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    Array.from(el.children).forEach((c) => ro.observe(c))

    // Vertical wheel scrolling must reach Lenis so the page keeps moving over the row.
    // Only sideways gestures (trackpad swipe, or shift + wheel) are kept here, to scroll the row.
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      if (!sideways && !e.shiftKey) return
      e.stopPropagation()
      if (!sideways) {
        // Shift + mouse wheel on Windows reports deltaY: turn it into a sideways scroll.
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      ro.disconnect()
      el.removeEventListener("wheel", onWheel)
    }
  }, [update, children])

  const mask = `linear-gradient(to right, transparent 0, #000 ${fade.left ? FADE : 0}px, #000 calc(100% - ${
    fade.right ? FADE : 0
  }px), transparent 100%)`

  return (
    <div
      ref={ref}
      onScroll={update}
      data-story-row
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return
        drag.current = { down: true, moved: false, x: e.clientX, scroll: ref.current.scrollLeft }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d.down || !ref.current) return
        const dx = e.clientX - d.x
        if (!d.moved && Math.abs(dx) > 5) {
          d.moved = true
          ref.current.setPointerCapture(e.pointerId)
        }
        if (d.moved) ref.current.scrollLeft = d.scroll - dx
      }}
      onPointerUp={() => {
        drag.current.down = false
      }}
      onPointerCancel={() => {
        drag.current.down = false
      }}
      // A drag must not also open the story it started on.
      onClickCapture={(e) => {
        if (drag.current.moved) {
          e.preventDefault()
          e.stopPropagation()
          drag.current.moved = false
        }
      }}
      // Padding gives the hover grow room inside the scroll area.
      className="-m-2 flex gap-4 overflow-x-auto overscroll-x-contain p-2 md:gap-6"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {children}
    </div>
  )
}

// ─── Section ─────────────────────────────────────────────────────────────────

export default function TestimonialStories({ className = "" }: { className?: string }) {
  const [seen, setSeen] = useState<string[]>([])
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [full, setFull] = useState<{ item: VideoTestimonial; startAt: number } | null>(null)
  // The full player opens only after the story viewer has finished closing, so the two
  // never hold the page's scroll lock at the same time.
  const pendingFull = useRef<{ item: VideoTestimonial; startAt: number } | null>(null)

  useEffect(() => setSeen(readSeen()), [])

  const markSeen = useCallback((video: string) => {
    setSeen((prev) => {
      if (prev.includes(video)) return prev
      const next = [...prev, video]
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  const closeViewer = useCallback(() => setOpenIndex(null), [])
  const closeUpload = useCallback(() => setUploadOpen(false), [])
  const closeFull = useCallback(() => setFull(null), [])
  const goFullscreen = useCallback((item: VideoTestimonial, at: number) => {
    pendingFull.current = { item, startAt: at }
    setOpenIndex(null)
  }, [])
  const onViewerGone = useCallback(() => {
    if (pendingFull.current) setFull(pendingFull.current)
    pendingFull.current = null
  }, [])

  return (
    <div className={className}>
      <StoryRow>
        {videoTestimonials.map((item, i) => (
          <StoryBubble
            key={`${item.video}-${i}`}
            item={item}
            seen={seen.includes(item.video)}
            onOpen={() => setOpenIndex(i)}
          />
        ))}
        <AddStoryBubble onOpen={() => setUploadOpen(true)} />
      </StoryRow>

      <AnimatePresence onExitComplete={onViewerGone}>
        {openIndex !== null && (
          <StoryViewer startIndex={openIndex} onClose={closeViewer} onSeen={markSeen} onFullscreen={goFullscreen} />
        )}
      </AnimatePresence>
      <AnimatePresence>{uploadOpen && <UploadDialog onClose={closeUpload} />}</AnimatePresence>
      <AnimatePresence>
        {full && <VideoLightbox item={full.item} startAt={full.startAt} onClose={closeFull} />}
      </AnimatePresence>
    </div>
  )
}
