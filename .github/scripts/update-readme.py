"""Refresh everything on the profile that comes from GitHub.

Writes four things:
  $LIVE_FILE                 what the website shows (profile, repositories,
                             releases, languages and contributions), every time
  public/data/github.json    the same, as the copy inside the website
  README.md                  only the text between <!-- live:NAME --> and
                             <!-- /live -->
  assets/                    the language bar

A part that cannot be fetched keeps its last good value. The last three are
left alone when nothing has changed, or when they changed only a short time ago
and there is no new release: each time, the website is deployed again.

The contribution calendar and the four numbers under it are pictures in the README,
drawn by api/picture.ts at the moment somebody looks.
"""

import json
import os
import re
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "README.md"
DATA = ROOT / "public/data/github.json"
ICONS = ROOT / "assets/icons/languages"
PICTURES = "https://abdelrahmanmostafa-eng.vercel.app/api/picture/"
# Each commit to main is a deployment, and Vercel allows 100 a day for all my projects together.
# So the first ones of a day follow quickly and the rest at half an hour.
PAUSE, SHORT, QUICK = timedelta(minutes=30), timedelta(minutes=10), 24
OWNER = "AbdelrahmanMostafa-Eng"
# Never shown, not even in the lists of the newest pushes, pull requests and issues.
HIDDEN = ["LureRadar", "fsae-telemetry-simulator", "vehicle-dynamics-calculator"]
RELEASES = ["pharaohs", "diarist"]
LANGUAGE_REPOS = ["pharaohs", "diarist", "fieldshift"]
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
LEVELS = {
    "NONE": 0,
    "FIRST_QUARTILE": 1,
    "SECOND_QUARTILE": 2,
    "THIRD_QUARTILE": 3,
    "FOURTH_QUARTILE": 4,
}
CALENDAR = """query($login: String!) { user(login: $login) { contributionsCollection {
  totalCommitContributions totalPullRequestContributions totalIssueContributions
  totalPullRequestReviewContributions totalRepositoryContributions restrictedContributionsCount
  contributionCalendar { totalContributions weeks { contributionDays {
    date contributionCount contributionLevel } } } } } }"""


def call(path, body=None):
    request = urllib.request.Request(f"https://api.github.com/{path}", data=body)
    request.add_header("Accept", "application/vnd.github+json")
    if token := os.environ.get("GITHUB_TOKEN"):
        request.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def repo_call(path):
    return call(f"repos/{OWNER}/{path}")


# --- What GitHub knows -----------------------------------------------------


def profile():
    user = call(f"users/{OWNER}")
    return {
        "name": user["name"],
        "bio": user["bio"],
        "location": user["location"],
        "avatar": user["avatar_url"],
        "followers": user["followers"],
        "publicRepos": user["public_repos"],
        "createdAt": user["created_at"],
    }


def socials():
    """The accounts on my GitHub profile, without X: it is not shown on the website."""
    return [account for account in call(f"users/{OWNER}/social_accounts") if account["provider"] != "twitter"]


def my_last_push(repo):
    """When I last pushed or merged something myself, or None."""
    for entry in repo_call(f"{repo}/activity?actor={OWNER}&per_page=30"):
        if entry["activity_type"] != "branch_deletion":
            return entry["timestamp"]
    return None


def repositories(old):
    """My repositories, the ones I pushed to last first.

    GitHub's own `pushed_at` also counts programs: Dependabot in my projects, and the updates
    below in this repository. So `movedAt` keeps that date, and when it changes, the list of
    activities says whether it was me. In this repository it changes on every run.
    """
    before = {r["name"]: r for r in old.get("repos") or []}
    repos = []
    for r in call(f"users/{OWNER}/repos?per_page=100&sort=pushed"):
        name, moved = r["name"], r["pushed_at"]
        if r["fork"] or r["archived"] or name in HIDDEN:
            continue
        known = before.get(name, {})
        if name != OWNER and known.get("movedAt") == moved:
            pushed = known["pushedAt"]
        else:
            pushed = my_last_push(name) or known.get("pushedAt") or r["created_at"]
        repos.append(
            {
                "name": name,
                "url": r["html_url"],
                "description": r["description"],
                "homepage": r["homepage"] or None,
                "language": r["language"],
                "stars": r["stargazers_count"],
                "forks": r["forks_count"],
                "pushedAt": pushed,
                **({} if name == OWNER else {"movedAt": moved}),
            }
        )
    return sorted(repos, key=lambda r: r["pushedAt"], reverse=True)


