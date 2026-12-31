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
| 11:26 | `pnpm test:app` der Leitung auf `32d96f0` sauber (383 Tests) |
| 11:46 | Lauf 52954311750: Linux grün (11:32), Windows grün (11:39), **Mac rot**: `graph-speed.test.ts`, „500 boxes > follow the pointer at 30 frames a second or more“, Kasten ziehen: 95 % der Bilder 63,7 ms statt höchstens 50,5 (61 Bilder, Median 18,7, längstes 68,4). Das Ereignis kam als Benachrichtigung und hat die Sitzung geweckt (K4: ja) |
| 11:47 | den gescheiterten Mac-Auftrag einmal neu gestartet (zweiter Versuch desselben Laufs), um zu sehen, ob es sich wiederholt |
| 11:57 | Prüfbericht: **nicht bestanden**, 3 „muss“ (Grenztest an einer Stelle schwächer als vorher; die Eichung lässt beim Schreiben einen Messtest bestehen, der scheitern müsste; kein Test für den Ausgang bei einem Abbruch), 5 „sollte“. Zählerstand des Prüf-Agenten: 223.684 Tokens, 68 Werkzeugaufrufe, 43 min 30 s |
| 12:00 | Die Leitung hat die drei Pflichtpunkte am Code nachgelesen (stimmen) und den Korrekturauftrag geschrieben (`ap01-auftrag.md`, „Korrektur, Runde 1“); Bau-Agent fortgesetzt |
| 12:02 | GitHub bricht den zweiten Mac-Versuch ab, ohne dass er lief: kein Mac frei („The job was not acquired by Runner of type hosted even after multiple attempts“) |
| 12:20 | dritter Versuch gestartet; diesmal bekommt er einen Rechner. Dem Bau-Agenten gesagt: hochladen frühestens um 13:00 UTC |
| 12:50 | **Mac wieder rot, am selben Test, an einer anderen Geste:** Zoomen, 95 % der Bilder 65,9 statt höchstens 50,5 ms (60 Bilder); Kasten ziehen 47,9, Subsystem ziehen 50,0. In v0.1a lagen diese Werte bei 33 bis 35 ms. Es liegt also am Paket (das zweite Fenster), nicht am Zufall. Werte beider Läufe dem Bau-Agenten geschickt; er darf ab jetzt hochladen |
| 13:11 | Runde 1: Der Bau-Agent lädt hoch (`3ac4a1c`, `1167f73`). Lauf 52970779256 auf `1167f73`: Linux und Windows grün; den Mac-Auftrag bricht GitHub nach 15 Minuten ab, ohne dass er lief (kein Mac frei) |
| 13:47 | `ba088f7`, `38548e7` hochgeladen; Lauf 52975890473 beginnt, der Mac-Auftrag um 13:52 |
| 14:19 | **Lauf 52975890473 auf `38548e7` grün auf Linux, Windows und Mac.** Mac, 500 Kästen, 95 % der Bilder: Schieben 31,4, Zoomen 34,6, Kasten ziehen 36,2, Subsystem ziehen 20,3 ms (Grenze 50,5). Der Erfolg kam als Ereignis an (K4). Werte an den Bau-Agenten geschickt |
| 14:21 | Runde 1 fertig gemeldet: `95b720b` (seit `38548e7` nur Bericht und Rohdaten). Zählerstand des Agenten: 630.262 Tokens (enthält Runde 0), 60 Werkzeugaufrufe, 2 h 20 min |
| 14:25 | Eingangskontrolle auf `95b720b` bestanden: `pnpm check` sauber (58 s), `pnpm test` sauber (154 Dateien, 5.160 Tests, 181 s, Prüfwerkzeug „gueltig“, Schutzvorrichtungen 52 von 52); 16 Dateien, alle im erlaubten Bereich |
| 14:26 | Prüf-Agent für die Nachprüfung fortgesetzt (`ad40559d614ce74d7`), Stand `95b720b` |
| 14:27 | Eigene Probe der Leitung an der Sperre (eigene Sperrdatei): SIGTERM an das Skript hinter `--shell` mit einem Befehl im Hintergrund: Ausgang 143, nichts läuft weiter, Protokoll und Sperrdatei sagen es; ein Lauf mit einer erfundenen Marke `PLATFORM_FULL_RUN_INSIDE` wartet wie jeder andere (5 s) |
| 14:41 | `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` der Leitung auf `95b720b` sauber (30 Dateien, 387 Tests, 885 s), während der Prüf-Agent daneben arbeitete; Faktoren der Vergleichsarbeit 0,85 bis 1,27 |
| 14:48 | **Lauf 52980739665 auf `95b720b` grün auf Linux, Windows und Mac.** Mac, 500 Kästen, 95 % der Bilder: 36,5; 34,0; 33,1; 18,7 ms. Zeichnen bei GitHub auf Linux in vier Läufen: 25,2 bis 26,5; 26,2 bis 26,7; 41,2 bis 42,9; 31,7 bis 33,3 ms |
| 15:08 | Nachprüfung: **bestanden mit Auflagen.** Alle Befunde der ersten Prüfung behoben (jede Gegenprobe scheitert jetzt an einem Test). Eine Auflage (N1): der übliche Wert fürs Zeichnen, 26 statt 29, ist eine Lockerung nach einem roten Lauf, die die Messwerte nicht tragen. Fünf kleinere Punkte (N2 bis N6). Zählerstand des Prüf-Agenten: 408.253 Tokens (enthält die erste Prüfung), 49 Werkzeugaufrufe, 41 min |
| 15:10 | Entscheidung der Leitung (L-72): `TOO_BUSY` 4 und Schreiben 48 angenommen; Zeichnen zurück auf 29; kein Runden auf ganze Bilder; der eine Fall von 14 unter Last wird hingenommen und benannt. Korrekturauftrag Runde 2 geschrieben (`ap01-auftrag.md`); N5 ohne Änderung am Code |
| 15:33 | Runde 2 fertig gemeldet und in einem Zug hochgeladen: `5a13696` (Code in `cbc0b72` und `a445bf4`). Zählerstand des Bau-Agenten: 663.655 Tokens (enthält die Runden davor), 10 Werkzeugaufrufe, 23 min |
| 15:37 | Eingangskontrolle auf `5a13696` bestanden: `pnpm check` sauber, `pnpm test` sauber (154 Dateien, 5.164 Tests, 187 s, Schutzvorrichtungen 52 von 52). Unterschied `95b720b..5a13696` ganz gelesen. Eigene Proben: Signal hinter `--shell` 143, erfundene Marke wartet, ohne `ps` 143 und nichts läuft weiter |
| 15:38 | Prüf-Agent für die kurze Nachprüfung von Runde 2 fortgesetzt; Lauf 52991451355 auf `5a13696` wartet bei GitHub auf Rechner |
| 15:48 | GitHub bricht den Mac-Auftrag des Laufs 52991451355 ab, ohne dass er lief (kein Mac frei). Linux grün um 15:52, Windows um 15:57 |
| 15:55 | Nachprüfung von Runde 2: **bestanden**, keine neuen Befunde. Zählerstand des Prüf-Agenten: 446.390 Tokens (enthält die Läufe davor), 11 Werkzeugaufrufe, 17 min |
| 15:57 | Mac-Auftrag einmal neu gestartet (zweiter Versuch des Laufs); er bekommt um 16:07 einen Rechner |
| 16:31 | **Mac grün.** Lauf 52991451355 auf `5a13696` damit grün auf Linux (5.164 und 387 Tests), Windows (5.133 und 387) und Mac (5.151 und 393). Mac, 500 Kästen, 95 % der Bilder: 35,1; 34,9; 33,2; 20,1 ms |
| 16:37 | **Zusammengeführt** (`1fc0da3`, `git merge --no-ff`, ohne Konflikte) und hochgeladen; der Pull Request Nr. 21 zeigt „zusammengeführt“. Davor im Zweig der Stufe mit den nachgetragenen Dokumenten: `pnpm check` sauber, `pnpm test` sauber (5.164 Tests, 189 s) |
| 16:39 | Abnahmepunkt 4 nachgetragen: `CLAUDE.md`, Abschnitt 5; `docs/arbeitsweise/README.md`, Abschnitt 7.1; `docs/architecture/05-teststrategie.md`, Abschnitt 6. Hinweise in die Aufträge von AP2, AP3, AP5b und AP4a. Verbrauch und Messwerte eingetragen |

