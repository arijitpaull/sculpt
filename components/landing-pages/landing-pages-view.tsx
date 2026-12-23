"use client"

import { useCallback, useState } from "react"
import MarqueeDivider from "@/components/marquee-divider"
import Navbar from "@/components/navbar"
import BookingModal from "./booking-modal"
import Hero from "./hero"
import { Chores, Close, Price, Questions, Week } from "./sections"
import OurPromise from "./promise"
import { BookingContext } from "./shared"
import Showcase from "./showcase"

export default function LandingPagesView() {
  const [booking, setBooking] = useState<{ open: boolean; liked?: string }>({ open: false })
  const book = useCallback((liked?: string) => setBooking({ open: true, liked }), [])
  const close = useCallback(() => setBooking((b) => ({ ...b, open: false })), [])

  return (
    <BookingContext.Provider value={book}>
      <Navbar onLetsBuildClick={() => book()} />
      <main>
        <Hero />
        <section id="examples">
          <MarqueeDivider word="WEBSITES" className="py-10" />
          <div className="-mt-4 px-6 pb-10 text-center">
            <h2 className="text-3xl font-medium text-[#EAEFFF]/50">Landing page examples, designed and built by us.</h2>
            <p className="mx-auto mt-3 max-w-2xl text-balance text-lg text-[#EAEFFF]/50">
              These are sample sites we made to show what yours could do. Open one and watch it move.
            </p>
          </div>
          <Showcase />
        </section>
        <Chores />
        <OurPromise />
        <Week />
        <Price />
        <Questions />
      </main>
      <Close />
      {/* iPhone Safari paints its bottom bar in the colour of whatever sticks to the bottom of the
          screen, and kept the green of the last sample site. This strip is what it finds instead. */}
      <div aria-hidden="true" className="fixed inset-x-0 bottom-0 z-40 h-1 bg-[#101010] md:hidden" />
      <BookingModal open={booking.open} liked={booking.liked} onClose={close} />
    </BookingContext.Provider>
  )
}
