# Stand der Architektur-Sitzung (Stufe 0)

Stand: 20.12.2026. Alles in diesem Zweig (`stufe-0`) ist Entwurf, bis der Nutzer es freigibt. Der Hauptzweig ist unberührt.

Wer diese Sitzung nach einer Unterbrechung fortsetzt, liest zuerst diese Datei und macht beim ersten offenen Punkt weiter.

## Kurz

- **Teil A** (mit dem Nutzer): erledigt.
- **Teil B** (ohne den Nutzer): erledigt, so weit es ohne den Nutzer geht. Alle sieben Aufgaben haben ein Ergebnis im Entwurf.
- **Teil C** (mit dem Nutzer): **läuft.** Der Nutzer liest `docs/freigabe.md` selbst bei GitHub und antwortet im Gespräch.

### Stand der Freigabe am 20.12.2026

| Teil | Stand |
| --- | --- |
| Teil 1, Punkte 1 bis 9 und 11 bis 14 | Zugestimmt, jeweils Möglichkeit A |
| Teil 1, Punkt 10 | Zugestimmt, Möglichkeit C: privat, mit Zahlungsmittel, der Mac geht vor. Eingearbeitet in `05-teststrategie.md` Abschnitt 7 und `docs/testversionen.md` Abschnitt 6 |
| Teil 2, F1 bis F3 | Offen. F2 ist jetzt die Frage nach der Höhe der Ausgabengrenze |
| Teil 3, L1 bis L39 | Offen. L39 ist neu (Umgang mit dem Geld bei GitHub) |

Zusätze des Nutzers, eingearbeitet: zu Punkt 5 „wenn ich nicht selber irgendwas machen muss“ und zu Punkt 12 „soll nur geprüft werden müssen, wenn es was zu prüfen gibt“ stehen als Grundsatz in `01-datenschema.md`, Abschnitt 11.2. Die Frage zu Punkt 9 (welche Module das Beispielprojekt benutzt) ist in `docs/handmodell/README.md` beantwortet.

**Nächster Schritt:** auf die Antwort des Nutzers zu Teil 2 und Teil 3 warten. Danach `stufe-0` in den Hauptzweig zusammenführen und das Konzept-Dokument nach `docs/konzept-nachtrag.md` ergänzen. Vorher geschieht beides nicht.

Am Konzept-Dokument ist nichts geändert. In den Hauptzweig ist nichts zusammengeführt.

## Wo was liegt

| Ort | Inhalt |
| --- | --- |
| Code-Repository `engineering-platform` (privat), Zweig `stufe-0` | Alle Ergebnisdateien dieser Sitzung |
| Wegwerf-Repository `engineering-platform-wegwerf` (öffentlich) | Zweige `spike-graph`, `spike-sync`, `spike-rename`, `spike-testbuild` mit dem Code der Versuche; ein Release-Entwurf `testbuild-5` mit der Probe-Testversion. Alles Wichtige ist nach `docs/spikes/` kopiert |
| Konzept-Dokument | Unverändert. Die vorbereiteten Einträge stehen in `docs/konzept-nachtrag.md` |

Nur auf dem Rechner der Sitzung (geht mit der Sitzung verloren, wird nicht mehr gebraucht): `/home/user/work/` mit dem Export des Konzepts, den Klonen der Vorlagen-Kandidaten und den Arbeitsverzeichnissen der Versuche.

## Teil A – erledigt

- Konzept-Dokument ganz gelesen, samt den drei Schaubildern.
- Beide Repositorys hängen an der Sitzung. Hochladen, Git LFS und automatische Läufe bei GitHub funktionieren.
- Das Kontingent bei GitHub lässt sich aus der Sitzung nicht einsehen. Weil das Wegwerf-Repository öffentlich ist, kosten die Läufe dort nichts. Im privaten Code-Repository ist kein einziger Lauf gestartet worden.

## Teil B – Ergebnis je Aufgabe

