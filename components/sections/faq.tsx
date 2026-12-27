import { faq } from "@/lib/assistant"
import { AskButton } from "../assistant"
import { Label } from "../ui"

export function Faq() {
  return (
    <section id="questions" className="sec ink lines" data-tone="ink" data-nav="#contact">
      <div className="g4 fold">
        <div className="pad">
          <Label n="09">Questions</Label>
        </div>
        <div className="c3">
          <h2 className="h2" data-r>
            <span className="lit">Before you</span> <span className="acc">write to me</span>
          </h2>
          <div className="acc-list cards gap">
            {faq.map((item, i) => (
              <details key={item.q} name="faq" open={i === 0}>
                <summary>
                  <h3 className="h3 plain">{item.q}</h3>
                  <span className="plus" aria-hidden="true" />
                </summary>
                <div className="inside">
                  <p className="mut answer">{item.a}</p>
                </div>
              </details>
            ))}
          </div>
          <div className="para">
            <AskButton />
          </div>
        </div>
      </div>
    </section>
  )
}
