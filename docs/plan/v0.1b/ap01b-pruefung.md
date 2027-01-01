# Prüfbericht AP1b Fristen der Prüfläufe

Geprüft: `caf5a1c` (Code in `0597a99`) gegen `752c00b`, am 01.01.2027 von 05:40 bis 06:07 UTC. Prüf-Agent, nicht der Autor.

## 1. Urteil: bestanden mit Auflagen

Beide Werte (600 s, 90 Minuten) sind aus den Messungen begründet, und geändert sind nur zwei Zahlen und ein Kommentar. Auflage: `05-teststrategie.md`, Abschnitt 7, nennt noch 40 Minuten und wird mit dem Zusammenführen nachgezogen (S1); Punkt 4 ist noch offen.

## 2. Abnahmepunkte

| Nr. | Punkt | Stand | Beleg |
| --- | --- | --- | --- |
| 1 | Neue Werte, begründet | erfüllt | `tools/checks/check.test.ts:98,100`; `.github/workflows/checks.yml:21`; Zahlen nachgerechnet (Abschnitt 3) |
| 2 | `pnpm check`, `pnpm test` sauber | erfüllt | selbst gefahren: `pnpm check` Ausgang 0 (70 s); `pnpm test` Ausgang 0, 162 Dateien, 5.348 Tests, 202,85 s, davor 1.072 s an der Sperre, letzte Zeile „passed: 52, failed: 0". Die Zahlen des Berichts stimmen mit seinem Protokoll und mit `/tmp/platform-full-runs.jsonl` (288 s gewartet, 268 s gelaufen) |
| 3 | Prüf-Agent liest die Werte gegen Messwerte | erfüllt | dieser Bericht |
| 4 | Voller Lauf bei GitHub grün | offen | Lauf 53095720251 auf `caf5a1c`: Linux grün nach 24,2 min; Mac und Windows liefen um 06:06 UTC noch. Liest die Leitung |

## 3. Nachgerechnet

Rohdaten je Lauf, aus den Protokollen und `gh api …/jobs`: `/tmp/claude-0/s/217207265439/scratchpad/ap01b-pruefung-messwerte.txt`; Dauer der Schritte: `/tmp/claude-0/s/217207265439/scratchpad/ap01b-pruefung-jobs.json`.

| Aussage des Berichts | Ergebnis |
| --- | --- |
| Mac, Test „passes …": 88 bis 207 s in 13 Läufen; 134 s (5) vorher, 158 s (8) nachher, +17 % | stimmt: 87,9 bis 207,5 s; 134,5 und 157,6 s. Auf dem Mac war dieser Test in jedem Lauf der langsamere |
| Windows 94 → 114 s, 81 bis 150 s; Linux 92 → 91 s, 81 bis 118 s | stimmt: 94,3 → 114,3; 91,7 → 91,5 |
| Aufträge: Mac 27,2 → 31,7 min, 23,6 bis 34,1; Windows 22,3 → 29,0, 20,1 bis 33,1; Linux 20,0 → 23,0, 18,9 bis 24,9 | stimmt. Der Bericht misst die Spanne des Protokolls; GitHub nennt je 0,1 min mehr (27,3 → 31,8; 23,7 bis 34,2). Daher 34,1 in Abschnitt 4 und 34,2 in Abschnitt 1 |
| `pnpm test` 565 s (rot) und 466 s; hochgerechnet rund 40 min | stimmt: 564,6 und 466,2 s; 33,2 × 565 / 466 = 40,3 |
| Code +5 % (90.584 → 95.226 Zeilen) | Unterschied stimmt genau (+4.642 Zeilen); ich zähle in `.ts`/`.tsx` 99.254 → 103.896, also +4,7 % |
| 5,58 statt 2,48 US-Dollar | stimmt (90 und 40 × 0,062). Hängen alle drei Systeme: 7,02 statt 3,12 |
| Andere Abläufe: 25, 5, 5 und 5 Minuten, kein `pnpm check` oder `pnpm test` | stimmt (`test-build.yml:23,39,96`, `protected-files.yml:21`) |

