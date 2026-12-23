"use client";

import {
  animate,
  easeInOut,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
  type Transition,
} from "framer-motion";
import { SiOpenai, SiClaude, SiGooglegemini } from "react-icons/si";
import { useEffect, useId, type ComponentType, type ReactNode } from "react";

// Looping line illustrations for the services rows. Theme colours only.
// Each one is a short story on a timeline from 0 to 1 that repeats forever.

const FG = "#EAEFFF";
const SURF = "#151515";
const LINE = "#2a2a2a";

type Key = [number, number | string];

// seq(5, { opacity: [[0, 0], [0.1, 1], [1, 1]] }) → props for a looping motion element.
function seq(D: number, props: Record<string, Key[]>) {
  const initial: Record<string, number | string> = {};
  const animate: Record<string, (number | string)[]> = {};
  const transition: Record<string, Transition> = {};
  for (const [p, keys] of Object.entries(props)) {
    initial[p] = keys[0][1];
    animate[p] = keys.map((k) => k[1]);
    transition[p] = { duration: D, times: keys.map((k) => k[0]), repeat: Infinity, ease: "easeInOut" };
  }
  return {
    initial: initial as TargetAndTransition,
    animate: animate as TargetAndTransition,
    transition: transition as Transition,
  };
}

// Visible from `a` to `b` within the loop, with a short fade at both ends.
const show = (a: number, b: number, f = 0.03): Key[] => [
  [0, 0],
  [a, 0],
  [Math.min(a + f, b), 1],
  [b, 1],
  [Math.min(b + f, 1), 0],
  [1, 0],
];

