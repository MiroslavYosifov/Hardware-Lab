# Hardware Lab: analysis of the generated tutorials and improvement roadmap

Status: December 2026. This covers the 13 original pages, now kept unchanged in [`legacy/`](../legacy/).

## 1. What exists today

| Family | Files | Engine | Language | Lessons |
|---|---|---|---|---|
| Foundations | `hardware-lab.html` | **lab**: free-form interactive render, "why / try / extra" text, quiz with feedback per answer | EN | 12 |
| Systems course | `02-electronics` … `07-computer`, plus `hardware-systems-bg.html` (all parts in one file) | **sim**: parameters → model produces step rows → prediction → challenge → trade-off comparison, notes | BG | 50 + "program the CPU" project |
| Component deep dives | `cpu-lab`, `ram-lab`, `ssd-lab`, `gpu-lab`, `display-lab` | **lab** (same engine as foundations; ~47 differing lines) | BG | 5 each |

Each file is fully self-contained: CSS, JS engine, lesson content and SVG diagram code are all inline.

## 2. Structural problems

### 2.1 Duplication
- The CSS is byte-identical inside each family: 7 copies of the 558-line systems stylesheet and 5 copies of the 387-line lab stylesheet. The EN foundations stylesheet is a third variant.
- About 80% of each file's JavaScript is the same engine. Only ~200 lines per file are lesson data.
- Every split systems file (02–07) ships the `diagram()` switch and the source list for **all 50 lessons**. Five sixths of that code is unused in each file.
- `hardware-systems-bg.html` repeats 02–07 completely. A fix has to be made in 7 places.

### 2.2 No site around the pages
- No page links to another. There is no landing page and no way to move from one part to the next.
- All seven systems files have the same `<title>`.
- No URL state: you can't link to a single lesson, and the browser Back button does nothing inside a course.

### 2.3 Content is hard-wired into code
- Systems lessons are positional calls: `L(id, name, title, theory, glossary, settings, fields, model, target, hint, answer, trade, sample)`. The glossary, settings and trade-off text are packed into strings split on `|` and `;`.
- The step-by-step explanations are Bulgarian template strings **inside the model functions** (e.g. `` `${name} работи ${n} единици до t = ${t}` ``).
- So text can't be translated, edited by a non-programmer, or stored in a database without first separating it from the logic.

### 2.4 Not ready for two languages
- `<html lang>` is fixed per file.
- `fmt()` hard-codes a decimal comma in BG files and a point in the EN file.
- Prediction answers are sorted with `localeCompare(..., 'bg')`.
- All UI labels ("Напред", "Старт", "Подсказка", …) are inline literals.

### 2.5 Numbering and identity
- The systems parts are labelled 02–06 plus ★ for the project. Part 01 doesn't exist.
- Lesson IDs `03a`, `04a`, `05a`, `07a`, `08a` show lessons inserted after the fact. The numeric IDs are both display numbers and storage keys, so renumbering would break saved progress.

### 2.6 Progress storage
- There are three unrelated localStorage schemes: `hardware-journey-bg-v2`, `hardware-lab.bg.<PART>.v1` and `hardware-workbook.en.v1`.
- All seven systems files share `hardware-journey-bg-v2`. Opening part 03 overwrites the "last lesson" saved by part 04.
- There is no single model of a learner's progress to move to a server later.

### 2.7 Bugs and fragile spots
- `go()` builds the Back/Next buttons from the raw argument `n` instead of the clamped `active` (`legacy/04-systems.html:1124`).
- The CPU project shows `/ 12` as a literal.
- The progress bar markup has `aria-valuemax="5"` (it is corrected at runtime).
- Everything is rendered through `innerHTML`. That is acceptable while all content is static and authored by us. It must be escaped or sanitised once content comes from a database.

### 2.8 Uneven features
| Feature | sim lessons | lab lessons |
|---|---|---|
| Prediction before running | ✓ | – |
| Challenge with hint | ✓ | partly ("try") |
| Trade-off comparison | ✓ | – |
| Quiz with explanation per answer | – | ✓ |
| Personal notes + export | ✓ | – |
| "Why it matters" / extra reading | – | ✓ |

## 3. What can be explained better

1. **No beginner ramp in Bulgarian.** The systems course opens with MOSFETs and CMOS inverters. The EN foundations course (bits and bytes, logic gates, what each part of a computer does) is exactly the missing Part 01, but it exists only in English.
2. **Theory paragraphs are too dense.** A single paragraph often introduces 3–5 new ideas and mixes them with the model's simplifications.
   - Example: lesson 04 "Паралелно ядро" covers out-of-order execution, waiting for data and register renaming in three sentences.
   - Proposed lesson text structure:
     - **Hook**: the question.
     - **Core idea**: 2–3 sentences.
     - **How this model simplifies**: the assumptions, kept separate.
     - **Takeaways**: after the experiment. Sim lessons have none today.
