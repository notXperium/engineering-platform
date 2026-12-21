# Auftrag Skizzen der Stufe v0.1a

| | |
| --- | --- |
| Zweig | `ap/v0.1a/00-skizzen`, einer für alle Skizzen der Stufe. Die erste Runde legt ihn vom Zweig `stufe-v0.1a` an; den Commit nennt die Startnachricht |
| Rolle | Skizzen-Agent (`sketcher`) |
| Ablage | `docs/skizzen/v0.1a/`, je Bildschirm eine HTML-Datei und Bilder hell und dunkel |
| In den Zweig der Stufe | führt die leitende Sitzung zusammen |

## Wozu

Der Nutzer programmiert nicht. Vor dem Bau eines neuen Bildschirms sieht er ein Bild der Anordnung und sagt Ja oder nennt, was woanders sitzen soll. Das Design ist freigegeben; die Skizze zeigt, wie daraus dieser eine Bildschirm wird. Sie ist danach die Vorlage für den Bau (Abnahmepunkt „Der Aufbau entspricht der freigegebenen Skizze“).

## Für alle Skizzen

- Maßgeblich: `docs/design.md`, die benannten Werte in `docs/design/tokens/` und die freigegebenen Musterseiten in `docs/design/muster/` samt `bausteine.css`. Du erfindest nichts am Aussehen. Die Bausteine nimmst du so, wie die Musterseiten sie zeigen.
- Jede Skizze folgt den Regeln für den Aufbau eines Bildschirms (`docs/design.md`, Abschnitt 7.9) und der Leitlinie (Abschnitt 1).
- Fenstergröße 1440 × 900. Eine HTML-Datei ohne Abhängigkeiten aus dem Netz: Werte und Bausteine sind eingebettet. Schrift und Symbole für das Bild kommen aus den Paketen, wie `docs/design/STAND.md`, „So entstehen die Musterseiten“, es beschreibt (`IBM_TELEMETRY_DISABLED=true`, `--ignore-scripts`; die Pakete kommen nicht ins Repository). Die Werkzeuge in `docs/design/muster/werkzeug/` darfst du benutzen, aber nicht ändern.
- Das Hauptbild zeigt die Fassung für den Mac (Fensterknöpfe links). Was unter Windows anders ist, steht als ein Satz in deiner Antwort, nicht als eigenes Bild.
- Die Oberfläche ist englisch, mit den Texten aus `docs/design.md`, Abschnitte 15 und 17. Inhalt: das Beispielprojekt „Tangara“ aus `docs/handmodell/projekt/` mit seinen echten Kennungen und Titeln.
- Dateinamen: `<nr>-<name>.html`, `<nr>-<name>-hell.png`, `<nr>-<name>-dunkel.png`.
- Sieh dir jedes Bild an, bevor du es abgibst: Überdeckt sich etwas, ist Text abgeschnitten, fehlt ein Bereich?
- Du änderst nichts außerhalb von `docs/skizzen/v0.1a/`.

## Runde 1: Skizzen 1 bis 3

### Skizze 1: Fenster mit seinen festen Zonen (für AP7)

Dateien `01-fenster`. Regeln: `docs/design.md`, Abschnitte 2.5, 2.6, 7.1 bis 7.5, 7.8, 12, 15.2 und 15.4; Muster `muster/01-fenster.html`.

Zeigt das Fenster mit offenem Projekt „Tangara“: obere Leiste; Navigation mit den Bereichen der Stufe (Projects, System mit seinen Ansichten, Engineering, History, unten Settings); Arbeitsfläche mit zwei Reitern, einer aktiv; rechte Leiste mit dem Titel „Inspector“ und dem leeren Zustand „Nothing selected“; Prüfleiste aufgeklappt mit zwei bis drei Befunden der Stufe. AP7 baut nur den Rahmen: Der Inhalt der aktiven Ansicht ist in der Skizze eine schlichte, beschriftete Platzhalter-Fläche („Ansicht“), kein Graph und keine Tabelle.

