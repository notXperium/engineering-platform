# Stand der Architektur-Sitzung (Stufe 0)

Alles in diesem Zweig (`stufe-0`) ist Entwurf, bis der Nutzer es freigibt. Der Hauptzweig bleibt bis dahin unberührt.

Wer diese Sitzung nach einer Unterbrechung fortsetzt, liest zuerst diese Datei und macht beim ersten offenen Punkt weiter.

## Wo was liegt

| Ort | Inhalt |
| --- | --- |
| `/home/user/engineering-platform` | Code-Repository (privat), Zweig `stufe-0`. Hier entstehen alle Ergebnisdateien. |
| `/home/user/work/konzept/konzept.md` | Export des Konzept-Dokuments (Stand 19.12.2026, Revision 375). Nur lesen. |
| `/home/user/work/research/` | Berichte der Recherche-Agenten. Werden von der Sitzung geprüft und in `docs/` eingearbeitet. |
| `/home/user/work/spikes/{graph,sync,rename}` | Je ein Klon des öffentlichen Wegwerf-Repositorys `engineering-platform-wegwerf`, Zweige `spike-graph`, `spike-sync`, `spike-rename`. Dort laufen die Versuche und die Messungen auf Mac und Windows. |

## Teil A (mit dem Nutzer) – erledigt

- Konzept-Dokument ganz gelesen, samt den drei Schaubildern.
- Code-Repository `engineering-platform` (privat) und Wegwerf-Repository `engineering-platform-wegwerf` (öffentlich) hängen an der Sitzung.
- Geprüft: Hochladen, Git LFS und automatische Läufe bei GitHub funktionieren. Das GitHub-Kontingent lässt sich aus der Sitzung nicht einsehen. Weil das Wegwerf-Repository öffentlich ist, kosten die Läufe dort nichts.
- Der Nutzer ist gegangen. Offene Fragen an ihn gibt es nicht.

## Teil B (ohne den Nutzer) – läuft

| Nr. | Aufgabe | Stand |
| --- | --- | --- |
| 1 | Pakete prüfen, „Ungeprüft“ klären | Fertig im Entwurf: `docs/architecture/07-pakete.md`, `08-klaerungen.md` Teil 2 |
| 2 | Liste „Für die Architektur-Sitzung“ klären | Fertig im Entwurf: `08-klaerungen.md` Teil 1, alle 32 Punkte. Punkte 12, 15, 16, 25, 26 werden nach den Versuchen um Messwerte ergänzt |
| 3 | Datenschema, Befehle, Module, Code-Aufbau, Tests, Regeln | Fertig im Entwurf: `01` bis `08`, `README.md`, `CLAUDE.md`. Offen: Gegenprüfung durch einen zweiten Agenten, Einarbeiten der Versuche in `06-speicher.md` |
| 4 | Drei technische Versuche | Agenten arbeiten weiter (siehe Unterbrechung unten). Graph: Messaufbau steht lokal. Sync: lokal in Arbeit. Umbenennen: ein Lauf auf allen Systemen liegt vor. Ergebnisse nach `docs/spikes/` offen |
| 5 | Beispielprojekt | Fertig im Entwurf: `docs/handmodell/` mit Probedaten, Quelle, Lizenz, Befunden |
| 6 | Testversionen für Mac und Windows | Probelauf im Wegwerf-Repository hat einmal Erfolg gemeldet (Lauf 50556693625). Agent wertet aus. `docs/testversionen.md` offen |
| 7 | Arbeitspakete für v0.1a | Fertig im Entwurf: `docs/plan/v0.1a.md` |
| – | `docs/freigabe.md` | Offen, entsteht aus allen Entwürfen |
| – | `docs/design.md` | Angelegt. Der Abschnitt „Designkonzept“ steht noch nicht im Konzept-Dokument |

### Unterbrechung am 20.12.2026 gegen 01:00 UTC

Das Nutzungslimit des Kontos war erreicht. Vier Agenten wurden mitten in der Arbeit beendet (drei Versuche, Probelauf der Testversion). Ihre Arbeitsverzeichnisse blieben erhalten. Nach dem Zurücksetzen des Limits um 01:40 UTC wurden alle vier fortgesetzt, mit der Bitte, sparsam zu arbeiten und Zwischenstände zu committen. Folge für den Rest der Sitzung: weniger Agenten zugleich, Gegenprüfungen einzeln.

Agenten, die bei einer weiteren Unterbrechung fortzusetzen sind (Arbeitsverzeichnis, Zweig im Wegwerf-Repository):

| Aufgabe | Verzeichnis | Zweig |
| --- | --- | --- |
| Versuch 1 Graph-Editor | `/home/user/work/spikes/graph` | `spike-graph` |
| Versuch 2 Synchronisation | `/home/user/work/spikes/sync` | `spike-sync` |
| Versuch 3 Umbenannte Dateien | `/home/user/work/spikes/rename` | `spike-rename` |
| Probelauf Testversion | `/home/user/work/spikes/testbuild` | `spike-testbuild` |

### Berichte der Agenten (Rohmaterial, außerhalb des Repositorys)

`/home/user/work/research/`: `pakete.md`, `github.md`, `ki-fusion.md`, `testversionen.md`, `anbindungen.md`, `beispielprojekt.md`.

### Selbst nachgeprüft

- Versionen und Lizenzen der Pakete gegen die npm-Registry: stimmen mit dem Bericht überein.
- Tangara: Lizenzdatei, Stückliste, Schaltplan-Notizen, Pin-Nummern und Adressen in den geklonten Originaldateien: stimmen. Eine Angabe des Agenten war falsch: Der letzte Commit im Hardware-Repository ist vom 15.08.2025, nicht vom 17.12.2026.
- Das Prüfwerkzeug erkennt neun absichtlich eingebaute Fehler (falscher Auswahlwert, Verknüpfung ins Leere, vertauschte Zeilen, Kreis, doppeltes Kürzel, CRLF, unerlaubte Beziehung, neuere Formatversion, unbekanntes Feld).

## Vorläufige Annahmen

Stehen später einzeln in `docs/freigabe.md`.

- Messungen auf Mac und Windows laufen über GitHub Actions im öffentlichen Wegwerf-Repository.
- Die Testdateien für Git LFS bleiben zusammen unter rund 30 MB.

## Offen geblieben

Noch nichts.
