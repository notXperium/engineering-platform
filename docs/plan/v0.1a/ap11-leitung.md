# AP11 Suche, Befehlspalette, Kontextmenü: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 22:00 UTC, Merge-Commit `e4e1f68`. Auftrag `ap11-auftrag.md` (mit „Korrektur, Runde 1“ und „Runde 2“), Bericht `ap11-bericht.md`, Prüfbericht mit zwei Nachträgen `ap11-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 13:55 | Bau-Agent gestartet (Opus 5.6, `high`), als dritter neben AP7b und AP8 |
| 14:24 | `voll` am Pull Request Nr. 16 |
| 14:32 | Fehler in der Tabelle gefunden (`⇥` verlässt die Tabelle, aus AP9); an AP8 gegeben |
| 15:27 | drei Rückfragen entschieden (`data-object`, „Link to“ bei mehreren, `copyKey` in nachgebauten Schalen) |
| 16:19 | meldet: Der Lauf bei GitHub erreicht die Zeitgrenze von 20 Minuten; L-43 (40 Minuten) |
| 17:01 | AP8 zusammengeführt; holt den Stufen-Zweig, baut die zwei Reste aus der Nachprüfung von AP8 |
| 18:12 | fertig gemeldet, `c870206`; voller Lauf auf allen drei Systemen grün |
| 18:32 | Eingangskontrolle bestanden |
| 18:40 | Prüfbericht: „nicht bestanden“ (2 „muss“ zur Architektur, 7 „sollte“); Runde 1; L-46, L-47 |
| 19:41 | Runde 1 fertig gemeldet, `bc0da28` |
| 19:52 | Nachprüfung: „nicht bestanden, wegen eines kleinen Rests“ am Grenztest; Runde 2 |
| 20:12 | dazu: der zeitabhängige Test `inspector-restart.test.ts` (AP8) |
| 20:45 | Runde 2 gemeldet; dazu: ein Fehler der Anwendung aus AP8 (`use-editing.ts`) und L-48 |
| 21:36 | Runde 2 fertig gemeldet, `ddf11fc` |
| 21:44 | Nachprüfung: „bestanden mit Auflagen“ (kein „muss“) |
| 21:56 | Eingangskontrolle bestanden |
| 21:59 | der Mac ist grün (zweiter Versuch) |
| 22:00 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `c870206` (4.958 Tests, 337 an der gebauten Anwendung), auf `bc0da28` (4.997; 353 von 354, eine Messung unter Last) und auf `ddf11fc` (5.017 Tests, 354 an der gebauten Anwendung, ruhiger Rechner, erster Versuch): sauber.
- Die Läufe 51125710479 (`c870206`) und 51171750770 (`ddf11fc`, zweiter Versuch) bei GitHub abgefragt: je Linux, Mac, Windows und „Protected files“ grün.
- Bilder angesehen: Palette mit Treffern, Kontextmenü in der Tabelle vor und nach L-46.
- Gegenproben: Die Prüfregel der Nachricht `copy-key` nimmt jeden Text an (zwölf Tests scheitern); die alte Bedingung in `use-editing.ts` wieder eingesetzt (zwei Tests scheitern).
- Geschützte Dateien: nur die eine erlaubte Zeile in `.github/workflows/checks.yml` (L-43), gelesen. Die Ergänzung an `extension-api` (`PageDef.creates`), die Änderungen an `use-editing.ts`, `property-row.tsx`, `inspector-restart.test.ts` und `service-contract.test.ts` gelesen.

## Entscheidungen und was weitergeht

- L-36 („Copy key“ über eine Nachricht der Schale mit genau einer Kennung; höchstens 32 Zeichen), L-41 (sieben Einträge des Mac stehen nicht in der Palette), L-43 (Zeitgrenze der Läufe 40 Minuten), L-44 („None“ ist beim Öffnen nicht markiert), L-46 („Delete“ bleibt der letzte Eintrag), L-47 („Theme: Dark“), L-48 (180 s für die Reihe „on the disk“).
- `ui` nennt keinen Typ eines Moduls: `PageDef.creates` und `useObjectMenu` stehen in `03-module.md`, Abschnitt 3; `ModuleUi.actions` bleibt späteren Stufen vorbehalten.
- An AP12: der Grenztest für zerlegte Parameter in gewöhnlichen Funktionen; ein Test für einen Teil der Bedingung in `use-editing.ts`.
- In „Was offen bleibt“: Eine Fundstelle spät in einem langen Titel kann im Treffer abgeschnitten sein; der Grenztest arbeitet am Text und sieht einen Feldnamen als Konstante nicht.
- Für die Prüfliste (abgeleitet, der Nutzer sieht es): der Ausschnitt aus der Beschreibung im Treffer; passende Befehle über den Objekten; „Derive requirement“ legt „New requirement“ an und öffnet den Titel; `⌘N`, „New requirement“ und „New note“ gelten überall.
- Für die Auswertung: AP11 fand drei Fehler aus früheren Paketen, die deren Prüfungen nicht gefunden hatten (`⇥` in der Tabelle aus AP9; der zeitabhängige Test und die sich schließende Liste aus AP8). Die Prüfung von AP11 fand zwei Verstöße gegen die Architektur, die der Bericht als „keine Abweichung“ führte. Der Mac-Auftrag bekam bei drei von vier Ständen im ersten Versuch keinen Rechner.
- Nicht geprüft: Mac und Windows von Hand; `⌘K` über die echte Menüleiste des Mac; die Suche beim Tippen im großen Projekt am Bildschirm; Vorleseprogramme.
