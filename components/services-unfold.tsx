"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { projects as allProjects } from "@/data/projects";
import {
  AIIntegrationArt,
  MobileArt,
  SaasArt,
  LandingArt,
  MaintenanceArt,
  MarketingArt,
} from "@/components/service-illustrations";

// Services that unfold on scroll, after the Graphic Hunters services section.
//
// Desktop: every card after the first starts folded up behind the first one
// (card n sits n cards higher, tilted -5deg x n around its top-right corner) and
// swings down into place as you scroll, tied directly to the scroll position.
// A dark gradient on each card fades out as it lands. The list clips the folded
// cards, and earlier cards sit on top of later ones.
// Phones and tablets: a plain list of cards.

type Service = {
  title: string;
  pitch: string;
  tags: string[];
  art: ComponentType;
  projects?: string[]; // project slugs from data/projects.ts
  comingSoon?: boolean;
  link?: { href: string; label: string }; // makes the whole card open that page
};

const SERVICES: Service[] = [
  {
    title: "AI Integrations",
    pitch:
      "LLMs, voice AI, RAG pipelines, and agents embedded into your product, not bolted on as an afterthought.",
    tags: ["OpenAI", "Claude", "Gemini", "Mistral", "ElevenLabs"],
    art: AIIntegrationArt,
    projects: ["charmify", "woque", "melodai"],
  },
  {
    title: "Mobile Apps",
    pitch: "Native-quality iOS & Android from a single Flutter or React Native codebase. Both stores, shipped in 30 days.",
    tags: ["Flutter", "React Native", "iOS", "Android", "Supabase"],
    art: MobileArt,
    projects: ["legacystep", "kaching"],
  },
  {
    title: "SaaS Platforms",
    pitch:
      "Auth, billing, multi-tenancy, everything a paying product needs before you acquire your first user.",
    tags: ["Next.js", "Supabase", "Auth", "Billing", "Dashboards"],
    art: SaasArt,
  },
  {
    title: "Landing Pages",
    pitch:
      "Animated landing pages and small business websites that turn visitors into customers. Live in 7 days, $700–$1,200.",
    tags: ["Custom design", "Scroll animation", "Call booking", "SEO"],
    art: LandingArt,
    link: { href: "/landing-pages", label: "See the websites" },
  },
  {
    title: "Maintenance",
    pitch:
      "Bug fixes, performance monitoring and new feature releases after launch, from $250/month with your first month free.",
    tags: ["Bug fixes", "Monitoring", "Feature releases", "Store updates"],
    art: MaintenanceArt,
  },
  {
    title: "Marketing",
    pitch:
      "Once your product is live, we help people find it: launch campaigns, App Store optimisation, social content and ads, measured in installs and revenue.",
    tags: ["Launch campaigns", "App Store optimisation", "Social content", "Ads"],
    art: MarketingArt,
    comingSoon: true,
  },
];

const num = (i: number) => String(i + 1).padStart(2, "0");
const quadOut = (t: number) => 1 - (1 - t) * (1 - t);

function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

// ── Project preview that follows the cursor ─────────────────────────────────
// Pointing at a project name shows its thumbnail beside the cursor. It follows the
// cursor and stays while you are near that name; it goes once you move further away
// than LEAVE_DISTANCE, or switches when you point at another name.

type Preview = { slug: string; image: string; el: HTMLElement; x: number; y: number };
const PreviewContext = createContext<((p: Preview) => void) | null>(null);
const LEAVE_DISTANCE = 110;

function ProjectPreview({ preview, onLeave }: { preview: Preview | null; onLeave: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 380, damping: 34, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 380, damping: 34, mass: 0.6 });
  const shown = useRef(false);

  useEffect(() => {
    if (!preview) {
      shown.current = false;
      return;
    }
    const place = (cx: number, cy: number, jump: boolean) => {
      const w = Math.min(260, Math.max(150, window.innerWidth * 0.12));
      const h = w * (1300 / 1032);
      // to the right of the cursor, or to the left when there is no room
      const nx = cx + 28 + w > window.innerWidth - 12 ? cx - 28 - w : cx + 28;
      const ny = Math.min(Math.max(cy - h / 2, 12), window.innerHeight - h - 12);
      x.set(nx);
      y.set(ny);
      if (jump) {
        sx.jump(nx);
        sy.jump(ny);
      }
    };
    const onMove = (e: MouseEvent) => {
      const r = preview.el.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) > LEAVE_DISTANCE) {
        onLeave();
        return;
      }
      place(e.clientX, e.clientY, !shown.current);
      shown.current = true;
    };
    // Place it at the cursor straight away, so it never flashes in from its old spot.
    place(preview.x, preview.y, !shown.current);
    shown.current = true;
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [preview, onLeave, x, y, sx, sy]);

  return createPortal(
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy, width: "clamp(150px, 12vw, 260px)" }}
      className="pointer-events-none fixed left-0 top-0 z-[70] aspect-[1032/1300]"
    >
      <AnimatePresence>
        {preview ? (
          <motion.img
            key={preview.slug}
            src={preview.image}
            alt=""
            initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0 h-full w-full rounded-2xl object-cover shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)]"
          />
        ) : null}
      </AnimatePresence>
    </motion.div>,
    document.body,
  );
}

