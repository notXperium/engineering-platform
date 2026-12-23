# Zeitgrenzen der Stufe v0.1a

Gemessen für AP12 nach `docs/architecture/05-teststrategie.md`, Abschnitt 6. Maßgeblich ist **ein** Lauf bei GitHub: Nr. 51209776616 auf Commit `9e31310` vom 23.12.2026.

| System | Rechner | Auftrag |
| --- | --- | --- |
| Linux | `ubuntu-24.04`, x64 | 158173238153 |
| Mac | `macos-15`, Apple-Chip | 158188824990 (zweiter Versuch; der erste bekam keinen Rechner) |
| Windows | `windows-2025`, x64 | 158173237687 |

**Ohne Nebenlast:** Alle Werte stammen aus den Tests an der gebauten Anwendung (`pnpm test:app`). Sie laufen dort nacheinander, neben ihnen läuft kein anderer Test. Die Rechner haben keine Grafikkarte; die Bildzeiten sind deshalb eine untere Schranke. Zeiten in Millisekunden. Bei mehreren Messungen steht der Median, in Klammern der größte Wert.

## 1. Ergebnis

Alle zehn Grenzen halten auf allen drei Systemen, so wie sie seit dem 23.12.2026 gelten. Dabei ist zweierlei zu wissen:

- **Zwei Grenzen hat die leitende Sitzung nach dieser Messung geändert** (L-50, L-53; `docs/architecture/05-teststrategie.md`, Abschnitt 6): Ein Befehl an einer Ansicht mit mehr als 500 gespeicherten Lagen darf 15 je 1.000 Lagen dauern statt 10, bei 3.398 Lagen also 51; das Schreiben unter Windows 200 statt 100. Gegen die alten Zahlen waren beide gerissen (Abschnitt 2).
- **Die Grenze für den Abzug ins Fenster (Zeile 4) gilt für den Median.** Einzelne Abzüge dauern länger, meist unter den ersten drei nach dem Start: 424 und 304 unter Windows, 460 auf dem Mac. Beim Öffnen eines Projekts kann den Nutzer ein solcher Wert treffen.

**Wo geprüft wird (L-52, L-53):** An den Grenzen der Zeilen 1 bis 5 selbst scheitert der Test nur in den Läufen bei GitHub, auf Linux, Mac und Windows; für diese Rechner sind sie gemacht. Auf jedem anderen Rechner druckt er alle Werte und nennt mit `!!! OVER THE LIMIT`, was über der Grenze liegt; dort scheitert er erst über dem Doppelten, als grobes Netz. Dass das alles arbeitet, zeigt `apps/desktop/e2e/time-limits.test.ts`. Die Zeilen 6 bis 10 scheitern auf jedem Rechner.

Dass das Öffnen mit beschädigter Zeile unter Windows einmal 1.217 brauchte (AP6b), hat sich ohne Nebenlast nicht wiederholt.

Der Auftrag auf dem Mac ist in diesem Lauf insgesamt rot, wegen zweier Tests, die nichts messen (`ap12-bericht.md`). Die Messungen selbst sind dort alle durchgelaufen, und die Tests der Bildzeiten haben bestanden.

**Zum Vergleich der spätere Lauf 51244709724** auf `51a7a15`, auf allen drei Systemen grün. Verglichen sind nur die Zeilen 1 bis 5. Das Schreiben unter Windows hielt dort auch die alte Grenze von 100:

| Nr. | Linux | Mac | Windows |
| --- | --- | --- | --- |
| 2b | 16,6 (23,1) | 21,1 (22,4) | 21,2 (24,8) |
| 3 | 47 (93) | 56 (72) | 76 (86) |
| 3a | 50 (113) | 59 (61) | 88 (99) |

