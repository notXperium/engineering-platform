# AP1 Werkzeuge der Sitzung: Aufzeichnungen der Leitung

Auftrag `ap01-auftrag.md`, Bericht `ap01-bericht.md` und Rohdaten `ap01-messwerte.md` (beide im Zweig `ap/v0.1b/01-werkzeuge`), Prüfbericht `ap01-pruefung.md` (folgt). Pull Request Nr. 21.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 31.12., 07:31 | Bau-Agent gestartet (`a681c63ad135f1e9f`, Opus 5.6, `high`), allein auf dem Rechner, Basis `e5a7662` |
| 11:05 | fertig gemeldet: `32d96f0`, Code zuletzt geändert in `d76f218`; nur auf Linux ausgeführt. Zählerstand des Agenten: 449.158 Tokens, 84 Werkzeugaufrufe, 3 h 35 min |
| 11:11 | Eingangskontrolle bestanden (siehe unten) |
| 11:13 | Pull Request Nr. 21 angelegt, von Anfang an mit `regeln` und `voll`: Mac und Windows liefen noch nie, und der Linux-Auftrag zeigt, ob die üblichen Werte der Vergleichsarbeit bei GitHub stimmen. Benachrichtigung eingeschaltet |
| 11:14 | Prüf-Agent gestartet (`ad40559d614ce74d7`, Fable 5.2, `high`) |

## Eingangskontrolle (31.12., 11:06 bis 11:11 UTC, Prüfstand `/home/user/pruefstand` auf `32d96f0`)

- `pnpm install --frozen-lockfile`: sauber. `pnpm check`: sauber (57 s). `pnpm test`: sauber, 154 Dateien, 5.122 Tests, Prüfwerkzeug „gueltig“, Schutzvorrichtungen 52 von 52; 197 s über die neue Sperre. Das deckt sich mit dem Bericht (5.122 Tests, 168 bis 175 s).
- `git diff --stat e5a7662..32d96f0`: 13 Dateien, alle im erlaubten Bereich des Auftrags (Abschnitt 4). Auf der Schutzliste: `package.json`, `tools/dev/full-run.ts`, `tools/dev/full-run.test.ts`. Nichts unter `.github/`, `tools/checks/`, `apps/desktop/src/`; unter `packages/` nur der Grenztest.
- Bestehende Tests geändert: `time-limits.test.ts`, `graph-speed.test.ts`, `service-speed.test.ts`, `table-speed.test.ts`, `boundaries.test.ts`. Der Bericht nennt zu jeder den Grund (Abschnitt 5, „Geänderte bestehende Tests“); keiner gelöscht.
- Bericht vollständig: Tabelle der Abnahmepunkte, Ausgaben, „Nicht geprüft“, „Für die Nachbarn“.
- Eine Zahl nachgeschlagen: Das Protokoll `/tmp/platform-full-runs.jsonl` zeigt die Läufe des Bau-Agenten wie berichtet (`pnpm test:app` wartete 162,89 s auf `pnpm test` und lief 853,96 s; unter Last 305,62 s und 1.188,46 s).

## Was die Leitung selbst geprüft hat

- `tools/dev/full-run.ts` ganz gelesen; die Änderungen an `time-limits.ts` und an den beiden `package.json` gelesen. Die Befehle hinter `test` und `test:app` sind dieselben wie vorher; bei `GITHUB_ACTIONS=true` gibt `limitHere` die Grenze selbst zurück.

## Für die Auswertung

- noch nichts
