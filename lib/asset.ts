/** Path of a file in public/, also when the site is served from a folder. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`

/** A link to a section, from whichever page the reader is on. Only for the browser. */
export const toSection = (href: string) =>
  href.startsWith("#") && !document.getElementById(href.slice(1)) ? asset(`/${href}`) : href

/** The address of a link in a list: a section, a page of this site or another site. */
export const linkTo = (href: string) => (href.startsWith("/") ? asset(href) : toSection(href))
