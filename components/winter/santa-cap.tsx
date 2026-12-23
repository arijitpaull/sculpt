"use client"

import { useId } from "react"
import { useWinter } from "./season"

// A Santa cap for the S in the logo. `left` and `top` are the middle of the S's top edge inside
// the nearest positioned parent, and `size` is how wide the S is, all in pixels.
export default function SantaCap({ left = 0, top = 0, size }: { left?: number; top?: number; size: number }) {
  const winter = useWinter()
  const id = useId()
  if (!winter) return null

  const u = (size * 1.22) / 84 // the fur band is 84 units wide in the drawing
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 122 92"
      width={122 * u}
      height={92 * u}
      className="pointer-events-none absolute max-w-none overflow-visible"
      style={{
        left: left - 52 * u,
        top: top - 70 * u,
        transform: "rotate(-7deg)",
        transformOrigin: `${52 * u}px ${72 * u}px`,
      }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#F0403C" />
          <stop offset="1" stopColor="#B3161D" />
        </linearGradient>
      </defs>
      <path d="M16 68C17 36 35 10 62 8c25-2 43 14 46 40l-9 3c-3-10-9-16-17-17 6 10 8 22 7 34Z" fill={`url(#${id})`} />
      <path d="M82 34c-9-4-19-3-27 3 12-1 21 4 27 14 3 5 4 11 4 17h3c1-12-1-24-7-34Z" fill="#8E0F17" opacity="0.55" />
      <rect x="8" y="60" width="88" height="23" rx="11.5" fill="#F7F9FF" />
      <path d="M14 76c18 5 58 5 77-1-3 5-7 8-12 8H20c-3 0-5-3-6-7Z" fill="#C3CDE6" />
      <circle cx="106" cy="54" r="12" fill="#F7F9FF" />
      <path d="M96 60c6 5 15 4 21-2-1 5-6 8-11 8s-8-2-10-6Z" fill="#C3CDE6" />
    </svg>
  )
}
