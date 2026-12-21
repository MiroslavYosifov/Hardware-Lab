# Hardware Lab

[Developer guide and theme presets (BG)](docs/ARCHITECTURE.bg.md) · [Theme settings](src/styles/theme.css)

**English** · [Български](README.bg.md)

Interactive tutorials on how a computer works, from a single transistor up to the browser, the operating system and a working 8-bit CPU. Each lesson is a small simulation. You change its inputs, predict the result, step through what the hardware does, and then solve a challenge.

The site is static. It has no backend and no account, and your progress and notes stay in your browser. The site is in **Bulgarian and English**.

## What's inside

**The learning path.** It is best taken in order.

| # | Module | Lessons | What you learn |
|---|---|---|---|
| 01 | Foundations | 12 | Bits and bytes, logic gates, and the journey of one image through a computer |
| 02 | Electronics | 13 | Transistors, digital logic, the ALU, registers, caches, RAM, SSD and GPU |
| 03 | Architecture | 6 | Motherboard, PCIe, DMA and interrupts, clocks, thermals and booting |
| 04 | Operating systems | 10 | Virtual memory, processes and threads, scheduling, files and synchronisation |
| 05 | From code to hardware | 10 | JavaScript, V8, the event loop, browser rendering, networking and databases |
| 06 | Performance | 7 | Cache locality, data layout, parallelism, frame budgets and queues |
| 07 | Build an 8-bit computer | 12 | Assemble a processor from transistors up to an assembler, then program it |

**Deep dives.** These are optional and focus on one component each. Related lessons on the path link to them.

| Deep dive | Lessons | Topics |
|---|---|---|
| SSD | 17 | NAND, NVMe, wear leveling and a flash translation project |
| RAM | 20 | From DRAM and DDR to TLBs, NUMA and your own allocator |
| CPU | 25 | ISA, pipelines, cache, MESI and a core simulator |
| GPU | 24 | Parallel threads, 3D math, textures and your own rasterizer |
| Display | 18 | From subpixels and HDR to VRR and a latency simulator |
| From signal to ALU | 15 | Voltage, switches, gates, carry propagation, subtraction and overflow in an interactive 8-bit ALU |

A lesson combines:

- a question that frames it, and the core idea;
- an interactive model you can step through;
- a challenge or a short quiz to check yourself;
- glossary terms and links to related lessons;
- your own notes, which you can export.

