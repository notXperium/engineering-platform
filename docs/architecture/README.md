# Architektur

Stand: Ergebnis der Architektur-Sitzung (Stufe 0) vom 19. und 20.12.2026. Der Nutzer hat es am 20.12.2026 freigegeben. Was er dabei entschieden hat, steht in `docs/freigabe.md`.

## Wozu diese Dateien da sind

Das Konzept-Dokument sagt, **was** die Anwendung tun soll. Diese Dateien sagen, **wie** sie gebaut wird. Nach der Freigabe gilt bei Technik dieses Verzeichnis, bei Funktionen und allem Verbindlichen das Konzept-Dokument.

Konzept-Dokument: https://claude.ai/artifact/KXpGQxxjer7CjJpM3kncBo
So liest man es: mit den Docs-Werkzeugen öffnen, als Markdown exportieren, die Datei ganz lesen. Die drei Schaubilder fehlen im Export und werden einzeln gelesen.

## Die Dateien

| Datei | Inhalt | Genauigkeit |
| --- | --- | --- |
| `01-datenschema.md` | Dateien, Schreibweise, Kennungen, Objekt- und Beziehungstypen, Varianten, Formatversion | Feldgenau für v0.1a und das Beispielprojekt, Grundriss für später |
| `02-befehle.md` | Form und Körnung der Befehle, Prüfung, Änderungssatz, Undo, Liste der Befehle, Protokoll zwischen Oberfläche und Dienst | Genau für v0.1a |
| `03-module.md` | Schnittstelle der Module mit Kern-, Oberflächen- und Dienst-Seite, Ausblenden, Integrationen, KI-Anbindung | Genau für v0.1a, Grundriss für Integrationen und KI |
| `04-code-aufbau.md` | Pakete, Importgrenzen, Prozesse, Regeln für den Code | Gilt ab dem ersten Arbeitspaket |
| `05-teststrategie.md` | Testarten, Gesetze für Eigenschaftstests, Probedaten, Zeitgrenzen, wo Tests laufen | Gilt ab dem ersten Arbeitspaket |
| `06-speicher.md` | Speichern auf der Platte in v0.1a; Grundriss für Dateien (v0.1b) und Abgleich mit GitHub (v0.1c) | Genau für v0.1a, Grundriss für v0.1b und v0.1c |
| `07-pakete.md` | Geprüfte Bausteine mit Version, Lizenz und Urteil | Stand 19.12.2026 |
| `08-klaerungen.md` | Antwort oder Vorschlag zu jedem Punkt der Listen „Für die Architektur-Sitzung“ und „Ungeprüft“ | Vollständig |
| `09-gegenpruefung.md` | Befunde des unabhängigen Prüf-Agenten und wie jeder erledigt wurde | Stand 20.12.2026 |

Dazu gehören außerhalb dieses Verzeichnisses:

| Ort | Inhalt |
| --- | --- |
| `CLAUDE.md` | Regeln für alle Sitzungen und Agenten |
| `docs/spikes/` | Die drei technischen Versuche mit Messwerten, Überblick in `docs/spikes/README.md` |
| `docs/handmodell/` | Das Beispielprojekt als Probedaten, mit Quelle und Lizenz |
| `docs/testversionen.md` | Wie der Nutzer Testversionen für Mac und Windows bekommt |
| `docs/plan/v0.1a.md` | Arbeitspakete der ersten Baustufe |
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
9. Große Dateien liegen in Git LFS und kommen erst bei Bedarf auf den Rechner. Jede Datei hat im Modell ein Artefakt mit fester Kennung und Hash, sodass Umbenennen keine Verknüpfung bricht.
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

## Wie dieses Verzeichnis gepflegt wird

- Ändert sich beim Bau die Architektur, wird das begründet, hier nachgetragen und dem Nutzer gemeldet (Entscheidung 31).
- Jede Datei nennt oben ihren Stand. Ein Abschnitt, der nur Grundriss ist, sagt das.
- Feldgenaue Angaben stehen genau einmal: im Datenschema und im Code des Schemas. Andere Dateien verweisen darauf.
