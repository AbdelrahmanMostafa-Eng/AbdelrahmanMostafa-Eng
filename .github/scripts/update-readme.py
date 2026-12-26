"""Refresh the live parts of README.md: latest releases and the language bar.

Only the text between <!-- live:NAME --> and <!-- /live --> is replaced.
"""

import json
import os
import re
import urllib.request
from collections import Counter
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "README.md"
ICONS = ROOT / "assets/icons/languages"
OWNER = "AbdelrahmanMostafa-Eng"
RELEASES = ["pharaohs", "diarist"]
LANGUAGE_REPOS = [
    "pharaohs",
    "diarist",
    "fieldshift",
    "LureRadar",
    "fsae-telemetry-simulator",
    "vehicle-dynamics-calculator",
]
# GitHub's own language colours.
COLOURS = {
    "Python": "#3572A5",
    "TypeScript": "#3178c6",
    "JavaScript": "#f1e05a",
    "CSS": "#663399",
    "Astro": "#ff5a03",
    "HTML": "#e34c26",
    "Shell": "#89e051",
    "Rust": "#dea584",
    "C++": "#f34b7d",
    "Other": "#8b949e",
}
TOP = 5


def get(path):
    request = urllib.request.Request(f"https://api.github.com/repos/{OWNER}/{path}")
    request.add_header("Accept", "application/vnd.github+json")
    if token := os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def replace(text, name, new):
    pattern = rf"(<!-- live:{name} -->).*?(<!-- /live -->)"
    text, count = re.subn(pattern, lambda m: m[1] + new + m[2], text, flags=re.S)
    if count != 1:
        raise SystemExit(f"README.md needs exactly one live:{name} block, found {count}")
    return text


def release(repo):
    latest = get(f"{repo}/releases/latest")
    date = datetime.fromisoformat(latest["published_at"].replace("Z", "+00:00"))
    return f'<a href="{latest["html_url"]}">{latest["tag_name"]}</a>, {date.day} {date:%B %Y}'


def languages():
    total = Counter()
    for repo in LANGUAGE_REPOS:
        total.update(get(f"{repo}/languages"))
    size = sum(total.values())
    known = [(name, n) for name, n in total.most_common() if name in COLOURS][:TOP]
    shares = [(name, round(100 * n / size)) for name, n in known]
    shares.append(("Other", 100 - sum(share for _, share in shares)))
    return [(name, share) for name, share in shares if share > 0]


def slug(name):
    return name.lower().replace("+", "p")


def draw(shares):
    ICONS.mkdir(parents=True, exist_ok=True)
    x, bars = 0, ""
    for name, share in shares:
        colour = COLOURS[name]
        bars += f'<rect x="{x}" width="{share * 10 - 3}" height="28" fill="{colour}"/>'
        x += share * 10
        (ICONS / f"{slug(name)}.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" width="12" height="12">'
            f'<circle cx="6" cy="6" r="5" fill="{colour}"/></svg>\n'
        )
    (ICONS / "bar.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 28" width="1000" height="28"'
        f' preserveAspectRatio="none">{bars}</svg>\n'
    )


def main():
    text = README.read_text(encoding="utf-8")
    for repo in RELEASES:
        text = replace(text, repo, release(repo))
    shares = languages()
    draw(shares)
    alt = ", ".join(f"{name} {share}%" for name, share in shares)
    chips = "\n".join(
        f'<kbd><img src="assets/icons/languages/{slug(name)}.svg" alt="" width="10" align="absmiddle">'
        f"&nbsp;{name}&nbsp;{share}%</kbd>"
        for name, share in shares
    )
    bar = f'<img src="assets/icons/languages/bar.svg" alt="{alt}" width="1000" height="10">'
    text = replace(text, "languages", f"\n{bar}\n<br>\n{chips}\n")
    README.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
