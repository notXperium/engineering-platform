# AP4 Module: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 03:59 UTC, Merge-Commit `89c6a12`. Auftrag `ap04-auftrag.md`, Bericht `ap04-bericht.md`, Prüfbericht mit Nachtrag `ap04-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 02:34 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP6a |
| 03:01 | fertig gemeldet, `82cf1f0` |
| 03:05 | Eingangskontrolle bestanden; Prüf-Agent gestartet |
| 03:21 | Prüfbericht: „bestanden mit Auflagen“ (1 „muss“: fehlender Test; 4 „sollte“) |
| 03:24 | Korrektur Runde 1, mit vier Zusätzen der Leitung (L-21) |
| 03:47 | Runde 1 fertig gemeldet, `e4606ac` |
| 03:51 | Eingangskontrolle bestanden |
| 03:58 | Nachprüfung: „bestanden“ (2 neue „sollte“, beide nicht an AP4) |
| 03:59 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check` und `pnpm test` auf `82cf1f0` (1.210 Tests) und auf `e4606ac` (1.255 Tests), danach auf dem Stufen-Zweig `89c6a12` (1.255 Tests): sauber.
- Die Änderung an den geschützten Dateien (`.dependency-cruiser.mjs`, `tools/checks/imports.test.ts`) gelesen: zwei neue, strengere Regeln (L-19), keine Zeile entfernt.
- Eigene Gegenprobe zu Befund 1: `lift` hängt immer an das Wurzelelement. Genau der neue Test scheitert („expected 'EL-001' to be 'EL-003'“).
- Den vollen Lauf 50964460154 auf `e4606ac` bei GitHub abgefragt: Linux, Mac, Windows und „Protected files“ grün.
- Die Zahlen zum Löschen des Mainboards gegen `docs/design.md`, 15.3, gelesen (10 Unterelemente, 64 Verknüpfungen, 11 Schnittstellen) und die Regel dazu in `02-befehle.md`, Abschnitt 7, nachgetragen.

## Entscheidungen und was weitergeht

- L-19 (zwei strengere Importregeln um `extension-api`), L-21 (Vorgabenamen und Phasen; Texte zu Speicherfehlern schon jetzt).
- In `02-befehle.md`, Abschnitt 7, nachgetragen: freiwillige `id` bei `note.create`; was `links` bei `element.delete` zählt.
- An AP6b: der Speicher gibt bei `migration-failed` die Zielversion mit (N1); der Abgleich der Textschlüssel mit dem echten Speicher und Protokoll; die Regel für beiseitegelegte Zeilen, die nach einem Befehl wieder gelten (Befund 4 der ersten Prüfung, noch zu entscheiden).
- An AP7a: das Hinweisband beim gescheiterten Schreiben mit dem Satz aus `docs/design.md`, 15.3 (N2); `host` gibt die Liste der Einstiege `model` nicht heraus, das Fenster braucht seine eigene.
- An AP7b: eigene Sätze für „Entfernen“ und „Einspielen“ bei offenem Projekt.
- An AP10: `element.move` mit `position` im selben übergeordneten Element ersetzt nur `x` und `y`; `view.setNodes` ersetzt den Eintrag ganz.
- Offen aus der Prüfung: Steuerzeichen in einem Titel sind erlaubt (AP2); vor AP8 ansehen.
