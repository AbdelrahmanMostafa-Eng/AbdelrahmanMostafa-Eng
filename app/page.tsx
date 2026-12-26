import { About } from "@/components/sections/about"
import { Achievements } from "@/components/sections/achievements"
import { Activity } from "@/components/sections/activity"
import { Contact } from "@/components/sections/contact"
import { Faq } from "@/components/sections/faq"
import { Hero } from "@/components/sections/hero"
import { News } from "@/components/sections/news"
import { Pathway } from "@/components/sections/pathway"
import { MoreProjects, Projects } from "@/components/sections/projects"
import { Skills } from "@/components/sections/skills"
import { Shell } from "@/components/shell"
import { site } from "@/lib/site"
import github from "@/public/data/github.json"

const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: site.url,
  mainEntity: {
    "@type": "Person",
    name: site.fullName,
    alternateName: site.name,
    url: site.url,
    image: `${site.url}/images/profile.png`,
    description: site.description,
    homeLocation: { "@type": "Country", name: site.location },
    sameAs: [site.githubUrl, ...github.socials.map((social) => social.url)],
  },
}

export default function Page() {
  return (
    <Shell home>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile) }} />
      <Hero />
      <About />
      <Projects />
      <MoreProjects />
      <Skills />
      <Activity />
      <News />
      <Achievements />
      <Pathway />
      <Faq />
      <Contact />
    </Shell>
  )
}
