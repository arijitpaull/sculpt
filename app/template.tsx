"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const prevPathname = useRef<string | null>(null)

  useEffect(() => {
    const prev = prevPathname.current
    const isInnerPage = (path?: string | null) =>
      Boolean(path?.startsWith("/projects/") || path === "/landing-pages")

    // Only scroll to top when navigating INTO a project or service page
    // When coming back from one, let the browser restore position
    if (isInnerPage(pathname) && !isInnerPage(prev)) {
      window.scrollTo(0, 0)
    }

    prevPathname.current = pathname
  }, [pathname])

  return <>{children}</>
}