| Nr. | Messung | Grenze | Linux | Mac | Windows | Urteil |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Projekt mit 5.000 Objekten und 15.000 Verknüpfungen laden, bis das Modell bereitsteht | 1.000 | 198 (236) | 237 (262) | 342 (420) | gehalten |
| 1a | Dasselbe mit beschädigter Zeile | 1.000 | 196 (203) | 241 (331) | 333 (349) | gehalten |
| 2 | Einen Befehl ausführen: Titel ändern | 10 | 0,9 (3,1) | 0,9 (2,7) | 1,0 (4,6) | gehalten |
| 2a | Element anlegen und einordnen | 10 | 1,4 (2,5) | 1,2 (2,7) | 1,6 (3,4) | gehalten |
| 2b | Einen Kasten verschieben, in einer Ansicht mit 3.398 gespeicherten Lagen | 51 (vorher 10) | 20,5 (22,7) | 23,7 (31,1) | 30,9 (35,0) | gehalten, vorher gerissen, Abschnitt 2.1 |
| 3 | Betroffene Dateien nach einem Befehl schreiben (hier drei) | 100, Windows 200 (vorher 100) | 42 (50) | 53 (87) | 113 (138) | gehalten, unter Windows vorher gerissen, Abschnitt 2.2 |
| 3a | Dasselbe mit der Ansicht aus 2b, eine Datei mehr | ebenso | 48 (52) | 63 (85) | 134 (143) | ebenso |
| 4 | Abzug des ganzen Modells vom Dienst ins Fenster, geprüft und verwendbar | 300 | 73 (171) | 47 (137) | 64 (424) | Median gehalten, Hinweis 1 |
| 5 | Suche über alle Objekte | 50 | 6,1 (7,2) | 5,0 (7,9) | 9,3 (12,8) | gehalten |
| 6 | Blättern in 5.000 Zeilen, mit dem Mausrad: Median | 20 | 16,7 | 16,6 | 15,6 | gehalten |
| 6a | Ebenso: 95 % der Bilder unter | 50 | 16,8 | 19,0 | 15,7 | gehalten |
| 6b | Blättern von einem Ende zum anderen: Median, 95 % | 20, 50 | 16,7, 16,7 | 16,6, 19,2 | 15,6, 15,7 | gehalten |
| 7 | Graph, 500 Kästen, verschieben: Median, 95 % | 33,4, 50,5 | 16,7, 16,7 | 16,7, 19,2 | 31,2, 31,3 | gehalten, unter Windows knapp (Hinweis 2) |
| 7a | Zoomen | 33,4, 50,5 | 16,7, 16,7 | 17,4, 35,4 | 15,6, 15,7 | gehalten |
| 7b | Einen Kasten ziehen | 33,4, 50,5 | 16,7, 33,3 | 17,0, 33,6 | 15,7, 46,9 | gehalten |
| 7c | Ein Subsystem ziehen | 33,4, 50,5 | 16,7, 16,8 | 16,6, 19,3 | 15,6, 31,2 | gehalten |
| 8 | Graph, 150 sichtbare Kästen von 5.000 Elementen: Median beim Verschieben, Zoomen, Ziehen eines Kastens, Ziehen eines Subsystems | 20 | 16,7 jeweils | 17,4, 18,8, 16,6, 16,7 | 15,6, 15,6, 15,6, 15,7 | gehalten |
| 9 | Graph, erste Darstellung bei 500 Kästen | 1.500 | 229 | 232 | 297 | gehalten |
| 10 | Automatische Anordnung von 500 Kästen | 2.000 | 743 | 746 | 1.267 | gehalten. Das Fenster bleibt dabei bedienbar, der Test verschiebt es währenddessen |

**Die Ausnahme für beschädigte Projekte** (Grenze 2 gilt dort nicht): Ein Befehl dauert mit einer beschädigten Zeile im großen Projekt 166 bis 191 (Linux), 187 bis 220 (Mac) und 272 bis 317 (Windows). Das liegt im Bereich der 240 bis 650 aus AP6b oder darunter.

**Hinweise**

1. Beim Abzug ist unter Windows der erste von neun Werten der größte (424, danach 58 bis 92), auf Linux schwanken die Werte zwischen 39 und 171. Vermutlich führt das Fenster den Code beim ersten Mal noch langsamer aus. Im Lauf aus Abschnitt 4 war es unter Windows der zweite Wert (304) und auf dem Mac der dritte (460). Im Dokument steht jetzt, dass die Grenze für den Median gilt.
2. Unter Windows schwankt „verschieben bei 500 Kästen“ zwischen 15,6 und 31,2, weil Bildzeiten dort nur auf Vielfache von rund 15,6 fallen. 31,2 heißt: jedes zweite Bild. Mehr Abstand zur Grenze gibt es nicht, ohne dass ein Bild weniger ausfällt.
3. Auf dem Mac ist Zeile 8 beim Zoomen mit 18,8 am knappsten (Grenze 20).

## 2. Die zwei geänderten Grenzen

### 2.1 Ein Befehl an einer sehr großen Ansicht

