# AP6a Dienst und Protokoll für Dateien: Aufzeichnungen der Leitung

Stand: 02.01.2027. Zusammengeführt am 02.01.2027, 07:59 UTC (`e5d473d`; Pull Request Nr. 30). Auftrag: `ap06a-auftrag.md`. Bericht des Bau-Agenten: `ap06a-bericht.md` mit `ap06a-messwerte.md` und dem Ordner `ap06a-messwerte/`. Prüfung: `ap06a-pruefung.md`. Der Wortlaut des Standes unterwegs, Schritt für Schritt: `status-bis-ap06a.md`.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 02.01., 00:56 | Bau-Agent gestartet (`a374137cd79e15442`, Opus, hoch), Basis `7b8a98f` |
| 01:04 bis 01:17 | Zwei Rückfragen: ein Aufruf, mit dem wieder der übliche Ordner gilt (L-96); eine Typzeile im Fenster (L-97) |
| 01:29, 01:36 | Erster Zwischenstand `328eaaa`; Pull Request Nr. 30 angelegt, 40 Minuten nach dem Start |
| 01:38 bis 01:50 | Daneben: Ein Prüf-Agent liest den Speicher (`packages/store`) auf symbolische Verknüpfungen. Ergebnis: Er folgt ihnen. Neues Paket AP5c (L-98; `store-verknuepfungen.md`) |
| 01:46 | Erster Lauf: Windows rot, 42 Tests einer neuen Datei. Ursache: die gedachte Platte der Tests und Pfade in der Schreibweise von Windows; der Dienst war richtig |
| 02:15 | Zweiter Zwischenstand `3b5a586` mit dem Beispielprojekt samt Dateien; Etikett `regeln` gesetzt (sechs Dateien unter `tools/handmodell-check/`) |
| 02:28 bis 02:46 | Zweiter Lauf: am Mac ein Test auf echter Platte rot; auf Linux und Windows zwei Tests an der gebauten Anwendung rot (15 statt 3 Befunde im Review). Die Leitung vermutete fehlende Dateien; falsch. Ursache: Der Ersatz-Dienst der Musterseite kannte das Modul `resources` nicht (L-99) |
| 03:01 bis 03:36 | Dritter und vierter Stand; eine Zahl des Beispielprojekts in einem Test (64 → 67 Verknüpfungen am Mainboard, von der Leitung an den Daten nachgezählt; L-100). Code fertig auf `a24f92a` |
| 04:19 | Lauf auf `a24f92a` grün auf drei Systemen |
| 04:23 | Prüfbericht: bestanden mit Auflagen, 0 „muss“, 4 „sollte“, 7 Hinweise. Korrekturrunde 1 bestellt (K1 bis K9; L-101) |
| 04:32 | Nachprüfung des Berichts: Der Bericht stimmt; drei Punkte zur Runde dazu (K10 bis K12; L-102) |
| 04:50 | **K4 ist am Mac rot:** Eine Datei, die der Dienst selbst aufgenommen hat, wird eine Sekunde später außerhalb gelöscht, und der Dienst erfährt es nie. Entscheidung: erst messen, dann beheben (L-103) |
| 05:05 bis 05:35 | Zwei Messläufe am Adapter, auf dem Mac bei GitHub (38 und 30 Zeilen). Ergebnis: Eine Datei, die einmal einen zweiten Namen hatte (`link`, dann `unlink`; so benannte der Adapter), meldet am Mac ihr endgültiges Löschen nie mehr. Alles andere wird gemeldet |
| 05:37 bis 05:42 | Entscheidung L-104: Am Mac bekommt eine Datei ihren Namen über eine leere Datei mit Markierung. Behebung `81435bb` |
| 05:57, 06:19 | Lauf auf `81435bb`: am Mac besteht K4; ganz grün auf drei Systemen |
| 06:22 | Nachprüfung der Runde 1: bestanden mit Auflagen, 0 „muss“, 2 „sollte“. Keine zweite Runde; drei kleine Punkte noch in diesen Upload (L-105) |
| 06:20 bis 06:48 | Eingangskontrolle der Leitung auf `81435bb`: alle fünf Befehle sauber (8.008 Tests; an der Anwendung 426 in 1.213 s) |
| 06:26, 07:07 | Letzter Code `c0a5a5f`; Lauf darauf grün auf drei Systemen |
| 07:17 | Bau-Agent fertig: `5922bc8` (nur Bericht, Messwerte, Rohdaten). Kurze Kontrolle der Leitung darauf sauber (8.012 Tests) |
| 07:26 | Schlussblick des Prüf-Agenten: „kann zusammengeführt werden“ |
| 07:55 | Lauf auf `5922bc8` grün auf drei Systemen (Linux 8.012, Windows 7.982, Mac 8.001 Tests; an der Anwendung 426, 426 und 432) |
| 07:58 bis 07:59 | Architektur und Design nachgetragen; zusammengeführt |

