# Nachträge im Konzept-Dokument

Stand: 20.12.2026. **Eingetragen am 20.12.2026**, nach der Freigabe durch den Nutzer. Das Konzept-Dokument stand danach bei Revision 388. Die Prüfung nach Stufe 0 hat am selben Abend weitere 14 Stellen berichtigt (Revision 401); sie stehen in `docs/pruefung/README.md`, Abschnitt 2.

Diese Datei ist das Protokoll dessen, was die Architektur-Sitzung im Konzept-Dokument geändert hat. Die Abschnitte unten zeigen die Vorlage; die Abweichungen beim Eintragen stehen hier:

| Abschnitt | Wie eingetragen |
| --- | --- |
| 1 Tabelle „Stand“ | Wie vorbereitet, mit Datum der Freigabe 20.12.2026 und „Entscheidungen Nr. 44 bis 58“ |
| 2 Entscheidungen | Nr. 44 bis 57 wie vorbereitet, mit den Zusätzen des Nutzers in Nr. 48 und Nr. 55. Zusätzlich Nr. 58: die 39 leicht umkehrbaren Punkte aus `docs/freigabe.md`, Teil 3, gesammelt bestätigt |
| 3 „Ungeprüft“ | Die Liste ist durch die fünf Antworten ersetzt |
| 4 „Noch nicht vorhanden“ | Der Punkt zum Repository ist gestrichen. Der Punkt zum Hardware-Projekt nennt jetzt das Beispielprojekt Tangara |
| 5 „Für die Architektur-Sitzung“ | Ein Absatz „Erledigt am 20.12.2026 …“ steht über der Liste. Die Liste selbst ist unverändert |
| 6 Technology Stack | Wie vorbereitet |
| 7 Paketstruktur | Der Kasten ist ersetzt, in gekürzter Form, mit Verweis auf `docs/architecture/04-code-aufbau.md` |
| 8 Datenmodell | Wie vorbereitet. Im Beispiel steht die Verknüpfung jetzt als eigene Zeile für `links.jsonl`. Im Verzeichnisbaum steht bei `.gitattributes` „keine Umwandlung von Zeilenenden“. Das Schaubild „Datenmodell“ ist auf Wunsch des Nutzers angepasst: beim Interface steht „Enden“ statt „2 Enden“ |
| 9 Technische Einschränkungen | Wie vorbereitet. Der Satz „Offen: …“ zur Fusion-Lizenz ist durch das Ergebnis ersetzt |
| 10 KI-Anbindung | Wie vorbereitet |

## 1. Tabelle „Stand“

| Schritt | Neuer Stand |
| --- | --- |
| Architektur-Sitzung (Stufe 0) | Erledigt am 20.12.2026. Vom Nutzer freigegeben am (Datum). Ergebnis im Code-Repository `engineering-platform`: `CLAUDE.md`, `docs/architecture/`, `docs/spikes/`, `docs/handmodell/`, `docs/testversionen.md`, `docs/plan/v0.1a.md`. Entscheidungen Nr. 44 bis 57 eingetragen |

## 2. Tabelle „Entscheidungen“: neue Zeilen

Die Nummern schließen an Nr. 43 an. Je Punkt aus Teil 1 der Freigabe eine Zeile.

