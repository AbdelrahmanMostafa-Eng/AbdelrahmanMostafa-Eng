import type { Metadata, Viewport } from "next"
import { Geist_Mono, TASA_Orbiter } from "next/font/google"
import { Pointer } from "@/components/motion"
import { site } from "@/lib/site"
import github from "@/public/data/github.json"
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
      { url: asset("/favicon.ico"), sizes: "32x32" },
      { url: asset("/mark.svg"), type: "image/svg+xml" },
    ],
    apple: asset("/apple-icon.png"),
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
try{if(localStorage.getItem("theme")==="light")c.add("light");
if(!sessionStorage.getItem("seen")&&!location.hash){sessionStorage.setItem("seen","1");c.add("intro");setTimeout(function(){c.remove("intro")},2200)}}catch(e){}
setTimeout(function(){if(!window.__live)c.remove("js")},6000)})()`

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile) }} />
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
