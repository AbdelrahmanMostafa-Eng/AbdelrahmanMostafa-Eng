const stamps: Record<string, string> = JSON.parse(process.env.FILE_STAMPS ?? "{}")

/** Adds the stamp of a picture or icon to its path, see next.config.ts. Leaves other paths as they are. */
export const stamped = (path: string) => {
  const [file, part] = path.split("#")
  return stamps[file] ? `${file}?${stamps[file]}${part ? `#${part}` : ""}` : path
}

/** Path of a file in public/, also when the site is served from a folder. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${stamped(path)}`

/** A link to a section, from whichever page the reader is on. Only for the browser. */
export const toSection = (href: string) =>
  href.startsWith("#") && !document.getElementById(href.slice(1)) ? asset(`/${href}`) : href

/** The address of a link in a list: a section, a page of this site or another site. */
export const linkTo = (href: string) => (href.startsWith("/") ? asset(href) : toSection(href))