| Nr. | Aufgabe | Ergebnis | Offen geblieben |
| --- | --- | --- | --- |
| 1 | Pakete prüfen, „Ungeprüft“ klären | `docs/architecture/07-pakete.md`, `08-klaerungen.md` Teil 2 (A bis E) | Zwei Pakete mit Risiko, mit Ausweichweg beschrieben: das Paket für STEP-Dateien und die Tabellen-Bibliothek |
| 2 | Liste „Für die Architektur-Sitzung“ | `08-klaerungen.md` Teil 1: alle 32 Punkte mit Antwort oder Vorschlag und Begründung | – |
| 3 | Datenschema, Befehle, Module, Code-Aufbau, Tests, Regeln | `docs/architecture/01` bis `06`, `README.md`, `CLAUDE.md`. Gegengeprüft: `09-gegenpruefung.md` (27 Befunde, alle eingearbeitet) | – |
| 4 | Drei technische Versuche | `docs/spikes/README.md` und die Berichte `01` bis `03`, Code und Rohdaten in `docs/spikes/code/` | Siehe „Offen geblieben“ unten |
| 5 | Beispielprojekt | `docs/handmodell/`: Vorlage Tangara, 60 Objekte, 110 Verknüpfungen, maschinell geprüft | Die Wahl der Vorlage braucht die Zustimmung des Nutzers |
| 6 | Testversionen | `docs/testversionen.md`, Probelauf in `docs/spikes/04-testversion-probelauf.md` | Das Öffnen an einem echten Mac und PC kann nur der Nutzer prüfen |
| 7 | Arbeitspakete v0.1a | `docs/plan/v0.1a.md`: zwölf Arbeitspakete mit Abhängigkeiten und Abnahmepunkten | – |
| – | Freigabeliste | `docs/freigabe.md`: 14 Punkte einzeln (alle entschieden), 3 Fragen, 39 leicht umkehrbare Punkte gesammelt | Teil 2 und Teil 3 warten auf den Nutzer |
| – | Designvorgaben | `docs/design.md`: Platzhalter und neun offene Fragen an das Design | Der Abschnitt „Designkonzept“ steht noch nicht im Konzept-Dokument |
| – | Einträge für das Konzept-Dokument | `docs/konzept-nachtrag.md` | Wird erst nach dem Ja des Nutzers eingetragen |

### Die Versuche in einem Satz je Versuch

1. **Graph-Editor:** 500 sichtbare Kästen flüssig auf Linux, Windows und Mac mit Apple-Chip. Der Alltagsfall (150 Kästen in einem Projekt mit 5.000 Elementen) wird nur gehalten, wenn Linien an zugeklappten Subsystemen auf die gemeinsame Ebene gehoben werden; das hat die Sitzung selbst eingebaut und nachgemessen.
2. **Abgleich mit großen Dateien:** 16 von 16 Abläufen auf Linux, macOS und Windows, kein Inhalt verloren, nichts ungefragt geladen.
3. **Umbenannte Dateien:** 60 von 60 Fällen auf vier Systemen, keine falsche automatische Zuordnung.

## Selbst nachgeprüft

- Versionen und Lizenzen der Pakete gegen die npm-Registry: stimmen mit dem Bericht überein.
- Tangara: Lizenzdatei, Stückliste, Schaltplan-Notizen, Pin-Nummern und Adressen in den geklonten Originaldateien: stimmen. Eine Angabe des Agenten war falsch und ist berichtigt: Der letzte Commit im Hardware-Repository ist vom 15.08.2025.
- Das Prüfwerkzeug `tools/handmodell-check` meldet das Beispielprojekt als gültig und in deterministischer Schreibweise. Es erkennt neun absichtlich eingebaute Fehler.
- Jeder Lauf der Versuche bei GitHub wurde über die Schnittstelle abgefragt, die Rohdaten stichprobenweise gegen die Berichte gehalten und jeder Versuch auf Linux noch einmal ausgeführt. Einzelheiten am Anfang jedes Berichts unter „Selbst nachgeprüft“.
- Versuch 1: Der Bericht des Agenten schlug als Ausweg vor, Linien je Kästen-Paar zu bündeln. Das Nachlesen des Codes zeigte, dass genau das schon eingebaut war und nicht reicht. Die Sitzung hat die strengere Regel eingebaut und auf vier Systemen gemessen (Lauf 50576275188).
- Probelauf der Testversion: Lauf, Laufzeiten, Dateigrößen und die Zeilen zur Signatur im Protokoll.
- Verweise zwischen den Dateien unter `docs/`: Jeder genannte Dateipfad existiert.

