import type { Character } from '../types/Character'
import type { RulesData } from '../types/Rules'
import type { Skill } from '../types/Skill'
import type { Spell } from '../types/Spell'
import type { EquipmentItem } from '../types/Equipment'
import type { PDFDict as PDFDictType, PDFFont, PDFObject, PDFTextField } from 'pdf-lib'
import { computeGrad } from './GradUtils'
import { resolveName } from './CharacterService'
import { sheetSkillService, type SheetSkillRow } from './SheetSkillService'
import { buildCombatRows, type CombatRowKind } from './CombatUtils'
import { UI } from '../constants/ui'
import {
  ABENTEUER, FIGUREN, ZAUBER, TEMPLATE_PAGE,
  type SkillRowFields, type SpellRowFields, type WeaponRowFields,
} from './pdfSheetFields'

/** Sheet kind, i.e. which template page a sheet page is based on. */
export type SheetTemplate = keyof typeof TEMPLATE_PAGE

/** One page of the generated sheet. */
export interface SheetPage {
  /** Template page this page is a copy of */
  template: SheetTemplate
  /** Template field name → value */
  values: Record<string, string>
  /** Replaces the small sheet label at the top left (e.g. for the technique page) */
  label?: string
}

/** Fixed rows on the sheets that are not part of the skill lists. */
const FIXED_SKILLS = new Set(['Abwehr', 'Resistenz', 'Zaubern', 'Raufen'])
const SENSE_SKILLS = new Set(['Sehen', 'Nachtsicht', 'Hören', 'Riechen', 'Sechster Sinn'])

/** Book name → abbreviation for the spell/technique reference. */
const BOOK_ABBREVIATIONS: Array<[RegExp, string]> = [
  [/^(das\s+)?arkanum$/i, 'ARK'],
  [/^ars\s+armorum$/i, 'ARS'],
  [/^(das\s+)?mysterium$/i, 'MYS'],
  [/^(der\s+)?kodex$/i, 'KOD'],
  [/^(das\s+)?bestiarium$/i, 'BES'],
]

/** Spell type → Art as used on the Zauberblatt (Gedanke, Wort, Geste). */
const SPELL_TYPE_SHORT: Record<string, string> = {
  Gedankenzauber: 'Gedanke',
  Wortzauber: 'Wort',
  Gestenzauber: 'Geste',
}

const TECHNIQUE_PAGE_LABEL = 'Kampftechniken & Kampfverse'

/**
 * Convert a source reference into the short book reference used on the sheet.
 *
 * @param source - Source such as "Arkanum S. 57" or "Der Kodex S.135+".
 * @returns E.g. "ARK 57"; unknown books are returned unchanged.
 */
export function bookRef(source: string | undefined): string {
  if (!source) return ''
  const m = source.trim().match(/^(.*?)\s*S\.\s*(\S+)$/)
  if (!m) return source.trim()
  const abbr = BOOK_ABBREVIATIONS.find(([re]) => re.test(m[1].trim()))?.[1]
  return abbr ? `${abbr} ${m[2]}` : source.trim()
}

/** Signed number for bonus fields: "+2", "-1", "0". */
function signed(n: number | undefined): string {
  const v = n ?? 0
  return v > 0 ? `+${v}` : String(v)
}

/** Value as string; empty for undefined/null. */
function str(v: string | number | undefined | null): string {
  return v === undefined || v === null ? '' : String(v)
}

/** Split a list into chunks of the given capacities (last capacity repeats). */
function paginate<T>(items: T[], capacity: number): T[][] {
  if (items.length === 0) return [[]]
  const pages: T[][] = []
  for (let i = 0; i < items.length; i += capacity) pages.push(items.slice(i, i + capacity))
  return pages
}

interface SkillEntry { name: string; value: string; pp: string }
interface WeaponEntry { name: string; value: string; damage: string; near: string }
interface SpellEntry {
  ap: string; process: string; name: string; castingTime: string; range: string
  effectArea: string; duration: string; effect: string; targetType: string; spellType: string
}

