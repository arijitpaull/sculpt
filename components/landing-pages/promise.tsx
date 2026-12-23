"use client"

import { useEffect, useRef } from "react"

// "We do all of it", read one letter at a time. The screen holds still while scrolling
// lights the letters up, and each line ends with something popping in.
// CSS sticky does the holding, GSAP's ScrollTrigger does the lighting.

const LINES: { text: string; pops: string[] }[] = [
  { text: "We do all of it.", pops: ["🙌"] },
  { text: "Professional designers and developers,", pops: ["🎨", "💻"] },
  { text: "with AI for speed,", pops: ["⚡"] },
  { text: "and a person you can talk to the whole way.", pops: ["💬"] },
]

const DIM = 0.2

export default function OurPromise() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const letters = [...el.querySelectorAll<HTMLElement>("[data-letter]")]
    const pops = [...el.querySelectorAll<HTMLElement>("[data-pop]")]
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const n of letters) n.style.opacity = "1"
      for (const n of pops) Object.assign(n.style, { transform: "none", width: "1.15em", marginLeft: "0.14em" })
      return
    }

    let gone = false
    let cleanUp = () => {}
    // Loaded separately so the opening of the page doesn't wait for it.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (gone) return
      gsap.registerPlugin(ScrollTrigger)
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.4 },
        })
        const cues: { at: number; pop: gsap.core.Tween; shown: boolean }[] = []
        el.querySelectorAll("[data-line]").forEach((line) => {
          tl.to(line.querySelectorAll("[data-letter]"), { opacity: 1, duration: 2, stagger: 1 })
          const at = tl.duration()
          line.querySelectorAll("[data-pop]").forEach((p, k) => {
            const pop = gsap.fromTo(
              p,
              { scale: 0, rotation: -50, width: 0, marginLeft: 0 },
              { scale: 1, rotation: 0, width: "1.15em", marginLeft: "0.14em", duration: 0.6, ease: "back.out(2.6)", paused: true },
            )
            cues.push({ at: at + k * 3, pop, shown: false })
          })
          tl.to({}, { duration: 5 }) // a beat between lines
        })
        tl.to({}, { duration: 8 })
        // The pops run on their own clock, so one never freezes half open.
        tl.eventCallback("onUpdate", () => {
          for (const c of cues) {
            const show = tl.time() >= c.at
            if (show === c.shown) continue
            c.shown = show
            if (show) c.pop.timeScale(1).play()
            else c.pop.timeScale(2).reverse()
          }
        })
      }, el)
      cleanUp = () => ctx.revert()
    })
    return () => {
      gone = true
      cleanUp()
    }
  }, [])

  return (
    <section ref={root} className="relative h-[230svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center px-5 motion-reduce:h-auto motion-reduce:py-28">
        <h2 className="text-center text-[clamp(1.75rem,3.7vw,5.6rem)] font-medium leading-[1.16] text-[#EAEFFF]">
          <span className="sr-only">{LINES.map((l) => l.text).join(" ")}</span>
          {LINES.map((line) => (
            <span key={line.text} data-line aria-hidden="true" className="mt-[0.35em] block first-of-type:mt-0">
              {line.text.split(" ").map((word, w) => (
                <span key={w}>
                  <span className="inline-block whitespace-nowrap">
                    {[...word].map((c, i) => (
                      <span key={i} data-letter style={{ opacity: DIM }}>
                        {c}
                      </span>
                    ))}
                  </span>{" "}
                </span>
              ))}
              <span className="inline-block whitespace-nowrap">
                {line.pops.map((p) => (
                  <span
                    key={p}
                    data-pop
                    // No width until it pops, so the line stays centred while it waits.
                    style={{ transform: "scale(0)", width: 0 }}
                    className="inline-block font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif] tracking-normal"
                  >
                    {p}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h2>
      </div>
    </section>
  )
}
