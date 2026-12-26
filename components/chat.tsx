"use client"

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react"
import { linkTo } from "@/lib/asset"
import { answer, suggest, type Answer } from "@/lib/assistant"
import { grainPaths, knot } from "@/lib/knot"
import { useLive } from "@/lib/live"
import { pour, stepOf, WAIT } from "@/lib/pour"
import { Icon, vars } from "./ui"

type Exchange = { question?: string; reply: Answer }

const hello: Exchange = {
  reply: {
    text: "Hi, I'm Abdelrahman. These are answers I wrote in advance, filled in with live numbers from GitHub. Ask away.",
  },
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** The same knot of sand as the cursor. It speeds up when something is typed or asked. */
function Orb({ open, stir }: { open: boolean; stir: { current: number } }) {
  const holder = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = holder.current
    const pen = canvas?.getContext("2d")
    if (!open || !canvas || !pen) return
    const side = 40
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = canvas.height = side * ratio
    pen.scale(ratio, ratio)
    const color = getComputedStyle(canvas).getPropertyValue("--acc")
    let clock = 0
    let last = 0
    let frame = 0
    const draw = (now: number) => {
      const dt = Math.min(now - (last || now), 34) / 1000
      last = now
      stir.current *= Math.exp(-dt * 1.7)
      clock += dt * (1 + stir.current * 5)
      const paths = grainPaths()
      const size = 14 * (1 + 0.05 * Math.sin(clock * 1.9)) + stir.current * 2
      for (let i = 0; i < 84; i++) {
        const [x, y, near] = knot(i / 84, clock)
        paths.add(side / 2 + x * size, side / 2 + y * size, near, 0.8)
      }
      pen.clearRect(0, 0, side, side)
      paths.fill(pen, color)
      if (!calm()) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [open, stir])

  return <canvas ref={holder} className="orb" aria-hidden="true" />
}

/** A question, and the answer that the sand writes under it. */
function Turn({ question, reply, leave }: Exchange & { leave: () => void }) {
  const turn = useRef<HTMLDivElement>(null)
  const words = reply.text.split(" ")

  useEffect(() => (turn.current ? pour(turn.current) : undefined), [])

  return (
    <div
      ref={turn}
      className="turn"
      style={vars({ "--wait": `${WAIT}ms`, "--step": `${stepOf(words.length)}ms`, "--n": words.length })}
    >
      {question && <p className="you">{question}</p>}
      <div className="reply">
        <p>
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className={reply.live && /\d/.test(word) ? "w fact" : "w"} style={vars({ "--i": i })}>
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </p>
        {reply.links && (
          <p className="links mono">
            {reply.links.map((link, i) => {
              const web = link.href.startsWith("http")
              return (
                <a
                  key={link.href}
                  className="link acc after"
                  style={vars({ "--k": i })}
                  href={linkTo(link.href)}
                  onClick={() => link.href.startsWith("#") && leave()}
                  {...(web ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {link.label}
                </a>
              )
            })}
          </p>
        )}
        {reply.live && (
          <p className="mono mut status after" style={vars({ "--k": (reply.links?.length ?? 0) + 1 })}>
            <span className="dot" aria-hidden="true" />
            Live from GitHub
          </p>
        )}
      </div>
      <canvas aria-hidden="true" />
    </div>
  )
}

/** Questions answered in the browser, without a server. */
export function Chat({ open, close, first }: { open: boolean; close: () => void; first?: { question: string } }) {
  const live = useLive()
  const [turns, setTurns] = useState([hello])
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const stir = useRef(1)

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    // On a phone the keyboard would cover the answers, so it waits for a tap.
    if (matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close()
    addEventListener("keydown", onKey)
    return () => {
      removeEventListener("keydown", onKey)
      opener?.focus({ preventScroll: true })
    }
  }, [open, close])

  // The newest question moves to the top, or as far up as the log goes.
  useEffect(() => {
    const newest = log.current?.querySelector<HTMLElement>(".turn:last-child")
    if (newest && turns.length > 1) {
      log.current?.scrollTo({ top: newest.offsetTop - 16, behavior: calm() ? "auto" : "smooth" })
    }
  }, [turns])

  const ask = (asked: string) => {
    const question = asked.trim()
    if (!question) return
    stir.current = 1.6
    setTurns((all) => [...all, { question, reply: answer(question, live) }])
  }

  // A question that came from the search.
  const taken = useRef<typeof first>(undefined)
  useEffect(() => {
    if (!first || taken.current === first) return
    taken.current = first
    ask(first.question)
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    ask(String(new FormData(event.currentTarget).get("question") ?? ""))
    event.currentTarget.reset()
  }

  return (
    <section className="chat ink" role="dialog" aria-label="Questions and answers" hidden={!open}>
      <div className="chat-top">
        <p className="mono status">
          <Orb open={open} stir={stir} />
          Ask me
        </p>
        <button type="button" className="icon" aria-label="Close" onClick={close}>
          <Icon id="close" />
        </button>
      </div>
      <div ref={log} className="log" role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
        {(open || turns.length > 1) && turns.map((turn, i) => <Turn key={i} {...turn} leave={close} />)}
      </div>
      <div className="sugg">
        {suggest(turns.map((turn) => turn.question)).map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => {
              ask(question)
              // The button goes away with its question, so the keyboard moves on to the answer.
              log.current?.focus({ preventScroll: true })
            }}
          >
            {question}
          </button>
        ))}
      </div>
      <form className="say-it" onSubmit={onSubmit}>
        <label htmlFor="question" className="sr">
          Your question
        </label>
        <input
          ref={field}
          id="question"
          name="question"
          autoComplete="off"
          maxLength={200}
          placeholder="Type a question"
          onInput={() => (stir.current = Math.min(1.2, stir.current + 0.25))}
        />
        <button type="submit" className="icon" aria-label="Send">
          <Icon id="send" />
        </button>
      </form>
    </section>
  )
}
