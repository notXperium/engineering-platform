# AP6b Dienst: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 10:14 UTC, Merge-Commit `818046a`. Auftrag `ap06b-auftrag.md` (mit „Korrektur, Runde 1“ und „Runde 2“), Bericht `ap06b-bericht.md`, Prüfbericht mit zwei Nachträgen `ap06b-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 04:49 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP7a |
| 04:54 | zwei Rückfragen entschieden: `fflate` nicht in `host`, sondern in `apps/desktop` (L-28; der Auftrag war dort falsch); Schließen bei Schreibfehler mit `discardUnsaved` (L-29) |
| 05:09 | Aufbau des geschützten Tests `tools/checks/licences.test.ts` darf berichtigt werden (L-30) |
| 06:05 | fertig gemeldet, `663e794`; voller Lauf auf allen drei Systemen grün |
| 06:11 | Eingangskontrolle bestanden; Prüf-Agent gestartet |
| 06:39 | Prüfbericht: „bestanden mit Auflagen“ (2 „muss“, 11 „sollte“); Runde 1 beauftragt; B16 hingenommen, Feld `reason`, Regel 7 genauer (L-32) |
| 07:26 | Runde 1 fertig gemeldet, `fbc6599` |
| 07:38 | Eingangskontrolle: ein Wächter-Test lief unter Last in seine Zeitgrenze; allein wiederholt bestanden. Besetzung auf zwei Bau-Agenten gesenkt |
| 07:51 | Nachprüfung: „bestanden“ (N1, N2 neu, klein) |
| 07:51 bis 09:30 | gewartet, bis ein Bau-Agent frei war (höchstens zwei zugleich) |
| 09:30 | Runde 2 gestartet: Stufen-Zweig mit AP7a Runde 2 holen, N1, N2 |
| 10:02 | Runde 2 fertig gemeldet, `676973e`; voller Lauf 51026063989 auf allen drei Systemen grün |
| 10:08 | Eingangskontrolle bestanden |
| 10:13 | Nachprüfung der Runde 2: „bestanden“ |
| 10:14 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `663e794` (3.628 Tests, 13 an der gebauten Anwendung), auf `fbc6599` (4.186 Tests, 52; ein Wächter-Test an der Zeitgrenze, allein bestanden) und auf `676973e` (4.264 Tests, 53): sauber.
- Die Läufe 50984497376, 50999270046 und 51026063989 bei GitHub abgefragt: je Linux, Mac, Windows und „Protected files“ grün.
- Die Änderungen an geschützten Dateien gelesen: in `eslint.config.mjs` nur die strengere Regel für `host` (keine Uhr, kein Zufall), in `tools/checks/licences.test.ts` nur der Aufbau, die Erwartung unverändert.
- Eigene Gegenprobe (Runde 2): den Blick auf die Befunde nach dem Schreiben im Hintergrund entfernt; der neue Test scheitert.
- Die Änderung an `readBack` (Runde 2) im Unterschied gelesen.
- Vor dem Zusammenführen: Der Stufen-Zweig hatte sich seit dem Stand, den der Zweig enthält, nur in Dokumenten geändert.

## Entscheidungen und was weitergeht

- L-26 (beiseitegelegte Zeilen: der Dienst liest nach jedem Befehl zurück), L-27 (`app.saveDiagnostics` ohne Pfad), L-28, L-29, L-30, L-32 (B16: 240 bis 650 ms je Befehl in einem großen beschädigten Projekt hingenommen; `session.reloaded.reason`; Regel 7; Stilregel für `host`; Suche und „neues Projekt“ in `core/model`).
- Der Vorschlag der Leitung, nur bei berührten Kennungen zurückzulesen, war nicht sicher (16 von 25 Proben des Prüf-Agenten scheitern); er wurde verworfen.
- An AP7b: R2-1 (nach `projects.list` die Befunde prüfen), „changed outside“ nur bei `reason: 'outside'`, das Hinweisband darf bei häufigem `session.saveFailed` nicht flackern, `session.saveFailed` kann einen Schlüssel `error.open-project.*` tragen, „trotzdem beenden“ über `onStay`.
- An AP11: Die Fundstellen der Suche zählen im Text, wie er dasteht.
- An AP12: Öffnen des großen Projekts mit beschädigter Zeile unter Windows einmal 1.217 ms bei einer Grenze von 1.000 ms; die Zeile in `measure.test.ts` beachten.
- Für eine spätere Stufe: Schließt ein anderes Fenster die Sitzung, erfährt das erste es nicht (Befund 10; erst mit mehreren Fenstern). Der Zweig „Zurücklesen scheitert“ hat in `host` keinen eigenen Test (R2-2; nur durch einen Programmfehler erreichbar).
- Nicht geprüft: Papierkorb, Dateiverwalter und der Dialog des Systems an echten Rechnern; das Scheitern beim Beenden in der gebauten Anwendung. Das erste prüft der Nutzer mit der Testversion, das zweite baut AP7b mit der Rückfrage.
