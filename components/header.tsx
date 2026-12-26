"use client"

import { useEffect, useRef, useState } from "react"
import { asset } from "@/lib/asset"
import { nav, site } from "@/lib/site"
import { paintBars, switchTheme } from "@/lib/theme"
import { Clock } from "./live"
import { Icon } from "./ui"

function ThemeToggle() {
  useEffect(() => paintBars(), [])
  return (
    <button type="button" className="icon" aria-label="Switch between light and dark" onClick={switchTheme}>
      <span className="when-light">
        <Icon id="moon" />
      </span>
      <span className="when-dark">
        <Icon id="sun" />
      </span>
    </button>
  )
}

export function Header({ home = true }: { home?: boolean }) {
  const [tone, setTone] = useState("ink")
  const [active, setActive] = useState("")
  const menu = useRef<HTMLDialogElement>(null)
  const link = (hash: string) => (home ? hash : asset(`/${hash}`))

  // The header takes the colours of whatever is under it, and marks the section
  // that sits in the upper part of the screen.
  useEffect(() => {
    let observers: IntersectionObserver[] = []
    const watch = (selector: string, line: number, pick: (element: HTMLElement) => void) => {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((entry) => entry.isIntersecting && pick(entry.target as HTMLElement)),
        { rootMargin: `${-line}px 0px ${line + 1 - innerHeight}px 0px` },
      )
      document.querySelectorAll<HTMLElement>(selector).forEach((element) => observer.observe(element))
      return observer
    }
    const start = () => {
      observers.forEach((observer) => observer.disconnect())
      observers = [
        watch("[data-tone]", 66, (element) => setTone(element.dataset.tone ?? "ink")),
        watch("[data-nav]", Math.round(innerHeight * 0.35), (element) => setActive(element.dataset.nav ?? "")),
      ]
    }
    start()
    addEventListener("resize", start)
    return () => {
      observers.forEach((observer) => observer.disconnect())
      removeEventListener("resize", start)
    }
  }, [])

  // Leave the menu open for as long as it is useful, not on a widened window.
  useEffect(() => {
    const wide = matchMedia("(min-width: 75.01rem)")
    const close = () => wide.matches && menu.current?.close()
    wide.addEventListener("change", close)
    return () => wide.removeEventListener("change", close)
  }, [])

  return (
    <header className={`header ${tone}`}>
      <div className="g4 bar">
        <a href={home ? "#top" : asset("/")} className="brand">
          <span className="mark" aria-hidden="true">
            {site.initials}
          </span>
          <span className="hide-s">{site.name}</span>
          <span className="sr">back to the top</span>
        </a>
        <p className="mono mut clock">
          {site.location} <span className="acc-t">/</span> <Clock />
        </p>
        <div className="tools c2">
          <nav aria-label="Main">
            <ul className="mono">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={link(item.href)} aria-current={active === item.href ? "true" : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className="ask mono"
            aria-label="Ask me a question"
            onClick={() => dispatchEvent(new Event("ask"))}
          >
            <Icon id="chat" />
            <span className="txt">Ask me</span>
          </button>
          <button
            type="button"
            className="icon find hide-s"
            aria-label="Search this site"
            aria-keyshortcuts="Control+K Meta+K"
            title="Search (Ctrl K)"
            onClick={() => dispatchEvent(new Event("find"))}
          >
            <Icon id="search" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="mono burger"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            Menu <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>
      <div className="progress" aria-hidden="true" />

      <dialog ref={menu} className="menu ink" aria-label="Menu">
        <div className="top">
          <span className="brand">
            <span className="mark" aria-hidden="true">
              {site.initials}
            </span>
          </span>
          <button type="button" className="mono burger" onClick={() => menu.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <nav aria-label="Menu">
          <ul>
            {nav.map((item, i) => (
              <li key={item.href}>
                <a href={link(item.href)} onClick={() => menu.current?.close()}>
                  <span className="mono acc-t">[0{i + 1}]</span>
                  <span className="roll" data-t={item.label}>
                    <span>{item.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="pill start"
          onClick={() => {
            menu.current?.close()
            dispatchEvent(new Event("find"))
          }}
        >
          <Icon id="search" />
          Search this site
        </button>
        <p className="mono mut">
          {site.location} / <Clock />
        </p>
      </dialog>
    </header>
  )
}
