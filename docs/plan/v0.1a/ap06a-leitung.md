# AP6a Protokoll: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 04:29 UTC, Merge-Commit `340709c`. Auftrag `ap06a-auftrag.md`, Bericht `ap06a-bericht.md`, Prüfbericht mit zwei Nachträgen `ap06a-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 02:34 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP4 |
| 02:59 | fertig gemeldet, `9418383` |
| 03:01 | Eingangskontrolle bestanden; Prüf-Agent gestartet |
| 03:14 | Prüfbericht: „bestanden mit Auflagen“ (1 „muss“ in einer geschützten Datei, 7 „sollte“) |
| 03:19 | Korrektur Runde 1, mit fünf Ergänzungen des Protokolls (L-20) |
| 03:50 | Runde 1 fertig gemeldet, `cc3c600` |
| 03:57 | Eingangskontrolle bestanden |
| 04:00 | Nachprüfung: „bestanden“ (3 neue „sollte“, klein); Runde 2 zusammen mit dem Holen von AP4 |
| 04:24 | Runde 2 fertig gemeldet, `3b34b26`; der Mac-Auftrag des Laufs hatte keinen Rechner bekommen, von der Leitung neu gestartet |
| 04:27 | Eingangskontrolle bestanden; Mac im zweiten Versuch grün |
| 04:28 | zweite Nachprüfung: „bestanden“, nichts Neues |
| 04:29 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `9418383` (2.313 Tests), `cc3c600` (2.556), `3b34b26` (2.915) und auf dem Stufen-Zweig `340709c` (2.915): sauber, je 10 Tests an der gebauten Anwendung.
- Die Änderung an den geschützten Dateien gelesen, zweimal (nach Runde 1 und nach dem Zusammenschluss mit AP4): genau eine neue Regel `protocol-uses-only-types-of-the-engine` mit ihren Fällen, keine Zeile entfernt; die zwei Regeln von AP4 sind erhalten.
- Eigene Gegenprobe: ein Laufzeit-Import aus `core/engine` in `packages/protocol/src/forms.ts`. `pnpm check` scheitert im Teil `imports` mit der neuen Regel.
- Den Lauf 50969347077 auf `3b34b26` bei GitHub abgefragt: Linux und Windows im ersten Versuch grün; der Mac-Auftrag hatte 0 Schritte und wurde von GitHub nach 15 Minuten abgebrochen; nach dem Neustart nur dieses Auftrags grün. „Protected files“ grün.
- Dateien von AP4 sind durch den Zusammenschluss nicht verändert (Vergleich gegen den Stufen-Zweig leer).

## Entscheidungen und was weitergeht

- L-20: fünf Ergänzungen des Protokolls und die Regeln 7 und 8 in `02-befehle.md`, Abschnitt 8; dazu die strengere Importregel.
- An AP6b: `projects.reveal` für jeden Dateinamen direkt in `.platform/`, den Namen nur an den Ordner anhängen, nie als Adresse, weitere Steuerzeichen ausschließen; `cause` nie weiterreichen; jede geprüfte Anfrage beantworten, Ereignisse vor der Antwort; `session.reloaded` mit leerem `undo` und `redo` im Abzug (die Regel prüft es nicht); eine ungültige Zeit in `lastOpened` (AP5 behebt sie an der Quelle).
- An AP7a: `onListenerError` anmelden; nach `onUnreadable` den Stand neu holen; nicht gefangene Fehler im Fenster (`pageerror`) in den Tests der gebauten Anwendung bemerken.
- Für AP7b bis AP11: der Ersatz-Dienst mit `hold(method)`, `failNext(method, error)`, `revealed`.
