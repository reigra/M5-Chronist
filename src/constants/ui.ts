/**
 * Alle sichtbaren UI-Texte der Anwendung.
 * Zentrale Quelle für Konsistenz und einfache Übersetzung (i18n).
 * Verwendung: import { UI } from '../constants/ui'
 */

/** Public source repository of this fork (GPL-3.0 requires the source to be available). */
export const SOURCE_REPO_URL = 'https://github.com/reigra/M5-Chronist'

export const UI = {

  // ── Allgemein ────────────────────────────────────────────────────────────────
  loading:    'Wird geladen…',
  failedToLoad: 'Laden fehlgeschlagen.',

  confirm:       'Bestätigen',
  cancel:        'Abbrechen',
  close:         'Schließen',
  add:           'Hinzufügen',
  delete:        'Löschen',
  learnBtn:      'Lernen',
  notApplicable: '—',
  unitEp:        'EP',
  unitEs:        'ES',
  selectPlaceholder: 'Bitte auswählen …',

  // ── App-Navigation ───────────────────────────────────────────────────────────
  appBrand:   'M5 - Chronist',
  appNewChar: '+ Neuer Charakter',

  // ── Charakter-Navigation (Blatt, Fortschritt, Zaubersprüche) ─────────────────
  navSheet:       'Charakter Blatt',
  navAdvancement: 'Steigern',
  navEdit:        'Bearbeiten',
  navHome:        '← Startseite',

  // ── Zaubersprüche (Navigationsbutton und Abschnittsüberschrift) ───────────────
  spells: 'Zaubersprüche',
  techniques: 'Kampftechniken',

  // ── Browser-Kompatibilitätshinweis ───────────────────────────────────────────
  browserUnsupportedHint:
    'Dieser Browser wird nicht unterstützt. Bitte Chrome, Edge oder Opera verwenden.',

  // ── Abschnitts-Überschriften ─────────────────────────────────────────────────
  secIdentity:            'Identität',
  secPersonalia:          'Personalia',
  secIdentityPersonalia:  'Identität, Personalia & Spezialisierungen',
  secExperience:          'Erfahrung',
  secProps:               'Eigenschaften',
  secBoni:                'Boni',
  secPropsBoni:           'Eigenschaften & Boni',
  secCombat:          'Kampf',
  secWeaponSkills:    'Waffenfertigkeiten',
  secSkills:          'Fertigkeiten',
  secUnlearnedSkills: 'Ungelernte Fertigkeiten',

  // ── Spalten- und Feldbezeichner ──────────────────────────────────────────────
  colSkill:    'Fertigkeit',
  colFw:       'FW',
  colPp:       'PP',
  colLevel:    'Stufe',
  labelName:   'Name',
  colGroup:    'Gruppe',
  colCost:     'Kosten',
  colTitle:    'Titel',
  colVersion:  'Version',
  colScriptVersion: 'Skript-Version',
  colActive:   'Aktiv',
  colNextCost: 'Nächste Kosten',
  colBaseFw:   'Basis-FW',
  colField:    'Feld',
  colSaved:    'Gespeichert',
  colIncoming: 'Eingehend',

  // ── Charakter-Feldbezeichner ─────────────────────────────────────────────────
  labelGrad:         'Grad',
  labelPlayer:       'Spieler',
  labelRace:         'Rasse',
  labelType:         'Typ',
  labelOrigin:       'Herkunft',
  labelStatus:       'Status',
  labelSocialStatus: 'Sozialer Status',
  labelEsTotal:      'ES (gesamt)',
  labelEpAvail:      'EP (verfügbar)',
  labelGold:         'Gold (GS)',
  labelNextGrad:     'Nächster Grad bei',

  // ── Personalia-Feldbezeichner ─────────────────────────────────────────────────
  labelGeschlecht:  'Geschlecht',
  labelHaendigkeit: 'Händigkeit',
  labelAlter:       'Alter',
  labelGroesse:     'Größe (cm)',
  labelGewicht:     'Gewicht (kg)',
  labelGestalt:     'Gestalt',
  labelGlaube:      'Glaube',
  labelGG:          'GG (Göttergunst)',
  labelSG:          'SG (Schicksalsgunst)',

  geschlechtOptions: ['männlich', 'weiblich'] as const,
  haendigkeitOptions: ['rechts', 'links', 'beidhändig'] as const,

  // ── Eigenschafts-Labels (Charakterbogen) ─────────────────────────────────────
  propSt:   'Stärke (St)',
  propGs:   'Geschicklichkeit (Gs)',
  propGw:   'Gewandtheit (Gw)',
  propKo:   'Konstitution (Ko)',
  propIn:   'Intelligenz (In)',
  propZt:   'Zaubertalent (Zt)',
  propPa:   'Pers. Ausstrahlung (pA)',
  propWk:   'Willenskraft (Wk)',
  propAu:   'Aussehen (Au)',
  propAusb: 'Ausdauerbonus (AusB)',
  propLp:   'Lebenspunkte (LP)',
  propAp:   'Ausdauerpunkte (AP)',
  propSchb: 'Schadensbonus (SchB)',
  propB:    'Bewegungsweite (B)',
  propAnb:  'Angriffsbonus (AnB)',
  propAbb:  'Abwehrbonus (AbB)',
  propZaub: 'Zauberbonus (ZauB)',
  propResbg: 'Resistenzbonus Geist (ResBg)',
  propResbk: 'Resistenzbonus Körper (ResBk)',

  // ── Eigenschafts-Abkürzungen (Formular) ──────────────────────────────────────
  propAbbrSt:   'St',
  propAbbrGs:   'Gs',
  propAbbrGw:   'Gw',
  propAbbrKo:   'Ko',
  propAbbrIn:   'In',
  propAbbrZt:   'Zt',
  propAbbrPa:   'pA',
  propAbbrWk:   'Wk',
  propAbbrAu:   'Au',
  propAbbrAusb: 'AusB',
  propAbbrLp:   'LP',
  propAbbrAp:   'AP',
  propAbbrSchb: 'SchB',
  propAbbrB:    'B',
  propAbbrAnb:  'AnB',
  propAbbrAbb:  'AbB',
  propAbbrZaub: 'ZauB',
  propAbbrResbg: 'ResBg',
  propAbbrResbk: 'ResBk',

  // ── EP/ES-Anzeige (Fortschritt, Zaubersprüche) ────────────────────────────────
  epAvailable: 'EP verfügbar:',
  esTotal:     'ES gesamt',

  // ── Ausrüstungs-Ansicht (EquipmentView) ─────────────────────────────────────
  navEquipment:         'Ausrüstung',
  equipHeader:          'Ausrüstung',
  equipColName:         'Name',
  equipColLocation:     'Ort',
  equipColWeight:       'Gewicht (kg)',
  equipEmpty:           'Keine Ausrüstung vorhanden.',
  equipSearchPlaceholder: 'Name eingeben oder suchen…',
  equipAddBtn:          'Hinzufügen',
  equipUpdateBtn:       'Aktualisieren',
  equipSaveBtn:         'Speichern',
  equipCancelBtn:       'Abbrechen',
  equipLabelName:       'Name',
  equipLabelGroup:      'Gruppe',
  equipLabelLocation:   'Ort',
  equipLabelDesc:       'Beschreibung',
  equipLabelPrice:      'Preis (GS)',
  equipLabelWeight:     'Gewicht (kg)',
  equipLabelWaffe:      'Waffe',
  equipLabelDamage:     'Schaden',
  equipLabelWaffentyp:  'Waffentyp',
  equipLabelSaveAP:     'AP-Schutz',
  equipLabelAnb:        'Angriffs Bonus',
  equipLabelSchb:       'Schadens Bonus',
  equipLabelAbb:        'Abwehr Bonus',
  equipLabelMagisch:      'Magisch',
  equipLabelSpezialwaffe: 'Spezialwaffe',
  equipLabelSkill:       'Fertigkeit',

  // ── Leere-Listen-Hinweise ────────────────────────────────────────────────────
  // TODO: unused — can be removed
  emptySkillsLearned: 'Noch keine Fertigkeiten gelernt.',
  emptySkillsForm:    'Noch keine Fertigkeiten hinzugefügt.',
  emptySpellsLearned: 'Noch keine Zaubersprüche gelernt.',
  emptySpellsForm:    'Noch keine Zaubersprüche hinzugefügt.',
  emptyChars:
    'Noch keine Charaktere gespeichert. Importiere eine Charakter-Datei, um zu beginnen.',

  // ── Startseite (HomeView) ────────────────────────────────────────────────────
  homeTitle:          'M5 - Chronist',
  homeImportBtn:      'Charakter von Festplatte importieren',
  homeIsAlreadySaved: 'ist bereits gespeichert.',
  homeOverwriteTitle: 'Bestehenden Charakter überschreiben?',
  homeDiffSubtitle:   'Die folgenden Werte würden sich ändern:',
  homeNoDiff:
    'Keine Unterschiede gefunden – die Datei entspricht dem gespeicherten Charakter.',
  homeOverwriteBtn:   'Überschreiben',
  homeActiveRules:    'Aktive Regeln',
  homeNoRules:        'Keine Regeln geladen.',
  homeManageRules:    'Regeln verwalten',

  // ── Charakterbogen (CharacterView) ──────────────────────────────────────
  sheetExport:          'Download Charakter',
  // TODO: unused — can be removed
  sheetExportHint:      'Charakter exportieren',
  sheetUnsupportedType: 'Charakter wird von geladenen Regelwerken nicht unterstützt.',
  sheetExportLatex:     'Download LaTeX',
  sheetExportPdf:       'Download PDF',
  sheetExportPdfError:  'PDF-Export fehlgeschlagen:',
  pdfPreviewTitle:      'PDF-Vorschau',
  pdfPreviewDownload:   'Download',
  pdfPreviewPrint:      'Drucken',
  pdfPreviewClose:      'Schließen',

  // ── Fortschritt (AdvancementView) ────────────────────────────────────────────
  advAddEp:             'EP hinzufügen',
  advGoldLearnCost:     'Lernkosten (GS):',
  advGoldAdvanceCost:   'Trainingskosten (GS):',
  advGoldEpReplacement: 'EP-Ersatz (GS):',
  advGoldEpReplaced:    'EP mit Gold ersetzt:',
  advEpAfterDeduction:  'EP danach:',
  confirmLearnPfx:      'Lernen:',
  confirmFor:           'für',
  confirmAdvancePfx:    'Steigern:',
  advFromFw:            'von FW',
  advToFw:              'auf FW',
  advKnownSkills:       'Bekannte Fertigkeiten',
  advAdvanceBtn:        'Steigern',
  advMaxTag:            'Max',
  advGradBased:         'Grad-basiert',
  advNotAdvanceable:    'nicht steigerbar',
  advModeLabel:         'Kostenart:',
  advModeNormal:        'Normal',
  advModeReward:        'Belohnung',
  advModeRewardHint:    'Belohnung: Ausbildung durch Lehrmeister – kein Gold, halbe EP für Steigern/Zauber',
  advCostRewardMarker:  '(Belohnung)',
  advLearnNewSkill:     'Neue Fertigkeit lernen',
  advLearnWeaponSkill:  'Neue Waffenfertigkeit lernen',
  advChooseInstance:    'Spezialisierung:',
  advChoosePlaceholder: '— bitte wählen —',

  // ── Gradaufstieg-Popup (GradUpPopup) ──────────────────────────────────────────
  gradUpTitle:           'Gradaufstieg',
  gradUpStep:            'von',
  gradUpWpLabel:         'W%',
  gradUpWpResult:        'W%:',
  gradUpAttrResult:      'Attribut:',
  gradUpNoAttr:          'keine Steigerung',
  gradUpFreeChoice:      'Freie Wahl',
  gradUpPropertyGain:    '1W3:',
  gradUpApLabel:         'AP 1W3:',
  gradUpClassBonus:      'Klassenbonus',
  gradUpAusb:            'AusB',
  gradUpApFormula:       'AP = 1W3 + AusB',
  gradUpApFormulaBonus:  'AP = 1W3 + AusB + Klassenbonus',
  gradUpApIncrease:      'AP um',
  gradUpErhoeht:         'erhöht',
  gradUpUebernehmen:     'Übernehmen',
  gradUpAbbrechen:       'Abbrechen',

  // ── Zaubersprüche-Ansicht (SpellsView) ───────────────────────────────────────
  spellsNotCaster: 'Dieser Charaktertyp kann keine Zaubersprüche wirken.',
  spellsEpAfter:   'EP danach:',
  spellsKnown:     'Bekannte Zaubersprüche',
  spellsLearnNew:  'Neuen Zauberspruch lernen',
  spellDetailView:  'Details',
  spellOverviewView: 'Übersicht',
  spellTargetGroup:  'Zielgruppe:',
  sourceLabel:       'Quelle:',

  // ── Kampftechniken-Ansicht (TechniquesView) ───────────────────────────────────
  techNoCosts:           'Für diesen Charaktertyp sind keine Lernkosten für Kampftechniken hinterlegt (Regelwerk importieren).',
  techKnown:             'Bekannte Kampftechniken',
  techLearnNew:          'Neue Kampftechnik lernen',
  techEmptyLearned:      'Noch keine Kampftechniken gelernt.',
  techEmptyLearnable:    'Keine weiteren Techniken dieser Kampfkunst verfügbar.',
  techColDiscipline:     'Kampfkunst',
  techColForm:           'Form',
  techColAp:             'AP',
  techColRank:           'Rang',
  techReqMissing:        'Voraussetzung fehlt:',
  techEpPerLe:           'EP je LE:',
  techCurrentRank:       'Rang:',
  techRankNeeds:         'benötigt',
  techRankTechniques:    'Techniken des Rangs',
  techRemove:            'Entfernen',
  techRemoveConfirm:     'Technik entfernen? EP und Gold werden nicht erstattet.',
  techEp0:               'EP0 – keine eigenen EP für den Einsatz',
  techWeapons:           'Waffen:',
  techRestrictions:      'Einschränkungen:',
  techVariant:           'Variante:',
  techColors:            'Farben:',
  techKind:              'Art:',
  techParseWarning:      'Eintrag unvollständig – bitte im Regelwerk nachschlagen.',
  techErrEp:             'Nicht genug EP.',
  techErrGold:           'Nicht genug Gold.',
  techErrSave:           'Speichern fehlgeschlagen.',
  houseRulesShortDescription: 'Kurzbeschreibung (Hausregel)',
  houseRulesSaveBtn:          'Als Hausregel speichern',
  houseRulesSaved:            'Kurzbeschreibung gesichert.',

  // ── Regeln (RulesView) ───────────────────────────────────────────────────────
  rulesTitle:          'Regeln',
  rulesImportBtn:      'Regeldateien / Datenblatt importieren…',
  rulesImportPickerDescription: 'Regeldateien (JSON) und Datenblatt (PDF)',
  sheetTemplateTitle:      'Datenblatt-Vorlage (PDF-Export)',
  sheetTemplateImportedAt: 'Importiert am',
  sheetTemplateNotImported:
    'Nicht importiert. Der PDF-Export braucht das Datenblatt Datenblaetter_M5edit2.pdf; importiere es über die Schaltfläche oben.',
  sheetTemplateImportedOk: 'Datenblatt-Vorlage importiert.',
  sheetTemplateInvalid:
    'Die PDF-Datei ist nicht das unterstützte Datenblatt Datenblaetter_M5edit2.pdf.',
  sheetTemplateDownloadHint:
    'Das Datenblatt stellte der Verlag für F&SF-Spiele auf midgard-online.de kostenlos bereit. Die Seite ist im Web-Archiv weiterhin abrufbar:',
  sheetTemplateDownloadLink: 'Datenblätter im Web-Archiv',
  sheetTemplateMissingTitle: 'Datenblatt-Vorlage fehlt',
  sheetTemplateMissingText:
    'Für den PDF-Export wird das Datenblatt Datenblaetter_M5edit2.pdf benötigt. Lade es herunter und importiere es unter „Regeln“ (Schaltfläche „Regeldateien / Datenblatt importieren…“).',
  sheetTemplateToRules:      'Zu den Regeln',
  sheetTemplateClose:        'Schließen',
  rulesReorderBtn:     'Priorität ändern',
  rulesReorderExit:    'Fertig',
  rulesReorderCol:     'Verschieben',
  rulesGithubAvailable:   'Erhältlich auf Github',
  rulesGithubDownloadBtn: 'Herunterladen',
  rulesEmptyHint:
    'Keine Regeln geladen. Importiere eine Regelwerk-Datei, um zu beginnen.',

  // ── Charakterformular (CharacterEditView) ────────────────────────────────────
  formEditTitle:             'Charakter bearbeiten',
  formNewTitle:              'Neuer Charakter',
  formLoadingRules:          'Regeln werden geladen…',
  formCharNamePlaceholder:   'Name des Charakters',
  formPlayerNamePlaceholder: 'Name des Spielers',
  formSelectPlaceholder:     '— wählen —',
  formEsTotalLabel:          'ES gesamt (Erfahrungsschatz)',
  formEpAvailLabel:          'EP verfügbar',
  formGoldLabel:             'Gold (Goldstücke)',
  formAddSkillPlaceholder:   '— Fertigkeit eingeben oder suchen —',
  formAddSpellPlaceholder:   '— Zauberspruch eingeben oder suchen —',
  formSaving:                'Wird gespeichert…',
  formSaveChanges:           'Änderungen speichern',
  formCreateChar:            'Charakter erstellen',

  // ── Spezialisierungen ──────────────────────────────────────────────────────
  secSpecializations: 'Spezialisierungen',
  labelWeaponSpec:    'Spezialwaffe',
  labelSpellSpec:     'Spezialgebiet',

  // ── Zauberschulen (spellGroup → Langname) ──────────────────────────────────────
  spellGroupNames: {
    'Beherr.':   'Beherrschen',
    'Beweg.':    'Bewegen',
    'Erkenn.':   'Erkennen',
    'Erschaff.': 'Erschaffen',
    'Formen':       'Formen',
    'Veränd.':      'Verändern',
    'Zerstören':    'Zerstören',
    'Wunder':       'Wunder',
    'Wundertaten':  'Wundertaten',
    'Lied':         'Lied',
    'Zauberlieder': 'Zauberlieder',
    'Dweom.':    'Dweomer',
    'Kampfverse': 'Kampfverse',
  } as Record<string, string>,


  // ── Hilfe ──────────────────────────────────────────────────────────────────────
  helpNav:         'Hilfe',
  helpBackToOverview: 'Zurück zur Übersicht',
  helpNotFoundTitle:  'Seite nicht gefunden',
  helpNotFoundText:   'Die angeforderte Hilfeseite existiert nicht.',

  // ── Google Drive (Datei-Import/Export) ───────────────────────────────────────
  importGoogleDrive:    'Charakter von Google Drive importieren',
  exportGoogleDrive:    'Google Drive export',
  driveImportRules:     'Regelwerk aus Google Drive importieren',
  driveExportRules:     'Regelwerk nach Google Drive exportieren',
  driveErrorPrefix:     'Google Drive Fehler:',
  driveExportSuccess:   'In Google Drive gespeichert.',

  // ── Backup ────────────────────────────────────────────────────────────────────
  backupTitle:    'Backup',
  backupBtn:      'Download Backup',
  backupDriveBtn: 'Backup to Drive',
  backupRunning:  'Backup wird erstellt…',
  backupSuccess:  'Backup erfolgreich erstellt.',
  backupHint:     'Alle Charaktere, Regelwerke und Metadaten als ZIP-Archiv herunterladen.',
  backupError:    'Backup fehlgeschlagen:',

  // ── Restore ───────────────────────────────────────────────────────────────────
  restoreBtn:           'Restore Backup',
  restoreDriveBtn:      'Restore from Drive',
  restoreBusy:          'Backup wird eingelesen…',
  restoreTitle:         'Backup wiederherstellen',
  restoreSummary:       'Regelwerke: {rules} — Charaktere: {chars}',
  restoreConflicts:     'Folgende Charaktere sind bereits vorhanden:',
  // TODO: unused — can be removed
  restoreNoConflicts:   'Keine Konflikte — alle Charaktere sind neu.',
  restoreOverwriteAll:  'Alle überschreiben',
  restoreAskEach:       'Einzeln fragen',
  restoreSkip:          'Überspringen',
  restoreDiffPfx:       'Konflikt {n} von {total}:',
  restoreSuccess:       'Backup erfolgreich wiederhergestellt.',
  restoreError:         'Restore fehlgeschlagen:',

  // ── Validierung ────────────────────────────────────────────────────────────────
  validationErrors:    'Fehler',
  validationWarnings:  'Warnungen',
  validationInfos:     'Hinweise',
  validationClickForDetails: 'Anklicken für Details',
  validationNoErrors:  'Keine Validierungsfehler.',
  validationAutoFix:   'Automatisch reparieren',
  validationAutoFixApplied: 'Automatische Reparatur durchgeführt.',
  validationAutoFixDone: 'Reparatur abgeschlossen.',
  validationSeverityError: 'Fehler',
  validationSeverityWarning: 'Warnung',
  validationSeverityInfo: 'Hinweis',

  // ── Google Drive (Status im Nav-Bar) ─────────────────────────────────────────
  driveConnectBtn:    'Verbinden',
  driveConnectedAs:    'Verbunden als',
  driveStatusConnected: 'Verbunden',
  driveRevokeBtn:      'Trennen',
  driveStatusNone:     'Google Drive: nicht verbunden',
} as const
