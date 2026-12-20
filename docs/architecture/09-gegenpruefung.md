# Gegenprüfung der Architektur-Entwürfe

Stand: 20.12.2026.

Ein zweiter Agent, der an den Entwürfen nicht beteiligt war, hat alle Dateien dieses Verzeichnisses, `CLAUDE.md`, den Plan für v0.1a, das Beispielprojekt und das Schema als Code gegen das Konzept und gegeneinander geprüft. Er durfte nichts ändern. Die Architektur-Sitzung hat jeden Befund selbst beurteilt und eingearbeitet.

## Gesamturteil des Prüfers

- v0.1a lässt sich nach diesen Unterlagen bauen.
- Kein Verstoß gegen die Entscheidungen 1 bis 43, die Festlegungen aus dem Gespräch, die acht verbindlichen Regeln oder die Festlegungen unter „Mehrdeutige Begriffe“.
- Die Abweichungen vom Arbeitsstand des Datenmodells sind begründet: eigene Datei für Verknüpfungen, Interface mit mehreren Enden, Prüfmarkierung als Vergleich.
- Text des Datenschemas, Schema als Code und Beispielprojekt stimmen überein. Eigene Stichproben des Prüfers bestätigen jede Zahl in `docs/handmodell/README.md`.
- 27 Befunde: 2 schwere, 14 mittlere, 11 kleine.

## Befunde und Erledigung