/**
 * PdfSheetService — fills the original M5 data sheet template
 * (tools/datenblatt/Datenblaetter_M5edit2.pdf) following the Datenblatt-Guide.
 *
 * @usage
 *   const pages = pdfSheetService.buildSheet(character, rules)
 *   const bytes = await pdfSheetService.render(templateBytes, pages)
 */
class PdfSheetService {

  /**
   * Map a character onto template pages. Sections that do not fit on one page
   * continue on additional pages of the same sheet.
   *
   * @param character - The character to export.
   * @param rules     - The currently active rules data.
   * @returns Pages in output order: Figuren-, Abenteuer-, Zauber- and technique sheets.
   */
  buildSheet(character: Character, rules: RulesData): SheetPage[] {
    return [
      ...this.buildFigurenblatt(character, rules),
      ...this.buildAbenteuerblatt(character, rules),
      ...this.buildZauberblatt(character, rules),
      ...this.buildTechniqueSheet(character, rules),
    ]
  }

  /**
   * Check that a PDF is the supported data sheet template (three sheets with the
   * field names of Datenblaetter_M5edit2.pdf).
   *
   * @param bytes - Content of the PDF file.
   * @returns True if the export can fill this template.
   */
  async isSupportedTemplate(bytes: ArrayBuffer | Uint8Array): Promise<boolean> {
    const { PDFDocument } = await import('pdf-lib')
    try {
      const doc = await PDFDocument.load(bytes)
      const form = doc.getForm()
      const required = [
        FIGUREN.figur, FIGUREN.skills[0].name, ABENTEUER.lpMax, ABENTEUER.weapons[0].name,
        ZAUBER.spells[0].name, ZAUBER.items[0].name,
      ]
      return doc.getPageCount() >= 3 && required.every(name => form.getFieldMaybe(name) !== undefined)
    } catch {
      return false
    }
  }

