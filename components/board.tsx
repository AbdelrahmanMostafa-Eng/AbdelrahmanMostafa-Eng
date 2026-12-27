"use client"

import { useState } from "react"
import { agents, groups, toolkit, type Tool } from "@/lib/site"
import { Icon, Label } from "./ui"

// Empty, hatched cells, so that the board closes at 10, 6 and 4 columns.
const GAPS = [2, 9, 12, 19, 22, 31, 36]
const tools = [...toolkit, ...agents]
const cells: (Tool | null)[] = [...tools]
for (const place of GAPS) cells.splice(place, 0, null)

/** Every tool in one grid. Pick a group below it and the rest steps back. */
export function Board() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <>
      <div className={picked ? "board picked" : "board"}>
        <div className="title">
          <Label n="04">Skills</Label>
          <h2 className="h2">
            <span className="lit">My</span> <span className="acc">toolkit</span>
          </h2>
        </div>
        <ul className="cells">
          {cells.map((cell, i) =>
            cell ? (
              <li
                key={cell.id}
                className={`cell${cell.group === "AI agents" ? " agent" : ""}${cell.group === picked ? " hit" : ""}`}
              >
                <Icon id={cell.id} />
                <span className="mono">{cell.name}</span>
              </li>
            ) : (
              <li key={i} className={i === GAPS[0] ? "cell hatch" : "cell hatch hide-s"} aria-hidden="true" />
            ),
          )}
        </ul>
      </div>
      <ul className="groups mono" aria-label="Show one group">
        {groups.map((group) => (
          <li key={group}>
            <button
              type="button"
              aria-pressed={group === picked}
              onClick={() => setPicked(group === picked ? null : group)}
            >
              {group}
              <span>{tools.filter((tool) => tool.group === group).length}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