def releases(old):
    """The newest releases of all my repositories. A new repository counts from the next run on."""
    names = {*LANGUAGE_REPOS, *(r["name"] for r in old.get("repos") or [])} - set(HIDDEN)
    found = []
    for repo in sorted(names):
        for r in repo_call(f"{repo}/releases?per_page=100"):
            # Version tags only, not a release that holds data.
            version = re.match(r"v?\d+\.\d+", r["tag_name"])
            if version and not r["draft"] and not r["prerelease"]:
                found.append(
                    {
                        "repo": repo,
                        "tag": r["tag_name"],
                        "url": r["html_url"],
                        "publishedAt": r["published_at"],
                        "notes": highlights(r["body"] or ""),
                    }
                )
    return sorted(found, key=lambda r: r["publishedAt"], reverse=True)[:12]


def plain(text):
    """Markdown without its marks."""
    text = re.sub(r"\[!\[.*?\]\(.*?\)\]\(.*?\)|!\[.*?\]\(.*?\)", "", text)
    # A link that is only a number, such as [#52](...), says nothing without its page.
    text = re.sub(r"\[(?:Issue |PR )?#\d+\]\(.*?\)", "", text)
    text = re.sub(r"\[(.*?)\]\(.*?\)", r"\1", text)
    return re.sub(r"\s+", " ", re.sub(r"\*\*|`|<[^>]+>", "", text)).strip()


def opening(text, enough=45, most=215):
    """The first sentence, and the second as well when the first is very short."""
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-Z\"'])", plain(text))
    said = sentences[0]
    if len(said) < enough and len(sentences) > 1 and len(said + sentences[1]) < most:
        said += " " + sentences[1]
    return said if len(said) <= most else said[: said.rfind(" ", 0, most)].rstrip(",;:") + "…"


def highlights(notes, most=3):
    """Up to three things that are new, taken from the text of a release."""
    notes = re.sub(r"```.*?```", "", notes.replace("\r", ""), flags=re.S)
    parts = re.split(r"^#+ *(.*)$", notes, flags=re.M)
    news = [
        body
        for title, body in zip(parts[1::2], parts[2::2])
        if re.search(r"new|added|changed|highlight|what is in", title, re.I)
    ]
    for body in news:
        points = re.findall(r"^[-*] (.+(?:\n(?:  +\S.*))*)", body, flags=re.M)
        if points:
            return [opening(point) for point in points[:most]]
    text = plain(parts[0])
    return [opening(text)] if text else []


def threads():
    """My pull requests and issues in which something happened last: opened, merged or closed."""

    def newest(kind, most):
        query = f"author:{OWNER}+is:public+is:{kind}"
        found = []
        for t in call(f"search/issues?q={query}&sort=updated&order=desc&per_page=50")["items"]:
            merged = (t.get("pull_request") or {}).get("merged_at")
            found.append(
                {
                    "kind": kind,
                    "repo": t["repository_url"].rsplit("/", 1)[1],
                    "number": t["number"],
                    "title": t["title"],
                    "url": t["html_url"],
                    "state": "merged" if merged else t["state"],
                    "at": merged or t["closed_at"] or t["created_at"],
                }
            )
        found = [t for t in found if t["repo"] not in HIDDEN]
        return sorted(found, key=lambda t: t["at"], reverse=True)[:most]

    return sorted(newest("pr", 3) + newest("issue", 2), key=lambda t: t["at"], reverse=True)


def languages():
    total = Counter()
    for repo in LANGUAGE_REPOS:
        total.update(repo_call(f"{repo}/languages"))
    size = sum(total.values())
    known = [(name, n) for name, n in total.most_common() if name in COLOURS][:TOP]
    shares = [(name, round(100 * n / size)) for name, n in known]
    shares.append(("Other", 100 - sum(share for _, share in shares)))
    return [
        {"name": name, "share": share, "colour": COLOURS[name]}
        for name, share in shares
        if share > 0
    ]


