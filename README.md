<h1><picture><source media="(prefers-color-scheme: dark)" srcset="assets/header/name-dark.svg"><img src="assets/header/name.svg" alt="Abdelrahman Mostafa" width="100%"></picture></h1>

**Aspiring computer scientist and engineer.** I am an Egyptian student in Saudi Arabia. I build security tools, tools for AI coding agents, and simulations.

<a href="https://github.com/AbdelrahmanMostafa-Eng"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/social/github-dark.svg"><img src="assets/logos/social/github.svg" alt="GitHub logo" width="20" height="20" align="absmiddle"></picture></a>&nbsp;&nbsp;<a href="https://github.com/AbdelrahmanMostafa-Eng">GitHub</a>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
<a href="https://www.linkedin.com/in/abdelrahmanmostafa-eng"><img src="assets/logos/social/linkedin.svg" alt="LinkedIn logo" width="20" height="20" align="absmiddle"></a>&nbsp;&nbsp;<a href="https://www.linkedin.com/in/abdelrahmanmostafa-eng">LinkedIn</a>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
<a href="https://www.instagram.com/abdelrahman_abouelkhair/"><img src="assets/logos/social/instagram.svg" alt="Instagram logo" width="20" height="20" align="absmiddle"></a>&nbsp;&nbsp;<a href="https://www.instagram.com/abdelrahman_abouelkhair/">Instagram</a>

## About me

<table>
<tr>
<td width="22%"><strong>Now</strong></td>
<td width="78%">Finishing high school and preparing my university application</td>
</tr>
<tr>
<td width="22%"><strong>School</strong></td>
<td width="78%">American curriculum, Cognia-accredited, in Saudi Arabia</td>
</tr>
<tr>
<td width="22%"><strong>GPA</strong></td>
<td width="78%">4.0</td>
</tr>
<tr>
<td width="22%"><strong>SAT</strong></td>
<td width="78%">1490 in one sitting: 780 Math, 710 Reading and Writing</td>
</tr>
<tr>
<td width="22%"><strong>AP exams</strong></td>
<td width="78%">Not available through my school</td>
</tr>
<tr>
<td width="22%"><strong>Portfolio</strong></td>
<td width="78%"><a href="https://abdelrahmanmostafa-eng.vercel.app">abdelrahmanmostafa-eng.vercel.app</a></td>
</tr>
</table>

## Academic direction

<table>
<tr>
<td width="60%" valign="top">
<br>
<picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/universities/university-of-gothenburg.png"><img src="assets/logos/universities/university-of-gothenburg.png" alt="University of Gothenburg seal" width="120"></picture>
<br><br>
<strong>University of Gothenburg</strong>, Sweden<br>
<a href="https://www.gu.se/en/study-gothenburg/bachelors-programme-in-computer-science-and-ai-n1cai">BSc Computer Science and AI</a>
<br><br>
My main goal. I plan to apply in 2027.
<br><br>
</td>
<td width="40%" valign="top">
<br>
<picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/universities/aalto-university-dark.svg"><img src="assets/logos/universities/aalto-university.svg" alt="Aalto University logo" width="112"></picture>
<br><br>
<strong>Aalto University</strong>, Finland<br>
<a href="https://www.aalto.fi/en/study-options/computer-science-master-of-science-technology">MSc Computer Science</a>, Secure Systems
<br><br>
My goal after my bachelor's.
<br><br>
</td>
</tr>
</table>

| When | Plan |
| :--- | :--- |
| **2026–2027** | Complete high school and prepare my application |
| **2027** | Apply to the University of Gothenburg |
| **During my bachelor's** | Build strong foundations and substantial projects, pursue research and internships, and explore international exchange |
| **After graduating** | Apply to Aalto University for my master's |

These are goals. I have not been admitted to either university, and neither endorses this profile. The full plan is in my [roadmap](ROADMAP.md).

## Main projects

### [Pharaohs](https://github.com/AbdelrahmanMostafa-Eng/pharaohs)

A risk check for AI coding agents. It rates a task from low to critical, lists the controls it needs, and can block a dangerous command before the agent runs it.

```console
$ pharaohs assess --text "rm -rf ~" --human | head -4
Risk: CRITICAL
Workflow: high-assurance
Task type: feature
Confirmation required: yes
```

- The same text always gets the same rating, with no AI model call.
- Works as a hook in Claude Code, where it answers `deny` to the command above.
- Built with Python and no runtime dependencies. The website uses Astro and TypeScript.

