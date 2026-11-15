/**
 * Field names of the fillable template tools/datenblatt/Datenblaetter_M5edit2.pdf.
 *
 * Fields shared by several sheets carry a page suffix in the template ("Figur",
 * "Figur1", "Figur2"). Row groups are numbered top to bottom, left column before
 * right column; skill rows continue from the Figurenblatt (0–56) to the
 * Abenteuerblatt (57–91).
 */

const range = (from: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => from + i)

/** Template page index of each sheet. */
export const TEMPLATE_PAGE = { figuren: 0, abenteuer: 1, zauber: 2 } as const

export interface SkillRowFields { name: string; value: string; pp: string }
export interface WeaponRowFields { name: string; value: string; damage: string; near: string }
export interface SpellRowFields {
  ap: string; process: string; name: string
  castingTime: string; range: string
  effectArea: string; duration: string
  effect: string; targetType: string; spellType: string
}
export interface ItemRowFields { name: string; effect: string }

const skillRow = (i: number): SkillRowFields => ({
  name: `Fertigkeit${i}.Name`, value: `Fertigkeit${i}.EW`, pp: `Fertigkeit${i}.PP`,
})

/** Property fields; `suffix` is the page suffix of the template ("" or "1"). */
const properties = (suffix: string): Record<string, string> => ({
  St: `Stärke${suffix}`, Gs: `Geschicklichkeit${suffix}`, Gw: `Gewandtheit${suffix}`,
  Ko: `Konstitution${suffix}`, In: `Intelligenz${suffix}`, Zt: `Zaubertalent${suffix}`,
  Au: `Aussehen${suffix}`, pA: `persönliche_Ausstrahlung${suffix}`,
  Wk: `Willenskraft${suffix}`, B: `Bewegungsweite${suffix}`,
})

const senses = (suffix: string): Record<string, string> => ({
  Sehen: `Sehen${suffix}`, Nachtsicht: `Nachtsicht${suffix}`, 'Hören': `Hören${suffix}`,
  Riechen: `Riechen_Schmecken${suffix}`, 'Sechster Sinn': `Sechster_Sinn${suffix}`,
})

/** Figurenblatt (page 1). */
export const FIGUREN = {
  figur: 'Figur', spieler: 'Spieler', typ: 'Typ', grad: 'Grad', spezialisierung: 'Spezialisierung',
  properties: properties(''),
  raufen: 'Raufen',
  ausdauer: 'Ausdauerbonus', schaden: 'Schadensbonus', angriff: 'Angriffsbonus',
  abwehr: 'Abwehrbonus', resistenz: 'Resistenzbonus', zaubern: 'Zauberbonus',
  lpMax: 'LP_Max', apMax: 'AP_Max', gg: 'Göttliche_Gnade', sg: 'Schicksalsgunst',
  geburtsdatum: 'Geburtsdatum', alter: 'Alter', haendig: 'händig', groesse: 'Größe',
  gestalt: 'Gestalt', gewicht: 'Gewicht', stand: 'Stand', heimat: 'Heimat', glaube: 'Glaube',
  merkmale: 'Besondere_Merkmale',
  /** Fixed skill rows */
  abwehrRow: { value: 'Abwehr', pp: 'Text Field125.Abwehr_PP' },
  resistenzRow: { value: 'Resistenz', pp: 'Text Field125.Resistenz_PP' },
  zaubernRow: { note: 'Zaubern_Spezialisierung', value: 'Text Field41.Zaubern', pp: 'Text Field41.Zaubern_PP' },
  skills: range(0, 57).map(skillRow),
  senses: senses(''),
  /** First row of the ES/EP/Geld table */
  history: { datum: 'Rundendaten0.Datum', es: 'Rundendaten0.ES', ep: 'Rundendaten0.EP', geld: 'Rundendaten0.Geld' },
}

/** Abenteuerblatt (page 2). */
export const ABENTEUER = {
  figur: 'Figur1', grad: 'Grad1', typ: 'Typ1', gg: 'Göttliche_Gnade1', sg: 'Schicksalsgunst1',
  properties: properties('1'),
  abwehr: 'Abwehr1', abwehrVert: 'Abwehr_mit_Verteidugungswaffe', resistenz: 'Resistenz1', zaubern: 'Zaubern1',
  schaden: 'Schadensbonus1', angriff: 'Angriffsbonus1', abwehrBonus: 'Abwehrbonus1',
  angriffRuestung: 'Angriffsbonus_mit_Rüstung', abwehrRuestung: 'Abwehrbonus_mit_Rüstung',
  rk: 'RK', lpVerlust: 'Rüstungsschutz', bRuestung: 'Bewegungsweite_mit_Rüstung', gwRuestung: 'Gewandtheit_mit_Rüstung',
  lpMax: 'LP_Max1', apMax: 'AP_Max1',
  skills: range(57, 35).map(skillRow),
  weapons: range(0, 29).map((i): WeaponRowFields => ({
    name: `Waffe${i}.Name`, value: `Waffe${i}.EW`, damage: `Waffe${i}.Schaden`, near: `Waffe${i}.Nah`,
  })),
  raufen: { value: 'Raufen1', damage: 'Raufen_Schaden' },
  senses: senses('1'),
}

/** Zauberblatt (page 3). */
export const ZAUBER = {
  figur: 'Figur2', grad: 'Grad2', typ: 'Typ2', zaubern: 'Zaubern2',
  spells: range(0, 20).map((i): SpellRowFields => ({
    ap: `Zauber${i}.AP`, process: `Zauber${i}.Prozess`, name: `Zauber${i}.Name`,
    castingTime: `Zauber${i}.Zauberdauer`, range: `Zauber${i}.Reichweite`,
    effectArea: `Zauber${i}.Wirkungsbereich`, duration: `Zauber${i}.Wirkungsdauer`,
    effect: `Zauber${i}.Wirkung`, targetType: `Zauber${i}.Wirkungsziel`, spellType: `Zauber${i}.Art`,
  })),
  items: range(0, 7).map((i): ItemRowFields => ({
    name: `Gegenstand${i}.Name`, effect: `Gegenstand${i}.Beschreibung`,
  })),
}
