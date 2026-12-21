# Stand der Architektur-Sitzung (Stufe 0)

Stand: 20.12.2026. **Der Nutzer hat Stufe 0 am 20.12.2026 vollständig freigegeben.**

Wer nach einer Unterbrechung fortsetzt, liest zuerst diese Datei und macht beim ersten offenen Punkt weiter.

## Kurz

- **Teil A** (mit dem Nutzer): erledigt.
- **Teil B** (ohne den Nutzer): erledigt.
- **Teil C** (mit dem Nutzer): erledigt. **Stufe 0 ist abgeschlossen.**

| Schritt | Stand |
| --- | --- |
| 1. Antworten des Nutzers in die Dateien einarbeiten | erledigt |
| 2. Zweig `stufe-0` in den Hauptzweig zusammenführen | erledigt am 20.12.2026 |
| 3. Konzept-Dokument nach `docs/konzept-nachtrag.md` ergänzen | erledigt am 20.12.2026, Dokument-Revision 388. Was eingetragen ist, steht in `docs/konzept-nachtrag.md` |

### Prüfung nach Stufe 0 (läuft)

Auf Wunsch des Nutzers wird das Ergebnis unabhängig geprüft, auf dem Zweig `pruefung`. Stand, Befunde und Entscheidungen: `docs/pruefung/README.md`. Das Konzept-Dokument steht nach den Berichtigungen der Prüfung und der neuen Startanweisung der Design-Sitzung bei Revision 404. In den Hauptzweig kommt das Ergebnis erst, wenn der Nutzer es gesehen hat.

### Was der Nutzer entschieden hat

| Teil | Entscheidung |
| --- | --- |
| Teil 1, Punkte 1 bis 9 und 11 bis 14 | Möglichkeit A |
| Teil 1, Punkt 10 | Möglichkeit C: privat, Kosten über dem Freibetrag in Ordnung, der Mac geht vor |
| F1 | Mac mit M3-Chip. Folge: Testversionen und Mac-Tests nur für den Apple-Chip, keine Fassung für Intel-Macs |
| F2 | Kein Zahlungsmittel bei GitHub hinterlegt; der Nutzer holt das nach, sobald es nötig wird. Folge: Bis dahin halten die Läufe an, wenn der Freibetrag verbraucht ist. Die leitende Sitzung meldet sich bei drei Vierteln |
| F3 | Die Probe-Testversion wird jetzt nicht ausprobiert. Folge: Das Öffnen am echten Mac wird mit der ersten Testversion von v0.1a geprüft |
| Teil 3, L1 bis L39 | Zugestimmt als Ganzes |
| Teil 4 | Zugestimmt |

Zusätze des Nutzers: zu Punkt 5 „wenn ich nicht selber irgendwas machen muss“ und zu Punkt 12 „soll nur geprüft werden müssen, wenn es was zu prüfen gibt“. Beides steht als Grundsatz in `docs/architecture/01-datenschema.md`, Abschnitt 11.2. Die Frage zu Punkt 9 ist in `docs/handmodell/README.md` beantwortet.

### Wie es nach Stufe 0 weitergeht

Das steht im Konzept-Dokument, Tabelle „Stand“: Als Nächstes kommt die Design-Sitzung, danach beginnt die leitende Sitzung mit v0.1a nach `docs/plan/v0.1a.md`. Diese Sitzung baut nichts.

## Wo was liegt

