# Gegenprüfung der Auswertung v0.1a (Stand `d1cf338`)

Bericht des Prüf-Agenten `a547398018f66b048` (`reviewer`, Fable 5.2, `high`; 227.249 Tokens, 40 Werkzeugaufrufe, 11,6 Minuten; 23.12.2026, 13:05 bis 13:17 UTC), von der leitenden Sitzung im Wortlaut abgelegt. Er kannte das Gespräch der Leitung nicht (`docs/arbeitsweise/README.md`, Abschnitt 14.4). Was die Leitung daraufhin berichtigt hat, steht am Ende von `auswertung.md` und am Ende dieser Datei.

Abkürzungen des Prüf-Agenten: `plan/v0.1a/auswertung.md` (A), `plan/v0.1a/messwerte.md` (M), `plan/v0.1a/leitung-bis-uebergabe.md` (L), `plan/v0.1a/verlauf.md` (V), `STATUS.md` (S), `arbeitsweise/README.md` (R). Die Zeilennummern meinen den Stand `d1cf338`.

## 1. Urteil: stimmt mit Berichtigungen

Alle Summen und alles, was sich bei GitHub nachsehen lässt, stimmen: Runden, Befunde nach Kopfzahlen, später gefundene Fehler, Konflikte, Tokens, Dauer, Läufe, Minuten, US-Dollar. Zu niedrig gezählt sind die gescheiterten Testläufe je Besetzung, und an mehreren Stellen stellt die Auswertung die Lage günstiger dar, als L und M sie hergeben. Dazu ist eine Angabe in M nachweislich falsch.

Nachgerechnet und richtig:

- Dauer 38 h 51 min; 23 Runden (M und S, Spalte „Runde“); 40 / 163 / 6 als Summe der Kopfzahlen; 8 später gefundene Fehler; 7 Konfliktdateien in 3 Paketen.
- Tokens 9.721.256 und 5.866.311.
- GitHub als Summe der 16 Zeilen in M: 356 Läufe, 1.702 / 1.799 / 1.758 Minuten, 137,20 US-Dollar. Mit den Preisen 0,006 / 0,010 / 0,062 ergibt das 10,212 + 17,99 + 108,996 = 137,198.
- Vergleichstabelle AP10, AP5, AP6b, AP9; 228 bis 267 s; 255 bis 389 s; 554 s; Last 13 bis 26; Nr. 65 (25 US-Dollar); Schätzung 15 bis 30.

## 2. Abweichungen

