# AP8 Inspector: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 17:01 UTC, Merge-Commit `3d466d0`. Auftrag `ap08-auftrag.md` (mit „Korrektur, Runde 1“), Bericht `ap08-bericht.md`, Prüfbericht mit Nachtrag `ap08-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 11:24 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP7b |
| 11:32 | Rückfrage entschieden: vier Dateien von Tabelle und Feldern für N4 freigegeben; Abstimmung zur Objektauswahl mit AP10 |
| 12:28 | `voll` am Pull Request Nr. 14 |
| 12:37 | fertig gemeldet, `9459846`; voller Lauf auf allen drei Systemen grün |
| 12:48 | Eingangskontrolle bestanden; Prüf-Agent gestartet |
| 13:16 | Prüfbericht: „nicht bestanden“ (3 „muss“, 9 „sollte“) |
| 13:18 | Runde 1 beauftragt, mit den vier Fragen des Bau-Agenten entschieden |
| 13:32 | erster Teil der Runde fertig; wartet auf AP10 und AP7b |
| 13:55 | AP10 zusammengeführt: „Nach AP10“ |
| 14:36 | ein Fehler in der Tabelle, von AP11 gefunden (`⇥` verlässt die Tabelle), kommt in die Runde |
| 15:31 | AP7b zusammengeführt: „Nach AP7b“ |
| 16:20 | Runde 1 fertig gemeldet, `4c12341`; voller Lauf auf allen drei Systemen grün |
| 16:44 | Eingangskontrolle bei Last 16 bis 18: nur Zeitgrenzen gerissen |
| 16:55 | die betroffenen Dateien allein nachgelaufen: bestanden |
| 16:59 | Nachprüfung: „bestanden mit Auflagen“ (kein „muss“) |
| 17:01 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `9459846` (4.621 Tests, 90 an der gebauten Anwendung): sauber.
- Auf `4c12341` bei Last 16 bis 18: `pnpm check` sauber; `pnpm test` 4.884 von 4.887, `pnpm test:app` 217 von 219; gescheitert nur an Zeitgrenzen (`tools/checks/check.test.ts`, ein Test in `object-table.test.tsx`, zwei Messungen in `graph-speed.test.ts`). Diese drei Dateien danach allein bei ruhigem Rechner: 62 und 4 Tests bestanden.
- Die Läufe 51057406101 und 51103111781 bei GitHub abgefragt: je Linux, Mac, Windows und „Protected files“ grün.
- Eigene Gegenprobe (Runde 1): die neue Bedingung in `state/app.ts` entfernt (Undo wechselt das Objekt nicht, wenn das ausgewählte betroffen ist); ein Test scheitert.
- Keine geschützte Datei geändert.

## Entscheidungen und was weitergeht

- Der Editor für Markdown läuft ohne `<style>`-Block bei unveränderter Inhaltsrichtlinie, über eine Eigenheit von `style-mod`; ein Test sichert es, `07-pakete.md` verlangt ihn bei jedem Versionswechsel.
- `ui` nennt kein Modul beim Namen: Was nur ein Modul weiß, kommt über `links`, `states`, `suggestions` am Einstieg `ui` von `extension-api` (`03-module.md`, Abschnitte 3 und 4, nachgetragen).
- „Part of“ im Inspector hängt um wie im Graph, mit „None“; Vorschläge für „Label“ und „Role“; Undo wechselt das Objekt nicht, wenn das ausgewählte betroffen ist; eine Fassung für das Löschen einer Verknüpfung, mit „Undo“ nach `docs/design.md`, 15.5, Regel 5.
- L-44 (in der Objektauswahl mit „None“ ist beim Öffnen nichts markiert) und der Rest zu `date` in `notes-section.tsx`: an AP11.
- Begonnene Notizen liegen in den Einstellungen des Rechners (`01-datenschema.md`, Abschnitt 10, nachgetragen).
- Für die Auswertung: ein Fehler aus AP9 (`⇥` in einer Zelle mit unverändertem Wert) wurde erst von AP11 gefunden und hier behoben.
- Nicht geprüft: Mac und Windows von Hand; Vorleseprogramme; Eingaben aus mehreren Tasten im Editor; ein Verweis in Markdown bis in den Browser des Systems.
