# AP5 Speicher: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 04:47 UTC, Merge-Commit `b3abc11`. Auftrag `ap05-auftrag.md`, Bericht `ap05-bericht.md`, Prüfbericht mit drei Nachträgen `ap05-pruefung.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 00:26 | Bau-Agent gestartet (Opus 5.6, `xhigh`), zugleich mit AP3 |
| 01:36 | fertig gemeldet, `13a6f91` |
| 01:39 | Eingangskontrolle bestanden; Prüf-Agent gestartet |
| 01:41 | Lauf unter Windows auf dem letzten Commit rot (Zeitgrenze; ein Folgetest hing am ersten): Runde 1 |
| 02:02 | Prüfbericht: „nicht bestanden“ (4 „muss“, 5 „sollte“) |
| 03:30 | Runde 1 fertig gemeldet, `efb1b80`; zwei volle Läufe hintereinander grün |
| 03:36 | Eingangskontrolle bestanden |
| 04:00 | Nachprüfung: „bestanden mit Auflagen“ (4 neue „sollte“); Runde 2 für N1 bis N3, zusammen mit dem Holen von AP4 |
| 04:25 | Runde 2 fertig gemeldet, `a4dbd3a` |
| 04:28 | zweite Nachprüfung: „bestanden“ |
| 04:43 | Stufen-Zweig mit AP6a geholt, dabei eine Stelle geändert (`lastOpened`), `263139b` |
| 04:46 | dritte, kleine Nachprüfung des einen Commits: „bestanden“ |
| 04:47 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check` und `pnpm test` auf `13a6f91` (832 Tests), `efb1b80` (1.245), `a4dbd3a` (1.594), `263139b` (3.266, mit AP4 und AP6a) und auf dem Stufen-Zweig `b3abc11` (3.266), zuletzt auch `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` (10 Tests): sauber.
- Die Änderung an `tools/checks/` gelesen (L-16): Der Wächter-Test überschreibt keine vorhandene Datei mehr; nichts gelockert. In den Runden 1 und 2 kam dort nichts dazu.
- Die Stellen der Befunde 2 bis 5 der ersten Prüfung im Code nachgelesen: stimmen.
- Eigene Gegenprobe: die Prüfung der Dateinamen in `create` abgeschaltet; 14 Tests scheitern.
- Die Läufe bei GitHub abgefragt: 50962216001 und 50962994039 (Runde 1), 50970432340 (Runde 2), 50973628560 (letzter Stand): jeweils Linux, Mac und Windows grün.
- Den einen Commit nach der Nachprüfung (`e2ce8f0`) gelesen und eigens prüfen lassen.

## Entscheidungen und was weitergeht

- L-15 (erweiterter Port), L-16 (der Wächter-Test durfte geändert werden), L-26 (beiseitegelegte Zeilen nach einem Befehl), L-27 (Diagnosedatei).
- `06-speicher.md` trägt jetzt den endgültigen Port (Abschnitt 7) und die Nachträge zu den Abschnitten 1 bis 6; `01-datenschema.md`, Abschnitt 10, den Inhalt von `lock`.
- An AP6b: Fehler des Speichers ausdrücklich umsetzen, `cause`, `system`, `file` nie weiterreichen; die Frist von 20 s der Sperre unter Windows; Schreibfehler einfach wiederholen; Angabe `version` bei `migration-failed`.
- An AP12: Schreiben im großen Projekt unter Windows 133 bis 146 ms bei einer Grenze von 100 ms, neben anderen Tests gemessen; allein nachmessen.
- Bekannte, hingenommene Lücke: Ändert jemand eine Datei zwischen der Prüfung und dem Umbenennen (einige zehn Millisekunden), geht die fremde Änderung verloren; kein System bietet einen bedingten Tausch.