| Stelle in A | Dort steht | Richtig ist | Beleg |
| --- | --- | --- | --- |
| Z. 13, Zeile „3“ | „Viermal scheiterte ein Test …“ | Mindestens sechsmal. Dazu kommen 16:19 UTC (AP11: `check.test.ts` an der Zeitgrenze, Last 15) und 16:20 UTC (AP8: `check.test.ts` und zwei Messungen), beide bei drei Bau-Agenten | L Z. 79, Z. 78; Besetzung L Z. 81 |
| Z. 12, Zeile „2“ | „Dreimal scheiterten Messungen“ | Mindestens sechsmal. M zählt bei zwei nur die Kontrollen der Leitung. Bei Bau-Agenten kamen dazu: 10:53 (AP10, Anordnen 2.128 ms), 18:56 (AP7b), 19:41 (AP11). Laut AP10 scheitert der Messtest, „sobald andere Agenten arbeiten“ | L Z. 122, 65, 61; `plan/v0.1a/ap10-bericht.md:107`; M Z. 59 („fünfmal“) |
| Z. 22 | Mit den zwei Regeln „hat die erste leitende Sitzung seit 15:50 UTC gearbeitet“ | Nicht belegt. Nach 15:50 fuhr die Leitung dreimal volle Kontrollen unter Last, jedes Mal mit Scheitern: 16:45 (Last 16 bis 18), 17:22 (Last 11), 20:01 (Last 8 bis 10). „Nur bei GitHub“ gilt für die Zeilen des Dienstes erst seit L-52 am 23.12., 09:22 | L Z. 77, 71, 58, 18 |
| Z. 20 | „Streng gelesen“ hielt beides erst mit einem | Der Maßstab ergibt eins ohne jede Lesart. Mit zwei scheiterten um 16:45 auch drei gewöhnliche Tests an ihrer Zeitgrenze, nicht nur Messungen. Empfehlung A weicht also vom Maßstab ab; das sollte so dastehen | R Z. 580; L Z. 77 |
| Z. 41 | „40 muss, 163 sollte“ | Die Summe der Kopfzahlen stimmt. Vier Kopfzahlen in M widersprechen aber ihrer eigenen Aufschlüsselung: AP7a 5/9 gegen 6/8, AP10 3/13 gegen 3/11, AP11 3/13 gegen 3/10, AP7b Runden 2 und 3 1/3 gegen 1/2. Nach Aufschlüsselung sind es 41 / 156. Hinweise sind bei AP10 und AP11 mitgezählt, bei AP6b und AP8 nicht | M Z. 13, 16, 18, 20; `ap11-pruefung.md` Z. 61–72, 140–145, 186–195; `ap10-pruefung.md` Z. 155–160 |
| Z. 42 | „Acht Fehler rutschten durch“ | Mindestens acht, und uneinheitlich gezählt. Bei AP8 zählt ein zeitabhängiger Test mit, bei AP9 derselbe Fall nur als „Dazu“; einheitlich wären es 9. Nicht gezählt und noch offen: `Esc` 220 ms nach einem Dialog (machte Lauf 51302703728 rot), Leertaste im Graph („am wichtigsten“), „Link to“ außerhalb des Fensters | M Z. 15, 19; L Z. 15, 30; S Z. 63 |
| Z. 43, über M Z. 18 | Mac-Auftrag auf `a502858` „siebenmal ohne Rechner abgebrochen“ | Falsch in M. Lauf 51151489967 hatte 8 Versuche: 5 ohne Rechner (1, 3, 5, 6, 8), einer rot (2). Die Versuche 4 und 7 hatten einen Rechner und liefen in die eigene Zeitgrenze von 20 Minuten („The job has exceeded the maximum execution time of 20m0s“). Der Zweig hatte noch `timeout-minutes: 20`; die 40 aus L-43 kamen erst mit AP11. Die Leitung hat das nicht bemerkt. Die Aussage „mehr als drei Stunden gewartet“ in A stimmt trotzdem | `gh api …/actions/runs/51151489967/jobs?filter=all`; `…/check-runs/158007750222/annotations` und `…/158047584931/annotations`; `git show a502858:.github/workflows/checks.yml` Z. 21; L Z. 50 („einmal mit Rechner“) |
| Z. 37 | AP10 „hat am längsten gedauert“ | Nur unter den vier Paketen der Tabelle. AP11 brauchte 8 h 5 min, AP12 9 h 31 min, AP7b 4 h 7 min und 7 h 49 min. In den 5 h 25 min von AP6b stecken 99 min Warten auf einen freien Bau-Agenten | M Z. 14, 17, 18, 20, 21 |
| Z. 53 | „meist zwei bis drei zugleich bauten“ | Rund 16 der 39 Stunden lief nur ein Bau-Agent (21.12., 20:59 bis 22.12., 00:26; 22.12., 23:23 bis 23.12., 11:50). Drei liefen nach meiner Rechnung aus V etwa 5 bis 6 Stunden. Die Grundlage der Schätzung „anderthalb- bis zweimal so lange“ trägt so nicht | V Z. 20–59, 86, 177–181, 199–201, 239–272 |

## 3. Was die Auswertung weglässt oder zu günstig darstellt