[Live site](https://pharaohs-agents.vercel.app) · [Repository](https://github.com/AbdelrahmanMostafa-Eng/pharaohs) · [Install](https://github.com/AbdelrahmanMostafa-Eng/pharaohs#install)

### [Diarist](https://github.com/AbdelrahmanMostafa-Eng/diarist)

Encrypted, local memory for AI coding agents. Record a decision once, and later sessions can read it back.

```console
$ diarist record "Use SQLite for the local memory store" --kind decision | jq -r .status
recorded
$ grep -c "Use SQLite" .diarist/context.db
0
$ diarist fetch . | jq -r '.memories[].content'
Use SQLite for the local memory store
```

- Memories are encrypted in a SQLite database inside the project, so a text search of the file finds nothing.
- No server, no account and no network access.
- Built with Python and published on PyPI.

[Live site](https://diarist-agents.vercel.app) · [Repository](https://github.com/AbdelrahmanMostafa-Eng/diarist) · [PyPI](https://pypi.org/project/diarist/) · [Install](https://github.com/AbdelrahmanMostafa-Eng/diarist#install)

### Other projects

Smaller projects, beside the two above:

- [FieldShift](https://github.com/AbdelrahmanMostafa-Eng/fieldshift): a decision aid for farmers, built for the NASA Space Apps Challenge 2026
- [LureRadar](https://github.com/AbdelrahmanMostafa-Eng/LureRadar): spots scam links and fake game downloads
- [FSAE Telemetry Simulator](https://github.com/AbdelrahmanMostafa-Eng/fsae-telemetry-simulator) and [Vehicle Dynamics Calculator](https://github.com/AbdelrahmanMostafa-Eng/vehicle-dynamics-calculator): motorsport simulation in Python
- [Torqon](https://github.com/AbdelrahmanMostafa-Eng/torqon): an automotive AI platform, in development with no public code yet

[See all repositories](https://github.com/AbdelrahmanMostafa-Eng?tab=repositories)

## Technologies

<table>
<tr>
<td width="22%"><strong>Languages</strong></td>
<td width="78%">
<kbd><img src="assets/logos/tech/python.svg" alt="Python logo" width="20" height="20" align="absmiddle">&nbsp;Python</kbd>
<kbd><img src="assets/logos/tech/typescript.svg" alt="TypeScript logo" width="20" height="20" align="absmiddle">&nbsp;TypeScript</kbd>
<kbd><img src="assets/logos/tech/javascript.svg" alt="JavaScript logo" width="20" height="20" align="absmiddle">&nbsp;JavaScript</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/rust-dark.svg"><img src="assets/logos/tech/rust.svg" alt="Rust logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Rust</kbd>
<kbd><img src="assets/logos/tech/cplusplus.svg" alt="C++ logo" width="20" height="20" align="absmiddle">&nbsp;C++</kbd>
</td>
</tr>
<tr>
<td width="22%"><strong>Web</strong></td>
<td width="78%">
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/nextjs-dark.svg"><img src="assets/logos/tech/nextjs.svg" alt="Next.js logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Next.js</kbd>
<kbd><img src="assets/logos/tech/react.svg" alt="React logo" width="20" height="20" align="absmiddle">&nbsp;React</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/astro-dark.svg"><img src="assets/logos/tech/astro.svg" alt="Astro logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Astro</kbd>
<kbd><img src="assets/logos/tech/tailwindcss.svg" alt="Tailwind CSS logo" width="20" height="20" align="absmiddle">&nbsp;Tailwind&nbsp;CSS</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/threejs-dark.svg"><img src="assets/logos/tech/threejs.svg" alt="Three.js logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Three.js</kbd>
<kbd><img src="assets/logos/tech/maplibre.svg" alt="MapLibre logo" width="20" height="20" align="absmiddle">&nbsp;MapLibre</kbd>
</td>
</tr>
<tr>
<td width="22%"><strong>Data</strong></td>
<td width="78%">
<kbd><img src="assets/logos/tech/numpy.svg" alt="NumPy logo" width="20" height="20" align="absmiddle">&nbsp;NumPy</kbd>
<kbd><img src="assets/logos/tech/matplotlib.svg" alt="Matplotlib logo" width="20" height="20" align="absmiddle">&nbsp;Matplotlib</kbd>
<kbd><img src="assets/logos/tech/sqlite.svg" alt="SQLite logo" width="20" height="20" align="absmiddle">&nbsp;SQLite</kbd>
<kbd><img src="assets/logos/tech/postgresql.svg" alt="PostgreSQL logo" width="20" height="20" align="absmiddle">&nbsp;PostgreSQL</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/prisma-dark.svg"><img src="assets/logos/tech/prisma.svg" alt="Prisma logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Prisma</kbd>
<kbd><img src="assets/logos/tech/supabase.svg" alt="Supabase logo" width="20" height="20" align="absmiddle">&nbsp;Supabase</kbd>
</td>
</tr>
<tr>
<td width="22%"><strong>Tools</strong></td>
<td width="78%">
<kbd><img src="assets/logos/tech/git.svg" alt="Git logo" width="20" height="20" align="absmiddle">&nbsp;Git</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/social/github-dark.svg"><img src="assets/logos/social/github.svg" alt="GitHub logo" width="20" height="20" align="absmiddle"></picture>&nbsp;GitHub</kbd>
<kbd><img src="assets/logos/tech/githubactions.svg" alt="GitHub Actions logo" width="20" height="20" align="absmiddle">&nbsp;GitHub&nbsp;Actions</kbd>
<kbd><img src="assets/logos/tech/vscode.svg" alt="Visual Studio Code logo" width="20" height="20" align="absmiddle">&nbsp;Visual&nbsp;Studio&nbsp;Code</kbd>
<kbd><img src="assets/logos/tech/docker.svg" alt="Docker logo" width="20" height="20" align="absmiddle">&nbsp;Docker</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/vercel-dark.svg"><img src="assets/logos/tech/vercel.svg" alt="Vercel logo" width="20" height="20" align="absmiddle"></picture>&nbsp;Vercel</kbd>
<kbd><img src="assets/logos/tech/pypi.svg" alt="PyPI logo" width="20" height="20" align="absmiddle">&nbsp;PyPI</kbd>
<kbd><img src="assets/logos/tech/npm.svg" alt="npm logo" width="20" height="20" align="absmiddle">&nbsp;npm</kbd>
</td>
</tr>
<tr>
<td width="22%"><strong>Testing</strong></td>
<td width="78%">
<kbd><img src="assets/logos/tech/pytest.svg" alt="pytest logo" width="20" height="20" align="absmiddle">&nbsp;pytest</kbd>
<kbd><img src="assets/logos/tech/vitest.svg" alt="Vitest logo" width="20" height="20" align="absmiddle">&nbsp;Vitest</kbd>
<kbd><img src="assets/logos/tech/playwright.svg" alt="Playwright logo" width="20" height="20" align="absmiddle">&nbsp;Playwright</kbd>
</td>
</tr>
<tr>
<td width="22%"><strong>AI</strong></td>
<td width="78%">
<kbd><img src="assets/logos/tech/claude.svg" alt="Claude logo" width="20" height="20" align="absmiddle">&nbsp;Claude</kbd>
<kbd><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/tech/v0-dark.svg"><img src="assets/logos/tech/v0.svg" alt="v0 logo" width="20" height="20" align="absmiddle"></picture>&nbsp;v0</kbd>
<kbd><img src="assets/logos/tech/codex.svg" alt="OpenAI Codex logo" width="20" height="20" align="absmiddle">&nbsp;OpenAI&nbsp;Codex</kbd>
</td>
</tr>
</table>

<details>
<summary>Where I have used them</summary>

| Technology | Projects |
| :--- | :--- |
| Python | Pharaohs, Diarist, LureRadar, FSAE Telemetry Simulator, Vehicle Dynamics Calculator |
| TypeScript | FieldShift, [Bioacademy](https://github.com/AbdelrahmanMostafa-Eng/drminasamuel), LureRadar and Pharaohs sites, portfolio site |
| JavaScript | Diarist site, FieldShift scripts |
| Rust | [BioEnv](https://github.com/AbdelrahmanMostafa-Eng/bioenv) |
| C++ | Learning, no public repository yet |
| Next.js | FieldShift, Bioacademy, portfolio site |
| Astro | LureRadar and Pharaohs sites |
| Three.js | Portfolio site |
| MapLibre | FieldShift |
| PostgreSQL, Prisma | Bioacademy |
| Supabase | Supported database host for Bioacademy |
| Docker | LureRadar, Bioacademy |
| Playwright | Pharaohs site tests |
| v0 | Portfolio site |
| OpenAI Codex | Pharaohs, Diarist, portfolio site |

</details>

## Interests

- **Computing:** computer science, artificial intelligence, software engineering, systems design
- **Security and systems:** cybersecurity, secure systems, embedded systems
- **Data and motorsport:** data analysis, simulation, vehicle dynamics, motorsport technology

## In this repository

| Path | What it holds |
| :--- | :--- |
| [`README.md`](README.md) | This profile |
| [`ROADMAP.md`](ROADMAP.md) | My academic and technical plan |
| [`app/`](app), [`components/`](components), [`lib/`](lib) | Source of my portfolio site, built with Next.js |
| [`assets/`](assets) | Header and logos, with [their sources](assets/logos/SOURCES.md) |