## Offen geblieben, und warum

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Zustimmung zu Teil 2 und Teil 3 der Freigabe | Der Nutzer sieht sie sich noch an | Teil C |
| Zahlungsmittel und Ausgabengrenze bei GitHub | Kann nur der Nutzer einrichten (Anleitung in `docs/testversionen.md`, Abschnitt 6) | Vor Beginn von v0.1a |
| Hat der Mac des Nutzers einen Apple-Chip? Welches Windows? Ist bei GitHub ein Zahlungsmittel hinterlegt? | Weiß nur der Nutzer (`docs/freigabe.md`, F1 und F2) | Teil C |
| Öffnen einer unsignierten Testversion am echten Rechner | Geht nur an Mac und PC des Nutzers (F3) | Teil C oder mit der ersten Testversion |
| Kontingent bei GitHub | Die Abfrage ist für die Sitzung gesperrt | Der Nutzer kann es in seinen GitHub-Einstellungen sehen |
| Geschwindigkeit des Graphen auf echten Rechnern | Die Rechner von GitHub haben keine Grafikkarte; der Intel-Mac dort zeigt nur 30 Bilder je Sekunde | Erste Testversion |
| Seltener Sonderfall beim Umbenennen | Vorschlag liegt vor, ist nicht gemessen | Abnahmepunkt in v0.1b |
| Dateien im Gigabyte-Bereich beim Abgleich | Nicht gemessen, um den kostenlosen Speicher bei GitHub zu schonen | v0.1c |
| Absturz mitten im Zusammenführen | Folgt aus dem Aufbau, nicht durch absichtliches Abbrechen geprüft | Abnahmepunkt in v0.1c |
| Designvorgaben | Die Design-Sitzung hat noch nicht stattgefunden | Nach der Design-Sitzung |

## Teil C – so geht es weiter

1. Erledigt: Kurzfassung für den Nutzer.
2. Teil 1 ist entschieden. Offen: die 3 Fragen, dann Teil 3 gesammelt.
3. Lehnt der Nutzer etwas ab: betroffene Entwürfe ändern (bei jedem Punkt steht „Hängt davon ab“).
4. Nach der Freigabe: `stufe-0` in den Hauptzweig zusammenführen und das Konzept-Dokument nach `docs/konzept-nachtrag.md` ergänzen (Tabelle „Entscheidungen“, Liste „Ungeprüft“, Technology Stack, Paketstruktur, Tabelle „Stand“).
5. Dem Nutzer sagen, dass er das Wegwerf-Repository danach löschen kann.

## Verbrauch

- Geld: keines.
- GitHub Actions: nur im öffentlichen Wegwerf-Repository, dort kostenlos.
- Git LFS: rund 16 MB feste Testdaten im Wegwerf-Repository.

## Unterbrechungen

- 20.12.2026 gegen 01:00 UTC: Das Nutzungslimit des Kontos war erreicht. Vier Agenten wurden mitten in der Arbeit beendet und nach dem Zurücksetzen fortgesetzt. Folge: danach weniger Agenten zugleich.
- Der Gesprächsverlauf der Sitzung wurde mehrmals zusammengefasst. Maßgeblich ist diese Datei.

Es läuft kein Agent mehr.
