# Auftrag Skizzen der Stufe v0.1b

| | |
| --- | --- |
| Zweig | `ap/v0.1b/00-skizzen`, einer für alle Skizzen der Stufe. Du legst ihn vom Zweig `stufe-v0.1b` an; den Commit nennt die Startnachricht |
| Rolle | Skizzen-Agent (`sketcher`) |
| Ablage | `docs/skizzen/v0.1b/`, je Skizze eine HTML-Datei und Bilder hell und dunkel |
| In den Zweig der Stufe | führt die leitende Sitzung zusammen |

## Wozu

Die Stufe v0.1b bringt Dateien in die Anwendung. Das Design ist freigegeben, aber der Bereich „Files“ ist dort ausdrücklich offen gelassen (`docs/design.md`, Abschnitt 20: F10 und G24). Der Nutzer sieht deshalb vor dem Bau drei Skizzen und sagt Ja oder nennt, was anders sein soll (Entscheidung Nr. 87). Er programmiert nicht. Die Skizzen sind danach die Vorlage für den Bau.

Jede Skizze besteht fast nur aus freigegebenen Bausteinen. Was neu ist, steht je Skizze unter „Neu“. Genau das beurteilt der Nutzer; alles andere soll aussehen wie die Musterseiten.

## Für alle Skizzen

- Maßgeblich: `docs/design.md`, die benannten Werte in `docs/design/tokens/` und die freigegebenen Musterseiten in `docs/design/muster/` samt `bausteine.css`. Du erfindest nichts am Aussehen. Die Bausteine nimmst du so, wie die Musterseiten sie zeigen. Die Skizzen von v0.1a (`docs/skizzen/v0.1a/`) zeigen, wie eine Skizze gebaut ist.
- Jede Skizze folgt den Regeln für den Aufbau eines Bildschirms (`docs/design.md`, Abschnitt 7.9) und der Leitlinie (Abschnitt 1).
- Fenstergröße 1440 × 900. Eine HTML-Datei ohne Abhängigkeiten aus dem Netz: Werte und Bausteine sind eingebettet. Schrift und Symbole für das Bild kommen aus den Paketen, wie `docs/design/STAND.md`, „So entstehen die Musterseiten“, es beschreibt (`IBM_TELEMETRY_DISABLED=true`, `--ignore-scripts`; die Pakete kommen nicht ins Repository). Die Werkzeuge in `docs/design/muster/werkzeug/` darfst du benutzen, aber nicht ändern.
- Das Hauptbild zeigt die Fassung für den Mac (Fensterknöpfe links). Was unter Windows anders ist, steht als ein Satz in deiner Antwort.
- Die Oberfläche ist englisch, nach den Schreibregeln in `docs/design.md`, Abschnitt 17.1. Die Texte unten sind der Vorschlag der leitenden Sitzung; nimm sie wörtlich. Inhalt: das Beispielprojekt „Tangara“ aus `docs/handmodell/projekt/` mit seinen echten Kennungen und Titeln der Elemente. Dateien hat das Beispielprojekt noch nicht: Die Dateinamen unten sind erfunden und passen zu seinen Elementen.
- Neue Symbole: Such sie im Paket `@carbon/icons` und nimm nur Namen, die es dort wirklich gibt. Vorschlag: „Not added“ → `document--add`, „Unclear“ → `document--unknown`, Ordner → `folder`, Datei → `attachment` (steht schon in `docs/design/muster/symbole.json` als `artifact`). Gibt es einen Namen nicht, nimm das nächstliegende vorhandene Symbol und nenne es unter „Offen“. `symbole.json` änderst du nicht; die Zuordnung trägt die leitende Sitzung ein.
- Dateinamen: `<nr>-<name>.html`, `<nr>-<name>-hell.png`, `<nr>-<name>-dunkel.png`.
- Sieh dir jedes Bild an, bevor du es abgibst: Überdeckt sich etwas, ist Text abgeschnitten, fehlt ein Bereich?
- Du änderst nichts außerhalb von `docs/skizzen/v0.1b/`.

## Was für alle drei Skizzen gilt: die Dateien des Beispiels

