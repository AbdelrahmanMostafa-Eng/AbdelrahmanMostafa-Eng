"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { memories, verdicts } from "@/lib/site"
import { vars } from "./ui"

/** Tabs that follow the usual keyboard rules: arrows move, Tab leaves. */
function Tabs({
  label,
  names,
  children,
}: {
  label: string
  names: string[]
  children: (index: number) => React.ReactNode
}) {
  const [index, setIndex] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + names.length) % names.length
    setIndex(next)
    list.current?.querySelectorAll("button")[next]?.focus()
  }

  return (
    <div className="term">
      <div ref={list} className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}-${i}`}
            aria-selected={i === index}
            aria-controls={`${id}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="screen" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${index}`} key={index}>
        {children(index)}
      </div>
    </div>
  )
}

const outcome = { runs: "Runs", asks: "Asks you first", refuses: "Refused" }

export function VerdictDemo() {
  return (
    <Tabs label="Commands an agent might run" names={verdicts.map((v) => v.command)}>
      {(i) => {
        const { command, verdict, risk, rules } = verdicts[i]
        return (
          <>
            <p>
              <span className="acc">agent $</span> {command}
            </p>
            <p className="gap-s" style={vars({ "--i": 2 })}>
              <span className={`tag ${verdict}`}>{outcome[verdict]}</span>{" "}
              {risk ? <span className="mut">{risk} risk</span> : <span className="mut">nothing to report</span>}
            </p>
            {rules.length > 0 && (
              <ul className="gap-s" style={vars({ "--i": 4 })}>
                {rules.map(([rule, text]) => (
                  <li key={rule}>
                    <span className="acc">{rule}</span> <span className="mut">{text}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )
      }}
    </Tabs>
  )
}

export function MemoryDemo() {
  return (
    <Tabs label="Diarist commands" names={memories.map((m) => m.tab)}>
      {(i) => {
        const { command, lines, note } = memories[i]
        return (
          <>
            <p>
              <span className="acc">$</span> {command}
            </p>
            <dl className="gap-s" style={vars({ "--i": 2 })}>
              {lines.map(([key, value]) => (
                <div key={key} className="pair">
                  <dt className="mut">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="gap-s mut" style={vars({ "--i": 4 })}>
              {note}
            </p>
          </>
        )
      }}
    </Tabs>
  )
}