def public_calendar():
    """The calendar on my public profile page, as [(date, count, level)] and the total.

    The API gives the key of a workflow a slightly lower total than my profile shows (681
    and 683 at the same moment). api/live.ts reads this page too, so all places agree.
    """
    request = urllib.request.Request(f"https://github.com/users/{OWNER}/contributions")
    request.add_header("Accept-Language", "en")
    with urllib.request.urlopen(request, timeout=30) as response:
        html = response.read().decode()
    said = dict(
        re.findall(r'<tool-tip[^>]*\sfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b', html)
    )
    days = []
    for cell in re.findall(r"<td[^>]*\sdata-date=[^>]*>", html):
        value = dict(re.findall(r'\s([\w-]+)="([^"]*)"', cell))
        count = said[value["id"]]
        count = 0 if count == "No" else int(count.replace(",", ""))
        days.append((value["data-date"], count, int(value["data-level"])))
    days.sort()
    heading = re.search(r"<h2[^>]*>\s*([\d,]+)\s+contributions?\s+in the last year", html)
    total = int(heading[1].replace(",", ""))
    if len(days) < 360 or sum(count for _, count, _ in days) != total:
        raise ValueError("the profile page has changed")
    return days, total


def contributions():
    body = json.dumps({"query": CALENDAR, "variables": {"login": OWNER}}).encode()
    answer = call("graphql", body)
    if answer.get("errors"):
        raise RuntimeError(answer["errors"][0]["message"])
    collection = answer["data"]["user"]["contributionsCollection"]
    calendar = collection["contributionCalendar"]
    total = calendar["totalContributions"]
    days = [
        (day["date"], day["contributionCount"], LEVELS[day["contributionLevel"]])
        for week in calendar["weeks"]
        for day in week["contributionDays"]
    ]
    try:
        days, total = public_calendar()
    except Exception as error:  # The API's calendar is close.
        print(f"::warning::public calendar: {error}", file=sys.stderr)
    counts = [count for _, count, _ in days]
    return {
        "from": days[0][0],
        "total": total,
        "counts": counts,
        "levels": "".join(str(level) for _, _, level in days),
        **streaks(counts),
        "kinds": {
            "commits": collection["totalCommitContributions"],
            "pulls": collection["totalPullRequestContributions"],
            "issues": collection["totalIssueContributions"],
            "reviews": collection["totalPullRequestReviewContributions"],
            "repositories": collection["totalRepositoryContributions"],
            "private": collection["restrictedContributionsCount"],
        },
    }


def streaks(counts):
    longest = run = 0
    for count in counts:
        run = run + 1 if count else 0
        longest = max(longest, run)
    # A day that has only just started does not end a streak.
    past = counts[:-1] if counts and counts[-1] == 0 else counts
    current = 0
    for count in reversed(past):
        if not count:
            break
        current += 1
    return {
        "currentStreak": current,
        "longestStreak": longest,
        "activeDays": sum(1 for count in counts if count),
    }


def collect(old):
    data = {}
    parts = {
        "profile": profile,
        "socials": socials,
        "repos": lambda: repositories(old),
        "releases": lambda: releases(old),
        "languages": languages,
        "contributions": contributions,
        "threads": threads,
    }
    for name, fetch in parts.items():
        try:
            data[name] = fetch()
        except Exception as error:  # Keep the last good value for this part.
            print(f"::warning::{name}: {error}", file=sys.stderr)
            data[name] = old.get(name)
    return data


# --- README ----------------------------------------------------------------


def replace(text, name, new):
    pattern = rf"(<!-- live:{name} -->).*?(<!-- /live -->)"
    text, count = re.subn(pattern, lambda m: m[1] + new + m[2], text, flags=re.S)
    if count != 1:
        raise SystemExit(f"README.md needs exactly one live:{name} block, found {count}")
    return text


def long_date(iso):
    day = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    return f"{day.day} {day:%B %Y}"


def slug(name):
    return name.lower().replace("+", "p")


def draw_languages(shares):
    ICONS.mkdir(parents=True, exist_ok=True)
    x, bars = 0, ""
    for item in shares:
        width = item["share"] * 10
        bars += f'<rect x="{x}" width="{width - 3}" height="28" fill="{item["colour"]}"/>'
        x += width
        (ICONS / f"{slug(item['name'])}.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" width="12" height="12">'
            f'<circle cx="6" cy="6" r="5" fill="{item["colour"]}"/></svg>\n'
        )
    (ICONS / "bar.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 28" width="1000" height="28"'
        f' preserveAspectRatio="none">{bars}</svg>\n'
    )