## Was die Leitung selbst geprüft hat

- Die fünf Prüfbefehle im eigenen Prüfstand auf `81435bb`; Prüfungen und Tests auf `5922bc8`; nach dem Zusammenführen Prüfungen und Tests im Zweig der Stufe.
- Jeden roten Auftrag bei GitHub im Protokoll gelesen, bevor etwas geschah: fünf Ursachen, je ein Kommentar am Pull Request; keiner neu gestartet.
- Die Messzeilen vom Mac selbst gelesen, beide Male, bevor der Bau-Agent seinen Vorschlag schickte; die Stelle im Code (`node-disk.ts`, `addName` war `fs.link`) selbst gefunden.
- Die 64 und 67 Verknüpfungen am Mainboard an den Daten des Beispielprojekts nachgezählt.
- Die geschützten Dateien bei jedem Stand mit der Liste des Repositorys bestimmt (immer dieselben sechs).
- Nach jedem Upload am Vergleich gesehen, was sich geändert hat; nach dem letzten Code nur noch Dokumente.
- Die 36 neuen Sätze aus dem Code gelesen und mit dem Bericht verglichen, bevor sie ins Design kamen.
- Die Sätze für die Architektur erst eingetragen, nachdem der Prüf-Agent sie gegen den Code gelesen hatte; seine zwei Berichtigungen sind eingearbeitet.

## Für die Auswertung

- **Ein Test, den ein Prüf-Agent als „sollte“ vorschlug, fand einen echten Fehler am Mac,** in einem Paket, das schon zusammengeführt und viermal geprüft war (AP5a). Auf Linux und Windows war er nicht zu sehen. Ohne diesen einen Test auf echter Platte wäre er erst beim Nutzer aufgefallen, oder mit Git in v0.1c.
- **Die erste Erklärung war falsch, und zwar plausibel falsch.** „Im selben Bündel angelegt und gelöscht“ stützte sich auf den Quelltext der Bibliothek und eine Nachstellung unter Linux; der Prüf-Agent nannte sie „gestützt, nicht bewiesen“. Erst die Messung am Mac selbst zeigte, dass die Zeit keine Rolle spielt. Lehre: Verhält sich ein System anders, wird dort gemessen, bevor jemand etwas ändert; ein Messtest, der nichts behauptet und nur aufschreibt, ist in zehn Minuten da.
- **Die Leitung hat zweimal zu früh eine Ursache genannt** (fehlende Dateien im Review; die Folgen für das Speichern am Mac) und es dem Nutzer schon gesagt. Beides musste sie berichtigen. Lehre: eine Vermutung als Vermutung schreiben, am Pull Request wie beim Nutzer, und die Ursache vom Bau-Agenten nachstellen lassen.
- **Der Prüf-Agent hat dreimal nachgesehen** (Bericht, Runde 1, Schlussblick). Jedes Mal kam etwas: Zahlen ohne Datei im Zweig, ein Satz mit falschem Grund, zwei ungenaue Sätze für die Architektur. Derselbe Agent, fortgesetzt, brauchte dafür 6, 24 und 8 Minuten.
- **Früh auf drei Systemen:** 40 Minuten nach dem Start lief der erste Lauf. Die Fehler in den Testhilfen (Windows-Pfade; die Musterseite ohne das Modul für Dateien) kamen so einzeln, nicht in einem Zug am Ende.
- **Die Regel „spätestens alle 45 Minuten hochladen“ stieß sich mit „erst hochladen, wenn es lokal besteht“.** Der Bau-Agent hat zweimal den Code vor dem Bericht hochgeladen. Das war richtig; der Auftrag sollte es so sagen.
- **Der Stand in `docs/STATUS.md` wuchs unter „Nächster Schritt“ auf über 50.000 Zeichen in einem Absatz.** Nach diesem Paket ist er ausgelagert (`status-bis-ap06a.md`); künftig bleibt dort nur, was gilt, und der Ablauf steht in den Aufzeichnungen je Paket.
- **Offen bleibt** (`docs/STATUS.md`): AP5c (der Speicher und Verknüpfungen); am Mac der Papierkorb des Systems und Dateien des Nutzers mit eigenem zweiten Namen (Prüfliste); drei Sätze mit zu allgemeiner Aktion (AP7a, AP7b); der Ersatz-Dienst bei einem Namen gegen die Pfadregeln (AP7a); das Kennzeichen „aus dem Netz geladen“ am Mac (AP6b).
