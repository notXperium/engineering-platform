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
| 2 | Liste „Für die Architektur-Sitzung“ klären | Fertig im Entwurf: `08-klaerungen.md` Teil 1, alle 32 Punkte. Nach Versuch 1 und 2 noch Messwerte ergänzen |
| 3 | Datenschema, Befehle, Module, Code-Aufbau, Tests, Regeln | Fertig im Entwurf und gegengeprüft: `01` bis `09`, `README.md`, `CLAUDE.md` |
| 4 | Drei technische Versuche | Versuch 3 fertig und nachgeprüft: `docs/spikes/03-umbenannte-dateien.md`. Versuch 1 (Graph) und 2 (Abgleich) laufen noch |
| 5 | Beispielprojekt | Fertig im Entwurf: `docs/handmodell/` |
| 6 | Testversionen für Mac und Windows | Fertig im Entwurf: `docs/testversionen.md`, Probelauf nachgeprüft: `docs/spikes/04-testversion-probelauf.md` |
| 7 | Arbeitspakete für v0.1a | Fertig im Entwurf: `docs/plan/v0.1a.md` |
| – | `docs/freigabe.md` | Entwurf steht: 14 Punkte einzeln, 3 Fragen, 35 leicht umkehrbare Punkte. Punkt 14 braucht noch die Messwerte der Versuche 1 und 2 |
| – | `docs/design.md` | Angelegt. Der Abschnitt „Designkonzept“ steht noch nicht im Konzept-Dokument |

### Noch zu tun, in dieser Reihenfolge

1. Ergebnis von Versuch 1 nachprüfen, nach `docs/spikes/01-graph-editor.md` übernehmen, Folgen in `docs/plan/v0.1a.md` (AP10) und `docs/freigabe.md` (Punkt 14) eintragen.
2. Ergebnis von Versuch 2 nachprüfen, nach `docs/spikes/02-synchronisation.md` übernehmen, Folgen in `docs/architecture/06-speicher.md` (Abschnitt 9), `08-klaerungen.md` (Punkte 15, 16, 26, E) und `docs/freigabe.md` eintragen.
3. `docs/spikes/README.md` als Überblick über alle Versuche schreiben.
4. Schlusskontrolle: Prüfwerkzeug läuft, alle Verweise zwischen den Dateien stimmen, alles hochgeladen.
5. Teil C vorbereiten: kurze Zusammenfassung für den Nutzer. Vorlage für die Einträge im Konzept-Dokument: `docs/konzept-nachtrag.md`.

Erledigt seit der letzten Fassung dieser Liste: Gegenprüfung durch einen zweiten Agenten (27 Befunde, alle eingearbeitet, Nachweis in `docs/architecture/09-gegenpruefung.md`).

### Unterbrechung am 20.12.2026 gegen 01:00 UTC

Das Nutzungslimit des Kontos war erreicht. Vier Agenten wurden mitten in der Arbeit beendet (drei Versuche, Probelauf der Testversion). Ihre Arbeitsverzeichnisse blieben erhalten. Nach dem Zurücksetzen des Limits um 01:40 UTC wurden alle vier fortgesetzt, mit der Bitte, sparsam zu arbeiten und Zwischenstände zu committen. Folge für den Rest der Sitzung: weniger Agenten zugleich, Gegenprüfungen einzeln.

Agenten, die bei einer weiteren Unterbrechung fortzusetzen sind (Arbeitsverzeichnis, Zweig im Wegwerf-Repository):

| Aufgabe | Verzeichnis | Zweig |
| --- | --- | --- |
| Versuch 1 Graph-Editor | `/home/user/work/spikes/graph` | `spike-graph` |
| Versuch 2 Synchronisation | `/home/user/work/spikes/sync` | `spike-sync` |
| Versuch 3 Umbenannte Dateien | `/home/user/work/spikes/rename` | `spike-rename` |
| Probelauf Testversion | `/home/user/work/spikes/testbuild` | `spike-testbuild` |

### Berichte der Agenten

Die unveränderten Berichte mit allen Quellen liegen im Repository unter `docs/recherche/`, der Bericht zur Suche nach dem Beispielprojekt unter `docs/handmodell/vorlagen-bericht.md`, die Berichte der Versuche unter `docs/spikes/`.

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
