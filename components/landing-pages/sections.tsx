"use client"

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"
import { faqs, included, landingPrice } from "@/data/landing-pages"
import { siteConfig } from "@/data/site-config"
import { BookButton, H2, QuietLink, useMedia, WHATSAPP_URL, WRAP } from "./shared"

// ── What an AI website builder leaves you to do ─────────────────────────────
// The chores are crossed off one after another as they scroll up the screen.

const CHORES = [
  "Try five AI tools to find a good one",
  "Pay for credits, then pay for more",
  "Rewrite the prompt until it looks right",
  "Debug whatever the last prompt broke",
  "Work out where the buttons should go",
  "Connect the booking calendar",
  "Set up the domain, hosting and SEO",
]

function Chore({ text }: { text: string }) {
  const ref = useRef<HTMLLIElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.66", "start 0.5"] })
  const done = useTransform(scrollYProgress, (p) => (reduce ? 1 : p))
  // A background line instead of an overlay, so it also strikes text that wraps.
  const backgroundSize = useTransform(done, (p) => `${p * 100}% 0.06em`)
  const opacity = useTransform(done, [0, 1], [1, 0.4])
  return (
    <li ref={ref} className="flex gap-[0.75em] py-[0.5em]">
      <span aria-hidden="true" className="mt-[0.45em] h-[0.42em] w-[0.42em] shrink-0 rounded-full bg-[#FF4D45]" />
      <span>
        <motion.span
          style={{ backgroundSize, opacity }}
          className="bg-[linear-gradient(#EAEFFF,#EAEFFF)] bg-[position:0_56%] bg-no-repeat"
        >
          &ldquo;{text}&rdquo;
        </motion.span>
      </span>
    </li>
  )
}

