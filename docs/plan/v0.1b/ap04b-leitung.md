# AP4b Abgleich und Port: Aufzeichnungen der Leitung

Auftrag `ap04b-auftrag.md` (mit „Korrektur, Runde 1“ und „Runde 2“), Bericht `ap04b-bericht.md`, Rohdaten `ap04b-messwerte.md`, Prüfbericht `ap04b-pruefung.md` (Prüfung und zwei Nachprüfungen). Pull Request Nr. 27.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 01.01., gegen 10:20 | Bau-Agent gestartet (`a20ac2eb3cf518092`, Opus 5.6, `high`), Basis `f33309d`, gleich nach dem Zusammenführen von AP4a |
| 10:51 bis 12:24 | Zwei Rückfragen und weitere Meldungen: Der Zufallstest des Bau-Agenten (10.000 bis 160.000 Folgen) fand falsche Zuordnungen, die nur eine Änderung der Regeln behebt. 14 Regeländerungen mit der Leitung abgestimmt (L-85) und in die Architektur eingetragen. Drei Lagen bleiben, die sich auf der Platte nicht von einem Speichern unterscheiden lassen: Frage 6 an den Nutzer (10:58) |
| 14:02 | fertig gemeldet: `ff472e6`. 764.656 Tokens, 3 h 40 min |
| 14:07 | Der Mac-Auftrag scheitert in `pnpm check`: Der Stilprüfung geht der Arbeitsspeicher aus. Nicht wiederholt; eigenes Paket AP1c (L-86). Windows scheitert einmal am Start des Fensters in `table.test.ts` (über 10 s); nicht wiederholt, in den drei Läufen danach nicht mehr gesehen |
| 14:32 | Prüfbericht (`af5cd83b033b89629`, Fable 5.2, `high`; 28 min, 343.487 Tokens): **bestanden mit Auflagen**, 2 „muss“, 5 „sollte“; 520.000 eigene Folgen ohne falsche Zuordnung außerhalb der drei Lagen |
| 14:59 | Korrekturrunde 1 (L-87, K1 bis K7), darin zwei Entscheidungen: „abgelehnt“ gilt für die Datei, nicht den Pfad; eine neue Lage (f) erkennt, wenn eine Projektdatei über die Datei eines Artefakts geschoben wird |
| 15:38 | AP1c zusammengeführt; der Bau-Agent holt den Stand um 15:47 |
| 16:54 | Runde 1 gemeldet: `e2a6f10` (1 h 58 min). Zwei weitere Lücken selbst gefunden und behoben |
| 17:13 | Nachprüfung (15 min): **bestanden**; 3 „sollte“. Der wichtigste: Lage (f) fragt im Alltag fast nur bei Dateien ohne Artefakt (242 von 244 Rückfragen), ohne einen falschen Fall zu verhindern |
| 17:17 | Korrekturrunde 2 (L-89, nur K8): (f) gilt nur für die Datei eines anderen Artefakts |
| 17:22 bis 17:29 | Eingangskontrolle auf `e2a6f10` bestanden; Lauf 53169184578 grün auf drei Systemen |
| 17:51 | Runde 2 gemeldet: `81805eb` (35 min). Die enge Fassung erkennt 13 Fälle nicht mehr; nicht geweitet (L-90) |
| 18:02 | Zweite Nachprüfung (9 min): **bestanden**; 280.000 eigene Folgen ohne Verstoß. Architektur eingetragen |
| 18:16 | Eingangskontrolle auf `81805eb` bestanden: alle fünf Befehle sauber (`pnpm test` 6.238 Tests, `pnpm test:app` 423 Tests in 1.078 s) |
| 18:38 | Lauf 53176145872 auf `81805eb` grün auf Linux (18:15), Windows (18:22) und Mac (18:38), im ersten Versuch |
| 18:40 | Zusammengeführt (`f15b880`, ohne Konflikte), hochgeladen; im Zweig der Stufe `pnpm check` und `pnpm test` sauber (6.238 Tests) |

## Was die Leitung selbst geprüft hat

- Die fünf Prüfbefehle im eigenen Prüfstand, auf `ff472e6`, `e2a6f10` und `81805eb`.
- In den Protokollen der drei Systeme die Messzeilen des Abgleichs gelesen (2.000 Dateien im Median rund 10 ms bei einer Grenze von 50 ms; 500 gespeicherte und 500 neue 27 bis 35 ms bei 50 ms; 2.000 und 2.000 105 bis 128 ms bei 200 ms) und die Dauer der Stilprüfung am Mac.
- Den Speicherbedarf der Stilprüfung gemessen, als der Mac-Auftrag scheiterte (daraus AP1c).
- Die geschützten Dateien mit der Liste des Repositorys bestimmt: keine.
- Die Sätze für die Architektur gegen die zwei Nachprüfungen gelesen und berichtigt eingetragen.

## Für die Auswertung

- **Der Zufallstest hat die Regeln geändert, nicht nur den Code.** Die Architektur für den Abgleich war zweimal gegengelesen; trotzdem fand der Test 14 Lücken in den Regeln selbst, dann die Prüfung zwei weitere, dann der Bau-Agent in Runde 1 noch zwei. Ohne einen Test mit einer eigenen Wahrheit wäre keine davon vor dem Nutzer aufgefallen. Lehre: Für Regeln dieser Art gehört der Zufallstest an den Anfang, vor das genaue Fassen der Architektur.
- **Eine Entscheidung der Leitung war zu weit gefasst** (Lage (f), L-87) und kostete eine zweite Runde (35 min Bau, 9 min Prüfung, ein voller Lauf). Aufgefallen ist es, weil der Prüf-Agent gezählt hat, wen die neue Rückfrage trifft. Lehre: Bei einer neuen Rückfrage an den Nutzer vorher fragen lassen, wie oft sie im Alltag ohne Not käme.
- **Lange Zufallsläufe belegen den Rechner:** Sie laufen als einzelne Testdateien außerhalb der Sperre. Zwei volle Läufe der Leitung scheiterten daran (15:46 und 15:57 UTC). Seither steht in den Aufträgen: höchstens zwei eigene Prozesse zugleich.
- **Prozesse nach Namen beendet:** Der Bau-Agent hat zweimal `pkill -f` benutzt und es selbst gemeldet; es traf nichts Fremdes. Seither in den Aufträgen: nur eigene Prozesse, über ihre Nummer.
- **Offen bleibt** (`docs/STATUS.md`): Frage 6 an den Nutzer; Lage (iii) bei laufender Anwendung, wenn der andere Eintrag seine Datei schon verloren hatte; Lage (ii) wäre teilweise erkennbar; bei über hundert neuen Dateien gleicher Endung kann ein Eintrag auf „Missing“ stehen statt in einer Rückfrage.
