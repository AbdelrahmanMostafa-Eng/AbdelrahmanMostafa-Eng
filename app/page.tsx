import { Assistant } from "@/components/assistant"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { LiveSync } from "@/components/live"
import { Reveals } from "@/components/motion"
import { About } from "@/components/sections/about"
import { Achievements } from "@/components/sections/achievements"
import { Activity } from "@/components/sections/activity"
import { Contact } from "@/components/sections/contact"
import { Faq } from "@/components/sections/faq"
import { Hero } from "@/components/sections/hero"
import { Pathway } from "@/components/sections/pathway"
import { MoreProjects, Projects } from "@/components/sections/projects"
import { Skills } from "@/components/sections/skills"

export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <MoreProjects />
        <Skills />
        <Activity />
        <Achievements />
        <Pathway />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Assistant />
      <LiveSync />
      <Reveals />
    </>
  )
}