| Ort | Inhalt |
| --- | --- |
| Code-Repository `engineering-platform` (privat), Hauptzweig | Alle Ergebnisdateien dieser Sitzung. Der Zweig `stufe-0` ist der Arbeitszweig der Sitzung und hat denselben Stand |
| Wegwerf-Repository `engineering-platform-wegwerf` (öffentlich). Wird nicht mehr genutzt und kann gelöscht werden (`05-teststrategie.md`, Abschnitt 7, Regel 6) | Zweige `spike-graph`, `spike-sync`, `spike-rename`, `spike-testbuild` mit dem Code der Versuche; ein Release-Entwurf `testbuild-5` mit der Probe-Testversion. Alles Wichtige ist nach `docs/spikes/` kopiert |
| Konzept-Dokument | Ergänzt nach `docs/konzept-nachtrag.md`: Tabelle „Stand“, Entscheidungen 44 bis 58, „Ungeprüft“, Technology Stack, Paketstruktur, Datenmodell |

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
| 5 | Beispielprojekt | `docs/handmodell/`: Vorlage Tangara, 60 Objekte, 110 Verknüpfungen, maschinell geprüft. Vom Nutzer bestätigt | – |
| 6 | Testversionen | `docs/testversionen.md`, Probelauf in `docs/spikes/04-testversion-probelauf.md` | Das Öffnen an einem echten Mac und PC kann nur der Nutzer prüfen |
| 7 | Arbeitspakete v0.1a | `docs/plan/v0.1a.md`: zwölf Arbeitspakete mit Abhängigkeiten und Abnahmepunkten | – |
| – | Freigabeliste | `docs/freigabe.md`: 14 Punkte einzeln, 3 Fragen, 39 leicht umkehrbare Punkte. Alles entschieden | – |
| – | Designvorgaben | `docs/design.md`: Platzhalter und neun offene Fragen an das Design | Der Abschnitt „Designkonzept“ steht noch nicht im Konzept-Dokument |
| – | Einträge für das Konzept-Dokument | `docs/konzept-nachtrag.md` | Eingetragen, auch im Schaubild „Datenmodell“ (beim Interface „Enden“ statt „2 Enden“, auf Wunsch des Nutzers) |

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
| Zahlungsmittel und Ausgabengrenze bei GitHub | Kann nur der Nutzer einrichten (Anleitung in `docs/testversionen.md`, Abschnitt 6). Er tut es, sobald es nötig wird | Wenn der Freibetrag in einem Monat nicht reicht |
| Öffnen einer unsignierten Testversion am echten Rechner | Geht nur an Mac und PC des Nutzers. Er probiert es jetzt nicht aus (F3) | Mit der ersten Testversion von v0.1a |
| Welches Windows der PC des Nutzers hat | Nicht genannt. Annahme: üblicher PC mit 64 Bit | Spätestens mit der ersten Testversion |
| Kontingent bei GitHub | Die Abfrage ist für die Sitzung gesperrt | Der Nutzer kann es in seinen GitHub-Einstellungen sehen |
| Geschwindigkeit des Graphen auf dem Mac des Nutzers | Die Rechner von GitHub haben keine Grafikkarte | Erste Testversion |
| Seltener Sonderfall beim Umbenennen | Vorschlag liegt vor, ist nicht gemessen | Abnahmepunkt in v0.1b |
| Dateien im Gigabyte-Bereich beim Abgleich | Nicht gemessen, um den kostenlosen Speicher bei GitHub zu schonen | v0.1c |
| Absturz mitten im Zusammenführen | Folgt aus dem Aufbau, nicht durch absichtliches Abbrechen geprüft | Abnahmepunkt in v0.1c |
| Designvorgaben | Die Design-Sitzung hat noch nicht stattgefunden | Nach der Design-Sitzung |

## Verbrauch

- Geld: keines.
- GitHub Actions: nur im öffentlichen Wegwerf-Repository, dort kostenlos.
- Git LFS: rund 16 MB feste Testdaten im Wegwerf-Repository.

## Unterbrechungen

- 20.12.2026 gegen 01:00 UTC: Das Nutzungslimit des Kontos war erreicht. Vier Agenten wurden mitten in der Arbeit beendet und nach dem Zurücksetzen fortgesetzt. Folge: danach weniger Agenten zugleich.
- Der Gesprächsverlauf der Sitzung wurde mehrmals zusammengefasst. Maßgeblich ist diese Datei.

Es läuft kein Agent mehr.