  /**
   * Fill the template and assemble the final PDF. The result stays a fillable form;
   * fields of every page are renamed with a page prefix so values are not shared.
   *
   * Text is set in the embedded Unicode font (Liberation Sans), so symbols such as ∞ render.
   *
   * @param templateBytes - Content of Datenblaetter_M5edit2.pdf.
   * @param fontBytes     - TrueType font used for the filled values.
   * @param pages         - Pages from {@link buildSheet}.
   * @returns The PDF file content.
   */
  async render(
    templateBytes: ArrayBuffer | Uint8Array,
    fontBytes: ArrayBuffer | Uint8Array,
    pages: SheetPage[],
  ): Promise<Uint8Array> {
    const [
      { PDFDocument, PDFName, PDFArray, PDFDict, PDFString, PDFHexString, PDFObjectCopier, PDFButton, rgb, degrees },
      { default: fontkit },
    ] = await Promise.all([import('pdf-lib'), import('@pdf-lib/fontkit')])

    const out = await PDFDocument.create()
    out.registerFontkit(fontkit)
    const font = await out.embedFont(fontBytes, { subset: true })
    const outFields = out.context.obj([])
    let defaultResources: PDFObject | undefined

    // 1. Assemble the pages; fields of page n are renamed to "p<n>_<name>"
    for (const [n, page] of pages.entries()) {
      const src = await PDFDocument.load(templateBytes)
      const form = src.getForm()

      // The output is a static sheet: drop push buttons (e-mail submit) and field
      // scripts, which call document-level JavaScript that is not copied and
      // reference the original field names.
      for (const f of form.getFields()) if (f instanceof PDFButton) form.removeField(f)

      // Rename root fields so that each page has its own values
      const roots = new Set<PDFDictType>()
      for (const f of form.getFields()) {
        let dict = f.acroField.dict
        dict.delete(PDFName.of('AA'))
        for (const w of f.acroField.getWidgets()) w.dict.delete(PDFName.of('AA'))
        for (let p = dict.lookupMaybe(PDFName.of('Parent'), PDFDict); p; p = p.lookupMaybe(PDFName.of('Parent'), PDFDict)) dict = p
        roots.add(dict)
      }
      for (const root of roots) {
        const name = root.lookupMaybe(PDFName.of('T'), PDFString, PDFHexString)?.decodeText() ?? ''
        root.set(PDFName.of('T'), PDFHexString.fromText(`p${n + 1}_${name}`))
      }

      const [copied] = await out.copyPages(src, [TEMPLATE_PAGE[page.template]])
      out.addPage(copied)

      // The template lists some widgets twice in /Annots, which draws their text twice
      const annots = copied.node.lookupMaybe(PDFName.of('Annots'), PDFArray)
      const annotRefs = new Set<string>()
      for (let i = annots ? annots.size() - 1 : -1; annots && i >= 0; i--) {
        const key = annots.get(i).toString()
        if (annotRefs.has(key)) annots.remove(i)
        else annotRefs.add(key)
      }

      // Register the copied root fields in the output AcroForm
      const seen = new Set<string>()
      for (let i = 0; annots && i < annots.size(); i++) {
        let ref = annots.get(i)
        let dict = out.context.lookupMaybe(ref, PDFDict)
        if (dict?.get(PDFName.of('Subtype')) !== PDFName.of('Widget')) continue
        for (let parent = dict?.get(PDFName.of('Parent')); parent; parent = dict?.get(PDFName.of('Parent'))) {
          ref = parent
          dict = out.context.lookupMaybe(parent, PDFDict)
        }
        if (dict?.get(PDFName.of('T')) && !seen.has(ref.toString())) {
          seen.add(ref.toString())
          outFields.push(ref)
        }
      }

      if (!defaultResources) {
        const dr = form.acroForm.dict.lookupMaybe(PDFName.of('DR'), PDFDict)
        if (dr) defaultResources = PDFObjectCopier.for(src.context, out.context).copy(dr)
      }

      if (page.label) {
        // Page is rotated by 90°: the label sits at the top left of the landscape view
        copied.drawRectangle({ x: 8, y: 18, width: 14, height: 90, color: rgb(1, 1, 1) })
        copied.drawText(page.label, { x: 18.5, y: 22, size: 7, font, rotate: degrees(90) })
      }
    }

    const acroForm = out.context.obj({ Fields: outFields })
    acroForm.set(PDFName.of('DA'), PDFString.of('/Helv 0 Tf 0 g'))
    if (defaultResources) acroForm.set(PDFName.of('DR'), defaultResources)
    out.catalog.set(PDFName.of('AcroForm'), out.context.register(acroForm))

    // 2. Fill all pages in the output document with the embedded font
    const form = out.getForm()
    const charset = new Set(font.getCharacterSet())
    for (const [n, page] of pages.entries()) {
      for (const [name, value] of Object.entries(page.values)) {
        if (!value) continue
        const field = form.getTextField(`p${n + 1}_${name}`)
        const text = this.toFontCharset(value, charset)
        field.setText(text)
        field.setFontSize(this.fitFontSize(field, text, font))
      }
    }
    form.updateFieldAppearances(font)

    return out.save()
  }

  // ── Sheets ──────────────────────────────────────────────────────────────────

