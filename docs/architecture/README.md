# Architektur

Stand: Ergebnis der Architektur-Sitzung (Stufe 0) vom 19. und 20.12.2026. Der Nutzer hat es am 20.12.2026 freigegeben. Was er dabei entschieden hat, steht in `docs/freigabe.md`.

## Wozu diese Dateien da sind

Das Konzept-Dokument sagt, **was** die Anwendung tun soll. Diese Dateien sagen, **wie** sie gebaut wird. Nach der Freigabe gilt bei Technik dieses Verzeichnis, bei Funktionen und allem Verbindlichen das Konzept-Dokument.

Konzept-Dokument: https://claude.ai/artifact/KXpGQxxjer7CjJpM3kncBo
So liest man es: mit den Docs-Werkzeugen öffnen, als Markdown exportieren, die Datei ganz lesen. Die drei Schaubilder fehlen im Export und werden einzeln gelesen.

## Die Dateien

| Datei | Inhalt | Genauigkeit |
| --- | --- | --- |
| `01-datenschema.md` | Dateien, Schreibweise, Kennungen, Objekt- und Beziehungstypen, Varianten, Formatversion | Feldgenau für v0.1a, v0.1b und das Beispielprojekt, Grundriss für später |
| `02-befehle.md` | Form und Körnung der Befehle, Prüfung, Änderungssatz, Undo, Liste der Befehle, Protokoll zwischen Oberfläche und Dienst | Genau für v0.1a und für Dateien (v0.1b) |
| `03-module.md` | Schnittstelle der Module mit Kern-, Oberflächen- und Dienst-Seite, Ausblenden, Integrationen, KI-Anbindung | Genau für v0.1a und das Modul `resources` (v0.1b), Grundriss für Integrationen und KI |
| `04-code-aufbau.md` | Pakete, Importgrenzen, Prozesse, Regeln für den Code | Gilt ab dem ersten Arbeitspaket |
| `05-teststrategie.md` | Testarten, Gesetze für Eigenschaftstests, Probedaten, Zeitgrenzen, wo Tests laufen | Gilt ab dem ersten Arbeitspaket |
| `06-speicher.md` | Speichern auf der Platte in v0.1a; Arbeitsdateien (v0.1b); Grundriss für den Abgleich mit GitHub (v0.1c) | Genau für v0.1a und v0.1b, Grundriss für v0.1c |
| `07-pakete.md` | Geprüfte Bausteine mit Version, Lizenz und Urteil | Stand 19.12.2026; die Bausteine für Dateien neu geprüft am 28.12.2026 |
| `08-klaerungen.md` | Antwort oder Vorschlag zu jedem Punkt der Listen „Für die Architektur-Sitzung“ und „Ungeprüft“ | Vollständig |
| `09-gegenpruefung.md` | Befunde des unabhängigen Prüf-Agenten und wie jeder erledigt wurde | Stand 20.12.2026 |

Dazu gehören außerhalb dieses Verzeichnisses:

| Ort | Inhalt |
| --- | --- |
| `CLAUDE.md` | Regeln für alle Sitzungen und Agenten |
| `docs/spikes/` | Die drei technischen Versuche mit Messwerten, Überblick in `docs/spikes/README.md` |
| `docs/handmodell/` | Das Beispielprojekt als Probedaten, mit Quelle und Lizenz |
| `docs/testversionen.md` | Wie der Nutzer Testversionen für Mac und Windows bekommt |
| `docs/plan/v0.1a.md`, `docs/plan/v0.1b.md` | Arbeitspakete der Baustufen |
| `docs/design.md`, `docs/design/` | Designvorgaben, sobald die Design-Sitzung sie festgelegt hat. Im Ordner: was sie festlegen muss, die benannten Werte, die Musterseiten |
| `tools/handmodell-check/` | Das Schema als Code und ein Prüfwerkzeug für das Beispielprojekt |

## Die Architektur in zehn Sätzen