- Nicht im Bericht, weil der Lauf erst um 05:13 UTC endete (53089831738, `a7cc54c`): Mac 143 s und 30,5 min (also 14 Läufe, Spanne gleich); Linux 124 s und 27,7 min, Windows „fails …" 159 s. Die drei letzten liegen über den Spannen des Berichts für ihr System, alle unter den größten Mac-Werten.
- **Zu b, 600 s:** begründet, nicht zu knapp, nicht unnötig weit. Heute das 2,9-Fache. Die Schätzung „330 s am Ende" ist zu hoch: Auf Linux ist der Test nicht gewachsen (92 → 91 s; `pnpm test` ganz 246 → 244 s), und auf dem Mac ist er in allen 14 Läufen das 0,33- bis 0,37-Fache von `pnpm test`. Der Unterschied zwischen „vorher" und „nachher" auf Mac und Windows ist also das Tempo der Rechner, nicht Wachstum. Meine Schätzung für das Ende der Stufe auf einem Rechner wie dem roten: 240 bis 270 s, dann noch mehr als das Doppelte. Weil die Frist nichts abbricht, kostet ein weiter Wert keinen Schutz.
- **Zu b, 90 Minuten:** begründet. Das Doppelte des größten Werts wären 69; 60 wäre zu wenig. Zwei Drittel des Auftrags sind `pnpm test:app` (Mac 17,6 bis 22,6 min), und nur dieser Schritt wächst: von „vorher" zu „nachher" um rund 3 (Linux), 3 (Mac) und 5 min (Windows), über AP2, AP5b und einen Teil von AP3. Die 3 min je Paket des Berichts (Mac) liegen damit eher hoch; AP7, AP8 und AP9 mit Messungen an 2.000 Dateien können aber mehr bringen als der Schnitt. 90 trägt, solange ein Paket auf dem Mac im Schnitt höchstens 7 min bringt. Am Ende der Stufe bleibt nach der Schätzung des Berichts nur das 1,3- bis 1,6-Fache. Preis: öffentlich kein Geld, aber ein hängender Auftrag hält den Lauf bis zu 50 Minuten länger auf (von Hand abbrechen oder neu hochladen geht früher). Privat wäre ein hängender Mac-Auftrag 47 statt 21 % des Freibetrags von 12 US-Dollar. Mit Abschnitt 7 verträgt es sich: Die Regeln 2, 5 und 6 verlangen eine Grenze als Schutz, keinen bestimmten Wert; `tools/checks/workflows.test.ts:36` prüft weiter, dass jeder Auftrag eine hat.
- **Zu c:** nur das ist geändert. `git diff 752c00b..caf5a1c`: drei Dateien; 1 Zeile in `checks.yml`; 12 + 1 in `check.test.ts` (Kommentar, Konstante, ihr Gebrauch); der Bericht. Nichts in `apps`, `packages`, `tools/dev`, `docs/architecture`, an `usual` oder an `tools/checks/check.ts`. Beide Tests prüfen dasselbe wie vorher.
- **Zu d:** die Beobachtung stimmt (`spawnSync` in `tools/checks/check.test.ts:75`; Gegenproben 1 und 2). Der Vorschlag ist klein, aber nicht vollständig (S3): später, nicht in diesem Paket.
- **Zu e:** Die Sätze 2, 4 und 5 stimmen. Satz 1 („guard against a run that hangs") stimmt nur zusammen mit Satz 5: Die Frist meldet, sie bricht nicht ab. Satz 3 siehe S2. Satz 6 gilt nur bei GitHub (S3).

## 4. Gegenproben

| Verändert | Ergebnis |
| --- | --- |
| 1: `longestCheck = 1_000` im Arbeitsverzeichnis, `check.test.ts` allein | beide Tests scheitern mit „Test timed out in 1000ms", aber erst nach 65,5 und 69,3 s. Der Wert gilt für beide Tests; die Frist meldet nur nachträglich |
| 2: Probe außerhalb des Repositorys mit Vitest 5.1.2 (`ap01b-pruefung-probe/`): Frist 2 s, das Kind läuft 8 s | der Test endet nach 8,0 s und gilt als gescheitert |
| 3: dieselbe Probe mit `timeout: 2000` an `spawnSync`; das Kind startet ein eigenes Kind | kehrt nach 2,0 s zurück (`status null`, `SIGTERM`, `ETIMEDOUT`); das Enkelkind lebt weiter |

## 5. Befunde: muss 0, sollte 4

- **S1 (sollte; Auflage an die Leitung, im selben Schritt wie das Zusammenführen):** `docs/architecture/05-teststrategie.md:218` nennt „40 Minuten seit dem 22.12.2026". Nach dem Zusammenführen widerspricht das `.github/workflows/checks.yml:21`; `docs/arbeitsweise/README.md:674` verlangt die Begründung dort. Dazu ein Anlass zum Nachlesen: Läuft ein Auftrag länger als 45 Minuten, gilt „mindestens das Doppelte" nicht mehr.
- **S2 (sollte, klein):** `tools/checks/check.test.ts:92-93`: „growing with the repository" ist nicht gemessen (Abschnitt 3, zu b); richtig wäre „expected to grow". „13 runs" sind mit `a7cc54c` 14; die Spanne bleibt.
- **S3 (sollte; später als eigene kleine Änderung, mit Test):** Auf dem Rechner der Sitzung beendet nichts einen hängenden Prüflauf: `tools/dev/full-run.ts:146` begrenzt nur das Warten; ein hängender Lauf hält die Sperre, alle anderen enden nach 60 Minuten mit „NOT RUN". Der Kommentar (`check.test.ts:95-96`) nennt nur GitHub. Der Vorschlag des Berichts (`timeout` an `spawnSync`) gibt den Test frei, aber `tools/checks/check.ts:37` startet seine acht Schritte als eigene Prozesse. Sie überleben (Gegenprobe 3) und arbeiten in der Kopie weiter, die `afterAll` löscht (`check.test.ts:85-87`). Nötig ist, alle Prozesse des Laufs zu beenden, auch unter Windows.
- **S4 (sollte):** Die Zahlen in `docs/plan/v0.1b/ap01b-bericht.md:55-67` stützen sich auf Protokolle im Notizordner, nicht auf eine Datei im Zweig. Die Tabelle je Lauf gehört in den Zweig der Stufe (etwa `docs/plan/v0.1b/messwerte.md`); meine Rohdaten liegen dafür bereit.

## 6. Nicht geprüft

- Mac und Windows selbst; der Lauf am Pull Request Nr. 25 auf diesen Systemen; dass `timeout-minutes: 90` einen hängenden Auftrag wirklich beendet.
- Ob unter Windows das Löschen der Kopie scheitert, wenn Schritte weiterlaufen (S3): auf Linux nicht prüfbar.
- Die Preise je Minute (aus `05-teststrategie.md:219` übernommen); `pnpm test:app` (laut Auftrag nicht nötig); Windows und Linux im Lauf 53037357708 (kein Protokoll im Ordner, nur die Dauer von GitHub).

Arbeitsverzeichnis zurückgesetzt (`git status` leer, wieder auf seinem Zweig); nichts committet, nichts hochgeladen.
