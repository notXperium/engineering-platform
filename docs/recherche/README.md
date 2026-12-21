# Recherche-Berichte der Agenten

Stand: 19. und 20.12.2026. Diese Dateien sind die unveränderten Berichte der Agenten, die die Architektur-Sitzung (Stufe 0) gestartet hat. Sie enthalten die Quellen (Adressen der geöffneten Seiten) zu den Aussagen in `docs/architecture/`, `docs/testversionen.md` und `docs/freigabe.md`.

Maßgeblich sind die Dateien in `docs/architecture/`. Die Berichte hier sind Belegmaterial. Wo die Architektur-Sitzung etwas selbst nachgeprüft oder berichtigt hat, steht das in der jeweiligen Datei der Architektur.

| Datei | Inhalt | Eingearbeitet in |
| --- | --- | --- |
| `pakete.md`, `pakete-npm.json` | Wartungsstand und Lizenz aller Bausteine | `docs/architecture/07-pakete.md` |
| `github.md` | GitHub Actions, Git LFS, Laden bei Bedarf, Umzug des LFS-Speichers, Anmeldung per Gerätecode, Portfolio, Releases, Grenzen, Zusammenführen | `docs/architecture/06-speicher.md`, `08-klaerungen.md` |
| `ki-fusion.md` | KI-Anbindung (Abo oder Schlüssel, Einbettung, Suche im Netz) und die Fusion-Lizenz für den Privatgebrauch | `docs/architecture/03-module.md` Abschnitt 7, `08-klaerungen.md` Teil 2 |
| `anbindungen.md` | Was die Anbindung je Programm leisten kann; Hilfs- und Sperrdateien | `docs/architecture/03-module.md` Abschnitt 6, `06-speicher.md` Abschnitt 8 |
| `testversionen.md`, `testversionen-workflow-vorschlag.yml` | Recherche zu unsignierten Testversionen. Der Vorschlag wurde danach wirklich ausgeführt und berichtigt, siehe `docs/spikes/04-testversion-probelauf.md` | `docs/testversionen.md` |
| `gegenpruefung-architektur.md` | Bericht des unabhängigen Prüf-Agenten über alle Architektur-Entwürfe | `docs/architecture/09-gegenpruefung.md` |
| `arbeitsweise.md` | Recherche der Vorbereitung der Entwicklung vom 20. und 21.12.2026: Claude Code (Agenten, Arbeitsverzeichnisse, Workflows, Unterbrechungen, Modelle), GitHub (Pull Requests, Läufe, Kosten), Beobachtungen aus der Architektur-Sitzung. Die Datei nennt die Arbeitsweise unter ihrem Arbeitsnamen `arbeitsweise.md`; gemeint ist `docs/arbeitsweise/README.md` | `docs/arbeitsweise/README.md` |

Der Bericht zur Suche nach dem Beispielprojekt liegt bei den Probedaten: `docs/handmodell/vorlagen-bericht.md`.

Pfade der Form `/home/user/work/…` in den Berichten verweisen auf die Arbeitsumgebung der Sitzung und sind nicht mehr vorhanden.