Konzept dazu: „Ein Fenster mit einer oberen Leiste und vier festen Zonen: Navigation, Arbeitsfläche, rechte Leiste und Prüfleiste. Navigation und Inspector sind einklappbar. Die Arbeitsfläche hält mehrere Ansichten als Tabs, die Prüfleiste zeigt die Prüfliste, also alles, was eine Reaktion verlangt.“

### Skizze 2: Liste der Projekte, „Projekt anlegen“, Projekteinstellungen (für AP7)

Drei Bildschirme, drei Dateien:

- `02a-projektliste`: das Fenster ohne offenes Projekt (`docs/design.md`, Abschnitt 7.7; Muster `muster/06-meldungen.html#projektliste`). Tabelle mit den Spalten Name, Last opened, Objects; drei Projekte, davon eines „Can’t open“ mit Grund und „Restore backup“; eine Zeile unter dem Zeiger mit „Open“ und dem Menü; rechts oben „Create project“.
- `02b-projekt-anlegen`: der Dialog „Create project“ über der Projektliste (`docs/design.md`, Abschnitte 8.12 und 15.3; Muster `muster/06-meldungen.html#dialog`).
- `02c-projekteinstellungen`: der Reiter „Project settings“ im Fenster mit offenem Projekt (`docs/design.md`, Abschnitt 7.6; Muster `muster/01-fenster.html#einstellungen`), geöffnet über das Menü am Projektnamen; das Menü ist in der Skizze nicht aufgeklappt.

Konzept dazu: „Pflicht ist nur der Name. Alles andere hat eine Vorgabe und bleibt später änderbar.“ In v0.1a hat der Dialog nur Name, Beschreibung und die Wahl der Module; Wurzelelement und erste Graph-Ansicht entstehen von selbst. Bis v0.1c öffnet der Nutzer Projekte aus einer einfachen Liste der Projekte auf dem Rechner. Module lassen sich in den Projekteinstellungen ein- und ausblenden; Ausblenden löscht nichts.

### Skizze 3: Inspector (für AP8)

Dateien `03-inspector`. Regeln: `docs/design.md`, Abschnitt 11, dazu 8.8, 8.9 und 8.15; Muster `muster/05-inspector.html`.

Zeigt das ganze Fenster; in der rechten Leiste das Element „Mainboard“ (EL-002) aus dem Beispielprojekt mit Kopf, „Properties“, „Links“ (gruppiert nach Beziehung und Richtung), dem Abschnitt „Requirements“ und „Notes“. In der Arbeitsfläche steht als schlichter Hintergrund die Tabelle der Elemente mit der ausgewählten Zeile; ihre Einzelheiten sind Sache von Skizze 4.

Konzept dazu: „Jedes Objekt sieht überall gleich aus und öffnet denselben Inspector.“ „Notizen sind ein Abschnitt im Inspector jedes Objekts.“

## Deine Antwort

Wie in deiner Agenten-Datei: die Pfade, je Skizze drei Sätze, „Offen“ (was du selbst festlegen musstest), je Skizze ein bis drei Fragen an den Nutzer. Dazu ein Satz je Skizze, was unter Windows anders ist. Höchstens 40 Zeilen für alle drei Skizzen.

## Spätere Runden

Seit dem 21.12.2026 gilt Entscheidung Nr. 87: Der Nutzer bekommt eine Skizze nur noch, wenn ein Bildschirm etwas enthält, das über die freigegebenen Muster hinausgeht. Die Skizzen 4 bis 6 (Tabelle und Strukturbaum; Systemgraph; Suche, Befehlspalette, Kontextmenü) entstehen deshalb nur, wenn die leitende Sitzung beim Schreiben der Aufträge für AP9, AP10 und AP11 etwas findet, das die Muster nicht abdecken. Die Skizzen 1 bis 3 liegen vor und dienen dem Bau als Vorlage.
