# PDF Sheet Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** "Download PDF" fills the original fillable M5 template locally instead of compiling LaTeX remotely.

**Architecture:** `PdfSheetService.buildSheet()` maps a character to a list of template pages with field values (pure); `render()` assembles pages with pdf-lib (loaded dynamically), renames fields per page, fills them and shrinks overlong text. Field names live in `pdfSheetFields.ts`.

**Tech Stack:** Vue 3, TypeScript, Vite, pdf-lib.

Spec: `docs/superpowers/specs/2026-11-14-pdf-sheet-export-design.md`. The project has no test runner; the
verification gate is `npm run build` plus a scratch render script inspected with `pdftoppm`.

---

> **Superseded detail:** the template is no longer committed or bundled. Users import
> `Datenblaetter_M5edit2.pdf` on the Rules view (stored in IndexedDB, included in backups); see
> the spec for the current design.

### Task 1: Dependency

**Files:** `package.json`

- [ ] `npm install pdf-lib`
- [ ] Commit the dependency.

### Task 2: Field map

**Files:** Create `src/services/pdfSheetFields.ts`

- [ ] Export `FIGUREN`, `ABENTEUER`, `ZAUBER` constants with semantic names → template field names
  (row arrays for skills, weapons, spells, magic items), e.g. `Fertigkeit<i>.Name/EW/PP`
  (Figurenblatt 0–56, Abenteuerblatt 57–91), `Waffe<i>.*`, `Zauber<i>.*`, `Gegenstand<i>.*`:
  - Figurenblatt: 57 skill rows (28 + 29) plus fixed Abwehr/Resistenz/Zaubern rows.
  - Abenteuerblatt: skills 24 + 11 rows, weapons 21 + 8 rows, Raufen.
  - Zauberblatt: spells 12 + 8 rows of 10 fields, 7 magic item rows.

### Task 3: Shared damage helper

**Files:** Create `src/services/CombatUtils.ts`; modify `src/views/CharacterView.vue`

- [ ] Move `addDamageBonus` from `CharacterView.vue` into `CombatUtils.ts` (exported), import it in the view.

### Task 4: `buildSheet`

**Files:** Create `src/services/PdfSheetService.ts`

- [ ] Types `SheetTemplate = 'figuren' | 'abenteuer' | 'zauber'`, `SheetPage { template; values; label? }`.
- [ ] `bookRef(source)`: `Arkanum S. 57` → `ARK 57`.
- [ ] Figurenblatt pages (overflow on skill rows), Abenteuerblatt pages (overflow on skills or weapons),
  Zauberblatt pages (non-Kampfverse spells, magic items on first page), technique pages
  (techniques, then Kampfverse) with label "Kampftechniken & Kampfverse".

### Task 5: `render`

- [ ] For each page: load template, remove the unused pages, rename root fields `p<n>.<name>`,
  fill values with auto-shrink, copy into the result document, register the fields in the
  result AcroForm; overwrite the page label for technique pages.

### Task 6: Wire the view

**Files:** `src/views/CharacterView.vue`, `src/constants/ui.ts`

- [ ] `exportPdf()` loads the imported template from `SheetTemplateStorage` (dialog with download link if missing), calls the service, saves via `saveFileAs(blob, '<name>.pdf', 'application/pdf')`.
- [ ] Remove the texlive.net form post and the online gating of the PDF button.

### Task 7: Verify

- [ ] `npm run build` passes.
- [ ] Scratch script (`npx tsx`) renders a sample character from `tools/rules` data with > 20 spells, techniques and Kampfverse; render with `pdftoppm` and inspect each page.
- [ ] Commit.
