# AP5a Platte, das Paket `artifacts`: Aufzeichnungen der Leitung

Auftrag `ap05a-auftrag.md` (mit „Korrektur, Runde 1“ und „Runde 2“), Bericht `ap05a-bericht.md`, Rohdaten `ap05a-messwerte.md`, Prüfbericht `ap05a-pruefung.md` (Prüfung und drei Nachprüfungen). Pull Request Nr. 29, angelegt auf dem ersten Zwischenstand.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 01.01., 18:48 | Bau-Agent gestartet (`a5e4c54249a9476a1`, Opus 5.6, `high`), Basis `5707000`, gleich nach dem Zusammenführen von AP4b |
| 19:04 | Erster Zwischenstand `b95deeb`: Die Testreihe des Ports besteht auf Linux gegen das Paket. Pull Request Nr. 29 (Etiketten `voll` und `regeln`; geschützt: `pnpm-workspace.yaml`, ein Eintrag); ab jetzt läuft jeder Upload auf drei Systemen |
| 19:12 bis 19:17 | Erster Lauf: auf allen drei Systemen scheitert genau ein Test (der Name der Anwendung steht im Typ `NodeJS.Platform`); alles andere besteht, auch die Testreihe auf echter Platte. Behoben 19:14 |
| gegen 19:20 | Der Rechner der Sitzung wird für wenige Minuten angehalten; nichts geht verloren |
| 19:33 | Zweiter Lauf: Windows rot an zwei Tests. Einer zeigt einen echten Fehler des Adapters (Windows setzt beim Umbenennen einen Ordner an die Stelle einer Datei, die dazwischen auftaucht); behoben 19:35 mit einer leeren Datei, die den Platz hält |
| 19:50 | Dritter Lauf: Windows rot an einem Test (der neue Platzhalter bleibt nach einem Abbruch liegen); behoben 19:53 |
| 20:36 | Vierter Lauf (`5ef4efc`): Linux und Windows grün; Mac rot an einer Messung des Graphen, die das Paket nicht berührt (langsamer Rechner bei GitHub; zum zweiten Mal gesehen) |
| 20:49 | fertig gemeldet: `0b2b4be`. 623.846 Tokens, 129 Aufrufe, 2 h 1 min |
| 20:50 | Prüf-Agent gestartet (`a4531a8e67273c5b4`, Fable 5.2, `high`) |
| 21:01 | Lauf auf `0b2b4be`: Windows rot, die Überwachung meldet eine Änderung gleich nach ihrem Start nicht. Nicht neu gestartet; Korrekturrunde 1 (K1) ab 21:03 |
| 21:12 | Prüfbericht (21 min, 340.790 Tokens): **bestanden mit Auflagen**, 1 „muss“ an die Leitung, 8 „sollte“; 21 von 25 Gegenproben scheitern wie erwartet. K2 bis K7 kommen in die Runde (L-93), darunter neu: Eine Kopie behält das Kennzeichen „aus dem Netz geladen“ |
| 21:17 | Eingangskontrolle auf `0b2b4be` bestanden |
| 21:56 | K1 gemessen bei GitHub, von der Leitung aus den Protokollen gelesen: Unter Windows verliert die Bibliothek allein 3 von 200 Änderungen gleich nach dem Start, auf einem ausgelasteten Rechner 196; mit der Hilfsdatei des Adapters keine. Mac und Linux: keine |
| 22:33 | Runde 1 gemeldet: `458c597` (1 h 31 min). K7 am Mac nicht gebaut: geht ohne neues Paket und ohne fremdes Programm nicht (an AP6b) |
| 22:42 | Nachprüfung (10 min): **bestanden mit einer Auflage**: Die neue Hilfsdatei der Überwachung wird durch eine symbolische Verknüpfung hindurch geschrieben. Korrekturrunde 2 (K8 bis K10) ab 22:46 (L-94) |
| 23:02 bis 23:06 | Eingangskontrolle auf `458c597` bestanden; Lauf darauf grün auf drei Systemen |
| 23:28 | Runde 2 hochgeladen: `17903a8`. Der Index hatte dasselbe Loch und ist mit behoben |
| 23:42 | Lauf darauf: Windows rot an einem der neuen Tests (der Index wird unter Windows durch eine Verknüpfung gelesen). Behoben 23:44 an der einen Stelle, durch die jedes Lesen geht; 23:47 ein unbenutzter Import entfernt |
| 23:55 | Zweite Nachprüfung (14 min): **bestanden**, 0 „muss“, 4 kleine „sollte“; zwei davon noch in die Runde (K11, K12) |
| 02.01., 00:08 | Letzter Stand `a24b592` (Code `5bf991e`) |
| 00:14 | Kurze Nachprüfung des letzten Stands (5 min): **bestanden**, 0 „muss“, 1 kleines „sollte“ (an AP6a, L-95) |
| 00:35 | Eingangskontrolle auf `a24b592` bestanden: alle fünf Befehle sauber (`pnpm test` 6.470 Tests, `pnpm test:app` 424 Tests in 1.188 s) |
| 00:46 | Lauf 53220776117 auf `a24b592` grün auf Linux (00:34), Windows (00:40) und Mac (00:46) |
| 00:49 | Architektur eingetragen; zusammengeführt (`cdcc555`, ohne Konflikte), hochgeladen; im Zweig der Stufe `pnpm check` und `pnpm test` sauber (6.470 Tests) |