  private buildFigurenblatt(c: Character, rules: RulesData): SheetPage[] {
    const p = c.properties
    const b = c.boni
    const pers = c.personalia
    const header: Record<string, string> = {
      [FIGUREN.figur]: c.name,
      [FIGUREN.spieler]: c.player,
      [FIGUREN.typ]: this.typeName(c, rules),
      [FIGUREN.grad]: String(computeGrad(c.totalEs)),
    }

    const values: Record<string, string> = {
      ...header,
      [FIGUREN.spezialisierung]: this.specialization(c),
      ...Object.fromEntries(Object.entries(FIGUREN.properties).map(([k, f]) => [f, str(p[k as keyof typeof p])])),
      [FIGUREN.raufen]: str(this.skillValue(c, 'Raufen')),
      [FIGUREN.ausdauer]: signed(b.AusB),
      [FIGUREN.schaden]: signed(b.SchB),
      [FIGUREN.angriff]: signed(b.AnB),
      [FIGUREN.abwehr]: signed(b.AbB),
      [FIGUREN.resistenz]: b.ResBg === b.ResBk ? signed(b.ResBg) : `${signed(b.ResBg)}/${signed(b.ResBk)}`,
      [FIGUREN.zaubern]: signed(b.ZauB),
      [FIGUREN.lpMax]: str(p.LP),
      [FIGUREN.apMax]: str(p.AP),
      [FIGUREN.gg]: str(pers?.gg),
      [FIGUREN.sg]: str(pers?.sg),
      [FIGUREN.alter]: str(pers?.alter),
      [FIGUREN.haendig]: this.handedness(pers?.haendigkeit),
      [FIGUREN.groesse]: pers?.groesse ? `${pers.groesse} cm` : '',
      [FIGUREN.gestalt]: str(pers?.gestalt),
      [FIGUREN.gewicht]: pers?.gewicht ? `${pers.gewicht} kg` : '',
      [FIGUREN.stand]: resolveName(rules.socialStatuses, c.socialStatusId),
      [FIGUREN.heimat]: resolveName(rules.origins, c.originId),
      [FIGUREN.glaube]: str(pers?.glaube),
      [FIGUREN.merkmale]: [resolveName(rules.races, c.raceId), pers?.geschlecht].filter(Boolean).join(', '),
      [FIGUREN.history.datum]: new Date().toLocaleDateString('de-DE'),
      [FIGUREN.history.es]: str(c.totalEs),
      [FIGUREN.history.ep]: str(c.availableEp),
      [FIGUREN.history.geld]: c.gold !== undefined ? `${c.gold} GS` : '',
    }

    const abwehr = c.skills.find(s => s.skillId === 'Abwehr')
    if (abwehr) {
      values[FIGUREN.abwehrRow.value] = str(abwehr.value)
      values[FIGUREN.abwehrRow.pp] = this.pp(abwehr.pp)
    }
    const resistenz = c.skills.find(s => s.skillId === 'Resistenz')
    if (resistenz) {
      values[FIGUREN.resistenzRow.value] = str(resistenz.value)
      values[FIGUREN.resistenzRow.pp] = this.pp(resistenz.pp)
    }
    const zaubern = c.skills.find(s => s.skillId === 'Zaubern')
    if (zaubern) {
      values[FIGUREN.zaubernRow.value] = str(zaubern.value)
      values[FIGUREN.zaubernRow.pp] = this.pp(zaubern.pp)
    } else {
      // Kämpfer ohne Zauberfähigkeiten tragen den ungelernten Wert in Klammern ein
      const unlearned = rules.skills.find(s => s.id === 'Zaubern')?.unlearnedValue
      if (unlearned !== undefined) values[FIGUREN.zaubernRow.value] = `(${unlearned})`
    }

    for (const sense of c.skills.filter(s => SENSE_SKILLS.has(s.skillId))) {
      // Angeborener Zuschlag auf Sinneswahrnehmungen (ohne Wahrnehmung)
      values[FIGUREN.senses[sense.skillId]] = str(sense.value)
    }

    // Fertigkeiten ohne Leiteigenschaftsbonus: zuerst allgemeine, dann Waffenfertigkeiten
    const entries = c.skills
      .filter(s => !FIXED_SKILLS.has(s.skillId) && !SENSE_SKILLS.has(s.skillId))
      .map(s => ({
        name: this.skillName(s.skillId, rules),
        value: str(this.rawValue(c, rules, s.skillId, s.value)),
        pp: this.pp(s.pp),
        weapon: this.isWeaponSkill(s.skillId, rules),
      }))
      .sort((a, b) => Number(a.weapon) - Number(b.weapon) || a.name.localeCompare(b.name, 'de'))

    return paginate(entries, FIGUREN.skills.length).map((chunk, i) => ({
      template: 'figuren',
      values: i === 0 ? { ...values, ...this.fillSkills(FIGUREN.skills, chunk) } : { ...header, ...this.fillSkills(FIGUREN.skills, chunk) },
    }))
  }

