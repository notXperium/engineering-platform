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
| 1 | Pakete prüfen, „Ungeprüft“ klären | Recherche fertig (Pakete, GitHub, KI und Fusion). Stichproben selbst nachgeprüft. Einarbeiten in `docs/architecture/07-pakete.md` und `08-klaerungen.md` offen |
| 2 | Liste „Für die Architektur-Sitzung“ klären | Recherche fertig (Anbindungen, Hilfsdateien). `08-klaerungen.md` offen |
| 3 | Datenschema, Befehle, Module, Code-Aufbau, Tests, Regeln | Entwurf steht: `01-datenschema.md`, `02-befehle.md`, `03-module.md`, `04-code-aufbau.md`, `05-teststrategie.md`. Offen: `06-speicher.md`, `README.md`, `CLAUDE.md`, Gegenprüfung durch einen zweiten Agenten |
| 4 | Drei technische Versuche | Drei Agenten arbeiten: Graph-Editor, Synchronisation mit LFS, umbenannte Dateien. Ergebnisse noch offen |
| 5 | Beispielprojekt | Vorlage vorläufig gewählt: Tangara (offener Musikplayer). Als Probedaten modelliert: 60 Objekte, 110 Verknüpfungen in `docs/handmodell/projekt/`, geprüft mit `tools/handmodell-check`. Offen: `docs/handmodell/README.md` mit Quelle, Lizenz und Befunden |
| 6 | Testversionen für Mac und Windows | Recherche fertig. Ein Agent baut den Weg probeweise im Wegwerf-Repository nach (Zweig `spike-testbuild`). `docs/testversionen.md` offen |
| 7 | Arbeitspakete für v0.1a | Offen, folgt nach Aufgabe 3 |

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
