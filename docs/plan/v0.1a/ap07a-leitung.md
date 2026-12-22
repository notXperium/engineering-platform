# AP7a Rahmen des Fensters: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 07:11 UTC, Merge-Commit `10238e6`. Auftrag `ap07a-auftrag.md`, Bericht `ap07a-bericht.md`, Prüfbericht mit Nachtrag `ap07a-pruefung.md`. Eine zweite Runde für drei Nachträge (N1 bis N3) läuft danach auf demselben Zweig.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 04:32 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP6b |
| 04:34 bis 04:38 | drei Rückfragen entschieden: eigener Rollbalken statt Radix (L-23), Aufruf `session.save` für „Try again“ (L-24), Kürzel mit Buchstaben nach der Aufschrift der Taste (L-25) |
| 05:49 | fertig gemeldet, `21254ec` |
| 05:57 | Eingangskontrolle bestanden; Bilder mit Skizze 1 verglichen; Prüf-Agent gestartet |
| 06:07 | voller Lauf am Mac rot (Kontextmenü per `⇧F10`): Runde 1 |
| 06:17 | Prüfbericht: „nicht bestanden“ (5 „muss“, 6 „sollte“) |
| 06:54 | Runde 1 fertig gemeldet, `d43a7b3`; voller Lauf auf allen drei Systemen grün |
| 07:04 | Eingangskontrolle bestanden |
| 07:10 | Nachprüfung: „bestanden mit Auflagen“ (alle elf Befunde geschlossen; N1 bis N3 neu) |
| 07:11 | zusammengeführt; Runde 2 für N1 bis N3 gestartet |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `21254ec` (3.689 Tests, 47 an der gebauten Anwendung) und auf `d43a7b3` (3.761 Tests, 49): sauber.
- Bilder angesehen: `window-light.png` neben der Skizze `docs/skizzen/v0.1a/01-fenster-hell.png`, `window-windows-dark.png`, `app-without-project.png`. Dieselbe Anordnung wie in Skizze 1.
- Die Änderungen an geschützten Dateien gelesen: `eslint.config.mjs` (Regeln für React Hooks, nur ergänzt), `package.json` (ein Werkzeug), `tools/checks/fixed-values.test.ts` (neu; in Runde 1 erweitert; vier Ausnahmen einzeln mit Grund).
- Das Protokoll des roten Mac-Auftrags gelesen (Lauf 50984611919): ein Test, Kontextmenü nach `Shift+F10`.
- Die Läufe 50984611919 (rot am Mac) und 50992826470 (grün auf allen drei Systemen) bei GitHub abgefragt.

## Entscheidungen und was weitergeht

- L-22 (zwei Aufträge; Schale im Hauptprozess; Kanal für die Schale; `window.json`), L-23, L-24, L-25.
- Runde 2: N1 (Tasten ohne Haupttaste in Bausteinen, die kein Textfeld sind), N2 und N3 (Wächter-Test: nicht zu streng, keine Lücke bei `fontFamily`).
- An AP7b: die Aktionen `session.save`, `help.save-diagnostics`, `project.restore-backup` anmelden; die Rückfrage „Close without saving?“ (Entscheidung Nr. 88); `projects.list` selbst ordnen; „changed outside“ nur bei `reason: 'outside'`.
- An AP8 bis AP11: Ordner und Dateien je Seite stehen im Bericht, Abschnitt 9; Tests mit Maßen gehören ans Schaufenster.
- Zwei sichtbare, abgeleitete Sätze: „No results for “…”.“ und „Can’t make the daily backup: ‹Grund›.“ (dem Nutzer genannt).
- Nicht geprüft: Mac und Windows von Hand (Sitz der Fensterknöpfe am Mac); das prüft der Nutzer mit der Testversion am Ende der Stufe.