| Kennung | Datei | Ordner | Größe | Zustand | Benutzt von |
| --- | --- | --- | --- | --- | --- |
| FILE-001 | `mainboard.kicad_sch` | `electronics` | 412 kB | – | Mainboard (Original) |
| FILE-002 | `mainboard.kicad_pcb` | `electronics` | 1.8 MB | – | Mainboard (Original) |
| FILE-003 | `faceplate.kicad_pcb` | `electronics` | – | Missing | Faceplate (Original) |
| FILE-004 | `case-front.step` | `mechanical` | 2.4 MB | – | das Gehäuse-Element des Beispielprojekts (Original) |
| FILE-005 | `case-back.step` | `mechanical` | 2.1 MB | – | dasselbe Element (Original) |
| FILE-006 | `battery-holder.step` | `mechanical` | – | Unclear | – |
| – | `case-back-v2.step` | `mechanical` | 1.9 MB | Not added | – |
| FILE-007 | `mainboard-schematic.pdf` | `documentation` | 640 kB | – | Mainboard (Export), eine Anforderung (Document) |
| FILE-008 | `front-photo.jpg` | `assets` | 1.1 MB | – | – |
| FILE-009 | „Tangara case in Fusion“ (ein Verweis auf ein Cloud-Dokument, keine Datei) | – | – | – | das Gehäuse-Element (Original) |

Dazu ein leerer Ordner `prints`. Die echten Titel der Elemente (Mainboard, Faceplate, das Gehäuse) nimmst du aus `docs/handmodell/projekt/.platform/data/elements.jsonl`.

Eine Datei erscheint überall als Objekt-Verweis (`docs/design.md`, 8.8): Symbol `artifact`, Kennung, Titel. Der Titel einer Datei ist am Anfang ihr Dateiname.

Die drei neuen Zustände einer Datei, als Statusanzeige (Zeichen und Wort, `docs/design.md`, 8.6 und 13):

| Zustand | Wort | Ton | Zeichen | Bedeutung |
| --- | --- | --- | --- | --- |
| Datei fehlt | Missing | attention | `warning` (wie „Incomplete“) | Zur Kennung gibt es im Projektordner keine Datei mehr |
| Zuordnung unklar | Unclear | attention | neu, Vorschlag `document--unknown` | Die Datei wurde außerhalb umbenannt oder verschoben und dabei geändert, oder es gibt mehrere Kandidaten; die Anwendung fragt |
| Noch nicht aufgenommen | Not added | neutral | neu, Vorschlag `document--add` | Die Datei liegt im Projektordner, gehört aber noch nicht zum Projekt |

Eine Datei ohne Auffälligkeit zeigt keinen Zustand („Leise, wenn alles gut ist“).

## Skizze 1: Bereich „Files“, Ansicht „Folders“

Dateien `01-dateien-ordner`. Regeln: `docs/design.md`, Abschnitte 7.2, 7.3, 7.9, 10.8 (Strukturbaum), 11 (Inspector), 12; Muster `muster/04-tabelle.html#strukturbaum`, `muster/05-inspector.html`, `muster/01-fenster.html`.

Zeigt das ganze Fenster mit offenem Projekt „Tangara“:

- **Navigation:** Projects, System, Engineering, **Files** (aufgeklappt, mit den Ansichten „Folders“, „All files“, „Unlinked“; „Folders“ ist aktiv), History; unten Settings. „Files“ hat das Symbol `files`.
- **Reiter:** „Folders“ (aktiv, Symbol `view-tree`) und daneben „System graph“.
- **Kopfzeile der Ansicht:** links nichts außer dem Namen des Projektordners als zurückgenommener Text („Files of Tangara“); rechts die Lupe („Find in view“), das Menü „More“ und ganz rechts die eine Aktion zum Anlegen als normale Schaltfläche mit Pluszeichen: „Add files“.
- **Inhalt:** der Baum der Ordner und Dateien, gebaut wie der Strukturbaum (Zeile `size.row.md`, Einzug `size.tree.indent`, Pfeil zum Auf- und Zuklappen). Eine Ordner-Zeile: Pfeil, Symbol `folder`, Name; rechts zurückgenommen die Zahl („3 files“). Eine Datei-Zeile: Objekt-Verweis (Symbol, Kennung, Dateiname); rechts zurückgenommen die Größe („2.4 MB“); hat die Datei einen Zustand, steht vor der Größe die Statusanzeige. Eine Datei mit „Not added“ hat keine Kennung; unter dem Zeiger steht in ihrer Zeile rechts die Aktion als Text „Add to project“. Zeig die Ordner `electronics` und `mechanical` aufgeklappt, `documentation` und `assets` zugeklappt, den leeren Ordner `prints` mit „0 files“. Unter den Ordnern steht, wie „Not placed“ im Strukturbaum, eine Gruppe „Web links“ mit FILE-009. Ausgewählt ist FILE-007 `mainboard-schematic.pdf`; dafür ist `documentation` doch aufgeklappt, wenn der Platz reicht, sonst `electronics` zu.
- **Rechte Leiste (Inspector)** für FILE-007: Kopf mit Symbol, Kennung, „More actions“; Titel `mainboard-schematic.pdf`. Abschnitt „Properties“: Kind „File“, Path `files/documentation/mainboard-schematic.pdf`, Size „640 kB“ (alle drei schreibgeschützt, mit dem Schloss), Description leer („Add description“). Abschnitt „Preview“ (neu): die erste Seite der PDF-Datei als Bild in der Breite der Leiste (in der Skizze eine helle Seite mit angedeutetem Schaltplan aus Linien, keine echte Datei), darunter eine Zeile mit „Page 1 of 3“, zwei Schaltflächen nur mit Symbol (vorige, nächste Seite) und rechts den Schaltflächen „Open file“ (normal) und „Show in Finder“ (unauffällig). Abschnitt „Links“ mit der Gruppe „Used by“: Mainboard, am Zeilenende zurückgenommen „Export“; eine Anforderung des Beispielprojekts, am Zeilenende „Document“. Abschnitt „Notes“ zugeklappt.
- **Prüfleiste:** zugeklappt, mit dem Zähler „2 warnings“.

