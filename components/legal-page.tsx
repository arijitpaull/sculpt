import Link from "next/link"
import Image from "next/image"
import SantaCap from "@/components/winter/santa-cap"
import type { ReactNode } from "react"

// Shared shell for /privacy-policy and /terms-and-conditions.
export const LEGAL_UPDATED = "24 November 2026"

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-[#252525] pt-10 mt-10 first:border-t-0 first:pt-0 first:mt-0">
      <h2 className="text-xl md:text-2xl font-medium text-[#EAEFFF] mb-5">{title}</h2>
      <div className="space-y-4 text-[#EAEFFF]/70 leading-relaxed [&_a]:text-[#EAEFFF] [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-medium [&_strong]:text-[#EAEFFF] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}

export default function LegalPage({
  eyebrow,
  title,
  intro,
  updated = LEGAL_UPDATED,
  children,
}: {
  eyebrow: string
  title: string
  intro: ReactNode
  updated?: string
  children: ReactNode
}) {
  return (
    <main className="min-h-screen bg-[#101010] text-[#EAEFFF]">
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-4 flex items-center justify-between">
        <Link href="/" className="relative flex items-center">
          <SantaCap left={8.9} top={8.1} size={17.7} />
          <Image src="/images/sculpt_logo_full.webp" alt="SCULPT" width={120} height={32} priority />
        </Link>
        <Link href="/" className="text-sm text-[#EAEFFF]/60 hover:text-[#EAEFFF] transition-colors">
          Back to site
        </Link>
      </header>

      <article className="max-w-3xl mx-auto px-6 pt-8 pb-24">
        <p className="text-sm text-[#EAEFFF]/50 mb-3">{eyebrow}</p>
        <h1 className="text-3xl md:text-5xl font-medium mb-4">{title}</h1>
        <p className="text-sm text-[#EAEFFF]/50 mb-8">Last updated {updated}</p>
        <div className="text-lg text-[#EAEFFF]/80 leading-relaxed mb-14 max-w-2xl">{intro}</div>

        {children}
      </article>

      <footer className="border-t border-[#252525]">
        <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between text-sm text-[#EAEFFF]/50">
          <p>© {new Date().getFullYear()} SCULPT. All rights reserved.</p>
          <nav className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-[#EAEFFF] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="hover:text-[#EAEFFF] transition-colors">
              Terms & Conditions
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  )
}