1. **Zeitgrenzen scheiterten auch ganz ohne Bau-Agenten.** Am 23.12., 09:18 bis 09:22 UTC, scheiterte `service-speed.test.ts` dreimal allein; der Rechner war nach dem Neustart rund anderthalbmal so langsam. Das steht in M Z. 53 und L Z. 18, fehlt in A und zählt für die Frage, was der Rechner trägt.
2. **Die Leitung hielt ihre eigene Regel nicht ein.** Um 14:25 UTC notierte sie selbst „Zeichen 2 bei drei Bau-Agenten“ (L Z. 93). Zurückgefahren wurde erst um 15:50; um 15:31 startete AP7b Runde 2 als dritter (L Z. 84). Hochgefahren wurde um 11:24 „ohne Zeichen 2“, obwohl um 10:53 ein Messtest unter Last scheiterte (L Z. 122, 116). R Z. 271 verlangt dafür einen vollen Durchlauf vom Start bis zum Zusammenführen; gezählt wurden zwei Korrekturrunden (M Z. 59). A sagt nur „dreimal zurück, einmal hoch“.
3. **Die Folge der Regel „Messungen zählen nur bei GitHub“ fehlt bei Empfehlung A.** Ein Lauf auf dem Rechner der Sitzung hält dann eine Verschlechterung nicht mehr auf; das hat der Prüf-Agent benannt (L Z. 14). A nennt eine angehobene Zeitgrenze. Nach einem roten Lauf angehoben wurden auch L-48 (60 auf 180 s), L-43 (20 auf 40 min) und `expect.poll` (1 auf 20 s) (L Z. 55, 79, 74).
4. **Die Testdauern trennen zwei von drei nicht.** A nennt für die Zeile „2“ keine Dauern, obwohl R 14.2 sie je Besetzung verlangt. Laut M Z. 92–103 waren es mit zwei 167 bis 343 s bei 3.828 bis 4.744 Tests, mit drei 255 bis 389 s.
5. **Verbrauch.** S Z. 231 nennt aus der Abfrage vom 22.12., 14:29 UTC: 1,53 Milliarden gelesene Zwischenspeicher-Token, 6,5 Millionen Ausgabe-Token, rechnerisch 725 US-Dollar, nach 18 der 39 Stunden. A nennt nur 15,6 Millionen aus den Zählern der Agenten. Leitung, Skizzen- und Mess-Agent sind darin nicht enthalten.
6. **„Prüfen hat sich gelohnt“ ist dünner belegt als möglich.** Es fehlen: Runde 2 von AP7b baute zwei Fehler ein, und ohne den Lauf am Mac wäre M4 zusammengeführt worden (`ap07b-leitung.md:66`). Der Bericht von AP11 führte zwei Architekturverstöße als „keine Abweichung“ (`ap11-leitung.md:43`). Den Hinweis des Prüf-Agenten auf die knappe Grenze hat die Leitung zuerst nur vorgemerkt; das kostete eine Runde (`ap12-leitung.md:53`).
7. **Form.** R 14.3 verlangt, dass der Ausweichweg „zuerst“ genannt wird; im Kurzteil steht er als letzter Satz. Die Urteile in Abschnitt 1 und 2 sind als Urteile bezeichnet. „Kaum Fehlalarme“ bei Empfehlung A ist ein Urteil ohne diese Bezeichnung und passt nicht zu Punkt 2 der Tabelle oben.

## 4. Gegen GitHub geprüft (`notXperium/engineering-platform`)