  private buildAbenteuerblatt(c: Character, rules: RulesData): SheetPage[] {
    const p = c.properties
    const b = c.boni
    const header: Record<string, string> = {
      [ABENTEUER.figur]: c.name,
      [ABENTEUER.grad]: String(computeGrad(c.totalEs)),
      [ABENTEUER.typ]: this.typeName(c, rules),
      [ABENTEUER.gg]: str(c.personalia?.gg),
      [ABENTEUER.sg]: str(c.personalia?.sg),
    }

    // Kampfwerte wie auf dem Charakterbogen der App
    const combat = buildCombatRows(c)
    const combatEw = (kind: CombatRowKind): number | undefined => combat.find(r => r.kind === kind)?.ew
    const resGeist = combatEw('resistenzGeist')
    const resKoerper = combatEw('resistenzKoerper')
    const raufen = combat.find(r => r.kind === 'raufen')

    const values: Record<string, string> = {
      ...header,
      ...Object.fromEntries(Object.entries(ABENTEUER.properties).map(([k, f]) => [f, str(p[k as keyof typeof p])])),
      [ABENTEUER.abwehr]: str(combatEw('abwehr')),
      [ABENTEUER.resistenz]: resGeist === undefined ? ''
        : resGeist === resKoerper ? str(resGeist) : `${resGeist}/${str(resKoerper)}`,
      [ABENTEUER.zaubern]: this.zaubernEw(c, rules),
      [ABENTEUER.schaden]: signed(b.SchB),
      [ABENTEUER.angriff]: signed(b.AnB),
      [ABENTEUER.abwehrBonus]: signed(b.AbB),
      [ABENTEUER.lpMax]: str(p.LP),
      [ABENTEUER.apMax]: str(p.AP),
      [ABENTEUER.raufen.value]: str(raufen?.ew),
      [ABENTEUER.raufen.damage]: str(raufen?.damageDisplay),
    }

    // Fertigkeiten mit Leiteigenschafts- und abgeleitetem Bonus
    const rows = this.skillRows(c, rules)
      .filter(r => !r.unlearned && !FIXED_SKILLS.has(r.skillId) && !this.isWeaponSkill(r.skillId, rules))
    for (const sense of c.skills.filter(s => SENSE_SKILLS.has(s.skillId))) {
      values[ABENTEUER.senses[sense.skillId]] = str(sense.value)
    }
    const skills: SkillEntry[] = rows
      .filter(r => !SENSE_SKILLS.has(r.skillId))
      .map(r => ({ name: r.name, value: str(r.displayEw), pp: this.pp(r.pp) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'))

    const weapons: WeaponEntry[] = combat
      .filter(r => r.kind === 'weapon')
      .map(r => ({
        name: r.name,
        value: str(r.ew),
        damage: str(r.damageDisplay),
        // Nah: Verteidigungswaffen AP-Schutz, Fernwaffen erste Entfernungsangabe
        near: r.isDefense ? str(r.apSchutz || '') : r.item && this.isRanged(r.item) ? str(r.item.distance?.[0]) : '',
      }))
    const skillPages = paginate(skills, ABENTEUER.skills.length)
    const weaponPages = paginate(weapons, ABENTEUER.weapons.length)
    const count = Math.max(skillPages.length, weaponPages.length)

    return Array.from({ length: count }, (_, i): SheetPage => ({
      template: 'abenteuer',
      values: {
        ...(i === 0 ? values : header),
        ...this.fillSkills(ABENTEUER.skills, skillPages[i] ?? []),
        ...this.fillWeapons(ABENTEUER.weapons, weaponPages[i] ?? []),
      },
    }))
  }

  private buildZauberblatt(c: Character, rules: RulesData): SheetPage[] {
    const spells = this.learnedSpells(c, rules).filter(s => s.spellGroup !== 'Kampfverse')
    const magicItems = (c.inventory ?? []).filter(i => i.magisch)
    if (spells.length === 0 && magicItems.length === 0) return []

    const header = this.zauberHeader(c, rules)
    const items: Record<string, string> = {}
    magicItems.slice(0, ZAUBER.items.length).forEach((item, i) => {
      items[ZAUBER.items[i].name] = item.name
      items[ZAUBER.items[i].effect] = item.description.replace(/\s+/g, ' ').trim()
    })

    return paginate(spells.map(s => this.spellEntry(s)), ZAUBER.spells.length).map((chunk, i) => ({
      template: 'zauber',
      values: { ...header, ...(i === 0 ? items : {}), ...this.fillSpells(chunk) },
    }))
  }

  private buildTechniqueSheet(c: Character, rules: RulesData): SheetPage[] {
    const techniques: SpellEntry[] = (c.techniques ?? [])
      .map(ct => rules.techniques?.find(t => t.id === ct.techniqueId))
      .filter(t => t !== undefined)
      .sort((a, b) => a.discipline.localeCompare(b.discipline, 'de') || a.level - b.level || a.name.localeCompare(b.name, 'de'))
      .map(t => ({
        ap: t.apCost, process: t.form, name: t.name, castingTime: '', range: '',
        effectArea: '', duration: '', effect: bookRef(t.source), targetType: '', spellType: '',
      }))
    const verses = this.learnedSpells(c, rules)
      .filter(s => s.spellGroup === 'Kampfverse')
      .map(s => this.spellEntry(s))

    const entries = [...techniques, ...verses]
    if (entries.length === 0) return []

    const header = this.zauberHeader(c, rules)
    return paginate(entries, ZAUBER.spells.length).map(chunk => ({
      template: 'zauber',
      label: TECHNIQUE_PAGE_LABEL,
      values: { ...header, ...this.fillSpells(chunk) },
    }))
  }

  // ── Row filling ─────────────────────────────────────────────────────────────

  private fillSkills(fields: SkillRowFields[], entries: SkillEntry[]): Record<string, string> {
    const values: Record<string, string> = {}
    entries.forEach((e, i) => {
      values[fields[i].name] = e.name
      values[fields[i].value] = e.value
      values[fields[i].pp] = e.pp
    })
    return values
  }

  private fillWeapons(fields: WeaponRowFields[], entries: WeaponEntry[]): Record<string, string> {
    const values: Record<string, string> = {}
    entries.forEach((e, i) => {
      values[fields[i].name] = e.name
      values[fields[i].value] = e.value
      values[fields[i].damage] = e.damage
      values[fields[i].near] = e.near
    })
    return values
  }

  private fillSpells(entries: SpellEntry[]): Record<string, string> {
    const values: Record<string, string> = {}
    entries.forEach((e, i) => {
      const f: SpellRowFields = ZAUBER.spells[i]
      for (const key of Object.keys(f) as Array<keyof SpellRowFields>) values[f[key]] = e[key]
    })
    return values
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  private zauberHeader(c: Character, rules: RulesData): Record<string, string> {
    return {
      [ZAUBER.figur]: c.name,
      [ZAUBER.grad]: String(computeGrad(c.totalEs)),
      [ZAUBER.typ]: this.typeName(c, rules),
      [ZAUBER.zaubern]: this.zaubernEw(c, rules),
    }
  }

  /** Skill rows as shown on the app's character sheet (bonuses come from the rule data). */
  private skillRows(c: Character, rules: RulesData): SheetSkillRow[] {
    return sheetSkillService.buildRows(c, rules, rules.skillRules ?? { splitSkills: [], multiInstanceSkills: [] })
  }

  /** EW:Zaubern as on the app's sheet; unlearned value in brackets (guide). */
  private zaubernEw(c: Character, rules: RulesData): string {
    const row = this.skillRows(c, rules).find(r => r.skillId === 'Zaubern')
    if (!row) return ''
    return row.unlearned ? `(${row.displayEw})` : str(row.displayEw)
  }

  private learnedSpells(c: Character, rules: RulesData): Spell[] {
    return c.spells
      .map(cs => rules.spells.find(s => s.id === cs.spellId))
      .filter(s => s !== undefined)
      .sort((a, b) => a.name.localeCompare(b.name, 'de'))
  }

  private spellEntry(s: Spell): SpellEntry {
    return {
      ap: s.apCost,
      process: UI.spellGroupNames[s.spellGroup] ?? s.spellGroup,
      name: s.name,
      castingTime: s.castingTime,
      range: s.range,
      effectArea: s.targetGroup ? [s.effectArea, `(${s.targetGroup})`].filter(Boolean).join(' ') : s.effectArea,
      duration: s.duration,
      effect: bookRef(s.source),
      targetType: s.targetType,
      spellType: SPELL_TYPE_SHORT[s.spellType] ?? s.spellType,
    }
  }

  private isRanged(item: EquipmentItem): boolean {
    return item.waffentyp === 'Fern' || (item.group ?? '').includes('Fern')
  }

  private skillValue(c: Character, skillId: string): number | undefined {
    return c.skills.find(s => s.skillId === skillId)?.value
  }

  /** Skill definition, resolving multi-instance skills ("Sprache:Albisch") to their base skill. */
  private skillDef(skillId: string, rules: RulesData): Skill | undefined {
    const direct = rules.skills.find(s => s.id === skillId)
    if (direct) return direct
    const multi = rules.skillRules?.multiInstanceSkills?.find(m => skillId.startsWith(m.idPrefix))
    return multi ? rules.skills.find(s => s.id === multi.baseSkillId) : undefined
  }

  private skillName(skillId: string, rules: RulesData): string {
    return rules.skills.find(s => s.id === skillId)?.name ?? skillId.replace(':', ': ')
  }

  private isWeaponSkill(skillId: string, rules: RulesData): boolean {
    return this.skillDef(skillId, rules)?.typ === 'Waffenfertigkeit'
  }

  /** FW without Leiteigenschaftsbonus; stacked skills include their base skill. */
  private rawValue(c: Character, rules: RulesData, skillId: string, value: number): number {
    const def = this.skillDef(skillId, rules)
    if (!def?.baseSkillId) return value
    return (this.skillValue(c, def.baseSkillId) ?? 0) + value
  }

  private pp(pp: number | undefined): string {
    return pp ? String(pp) : ''
  }

  private typeName(c: Character, rules: RulesData): string {
    return resolveName(rules.types, c.typeId)
  }

  private specialization(c: Character): string {
    const parts = [...(c.weaponSpecializations ?? [])]
    if (c.spellSpecialization) parts.push(UI.spellGroupNames[c.spellSpecialization] ?? c.spellSpecialization)
    return parts.join(', ')
  }

  /** "rechts" → "rechts" (label "händig" is printed), "beidhändig" → "beid". */
  private handedness(h: string | undefined): string {
    if (!h) return ''
    return h.replace(/händig$/i, '')
  }

  /**
   * Drop characters the font has no glyph for (e.g. private-use artefacts from
   * PDF-extracted rule data); line breaks are kept for multiline fields.
   */
  private toFontCharset(text: string, charset: Set<number>): string {
    let result = ''
    for (const ch of text.normalize('NFC')) {
      if (ch === '\n' || charset.has(ch.codePointAt(0)!)) result += ch
    }
    return result
  }

  /** Largest font size (≤ field default) at which the text fits into the field. */
  private fitFontSize(field: PDFTextField, text: string, font: PDFFont): number {
    const rect = field.acroField.getWidgets()[0].getRectangle()
    // Page is rotated: the widget's height is the visible text width
    const width = Math.max(rect.width, rect.height) - 4
    const height = Math.min(rect.width, rect.height)
    const da = field.acroField.getDefaultAppearance() ?? ''
    const daSize = Number(/(\d+(?:\.\d+)?)\s+Tf/.exec(da)?.[1] ?? 0)
    const max = Math.min(daSize > 0 ? daSize : 10, height * 0.75)
    if (field.isMultiline()) return Math.min(max, 8)
    const atOne = font.widthOfTextAtSize(text, 1)
    return Math.max(4, Math.min(max, atOne > 0 ? width / atOne : max))
  }
}

/** Shared singleton */
export const pdfSheetService = new PdfSheetService()
