"use client"

import { useCallback, useEffect, useState } from "react"
import type { Chat } from "./chat"

/** Opens the assistant from anywhere on the page. */
export function AskButton() {
  return (
    <button type="button" className="pill" onClick={() => dispatchEvent(new Event("ask"))}>
      <span className="roll" data-t="Ask something else">
        <span>Ask something else</span>
      </span>
    </button>
  )
}

/** Holds the place of the chat, whose code is fetched once the page is quiet or on the first question. */
export function Assistant() {
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState<{ Chat: typeof Chat }>()

  useEffect(() => {
    const load = () => import("./chat").then(setPanel)
    const show = () => {
      setOpen(true)
      // Without a connection the contact form still answers.
      load().catch(() => (location.hash = "#contact"))
    }
    const early = setTimeout(() => load().catch(() => {}), 5000)
    addEventListener("ask", show)
    return () => {
      clearTimeout(early)
      removeEventListener("ask", show)
    }
  }, [])

  const close = useCallback(() => setOpen(false), [])
  return panel && <panel.Chat open={open} close={close} />
}