| Nr. | Entscheidung | Festlegung | Betrifft |
| --- | --- | --- | --- |
| 44 | Dateiformat, Version 1 | Entschieden: wie in `docs/architecture/01-datenschema.md`. Unveränderliche Kennung je Objekt, Kürzel nur für die Anzeige, Gelöschtes verschwindet aus der Datei und bleibt im Verlauf, englische Bezeichner, deterministische Schreibweise, unbekannte Angaben bleiben erhalten. Eine ältere Anwendung öffnet kein Projekt einer neueren | Alles |
| 45 | Ablage der Verknüpfungen | Entschieden: eigene Datei für alle Verknüpfungen, jede mit eigener Kennung | Datenmodell, Abgleich, Prüfmarkierung |
| 46 | Enden einer Schnittstelle | Entschieden: beliebig viele. Zwei Enden zeigt der Graph als Linie, mehr als zwei als Knotenpunkt | Datenmodell, Systemgraph |
| 47 | Abgleich ohne Überschneidung | Entschieden: Die Anwendung führt schon in v0.1c von selbst zusammen, solange sich nichts überschneidet. Nur echte Überschneidungen führen zum Notausgang aus Nr. 29 | Synchronisation, Roadmap |
| 48 | Prüfmarkierung | Entschieden: Gespeichert wird der zuletzt bestätigte Stand, die Markierung wird berechnet. Eine Bestätigung kann für alle Varianten oder für eine gelten. Wird eine Änderung zurückgenommen, verschwindet die Markierung von selbst | Datenmodell, Traceability |
| 49 | Aufbau des Codes | Entschieden: wie in `docs/architecture/04-code-aufbau.md`. Fachkern ohne Oberfläche und Dateien, eigener Hintergrundprozess, Module mit getrennten Seiten, automatische Prüfung der Importgrenzen | Entwicklung |
| 50 | Dateitypen für Git LFS | Entschieden: feste Liste bekannter Typen, dazu jede unbekannte Endung, deren Datei binär oder größer als 1 MB ist | Synchronisation |
| 51 | Schutz vor Datenverlust bis v0.1c | Entschieden: Sicherungskopien des Modells vor jeder Umrechnung und einmal am Tag. Ein Verlauf kommt mit v0.1c | Roadmap |
| 52 | Vorlage des Beispielprojekts | Entschieden: Tangara, ein offener tragbarer Musikplayer. Modelliert als 60 Objekte in `docs/handmodell/` | Tests, Abnahme |
| 53 | Testversionen und Läufe bei GitHub | Entschieden: Bau bei GitHub, Ablage als Release-Entwurf im privaten Repository, einmalige Bestätigung beim ersten Öffnen. Das Repository bleibt privat. Der Mac (Apple-Chip, M3) ist der wichtigste Rechner und wird nicht sparsamer getestet; eine Fassung für Intel-Macs wird nicht gebaut. Kosten über dem Freibetrag von GitHub sind in Ordnung; das Zahlungsmittel hinterlegt der Nutzer, sobald es nötig wird, bis dahin halten die Läufe beim Erreichen des Freibetrags an. Testversionen gibt es auch zwischendurch auf Wunsch | Entwicklung, Abnahme |
| 54 | Anmeldung bei GitHub | Entschieden: Anmeldung mit Code über eine OAuth-App, die der Nutzer vor v0.1c einmal in seinem GitHub-Konto einträgt | Synchronisation |
| 55 | Kette bei Funktionen | Entschieden: Die Kette aus Nr. 27 gilt für alles, was eine Anforderung direkt erfüllt, auch für Funktionen. Ein Element, das nur über eine Funktion verbunden ist, löst sie nicht aus | Traceability |
| 56 | Summen der Kenngrößen | Entschieden: Ein Wert am Element ist sein Eigenanteil und kommt zu den Unterelementen dazu. Als „Gesamtwert“ gekennzeichnet, steht er für das Ganze. Mehrere gleiche Elemente: ein Element mit Menge | Datenmodell, Dashboard |
| 57 | Zielwerte der drei Versuche | Entschieden: wie in `docs/spikes/`. Sie gelten als Grenzen in den automatischen Tests | Tests |

## 3. Abschnitt „Ungeprüft“

Alle fünf Punkte sind geklärt. Neuer Wortlaut des Abschnitts:

> Alle Punkte dieser Liste hat die Architektur-Sitzung geklärt. Die Antworten stehen im Code-Repository in `docs/architecture/08-klaerungen.md`, Teil 2.
>
> - KI-Anbindung: Ob ein Abo genügt, hängt von Anbieter und Weg ab. Die Anwendung bietet ihre Befehle über einen offenen Standard an, damit bleiben alle Wege möglich. Welcher gewählt wird, entscheidet der Nutzer vor v0.6.
> - Die KI kann auf jedem Weg im Netz suchen.
> - Fusion für den Privatgebrauch: höchstens zehn bearbeitbare Dokumente, Export als STEP, STL, 3MF möglich, Add-ins erlaubt. Der Start mit Verweis und Schnappschuss ist damit möglich.
> - Pakete: alle brauchbar, zwei mit Ausweg.
> - Große Dateien lassen sich zuverlässig erst bei Bedarf laden. Gemessen im Versuch 2.

## 4. Abschnitt „Noch nicht vorhanden“

- Das Code-Repository gibt es: `engineering-platform` bei GitHub, privat.
- Das Beispielprojekt gibt es: Tangara, siehe Entscheidung 52.

Der Abschnitt entfällt oder nennt nur noch, was wirklich fehlt (nichts).

## 5. Abschnitt „Für die Architektur-Sitzung“

Neuer Wortlaut:

> Alle Punkte dieser Liste sind geklärt. Antwort oder Vorschlag mit Begründung zu jedem Punkt: Code-Repository, `docs/architecture/08-klaerungen.md`, Teil 1.

Die Liste selbst kann stehen bleiben oder entfallen; der Nutzer entscheidet.

## 6. Abschnitt „Technology Stack“