1. Pull Requests: 19, alle geschlossen, alle außer Nr. 3 (Probe) zusammengeführt. Stimmt.
2. Letztes Zusammenführen: Nr. 19 am 23.12., 11:50:09 UTC, Merge-Commit `e6af9a4` mit zwei Eltern. Stimmt.
3. Zeitpunkte des Zusammenführens aller 14 Pakete (Nr. 2, 4 bis 19) gegen S, Tabelle „Arbeitspakete“: auf die Minute gleich.
4. Läufe im Dezember: jetzt 357. Das sind die 356 und der Bau der Testversion 4 (Lauf 51337409415, 12:55 UTC). Aufgeteilt: 176 „Checks“, 177 „Protected files“, 4 „Test build“. Der erste Lauf war am 21.12., 21:20 UTC. Stimmt.
5. `tools/dev/ci-cost 2026-12`, gelaufen 13:04 bis 13:08 UTC: 357 Läufe, Linux 1.704, Windows 1.802, macOS 1.761 Minuten, 137,43 US-Dollar. Ohne die Testversion 4 (2 / 3 / 3 Minuten) sind das 1.702 / 1.799 / 1.758 und 137,20. Stimmt. Windows und macOS habe ich zusätzlich aus den Aufträgen selbst gerechnet: gleich.
6. Lauf 51151489967 mit abgebrochenem Mac-Auftrag: weicht ab, siehe Tabelle.
7. Lauf 51314707955 auf `b2515d6`: grün im zweiten Versuch, fertig 11:49:00 UTC. Stimmt.
8. Mac-Rechner knapp: 68 von 162 Mac-Aufträgen wurden ohne Rechner abgebrochen, 58 am 22.12. und 10 am 23.12. Warten bis zu einem Rechner, über die Läufe summiert: AP7b rund 252 min, AP12 rund 238 min. „Je mehr als drei Stunden“ stimmt.
9. Alle 14 Zweige der Pakete sind ganz im Stufen-Zweig enthalten (`compare`: 0 voraus). Das Repository ist öffentlich. Stimmt.
10. Der Stufen-Zweig steht bei GitHub auf `1892526`. Das ist `d1cf338` und ein Commit, der nur `docs/STATUS.md` ändert.

## 5. Nicht geprüft

- **Nutzungsgrenze** (38 %, 57 %, „Warnung“, kein Zusatz-Guthaben): steht nur in S; die Abfrage der Sitzung habe ich nicht.
- **Zählerstände der Tokens:** nur aus M und V; es gibt keine zweite Quelle.
- **Start von AP1 um 20:59 UTC, alle Testdauern und Lastwerte auf dem Rechner der Sitzung:** nur aus den Aufzeichnungen der Leitung. Rohprotokolle liegen laut S Z. 67 außerhalb des Repositorys.
- **Besetzung zu den einzelnen Zeitpunkten:** aus V und L abgeleitet, bei GitHub nicht sichtbar.
- **Prüfberichte:** selbst gezählt habe ich nur bei AP7a, AP10 und AP11 (Nachträge). Bei den übrigen habe ich nur Kopfzahl gegen Aufschlüsselung in M verglichen.
- **Entscheidungen Nr. 65 und 72:** nur über die Verweise im Repository; das Konzept-Dokument lag mir nicht vor.
- **Zwei Schlüsse sind meine eigenen:** „rund 16 von 39 Stunden mit einem Bau-Agenten“ und „drei etwa 5 bis 6 Stunden“ habe ich aus V gerechnet.
- `pnpm check` und `pnpm test` habe ich nicht ausgeführt; das war keine Prüfung von Code.

Ich habe nichts geändert, nichts hochgeladen und keinen Lauf gestartet.

## Was die Leitung daraus gemacht hat (23.12.2026)

Die Leitung hat drei Befunde selbst nachgesehen, bevor sie berichtigte: die acht Versuche des Mac-Auftrags im Lauf 51151489967 bei GitHub (fünf ohne Rechner, einer rot, zwei an der Zeitgrenze von 20 Minuten: stimmt), die Einträge vom 22.12., 16:19 und 16:20 UTC (stimmen) und die Kopfzahlen gegen ihre Aufschlüsselung (41 und 156: stimmt). Alle Abweichungen aus Abschnitt 2 und alle sieben Punkte aus Abschnitt 3 sind in `auswertung.md` und `messwerte.md` eingearbeitet. Dabei hat sich die Empfehlung geändert: Der Maßstab ergibt einen Bau-Agenten; das steht jetzt so da, und die Möglichkeit mit zweien ist als Abweichung vom Maßstab gekennzeichnet.