## Was die Leitung selbst geprüft hat

- Die fünf Prüfbefehle im eigenen Prüfstand, auf `0b2b4be`, `458c597` und `a24b592`.
- Jeden roten Auftrag bei GitHub im Protokoll gelesen, bevor etwas geschah: sieben Ursachen, je ein Kommentar am Pull Request; keiner neu gestartet.
- Die Zahlen der Zählschleife zu K1 selbst aus den Protokollen der drei Systeme gelesen.
- Die geschützten Dateien mit der Liste des Repositorys bestimmt (`pnpm-workspace.yaml`); der Prüf-Agent hat den Eintrag Zeile für Zeile gelesen.
- Die Sätze für die Architektur erst eingetragen, nachdem der Prüf-Agent ihren Wortlaut gegen den Code gelesen hatte.

## Für die Auswertung

- **Früh auf drei Systemen.** Der Pull Request stand 16 Minuten nach dem Start. Vier der sieben roten Läufe zeigten echte Unterschiede von Windows (ein Ordner ersetzt eine Datei; die Überwachung ist beim Start noch nicht scharf; Lesen folgt einer Verknüpfung), die auf Linux nie aufgefallen wären. Ohne den frühen Pull Request wären sie am Ende in einem Zug gekommen.
- **Ein roter Test, der vorher viermal grün war, ist kein Grund, neu zu starten.** Der verlorene Hinweis der Überwachung trat unter Windows in 3 von 200 Fällen auf, unter Last in 196. Gefunden wurde die Ursache im Quelltext der Bibliothek, belegt mit einer Zählschleife bei GitHub.
- **Jede Korrektur kann ein neues Loch bringen.** Die Hilfsdatei aus K1 folgte einer Verknüpfung (K8); deren Behebung zeigte dasselbe Loch am Index und beim Lesen unter Windows. Gefunden haben es der Prüf-Agent und danach die neuen Tests des Bau-Agenten selbst. Lehre: Nach einer Korrektur an einer Schutzstelle liest derselbe Prüf-Agent noch einmal, auch wenn es klein aussieht.
- **Eilige Uploads:** Zweimal brach ein Upload des Bau-Agenten seinen eigenen laufenden Lauf ab (die Zählung unter Windows), einmal war ein eiliger Stand an einem unbenutzten Import rot. Lehre für die Aufträge: vor jedem Upload `pnpm check`; läuft eine Messung bei GitHub, erst ihr Ende abwarten.
- **Offen bleibt** (`docs/STATUS.md`): das Kennzeichen „aus dem Netz geladen“ am Mac (AP6b); der Vergleich des Laufwerks beim Lesen (AP6a); `packages/store` und Verknüpfungen (vor v0.1c); Netzlaufwerke, Sticks, ReFS, Cloud-Ordner und Dateien über 20 MB sind nicht geprüft (in die Prüfliste des Nutzers).