| Nr. | Schwere | Befund | Erledigt durch |
| --- | --- | --- | --- |
| 1 | hoch | Die Schreibvormerkung lag in `local/`, das gelöscht werden darf. Nach einem Abbruch und gelöschtem `local/` wäre eine Mischung aus altem und neuem Stand geblieben. Ordner wurden nicht auf die Platte gezwungen | Vormerkung liegt jetzt als `.platform/pending.json` außerhalb von `local/`. Ordner werden auf die Platte gezwungen. `06-speicher.md` Abschnitt 4, `01-datenschema.md` Abschnitt 2 und 10, Abnahmepunkt in AP5 |
| 2 | hoch | Je Verknüpfung gab es nur eine Bestätigung. Der Fall des Konzepts „Prüfmarkierungen getrennt je Variante“ ließ sich nicht abbilden | `review` führt Einträge für alle Varianten und je Variante. `01-datenschema.md` Abschnitt 11.2 |
| 3 | mittel | Die Prüfung des Ergebnisses betraf die ganze Zeile. Ein Objekt mit einem fehlerhaften Feld hätte sich gar nicht mehr ändern lassen | Ein Befehl darf keinen neuen Verstoß erzeugen, muss einen vorhandenen aber nicht beheben. `02-befehle.md` Abschnitt 4, Abnahmepunkte in AP3 und AP8 |
| 4 | mittel | Die Importgrenzen verboten der Oberfläche die Abfragen der Module, die ihr an anderer Stelle zugeschrieben waren. „Nicht eingeordnet“ stand an zwei Orten | Die Kern-Seite eines Moduls hat zwei Einstiege: `model` (Typen, Regeln, Abfragen; darf die Oberfläche laden) und `engine` (Befehle). „Nicht eingeordnet“ steht genau einmal, im Modul architecture. `03-module.md` Abschnitt 1 und 2, `04-code-aufbau.md` Abschnitt 3 |
| 5 | mittel | Das Datum einer Notiz war Pflicht, aber kein Befehl füllte es. Die Regel „erste Zeile wird Titel“ hatte keinen Ort | Vorgabe `now` im Schema, die `object.create` anwendet. Neuer Befehl `note.create`. `02-befehle.md` Abschnitt 7, `01-datenschema.md` Abschnitt 7.5 |
| 6 | mittel | In einem `batch` konnte ein Befehl nicht auf etwas verweisen, das ein früherer Befehl im selben Stapel anlegt | Platzhalter `$new:<name>` in `batch`. Befehle, die etwas anlegen, nehmen freiwillig eine Kennung entgegen. `02-befehle.md` Abschnitt 7 |
| 7 | mittel | Varianten, Knotenlagen und Gesamtphase des Beispielprojekts lassen sich über die Oberfläche von v0.1a nicht anlegen. Unklar, was der Abnahmetest vergleicht | Festgelegt, was über die Oberfläche und was über das Protokoll geprüft wird. Die Gesamtphase ist aus dem Beispielprojekt entfernt. `05-teststrategie.md` Abschnitt 5, Plan Abschnitt 2, `docs/freigabe.md` L9 |
| 8 | mittel | Versuche 1 und 2, `docs/testversionen.md` und `docs/freigabe.md` fehlten zum Zeitpunkt der Prüfung | Inzwischen vorhanden |
| 9 | mittel | AP7, AP9 und AP11 überschnitten sich. Abhängigkeiten von AP8 bis AP10 unvollständig. Kein Arbeitspaket für die Migrationslogik | AP7 auf den Rahmen begrenzt, Teile der Oberfläche von `kernel` einzeln zugeordnet. AP8 bis AP10 hängen zusätzlich von AP4 ab, ihre Abnahme von AP6b. Migrationsrahmen in AP3. Plan Abschnitt 3 und 4 |
| 10 | mittel | Nicht geregelt, ob das Wurzelelement gelöscht oder umgehängt werden darf | Es lässt sich weder löschen noch umhängen und hat nie ein übergeordnetes Element. Sein Titel ist beim Anlegen der Projektname. `01-datenschema.md` Abschnitt 8.1, `02-befehle.md` Abschnitt 4 und 7, Prüfwerkzeug |
| 11 | mittel | Lage eines Knotens nach dem Umhängen, Knoten ohne gespeicherte Lage und die Darstellung des Wurzelelements waren offen | Regeln für die Lage in `01-datenschema.md` Abschnitt 7.6. `element.move` entfernt die alte Lage und kann eine neue mitgeben |
| 12 | mittel | Beim Zusammenführen ungeregelt: doppelt angelegte Verknüpfungen, was ein „Feld“ ist, Verweise in Eigenschaften, verschiedene Formatversionen | Geregelt in `06-speicher.md` Abschnitt 9 |
| 13 | mittel | Die Kette zum Test ließ sich mit „überwachten Enden“ nicht beschreiben. Zurücknehmen einer Änderung hebt die Markierung ohne Bestätigung auf. Zwei Bestätigungen wären ein Konflikt gewesen | Der Testlauf hält selbst fest, was er geprüft hat. Bei zwei Bestätigungen gilt die jüngere. Das Aufheben durch Zurücknehmen ist als bewusste Folge benannt und steht in der Freigabe. `01-datenschema.md` Abschnitt 11.2, `docs/freigabe.md` Punkt 5 |
| 14 | mittel | Vor dem Schreiben war nicht festgelegt, welche Dateien auf Änderungen von außen geprüft werden. Bestätigte Befehle wären still verworfen worden | Alle Dateien werden geprüft. Noch nicht gespeicherte Befehle werden auf dem neuen Stand erneut ausgeführt; was dabei scheitert, erfährt der Nutzer. `06-speicher.md` Abschnitt 5 |
| 15 | mittel | Zwei verschiedene Formeln für die Summe mit Menge | Eine Formel: Summe eines Exemplars mal Menge. `01-datenschema.md` Abschnitt 11.4, `08-klaerungen.md` Punkt 21 |
| 16 | mittel | Automatisches Sichern ohne die große Datei hätte einen in sich widersprüchlichen Stand ergeben | Das automatische Sichern wartet in diesem Fall als Ganzes. `08-klaerungen.md` Punkt 7 |
| 17 | niedrig | Verknüpfung ins Leere wurde beim Laden aufbewahrt, beim Zusammenführen entfernt. Offen, welche Verknüpfung bei Kreis oder zwei Eltern isoliert wird | Beide Fälle begründet unterschieden; isoliert wird die jüngste beteiligte Verknüpfung. `01-datenschema.md` Abschnitt 3, `06-speicher.md` Abschnitt 9 |
| 18 | niedrig | Die Fehlerfälle für AP2 standen nur in `STATUS.md` | Tabelle der kaputten Projekte mit erwartetem Verhalten in `05-teststrategie.md` Abschnitt 4 |
| 19 | niedrig | „Ohne Ruckeln“ ohne Messwert; ein Abnahmepunkt hing vom Nutzer ab | Grenze in `05-teststrategie.md` Abschnitt 6; der Punkt in AP12 ist als Übergabe gekennzeichnet |
| 20 | niedrig | Text sagte „nach Codepunkt“, der Code vergleicht nach UTF-16-Einheiten. Leere Werte in unbekannten Feldern entfielen entgegen dem Text | Text an den Code angeglichen. `01-datenschema.md` Abschnitt 3 |
| 21 | niedrig | Falscher Pfad, falscher Verweis, fehlende Höchstlängen | Berichtigt |
| 22 | niedrig | Nach einem Undo konnte ein Kürzel neu vergeben werden, das im Verlauf schon ein anderes Objekt hatte | Zähler gehen nie zurück, auch nicht bei Undo. `01-datenschema.md` Abschnitt 4, `02-befehle.md` Abschnitt 6 |
| 23 | niedrig | Drei verschiedene Regeln dafür, wann eine Datei „fertig“ ist | Eine Regel mit zwei Stufen in `06-speicher.md` Abschnitt 8 |
| 24 | niedrig | Für das Nachladen des Standes gab es nur `projects.open` | Neuer Aufruf `session.snapshot`. `02-befehle.md` Abschnitt 8 |
| 25 | niedrig | Archivieren hätte nicht hochgeladene Sicherungspunkte verlieren können | Zuerst hochladen, sonst nicht archivieren. `08-klaerungen.md` Punkt 32 |
| 26 | niedrig | Das Gewicht des ganzen Geräts stand im Beispielprojekt als Eigenanteil; die Kennzeichnung „Gesamtwert“ war in Formatversion 1 nicht erlaubt | `basis` gehört zur Formatversion 1, das Beispielprojekt nutzt es. `01-datenschema.md` Abschnitt 7.8 |
| 27 | niedrig | Ungeregelt, was bei fehlender oder beschädigter `project.json` geschieht | Geregelt in `06-speicher.md` Abschnitt 2 |

## Was der Prüfer nicht geprüft hat

- Die Versuche 1 und 2 und die Angaben der Pakete und Anbieter gegen ihre Quellen. Die Paketangaben hat die Architektur-Sitzung selbst gegen die npm-Registry geprüft.
- Die Treue des Beispielprojekts zur Vorlage. Die Architektur-Sitzung hat sie an den geklonten Originaldateien geprüft (`docs/handmodell/README.md`).
- Die drei Schaubilder des Konzepts. Die Architektur-Sitzung hat sie gelesen.