**Neu gegenüber den Mustern:** der Bereich „Files“ in der Navigation mit drei Ansichten; die Zeile eines Ordners und einer Datei im Baum mit Größe und Zustand; die drei Zustände „Missing“, „Unclear“, „Not added“; der Abschnitt „Preview“ im Inspector; „Add files“ als Aktion der Ansicht.

Konzept dazu: „Die Dateiansicht der Anwendung ist der Ort für alle Projektdateien, weil die Arbeitskopie versteckt liegt.“ „Der Nutzer legt eigene Ordner an und sortiert frei um.“ „Bilder, PDF, Text und 3D-Modelle haben eine Vorschau.“ „Ein Doppelklick öffnet die Datei im zugehörigen Programm.“

## Skizze 2: Drei Dialoge zu Dateien

Dateien `02-dateien-dialoge`. Regeln: `docs/design.md`, Abschnitte 8.5 (Einfachauswahl), 8.12 (Dialog), 15.3 (Löschen eines Elements, Sicherungskopie einspielen); Muster `muster/06-meldungen.html#dialog`.

Kein ganzes Fenster: die drei Dialoge nebeneinander auf der Abdunklung, wie die Musterseite sie zeigt, jeder mit einer kleinen deutschen Überschrift darüber (außerhalb des Dialogs), damit der Nutzer weiß, wann er erscheint.

1. **„Wenn du einen Ordner hineinziehst“** (Formular, Breite `size.dialog.width-md`). Titel: „Add the folder “case-exports”?“. Darunter die Liste der Tatsachen (`.fact-list`): „14 files, 38.2 MB“ und „2 files are left out: system and temporary files“. Dann die Einfachauswahl: „Keep the folder“ (darunter: „The files go to files/case-exports.“), vorgewählt; „Sort the files by type“ (darunter: „9 go to mechanical, 3 to documentation, 2 to assets.“). Darunter der Satz: „The files are copied. The originals stay where they are.“ Schaltflächen: „Cancel“ und die Hauptschaltfläche „Add 14 files“.
2. **„Wenn die Anwendung eine Datei nicht sicher wiedererkennt“** (Rückfrage mit Einfachauswahl, Breite `size.dialog.width-md`). Titel: „Which file is “battery-holder.step”?“. Satz: „FILE-006 is no longer at files/mechanical/battery-holder.step. One of these files could be it:“. Einfachauswahl, nichts vorgewählt: `battery-holder-v2.step` (darunter: „files/mechanical · 1.2 MB · changed content“); `holder.step` (darunter: „files/mechanical/old · 1.1 MB · same content“); „None of these“ (darunter: „FILE-006 stays in the project and is marked as missing.“). Schaltflächen: „Cancel“ und die Hauptschaltfläche „Use this file“, deaktiviert, solange nichts gewählt ist.
3. **„Wenn du eine Datei löschst“** (Rückfrage, Breite `size.dialog.width-sm`). Titel: „Delete “case-back.step”?“. Satz: „The file moves to the trash of your computer.“ Dann „This also affects:“ und die Liste „1 link“. Dann: „You can get the file back from the trash.“ Schaltflächen: „Cancel“ und die gefährliche Schaltfläche „Delete file“ (rot).

