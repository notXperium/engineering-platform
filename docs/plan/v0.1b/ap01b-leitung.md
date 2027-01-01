# AP1b Fristen der Prüfläufe: Aufzeichnungen der Leitung

Auftrag `ap01b-auftrag.md`, Bericht `ap01b-bericht.md`, Rohdaten `ap01b-messwerte.md` (vom Prüf-Agenten zusammengestellt, von der Leitung abgelegt), Prüfbericht `ap01b-pruefung.md`. Pull Request Nr. 25. Neu in den Plan gekommen am 01.01.2027 (L-77), gebaut, während AP3 geprüft wurde.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 01.01., 02:50 | Anlass: Der Mac-Auftrag von AP5b scheitert an der eigenen Frist des Tests, der `pnpm check` ganz auf einer Kopie fährt (207 statt 180 s). Nicht vom Paket |
| 03:58 | Zu einem eigenen kleinen Paket gefasst (L-77), Auftrag geschrieben: zwei Fristen, zwei Dateien, Messwerte im Auftrag |
| 05:25 | Bau-Agent gestartet (`ad878221379a44a4d`, Opus 5.6, `high`), sobald der Bau-Agent von AP3 die Runde 1 gemeldet hatte |
| 05:38 | fertig gemeldet: `caf5a1c`, Code in `0597a99`. 127.790 Tokens, 17 Aufrufe, 14 min; 288 s an der Sperre gewartet. Frist des Tests 180 → 600 s; Zeitgrenze eines Auftrags bei GitHub 40 → 90 Minuten |
| 05:39 | Pull Request Nr. 25 mit den Etiketten `regeln` und `voll`; Eingangskontrolle im zweiten Prüfstand; Prüf-Agent gestartet (`a0b693b3b85b60431`, Fable 5.2, `high`) mit der Aufgabe, beide Werte gegen die Messwerte zu lesen |
| 06:00 | Eingangskontrolle bestanden: `pnpm check`, `pnpm test` (162 Dateien, 5.348 Tests; 990 s an der Sperre gewartet) |
| 06:08 | Prüfbericht: **bestanden mit Auflagen**, 0 „muss“, 4 „sollte“. 143.640 Tokens, 42 Aufrufe, 28 min. Entscheidung der Leitung: keine Korrekturrunde (L-80) |
| 06:12 | Lauf 53095720251 auf `caf5a1c` grün auf Linux (24,2 min), Windows (31,8 min) und Mac (32,9 min), im ersten Versuch |
| 06:14 | Zusammengeführt (`72385cf`, ohne Konflikte); `05-teststrategie.md`, Abschnitt 7, Regel 2, nachgetragen |
| 06:19 | Im Zweig der Stufe `pnpm check` und `pnpm test` sauber (5.348 Tests, 238 s); hochgeladen; Pull Request Nr. 25 zusammengeführt |

## Was die Leitung selbst geprüft hat

- Den Unterschied ganz gelesen: zwei Zahlen, ein Kommentar, der Bericht. Keine Grenze der Anwendung, kein üblicher Wert, nichts an `tools/checks/check.ts`.
- Die Dauern der drei Aufträge des Laufs bei GitHub abgefragt (24, 32 und 33 Minuten): Sie liegen in den Spannen des Berichts.
- Die Rohdaten des Prüf-Agenten angesehen und in den Zweig der Stufe gelegt, weil der Bericht sich auf Dateien im Notizordner stützt.

## Für die Auswertung

- **Ein kleines Paket kostet wenig, wenn der Auftrag die Messwerte schon nennt:** 14 Minuten Bau, keine Runde, 54 Minuten vom Start bis zum Zusammenführen. Am längsten dauerte der Lauf bei GitHub (33 Minuten).
- **Eine Frist wird nicht nach einem roten Lauf im selben Paket angehoben:** AP5b wurde mit einem Neustart grün; die Frist bekam ein eigenes Paket, und ein Prüf-Agent hat den neuen Wert gegen 14 Läufe gelesen. Das hat die Regel aus `CLAUDE.md`, Abschnitt 4, eingehalten und rund eine Stunde gekostet.
- **Warten an der Sperre:** 288 s (Bau-Agent), 990 s (Leitung) und 1.072 s (Prüf-Agent), weil daneben die Eingangskontrolle und die Nachprüfung von AP3 liefen. Für ein Paket, das nur zwei Zahlen ändert, war das Warten länger als die Arbeit.
- **Offen geblieben:** Keine der beiden Fristen beendet einen hängenden Lauf auf dem Rechner einer Sitzung (`docs/STATUS.md`, „Was offen bleibt“).