def live_picture(of, alt, size):
    """A picture that api/picture.ts draws at the moment somebody looks. The alt text is from the last update."""
    source = f"{PICTURES}?of={of}"
    return (
        f'<picture><source media="(prefers-color-scheme: dark)" srcset="{source}&amp;theme=dark">'
        f'<img src="{source}" alt="{alt}" {size}></picture>'
    )


def update_readme(data):
    text = README.read_text(encoding="utf-8")
    for repo in RELEASES:
        newest = next((r for r in data["releases"] or [] if r["repo"] == repo), None)
        if newest:
            link = f'<a href="{newest["url"]}">{newest["tag"]}</a>'
            text = replace(text, repo, f'{link}, {long_date(newest["publishedAt"])}')
    if shares := data["languages"]:
        draw_languages(shares)
        alt = ", ".join(f"{s['name']} {s['share']}%" for s in shares)
        chips = "\n".join(
            f'<kbd><img src="assets/icons/languages/{slug(s["name"])}.svg" alt="" width="10"'
            f' align="absmiddle">&nbsp;{s["name"]}&nbsp;{s["share"]}%</kbd>'
            for s in shares
        )
        bar = f'<img src="assets/icons/languages/bar.svg" alt="{alt}" width="1000" height="10">'
        text = replace(text, "languages", f"\n{bar}\n<br>\n{chips}\n")
    if calendar := data["contributions"]:
        total, line = f"{calendar['total']:,}", 'height="20" align="absmiddle"'
        facts = [
            ("contributions in the last year", live_picture("total", total, line)),
            ("active days", live_picture("active", calendar["activeDays"], line)),
            ("days in the current streak", live_picture("streak", calendar["currentStreak"], line)),
            ("days in the longest streak", live_picture("longest", calendar["longestStreak"], line)),
        ]
        if kinds := calendar.get("kinds"):
            facts += [
                ("commits", f"{kinds['commits']:,}"),
                ("pull requests opened", f"{kinds['pulls']:,}"),
                ("issues opened", f"{kinds['issues']:,}"),
                ("pull request reviews", f"{kinds['reviews']:,}"),
            ]
        cells = [
            f'<td align="center" width="25%"><strong>{value}</strong><br><sub>{label}</sub></td>'
            for label, value in facts
        ]
        rows = "\n</tr>\n<tr>\n".join("\n".join(cells[i : i + 4]) for i in range(0, len(cells), 4))
        picture = live_picture(
            "calendar", f"Contribution calendar: {total} contributions in the last year", 'width="1000"'
        )
        text = replace(
            text,
            "activity",
            f'\n<tr>\n<td colspan="4">{picture}</td>\n</tr>\n<tr>\n{rows}\n</tr>\n',
        )
    README.write_text(text, encoding="utf-8")


def read(path):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def write(path, data, now):
    stamped = {"generatedAt": now.isoformat().replace("+00:00", "Z"), **data}
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(stamped, ensure_ascii=False, separators=(",", ":"))
    path.write_text(text + "\n", encoding="utf-8")


def pause(now):
    """How long to leave main alone, from the number of updates in the last 24 hours."""
    day = (now - timedelta(days=1)).isoformat().replace("+00:00", "Z")
    try:
        done = repo_call(f"{OWNER}/commits?path=public/data/github.json&since={day}&per_page={QUICK}")
        return SHORT if len(done) < QUICK else PAUSE
    except Exception as error:
        print(f"::warning::commits: {error}", file=sys.stderr)
        return PAUSE


def due(data, old, now):
    """Whether the README and the copy inside the website are written again."""
    if data == {key: value for key, value in old.items() if key != "generatedAt"}:
        return False
    if not old or data["releases"] != old.get("releases"):
        return True
    return now - datetime.fromisoformat(old["generatedAt"].replace("Z", "+00:00")) >= pause(now)


def main():
    now = datetime.now(timezone.utc).replace(microsecond=0)
    live = os.environ.get("LIVE_FILE")
    old = read(DATA)
    data = collect((read(live) if live else {}) or old)
    if live:
        write(Path(live), data, now)
    if due(data, old, now):
        update_readme(data)
        write(DATA, data, now)
        if output := os.environ.get("GITHUB_OUTPUT"):
            with open(output, "a", encoding="utf-8") as file:
                file.write("main=true\n")


if __name__ == "__main__":
    main()