3. **Ordering problems.**
   - 05 Cache coherence (MESI) comes before 05a Cache hierarchy, so coherence is taught before caches.
   - 15 Processes and threads draws physical frames (F2/F8) and page tables. Those are only explained in 18 Virtual memory.
   - 04 Out-of-order core assumes a pipeline. Pipelining is taught only in the CPU deep dive, which is not linked.
4. **Jargon used but not in the glossary.**
   - 04: register renaming.
   - 16: FCFS and Round Robin (the glossary has only quantum and starvation).
   - 18: dirty pages and FIFO (FIFO is defined in 05a, not here).
5. **Inconsistent terminology.**
   - Some terms are left in English: Starvation, Heap, Stack frame, User mode, Kernel mode, Page fault, Out-of-order, Superscalar.
   - Others are translated: Квант, Корен, Цикъл, Асоциативност.
   - The same concept appears twice: "Prefetch" in 05 and "Предварително зареждане" in 05a.
   - Proposed rule: Bulgarian term with the English original in brackets on first use (e.g. "гладуване (starvation)"), and one shared bilingual glossary.
6. **Missing link to real life.** The foundations course ties every lesson to drawing a sprite in a game. Most systems lessons never say where the learner meets the concept. One line per lesson ("where you meet this") would fix that.
7. **Overlaps without cross-links.**
   - Foundations ↔ systems: race conditions ↔ 23, virtual memory ↔ 18, cache locality ↔ 34, cores and speedup ↔ 36, GPU and frames ↔ 38, find the bottleneck ↔ 40.
   - Deep dives ↔ systems: CPU branch prediction ↔ 04a, cache organisation ↔ 05a, two cores ↔ 05.
   - These can stay as an intro level and a deeper level, but each should say "you saw a simpler version in …" and link to it.
8. **Smaller points.**
   - Sources are listed per part. They should be per lesson.
   - Several trade-off boxes use abstract "cost" without naming the unit.

## 4. Target structure (phase 1, static)

- **One learning path plus deep dives.**
  - 01 Foundations → 02 Electronics → 03 Architecture → 04 Systems → 05 Runtime → 06 Performance → 07 Build an 8-bit computer.
  - The five component labs become optional deep dives, linked from related lessons.
- **One app, built with Vite** (plain JavaScript, no framework), deployed to GitHub Pages.
  - Hash routing: `#/bg/systems/virtual-memory`.
- **Shared core:**
  - router, i18n (`t()`, `Intl.NumberFormat`, `Intl.Collator`);
  - storage behind an adapter: localStorage now, API later;
  - SVG and DOM helpers;
  - two lesson engines, `sim` and `lab`, sharing one shell: sidebar, glossary and search dialog, notes, progress.
- **Content separated from logic:**
  - `src/content/{bg,en}/<module>.json` holds all text of one module, with `{placeholders}`.
  - `src/lessons/<module>/index.js` holds the models, diagrams and challenge answers. Models emit text keys, not sentences.
  - (Built per module rather than per lesson: a module is the unit that is loaded, translated and reviewed.)
- **Stable slugs** replace the `03a`-style IDs. Display numbers come from the order in the registry.

## 5. Phase 2 (server + database)

The JSON content files are designed to map directly onto tables:

```
course(id, slug, order)
module(id, course_id, slug, order, kind: path|deepdive)
lesson(id, module_id, slug, order, engine: sim|lab)
lesson_text(lesson_id, lang, title, hook, core, assumptions, takeaways, where_you_meet_it, steps jsonb, challenge, hint, tradeoff)
glossary_term(id, slug) / glossary_text(term_id, lang, name, original, definition, example)
lesson_term(lesson_id, term_id)
quiz_question(id, lesson_id, order, correct_index) / quiz_text(question_id, lang, question, options jsonb, feedback jsonb)
source(id, lesson_id, url, lang) / source_text(source_id, lang, label)
user(id, …) / user_progress(user_id, lesson_id, completed_at, last_state jsonb) / user_note(user_id, lesson_id, body, updated_at)
```

Interactive models and diagrams stay as front-end code. Only text, structure and user data move to the server. The `storage.js` adapter is the single place to switch from localStorage to API calls. Once text comes from the server, rendering has to escape it (see 2.7).