1. Das Modell ist ein Graph aus Objekten und Verknüpfungen. Welche Typen es gibt, bestimmt ein Schema, das selbst ein Datenobjekt ist.
2. Es liegt als wenige Textdateien im versteckten Ordner `.platform`: eine Datei je Objekttyp, eine Datei für alle Verknüpfungen, eine Zeile je Eintrag, in deterministischer Schreibweise.
3. Jede Änderung ist ein Befehl. Der Kern prüft das Ergebnis jedes Befehls gegen das Schema und bildet daraus einen Änderungssatz. Undo, Speichern und Oberfläche hängen am Änderungssatz. (Die Suche führt in v0.1a keinen Index nach, sondern geht bei jeder Frage die Objekte durch; `02-befehle.md`, Abschnitt 5.)
4. Der Fachkern ist reines TypeScript ohne Dateien, Netz, Uhr und Zufall. Was er von außen braucht, verlangt er über Schnittstellen, die er selbst vorgibt.
5. Der Kern läuft in einem Hintergrundprozess. Die Oberfläche ist ein Client, hält eine Kopie des Modells und führt sie anhand der Änderungssätze nach.
6. Ein Modul liefert Typen, Befehle und Regeln auf seiner Kern-Seite und Ansichten auf seiner Oberflächen-Seite. Module kennen einander nur über das Schema.
7. Abgeleitete Werte werden berechnet, nie gespeichert. Auch eine Prüfmarkierung ist ein Vergleich, keine gespeicherte Flagge.
8. Zwei Rechner werden zusammengeführt, indem die Anwendung je Objekt und Feld den gemeinsamen Ausgangsstand mit beiden Seiten vergleicht. Git bewahrt nur die Stände auf.
9. Große Dateien liegen in Git LFS und kommen erst bei Bedarf auf den Rechner. Jede aufgenommene Datei hat im Modell ein Artefakt mit fester Kennung und Hash, sodass Umbenennen keine Verknüpfung bricht. Was auf der Platte liegt, liest die Anwendung von der Platte; das Modell trägt es über Befehle nach.
10. Importgrenzen, Probedaten und Tests auf Linux, Mac und Windows sorgen dafür, dass die Architektur beim Bau eingehalten wird.

## Was gegenüber dem Konzept verfeinert wurde

Das Konzept erlaubt der Architektur-Sitzung, das Datenmodell und die Vorschläge mit Begründung zu verfeinern. Diese Punkte wichen vom Arbeitsstand des Konzepts ab; jeder steht mit Alternativen in `docs/freigabe.md`. Der Nutzer hat sie am 20.12.2026 freigegeben, und das Konzept-Dokument enthält sie inzwischen.

| Punkt | Arbeitsstand im Konzept | Entwurf | Begründung in |
| --- | --- | --- | --- |
| Ablage der Verknüpfungen | Liste im Ausgangsobjekt | Eigene Datei `links.jsonl`, eigene Kennung je Verknüpfung | `01-datenschema.md`, Abschnitt 2 |
| Enden eines Interface | Zwei | Beliebig viele | `docs/handmodell/README.md`, Befund 1 |
| Prüfmarkierung | „Wird beim Checkpoint gesetzt“, „aufgehoben nur durch eine Bestätigung“ | Wird nicht gespeichert, sondern aus gespeicherten Fingerabdrücken berechnet. Verglichen wird weiterhin gegen den letzten Sicherungspunkt. Nimmt der Nutzer eine Änderung zurück, verschwindet die Markierung von selbst | `01-datenschema.md`, Abschnitt 11.2 |
| Typ `variant` | Modul Configuration | Kern, weil jedes Objekt darauf verweisen kann. Die Bedienung bleibt bei Configuration | `01-datenschema.md`, Abschnitt 7 |
| Paketstruktur | Acht Pakete | Vier weitere: `protocol`, `host`, `texts`, `testing` | `04-code-aufbau.md`, Abschnitt 2 |
| Schutz vor Datenverlust vor v0.1c | offen | Sicherungskopien, kein lokales Git | `08-klaerungen.md`, Punkt 6 |

Keine dieser Verfeinerungen widerspricht einer Entscheidung aus der Tabelle „Entscheidungen“ oder einer der acht verbindlichen Regeln.

## Was v0.1b genau gefasst hat

Für Dateien gab es nach Stufe 0 nur einen Grundriss. Die leitende Sitzung von v0.1b hat ihn am 28.12.2026 genau gefasst, bevor das erste Arbeitspaket mit Dateien begann. Wo was steht: das Format in `01-datenschema.md` (7.9, 8, 9.2, 10, 12), Befehle und Protokoll in `02-befehle.md` (2, 6, 7, 8), das Modul in `03-module.md` (4a), Pakete und Prozesse in `04-code-aufbau.md` (2, 3, 4, 6), Tests und Zeitgrenzen in `05-teststrategie.md` (2 bis 6), das Verhalten an der Platte in `06-speicher.md` (1 und 8), die Bausteine in `07-pakete.md` (Hinweise 7, 15, 16).

