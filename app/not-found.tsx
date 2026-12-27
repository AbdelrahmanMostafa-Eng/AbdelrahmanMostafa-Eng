import { Shell } from "@/components/shell"
import { Button, Mega } from "@/components/ui"
import { asset } from "@/lib/asset"

export const metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <Shell className="lost ink lines" data-tone="ink">
      <Mega w={1.79} lead={0.016} fade>
        404
      </Mega>
      <div className="g4 fold">
        <p className="mono label">
          <i>[404]</i>Not found
        </p>
        <h1 className="h2 c2">
          <span className="lit">Off</span> <span className="acc">track</span>
        </h1>
        <div>
          <p className="mut">This page does not exist. The start page leads to everything on this site.</p>
          <div className="para">
            <Button href={asset("/")}>Back to the start</Button>
          </div>
        </div>
      </div>
    </Shell>
  )
}
