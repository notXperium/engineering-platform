# AP5b Speicherort und Schreiben: Aufzeichnungen der Leitung

Auftrag `ap05b-auftrag.md`, Bericht `ap05b-bericht.md`, Rohdaten `ap05b-messwerte.md`, Prüfbericht `ap05b-pruefung.md`. Pull Request Nr. 23. Gebaut in der Probe mit zweien, neben AP3.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 31.12., 23:47 | Bau-Agent gestartet (`a7e7d8c1e62aa26b3`, Opus 5.6, `high`), zugleich mit dem von AP3, Basis `5b25737` |
| 01.01., 00:59 | fertig gemeldet: `4f58e89`, Code zuletzt geändert in `0cca90b`; nur auf Linux ausgeführt. 353.589 Tokens, 65 Werkzeugaufrufe, 72 min. Kein Warten an der Sperre |
| 01:01 | Pull Request Nr. 23 mit Etikett `voll`; Eingangskontrolle beginnt; Prüf-Agent gestartet (`a813a0a8d7d4ca998`, Fable 5.2, `high`) mit acht Fragen der Leitung, darunter die nach dem Programm `touch` in `node-disk.ts` |
| 01:24 | Eingangskontrolle bestanden: `pnpm check`, `pnpm test` (162 Dateien, 5.334 Tests), `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` (413 Tests, 1.146 s), neben AP3 und dem Prüf-Agenten |
| 01:31 | Prüfbericht: **nicht bestanden**, 2 „muss“, 4 „sollte“; 22 Gegenproben, 21 bemerkt. 282.244 Tokens, 47 Aufrufe, 28 min |
| 01:33 | Korrekturauftrag Runde 1 (K1 bis K7); `touch` entfällt (L-76, `06-speicher.md` geändert); Bau-Agent fortgesetzt |
| 01:33 | Lauf 53066165379 auf `4f58e89` grün auf Linux (01:25), Mac (01:32) und Windows (01:33). Werte für Abnahmepunkt 4 gelesen: Unter Windows bringt das gleichzeitige Zwingen nichts (85 gegen 79 ms), Schreiben dort 115 bis 125 ms: Es bleibt bei 200 ms |
| 02:17 | Der Bau-Agent lädt nach 45 Minuten den Zwischenstand hoch (ein weiterer voller Lauf) |
| 02:37 | Runde 1 fertig gemeldet: `f4ef229`, Code zuletzt geändert in `e963ab9`. Zählerstand 428.471 Tokens, 20 Aufrufe, 63 min. Eingangskontrolle im zweiten Prüfstand; Prüf-Agent für die Nachprüfung fortgesetzt |
| 02:50 | **Mac bei GitHub rot** an `tools/checks/check.test.ts`: Der Test, der `pnpm check` ganz fährt, lief in seine eigene Frist (207 statt 180 s) auf einem langsamen Rechner. Nicht vom Paket; Kommentar am Pull Request; L-77 |
| 02:54 | Nachprüfung: **bestanden mit Auflagen**, 0 „muss“, 3 „sollte“; 16 Gegenproben, 15 bemerkt. Zählerstand 368.176 Tokens, 17 Aufrufe, 16 min. Entscheidung der Leitung: keine zweite Runde (L-78) |
| 02:57 | `06-speicher.md` („Nachträge aus AP5b von v0.1b“) und `05-teststrategie.md`, Abschnitt 6, nachgetragen |
| 03:12 | Linux (02:59) und Windows (03:06) grün; den Mac-Auftrag einmal neu gestartet |
| 03:31 | Eingangskontrolle der Runde 1 bestanden (5.348 Tests; `pnpm test:app` 413 Tests nach 1.356 s Warten an der Sperre) |
| 03:45 | Mac grün im zweiten Versuch (der Test der Prüfregeln: 155 s). Lauf 53076919605 auf `f4ef229` damit auf allen drei Systemen grün |
| 03:46 | Zusammengeführt (`69f915d`, ohne Konflikte). Im Zweig der Stufe: `pnpm check` sauber, `pnpm test` sauber (5.348 Tests, 251 s) |
| 03:55 | Hochgeladen; Pull Request Nr. 23 zusammengeführt |

## Was die Leitung selbst geprüft hat

- Die Liste der geänderten Dateien gegen den Auftrag (zwei Dateien unter `packages/testing` und zwei Zeilen in einem Test von `host` außerhalb der Liste, vom Prüf-Agenten als nötig oder unschädlich bestätigt).
- `keepTime` und `copyFile` in `node-disk.ts` gelesen; daraus die Frage nach `touch` und die Entscheidung L-76.
- Den Unterschied der Runde 1 an `move.ts`, `node-disk.ts`, `project-store.ts` und dem Port gelesen.
- Die Messzeilen der drei Systeme aus den Protokollen bei GitHub gelesen (Schreiben zugleich und nacheinander; die Grenze für das Schreiben).

## Für die Auswertung

- **Schnell gebaut, in der Prüfung gewachsen:** 72 Minuten Bau, dann eine Runde. Die zwei Pflichtpunkte fand der Prüf-Agent mit eigenen Proben (Zwingen scheitert, danach Stromausfall), nicht ein Test des Pakets.
- **Eine Architekturfrage kam erst in der Prüfung auf:** Der Bau-Agent rief ein fremdes Programm (`touch`) auf, um einen Satz der Architektur wörtlich zu erfüllen („damit nicht neu gehasht wird“). Der Satz war zu streng geschrieben; die Leitung hat ihn geändert. Lehre für Aufträge: bei „damit“ den Zweck nennen und was er kosten darf.
- **Messen vor Entscheiden:** Das gleichzeitige Zwingen war in v0.1a als Mittel gegen die langsamen Schreibzeiten unter Windows vorgemerkt. Gemessen bringt es dort nichts. Der Lauf auf drei Systemen hat das in einem Durchgang gezeigt, weil der Test beide Arten auf demselben Rechner misst.
- **Ein roter Mac-Lauf ohne Bezug zum Paket:** die eigene Frist eines Tests der Prüfregeln. Seine Dauer wächst mit dem Repository; das muss vor den nächsten großen Paketen behoben werden (L-77).
- **Warten an der Sperre:** bis zu 1.356 s für einen Lauf der Leitung, sobald zwei Prüfstände, ein Bau-Agent und zwei Prüf-Agenten volle Läufe fuhren.
