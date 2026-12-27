"use client"

import { useState, type FormEvent } from "react"
import { site } from "@/lib/site"
import { useNetworks } from "../live"
import { Icon, Label, Pixels } from "../ui"

type Status = "idle" | "sending" | "sent" | "opened" | "error"

const messages: Record<Status, string> = {
  idle: "Send the message",
  sending: "Sending",
  sent: "Sent, thank you",
  opened: "Opened in your email app",
  error: "That did not work, try again",
}

const handle = (url: string) => `@${new URL(url).pathname.split("/").filter(Boolean).at(-1) ?? ""}`

export function Contact() {
  const links = useNetworks()
  const [status, setStatus] = useState<Status>("idle")
  const [copied, setCopied] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const { name, email, message, _gotcha } = Object.fromEntries(new FormData(form)) as Record<string, string>

    if (!site.formspreeId) {
      const subject = encodeURIComponent(`Message from ${name}`)
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
      location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
      setStatus("opened")
      return
    }

    setStatus("sending")
    try {
      const response = await fetch(`https://formspree.io/f/${site.formspreeId}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, _gotcha }),
      })
      setStatus(response.ok ? "sent" : "error")
      if (response.ok) form.reset()
    } catch {
      setStatus("error")
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      location.href = `mailto:${site.email}`
    }
  }

  return (
    <section id="contact" className="sec loud lines" data-tone="loud" data-nav="#contact">
      <div className="g4 fold">
        <div className="pad">
          <Label n="10">Contact</Label>
        </div>
        <h2 className="h1 c3" data-r>
          <span className="lit">Have something worth building?</span>
        </h2>
      </div>

      <div className="g4 fold gap">
        <div className="c2 wide-pad">
          <p className="lead">
            Internships, Formula SAE, open source, or a question about one of my projects. I read everything.
          </p>
          <ul className="social para">
            {links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  <Icon id={link.id} />
                  <span>{link.name}</span>
                  <span className="mono mut end">{handle(link.url)}</span>
                </a>
              </li>
            ))}
            <li className="mail-row">
              <a href={`mailto:${site.email}`}>
                <Icon id="mail" />
                <span className="break">{site.email}</span>
              </a>
              <button type="button" className="mono" onClick={copy} aria-live="polite">
                {copied ? "Copied" : "Copy"}
              </button>
            </li>
          </ul>
        </div>

        <form className="c2 form" onSubmit={onSubmit} onInput={() => status !== "idle" && setStatus("idle")}>
          <label className="field">
            <span className="mono">Name</span>
            <input name="name" required autoComplete="name" placeholder="Your name" />
          </label>
          <label className="field">
            <span className="mono">Email</span>
            <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
          </label>
          <label className="field">
            <span className="mono">Message</span>
            <textarea name="message" required rows={4} placeholder="What are you working on?" />
          </label>
          {/* People never see this field. Whoever fills it in is a program, and Formspree drops the message. */}
          <input name="_gotcha" type="text" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="btn" disabled={status === "sending"}>
            <span aria-live="polite">{messages[status]}</span>
            <Pixels />
          </button>
          <p className="mono mut">
            {!site.formspreeId ? (
              "This opens your email app with the message filled in."
            ) : status === "error" ? (
              <>
                Or write to{" "}
                <a className="link break" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </>
            ) : (
              "It goes straight to my inbox."
            )}
          </p>
        </form>
      </div>
    </section>
  )
}
