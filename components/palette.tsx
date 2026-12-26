"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { linkTo } from "@/lib/asset"
import { find, index, type Found } from "@/lib/find"
import { useLive } from "@/lib/live"
import { site } from "@/lib/site"
import { switchTheme } from "@/lib/theme"
import { useNetworks } from "./live"
import { Icon } from "./ui"

/** The search. The field keeps the focus; the arrow keys move through the list below it. */
export function Palette({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [at, setAt] = useState(0)
  const [copied, setCopied] = useState(false)
  const live = useLive()
  const networks = useNetworks()
  const entries = useMemo(() => index(live, networks), [live, networks])
  const results = find(entries, query)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" })
  }, [at, query])

  const choose = (entry: Found) => {
    if (entry.act === "theme") return switchTheme()
    if (entry.act === "copy") {
      navigator.clipboard.writeText(site.email).then(
        () => setCopied(true),
        () => location.assign(`mailto:${site.email}`),
      )
      return
    }
    dialog.current?.close()
    if (entry.ask) dispatchEvent(new CustomEvent("ask", { detail: entry.ask }))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step) setAt((at + step + results.length) % results.length)
    else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      list.current?.querySelectorAll<HTMLElement>("[role=option]")[at]?.click()
    } else return
    event.preventDefault()
  }

  return (
    <dialog
      ref={dialog}
      className="finder ink"
      aria-label="Search this site"
      onClose={close}
      // A click beside the window lands on the dialog itself.
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
    >
      <div className="window">
        <div className="seek">
          <Icon id="search" />
          <input
            type="text"
            role="combobox"
            aria-label="Search projects, sections and links"
            aria-expanded="true"
            aria-controls="found"
            aria-activedescendant={`found-${at}`}
            aria-autocomplete="list"
            placeholder="Search or ask"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={200}
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setAt(0)
              setCopied(false)
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="icon" aria-label="Close" onClick={() => dialog.current?.close()}>
            <Icon id="close" />
          </button>
        </div>
        <div ref={list} id="found" className="found" role="listbox" aria-label="Results">
          {results.map((entry, i) => {
            const shared = {
              id: `found-${i}`,
              role: "option",
              tabIndex: -1,
              "aria-selected": i === at,
              onPointerMove: () => i !== at && setAt(i),
              onClick: () => choose(entry),
              children: (
                <>
                  <span className="what">{entry.act === "copy" && copied ? "Copied" : entry.label}</span>
                  <span className="mono mut">{entry.hint}</span>
                </>
              ),
            }
            const key = `${entry.hint}-${entry.label}`
            if (!entry.href) return <div key={key} {...shared} />
            const href = linkTo(entry.href)
            const web = href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {}
            return <a key={key} href={href} {...web} {...shared} />
          })}
        </div>
        <p className="mono mut keys" aria-hidden="true">
          <span>↑↓ Move</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </p>
      </div>
    </dialog>
  )
}
