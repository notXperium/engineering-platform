# AP9 Tabellen und Strukturbaum: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 11:23 UTC, Merge-Commit `a285819`. Auftrag `ap09-auftrag.md` (mit dem Nachtrag zu AP7a und „Korrektur, Runde 1“), Bericht `ap09-bericht.md`, Prüfbericht mit Nachtrag `ap09-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 07:30 | Bau-Agent gestartet (Opus 5.6, `high`), neben AP10 und der zweiten Runde von AP7a |
| 07:35 | fünf Rückfragen zum Design entschieden (L-33): Feld „Markdown“ zuerst als gewöhnliches Feld, Umhängen im Baum per Tastatur, Spaltenbreite per Tastatur, „Find in view“ als Lupe, die Vorgabe-Ansicht entsteht erst mit der ersten Änderung |
| 07:48 | Nachtrag: zwei kleine Punkte am Rahmen aus der Nachprüfung von AP7a (R2-1, R2-3) baut AP9 mit ein |
| 08:21 | Messtest steht; Pull Request Nr. 13 mit `voll` |
| 09:30 | fertig gemeldet, `1ff205b`; der Mac-Auftrag bekam keinen Rechner, von der Leitung neu gestartet |
| 09:39 | Eingangskontrolle bestanden; Bilder mit dem Muster verglichen |
| 09:42 | Prüf-Agent gestartet |
| 10:06 | Prüfbericht: „nicht bestanden“ (2 „muss“, 11 „sollte“) |
| 10:09 | Runde 1 beauftragt; Zahlen und Einheiten werden nie still umgedeutet (L-37); Spaltenbreiten bleiben (L-38) |
| 11:04 | Runde 1 fertig gemeldet, `200321c`; der Mac-Auftrag bekam wieder keinen Rechner, neu gestartet |
| 11:13 | Eingangskontrolle bestanden |
| 11:22 | Nachprüfung: „bestanden mit Auflagen“ (kein „muss“; N1 bis N6) |
| 11:23 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `1ff205b` (4.036 Tests, 69 an der gebauten Anwendung) und auf `200321c` (4.515 Tests, 76): sauber.
- Bilder angesehen: `table-elements-light.png` neben dem Muster `docs/design/muster/04-tabelle.html` (von der Leitung als Bild gezeichnet), `tree-light.png`, `table-groups-dark.png`. Aufbau und Zustände wie im Muster. Die Spalten sind alle 160 breit, wie `docs/design.md`, 10.1, es sagt; im Muster sind sie verschieden breit (L-38).
- Die Läufe 51019548891 und 51038199662 bei GitHub abgefragt: je Linux, Windows und, im zweiten Versuch, Mac grün, „Protected files“ grün. Die Bildzeiten des ersten Laufs aus den Protokollen gelesen: Mac 16,7 ms Median, 19,2 ms längstes Bild; Windows 15,6 und 15,8 ms; Linux 16,7 und 16,8 ms (Grenze 20 ms für den Median).
- Die zwei „muss“-Befunde im Code nachgelesen (`field-input.tsx`, `object-table.tsx`): stimmen.
- Zwei Gegenproben: die Bedingung gegen einen Kreis im Baum entfernt (ein Test scheitert); die Ablehnung von „5,000“ entfernt (fünf Tests scheitern).
- Keine geschützte Datei geändert; außerhalb des eigenen Bereichs nur `window/workspace.tsx` und `window/window.test.tsx` (R2-1, R2-3, nur ergänzt) und der neue Baustein `components/filter-chip.tsx`.

## Entscheidungen und was weitergeht

- L-33 (fünf Kleinigkeiten zum Design), L-37 (Zahlen und Einheiten nie still umgedeutet), L-38 (Spaltenbreiten bleiben, Nutzer entscheidet bei der Abnahme). Die Regel für die Kennung der Vorgabe-Ansicht steht jetzt in `01-datenschema.md`, Abschnitte 4 und 7.6.
- An AP7b: `ListTable` für die Projektliste; N1 (nichts Getipptes geht beim Schließen des Projekts oder Beenden verloren).
- An AP8: die Felder je Datentyp, der Baustein für Markdown, `ObjectPicker` mit „zuletzt benutzt“; N3 (Vorschlag mit führender Null), N4 (die Meldung nennt das Objekt).
- An AP11: Ein Rechtsklick wählt die Zeile zuerst aus; das Kontextmenü legt sich um `ObjectTable` und `StructureTree`.
- Für die Prüfliste des Nutzers: Spaltenbreiten (L-38); „5.000“ wird 5, weil der Punkt Dezimalzeichen ist (N2).
- Vorgemerkt: Tooltip per Tastatur wartet jedes Mal die volle Zeit (N5); eine von außen geschriebene Ansicht mit „is“ auf einem Verweis zeigt die rohe Kennung (N6); ein Element lässt sich in Tabelle und Baum nicht aus der Einordnung lösen (im Graph mit der Maus, AP10).
- Nicht geprüft: Mac und Windows von Hand; Vorleseprogramme; Felder für Ja oder Nein, Zahl, Datum und Verweis im echten Fenster (die Stufe hat keine).