## Eingangskontrolle (31.12., 11:06 bis 11:11 UTC, Prüfstand `/home/user/pruefstand` auf `32d96f0`)

- `pnpm install --frozen-lockfile`: sauber. `pnpm check`: sauber (57 s). `pnpm test`: sauber, 154 Dateien, 5.122 Tests, Prüfwerkzeug „gueltig“, Schutzvorrichtungen 52 von 52; 197 s über die neue Sperre. Das deckt sich mit dem Bericht (5.122 Tests, 168 bis 175 s).
- `git diff --stat e5a7662..32d96f0`: 13 Dateien, alle im erlaubten Bereich des Auftrags (Abschnitt 4). Auf der Schutzliste: `package.json`, `tools/dev/full-run.ts`, `tools/dev/full-run.test.ts`. Nichts unter `.github/`, `tools/checks/`, `apps/desktop/src/`; unter `packages/` nur der Grenztest.
- Bestehende Tests geändert: `time-limits.test.ts`, `graph-speed.test.ts`, `service-speed.test.ts`, `table-speed.test.ts`, `boundaries.test.ts`. Der Bericht nennt zu jeder den Grund (Abschnitt 5, „Geänderte bestehende Tests“); keiner gelöscht.
- Bericht vollständig: Tabelle der Abnahmepunkte, Ausgaben, „Nicht geprüft“, „Für die Nachbarn“.
- Eine Zahl nachgeschlagen: Das Protokoll `/tmp/platform-full-runs.jsonl` zeigt die Läufe des Bau-Agenten wie berichtet (`pnpm test:app` wartete 162,89 s auf `pnpm test` und lief 853,96 s; unter Last 305,62 s und 1.188,46 s).