- **Wert:** 20,5 auf Linux, 23,7 auf dem Mac, 30,9 unter Windows. Alte Grenze 10. Endgültig (L-53) gelten 10 bis 500 gespeicherte Lagen und darüber 15 je 1.000 Lagen, hier also 51.
- **Diese Zeile wurde am 23.12.2026 dreimal gefasst, jedes Mal nach einem roten Test:** zuerst 10 bis 1.000 Lagen und 50 darüber (L-49); bei genau 1.000 Lagen blieb zu wenig Abstand (5,9 bis 6,8 bei GitHub, 10,2 bis 10,4 auf dem langsameren Rechner der Sitzung). Dann 20 je 1.000 Lagen über 500 (L-52); das war großzügiger als nötig, eine Verschlechterung auf das Doppelte wäre nicht mehr aufgefallen. Jetzt 15 je 1.000 Lagen (L-53); der größte bei GitHub gemessene Wert war 9,1 je 1.000 Lagen.
- **Wen es trifft:** nur Befehle, die eine Graph-Ansicht ändern, in der mehrere tausend Lagen gespeichert sind. Andere Befehle bleiben im selben Projekt bei rund 1.
- **Ursache:** Alle Lagen einer Ansicht stehen in einer Zeile. Jeder Befehl an dieser Ansicht bringt die ganze Zeile neu in die Schreibweise, prüft und vergleicht sie. Die Zeit wächst mit der Zahl der Lagen. Allein im Kern gemessen, auf dem Rechner der Sitzung: 1,3 bei 500 Lagen, 2,7 bei 1.000, 7,1 bei 2.000 und 12,3 bei 3.398 (Rohdaten: `ap12-messwerte.md`, Abschnitt 3). Im Dienst kommt dazu, dass der Test das Projekt vor jedem Wert neu öffnet.
- **Was der Nutzer merkt:** wahrscheinlich nichts. 31 sind etwa zwei Bilder, einmal beim Loslassen eines Kastens; während des Ziehens läuft kein Befehl.
- **An der Schwelle:** Der Test misst bei genau 500 Lagen, Grenze 10 (Abschnitt 5). Bei genau 1.000 Lagen, wo jetzt 15 gelten, waren es bei GitHub 5,9 bis 6,8 (Abschnitt 4); meine frühere Angabe „rund 7 unter Windows“ war nur gerechnet.
- **Nachbessern** hieße, eine Zeile nur in den geänderten Teilen zu prüfen; das greift in den Kern ein und lohnt erst, wenn ein echtes Projekt so groß wird.

### 2.2 Schreiben unter Windows

- **Wert:** 113, mit großer Ansicht 134. Alte Grenze 100, seit L-50 gilt unter Windows 200. Im späteren Lauf 51244709724 waren es 76 und 88: Der Wert hängt stark vom Rechner ab, den GitHub zuteilt.
- **Ursache:** Das Schreiben ist gegen Stromausfall gesichert (`06-speicher.md`, Abschnitt 4). Jede neue Datei, die Vormerkung und die Ordner werden einzeln und nacheinander auf die Platte gezwungen (`packages/store/src/atomic-write.ts`). Unter Windows dauert jeder dieser Schritte länger. Das passt zu den Werten aus AP5 (133 bis 155). Welcher Anteil auf welchen Schritt fällt, habe ich nicht gemessen.
- **Was der Nutzer merkt:** nichts. Geschrieben wird im Hintergrund, höchstens 250 nach der letzten Änderung; die Bedienung wartet nicht darauf. Es verlängert nur den Augenblick, in dem ein Absturz die letzte Änderung kosten könnte, um rund 0,01 bis 0,03 Sekunden.
- **Für v0.1b vorgemerkt:** den Weg versuchen, den AP5 nennt: die neuen Dateien eines Schreibvorgangs gleichzeitig statt nacheinander auf die Platte zwingen. Die Sicherheit bleibt gleich, solange alle fertig sind, bevor die Vormerkung entsteht. Weglassen darf man keinen der Schritte.

## 3. Woher die Werte kommen

| Zeilen | Test |
| --- | --- |
| 1 bis 5 | `apps/desktop/e2e/service-speed.test.ts`, je neun Messungen, Zeilen `[limit]` im Protokoll. 1 bis 3 und 5: der Dienst im Prozess des Tests, auf der echten Platte, bis die Antwort unterwegs ist. 4: in der gebauten Anwendung, mit der Prüfung im Fenster |
| 6 | `apps/desktop/e2e/table-speed.test.ts`, je 240 Bilder |
| 7 bis 10 | `apps/desktop/e2e/graph-speed.test.ts`, Zeilen `[speed]` |

