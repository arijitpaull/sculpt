"use client"

import { useSyncExternalStore } from "react"

// The snow and the Santa caps show until the end of January 2027 (visitor's local time),
// then switch themselves off. To bring them back next winter, move this date.
const WINTER_ENDS = new Date(2027, 1, 1)

const never = () => () => {}

// False on the server and during hydration, so the prebuilt pages never disagree with the browser.
export function useWinter() {
  return useSyncExternalStore(never, () => new Date() < WINTER_ENDS, () => false)
}
