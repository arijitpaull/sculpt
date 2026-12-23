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
      <BookingModal open={booking.open} liked={booking.liked} onClose={close} />
    </BookingContext.Provider>
  )
}
