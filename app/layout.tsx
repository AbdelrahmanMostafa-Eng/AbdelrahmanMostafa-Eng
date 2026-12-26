import type { Metadata, Viewport } from "next"
import { Geist_Mono, TASA_Orbiter } from "next/font/google"
import { Pointer } from "@/components/motion"
import { mainProjects, site } from "@/lib/site"
import { asset } from "@/lib/asset"
import "./globals.css"

const sans = TASA_Orbiter({ subsets: ["latin"], variable: "--font-sans", adjustFontFallback: false })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

const title = `${site.name} | ${site.role}`

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  keywords: [
    "Abdelrahman Mostafa",
    "Pharaohs",
    "Diarist",
    "Cybersecurity",
    "Web development",
    "Computer Science",
    "Python",
    "TypeScript",
    "Formula SAE",
    "Saudi Arabia",
  ],
  authors: [{ name: site.fullName, url: site.url }],
  creator: site.fullName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    title,
    description: site.description,
    siteName: site.name,
    images: [{ url: "/images/share.png", width: 1200, height: 630, alt: `${site.name}. ${site.headline}` }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@AbdElRahmanm988",
    creator: "@AbdElRahmanm988",
    title,
    description: site.description,
    images: ["/images/share.png"],
  },
  icons: {
    icon: [
      // The number makes browsers fetch a new logo, which they otherwise keep for weeks.
      { url: asset("/favicon.ico?3"), sizes: "16x16 32x32 48x48" },
      { url: asset("/mark.svg?3"), type: "image/svg+xml" },
    ],
    apple: asset("/apple-icon.png?3"),
  },
  manifest: asset("/site.webmanifest"),
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: "#070806",
  width: "device-width",
  initialScale: 1,
}

// Runs before the first paint, so neither the theme nor the reveals can flash.
// If the scripts never load, "js" goes away again and everything stays visible.
const boot = `(function(){var c=document.documentElement.classList;c.add("js");
if(location.hash){c.add("jump");addEventListener("load",function(){setTimeout(function(){c.remove("jump")},300)})}
try{if(localStorage.getItem("theme")==="light")c.add("light");
if(!sessionStorage.getItem("seen")&&!location.hash){sessionStorage.setItem("seen","1");c.add("intro");setTimeout(function(){c.remove("intro")},2200)}}catch(e){}
setTimeout(function(){if(!window.__live)c.remove("js")},6000)})()`

// Between two pages of this site, the picture of a project grows into its page and back.
// Only the picture that is on the screen gets the name that the browser connects the two by.
const morph = `(function(){var page=/\\/(${mainProjects.map((project) => project.repo).join("|")})\\/$/;
function name(v,a){document.querySelectorAll("[data-shot]").forEach(function(e){e.style.viewTransitionName=""});
if(!v||!a||!a.from||!a.entry)return;var r=page.exec(new URL(a.entry.url).pathname)||page.exec(new URL(a.from.url).pathname);
var e=r&&document.querySelector('[data-shot="'+r[1]+'"]'),b=e&&e.getBoundingClientRect();
if(!b||b.bottom<64||b.top>innerHeight)return;e.style.viewTransitionName="shot";
var end=function(){e.style.viewTransitionName=""};v.finished.then(end,end)}
addEventListener("pageswap",function(e){name(e.viewTransition,e.activation)});
addEventListener("pagereveal",function(e){name(e.viewTransition,window.navigation&&navigation.activation)})})()`

// The pages of the projects are fetched when a pointer rests on a link to them.
const ahead = JSON.stringify({
  prefetch: [
    { where: { href_matches: mainProjects.map((project) => asset(`/${project.repo}/`)) }, eagerness: "moderate" },
  ],
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script dangerouslySetInnerHTML={{ __html: morph }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: ahead }} />
      </head>
      <body>
        <a href="#main" className="skip mono">
          Skip to content
        </a>
        <div className="curtain" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        {children}
        <Pointer />
      </body>
    </html>
  )
}