Unter der Tabelle der letzte Satz („Der aktuelle Wartungsstand … nicht einzeln geprüft“) wird ersetzt durch:

> Wartungsstand und Lizenz jedes Pakets sind geprüft (Stand 19.12.2026): Code-Repository, `docs/architecture/07-pakete.md`. Alle Bausteine bleiben. Zwei Hinweise: Die Bibliothek für die STEP-Vorschau und die für das Excel-Format werden erst in v0.5 gewählt, weil die vorgeschlagenen Pakete schlecht gepflegt sind.

In der Tabelle:

| Zeile | Änderung |
| --- | --- |
| Vorschau | „occt-import-js für STEP“ → „STEP über eine austauschbare Bibliothek, Wahl in v0.5“ |
| Dateiformat | ergänzen: „dazu eine Datei für alle Verknüpfungen“ |
| neue Zeile: Kennungen | „ULID“ – „Sortiert nach Zeitpunkt des Anlegens, kurz“ |
| neue Zeile: Prüfsumme der Dateien | „SHA-256“ – „Schnell genug und zugleich die Kennung in Git LFS“ |

## 7. Abschnitt „Paketstruktur“

Der Kasten wird ersetzt durch den Aufbau aus `docs/architecture/04-code-aufbau.md`, Abschnitt 2. Neu sind `protocol`, `host`, `texts`, `testing` und `modules/kernel`.

## 8. Abschnitt „Datenmodell“

| Stelle | Änderung |
| --- | --- |
| „Gemeinsame Felder jedes Objekts“, Zeile `links` | entfällt. Neuer Satz darunter: „Verknüpfungen stehen in einer eigenen Datei. Jede hat eine eigene Kennung, einen Typ, Ausgang und Ziel, optionale Eigenschaften und einen optionalen Varianten-Vermerk.“ |
| „Objekttypen“, Zeile Interface | „zwei Enden“ → „zwei oder mehr Enden“ |
| „Beziehungstypen“, Zeile „verbindet“ | „zwei Enden“ → „je Ende eine Verknüpfung, zwei oder mehr“ |
| „Prüfmarkierung“ | Der erste Absatz wird ersetzt: „Die Markierung sitzt an der Verknüpfung. Gespeichert wird der zuletzt bestätigte Stand der beteiligten Objekte. Weicht der Stand im letzten Checkpoint davon ab, gilt die Verknüpfung als zu prüfen. Eine Bestätigung (‚geprüft, keine Auswirkung‘ oder ‚angepasst‘) steht im Verlauf und kann für alle Varianten oder für eine gelten.“ |
| „Ablage im Repository“, Verzeichnisbaum | Zeile `links.jsonl` ergänzen. Im Beispiel der Anforderung das Feld `links` entfernen |
| Schaubild „Datenmodell“ | Text „2 Enden“ beim Interface → „Enden“ (nur wenn der Nutzer das Schaubild ändern lassen will) |

## 9. Abschnitt „Technische Einschränkungen“

| Zeile | Änderung |
| --- | --- |
| Graph-Darstellung | Spalte „Einschränkung“ neu: „Ein Node-Editor mit HTML-Knoten wird bei sehr vielen sichtbaren Knoten träge. Gemessen in Stufe 0: bis 500 sichtbare Knoten flüssig (mindestens 30 Bilder je Sekunde, auf Rechnern ohne Grafikkarte), bei 1.000 spürbar träge, bei 2.000 nicht mehr brauchbar.“ Spalte „Umgang“ neu: „Subsysteme sind einklappbar, Ebenen filterbar. Linien in zugeklappte Subsysteme werden zusammengefasst: eine Linie mit Anzahl zwischen den zwei Kästen, die im selben übergeordneten Kasten nebeneinander sitzen. Die automatische Anordnung rechnet im Hintergrund und nur für den sichtbaren Teil.“ |
| Verteilung | „klärt die Architektur-Sitzung“ → Verweis auf `docs/testversionen.md` |
| Fusion, letzter Satz „Offen: …“ | entfällt, siehe Abschnitt 3 oben |

## 10. Abschnitt „KI-Anbindung“

Unter der Tabelle der zwei Wege ergänzen:

> Geklärt (Stand 19.12.2026): Die Anwendung bietet ihre Befehle als Werkzeuge über einen offenen Standard an. Damit kann ein Werkzeug des Anbieters, das der Nutzer selbst startet, mit dem eigenen Abo auf das Projekt zugreifen. Ein eigenes Chat-Fenster braucht bei Claude einen API-Schlüssel, bei ChatGPT genügt für eine private, lokal laufende Anwendung die Anmeldung mit dem Abo. Einzelheiten im Code-Repository, `docs/architecture/08-klaerungen.md`.
