# PDF export via the original M5 data sheet template

## Goal

"Download PDF" fills the original fillable data sheet `Datenblaetter_M5edit2.pdf` locally
(pdf-lib) instead of compiling LaTeX on texlive.net. Filling follows the publisher's
`Datenblatt_Guide.pdf`. "Download LaTeX" stays unchanged.

## Template

The template is not part of the repository or the build. Users download it from the archived
midgard-online.de page and import it on the Rules view together with the rule files;
`SheetTemplateStorage` validates it (`PdfSheetService.isSupportedTemplate`) and keeps it in
IndexedDB (`M5-Chronist-Assets`). Backups include it. Without an imported template the export
shows a dialog with the download link.

3 landscape A4 pages, 811 text fields with descriptive names (e.g. `Fertigkeit0.EW`):

| Page | Sheet          | Capacity                                              |
|------|----------------|-------------------------------------------------------|
| 0    | Figurenblatt   | 57 skill rows (28 + 29) + fixed Abwehr/Resistenz/Zaubern |
| 1    | Abenteuerblatt | 35 skill rows (24 + 11), 29 weapon rows (21 + 8), Raufen |
| 2    | Zauberblatt    | 20 spell rows (12 + 8), 7 magic item rows           |

Field names are mapped once to semantic names in `src/services/pdfSheetFields.ts`.

## Architecture

- `PdfSheetService.buildSheet(character, rules): SheetPage[]` — pure mapping; each page is
  `{ template: 0|1|2, values: Record<fieldName, string>, title?: string }`.
- `PdfSheetService.render(templateBytes, pages): Promise<Uint8Array>` — loads pdf-lib
  dynamically, builds one copy of the template page per sheet page, renames fields on
  every page with a page prefix (`p<n>.`) so values are not shared, fills them, and
  shrinks the font size of text that does not fit.
- The result remains a fillable form.
- The template comes from IndexedDB, so the export works offline once it is imported. The
  template's field scripts and e-mail button are dropped, and duplicate widget entries are
  removed so text is not drawn twice.

## Fill rules

Figurenblatt (values without Leiteigenschaft bonus):
- Figur, Spieler, Typ, Grad, Spezialisierung (weapon specializations or Magier spell
  specialization), properties St…B, Raufen, bonuses AusB/SchB/AnB/AbB/Res (Bg/Bk)/ZauB,
  LP/AP max, GG/SG, Alter, Händigkeit, Größe, Gestalt, Gewicht, Stand, Heimat, Glaube.
- Besondere Merkmale: race and gender.
- Skills: raw FW (stacked skills: effective FW) and PP; Abwehr, Resistenz, Zaubern in fixed
  rows; senses in the bottom line (raw modifier).
- ES/EP/Geld table: first column only (today's date, totalEs, availableEp, gold).

Abenteuerblatt (values with bonuses):
- No game rules in the export: every value comes from the rule data or from the existing
  sheet logic of the app (`SheetSkillService` rows, `buildCombatRows` in `CombatUtils`).
- Figur, Grad, Typ, GG, SG, properties; Abwehr, Resistenz (Geist/Körper) from the combat rows;
  Zaubern EW from the sheet skill rows (unlearned value in brackets); skill EW and PP from
  `SheetSkillService`.
- LP/AP maximum in the dedicated max fields; Schaden/Angriff/Abwehr bonus.
- Weapons and Raufen: EW and damage from the combat rows; Nah = AP-Schutz for defensive
  weapons, first distance for ranged weapons.
- Left empty (no rule data): Abwehr mit Verteidigungswaffe, PP per process.
- Senses: raw innate modifier (as on the Figurenblatt).

Zauberblatt:
- Figur, Grad, Typ, Zaubern+ (EW).
- Per spell: AP, Prozess (spellGroup), Zauber, Zauberdauer, Reichweite, Wirkungsbereich,
  Wirkungsdauer, Wirk.ziel (targetType), Art (spellType).
- Wirkung holds only a book reference: `Arkanum S. 57` → `ARK 57`. Prefixes:
  Arkanum→ARK, Ars Armorum→ARS, Mysterium→MYS, Kodex→KOD, Bestiarium→BES; unknown
  sources are kept verbatim.
- Kampfverse (`spellGroup === 'Kampfverse'`) are excluded here.
- Magic inventory items (`magisch`): name + description.

Kampftechniken & Kampfverse (Zauberblatt template, page label overwritten):
- Techniques first: AP, Prozess = form, Zauber = name, Wirkung = reference. Other fields
  stay empty.
- Then Kampfverse with all spell fields.

## Overflow

When a section is full, another page of the same template is appended with the header data
repeated; the overflowing section continues there, other sections stay empty. Page order:
Figurenblatt(s), Abenteuerblatt(s), Zauberblatt(s), Kampftechniken page(s). Zauberblatt and
technique pages only appear when there is content.

## Out of scope

Armour/RK (no armour model), Geburtsdatum, equipment back side.

## Verification

`npm run build`; a scratch script renders a sample character with many spells/techniques,
converted with `pdftoppm` and inspected visually.
