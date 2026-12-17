# Licenses of the third-party skills and hooks this folder ships

🔴 **Why this file exists.** Five of the skills in `templates/skills/` are **adapted copies**
of files other people published under the **MIT** license. MIT allows using, copying,
modifying, **selling** and redistributing — on **one** condition: *the copyright notice and the
license text go with every copy or substantial part of the work*. This file is that notice, and
it **has to travel with the folder**.

*(Checked through the GitHub API on 15/09/2026 and again on 23/09/2026, repository by repository.)*

| Skill in this folder | Comes from | Copyright holder | License |
|---|---|---|---|
| `grill-me` | `mattpocock/skills` | Copyright (c) 2026 Matt Pocock | MIT |
| `handoff` | `mattpocock/skills` | Copyright (c) 2026 Matt Pocock | MIT |
| `diagnosing-bugs` | `mattpocock/skills` | Copyright (c) 2026 Matt Pocock | MIT |
| `find-skills` | `vercel-labs/skills` | Copyright (c) 2026 Vercel, Inc. | MIT |
| `watch` | `bradautomates/claude-video` | Copyright (c) 2026 Bradley Bonanno | MIT |
| `unlazy` | `Leonxlnx/unlazy` | Copyright (c) 2026 Leonxlnx | MIT |
| `ui-polish` (upstream `emil-design-eng`) | `emilkowalski/skills` | Copyright (c) 2026 Emil Kowalski | MIT |
| hook `templates/hooks/config-protection.js` | `affaan-m/ECC` | Copyright (c) 2026 Affaan Mustafa | MIT |
| hooks `templates/hooks/secret-in-commit.js` and `templates/hooks/screen/`; `templates/library/` | `vijcoelho/project-helena` (Helena, commit `c356888`) | Copyright (c) 2026 Vitor Coelho | MIT |
| mod `templates/mods/reflect/` (in the lessons plugin, `hooks/reflect.ts`) | `BayramAnnakov/claude-reflect`, `mod/` (commit `b6c4232`) | Copyright (c) 2025 Bayram Annakov | MIT |

🔎 **`archify` (`tt-a1i/archify`), `impeccable` (`pbakaus/impeccable`) and `graphify` (`Graphify-Labs/graphify`) are
Apache 2.0** (checked through the GitHub API on 03/11/2026). They aren't copied from here: the install downloads the
author's own files, `LICENSE` included, and only our changed `SKILL.md` goes on top, saying what changed.

⚠️ **What was changed in each one is in [`CREDITS.md`](CREDITS.md).** In some, the body is
almost all the original author's — measured on 15/09/2026: in `find-skills`, **91 of the 96 lines** are
identical to the source. That's exactly why the notice below is required.

🔎 **The skills written here** (`audit-skill`, `security-audit`, `blind-review`, `promo-image`) aren't on
this list: the text is our own. `blind-review` **distills the method** of two third-party skills
(`NicholasSpisak/gauntlet-loop`, MIT, Nicholas Spisak, and `chaseai-yt/claudex-loop`, MIT, Chase AI) without
copying their text — method and idea aren't covered by copyright, and the credit is in
`CREDITS.md`. ⚠️ *Until 15/09/2026 `claudex-loop` declared no license; on 23/09/2026 its `LICENSE`
is MIT. If text from either of them ever comes in, the holder goes into the table above.*

---

## The MIT license text

The same text applies to the repositories above, each with its own holder:

```
MIT License

Copyright (c) 2026 Matt Pocock
Copyright (c) 2026 Vercel, Inc.
Copyright (c) 2026 Emil Kowalski
Copyright (c) 2026 Affaan Mustafa
Copyright (c) 2026 Vitor Coelho
Copyright (c) 2025 Bayram Annakov
Copyright (c) 2026 Bradley Bonanno
Copyright (c) 2026 Leonxlnx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```


---

## The rule, for when a new skill comes in

🔴 **Before copying any third-party file into `templates/skills/`:**

1. **Read the license in the source repository** — `gh api repos/<owner>/<repo>/license --jq '.license.spdx_id'` answers in one call.
2. **MIT, Apache 2.0, BSD:** it can come in, **and the holder goes into the table above** — copy the `Copyright (c)` line from its `LICENSE`, don't make it up.
3. **No declared license, or a license that forbids commercial use** (CC-BY-NC, for example): **don't copy the file.** Install it with the vendor's command, or rewrite the method in your own words and give credit.
4. **CC-BY:** allowed, with visible attribution — and state the license version.
