"use client"

import { useEffect } from "react"

declare global {
  interface Window {
    __live?: boolean
  }
}

/** One observer for every element marked with data-r. */
export function Reveals() {
  useEffect(() => {
    window.__live = true
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Anything already above the screen is shown as well, after a jump to an anchor.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue
          entry.target.classList.add("on")
          seen.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    )
    document.querySelectorAll("[data-r]").forEach((element) => seen.observe(element))

    // A link to a closed row also opens it.
    const open = () => {
      const target = location.hash && document.getElementById(location.hash.slice(1))
      if (target instanceof HTMLDetailsElement) target.open = true
    }
    open()
    addEventListener("hashchange", open)

    return () => {
      seen.disconnect()
      removeEventListener("hashchange", open)
    }
  }, [])
  return null
}
