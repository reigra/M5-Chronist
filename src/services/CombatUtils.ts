import type { Character } from '../types/Character'
import type { EquipmentItem } from '../types/Equipment'

/**
 * CombatUtils — small helpers for weapon display values shared by the sheet view and the PDF export.
 */

/**
 * Add a flat bonus to a damage dice string ("1W6-1" + 2 → "1W6+1").
 *
 * @param damage - Dice notation such as "1W6+1".
 * @param bonus  - Bonus to add to the modifier.
 * @returns The adjusted dice string, or the input if it cannot be parsed.
 */
export function addDamageBonus(damage: string, bonus: number): string {
  if (bonus === 0) return damage
  const clean = damage.replace(/\s+/g, '')
  const m = clean.match(/^(\d+)W(\d+)([+-]\d+)?$/i)
  if (!m) return damage
  const base = m[3] ? parseInt(m[3], 10) : 0
  const total = base + bonus
  if (total === 0) return `${m[1]}W${m[2]}`
  const sign = total >= 0 ? '+' : ''
  return `${m[1]}W${m[2]}${sign}${total}`
}

/**
 * Sort key for weapon groups: Angriff (and unknown), Fern, Verteidigung.
 *
 * @param group - Equipment group, e.g. "Waffen (Angriff)".
 */
export function weaponTypeSortKey(group: string): number {
  if (group.includes('Angriff')) return 0
  if (group.includes('Fern')) return 1
  if (group.includes('Verteidigung')) return 2
  return 0
}

/** Kind of a combat row, used by consumers that place rows into fixed slots. */
export type CombatRowKind = 'abwehr' | 'resistenzGeist' | 'resistenzKoerper' | 'raufen' | 'weapon'

/** One combat value line: fixed skills plus weapons from the inventory. */
export interface CombatRow {
  name: string
  ew: number
  damageDisplay: string | null
  apSchutz: number | null
  isDefense: boolean
  kind: CombatRowKind
  /** Inventory item for weapon rows */
  item?: EquipmentItem
}

/**
 * Combat values as shown on the character sheet (Abwehr, Resistenz, Raufen, weapons).
 *
 * @param c - The character.
 * @returns Rows sorted: fixed skills first, then weapons by type and name.
 */
export function buildCombatRows(c: Character): CombatRow[] {
  const rows: (CombatRow & { sortKey: number })[] = []

  const boni = c.boni
  const hasSkill = (id: string) => c.skills.some(s => s.skillId === id)
  const skillVal = (id: string) => c.skills.find(s => s.skillId === id)?.value ?? 0

  // ── 1. Feste Fertigkeiten (festgelegte Reihenfolge) ──

  if (hasSkill('Abwehr')) {
    rows.push({
      name: 'Abwehr', ew: skillVal('Abwehr') + (boni?.AbB ?? 0),
      damageDisplay: null, apSchutz: null, isDefense: false, kind: 'abwehr', sortKey: 0,
    })
  }

  if (hasSkill('Resistenz')) {
    const v = skillVal('Resistenz')
    rows.push({ name: 'Resistenz (Geist)', ew: v + (boni?.ResBg ?? 0), damageDisplay: null, apSchutz: null, isDefense: false, kind: 'resistenzGeist', sortKey: 1 })
    rows.push({ name: 'Resistenz (Körper)', ew: v + (boni?.ResBk ?? 0), damageDisplay: null, apSchutz: null, isDefense: false, kind: 'resistenzKoerper', sortKey: 2 })
  }

  if (hasSkill('Raufen')) {
    rows.push({
      name: 'Raufen', ew: skillVal('Raufen') + (boni?.AnB ?? 0),
      damageDisplay: addDamageBonus('1W6-4', boni?.SchB ?? 0), apSchutz: null, isDefense: false, kind: 'raufen', sortKey: 3,
    })
  }

  // ── 2. Waffen aus Inventar ──

  for (const item of (c.inventory ?? []).filter(i => i.waffe)) {
    const group = item.group ?? ''
    const sk = weaponTypeSortKey(group) + 4

    if (group.includes('Verteidigung')) {
      rows.push({
        name: item.name, ew: skillVal(item.skillId ?? '') + (item.abb ?? 0),
        damageDisplay: null, apSchutz: item.saveAP ?? null, isDefense: true, kind: 'weapon', item, sortKey: sk,
      })
      continue
    }

    const anbTotal = (boni?.AnB ?? 0) + (item.anb ?? 0) + ((item.spezialwaffe ?? false) ? 2 : 0)
    const ew = skillVal(item.skillId ?? '') + anbTotal

    let damageDisplay: string | null = null
    if (item.damage) {
      const schbTotal = group.includes('Angriff')
        ? (boni?.SchB ?? 0) + (item.schb ?? 0)
        : (item.schb ?? 0)
      damageDisplay = addDamageBonus(item.damage, schbTotal)
    }

    rows.push({ name: item.name, ew, damageDisplay, apSchutz: null, isDefense: false, kind: 'weapon', item, sortKey: sk })
  }

  // ── 3. Sortieren ──

  rows.sort((a, b) => a.sortKey - b.sortKey || a.name.localeCompare(b.name))
  return rows
}