Jeder dieser Tests hält seine Zeilen selbst gegen die Grenze; wo er scheitert, steht in Abschnitt 1. Für die Zeilen 1 bis 5 gilt das seit der Korrektur (Runde 1), die Grenzen stehen in `apps/desktop/e2e/time-limits.ts`; in den beiden Läufen oben wurden sie nur gedruckt. Die Rohdaten der Zeilen 1 bis 5 und 7 bis 10 stehen in `ap12-messwerte.md`, Abschnitt 5. Zeile 2 nennt die Grenze „einschließlich Prüfung des Ergebnisses“; gemessen ist der ganze Weg vom Eingang der Anfrage bis zur Antwort.

## 4. Nachmessung nach der Korrektur (Runde 1)

Lauf 51262222103 auf `e1620b8` vom 23.12.2026 (Linux 158370203905, Mac 158370200545, Windows 158370203309), auf allen drei Systemen grün. Hier hielt der Test die Mediane zum ersten Mal selbst gegen die Grenzen; alle halten. Bei 2b und 2c stehen die Grenzen von damals (L-49); heute wären es 51 und 15.

| Nr. | Messung | Grenze | Linux | Mac | Windows |
| --- | --- | --- | --- | --- | --- |
| 1 | Projekt laden | 1.000 | 287 (332) | 219 (296) | 337 (382) |
| 1a | Dasselbe mit beschädigter Zeile | 1.000 | 279 (335) | 218 (277) | 329 (396) |
| 2 | Titel ändern | 10 | 0,8 (4,2) | 1,4 (2,4) | 1,0 (4,8) |
| 2a | Element anlegen und einordnen | 10 | 1,4 (3,4) | 1,3 (2,0) | 1,6 (3,7) |
| 2b | Kasten verschieben bei 3.398 gespeicherten Lagen | 50 | 25,5 (38,1) | 21,8 (29,2) | 29,9 (36,7) |
| 2c | Kasten verschieben bei genau 1.000 gespeicherten Lagen | 10 | 6,8 (8,1) | 5,9 (6,6) | 6,4 (6,7) |
| 3 | Schreiben | 100, Windows 200 | 62 (67) | 52 (70) | 110 (128) |
| 3a | Schreiben, mit der Ansicht aus 2b | 100, Windows 200 | 69 (79) | 55 (71) | 124 (128) |
| 4 | Abzug ins Fenster | 300 | 93 (232) | 62 (460) | 63 (304) |
| 5 | Suche | 50 | 8,1 (11,6) | 5,2 (10,5) | 9,4 (12,8) |

Bei genau 1.000 Lagen blieb rund ein Drittel Abstand zur Grenze. Auf dem Rechner der Sitzung waren es in drei Durchgängen 5,5 bis 7,4, mit einem größten Einzelwert von 10,9.

## 5. Bei genau 500 Lagen (Runde 2)

Ein Kasten verschoben, Lauf 51302703728 auf `bb02fce` vom 23.12.2026. Der Linux-Auftrag war dort rot, wegen des Abnahme-Tests, der nichts misst (`ap12-bericht.md`, Abschnitt 11).

| Ansicht | Grenze | Linux | Mac | Windows |
| --- | --- | --- | --- | --- |
| genau 500 gespeicherte Lagen | 10 | 2,8 (3,2) | 2,3 (4,0) | 3,6 (3,7) |
| 3.398 gespeicherte Lagen | 51 | 21,2 (25,2) | 20,1 (37,9) | 31,0 (33,9) |

Auf dem Rechner der Sitzung, der seit seinem Neustart rund anderthalbmal bis doppelt so langsam ist wie davor, waren es bei 500 Lagen 5,5 und 5,9, bei 3.398 Lagen 40,2 bis 44,9. Die Werte des letzten Laufs hat die leitende Sitzung nachgetragen:

**Letzter Lauf, Nr. 51314707955 auf `b2515d6` vom 23.12.2026, auf Linux, Mac und Windows grün** (nachgetragen von der leitenden Sitzung nach dem Zusammenführen, aus der Meldung des Bau-Agenten und den Protokollen): bei 500 Lagen, Median (größter Wert), Grenze 10: Linux 2,7 (4,2), Mac 2,5 (4,4), Windows 3,6 (3,7). Bei 3.398 Lagen, Grenze 51: Linux 20,4 (22,0), Mac 20,4 (21,7), Windows 30,2 (39,7). Schreiben unter Windows im Median bis 144,5 (größter Einzelwert 152,7), Grenze 200; am Mac 47,6. Einzelne Abzüge: Mac 531 (der erste), Windows 333, bei Medianen von 69 und 63, Grenze 300 für den Median. Der Abnahme-Test dauerte 61, 72 und 64 Sekunden.

Nicht gemessen: die Rechner des Nutzers. Die Prüfliste fragt ihn, ob die Zeichnung am Mac flüssig läuft.
