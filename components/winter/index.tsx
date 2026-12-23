"use client"

import dynamic from "next/dynamic"
import { useWinter } from "./season"

const Snowfall = dynamic(() => import("./snowfall"), { ssr: false })

// Mounted once in the root layout, so the snow carries on while people move between pages.
export default function Winter() {
  return useWinter() ? <Snowfall /> : null
}