export function Chores() {
  return (
    <section className={`${WRAP} pb-10 pt-28 md:pt-44`}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-[6vw]">
        <h2 className="text-balance text-[clamp(2rem,3.6vw,5.4rem)] font-medium leading-[1.06] text-[#EAEFFF]">
          An AI website builder still{" "}
          <span className="text-[#FF4D45] [text-shadow:0_0_0.7em_rgba(255,77,69,0.6)]">leaves the work to you...</span>
        </h2>
        <ul className="text-[clamp(1.2rem,1.75vw,2.7rem)] font-normal leading-[1.3] text-[#EAEFFF]">
          {CHORES.map((c) => (
            <Chore key={c} text={c} />
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── Seven days ──────────────────────────────────────────────────────────────

// `from` is how many days have passed when the step lights up.
const STEPS = [
  { title: "Kickoff call", when: "Day 1", from: 0, text: "Tell us about your business and show us a website you like. We agree the price together." },
  { title: "We build it", when: "Days 2 to 4", from: 1, text: "Designed around your brand and inspired by the site you picked, never a copy." },
  { title: "You change it", when: "Days 5 and 6", from: 4, text: "Five rounds of changes. Say what you want in plain words and a person does it." },
  { title: "It goes live", when: "Day 7", from: 6, text: "On your domain, ready for Google, with every booked call landing in your inbox." },
]

function Day({ d, days }: { d: number; days: MotionValue<number> }) {
  const scaleX = useTransform(days, [d, d + 1], [0, 1])
  const opacity = useTransform(days, [d, d + 0.5], [0.16, 1])
  return (
    <li className="flex-1">
      <span className="block h-[clamp(8px,0.8vw,18px)] overflow-hidden rounded-full">
        <motion.span style={{ scaleX }} className="block h-full origin-left rounded-full bg-[#EAEFFF]" />
      </span>
      <motion.span style={{ opacity }} className="mt-3 block text-[clamp(1.1rem,1.7vw,2.6rem)] font-medium tabular-nums leading-none">
        <span className="sr-only">Day </span>
        {d + 1}
      </motion.span>
    </li>
  )
}

function Step({ step, days }: { step: (typeof STEPS)[number]; days: MotionValue<number> }) {
  const opacity = useTransform(days, (v) => (step.from === 0 ? 1 : 0.1 + 0.9 * Math.min(1, Math.max(0, (v - step.from) / 0.5))))
  return (
    <motion.li style={{ opacity }}>
      <p className="text-[clamp(1rem,1.1vw,1.7rem)] text-[#EAEFFF]/65">{step.when}</p>
      <h3 className="mt-1 text-[clamp(1.4rem,1.9vw,3rem)] font-medium leading-tight">{step.title}</h3>
      <p className="mt-2 text-[clamp(1.05rem,1.2vw,1.85rem)] leading-[1.45] text-[#EAEFFF]/70">{step.text}</p>
    </motion.li>
  )
}

// On computers the screen holds still while the week plays out. On phones the steps are
// stacked, so they light up as they pass instead.
export function Week() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const wide = useMedia("(min-width: 1024px)")
  const { scrollYProgress } = useScroll({ target: ref, offset: wide ? ["start start", "end end"] : ["start 0.6", "end 0.85"] })
  const days = useTransform(scrollYProgress, (p) => (reduce ? 7 : Math.min(7, (p / 0.88) * 7)))
  return (
    <section ref={ref} className="relative pb-28 pt-16 lg:h-[250svh] lg:py-0 lg:motion-reduce:h-auto">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center">
        <div className={WRAP}>
          <h2 className="text-balance text-center text-[clamp(1.5rem,2.4vw,3.8rem)] font-medium leading-[1.1] text-[#EAEFFF] md:whitespace-nowrap">
            From a link <span aria-hidden="true">🔗</span> you like to a live website in 7 days.{" "}
            <span aria-hidden="true">⏰</span>
          </h2>
          <ol className="mt-10 flex gap-1.5 md:mt-[4vw] md:gap-3">
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <Day key={d} d={d} days={days} />
            ))}
          </ol>
          <ol className="mt-10 grid gap-8 md:mt-[3.5vw] md:grid-cols-2 lg:grid-cols-4 lg:gap-[2.5vw]">
            {STEPS.map((s) => (
              <Step key={s.title} step={s} days={days} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// ── Price, laid out like the quote you get after the call ───────────────────

export function Price() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 1", "start 0.35"] })
  const rotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -5, 0])
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 120, 0])

  return (
    <section id="price" className="overflow-hidden px-2 py-6 md:px-4">
      <motion.div
        ref={ref}
        style={{ rotate, y, transformOrigin: "100% 0%" }}
        className="rounded-[clamp(24px,2.2vw,48px)] bg-[#EAEFFF] px-5 py-12 text-[#101010] md:px-[4vw] md:py-[5vw]"
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-[6vw]">
          <div className="flex flex-col items-start">
            <h2 className="text-[clamp(2.25rem,4.4vw,6.5rem)] font-medium leading-[1.02] text-balance">
              One landing page price, agreed with a person.
            </h2>
            <p className="mt-6 max-w-[28em] text-[clamp(1.1rem,1.45vw,2.1rem)] leading-normal opacity-75">
              We talk, we settle on a number that works for both of us, and that number doesn&apos;t move.
            </p>
            <p className="mt-10 whitespace-nowrap text-[clamp(min(3rem,13.3vw),6vw,9.2rem)] font-bold leading-none tracking-[-0.01em] lg:mt-auto lg:pt-16">
              ${landingPrice.min}
              <span className="ml-[0.05em] mr-[0.1em]">–</span>${landingPrice.max.toLocaleString("en-US")}
            </p>
          </div>
          <div>
            <dl className="border-t-2 border-[#101010]">
              {included.map((l) => (
                <div key={l.item} className="flex items-baseline justify-between gap-6 border-b border-[#101010]/20 py-[clamp(12px,1.1vw,24px)]">
                  <dt className="text-[clamp(1.15rem,1.5vw,2.2rem)] font-medium">{l.item}</dt>
                  <dd className="text-[clamp(1.05rem,1.2vw,1.8rem)] text-right opacity-70">{l.note}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-6 border-b border-[#101010]/20 py-[clamp(12px,1.1vw,24px)]">
                <dt className="text-[clamp(1.15rem,1.5vw,2.2rem)] font-medium">Maintenance</dt>
                <dd className="text-right text-[clamp(1.05rem,1.2vw,1.8rem)] opacity-70">Optional, first month free</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-b-2 border-[#101010] py-[clamp(12px,1.1vw,24px)]">
                <dt className="text-[clamp(1.15rem,1.5vw,2.2rem)] font-bold">Hidden charges</dt>
                <dd className="text-[clamp(1.15rem,1.5vw,2.2rem)] font-bold">None</dd>
              </div>
            </dl>
            <p className="mt-6 max-w-[34em] text-balance text-[clamp(1.05rem,1.2vw,1.8rem)] leading-normal opacity-70">
              Want us to look after the website? Our maintenance plan runs for 1 year, and the first month is on us.
            </p>
            <BookButton solid className="mt-8">
              Get my price on a free call
            </BookButton>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

// ── Questions ───────────────────────────────────────────────────────────────

export function Questions() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section className={`${WRAP} grid gap-12 py-28 md:py-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-[6vw]`}>
      {/* Travels down beside the list as you scroll through the questions. */}
      <div className="lg:sticky lg:top-[32svh] lg:self-start">
        <h2 className={H2}>Before you book</h2>
        <p className="mt-5 max-w-[22em] text-[clamp(1.1rem,1.4vw,2.1rem)] leading-normal text-[#EAEFFF]/65">
          Price, timing and what happens after launch. Ask us anything else on the call.
        </p>
      </div>
      <div className="border-t border-[#EAEFFF]/20">
        {faqs.map((f, i) => {
          const on = open === i
          return (
            <div key={f.q} className="border-b border-[#EAEFFF]/20">
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={on}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(on ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-[clamp(18px,1.6vw,34px)] text-left text-[clamp(1.25rem,1.7vw,2.6rem)] font-medium leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAEFFF]"
                >
                  {f.q}
                  <Plus className={`h-[1em] w-[1em] shrink-0 transition-transform duration-500 ease-out ${on ? "rotate-45" : ""}`} aria-hidden="true" />
                </button>
              </h3>
              {/* Closed answers stay in the page, so search engines still read them. */}
              <div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                inert={!on}
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[40em] pb-8 text-[clamp(1.1rem,1.4vw,2.1rem)] leading-[1.5] text-[#EAEFFF]/70">{f.a}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ── Close, and the way back to the rest of SCULPT ───────────────────────────

export function Close() {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <h2 className="max-w-[11em] text-[clamp(2.75rem,7vw,10rem)] font-medium leading-[0.98] text-[#EAEFFF] text-balance">
          Seen a website you love? Send it to us.
        </h2>
        <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:gap-8 md:mt-14">
          <BookButton>Get a demo</BookButton>
          <QuietLink href={WHATSAPP_URL}>Or send the link on WhatsApp</QuietLink>
        </div>
      </section>

      <footer className="relative z-10 flex flex-col-reverse items-center gap-10 px-6 pb-10 text-center md:flex-row md:items-end md:justify-between md:px-8 md:text-left">
        <div className="text-sm font-medium text-[#101010]/80 md:text-[#EAEFFF]/80">
          <p>
            © {new Date().getFullYear()} {siteConfig.company.name} All rights reserved.
          </p>
          <nav className="mt-2 flex justify-center gap-5 md:justify-start">
            <Link href="/privacy-policy" className="underline-offset-4 hover:underline">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="underline-offset-4 hover:underline">Terms &amp; Conditions</Link>
          </nav>
        </div>
        <div className="md:text-right">
          <p className="text-2xl font-bold text-[#EAEFFF]/80 md:text-4xl">We also build apps, SaaS and AI products.</p>
          <Link
            href="/"
            className="mt-2 inline-block text-xl text-[#EAEFFF]/75 underline underline-offset-4 transition-colors duration-300 hover:text-[#EAEFFF] md:text-2xl"
          >
            See everything SCULPT does
          </Link>
        </div>
      </footer>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[1000px]" aria-hidden="true">
        <Image src="/images/footer_img.webp" alt="" fill sizes="100vw" className="object-cover object-bottom" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101010] to-transparent" />
      </div>
    </div>
  )
}