Diese Punkte gehen über den Grundriss hinaus oder weichen von ihm ab; jeder ist an seiner Stelle begründet:

| Punkt | Grundriss | Genaue Fassung | Begründung in |
| --- | --- | --- | --- |
| Formatversion | offen | Version 2 mit Migration | `01-datenschema.md`, 9.2 |
| Datei ohne Artefakt | „Jede Arbeitsdatei hat im Modell ein Artefakt“ | Eine Datei, die ein anderes Programm ablegt, steht als „Not added“ da, bis der Nutzer sie aufnimmt. **Offen:** Das berührt einen vom Nutzer bestätigten Satz des Konzepts (eine neue Datei „speichert er … direkt in den Ordner“); er ist mit der Skizze 1 gefragt, ob sie erst nach einem Klick oder sofort dazugehört | `06-speicher.md`, 8, „Was von selbst geschieht und was nicht“ |
| Name einer Datei | Titel frei neben dem Pfad | Der Titel einer Datei ist ihr Dateiname. Das ist eine benannte Ausnahme von der Regel, dass nichts Abgeleitetes gespeichert wird | `01-datenschema.md`, 7.9, Regel 2 |
| Zwei Artefakte mit demselben Pfad | nicht behandelt | Erlaubt; höchstens eines hat die Datei. Ein fehlendes Artefakt hält seinen Platz nicht frei | `01-datenschema.md`, 7.9, Regel 5; `06-speicher.md`, 8, „Abgleich“ |
| Abgleich | fünf Fälle | Acht Regeln in fester Reihenfolge, mit einem Gedächtnis im Index: was „neu“ ist, was das Artefakt zuletzt hatte, was abgelehnt wurde. Der Sonderfall des Versuchs führt zur Rückfrage | `06-speicher.md`, 8, „Abgleich“; `01-datenschema.md`, 10 |
| Wer Felder eines Artefakts setzt | offen | Verwaltete Felder (`managed`) und interne Befehle: nur das Modul und nur der Dienst; die Sperre für interne Befehle sitzt im Kern | `01-datenschema.md`, 12; `02-befehle.md`, 2 |
| Undo und Dateien | „Undo betrifft nur das Modell“ | Aufnehmen und Löschen sind Undo-Schritte am Modell; Umbenennen und Verschieben sind keine; Nachtragungen werden in die Stapel eingearbeitet | `06-speicher.md`, 8, „Undo und Dateien“; `02-befehle.md`, 6 |
| Paket `artifacts` | „Datei-Registry, Hashes, Vorschau-Bausteine“ | Reiner Adapter zur Platte. Der Abgleich liegt als reine Funktion im Modul `resources`, die Vorschau als Baustein in `ui` | `04-code-aufbau.md`, 2 |
| Gezogene Dateien | offen | Die Brücke tauscht die Dateien gegen ein Token; die Pfade gehen vom Hauptprozess zum Dienst, nie durch das Fenster | `04-code-aufbau.md`, 4 |
| Ort der Projekte | „als Einstellung gedacht“ | Einstellbar; die Anwendung verlegt die Projekte selbst | `06-speicher.md`, 1 |

Keiner dieser Punkte widerspricht einer Entscheidung aus der Tabelle „Entscheidungen“. Zwei berühren Verbindliches und sind deshalb ausdrücklich benannt: der Titel einer Datei (Ausnahme von der Regel zu abgeleiteten Werten) und „Not added“ (Frage an den Nutzer, offen). Ein Prüf-Agent hat die geänderten Dateien am 28.12.2026 gegen das Konzept und den Code gelesen; sein Bericht mit 25 Befunden und was daraus wurde liegt in `docs/plan/v0.1b/architektur-pruefung.md`.

## Wie dieses Verzeichnis gepflegt wird

- Ändert sich beim Bau die Architektur, wird das begründet, hier nachgetragen und dem Nutzer gemeldet (Entscheidung 31).
- Jede Datei nennt oben ihren Stand. Ein Abschnitt, der nur Grundriss ist, sagt das.
- Feldgenaue Angaben stehen genau einmal: im Datenschema und im Code des Schemas. Andere Dateien verweisen darauf.
