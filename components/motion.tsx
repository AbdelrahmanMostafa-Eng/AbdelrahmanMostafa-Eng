"use client"

import { useEffect, useState } from "react"
import type { Cursor } from "./cursor"

declare global {
  interface Window {
    __live?: boolean
  }
}

/**
 * The sand around the pointer, fetched only for a mouse. A laptop with a touchscreen may say that it has none, so
 * there the first move of a real one decides.
 */
export function Pointer() {
  const [late, setLate] = useState<{ Cursor: typeof Cursor }>()
  useEffect(() => {
    const root = document.documentElement.classList
    let asked = false
    let tries = 0
    const fetch = () => {
      asked = true
      root.add("mouse")
      // If the connection fails, a later move asks again.
      import("./cursor").then(
        (cursor) => {
          stop()
          setLate(cursor)
        },
        () => {
          if (++tries < 5) setTimeout(() => (asked = false), 2000)
        },
      )
    }
    const move = (event: PointerEvent) => {
      if (!asked && event.pointerType === "mouse") fetch()
    }
    const stop = () => removeEventListener("pointermove", move)
    addEventListener("pointermove", move, { passive: true })
    if (root.contains("mouse")) fetch()
    return stop
  }, [])
  return late && <late.Cursor />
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
      // A finger flicks past faster than a wheel turns, so there it starts at the very edge.
      { rootMargin: matchMedia("(hover: none)").matches ? "0px" : "0px 0px -8% 0px" },
    )
    document.querySelectorAll("[data-r]").forEach((element) => seen.observe(element))

    // A link to a closed row also opens it. The row above may close at the same time,
    // so both change at once, without an animation, before the page moves to the row.
    const open = (hash: string) => {
      const target = hash.length > 1 && document.getElementById(hash.slice(1))
      if (!(target instanceof HTMLDetailsElement) || target.open) return false
      const list = target.parentElement
      list?.classList.add("at-once")
      target.open = true
      target.getBoundingClientRect()
      requestAnimationFrame(() => list?.classList.remove("at-once"))
      return target
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]')
      if (link) open(link.getAttribute("href") ?? "")
    }
    const onHash = () => {
      const opened = open(location.hash)
      if (opened) opened.scrollIntoView()
    }
    onHash()
    addEventListener("click", onClick, true)
    addEventListener("hashchange", onHash)
    // Safari on phones shows a pressed button only on pages that listen for a touch.
    const touch = () => {}
    addEventListener("touchstart", touch, { passive: true })

    return () => {
      seen.disconnect()
      removeEventListener("click", onClick, true)
      removeEventListener("hashchange", onHash)
      removeEventListener("touchstart", touch)
    }
  }, [])
  return null
}
