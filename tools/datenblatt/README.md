# Datenblätter für Midgard-Charaktere

Der PDF-Export der App füllt das ausfüllbare Datenblatt für Midgard-M5-Charaktere (`Datenblaetter_M5edit2.pdf`). Das Datenblatt ist **nicht** Teil dieses Repositorys und wird mit der App nicht ausgeliefert: Nutzerinnen und Nutzer laden es selbst herunter und importieren es in der App unter „Regeln“ (Schaltfläche „Regeldateien / Datenblatt importieren…“). Die App speichert es nur lokal im Browser.

## Bezugsquelle

Der Verlag für F&SF-Spiele stellte das Datenblatt und die Ausfüllhinweise (`Datenblatt_Guide.pdf`) auf seiner Website www.midgard-online.de kostenlos zum Download bereit, bis die Website geschlossen wurde. Die Originalseite ist im Internet Archive (Wayback Machine) weiterhin abrufbar:

https://web.archive.org/web/20260302074041/https://midgard-online.de/spielhilfen/datenblaetter.html

Alle Rechte am Datenblatt und an Midgard liegen beim Verlag für F&SF-Spiele GbR.

## Entwicklung

Für lokale Tests können `Datenblaetter_M5edit2.pdf` und `Datenblatt_Guide.pdf` in dieses Verzeichnis gelegt werden; sie sind per `.gitignore` von Commits ausgeschlossen.

Die Feldzuordnung steht in `src/services/pdfSheetFields.ts`. Beim Import prüft die App, ob die PDF diese Felder enthält; andere Fassungen des Datenblatts werden abgelehnt.

## Dateien in diesem Verzeichnis

| Datei | Inhalt |
|-------|--------|
| `fonts/` | Liberation Sans (SIL Open Font License, siehe `fonts/LICENSE-LiberationSans.txt`) für die Ausgabe von Sonderzeichen im Export |
