# Designvorgaben

Stand 20.12.2026: **Noch leer.** Im Konzept-Dokument gibt es den Abschnitt „Designkonzept“ noch nicht. Die Design-Sitzung hat noch nicht stattgefunden; sie ist nach der Architektur-Sitzung vorgesehen.

## Was hier stehen wird

Die Design-Sitzung trägt ihr Ergebnis als Abschnitt „Designkonzept“ ins Konzept-Dokument ein und schreibt denselben Inhalt hierher:

- die Regeln als benannte Werte für Hell und Dunkel (Farben, Schrift, Abstände, Symbole),
- die Regeln für den Aufbau eines Bildschirms,
- die Darstellung aller Zustände aus dem Abschnitt „Zustände, die sichtbar sein müssen“,
- die englischen Bezeichnungen der Oberfläche,
- die Muster der Bausteine (Tabelle, Kasten und Linie im Systemgraph, Abschnitt im Inspector, Statusanzeigen, Schaltflächen, Eingabefelder, Karte im Board, Balken der Zeitachse).

Was die Design-Sitzung festlegen muss und was schon feststeht, steht in `docs/design/festlegungen.md`. In welcher Form das Ergebnis vorliegt, steht in `docs/design/form-des-ergebnisses.md`. Die benannten Werte liegen als Dateien in `docs/design/tokens/`, die freigegebenen Musterseiten in `docs/design/muster/`, der Stand der Runde in `docs/design/STAND.md`.

Die Design-Sitzung arbeitet auf dem Zweig `design`. Hat der Nutzer das Design freigegeben, führt sie diesen Zweig in den Hauptzweig zusammen und lädt ihn hoch (`CLAUDE.md`, Abschnitte 4 und 5): `git checkout main`, `git merge --no-ff design`, dann `PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main`. Ein gewöhnliches `git push` in den Hauptzweig ist gesperrt.

Die benannten Werte werden in `packages/ui` zu Design-Tokens. Kein Paket bringt eigene Farben, Schriftgrößen oder Abstände mit (`docs/architecture/04-code-aufbau.md`, Abschnitt 7).

## Bis dahin

Keine Sitzung legt Farben, Schrift oder Aussehen fest (Auftrag im Konzept-Dokument). Die vorläufigen Punkte aus dem Abschnitt „Gestaltung“ des Konzepts sind Vorschläge und keine Vorgaben:

- dichte Darstellung, Grundschrift 13 px, Tabellenzeilen 28 px, Kennungen in Festbreitenschrift,
- Farbe trägt nur Bedeutung: Status, Prüfmarkierung, Auswahl,
- Hell und Dunkel nutzen dieselben Tokens,
- keine großflächigen Karten, kein Marketing-Look, nichts Verspieltes.

## Was die Architektur vom Design braucht

Diese Punkte hat die Architektur-Sitzung offen gelassen, weil sie zum Design gehören. Die Design-Sitzung sollte sie beantworten:

1. Wo App-Einstellungen und Projekteinstellungen im Fenster sitzen (Entscheidung 37).
2. Ob Inspector und KI-Fenster zugleich sichtbar sein können.
3. Wie eine Schnittstelle mit mehr als zwei Enden im Systemgraph aussieht (Vorschlag der Architektur: ein kleiner Knotenpunkt mit einer Linie je Ende).
4. Wie „noch nicht eingeordnet“, „von KI vorgeschlagen“, „importiert und schreibgeschützt“ und „gilt nur für bestimmte Varianten“ ohne Farbe unterscheidbar sind.
5. Die englischen Namen der Navigationsbereiche in v0.1a: Liste der Projekte, System, Engineering, History.
6. Wie Befunde in der Prüfleiste aussehen.
7. Wie eine gehobene Linie aussieht. Vorgabe der Architektur aus dem Versuch 1: Liegt ein Ende einer Linie in einem zugeklappten Subsystem, verbindet die Linie die zwei Kästen, die nebeneinander im selben übergeordneten Kasten sitzen, und steht für alle Verknüpfungen dahinter. Dass die Linie eine Zahl trägt, hat der Nutzer mit L36 bestätigt (`docs/freigabe.md`, Teil 3). Offen für das Design: wie die Zahl aussieht, wie sich die Linie von einer einzelnen Verknüpfung unterscheidet, und wie die Liste der Verknüpfungen dahinter erscheint.
8. Wie ein Kasten bei kleiner Zoomstufe aussieht. Vorgabe aus dem Versuch 1: nur Rahmen, Titel und Zustand, keine Einzelheiten. Offen: ab welcher Zoomstufe, und was genau stehen bleibt.
9. Die Kopfzeile eines Subsystems. Vorgabe aus dem Versuch 1: Ein Subsystem wird an seiner Kopfzeile gezogen, und die Ansicht wird mit mittlerer Maustaste, Leertaste plus Ziehen oder Scrollen verschoben. Offen: wie die Kopfzeile aussieht und wo der Knopf zum Zuklappen sitzt.