Module 04 already uses the complete lesson template. That template adds a "how the model simplifies" note, takeaways and "where you meet this", and the other modules are being moved to it (see [Roadmap](#roadmap)).

### Theory and experiments

In 121 lessons, including every CPU, RAM, SSD, GPU and display lesson, “Go deeper” includes theory, a formula, a worked example and a problem with a separate solution. Start at `#/en/cpu/cache-organization`. Compare two passes over 9 addresses at 32 and 64 KiB, then find when a slower cache wins by missing less often. See `#/en/performance/find-bottleneck` for measurement methods.

### Translation status

| | Bulgarian | English |
|---|---|---|
| Interface | ✓ | ✓ |
| 01 Foundations | ✓ | ✓ (original) |
| 04 Operating systems | ✓ (original) | ✓ |
| From signal to ALU | ✓ (original) | ✓ |
| Other modules | ✓ (original) | ✓ |

An untranslated lesson is shown in its original language, with a short notice.

## Running it locally

It needs Node.js 22.18 or newer.

```bash
npm install
npm run dev        # dev server with hot reload
npm run build      # production build into dist/
npm run preview    # serve dist/ the way GitHub Pages will
```

URLs use the hash: `#/<lang>/<module>/<lesson>`, for example `#/en/systems/virtual-memory`. Every lesson can be linked to directly, and switching language keeps you on the same lesson.

## Project structure

```
index.html                  entry page
src/
  main.tsx                  boot, routing, language switch, translation notice
  app/                      React Router and module loading
  core/                     i18next and content loading
  store/                    Zustand and localStorage
  features/lesson/          React lesson page, labs, quizzes, guides and personal notes
  features/simulation/      interactive React models, playback panels and CPU editor
  engines/shared/           typed markup: cat(), rich(), icons, SVG primitives (TSX)
  engines/sim/              CPU interpreter and diagram helpers (TSX)
  engines/lab/              lab kit, guide and scene helpers (TSX)
  lessons/registry.ts       module order, engine and source language
  lessons/links.ts          "see also" links between lessons
  lessons/<module>/index.ts lesson logic: models, diagrams, challenge answers (.tsx with JSX)
  lessons/types.ts          contracts between lessons and engines
  content/<lang>/ui.json    interface text, module titles
  content/<lang>/<module>.json   all lesson text for one module
  features/                 catalog, lesson, theory and cache simulator
  components/               shared React components
  hooks/                    simulation lifecycle
  types/, models/           TypeScript contracts and models
  styles/                   theme, layout, components, diagrams and engine overrides
scripts/
  check-content.mjs         content and translation validator
  content/reorder.mjs       reorder the lessons of a module
  port/, golden-legacy.mjs  one-off migration from the original HTML files
tests/                      Vitest: app shell, UI regression, model regression
docs/ANALYSIS.md            analysis of the original tutorials and the roadmap
legacy/                     the original generated HTML files (kept for reference)
```

### Text is separate from logic

Lesson code never contains sentences. It refers to text by key, and the text lives in `src/content/<lang>/<module>.json`:

```js
// src/lessons/systems/index.ts
tx("virtual-memory.tlb_dava_ramkata")
tx("virtual-memory.izvazhdame_i_anulirame", { ev })   // "{ev}" placeholder
```

The same JSON shape exists for each language, and `registry.ts` records which language a module was written in. When a key is missing in one language, the other language is shown instead.

A lesson in the simulation modules has these text fields:

| Field | Purpose |
|---|---|
| `title` | the question the lesson answers |
| `core`, `assume` | the core idea; how the model simplifies reality |
| `terms[]` | glossary entries: `name` ("Term (English term)"), `def`, `example` |
| `inputs`, `fields`, `strings` | control labels, trace columns, trace sentences |
| `target`, `hint`, `trade` | the challenge, a hint, and the trade-off |
| `takeaways[]`, `where` | what to remember; where you meet this in real life |
| `quiz` | `question`, `options[]`, `answer` (index), `feedback[]` per option |

Module 04 uses the full template. The other simulation modules still have the older single `theory` paragraph and will be moved over one by one.

## Translating a module

1. Copy `src/content/bg/<module>.json` to `src/content/en/<module>.json`. You can also translate part of it: missing keys fall back to the original language.
2. Translate the text values. Keep the keys, the `{placeholders}`, the numbers and the quiz `answer` index unchanged.
3. Run `npm run check`. It reports keys that are untranslated, stale or missing, mismatched placeholders, and values that should not change.
4. Run `npm test`. The first run records a UI baseline for the new translation.

Terminology rule: use the Bulgarian term followed by the English one, "Виртуална памет (virtual memory)". Write acronyms as "TLB (Translation Lookaside Buffer)".

## Tests and checks

```bash
npm run check      # content: keys, slugs, placeholders, translation status (--strict also fails on unused keys)
npm test           # app shell tests + UI and model regression
```

The regression tests click through every state of every lesson (about 6,000 states) and compare the result with the baselines in `tests/golden/`. The model baseline runs in *key mode*, so text edits don't affect it; it only changes when a model's behaviour changes.

When a test fails because of a change you made on purpose:

```bash
UI_DIFF=1 npx vitest run tests/ui.test.js   # show which lessons and states changed
npm run golden:update                       # accept the new baseline
```

## Deployment

`.github/workflows/deploy.yml` runs the checks and the tests, builds the site, and publishes it to GitHub Pages on every push to `main`. You only need to set it up once: in the repository go to **Settings → Pages → Source** and choose **GitHub Actions**.

The build uses relative paths and hash routing, so it works from any Pages URL without configuration.

## Roadmap

- **Content:**
  - move the remaining simulation modules to the full lesson template;
  - give each lesson its own sources;
  - name the unit of every abstract "cost".
- **Phase 2, server and database:**
  - store lesson text, the glossary, quizzes and sources in a database;
  - store user progress and notes per account.

  The JSON content already has the shape of the future tables, and progress goes through one storage adapter (`src/store/progress.ts`), which is the only part that would switch from `localStorage` to API calls. Interactive models stay in front-end code. See [docs/ANALYSIS.md](docs/ANALYSIS.md#5-phase-2-server--database) for the proposed schema.