## Was die Leitung selbst geprüft hat

- `tools/dev/full-run.ts` ganz gelesen; die Änderungen an `time-limits.ts` und an den beiden `package.json` gelesen. Die Befehle hinter `test` und `test:app` sind dieselben wie vorher; bei `GITHUB_ACTIONS=true` gibt `limitHere` die Grenze selbst zurück.

- `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` auf `32d96f0` im Prüfstand, 11:12 bis 11:26 UTC: sauber, 29 Dateien, 383 Tests, 888 s. Der Bau-Agent hatte den ganzen Lauf nur auf `ab76842` gefahren. Daneben arbeitete der Prüf-Agent auf demselben Rechner; die Vergleichsarbeit lag beim 0,99- bis 1,37-Fachen des Üblichen (Zeilen `[computer]`), kein Test scheiterte.

- Lauf 52954311750 bei GitHub selbst abgefragt und die drei Protokolle gelesen. Zeilen `[computer]`: Linux 0,87- bis 1,08-fach (die üblichen Werte stimmen dort, wie erwartet); Mac Zeichnen 0,91- bis 1,11-fach, Rechnen 1,09- bis 1,50-fach, Schreiben 1,31- bis 1,46-fach; Windows Zeichnen 1,32- bis 1,38-fach, Rechnen 1,59- bis 1,96-fach, Schreiben 2,39- bis 2,55-fach. Bei GitHub zählt der Faktor nicht; die Zahlen zeigen nur, dass „üblich“ der Linux-Rechner ist.
- Zum roten Mac: In v0.1a lag „500 boxes: box“ auf dem Mac bei GitHub in vier aufgezeichneten Läufen bei 33,3 bis 34,8 ms für 95 % der Bilder, mit 69 bis 88 Bildern (`docs/plan/v0.1a/ap12-messwerte.md`); ein roter Mac an dieser Messung ist in den Aufzeichnungen von v0.1a nicht vermerkt. Neu ist an dieser Stelle das zweite Fenster für den Vergleich, das neben dem Fenster der Anwendung offen ist und zwischen den Gesten zeichnet. Linux und Windows zeigen im selben Lauf Werte wie in v0.1a.

