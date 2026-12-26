"use client"

import { useCallback, useEffect, useState } from "react"
import type { Palette } from "./palette"

/** Opens the search with Ctrl K or ⌘ K. Its code is fetched on the first use. */
export function Finder() {
  const [open, setOpen] = useState(false)
  const [late, setLate] = useState<{ Palette: typeof Palette }>()

  useEffect(() => {
    const show = () => {
      setOpen(true)
      import("./palette").then(setLate, () => setOpen(false))
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      event.preventDefault()
      show()
    }
    addEventListener("find", show)
    addEventListener("keydown", onKey)
    return () => {
      removeEventListener("find", show)
      removeEventListener("keydown", onKey)
    }
  }, [])

  const close = useCallback(() => setOpen(false), [])
  return open && late && <late.Palette close={close} />
}
