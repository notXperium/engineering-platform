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
| 1 | Pakete prüfen, „Ungeprüft“ klären | Agenten gestartet: Pakete, GitHub-Fakten, KI und Fusion |
| 2 | Liste „Für die Architektur-Sitzung“ klären | In Arbeit (Sitzung selbst), Zuarbeit: Agent „Anbindungen und Hilfsdateien“ |
| 3 | Datenschema, Befehle, Module, Code-Aufbau, Tests, Regeln | In Arbeit (Sitzung selbst) |
| 4 | Drei technische Versuche | Drei Agenten gestartet: Graph-Editor, Synchronisation mit LFS, umbenannte Dateien |
| 5 | Beispielprojekt | Agent sucht die Vorlage. Modelliert wird, sobald Vorlage und Schema stehen |
| 6 | Testversionen für Mac und Windows | Agent gestartet |
| 7 | Arbeitspakete für v0.1a | Offen, folgt nach Aufgabe 3 |

## Vorläufige Annahmen

Stehen später einzeln in `docs/freigabe.md`.

- Messungen auf Mac und Windows laufen über GitHub Actions im öffentlichen Wegwerf-Repository.
- Die Testdateien für Git LFS bleiben zusammen unter rund 30 MB.

## Offen geblieben

Noch nichts.