// ── Pieces of a card ───────────────────────────────────────────────────────
// The service name brightens to white with a soft glow while its card is hovered.
// Only for a real mouse (hover + fine pointer): on touch screens a tap would leave the glow stuck on.
// Class names are written out in full so Tailwind can find them.
const GLOW =
  "transition-[color,text-shadow] duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#EAEFFF] [@media(hover:hover)_and_(pointer:fine)]:group-hover:[text-shadow:0_0_18px_rgba(234,239,255,0.55)]";

function ComingSoon() {
  return (
    <span className="inline-block whitespace-nowrap rounded-full border border-[#EAEFFF]/25 px-[0.8em] py-[0.25em] text-[clamp(12px,0.8vw,17px)] text-[#EAEFFF]/70">
      Coming soon
    </span>
  );
}

// Stretches over the whole card, so a click anywhere opens the service's own page.
const COVER =
  "after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-[#EAEFFF]";

function Title({ s }: { s: Service }) {
  return s.link ? (
    <Link href={s.link.href} className={COVER}>
      {s.title}
    </Link>
  ) : (
    <>{s.title}</>
  );
}

// Shows that the card opens something. Fills in while the card is hovered.
function OpenCue({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center gap-[0.6em] rounded-full border-2 border-[#EAEFFF] px-[1.2em] py-[0.55em] text-[clamp(14px,1vw,22px)] font-bold text-[#EAEFFF] transition-colors duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-[#EAEFFF] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[#101010]"
    >
      {label}
      <ArrowRight className="h-[1.1em] w-[1.1em] transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1" />
    </span>
  );
}

function ProjectLinks({ slugs }: { slugs?: string[] }) {
  const showPreview = useContext(PreviewContext);
  const items = (slugs ?? [])
    .map((slug) => allProjects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (!items.length) return null;

  return (
    <p className={`flex flex-wrap items-center gap-x-[0.35em] text-[clamp(14px,1vw,22px)] text-[#EAEFFF]/50`}>
      <span>See it in</span>
      {items.map((p, i) => (
        <span key={p.slug}>
          <Link
            href={`/projects/${p.slug}`}
            onMouseEnter={(e) =>
              showPreview?.({ slug: p.slug, image: p.image, el: e.currentTarget, x: e.clientX, y: e.clientY })
            }
            className="text-[#EAEFFF]/85 underline decoration-[#EAEFFF]/30 underline-offset-4 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#EAEFFF]"
          >
            {p.title}
          </Link>
          {i < items.length - 2 ? "," : i === items.length - 2 ? <span className="ml-[0.35em]">&amp;</span> : null}
        </span>
      ))}
      <span aria-hidden="true">→</span>
    </p>
  );
}

// Card look: a lighter surface than the page, no border, a soft dark shadow underneath.
const CARD =
  "group relative overflow-hidden rounded-[clamp(20px,1.5vw,34px)] bg-[#1a1a1a] shadow-[0_28px_60px_-18px_rgba(0,0,0,0.9),0_10px_24px_-12px_rgba(0,0,0,0.75)]";
// Same inner padding on every side of the text.
const PAD_X = "px-[clamp(20px,1.7vw,44px)]";
const PAD_Y = "py-[clamp(18px,1.5vw,38px)]";
// Desktop card height follows the screen height, so the deck stays about one screen
// tall (which is what lets the unfold play across the whole list, like Graphic Hunters).
const CARD_H = "lg:min-h-[clamp(190px,calc((100svh_-_120px)/4.2),380px)]";
// Space between cards. It is padding on the moving wrapper, so "-100%" covers card + gap.
const GAP = "pb-[clamp(10px,0.8vw,18px)]";

function Row({
  s,
  i,
  progress,
  desktop,
  playing,
}: {
  s: Service;
  i: number;
  progress: MotionValue<number>;
  desktop: boolean;
  playing: boolean;
}) {
  const y = useTransform(progress, [0, 1], [`${-100 * i}%`, "0%"], { ease: quadOut });
  const rotate = useTransform(progress, [0, 1], [-5 * i, 0], { ease: quadOut });
  const shade = useTransform(progress, [0, 0.75], [Math.min(0.15 * i, 0.6), 0]);
  const Art = s.art;

  return (
    <motion.div
      style={
        desktop && i > 0
          ? { y, rotate, transformOrigin: "100% 0%", zIndex: SERVICES.length - i }
          : { zIndex: SERVICES.length - i }
      }
      className={`relative ${GAP}`}
    >
      <article
        className={`${CARD} ${CARD_H} ${
          s.link ? "transition-colors duration-300 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#262626]" : ""
        }`}
      >
        {/* phones and tablets: illustration on top, then the words */}
        <div className="lg:hidden">
          <div className="aspect-[16/10] w-full px-6 pt-6">{playing && !desktop ? <Art /> : null}</div>
          <div className={`space-y-4 ${PAD_X} ${PAD_Y}`}>
            <div className="flex items-baseline gap-3">
              <span className="text-sm tabular-nums text-[#EAEFFF]/45">{num(i)}</span>
              <h3 className="text-[clamp(2rem,7vw,3rem)] font-medium leading-none text-[#EAEFFF]"><Title s={s} /></h3>
            </div>
            {s.comingSoon ? <ComingSoon /> : null}
            <p className="text-base leading-relaxed text-[#EAEFFF]/75 sm:text-lg">{s.pitch}</p>
            <ul className="flex flex-wrap gap-1.5">
              {s.tags.map((t) => (
                <li key={t} className="rounded-full border border-[#EAEFFF]/12 px-2.5 py-1 text-xs text-[#EAEFFF]/60">
                  {t}
                </li>
              ))}
            </ul>
            <ProjectLinks slugs={s.projects} />
            {s.link ? <OpenCue label={s.link.label} /> : null}
          </div>
        </div>

        {/* desktop: one row of columns, the illustration runs the full card height */}
        <div className={`hidden h-full grid-cols-12 gap-[clamp(16px,1.4vw,36px)] lg:grid ${PAD_X} ${CARD_H}`}>
          <span className={`col-span-1 ${PAD_Y} text-[clamp(14px,1vw,22px)] tabular-nums text-[#EAEFFF]/45`}>
            {num(i)}
          </span>
          <div className={`col-span-3 ${PAD_Y} flex flex-col items-start gap-[0.9vw]`}>
            <h3 className={`text-[clamp(2.25rem,2.9vw,5rem)] font-medium leading-[0.95] text-[#EAEFFF] ${GLOW}`}>
              <Title s={s} />
            </h3>
            {s.comingSoon ? <ComingSoon /> : null}
          </div>
          <ul className={`col-span-2 ${PAD_Y} space-y-[0.25em] text-[clamp(14px,1.05vw,24px)] text-[#EAEFFF]/55`}>
            {s.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className={`col-span-3 ${PAD_Y} flex flex-col gap-[clamp(12px,1vw,24px)]`}>
            <p className={`text-[clamp(16px,1.3vw,30px)] leading-[1.4] text-[#EAEFFF]/75`}>{s.pitch}</p>
            <div className="mt-auto">
              <ProjectLinks slugs={s.projects} />
              {s.link ? <OpenCue label={s.link.label} /> : null}
            </div>
          </div>
          <div className="relative col-span-3">
            {/* absolutely placed so the drawing fills the card instead of setting its height */}
            <div className="absolute inset-x-0 inset-y-[clamp(6px,0.5vw,12px)]">{playing && desktop ? <Art /> : null}</div>
          </div>
        </div>

        {/* shading on a folded card, gone once it lands */}
        {desktop && i > 0 ? (
          <motion.div
            aria-hidden="true"
            style={{ opacity: shade }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black to-transparent"
          />
        ) : null}
      </article>
    </motion.div>
  );
}

export default function ServicesSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const desktop = useMedia("(min-width: 1024px)");
  const finePointer = useMedia("(hover: hover) and (pointer: fine)");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const clearPreview = useRef(() => setPreview(null)).current;

  // Illustrations only run once the list is near the screen.
  const near = useInView(listRef, { margin: "300px 0px", once: true });

  // Graphic Hunters' window: starts when a quarter of the list is on screen and ends
  // just after its bottom edge comes in, so the unfold carries on to the last card.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["0.25 1", "1.125 1"],
  });

  return (
    <PreviewContext.Provider value={finePointer ? setPreview : null}>
      <section id="services" className="py-12 md:py-20">
        {/* clips the folded cards; the padding leaves room for the shadows */}
        <div ref={listRef} className="relative flex flex-col overflow-hidden px-4 pb-12 pt-2 md:px-8">
          {SERVICES.map((s, i) => (
            <Row key={s.title} s={s} i={i} progress={scrollYProgress} desktop={desktop} playing={near} />
          ))}
        </div>
      </section>
      {mounted && finePointer ? <ProjectPreview preview={preview} onLeave={clearPreview} /> : null}
    </PreviewContext.Provider>
  );
}