function Stage({ children, viewBox = "0 0 400 300" }: { children: ReactNode; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} className="h-full w-full" fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

const SPARKLE = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} L${cx + r * 0.25} ${cy - r * 0.25} L${cx + r} ${cy} L${cx + r * 0.25} ${cy + r * 0.25} L${cx} ${cy + r} L${cx - r * 0.25} ${cy + r * 0.25} L${cx - r} ${cy} L${cx - r * 0.25} ${cy - r * 0.25} Z`;

// ── AI Integrations: model logos merge into a laptop, which grows and starts chatting ──
// Drawn in the same frame as the SaaS laptop. The laptop starts small so the logos fit
// above it. The logos drop into the screen, the screen goes white, the laptop grows to the
// full SaaS-laptop size and the white turns into a chat. At the end the laptop shrinks back
// first, and only then do the logos come back.
//
// Every part runs off one shared clock (0 → 1, repeating), so the pieces can never drift
// out of step with each other over many loops.

const MODELS = [
  { Icon: SiOpenai, x: 106, y: 60 },
  { Icon: SiClaude, x: 200, y: 48 },
  { Icon: SiGooglegemini, x: 294, y: 60 },
];
const SMALL = 0.62; // laptop size while the logos are above it
// Centre of the small laptop's screen: the laptop shrinks towards its base at (200, 236).
const DROP_X = 200;
const DROP_Y = 236 - (236 - 120) * SMALL;

// The timeline, as fractions of one loop.
const T = {
  logosIn: 0.04, // logos start appearing (the laptop is already small)
  drop: [0.26, 0.36], // logos fall into the screen
  white: [0.31, 0.37], // the screen fills with white
  grow: [0.37, 0.47], // laptop grows to full size
  chat: 0.5, // chat appears under the white
  unwhite: [0.5, 0.57], // white fades away, revealing the chat
  chatOut: [0.84, 0.87], // chat fades
  shrink: [0.87, 0.95], // laptop shrinks back; nothing else happens until it is done
};

function useLoopClock(duration: number) {
  const t = useMotionValue(0);
  useEffect(() => {
    const controls = animate(t, [0, 1], { duration, ease: "linear", repeat: Infinity });
    return () => controls.stop();
  }, [t, duration]);
  return t;
}

type NumKey = [number, number];
function useKeys(t: MotionValue<number>, keys: NumKey[]) {
  return useTransform(
    t,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { ease: easeInOut },
  );
}

// Visible from a to b, fading over f at each end.
const on = (a: number, b: number, f = 0.03): NumKey[] => [
  [0, 0],
  [a, 0],
  [a + f, 1],
  [b, 1],
  [b + f, 0],
  [1, 0],
];

function ModelLogo({ t, Icon, x, y, i }: { t: MotionValue<number>; Icon: ComponentType<{ x: number; y: number; size: number; color: string }>; x: number; y: number; i: number }) {
  const a = T.logosIn + i * 0.03;
  const [d0, d1] = T.drop;
  const opacity = useKeys(t, [[0, 0], [a, 0], [a + 0.05, 1], [d1 - 0.05, 1], [d1, 0], [1, 0]]);
  const scale = useKeys(t, [[0, 0.6], [a, 0.6], [a + 0.05, 1], [d0, 1], [d1, 0.25], [1, 0.25]]);
  const dx = useKeys(t, [[0, 0], [d0, 0], [d1, DROP_X - x], [1, DROP_X - x]]);
  const dy = useKeys(t, [[0, 0], [0.16, -4], [d0, 0], [d1, DROP_Y - y], [1, DROP_Y - y]]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g style={{ x: dx, y: dy, scale, opacity }}>
        <circle r="22" fill={SURF} stroke={FG} strokeOpacity="0.2" />
        <Icon x={-11} y={-11} size={22} color={FG} />
      </motion.g>
    </g>
  );
}

function AnswerLine({ t, i, w }: { t: MotionValue<number>; i: number; w: number }) {
  const a = 0.71 + i * 0.035;
  const scaleX = useKeys(t, [[0, 0], [a, 0], [a + 0.04, 1], [1, 1]]);
  return (
    <motion.rect x="86" y={126 + i * 13} width={w} height="5" rx="2.5" fill={FG} fillOpacity="0.55"
      style={{ scaleX, originX: 0 }} />
  );
}

export function AIIntegrationArt() {
  const t = useLoopClock(6.5);
  const [c0, c1] = T.chatOut;

  const laptopScale = useKeys(t, [[0, SMALL], [T.grow[0], SMALL], [T.grow[1], 1], [T.shrink[0], 1], [T.shrink[1], SMALL], [1, SMALL]]);
  const white = useKeys(t, [[0, 0], [T.white[0], 0], [T.white[1], 1], [T.unwhite[0], 1], [T.unwhite[1], 0], [1, 0]]);
  const chat = useKeys(t, [[0, 0], [T.chat - 0.01, 0], [T.chat, 1], [c0, 1], [c1, 0], [1, 0]]);
  const askOpacity = useKeys(t, on(0.56, c0));
  const askY = useKeys(t, [[0, 6], [0.56, 6], [0.6, 0], [1, 0]]);
  const typing = useKeys(t, on(0.6, 0.67, 0.02));
  const answer = useKeys(t, on(0.68, c0));

  return (
    <Stage viewBox="20 20 360 222">
      {/* laptop: small at first, then grows to full size once the models are inside */}
      <motion.g style={{ scale: laptopScale, originX: 0.5, originY: 1 }}>
        <rect x="60" y="28" width="280" height="184" rx="10" fill={SURF} stroke={FG} strokeOpacity="0.35" />
        <path d="M40 220 H360 L374 236 H26 Z" stroke={FG} strokeOpacity="0.35" strokeLinejoin="round" />

        {/* the chat the models now power */}
        <motion.g style={{ opacity: chat }}>
          <circle cx="82" cy="50" r="11" fill={FG} fillOpacity="0.1" />
          <motion.path d={SPARKLE(82, 50, 7.5)} fill={FG}
            animate={{ rotate: [0, 90, 90], scale: [1, 0.8, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
          <rect x="100" y="44" width="56" height="5" rx="2.5" fill={FG} fillOpacity="0.5" />
          <rect x="100" y="54" width="34" height="4" rx="2" fill={FG} fillOpacity="0.2" />
          <line x1="72" y1="70" x2="328" y2="70" stroke={LINE} />

          {/* user asks */}
          <motion.rect x="226" y="82" width="100" height="22" rx="11" fill={FG} fillOpacity="0.85"
            style={{ opacity: askOpacity, y: askY }} />

          {/* typing */}
          <motion.g style={{ opacity: typing }}>
            <rect x="74" y="114" width="46" height="22" rx="11" fill={FG} fillOpacity="0.08" />
            {[0, 1, 2].map((i) => (
              <motion.circle key={i} cx={86 + i * 11} cy="125" r="3" fill={FG} fillOpacity="0.6"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }} />
            ))}
          </motion.g>

          {/* the answer, line by line */}
          <motion.g style={{ opacity: answer }}>
            <rect x="74" y="114" width="170" height="56" rx="12" fill={FG} fillOpacity="0.07" stroke={FG} strokeOpacity="0.1" />
            {[140, 120, 76].map((w, i) => (
              <AnswerLine key={i} t={t} i={i} w={w} />
            ))}
          </motion.g>

          {/* input */}
          <rect x="74" y="184" width="252" height="18" rx="9" stroke={FG} strokeOpacity="0.2" />
          <motion.line x1="86" y1="188" x2="86" y2="198" stroke={FG} strokeOpacity="0.6"
            animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
          <circle cx="316" cy="193" r="5.5" fill={FG} fillOpacity="0.7" />
        </motion.g>

        {/* the screen goes white as the models land, then turns into the chat */}
        <motion.rect x="60" y="28" width="280" height="184" rx="10" fill={FG} fillOpacity="0.92"
          style={{ opacity: white }} />
      </motion.g>

      {/* the models: float above, then drop into the screen */}
      {MODELS.map(({ Icon, x, y }, i) => (
        <ModelLogo key={i} t={t} Icon={Icon} x={x} y={y} i={i} />
      ))}
    </Stage>
  );
}

// ── Mobile Apps: a phone is drawn, apps appear, one opens ────────────────
export function MobileArt() {
  const D = 5;
  const icons = Array.from({ length: 12 }, (_, i) => ({ x: 153 + (i % 3) * 36, y: 54 + Math.floor(i / 3) * 40 }));
  const open = icons[4];
  return (
    <Stage viewBox="122 10 156 280">
      <motion.rect x="135" y="18" width="130" height="264" rx="24" stroke={FG} strokeOpacity="0.45"
        {...seq(D, { pathLength: [[0, 0], [0.16, 1], [0.9, 1], [1, 0]] })} />
      <motion.g {...seq(D, { opacity: show(0.12, 0.88) })}>
        <rect x="180" y="28" width="40" height="6" rx="3" fill={FG} fillOpacity="0.15" />
        <rect x="178" y="270" width="44" height="4" rx="2" fill={FG} fillOpacity="0.25" />
      </motion.g>

      {icons.map((c, i) => (
        <motion.rect key={i} x={c.x} y={c.y} width="26" height="26" rx="7" fill={FG}
          fillOpacity={0.1 + (i % 4) * 0.05} stroke={FG} strokeOpacity="0.12"
          {...seq(D, {
            scale: [[0, 0], [0.18 + i * 0.015, 0], [0.22 + i * 0.015, 1], [0.86, 1], [0.9, 0], [1, 0]],
          })} />
      ))}

      {/* the tapped app grows to fill the screen */}
      <motion.rect fill={FG}
        {...seq(D, {
          opacity: [[0, 0], [0.46, 0], [0.47, 1], [0.84, 1], [0.88, 0], [1, 0]],
          attrX: [[0, open.x], [0.48, open.x], [0.58, 143], [0.84, 143], [1, open.x]],
          attrY: [[0, open.y], [0.48, open.y], [0.58, 26], [0.84, 26], [1, open.y]],
          width: [[0, 26], [0.48, 26], [0.58, 114], [0.84, 114], [1, 26]],
          height: [[0, 26], [0.48, 26], [0.58, 248], [0.84, 248], [1, 26]],
          rx: [[0, 7], [0.48, 7], [0.58, 18], [0.84, 18], [1, 7]],
        })} />

      {/* the app's own screen */}
      <motion.g {...seq(D, { opacity: show(0.6, 0.84) })}>
        <rect x="155" y="44" width="50" height="7" rx="3.5" fill="#101010" fillOpacity="0.8" />
        <circle cx="240" cy="47" r="7" fill="#101010" fillOpacity="0.25" />
        <motion.rect x="155" y="64" width="90" height="64" rx="10" fill="#101010" fillOpacity="0.85"
          {...seq(D, { y: [[0, 10], [0.6, 10], [0.66, 0], [1, 0]] })} />
        {[0, 1, 2].map((i) => (
          <motion.g key={i} {...seq(D, { opacity: show(0.66 + i * 0.03, 0.84), y: [[0, 8], [0.66 + i * 0.03, 8], [0.7 + i * 0.03, 0], [1, 0]] })}>
            <circle cx="166" cy={150 + i * 30} r="10" fill="#101010" fillOpacity="0.2" />
            <rect x="182" y={145 + i * 30} width="60" height="5" rx="2.5" fill="#101010" fillOpacity="0.6" />
            <rect x="182" y={154 + i * 30} width="38" height="4" rx="2" fill="#101010" fillOpacity="0.3" />
          </motion.g>
        ))}
        <rect x="155" y="242" width="90" height="22" rx="11" fill="#101010" fillOpacity="0.85" />
      </motion.g>
    </Stage>
  );
}

// ── SaaS Platforms: a dashboard assembles inside a laptop ────────────────
export function SaasArt() {
  const D = 5;
  const bars = [28, 44, 36, 58, 48, 68];
  return (
    <Stage viewBox="20 20 360 222">
      <motion.rect x="60" y="28" width="280" height="184" rx="10" fill={SURF} stroke={FG} strokeOpacity="0.35"
        {...seq(D, { pathLength: [[0, 0], [0.12, 1], [1, 1]] })} />
      <path d="M40 220 H360 L374 236 H26 Z" stroke={FG} strokeOpacity="0.35" strokeLinejoin="round" />

      <motion.g {...seq(D, { opacity: show(0.12, 0.88, 0.05) })}>
        {/* sidebar */}
        <motion.g {...seq(D, { x: [[0, -16], [0.12, -16], [0.2, 0], [1, 0]] })}>
          <rect x="70" y="38" width="48" height="164" rx="6" fill={FG} fillOpacity="0.06" />
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.rect key={i} x="78" y={56 + i * 16} width={i === 0 ? 32 : 26} height="5" rx="2.5" fill={FG}
              fillOpacity={i === 0 ? 0.7 : 0.25}
              {...seq(D, { opacity: show(0.18 + i * 0.015, 0.88) })} />
          ))}
        </motion.g>
        {/* top bar */}
        <motion.g {...seq(D, { opacity: show(0.2, 0.88), y: [[0, -10], [0.2, -10], [0.26, 0], [1, 0]] })}>
          <rect x="124" y="38" width="206" height="20" rx="5" fill={FG} fillOpacity="0.06" />
          <rect x="132" y="45" width="60" height="6" rx="3" fill={FG} fillOpacity="0.2" />
          <circle cx="320" cy="48" r="5" fill={FG} fillOpacity="0.35" />
        </motion.g>
        {/* KPI cards */}
        {[124, 194, 264].map((x, i) => (
          <motion.g key={x} {...seq(D, { opacity: show(0.28 + i * 0.03, 0.88), scale: [[0, 0.85], [0.28 + i * 0.03, 0.85], [0.33 + i * 0.03, 1], [1, 1]] })}>
            <rect x={x} y="64" width="64" height="40" rx="6" fill={FG} fillOpacity="0.07" stroke={FG} strokeOpacity="0.1" />
            <rect x={x + 8} y="73" width="24" height="4" rx="2" fill={FG} fillOpacity="0.3" />
            <rect x={x + 8} y="84" width={30 + i * 6} height="9" rx="3" fill={FG} fillOpacity="0.7" />
          </motion.g>
        ))}
        {/* chart */}
        <motion.rect x="124" y="110" width="132" height="92" rx="6" fill={FG} fillOpacity="0.05"
          {...seq(D, { opacity: show(0.38, 0.88) })} />
        {bars.map((h, i) => (
          <motion.rect key={i} x={135 + i * 19} y={194 - h} width="11" height={h} rx="3" fill={FG}
            fillOpacity={i === bars.length - 1 ? 0.8 : 0.35} style={{ originY: 1 }}
            {...seq(D, { scaleY: [[0, 0], [0.42 + i * 0.025, 0], [0.48 + i * 0.025, 1], [0.86, 1], [0.9, 0], [1, 0]] })} />
        ))}
        {/* list */}
        <motion.rect x="262" y="110" width="68" height="92" rx="6" fill={FG} fillOpacity="0.05"
          {...seq(D, { opacity: show(0.4, 0.88) })} />
        {[0, 1, 2, 3].map((i) => (
          <motion.g key={i} {...seq(D, { opacity: show(0.52 + i * 0.03, 0.88) })}>
            <circle cx="274" cy={126 + i * 19} r="5" fill={FG} fillOpacity="0.25" />
            <rect x="284" y={124 + i * 19} width={36 - (i % 2) * 10} height="4" rx="2" fill={FG} fillOpacity="0.4" />
          </motion.g>
        ))}
        {/* a cursor checks the numbers */}
        <motion.path d="M0 0 L0 14 L4 10 L7 17 L9.5 16 L6.5 9 L12 9 Z" fill={FG} stroke="#101010" strokeWidth="1"
          {...seq(D, {
            opacity: show(0.6, 0.86),
            x: [[0, 300], [0.6, 300], [0.7, 250], [0.78, 250], [0.86, 300], [1, 300]],
            y: [[0, 190], [0.6, 190], [0.7, 128], [0.78, 128], [0.86, 80], [1, 80]],
          })} />
      </motion.g>
    </Stage>
  );
}

// ── Landing Pages: a page builds, scrolls, and a visitor books a call ─────
export function LandingArt() {
  const D = 6;
  const clipId = `svc-page-${useId().replace(/:/g, "")}`;
  return (
    <Stage viewBox="40 20 320 230">
      <rect x="50" y="28" width="300" height="214" rx="12" fill={SURF} stroke={FG} strokeOpacity="0.3" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={66 + i * 11} cy="41" r="3" fill={FG} fillOpacity="0.25" />
      ))}
      <clipPath id={clipId}>
        <rect x="51" y="53" width="298" height="188" rx="6" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <motion.g {...seq(D, { opacity: show(0.02, 0.92, 0.04), y: [[0, 0], [0.34, 0], [0.5, -150], [1, -150]] })}>
          {/* headline, line by line */}
          {[150, 112].map((w, i) => (
            <motion.rect key={w} x={200 - w / 2} y={72 + i * 19} width={w} height="12" rx="4" fill={FG} fillOpacity="0.8"
              {...seq(D, { scaleX: [[0, 0], [0.05 + i * 0.04, 0], [0.12 + i * 0.04, 1], [1, 1]] })} />
          ))}
          {/* the picture rises in */}
          <motion.g {...seq(D, { y: [[0, 90], [0.14, 90], [0.26, 0], [1, 0]] })}>
            <rect x="96" y="120" width="208" height="104" rx="8" fill={FG} fillOpacity="0.1" stroke={FG} strokeOpacity="0.12" />
            <path d="M96 206 L150 158 L186 190 L224 148 L304 212 V216 a8 8 0 0 1 -8 8 H104 a8 8 0 0 1 -8 -8 Z" fill={FG} fillOpacity="0.22" />
            <circle cx="264" cy="146" r="9" fill={FG} fillOpacity="0.4" />
          </motion.g>
          {/* further down the page: three points and the button */}
          {[82, 164, 246].map((x, i) => (
            <motion.g key={x} {...seq(D, { opacity: [[0, 0], [0.42 + i * 0.03, 0], [0.48 + i * 0.03, 1], [1, 1]] })}>
              <rect x={x} y="250" width="72" height="50" rx="7" fill={FG} fillOpacity="0.08" stroke={FG} strokeOpacity="0.1" />
              <rect x={x + 9} y="262" width="30" height="6" rx="3" fill={FG} fillOpacity="0.6" />
              <rect x={x + 9} y="276" width="50" height="4" rx="2" fill={FG} fillOpacity="0.25" />
              <rect x={x + 9} y="285" width="40" height="4" rx="2" fill={FG} fillOpacity="0.25" />
            </motion.g>
          ))}
          <motion.g {...seq(D, { scale: [[0, 1], [0.66, 1], [0.685, 0.93], [0.72, 1], [1, 1]] })}>
            <rect x="142" y="324" width="116" height="32" rx="16" fill={FG} />
            <rect x="172" y="337" width="56" height="6" rx="3" fill="#101010" />
          </motion.g>
          {/* booked */}
          <motion.g {...seq(D, { opacity: [[0, 0], [0.71, 0], [0.75, 1], [1, 1]], scale: [[0, 0.7], [0.71, 0.7], [0.77, 1], [1, 1]] })}>
            <rect x="142" y="324" width="116" height="32" rx="16" fill="#101010" stroke={FG} strokeWidth="1.5" />
            <motion.path d="M191 340 l7 7 l13 -14" stroke={FG} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              {...seq(D, { pathLength: [[0, 0], [0.75, 0], [0.81, 1], [1, 1]] })} />
          </motion.g>
        </motion.g>
      </g>
      <motion.path d="M0 0 L0 14 L4 10 L7 17 L9.5 16 L6.5 9 L12 9 Z" fill={FG} stroke="#101010" strokeWidth="1"
        {...seq(D, {
          opacity: show(0.54, 0.88),
          x: [[0, 310], [0.54, 310], [0.65, 224], [0.76, 224], [0.88, 290], [1, 290]],
          y: [[0, 224], [0.54, 224], [0.65, 190], [0.76, 190], [0.88, 224], [1, 224]],
        })} />
    </Stage>
  );
}

// ── Maintenance: monitored, patched, released ────────────────────────────
export function MaintenanceArt() {
  const D = 4.5;
  const clipId = `svc-beat-${useId().replace(/:/g, "")}`;
  const beat = "l20 0 l6 -18 l8 34 l6 -24 l5 8 l45 0";
  return (
    <Stage viewBox="44 20 312 260">
      <rect x="50" y="26" width="300" height="248" rx="14" fill={SURF} stroke={FG} strokeOpacity="0.2" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={68 + i * 12} cy="44" r="3" fill={FG} fillOpacity="0.2" />
      ))}
      <motion.text x="332" y="48" textAnchor="end" fontSize="12" fill={FG} fillOpacity="0.6"
        {...seq(D, { opacity: [[0, 1], [0.84, 1], [0.86, 0], [0.99, 0], [1, 1]] })}>v2.4.0</motion.text>
      <motion.text x="332" y="48" textAnchor="end" fontSize="12" fill={FG}
        {...seq(D, { opacity: [[0, 0], [0.86, 0], [0.88, 1], [0.98, 1], [1, 0]] })}>v2.4.1</motion.text>

      {/* heartbeat */}
      <clipPath id={clipId}>
        <rect x="66" y="66" width="268" height="54" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <motion.path d={`M66 96 ${beat} ${beat} ${beat} ${beat} ${beat} ${beat}`} stroke={FG} strokeOpacity="0.75"
          strokeWidth="1.5" strokeLinejoin="round"
          animate={{ x: [0, -90] }} transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }} />
      </g>
      <line x1="66" y1="126" x2="334" y2="126" stroke={LINE} />
      <text x="66" y="146" fontSize="12" fill={FG} fillOpacity="0.55">99.98% uptime</text>

      {/* checks */}
      {[120, 96, 140].map((w, i) => (
        <g key={i}>
          <circle cx="74" cy={170 + i * 26} r="8" stroke={FG} strokeOpacity="0.3" />
          <motion.path d={`M70 ${170 + i * 26} l3 3 l6 -6`} stroke={FG} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
            {...seq(D, { pathLength: [[0, 0], [0.12 + i * 0.14, 0], [0.18 + i * 0.14, 1], [0.92, 1], [0.97, 0], [1, 0]] })} />
          <rect x="92" y={167 + i * 26} width={w} height="6" rx="3" fill={FG} fillOpacity="0.22" />
        </g>
      ))}

      {/* release rolling out */}
      <rect x="66" y="250" width="268" height="6" rx="3" fill={FG} fillOpacity="0.08" />
      <motion.rect x="66" y="250" width="268" height="6" rx="3" fill={FG} fillOpacity="0.7" style={{ originX: 0 }}
        {...seq(D, { scaleX: [[0, 0], [0.5, 0], [0.84, 1], [0.94, 1], [0.98, 0], [1, 0]] })} />
    </Stage>
  );
}

// ── Marketing: growth that people can see ────────────────────────────────
export function MarketingArt() {
  const D = 4.5;
  const chips = [
    { x: 168, y: 186, label: "+128", at: 0.26 },
    { x: 262, y: 124, label: "+1.2k", at: 0.42 },
    { x: 336, y: 58, label: "+3.4k", at: 0.58 },
  ];
  return (
    <Stage viewBox="50 0 316 246">
      {[100, 150, 200].map((y) => (
        <line key={y} x1="60" y1={y} x2="340" y2={y} stroke={LINE} strokeDasharray="2 6" />
      ))}
      <line x1="60" y1="240" x2="340" y2="240" stroke={FG} strokeOpacity="0.25" />
      {[30, 42, 38, 56, 64, 82, 104].map((h, i) => (
        <motion.rect key={i} x={76 + i * 38} y={240 - h} width="20" height={h} rx="4" fill={FG} fillOpacity="0.07"
          style={{ originY: 1 }}
          {...seq(D, { scaleY: [[0, 0], [0.02 + i * 0.03, 0], [0.1 + i * 0.03, 1], [0.9, 1], [0.96, 0], [1, 0]] })} />
      ))}
      <motion.path d="M60 226 C110 222 130 200 168 190 S236 150 262 128 S318 72 340 56"
        stroke={FG} strokeWidth="2" strokeLinecap="round"
        {...seq(D, { pathLength: [[0, 0], [0.06, 0], [0.6, 1], [0.9, 1], [0.96, 0], [1, 0]] })} />
      <motion.circle cx="340" cy="56" r="5" fill={FG} {...seq(D, { opacity: show(0.6, 0.9) })} />
      <motion.circle cx="340" cy="56" r="5" stroke={FG}
        {...seq(D, { opacity: [[0, 0], [0.6, 0], [0.62, 0.8], [0.8, 0], [1, 0]], scale: [[0, 1], [0.6, 1], [0.8, 3], [1, 3]] })} />
      {chips.map((c) => (
        <motion.g key={c.label}
          {...seq(D, { opacity: show(c.at, c.at + 0.22, 0.04), y: [[0, 0], [c.at, 0], [c.at + 0.26, -18], [1, -18]] })}>
          <rect x={c.x - 22} y={c.y - 34} width="44" height="20" rx="10" fill={FG} />
          <text x={c.x} y={c.y - 20} textAnchor="middle" fontSize="11" fontWeight="500" fill="#101010">{c.label}</text>
        </motion.g>
      ))}
    </Stage>
  );
}
