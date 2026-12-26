/** The browser's own bars take the colour of the page. */
export const paintBars = (light = document.documentElement.classList.contains("light")) =>
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f2f1e6" : "#070806")

export function switchTheme() {
  const light = document.documentElement.classList.toggle("light")
  paintBars(light)
  try {
    localStorage.setItem("theme", light ? "light" : "dark")
  } catch {
    // The choice then lasts until the page is closed.
  }
}