**Neu gegenüber den Mustern:** nur der Inhalt. Die Form (Titel, Liste der Folgen, Einfachauswahl mit Erklärung, Schaltflächen) ist die der freigegebenen Dialoge.

Konzept dazu: „Automatische Wiedererkennung bei gleichem Hash, Rückfrage im Zweifelsfall.“ „Einen ganzen Ordner mit vielen Dateien auf einmal aufnehmen“ (mit Vorschau und Gesamtgröße). „Die Anwendung schlägt je Dateityp einen der Standardordner vor: electronics, mechanical, documentation, tests, assets.“

## Skizze 3: Dateien am Element und im Systemgraph

Dateien `03-dateien-am-element`. Regeln: `docs/design.md`, Abschnitte 9.9 (Ebenen), 9.11 (Kopfzeile der Graph-Ansicht), 11.2 (Abschnitte der Module), 11.5 (Verknüpfungen); Muster `muster/03-systemgraph.html#ebenen`, `muster/05-inspector.html#verknuepfungen`.

Zeigt das ganze Fenster mit dem Reiter „System graph“:

- **Kopfzeile der Graph-Ansicht** wie im Muster, bei „Layers“ jetzt drei Schaltflächen: „Functions“ (aus), „Requirements“ (aus), **„Files“ (eingeschaltet)**.
- **Zeichenfläche:** das Gerät mit seinen Kästen wie in der Skizze `docs/skizzen/v0.1a/` oder im Muster, vereinfacht (Mainboard zugeklappt genügt). Rechts vom Gerät die Knoten der Ebene „Files“, einzeilig wie die Knoten der Ebenen „Functions“ und „Requirements“ (Symbol, Kennung, Dateiname; `graph.node.layer-width` × `graph.node.layer-height`; Fläche `color.graph.layer-node`), untereinander. Gepunktete Linien mit Pfeil führen vom Element zur Datei. Sind „Requirements“ und „Files“ zugleich an, stehen die Dateien in einer eigenen Spalte rechts neben den Anforderungen; das zeigt die Skizze nicht, es steht nur in deiner Antwort.
- **Ausgewählt** ist das Gehäuse-Element. **Rechte Leiste (Inspector):** Kopf und „Properties“ (zugeklappt, damit Platz bleibt), „Links“ (zugeklappt), dann die Abschnitte der Module: „Requirements“ (zugeklappt) und **„Files“ (neu, aufgeklappt)**, dann „Notes“ (zugeklappt). Im Abschnitt „Files“: im Kopf das Pluszeichen (Tooltip „Add file“); je Datei eine Zeile wie eine Verknüpfung: Objekt-Verweis, am Zeilenende zurückgenommen die Rolle („Original“, „Export“, „Document“). Zeig FILE-004, FILE-005 und FILE-009. Die Zeile von FILE-004 ist aufgeklappt (wie eine Verknüpfung mit eigenen Feldern, auf `color.state.selected-inactive`): darunter das Feld „Role“ als Auswahl mit dem Wert „Original“ und eine kleine Vorschau; weil es für STEP-Dateien keine Vorschau gibt, steht dort zurückgenommen „No preview for this file type“ und die Schaltfläche „Open file“.

**Neu gegenüber den Mustern:** die Ebene „Files“ im Systemgraph und ihr Platz rechts vom Gerät; der Abschnitt „Files“ am Element mit der Rolle am Zeilenende und der aufgeklappten Zeile mit Vorschau.

Konzept dazu: „Eine Datei wird in die Anwendung gezogen. Auf ein Element gezogen, ist sie sofort damit verknüpft.“ „Jede Verknüpfung hat eine Rolle: Original, Export oder Dokument.“ „Ebenen für Anforderungen, Dateien, Funktionen und Aufgaben sind einzeln einblendbar.“ „Verknüpfte Dateien zeigen eine Vorschau und öffnen per Doppelklick im zugehörigen Programm.“

## Deine Antwort

Wie in deiner Agenten-Datei: die Pfade, je Skizze drei Sätze, „Offen“ (was du selbst festlegen musstest, auch jedes Symbol, das es unter dem vorgeschlagenen Namen nicht gab), je Skizze ein bis drei Fragen an den Nutzer. Dazu ein Satz je Skizze, was unter Windows anders ist. Höchstens 40 Zeilen für alle drei Skizzen.
