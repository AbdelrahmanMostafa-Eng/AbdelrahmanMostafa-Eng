"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { answer, suggestions, type Answer } from "@/lib/assistant"
import { useLive } from "@/lib/live"
import { Icon } from "./ui"

type Message = Answer & { you?: boolean }

const hello: Message = {
  text: "Hi, I'm Abdelrahman. These are answers I wrote in advance, filled in with live numbers from GitHub. Ask away.",
}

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

/** Questions answered in the browser, without a server. Opened from the header. */
export function Assistant() {
  const live = useLive()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([hello])
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const show = () => setOpen(true)
    addEventListener("ask", show)
    return () => removeEventListener("ask", show)
  }, [])

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    // On a phone the keyboard would cover the answers, so it waits for a tap.
    if (matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true })
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    addEventListener("keydown", close)
    return () => {
      removeEventListener("keydown", close)
      opener?.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [messages, open])

  const ask = (question: string) => {
    if (question.trim()) setMessages((all) => [...all, { text: question.trim(), you: true }, answer(question, live)])
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    ask(String(new FormData(event.currentTarget).get("question") ?? ""))
    event.currentTarget.reset()
  }

  if (!open) return null

  return (
    <section className="chat ink" role="dialog" aria-label="Questions and answers">
      <header className="card-head">
        <p className="mono status">
          <span className="dot" aria-hidden="true" />
          Ask me
        </p>
        <button type="button" className="icon" aria-label="Close" onClick={() => setOpen(false)}>
          <Icon id="close" />
        </button>
      </header>
      <div ref={log} className="log" role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
        {messages.map((message, i) => (
          <div key={i} className={message.you ? "you" : undefined}>
            <p>{message.text}</p>
            {message.links && (
              <p className="links mono">
                {message.links.map((link) => {
                  const web = link.href.startsWith("http")
                  return (
                    <a
                      key={link.href}
                      className="link acc"
                      href={link.href}
                      onClick={() => link.href.startsWith("#") && setOpen(false)}
                      {...(web ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {link.label}
                    </a>
                  )
                })}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="sugg">
        {suggestions.map((question) => (
          <button key={question} type="button" onClick={() => ask(question)}>
            {question}
          </button>
        ))}
      </div>
      <form className="say-it" onSubmit={onSubmit}>
        <label htmlFor="question" className="sr">
          Your question
        </label>
        <input ref={field} id="question" name="question" autoComplete="off" placeholder="Type a question" />
        <button type="submit" className="icon" aria-label="Send">
          <Icon id="send" />
        </button>
      </form>
    </section>
  )
}
