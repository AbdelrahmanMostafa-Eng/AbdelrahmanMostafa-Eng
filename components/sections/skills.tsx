import { agents, disciplines, learning, toolkit } from "@/lib/site"
import { Icon, Label } from "../ui"

// Empty, hatched cells, so that the board closes at 10, 6 and 4 columns.
const GAPS = [2, 9, 12, 19, 22, 31, 36]
const cells: ((typeof toolkit)[number] | null)[] = [...toolkit, ...agents]
for (const place of GAPS) cells.splice(place, 0, null)

const nameOf = (id: string) => [...toolkit, ...agents].find((tool) => tool.id === id)?.name ?? id

export function Skills() {
  return (
    <section id="skills" className="sec ink lines" data-tone="ink" data-nav="#skills">
      <div className="board">
        <div className="title">
          <Label n="04">Skills</Label>
          <h2 className="h2">
            My <span className="acc">toolkit</span>
          </h2>
        </div>
        <ul className="cells">
          {cells.map((cell, i) =>
            cell ? (
              <li key={cell.id} className={agents.includes(cell) ? "cell agent" : "cell"}>
                <Icon id={cell.id} />
                <span className="mono">{cell.name}</span>
              </li>
            ) : (
              <li key={i} className={i === GAPS[0] ? "cell hatch" : "cell hatch hide-s"} aria-hidden="true" />
            ),
          )}
        </ul>
      </div>
      <p className="mono mut para">
        <span className="acc">■</span> AI agents I work with
      </p>

      <div className="g4 fold gap-lg">
        <div className="pad">
          <h3 className="h3" data-r>
            What I work on
          </h3>
          <p className="mut para" data-r>
            I am now learning {learning.slice(0, -1).join(", ")} and {learning.at(-1)}.
          </p>
        </div>
        <div className="acc-list cards c3">
          {disciplines.map((item, i) => (
            <details key={item.title} name="disciplines" open={i === 0}>
              <summary>
                <span className="mono mut">[0{i + 1}]</span>
                <h4 className="h3">{item.title}</h4>
                <span className="plus" aria-hidden="true" />
              </summary>
              <div className="inside split">
                <div>
                  <p className="lead">{item.body}</p>
                  <p className="mono mut para">Seen in: {item.seen.join(", ")}</p>
                </div>
                <ul className="chips">
                  {item.tools.map((id) => (
                    <li key={id}>
                      <Icon id={id} />
                      {nameOf(id)}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