- Stichprobe zu den Pflichtpunkten: `boundaries.test.ts`, Zeilen 199 bis 205 (`follow()` kehrt bei `keys` und `entries` zurück, ohne den Namen hinter `props` zu lesen: Befund 1 stimmt); `service-speed.test.ts`, Zeilen 73 bis 105 (`createHost` läuft im Prozess des Tests, `write()` und `calculateOnce()` laufen im selben Faden direkt vor der Messung: Befund 2 stimmt); `full-run.ts`, Zeilen 163 bis 185 gegen die Liste der Tests in `full-run.test.ts` (kein Test mit einem Signal: Befund 3 stimmt).
- Entschieden zu den Befunden „sollte“: 4 und 5 beheben (ein Aufruf eines Agenten, der in seine Zeitgrenze läuft, wird genau so beendet; liegen gebliebene Prozesse stören auf dem gemeinsamen Rechner); 6: `TOO_BUSY` wird 3 (die Rohdaten tragen 4 nicht); 7: `usual` bleibt, weil der Lauf bei GitHub die Werte auf Linux bestätigt (0,87- bis 1,08-fach), der Satz im Bericht wird berichtigt; 8: die Liste am Test wird vollständig. Dazu der Hinweis: Ein voller Lauf in einem vollen Lauf wartet nicht mehr auf sich selbst.

## Für die Auswertung

- **Zwei Korrekturrunden an einem mittleren Paket.** Die erste Prüfung fand drei Pflichtpunkte, die der Bau-Agent selbst nicht gesehen hatte: eine Erkennung, die schwächer geworden war; einen Vergleich, den die Anwendung selbst bremsen konnte; fehlende Tests zu Signalen. Alle drei fielen durch Gegenproben des Prüf-Agenten auf, nicht durch Lesen allein.
- **Der Mac zeigte, was Linux nicht zeigte.** Das zweite Fenster für den Vergleich störte die Bildzeiten nur auf dem Mac (zweimal rot am selben Test). Ohne den vollen Lauf vor dem Zusammenführen wäre das im Zweig der Stufe gelandet.
- **Eine Zahl wanderte nach einem roten Lauf.** Der Bau-Agent setzte den üblichen Wert fürs Zeichnen von 29 auf 26 und nannte das „strenger“; es war eine Lockerung um 11,5 %. Der Prüf-Agent hat es gegen die Rohdaten gelesen und zurückgewiesen (L-72). Die Regel „kein Wert wandert nach einem roten Lauf ohne Prüf-Agent“ hat gegriffen.
- **Kein Mac frei bei GitHub.** Dreimal brach GitHub den Mac-Auftrag nach 15 Minuten ab, ohne dass er lief. Jedes Mal kostete das rund 40 Minuten. Der Neustart nur des abgebrochenen Auftrags hat jedes Mal geholfen.
- **Die Sperre trägt.** Leitung, Bau-Agent und Prüf-Agent fuhren volle Läufe aus drei Arbeitsverzeichnissen; sie liefen nacheinander (Warten bis 809 s), und keiner scheiterte an einer Zeitgrenze. Die Leitung konnte ihre Kontrollen neben arbeitenden Agenten fahren; in v0.1a ging das nicht.
- **Ereignisse von GitHub:** Rot und Grün kommen als Ereignis an und wecken die wartende Sitzung; die Sicherheitsnetze (eine Erinnerung nach der erwarteten Dauer) wurden trotzdem gebraucht, wenn GitHub einen Auftrag ohne Rechner abbrach.
- **Aufwand der Leitung:** sehr viel Schreibarbeit an `docs/STATUS.md` (rund 15 Stände für ein Paket). Für die folgenden Pakete: weniger, dafür genauere Einträge je Schritt.
