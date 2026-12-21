# Stand der Design-Runde

Zuletzt geändert: 21.12.2026, 21:45 UTC
Schritt: 5 und 6 – im Repository ist alles eingetragen; im Konzept-Dokument stehen das Gerüst des Abschnitts „Designkonzept“, die Entscheidungen Nr. 75 bis 86, die Tabelle „Stand“ und „Noch offen im Konzept“. Drei Agenten füllen die Teile 2 bis 37 des Abschnitts
Als Nächstes: (1) Berichte der drei Agenten abwarten; das Dokument als Markdown exportieren und den Abschnitt „Designkonzept“ mit `docs/design.md` vergleichen; Fehlendes nachtragen (Tabelle „Eintragen ins Konzept-Dokument“ unten). (2) Den Nutzer um sein Ja zum Zusammenführen in den Hauptzweig bitten. (3) Zusammenführen: Der Hauptzweig ist seit dem Abzweigen weitergegangen (Commit `caca405`, Änderungs-Sitzungen: `CLAUDE.md` und `docs/arbeitsweise/aenderungen/`), ohne Überschneidung mit den Dateien der Design-Runde. Zuerst den lokalen Hauptzweig auf `origin/main` bringen, dann `git merge --no-ff design`, dann `PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main`. (4) Danach in der Tabelle „Stand“ des Dokuments und in `docs/STATUS.md` den Zusatz „wartet auf das Ja“ berichtigen, oben „Schritt: abgeschlossen, vom Nutzer freigegeben am …“ eintragen und die Schlussnachricht schreiben.

Diese Datei führt die Design-Sitzung auf dem Zweig `design`. Wer nach einer Unterbrechung fortsetzt, liest sie zuerst und macht beim ersten offenen Punkt weiter.

## Wie die Sitzung arbeitet

- Gelesen am 21.12.2026: das Konzept-Dokument (Revision 425, Export als Markdown, bis zur Zeile „Beziehungen laut Konzept“), die drei Schaubilder und die Dateien aus der Startanweisung.
- Der Zweig `design` ist vom Hauptzweig abgezweigt (Commit `92bfe95`).
- Entwürfe lagen bis zum 21.12.2026 in `docs/design/entwurf/`. Der Ordner ist gelöscht: Die Musterseiten liegen in `docs/design/muster/`, das Beispielbild der gewählten Richtung als `muster/00-richtung.html`, die Prüfung von Schrift und Symbolen in `docs/architecture/07-pakete.md`, Abschnitt 7, die Prüfung der Bausteine in `docs/design.md`, „Hinweise für den Bau“. Die zwei verworfenen Richtungen sind nicht aufbewahrt.
- Jede Seite, die der Nutzer sieht, wird als private Seite in der Claude-App veröffentlicht. Die Adresse steht unten in der Tabelle „Gezeigte Seiten“.
- Jede Seite sieht sich die Sitzung vorher selbst als Bild an, hell und dunkel (Chromium über Playwright auf dem Rechner der Sitzung; Aufruf mit `require('playwright')` in einer `.cjs`-Datei, ein `import` findet das Paket dort nicht).
- Geprüft am 21.12.2026: Lesen im Repository, Schreiben und Hochladen auf dem Zweig `design`, Anlegen einer privaten Seite in der Claude-App und das Bild der Seite auf dem Rechner der Sitzung funktionieren.
- Der Rahmen jeder gezeigten Seite steht in `docs/design/muster/seite.css` und `seite.js`: Breite Proben werden so verkleinert, dass sie ohne Rollen ganz zu sehen sind; ein Knopf zeigt die Originalgröße, ein zweiter schaltet Hell und Dunkel um, ein dritter nimmt die Farbe weg.

## Antworten des Nutzers

**Schritt 1, beantwortet am 21.12.2026.** Wortlaut des Nutzers:

> ich hab keine programme bei denen ich sage so möchte ich es haben. ich weiß nur ich möchte nicht dass es nach "ai slop" aussieht. keine übermäßigen spielerein, einheitliches simples design und farb konzept. ich hab nen 27zoll monitor an den mac angeschlossen auflösung full hd. ich schau mir eig nur am mac bilder an.

Was daraus folgt (Auslegung der Sitzung, nicht Wortlaut des Nutzers):

- Kein Vorbild-Programm. Die drei Richtungen müssen deshalb für sich stehen und sich klar unterscheiden.
- „Kein AI-Slop“: keine Farbverläufe, kein Glas-Effekt, keine weichen Schatten-Karten, keine Emojis als Symbole, kein Violett-Indigo als Standardakzent, nichts Dekoratives ohne Aufgabe.
- Ein einheitliches, einfaches Design- und Farbkonzept: wenige Farben, jede mit fester Bedeutung.
- Bildschirm am Mac: 27 Zoll, Full HD (1920 × 1080). Das sind rund 82 Bildpunkte je Zoll, also keine hochauflösende Anzeige: Ein Bildpunkt der Seite ist ein Bildpunkt des Bildschirms. Folgen: keine Linien unter 1 Bildpunkt, keine dünnen Schriftschnitte, Schrift wirkt körperlich groß, hohe Dichte ist gut lesbar. Das Fenster der Anwendung ist dort höchstens rund 1920 × 1050 groß.
- Der Nutzer sieht sich die Bilder am Mac an. Zum Bildschirm des Windows-PCs hat er nichts gesagt; das wird gefragt, wenn es um die Seite geht, die er an beiden Rechnern ansehen soll (Regel für Mac und Windows).

**Schritt 5, Antwort am 21.12.2026.** Auf „Teil 1 von 5“ fragte der Nutzer zuerst: „was ist denn teil 1?“ Nach der Erklärung, im Wortlaut:

> Muster 1 sieht gut aus am Mac. Ich werde mich am PC auch öffnen. Das wird der gleiche Bildschirm sein. Ich meine, die Festlegungen, die haben wir ja schon alle besprochen. Also ich will jetzt nicht jede Feststellung, die wir gerade besprochen haben, nochmal durchgehen. Soll nicht scheiße.

Was daraus folgt (Auslegung der Sitzung):

- Teil 1 ist angenommen. Die Teile 2 bis 5 zeigt die Sitzung nicht einzeln; sie trägt das Ergebnis ein und nennt dem Nutzer am Ende kurz, was sie selbst festgelegt hat.
- Der Windows-PC hängt am selben Bildschirm (27 Zoll, Full HD). Eine eigene Regel für einen zweiten Bildschirm ist nicht nötig.
- Muster 1 sieht am Mac gut aus. Am Windows-PC will der Nutzer die Seite noch öffnen; eine Rückmeldung dazu steht aus und hält nichts auf.

## So entstehen die Musterseiten

| Datei | Inhalt |
| --- | --- |
| `docs/design/tokens/base.tokens.json`, `light.tokens.json`, `dark.tokens.json` | Die benannten Werte der Richtung A. Quelle |
| `docs/design/tokens/build-css.mjs` | Erzeugt `tokens.css`. Aufruf: `node build-css.mjs` |
| `docs/design/tokens/kontrast.mjs` | Misst die Farbpaare, die vorkommen. `node kontrast.mjs --strict` bricht ab, wenn ein Paar sein Ziel verfehlt. Bei jedem neuen Baustein die Liste `PAIRS` ergänzen |
| `docs/design/muster/bausteine.css` | Die Bausteine als CSS, nur mit benannten Werten. Wächst mit jeder Gruppe |
| `docs/design/muster/seite.css`, `seite.js` | Rahmen einer Musterseite: Kopf, Hell und Dunkel, „Ohne Farbe“, Verkleinern breiter Proben |
| `docs/design/muster/symbole.json` | Bedeutung → Name im Symbolsatz Carbon Icons |
| `docs/design/muster/werkzeug/bauen.mjs` | `symbole <node_modules>` setzt die Symbole in jede Seite ein. `ansehen <seite> <ziel>` schreibt eine Fassung in einer Datei; diese wird als private Seite in der Claude-App angelegt |
| `docs/design/muster/werkzeug/bild.cjs` | Macht Bilder einer Seite, hell und dunkel, in Stücken. Aufruf: `node bild.cjs <fassung-zum-ansehen.html> <ziel-vorsilbe> <node_modules>` |
| `docs/design/muster/01-fenster.html`, `02-bedienelemente.html`, `03-systemgraph.html`, `04-tabelle.html`, `05-inspector.html`, `06-meldungen.html`, `07-zustaende.html` | Gruppen 1 bis 7. Die Seiten wurden mit Wegwerf-Skripten erzeugt und werden ab jetzt von Hand geändert |

Pakete für das Werkzeug und die eigenen Bilder (nicht im Repository): `npm install @carbon/icons @ibm/plex-sans@2.0.0 @ibm/plex-mono@2.5.0` mit `IBM_TELEMETRY_DISABLED=true` und `--ignore-scripts`. Beim eigenen Bild liefert Playwright die Schriftdateien aus diesem Ordner statt aus dem Netz.

Geprüft an der Quelle am 21.12.2026 (zwei Agenten ohne Vorwissen): Lizenz und Pflege von Schrift und Symbolen, jetzt in `docs/architecture/07-pakete.md`, Abschnitt 7; die Annahmen über die Bausteine, jetzt in `docs/design.md`, „Hinweise für den Bau“.

## Was für die Gruppen 4 bis 7 vorgesehen ist

Absichten der Sitzung, noch nicht gebaut und dem Nutzer noch nicht gezeigt. Sie stehen hier, damit sie eine Unterbrechung überstehen.

**Gruppe 4, Tabelle und Strukturbaum** (`04-tabelle.html`):

- Tabelle aus Zeilen fester Höhe 26, Kopf 28 (`size.table.*`). Kopf auf `color.surface.header`, Schrift `text.table-header`, zurückgenommen. Nur waagrechte Trennlinien (`color.border.subtle`), keine senkrechten. Zelle mit Innenabstand `space.4`. Kein Kästchen je Zeile.
- Zustände der Zeile: Zeiger darüber (`color.state.hover`), ausgewählt (`color.state.selected` und 2 breite blaue Kante links), ausgewählt ohne Fokus (`color.state.selected-inactive`). Zelle mit Fokus: 2 breiter Ring innen. Zelle wird bearbeitet: Eingabe füllt die Zelle, blauer Ring. Fehler in der Zelle: roter Ring und Meldung darunter.
- Sortierung: Pfeil neben dem Namen der Spalte. Filter: Zeile mit Filter-Marken („Status is Draft“, mit Kreuz) über der Tabelle und „Add filter“; der Filter wird in einem Popover gebaut (Feld, Bedingung `is`, `is not`, `contains`, `is empty`, `is not empty`, Wert). Gruppierung: Zeile der Gruppe mit Pfeil, Wert und Anzahl, getönt.
- Spalten: Popover „Columns“ mit Kästchen und Ziehgriff; Breite ändern am rechten Rand des Kopfs (Linie wird blau wie bei den Leisten).
- Anlegen: letzte Zeile „New element“ mit Plus, zurückgenommen; Tippen beginnt den Titel. Dazu ein Knopf rechts in der Kopfzeile der Ansicht.
- Darstellung je Datentyp: Text gekürzt mit Auslassung; Auswahl als Text, Status als Statusanzeige; Mehrfachauswahl als Etiketten; Zahl rechtsbündig; Größe mit Einheit rechtsbündig, Einheit zurückgenommen; Verweis als Objekt-Verweis, weitere als „+2“; Markdown als erste Zeile ohne Zeichen; leer bleibt leer.
- Gespeicherte Ansicht: Knopf mit Namen und Pfeil links in der Kopfzeile; Menü mit den Ansichten (Haken an der aktuellen), „New view“, „Rename“, „Delete“. Änderungen an Spalten, Filter und Sortierung gelten sofort für die Ansicht, es gibt kein „Speichern“.
- Strukturbaum: Zeile 26, Einzug 16 je Ebene, Pfeil zum Auf- und Zuklappen, dann Objekt-Verweis. Umhängen durch Ziehen: Ziel-Zeile gestrichelt blau umrandet und getönt (wie das Ziel im Graph), die gezogene Zeile blass.

**Gruppe 5, Inspector** (`05-inspector.html`): Kopf mit Symbol des Typs, Kennung, Titel in `text.object-title`, rechts ein Menü-Knopf. Abschnitte mit auf- und zuklappbarem Kopf (28, Pfeil, Titel halbfett, Anzahl zurückgenommen) in der Reihenfolge Properties, Links (gruppiert nach Beziehung und Richtung), Abschnitte der Module (etwa Requirements am Element), Notes. Zeile eines Felds: Beschriftung links (zurückgenommen), Wert rechts; der Wert sieht aus wie Text und wird beim Anklicken zum Feld. Feld je Datentyp aus Gruppe 2. Fehlerhaftes Feld: roter Rahmen, darunter der Wortlaut in `text.code` und „Replace“ oder „Clear“. Verknüpfungen: Zeile mit Objekt-Verweis, Kreuz zum Entfernen unter dem Zeiger, „Add“ je Gruppe öffnet die Objektauswahl (Suchfeld und Liste nur erlaubter Ziele); am Ende einer Schnittstelle zusätzlich „Port“ und „Role“; „2 hidden“ für ausgeblendete Module. Notizen: Liste mit Datum und erster Zeile, darunter „Add note“. Nichts gewählt: leerer Zustand. Mehrere gewählt: Anzahl und gemeinsame Aktionen. Markdown-Darstellung und Texteditor (CodeMirror) mit den benannten Werten.

**Gruppe 6, Prüfleiste, Meldungen, Dialoge, Befehle** (`06-meldungen.html`): Zeile eines Befunds (Zeichen und Wort der Stufe, Objekt-Verweis, Text, „Show“). Meldung, die verschwindet (unten rechts, mit „Undo“ wo möglich), Hinweisband (bleibt, in den Arten Hinweis, Warnung, Problem). Dialoge: Bestätigung, „Create project“ (Name, Beschreibung, Module als Kästchen), Löschen mit Vorschau („10 child elements, 64 links, 11 interfaces“ und die Wahl „Delete children too“ oder „Move children up“), Projekt entfernen, Sicherungskopie einspielen. Knöpfe im Dialog rechts, die Hauptaktion ganz rechts, auf Mac und Windows gleich. Befehlspalette (Eingabe, Gruppen, Eintrag mit Kürzel, „No results“), Suche mit Treffern als Objekt-Verweis, Kontextmenü (Open, Link to…, Show in graph). Liste der Projekte (Zeile mit Name, Ort, letzter Änderung; „Can't open“ mit Grund und „Restore backup“; leere Liste). Leere Zustände und Fehlerbilder der Stufe aus `festlegungen.md`, N2 und N3.

**Gruppe 7, Zustände und Namen** (`07-zustaende.html`): die ganze Zustands-Tabelle (L1 bis L11) mit Farbe, Zeichen, Merkmal ohne Farbe und englischem Text; Probe über den Knopf „Ohne Farbe“. Karte im Board und Balken der Zeitachse als Muster. Englische Namen: Bereiche, Typen, Felder, Beziehungen in beiden Richtungen, Aktionen, Begriffe aus der Tabelle „Begriffe in diesem Dokument“. Dabei fragt die Sitzung den Nutzer nach den Namen der Bereiche und der Begriffe (Sichern, Version und so weiter).

**Zeichen, die schon feststehen** (`muster/symbole.json`): in Ordnung = Kreis mit Haken; zu prüfen = Raute mit Fragezeichen; Warnung = Dreieck; Problem = gefüllter Kreis mit Kreuz; Hinweis = Kreis mit i; Entwurf = gestrichelter Kreis; freigegeben = Haken ohne Kreis; nicht eingeordnet = Raute mit Strich.

**Danach:** Schritt 4 (Regeln ableiten, Tastenkürzel, Menü, neun Fragen, Kontrast-Tabelle), Schritt 5 (dem Nutzer in Teilen zeigen, dann ins Konzept-Dokument und nach `docs/design.md` schreiben, `07-pakete.md` ergänzen, `entwurf/` löschen), Schritt 6 (Prüfung durch einen Agenten ohne Vorwissen, Tabelle „Stand“, `docs/STATUS.md`, nach dem Ja des Nutzers in den Hauptzweig zusammenführen). Die Seite, die der Nutzer an Mac und Windows ansehen soll, und die Frage nach dem Bildschirm des Windows-PCs stehen noch aus.

## Schritt 5: Teile, in denen der Nutzer das Ergebnis sieht

| Teil | Inhalt (Abschnitte in `docs/design.md`) | Stand |
| --- | --- | --- |
| 1 von 5 | Leitlinie und Grundlagen: Fenster, eine Dichte, Vergrößerung, Hell und Dunkel, Mac und Windows, Menü (1, 2). Dazu die Frage nach dem Bildschirm des Windows-PCs und die Bitte, eine Seite an beiden Rechnern anzusehen | gezeigt und angenommen am 21.12.2026 |
| 2 von 5 | Farben mit Nachweis des Kontrasts, Schrift, Abstände und Maße, Symbole (3 bis 6) | nicht einzeln gezeigt, auf Wunsch des Nutzers vom 21.12.2026 |
| 3 von 5 | Aufbau eines Bildschirms und die Bausteine: Fenster, Bausteine, Systemgraph, Tabelle, Inspector, Prüfleiste, Zustände (7 bis 13) | nicht einzeln gezeigt, auf Wunsch des Nutzers vom 21.12.2026 |
| 4 von 5 | Tastatur und Kürzel, Meldungen und Fehler, Bewegung (14 bis 16) | nicht einzeln gezeigt, auf Wunsch des Nutzers vom 21.12.2026 |
| 5 von 5 | Englische Bezeichnungen, Lizenzen, die neun Antworten, Verschoben (17 bis 20) | nicht einzeln gezeigt, auf Wunsch des Nutzers vom 21.12.2026 |

## Eintragen ins Konzept-Dokument

Das Dokument: https://claude.ai/artifact/KXpGQxxjer7CjJpM3kncBo (Kennung `9611f001-f51c-452c-8c8c-9bc1577c6fd6`). Eingetragen wird direkt, nicht als Vorschlag. Quelle ist `docs/design.md`; die Abschnitte dort heißen im Dokument gleich.

| Was | Stand |
| --- | --- |
| Abschnitt „Gestaltung“ durch „Designkonzept“ ersetzen, mit den Unterabschnitten 1 bis 21 | begonnen am 21.12.2026 (Revision 427): „Gestaltung“ ist ersetzt durch „## Designkonzept“ mit Einleitung und 37 Platzhaltern („Designkonzept, Teil n von 37: …“); Teil 1 ist gefüllt. Jeder Platzhalter wird durch den im Platzhalter genannten Abschnitt aus `docs/design.md` ersetzt, wörtlich, Überschriften eine Stufe tiefer (`##` wird `###`), ohne die Zeilen `<!-- ERZEUGT … -->`. Kennung des Platzhalters n: `mv1t47gc0q3.` gefolgt von 245451 + n. Drei Agenten füllen die Teile 2 bis 37; danach vergleicht die Sitzung den Export des Dokuments mit `docs/design.md` |
| Neue Zeilen in der Tabelle „Entscheidungen“ | erledigt am 21.12.2026 (Revision 437): Nr. 75 bis 86. Die Nummern 73 und 74 hatte inzwischen eine andere Sitzung vergeben (Änderungs-Sitzungen, Updates von Hand) |
| Tabelle „Stand“: Zeile „Design-Sitzung“ | erledigt am 21.12.2026 (Revision 444), mit dem Zusatz, dass das Zusammenführen in den Hauptzweig auf das Ja des Nutzers wartet; der Zusatz wird nach dem Zusammenführen berichtigt. In der Zeile „Konzept“ steht jetzt „Offen ist der Name“ |
| „Noch offen im Konzept“: das Design streichen | erledigt am 21.12.2026 (Revision 444) |

## Was die Sitzung in Schritt 4 selbst festgelegt hat

Abgeleitet aus den freigegebenen Mustern. Der Nutzer sieht es in Schritt 5.

| Punkt | Festlegung |
| --- | --- |
| A3 | Eine feste Dichte, keine Umschaltung |
| A4 | Die Anwendung folgt der Vergrößerung des Systems. Dazu eine eigene Einstellung „Interface size“ (90, 100, 110, 125, 150 %), ohne Kürzel |
| A5 | „Theme“: System (Vorgabe), Light, Dark; in „Settings“, im Menü „View“ und in der Befehlspalette; gilt für den Rechner |
| A8 | Menüs: Platform (nur Mac), File, Edit, View, Go, Window (nur Mac), Help. Unter Windows als Untermenüs des Menü-Knopfs |
| M4 | Bereiche auf `⌘1` bis `⌘9` nach ihrer Stelle in der Navigation. `↵` heißt „Open“ (im Inspector zeigen) in Graph, Baum, Suche und Prüfleiste; in einer Tabellenzelle beginnt `↵` das Bearbeiten, wie am Muster der Gruppe 4 freigegeben. `⌘+`, `⌘−`, `⌘0` zoomen den Graph. Keine Kürzel aus Ctrl+Alt |
| Q1 | Amerikanisches Englisch; nur das erste Wort groß; keine Auslassungspunkte an Schaltflächen; „Delete“ für alles, was aus dem Projekt verschwindet, „Remove“ für etwas, das nur aus einer Liste genommen wird; Datum als `2026-12-19`; Punkt als Dezimalzeichen, bei der Eingabe gilt auch das Komma |
| N1 | Eine Meldung gibt es nur, wenn man das Ergebnis einer Aktion nicht ohnehin sieht |
| Kontextmenü | „Open“ zeigt das Objekt im Inspector und setzt den Fokus dorthin; zeigt die aktive Ansicht das Objekt nicht, öffnet die Tabelle seines Typs |
| O2 | Bewegt wird nur die Deckkraft (Menü, Dialog, Meldung) und die Größe von Leisten und Abschnitten. Im Graph gleitet nur der Ausschnitt, wenn die Ansicht zu einem Objekt springt |
| H19 | Rückfall in vier Stufen; Rahmen, Titel, Zustand und Strichart fallen nie weg |
| Neue benannte Werte | `size.workspace.min-width` (480), `size.form.max-width` (640), `motion.delay.tooltip` (500 ms), `motion.delay.waiting` (1000 ms) |
| Werkzeug | `tokens/build-doc.mjs` schreibt die Tabellen der Werte und den Nachweis des Kontrasts nach `docs/design.md`; `--check` meldet, wenn sie veraltet sind |

Kleine Berichtigungen an freigegebenen Musterseiten, damit sie zu den Regeln passen (nur Beispieltexte, kein Aussehen): in `06-meldungen.html` „System graph ⌘2“ statt „⌘1“, „Can’t undo“ mit typografischem Apostroph, „Delete this view?“ und „Delete view“ statt „Remove …“; in `05-inspector.html` die Überschrift „Verified by“ statt „Has note“ bei den ausgeblendeten Objekten und der Tooltip „Delete link“; dazu die zusätzlichen Anker `#objekt-verweis`, `#warten`, `#ansicht`, `#auswahl`, `#suche`. Die privaten Seiten der Gruppen 5 und 6 sind auf diesem Stand (21.12.2026).

Die Sitzung hat `docs/design.md` danach Bild für Bild mit den Musterseiten 1, 3, 4, 5 und 6 verglichen und die Regeln dort berichtigt, wo sie vom freigegebenen Muster abwichen (Kreuz im Dialog, Reihenfolge im Menü beim Verbinden, Lage von „Group“, „Columns“ und der Filter-Marken in der Kopfzeile, `↵` in der Tabellenzelle, leere Gruppen der Verknüpfungen, Feld „Write a note“, Schalter „Total value“). Es gilt das freigegebene Muster.

**Prüfung durch einen Agenten ohne Vorwissen (Vorlauf zu Schritt 6), 21.12.2026.** Frage: Lassen sich AP4 und AP7 bis AP11 mit `docs/design.md` und `docs/design/` bauen, ohne dass zum Aussehen oder zu den englischen Bezeichnungen eine Frage offen bleibt? Urteil: ja, bis auf rund ein Dutzend Stellen, an denen der Bau raten müsste. 25 Befunde; die Sitzung hat jeden an der Quelle nachgeprüft. Alle trafen zu oder waren vertretbar; behoben in `docs/design.md`:

| Befund | Was geändert wurde |
| --- | --- |
| 1 Angaben der Projektliste fehlen im Protokoll | 7.7: Hinweis und Regel „entfällt, bis der Aufruf sie liefert“; an die leitende Sitzung gemeldet (Auffälligkeit 9) |
| 2 `F2` in der Tabelle doppelt | 14.4: in der Tabelle bearbeitet `F2` die Zelle; „Rename“ bearbeitet die Zelle des Titels |
| 3 `⇥` und Pfeile im Graph | 14.2, 14.4: Ausnahme für den Graph; Leertaste wählt, `↵` öffnet |
| 4 „Settings“ ohne offenes Projekt | 7.7: Zeile der Reiter bleibt, „Projects“ lässt sich nicht schließen |
| 5 „2 hidden“ in Tabelle und Graph | 10.1, 13, 9.4 |
| 6 Kalender ohne Muster | 8.3, 11.4: Eingabe als Text; Kalender verschoben (20) |
| 7 Suche in der Ansicht | 8.19, 2.7, 14.4, 17.6 |
| 8 Inspector für eine Verknüpfung | neu 11.7 |
| 9 Felder ohne Text | 17.4: Variants, Origin, Metrics, Scope, Positions, Object type |
| 10 Anlässe der Sicherungskopien | 15.3, 17.4 |
| 11 Einstellungs-Seiten | 7.6: Tabelle mit Abschnitten, Bedienelementen und Sätzen |
| 12 Diagnosedatei aus dem Menü | 15.3: kleiner Dialog |
| 13 Abschnitt „Requirements“ am Element | 11.2; Muster 05: „Links 9“ statt 10 |
| 14 Spalten der Vorgabe | 10.1; Spalte „Interfaces“ aus der Vorgabe genommen (Auffälligkeit 10) |
| 15 Wo „Not placed“ und „Incomplete“ stehen | 11.1, 13 |
| 16 Gruppe „Create“ | 8.18, 17.6; „Show all n“ gestrichen |
| 17 Texte nur in den Mustern | 17.6 (Tooltips); Muster 02: Popover „New view“ mit „Create view“ statt „Save view“; Muster 03: Tooltip „Zoom to fit“ |
| 18 Abstand Symbol zu Text | 5.1, 6.1: `space.4` in Menü, Navigation, Befehlspalette, Meldung, Hinweisband |
| 19, 20 Schreibregeln gegen Muster | 17.1: Feldname in Anführungszeichen; Lesart auf einer Linie klein |
| 21 Anlegen im Graph, Linien der Ebenen | 7.9 Regel 4, 9.9 |
| 22 Fehlende Fehlertexte | 15.3, 15.4; Regel „Can’t ‹Aktion›: ‹Grund›.“ |
| 23 Symbole späterer Typen (E4) | `symbole.json`, 6.2: Artefakt, Testlauf, Aufgabe, Phase review, Issue, Risiko, Entscheidung, Logeintrag, Teil, Baseline |
| 24 Kürzel | 14.4: Tasten für Plus und Minus; Anmerkung zu `⌘G` |
| 25 Zustände | Befund „fehlerhaftes Feld“ jetzt Stufe „Problem“ wie im Inspector (15.4) |

Nicht geprüft hat der Agent: das Aussehen am Bildschirm (das hat die Sitzung selbst getan), das Konzept-Dokument, Lizenzen an der Quelle.

## Was die Sitzung in Gruppe 3 selbst festgelegt hat

Vorgeschlagen und an den Mustern gezeigt; gilt, wenn der Nutzer nicht widerspricht.

| Punkt | Festlegung |
| --- | --- |
| H1 Kasten | 180 × 56. Zeile 1: Titel, Menge als „×2“ (nur über 1), Zeichen des Zustands. Zeile 2: Symbol, Kennung, Etikett, spätere Markierungen. Fachgebiete und Phase stehen nicht im Kasten |
| H2 Subsystem | Aufgeklappt: Rahmen mit Kopfzeile 28; Pfeil zum Zuklappen links, dann Kennung, Titel, rechts die Zahl der Unterelemente; gezogen wird an der Kopfzeile. Zugeklappt: so groß wie ein Kasten, Pfeil links, zweite Kontur dahinter |
| H3 Kleine Zoomstufe | Unter 0,5: nur Rahmen, Titel in 22 (zwei Zeilen), Zustand als 10 breite Kante mit getönter Fläche; „in Ordnung“ ohne Farbe. Beschriftungen der Linien entfallen |
| H4 Linien | Eine Farbe, rechtwinklig, feste Anschlussseiten. Art der Schnittstelle über die Strichart: Daten dünn, elektrisch gestrichelt, Energie dick (3), mechanisch Strich-Punkt. Andere Beziehungen gepunktet mit Pfeil zum Ziel, „relates to“ ohne Pfeil; ihr Name erscheint unter dem Zeiger und bei Auswahl |
| H5 Zusammengefasste Linie | Doppellinie (7 breit, heller Kern 5) mit Zahl im Kästchen, auch wenn nur eine Verknüpfung dahintersteckt. Klick öffnet ein Popover mit der Liste; Knopf zum Aufklappen |
| H6 Knotenpunkt | Gefüllter Punkt (9), eine Linie je Ende, Kennung und Titel daneben |
| H7 Verbinden | Anschlusspunkte (7, quadratisch) nur unter dem Zeiger. Linie am Zeiger blau gestrichelt. Nach dem Loslassen ein Menü mit den erlaubten Beziehungen |
| H8 Auswahl | Blauer Rahmen in doppelter Stärke, blau getönte Fläche. Auswahlrahmen mit Umschalttaste |
| H9 Ebenen | Funktionen links, Anforderungen rechts vom Gerät; einzeilig (240 × 26), grau getönt, mit Symbol des Typs |
| H10 Nicht eingeordnet | Gestrichelter Rahmen, Raute mit Strich, Text „Not placed“ an der Stelle des Etiketts |
| H11 Zustand | „In Ordnung“: nur Zeichen (Kreis mit Haken). „Zu prüfen“: Kante links und Raute mit Fragezeichen. „Problem“: Kante links und gefüllter Kreis mit Kreuz |
| H12 Spätere Markierungen | Kleine Zeichen rechts in Zeile 2: „AI“ im Rahmen, Dokument mit Pfeil und Schloss, Verzweigung |
| H13 Kopfzeile | Gespeicherte Ansicht, Ebenen, Filter, rechts Suche, Anordnen, Zoom, „alles zeigen“. Keine Übersichtskarte |
| H15 Suche | Nicht-Treffer mit 35 % Deckkraft; aktueller Treffer mit blauem Rahmen in Abstand |
| H16 Anordnen | Wartezeichen mit „Cancel“ an der Stelle des Knopfs; danach Hinweisband „not saved yet“ mit „Keep arrangement“ und „Revert“; Abbruch nach 5 Sekunden mit Hinweisband |
| H17 Bewegung | Kein Übergang beim Auf- und Zuklappen, keine bewegten Linien |
| D9 Fangraster | Ja, Schrittweite 8 |

## Was die Sitzung in Gruppe 1 selbst festgelegt hat

Vorgeschlagen und an den Mustern gezeigt; gilt, wenn der Nutzer nicht widerspricht.

| Punkt | Festlegung |
| --- | --- |
| A7 Titelleiste | Die obere Leiste ist die Titelleiste (40 hoch). Am Mac sitzen die Fensterknöpfe links, unter Windows rechts; dafür bleibt Platz frei (`size.topbar.inset-mac`, `size.topbar.inset-windows`) |
| A8 Menü | Am Mac die Menüleiste des Systems. Unter Windows ein Menü-Knopf ganz links in der oberen Leiste, weil es mit eigener Titelleiste keine Menüleiste gibt (`pruefung-bausteine.md`, Nr. 1) |
| F1 Obere Leiste | Links: Navigation ein und aus, Projektname mit Menü. Mitte: „Suche und Befehle“. Rechts: Undo, Redo, später der Stand des Sicherns, ganz rechts rechte Leiste ein und aus. Platz für die Variante neben dem Projektnamen |
| F3 Reiter | Aktiver Reiter mit blauer Linie oben und der Farbe der Arbeitsfläche. Kreuz am aktiven Reiter und unter dem Zeiger. Zu viele Reiter: Knopf „n more“ rechts. Kein Knopf „neuer Reiter“ |
| F5 Prüfleiste | Unter der Arbeitsfläche. Zugeklappt eine Zeile (28) mit Zählern je Stufe, jeder mit eigenem Zeichen; aufgeklappt 156 hoch, ziehbar |
| F8 Leisten | Grenze ist eine Linie; unter dem Zeiger blau und 2 dick; Doppelklick stellt die Vorgabe her |
| G14 Kleine Reiter | Text mit blauer Linie unten am aktiven Reiter |
| D6 Symbole | Nur in 16 und 32 Bildpunkten, weil Carbon Icons nur dort Striche in ganzen Bildpunkten hat und der Bildschirm des Nutzers nicht hochauflösend ist |
| Einstellungen | Beide Einstellungen öffnen als Reiter der Arbeitsfläche, nicht als eigenes Fenster |
| Zeilenhöhe | 26 statt der vorgeschlagenen 28 (W2), für alle Listen und Tabellen gleich. Begründung: 18 Zeilenhöhe der Schrift plus je 4; die Bildpunkte des Nutzers sind groß. Wird in Gruppe 4 an der Tabelle gezeigt |

## Die drei Richtungen (Schritt 2)

Gleich in allen drei: Anordnung, Inhalt und Größe der Zonen. Verschieden: Farben, Schrift, Formen, Linienführung, Symbolsatz und die Art, wie ein Zustand gezeigt wird. Die Anordnung im Bild ist vorläufig (Unterpunkte der Navigation, Inspector und Assistent übereinander, Fensterknöpfe in der oberen Leiste); darüber entscheidet der Nutzer erst in Schritt 3.

| | A „Fein“ | B „Ruhig“ | C „Kräftig“ |
| --- | --- | --- | --- |
| Leitgedanke | Ordnung durch dünne Linien, wie eine technische Zeichnung | Ordnung durch Grautöne statt Linien, wie die Front eines Geräts | Ordnung durch starke Kontraste und Kopfbalken, wie Typenschilder |
| Schrift | IBM Plex Sans 13, Kennungen in IBM Plex Mono | Source Sans 3 in 14, Kennungen in Source Code Pro | Barlow Semi Condensed 14 (schmal, kräftig), Kennungen in JetBrains Mono |
| Formen | eckig (Rundung 2), Rahmen 1 Bildpunkt | gerundet (5 bis 7), keine Rahmen | Rundung 3, Rahmen 2 Bildpunkte |
| Akzent | ein Blau für Auswahl und Hauptaktion | keine Akzentfarbe; Auswahl ist Schwarz (hell) oder Weiß (dunkel) | Blau für Auswahl; dunkle Navigation auch im hellen Modus |
| Zustand am Kasten | Zeichen rechts oben und farbige Kante links; „in Ordnung“ bleibt leise | Zeichen links und getönte Fläche des Kastens | farbiger Kopfbalken mit Zeichen |
| Linien | rechtwinklig; Art über die Strichart (dünn, gestrichelt, dick, Strich-Punkt) | Bögen; Art über ein Zeichen im Schild an der Linie | rechtwinklig mit runden Ecken, kräftig; dunkle Schilder |
| Zusammengefasste Linie | Doppellinie („Rohr“) mit Zahl im Kästchen | breite graue Linie mit Zahl in runder Marke | sehr breite Linie mit Zahl im dunklen Schild |
| Symbole | Carbon Icons | Phosphor Icons | Tabler Icons |

Die Kontraste der Farbpaare sind gemessen (`node build.cjs` gibt die Tabelle aus): Alle Paare erreichen ihr Ziel (Text 4,5 zu 1, Zeichen und Linien 3 zu 1), hell und dunkel.

**Gewählt am 21.12.2026: Richtung A „Fein“.** Wortlaut des Nutzers: „Richtung A Fein“. Ohne Zusatz, also ohne Mischung mit B oder C.

Empfehlung der Sitzung an den Nutzer war: A, weil es am ruhigsten ist, mit den wenigsten Mitteln auskommt und auf seinem Bildschirm (ein Bildpunkt der Seite ist ein Bildpunkt des Bildschirms) am schärfsten wirkt.

## Plan für Schritt 3: Gruppen der Muster

Jede Gruppe ist eine Seite in `docs/design/muster/` (bis zur Freigabe als Entwurf gekennzeichnet in der Tabelle „Gezeigte Seiten“). Alle Seiten benutzen `docs/design/tokens/tokens.css` und `docs/design/muster/bausteine.css`.

| Gruppe | Inhalt | Punkte aus `festlegungen.md` | Was der Nutzer entscheidet | Stand |
| --- | --- | --- | --- | --- |
| 1 von 7 | Fenster: obere Leiste (Mac und Windows), Navigation auf und zu, Reiter, rechte Leiste, Prüfleiste zu und auf, Leisten ändern, Lage der Einstellungen | A6, A7, F1 bis F6, F8, G14 | F2 (Ansichten in einem Bereich), F4 (Inspector und Assistent zugleich), F6 (Lage der Einstellungen) | **freigegeben am 21.12.2026** mit 1A, 2B, 3B |
| 2 von 7 | Bedienelemente: Schaltflächen, Felder, Auswahl, Kästchen, Schalter, Statusanzeige, Etikett, Objekt-Verweis, Tooltip, Kürzelhinweis, Rollbalken, Warten | G1 bis G8, G11, G16, G17, G20, M1 | Gefallen | **freigegeben am 21.12.2026** |
| 3 von 7 | Systemgraph: Kasten, Subsystem auf und zu, kleine Zoomstufe, Linien je Art, zusammengefasste Linie mit Liste, Knotenpunkt, Verbinden, Auswahl, Ebenen, „nicht eingeordnet“, Kopfzeile der Ansicht, Zustände am Kasten | H1 bis H17, H19, B7, B10, L3 bis L6 | H2, H3, H5, H6, H9 | **freigegeben am 21.12.2026** |
| 4 von 7 | Tabelle und Strukturbaum | I1 bis I9 | Gefallen, Zeilenhöhe | **freigegeben am 21.12.2026** (Zeilenhöhe 26) |
| 5 von 7 | Inspector: Kopf, Abschnitte, Feld je Datentyp, Verknüpfungen, Notizen, nichts oder mehreres gewählt, Markdown | J1 bis J7, G9, G15, C7, C8 | Gefallen, Reihenfolge der Abschnitte | **freigegeben am 21.12.2026** |
| 6 von 7 | Prüfleiste mit Befunden, Meldungen, Dialoge, leere Zustände, Fehlerbilder, Befehlspalette, Suche, Kontextmenü, Liste der Projekte, „Projekt anlegen“ | K1, K2, G10, G12, G13, G18, G19, G21, F7, N1 bis N4 | Gefallen | **freigegeben am 21.12.2026** |
| 7 von 7 | Alle Zustände in einer Tabelle samt Probe ohne Farbe, Karte im Board, Balken der Zeitachse, englische Namen | L1 bis L11, B8, B9, B12 bis B17, G22, G23, Q2 bis Q9 | Namen der Bereiche und Begriffe | **freigegeben am 21.12.2026** |

## Gezeigte Seiten

| Seite | Adresse zum Ansehen | Datei im Repository | Stand (gezeigt, freigegeben, verworfen) | Anmerkung des Nutzers |
| --- | --- | --- | --- | --- |
| Drei Richtungen A „Fein“, B „Ruhig“, C „Kräftig“ am selben Bildschirm (Systemgraph von Tangara), hell und dunkel, umschaltbar | https://claude.ai/artifact/Fiu6i2Y6KXCQLqY1gDTG5o (Kennung `77398ae7-4280-422f-b80e-1112de42ade2`, Fassung `1797855814-66d9`). Dieselbe Seite war zuerst die Testseite | bis 21.12.2026 `docs/design/entwurf/richtungen/index.html`; aufbewahrt ist nur Richtung A als `docs/design/muster/00-richtung.html` | gezeigt am 21.12.2026; Richtung A gewählt, B und C verworfen | „Richtung A Fein“ |
| Gruppe 1 von 7: Fenster und Navigation | https://claude.ai/artifact/MzEfFVdg7q9mpR5CL4bayr (Kennung `a9f49606-fa11-4697-8b6c-27884361b6a5`, Fassung `1797861827-ad77`) | `docs/design/muster/01-fenster.html` | **freigegeben am 21.12.2026**; danach auf die gewählten Möglichkeiten bereinigt | „1A 2B 3B nehmen“ |
| Gruppe 2 von 7: Bedienelemente | https://claude.ai/artifact/PAzkKXSLrVogSgjCPsNXXn (Kennung `b38e550d-34df-478e-b210-6a92be1a5a19`, Fassung `1797876332-19d9`, Beispieltext im Popover am 21.12.2026 angeglichen) | `docs/design/muster/02-bedienelemente.html` | **freigegeben am 21.12.2026** | „Gruppe 2 passt“ |
| Gruppe 3 von 7: Systemgraph | https://claude.ai/artifact/REuGB8iAQMdp4QxbsCZAsj (Kennung `c44c3448-1c90-40d7-a341-fbef363c66b2`, Fassung `1797863328-a436`) | `docs/design/muster/03-systemgraph.html` | **freigegeben am 21.12.2026** | „Gruppe 3 passt“ |
| Gruppe 4 von 7: Tabelle und Strukturbaum | https://claude.ai/artifact/JzF3ziQntSJucsGerqDz1d (Kennung `91a96967-cc6f-48c8-af90-5f2f2bd62a68`, Fassung `1797869173-d3ea`) | `docs/design/muster/04-tabelle.html` | **freigegeben am 21.12.2026** | „Gruppe 4 passt“ |
| Gruppe 5 von 7: Inspector | https://claude.ai/artifact/RdTmbK8yvM78yuUSHc3YQz (Kennung `c77299b5-e2e2-4980-bd51-a35dd5a2fc0b`, Fassung `1797876333-2275`, Texte am 21.12.2026 an die Regeln angeglichen) | `docs/design/muster/05-inspector.html` | **freigegeben am 21.12.2026** | „Gruppe 5 passt“ |
| Gruppe 6 von 7: Prüfleiste, Meldungen, Dialoge, Befehle | https://claude.ai/artifact/UzU9KjJPfeSb2UNixDnEri (Kennung `e2acddd1-f70e-493e-b7d6-90ad1380a2ff`, Fassung `1797872625-b11b`, Texte am 21.12.2026 an die Regeln angeglichen) | `docs/design/muster/06-meldungen.html` | **freigegeben am 21.12.2026** | „Gruppe 6 passt“ |
| Gruppe 7 von 7: Zustände und Namen | https://claude.ai/artifact/4X84VXgwF4djdwefWRTEEn (Kennung `1c801480-80ac-4eda-ab48-f21687104aa3`, Fassung `1797870334-701a`) | `docs/design/muster/07-zustaende.html` | **freigegeben am 21.12.2026** | „Gruppe 7 passt“ |

## Punkte aus festlegungen.md

Stand ist eines von: offen, vorgeschlagen, vom Nutzer bestätigt, selbst festgelegt, verschoben. Was ein Punkt verlangt, steht unter seiner Nummer in `docs/design/festlegungen.md`, Teil 3.

| Nr. | Für | Stand | Fundstelle |
| --- | --- | --- | --- |
| **A. Grundlagen** | | | |
| A1 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, Abschnitt 1 |
| A2 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 2.1; `tokens`: `size.window.*`, `size.workspace.min-width` |
| A3 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 2.2 (eine feste Dichte) |
| A4 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 2.3 (folgt dem System; eigene Einstellung „Interface size“) |
| A5 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 2.4 (System, Light, Dark; Schalter in „Settings“) |
| A6 | v0.1a | vom Nutzer am Muster bestätigt, in Schritt 4 ergänzt | `docs/design.md`, 2.5; `muster/01-fenster.html` #mac-windows |
| A7 | v0.1a | selbst festgelegt, am Muster gezeigt | `muster/01-fenster.html` #fenster, #obere-leiste |
| A8 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 2.7 |
| **B. Farben** | | | |
| B1 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `color.palette` |
| B2 | v0.1a | selbst festgelegt | `tokens/light.tokens.json`, `color.surface` |
| B3 | v0.1a | selbst festgelegt | `tokens/light.tokens.json`, `color.text` |
| B4 | v0.1a | selbst festgelegt | `tokens/light.tokens.json`, `color.border` |
| B5 | v0.1a | selbst festgelegt | `tokens/light.tokens.json`, `color.state` |
| B6 | v0.1a | selbst festgelegt (ein Blau) | `tokens/light.tokens.json`, `color.accent` |
| B7 | Wert jetzt (v0.2), mit Muster | vom Nutzer bestätigt | `muster/03-systemgraph.html` #kasten; `tokens`: `color.tone.*` |
| B8 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befund (Befund „Warnung“ und „Problem“ haben dieselben Farben wie „zu prüfen“ und „Problem“ am Element; „Hinweis“ ist grau) |
| B9 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B10 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #linien; `tokens`: `graph.edge.style.*` |
| B11 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #etikett |
| B12 | Wert jetzt (v0.2) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B13 | Wert jetzt (v0.3) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B14 | Wert jetzt (v0.1b bis v0.6) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B15 | Wert jetzt (v0.1b, v0.1c) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B16 | Wert jetzt (v0.4) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| B17 | Wert jetzt (v0.1c) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende; `tokens`: `color.change.*` |
| B18 | später (v0.3) | verschoben | |
| B19 | v0.1a (nur die Regel) | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 3.5 |
| **C. Schrift** | | | |
| C1 | v0.1a | selbst festgelegt (IBM Plex Sans) | `tokens/base.tokens.json`, `font.family.ui`; `docs/architecture/07-pakete.md`, Abschnitt 7 |
| C2 | v0.1a | selbst festgelegt (IBM Plex Mono) | `tokens/base.tokens.json`, `font.family.mono` |
| C3 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `text` |
| C4 | v0.1a | selbst festgelegt (11) | `tokens/base.tokens.json`, `font.size.min` |
| C5 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #datentypen |
| C6 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #datentypen |
| C7 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #markdown |
| C8 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #markdown |
| **D. Abstände, Raster und Maße** | | | |
| D1 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `space` |
| D2 | v0.1a | vom Nutzer bestätigt | `tokens/base.tokens.json`, `size.*`; `muster/04-tabelle.html` #tabelle |
| D3 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `size.nav`, `size.inspector`, `size.table` |
| D4 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `radius`, `border.width` |
| D5 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `shadow` |
| D6 | v0.1a | selbst festgelegt (nur 16 und 32) | `tokens/base.tokens.json`, `size.icon` |
| D7 | v0.1a | selbst festgelegt (24) | `tokens/base.tokens.json`, `size.hit-target.min` |
| D8 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `z` |
| D9 | v0.1a | vom Nutzer bestätigt | `tokens/base.tokens.json`, `graph.grid.step` (8) |
| D10 | v0.1a | vom Nutzer bestätigt | `tokens/base.tokens.json`, `graph.node.*`, `graph.subsystem.*` |
| **E. Symbole** | | | |
| E1 | v0.1a | selbst festgelegt (Carbon Icons) | `muster/symbole.json`; `docs/architecture/07-pakete.md`, Abschnitt 7 |
| E2 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 6.1 |
| E3 | v0.1a | vom Nutzer bestätigt | `muster/symbole.json`; an allen Mustern gezeigt |
| E4 | Wert jetzt (v0.1b bis v0.4), ohne Muster | vom Nutzer bestätigt | `muster/symbole.json`; `muster/07-zustaende.html` #zustaende |
| E5 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 6.1 („Eigene Symbole“) |
| **F. Fenster, Navigation und Aufbau eines Bildschirms** | | | |
| F1 | v0.1a | vom Nutzer bestätigt | `muster/01-fenster.html` #obere-leiste |
| F2 | v0.1a | vom Nutzer bestätigt (1A) | `muster/01-fenster.html` #navigation |
| F3 | v0.1a | vom Nutzer bestätigt | `muster/01-fenster.html` #reiter |
| F4 | v0.1a (Regel), KI ab v0.6 | vom Nutzer bestätigt (2B) | `muster/01-fenster.html` #rechte-leiste |
| F5 | v0.1a | vom Nutzer bestätigt | `muster/01-fenster.html` #pruefleiste |
| F6 | v0.1a | vom Nutzer bestätigt (3B) | `muster/01-fenster.html` #einstellungen |
| F7 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #projektliste, #dialog |
| F8 | v0.1a | vom Nutzer bestätigt | `muster/01-fenster.html` #leisten |
| F9 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 7.9 (18 Regeln) |
| F10 | später (v0.1b bis v0.3) | verschoben | |
| **G. Bausteine** | | | |
| G1 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #schaltflaeche |
| G2 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #schaltflaeche |
| G3 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #eingabefeld |
| G4 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #auswahl |
| G5 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #kaestchen-schalter |
| G6 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #statusanzeige |
| G7 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #etikett |
| G8 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #etikett |
| G9 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #verknuepfungen |
| G10 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befehlspalette; `muster/01-fenster.html` #einstellungen |
| G11 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #popover |
| G12 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #dialog |
| G13 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #meldung |
| G14 | v0.1a | vom Nutzer bestätigt | `muster/01-fenster.html` #rechte-leiste |
| G15 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #inspector |
| G16 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #rollbalken |
| G17 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #schaltflaeche |
| G18 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befehlspalette |
| G19 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befehlspalette |
| G20 | v0.1a | vom Nutzer bestätigt | `muster/02-bedienelemente.html` #rollbalken |
| G21 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #leer |
| G22 | Wert jetzt (v0.3), mit Muster | vom Nutzer bestätigt | `muster/07-zustaende.html` #board-karte |
| G23 | Wert jetzt (v0.3), mit Muster | vom Nutzer bestätigt | `muster/07-zustaende.html` #zeitachse |
| G24 | später (v0.1b bis v0.6) | verschoben | |
| **H. Systemgraph** | | | |
| H1 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #kasten |
| H2 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #subsystem |
| H3 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #zoom |
| H4 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #linien |
| H5 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #zusammengefasst |
| H6 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #knotenpunkt |
| H7 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #verbinden |
| H8 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #auswahl |
| H9 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #ebenen |
| H10 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #kasten, #zusammenspiel |
| H11 | Wert jetzt (v0.2), mit Muster | vom Nutzer bestätigt | `muster/03-systemgraph.html` #kasten |
| H12 | Wert jetzt (v0.4 bis v0.6) | vom Nutzer bestätigt | `muster/03-systemgraph.html` #kasten |
| H13 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #ansicht-kopf |
| H14 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #zusammenspiel |
| H15 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #ansicht-kopf |
| H16 | v0.1a | vom Nutzer bestätigt | `muster/03-systemgraph.html` #ansicht-kopf |
| H17 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 9.12 |
| H18 | später (v0.2) | verschoben | |
| H19 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 9.12 |
| **I. Tabellen und Strukturbaum** | | | |
| I1 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #tabelle |
| I2 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #kopf, #filter |
| I3 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #gruppen |
| I4 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #spalten, #kopf |
| I5 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #zeile-zelle |
| I6 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #tabelle |
| I7 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #datentypen |
| I8 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #spalten |
| I9 | v0.1a | vom Nutzer bestätigt | `muster/04-tabelle.html` #strukturbaum |
| **J. Inspector** | | | |
| J1 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #inspector |
| J2 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #inspector |
| J3 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #feld |
| J4 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #feld-datentyp |
| J5 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #verknuepfungen, #inspector |
| J6 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #notizen |
| J7 | v0.1a | vom Nutzer bestätigt | `muster/05-inspector.html` #notizen |
| **K. Prüfleiste** | | | |
| K1 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befund |
| K2 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #befund; `muster/01-fenster.html` #pruefleiste |
| K3 | später (v0.1c, v0.2) | verschoben | |
| **L. Zustände** | | | |
| L1 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L2 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L3 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L4 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L5 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L5a | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L5b | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L6 | Wert jetzt (v0.2), mit Muster | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L7 | Wert jetzt (v0.2) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L8 | Wert jetzt (v0.3) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L9 | Wert jetzt (v0.1b bis v0.6) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L10 | Wert jetzt (v0.1b, v0.1c) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| L11 | Wert jetzt (v0.4) | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| **M. Tastatur und Fokus** | | | |
| M1 | v0.1a | vom Nutzer bestätigt | `muster/bausteine.css`, Abschnitt „Fokus“; an allen Mustern gezeigt |
| M2 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 14.2 |
| M3 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 14.3 |
| M4 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 14.4 |
| M5 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 14.5 |
| **N. Leere Zustände, Warten, Fehler und Meldungen** | | | |
| N1 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #meldung (Tabelle) |
| N2 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #leer; `muster/01-fenster.html` #fenster; `muster/05-inspector.html` #notizen |
| N3 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #meldung, #dialog, #befund, #projektliste; `muster/03-systemgraph.html` #ansicht-kopf |
| N4 | v0.1a | vom Nutzer bestätigt | `muster/06-meldungen.html` #meldung, #befehlspalette |
| N5 | v0.1a | vom Nutzer bestätigt | `docs/design.md`, 17.1; Texte in `muster/06-meldungen.html` |
| **O. Bewegung** | | | |
| O1 | v0.1a | selbst festgelegt | `tokens/base.tokens.json`, `motion` |
| O2 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 16 |
| O3 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 16 |
| **P. Lesbarkeit und Kontrast** | | | |
| P1 | v0.1a | selbst festgelegt (4,5 zu 1 und 3 zu 1) | `tokens/kontrast.mjs` |
| P2 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 3.4 (erzeugt aus `tokens/kontrast.mjs`, 67 Paare) |
| P3 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| **Q. Englische Bezeichnungen** | | | |
| Q1 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 17.1 |
| Q2 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #namen-bereiche |
| Q3 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #namen-typen |
| Q4 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 17.4 |
| Q5 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #namen-typen |
| Q6 | v0.1a | selbst festgelegt; wird dem Nutzer in Schritt 5 gezeigt | `docs/design.md`, 17.6 |
| Q7 | v0.1a | vom Nutzer bestätigt | `muster/07-zustaende.html` #zustaende |
| Q8 | Wert jetzt (v0.1b bis v0.5) | vom Nutzer bestätigt | `muster/07-zustaende.html` #namen-begriffe |
| Q9 | Wert jetzt (v0.1b bis v0.4) | vom Nutzer bestätigt | `muster/07-zustaende.html` #namen-typen, #zustaende |
| **R. Lizenzen** | | | |
| R1 | v0.1a | selbst festgelegt, an der Quelle geprüft | `docs/architecture/07-pakete.md`, Abschnitte 2, 3, 6 und 7; `docs/design.md`, 18 |
| R2 | v0.1a | selbst festgelegt, an der Quelle geprüft | `docs/architecture/07-pakete.md`, Abschnitte 2, 3, 6 und 7; `docs/design.md`, 18 |
| R3 | v0.1a | selbst festgelegt, an der Quelle geprüft | `docs/architecture/07-pakete.md`, Abschnitte 2, 3, 6 und 7; `docs/design.md`, 18 |
| **S. Übergabe** | | | |
| S1 | v0.1a | offen | |
| S2 | v0.1a | vorgeschlagen (Entwurf steht; Freigabe und Stand folgen) | `docs/design.md` |
| S3 | v0.1a | selbst festgelegt | `docs/design/tokens/` |
| S4 | v0.1a | vom Nutzer bestätigt | `docs/design/muster/`, samt `00-richtung.html` |
| S5 | v0.1a | vom Nutzer bestätigt | `docs/design.md`, 19 |
| S6 | v0.1a | selbst festgelegt | `docs/design.md`, 20 |
| S7 | v0.1a | offen | |

## Die neun Fragen aus docs/design.md

| Frage | Antwort | Vom Nutzer bestätigt am |
| --- | --- | --- |
| 1. Wo App-Einstellungen und Projekteinstellungen sitzen | Projekteinstellungen im Menü am Projektnamen (obere Leiste), App-Einstellungen unten in der Navigation; beide öffnen als Reiter | 21.12.2026 |
| 2. Ob Inspector und KI-Fenster zugleich sichtbar sein können | Ja, auf Wunsch: zwei Reiter, ein Knopf teilt die Leiste (Inspector oben, Assistent unten) | 21.12.2026 |
| 3. Schnittstelle mit mehr als zwei Enden | Gefüllter Punkt (9 Bildpunkte) mit einer rechtwinkligen Linie je Ende; Kennung und Titel stehen daneben (`muster/03-systemgraph.html` #knotenpunkt) | 21.12.2026 |
| 4. „Noch nicht eingeordnet“, „von KI vorgeschlagen“, „importiert und schreibgeschützt“, „gilt nur für bestimmte Varianten“ ohne Farbe | Nicht eingeordnet: gestrichelter Rahmen, Raute mit Strich, Text „Not placed“. Die drei anderen: kleines Zeichen in der zweiten Zeile des Kastens („AI“ im Rahmen; Dokument mit Pfeil und Schloss; Verzweigung). Die Zustands-Tabelle in Gruppe 7 führt sie mit Text auf (`muster/03-systemgraph.html` #kasten) | 21.12.2026 |
| 5. Englische Namen der Bereiche in v0.1a | Projects, System, Engineering, History; dazu Project settings und Settings (`muster/07-zustaende.html` #namen-bereiche) | 21.12.2026 |
| 6. Befunde in der Prüfleiste | Eine Zeile je Befund: Zeichen und Wort der Stufe, Objekt-Verweis, ein Satz, „Show“. Stufen: Problem (gefüllter Kreis mit Kreuz, rot), Warning (Dreieck, ocker), Note (Kreis mit i, grau). Zugeklappt Zähler je Stufe (`muster/06-meldungen.html` #befund) | 21.12.2026 |
| 7. Gehobene Linie | Doppellinie (7 breit, heller Kern) mit Zahl im Kästchen, auch bei nur einer Verknüpfung; ein Klick öffnet ein Popover mit der Liste und einem Knopf zum Aufklappen (#zusammengefasst) | 21.12.2026 |
| 8. Kasten bei kleiner Zoomstufe | Unter Zoom 0,5: Rahmen, Titel in 22 Bildpunkten, Zustand als 10 breite farbige Kante mit getönter Fläche; „in Ordnung“ ohne Farbe (#zoom) | 21.12.2026 |
| 9. Kopfzeile eines Subsystems | 28 hoch, getönt; Pfeil zum Zuklappen links, dann Kennung und Titel, rechts die Zahl der Unterelemente; die ganze Kopfzeile ist der Ziehgriff (#subsystem) | 21.12.2026 |

## Entscheidungen des Nutzers

Was in die Tabelle „Entscheidungen“ des Konzept-Dokuments gehört, mit Datum. Eingetragen am 21.12.2026 als Nr. 75 bis 86 (zusammengefasst zu zwölf Zeilen; Nr. 86 hält fest, dass der Nutzer die abgeleiteten Regeln nicht einzeln durchgehen wollte).

| Datum | Entscheidung | Wortlaut des Nutzers |
| --- | --- | --- |
| 21.12.2026 | Richtung des Designs: A „Fein“. Ordnung durch dünne Linien wie in einer technischen Zeichnung, eckig, viel Weiß, ein Blau für Auswahl, Farbe sonst nur für Zustände | „Richtung A Fein“ |
| 21.12.2026 | Vorgaben zum Aussehen: kein „AI-Slop“, keine übermäßigen Spielereien, ein einheitliches, einfaches Design- und Farbkonzept | siehe „Antworten des Nutzers“ |
| 21.12.2026 | Ansichten eines Bereichs stehen in der Navigation und öffnen als Reiter der Arbeitsfläche; Reiter aus verschiedenen Bereichen können nebeneinander offen sein (Möglichkeit 1A, Punkt F2) | „1A 2B 3B nehmen“ |
| 21.12.2026 | Inspector und Assistent sind zwei Reiter der rechten Leiste; ein Knopf zeigt auf Wunsch beide übereinander (Möglichkeit 2B, Punkt F4, Frage 2 der Architektur) | „1A 2B 3B nehmen“ |
| 21.12.2026 | Die Projekteinstellungen sitzen im Menü am Projektnamen in der oberen Leiste, die App-Einstellungen unten in der Navigation; beide öffnen als Reiter (Möglichkeit 3B, Punkt F6, Frage 1 der Architektur, zu Entscheidung 37) | „1A 2B 3B nehmen“ |
| 21.12.2026 | Die Bedienelemente der Gruppe 2 sind freigegeben, darunter der eckige Schalter und die Statusanzeige mit eigenem Zeichen je Zustand | „Gruppe 2 passt“ |
| 21.12.2026 | Der Systemgraph der Gruppe 3 ist freigegeben: zusammengefasste Linie als Doppellinie mit Zahl und Liste dahinter (Frage 7), Knotenpunkt als gefüllter Punkt (Frage 3), Kopfzeile des Subsystems mit Pfeil links (Frage 9), Kasten bei kleiner Zoomstufe unter 50 % (Frage 8), Ebenen einzeilig und grau getönt, Art einer Schnittstelle über die Strichart | „Gruppe 3 passt“ |
| 21.12.2026 | Tabelle und Strukturbaum der Gruppe 4 sind freigegeben. Zeilenhöhe 26 statt der vorgeschlagenen 28, für alle Listen gleich | „Gruppe 4 passt“ |
| 21.12.2026 | Der Inspector der Gruppe 5 ist freigegeben: Werte sehen aus wie Text und werden beim Anklicken zum Feld; Abschnitte in der Reihenfolge Properties, Links, Abschnitte der Module, Notes | „Gruppe 5 passt“ |
| 21.12.2026 | Prüfleiste, Meldungen, Dialoge, Befehlspalette, Suche, Kontextmenü, Liste der Projekte und leere Zustände der Gruppe 6 sind freigegeben, auch der Ton der englischen Texte. Befunde antworten auf Frage 6 der Architektur | „Gruppe 6 passt“ |
| 21.12.2026 | Die Darstellung aller Zustände (Zeichen, Wort, Farbe; jeder auch ohne Farbe erkennbar), die Karte im Board und der Balken der Zeitachse sind freigegeben | „Gruppe 7 passt“ |
| 21.12.2026 | Englische Namen: Bereiche wie im Konzept (Projects, System, Engineering, History, später Portfolio, Dashboard, Planning, Files). Begriffe: Save checkpoint, Checkpoint, Baseline, Release, Version (einer Datei), Review flag, Review (die Leiste), Phase review, Finding, Issue, Part, File, Inspector, Assistant, Module, Variant, Metric. Dazu die Namen der Typen und der Beziehungen in beiden Leserichtungen | „Gruppe 7 passt“ |

## Auffälligkeiten am Funktionskonzept

Nur notiert, nichts geändert. Der Nutzer bekommt sie in der Schlussnachricht.

1. **„Review“ ist doppelt belegt:** die Leiste unten (Prüfleiste) und die Freigabe einer Phase. In der Oberfläche heißt die Leiste „Review“ und die Freigabe „Phase review“.
2. **„Öffnen“ im Kontextmenü ist nicht beschrieben:** Ein Objekt hat keine eigene Seite. Das Design legt fest: „Open“ zeigt es im Inspector (`docs/design.md`, 8.10).
3. **Schnell-Anlegen:** Das Konzept sagt nicht, wo ein so angelegtes Element landet. Das Design legt fest: im ausgewählten Kasten des Graphen, als neue Zeile der Tabelle, sonst nicht eingeordnet (14.4).
4. **Fehlerhaftes Feld als Befund:** Die Architektur nennt für v0.1a vier Befunde (beschädigte Zeile, unbekanntes Feld, nicht eingeordnet, Interface mit weniger als zwei Enden), sagt aber an anderer Stelle, dass auch ein fehlerhaftes Feld und das ersetzte Wurzelelement Befunde sind. Das Design zeigt alle sechs (15.4); das fehlerhafte Feld zeigt das Design als Stufe „Problem“, weil es im Inspector rot ist; die leitende Sitzung gleicht das mit der Architektur ab.
5. **Lesarten der Beziehungen:** `docs/architecture/01-datenschema.md`, Abschnitt 8, nennt als Lesarten „has interface“, „concerns“, „has note“. Freigegeben hat der Nutzer „Interfaces“, „About“, „Notes“ (17.5). Die Architektur sagt selbst, dass die Lesarten Texte der Oberfläche sind; die leitende Sitzung sollte die Tabelle dort angleichen.
6. **Dezimalzeichen:** Das Konzept sagt nichts dazu. Die Oberfläche ist englisch (Punkt), der Nutzer tippt deutsch (Komma auf dem Ziffernblock). Das Design lässt bei der Eingabe beides gelten.
7. **Beispielprojekt:** Es hat kein nicht eingeordnetes Element und keine Schnittstelle mit nur einem Ende. Die Muster zeigen diese Fälle mit erfundenen Objekten („Vibration motor“, „Antenna feed“).
8. **Eigene Vergrößerung und Hell/Dunkel-Wahl** sind kleine neue Einstellungen („Interface size“, „Theme“), die das Konzept nicht nennt; `festlegungen.md` (A4, A5) hat die Entscheidung der Design-Runde zugewiesen.
9. **Liste der Projekte:** Das freigegebene Muster zeigt „Last opened“, „Objects“ und je Sicherungskopie die Zahl der Objekte. Der Aufruf `projects.list` liefert das bisher nicht (`docs/architecture/02-befehle.md`, Abschnitt 8). Die leitende Sitzung ergänzt den Aufruf oder lässt die Angaben weg (`docs/design.md`, 7.7).
10. **Spalte für eine Beziehung:** Das Muster der Tabelle zeigt eine Spalte „Interfaces“. Die Architektur kennt als Spalte nur Felder (`01-datenschema.md`, Abschnitt 7.6, Feldpfade). Das Design nimmt die Spalte aus der Vorgabe heraus, bis es einen Feldpfad für Beziehungen gibt (10.1, 20).
11. **Diagnosedatei aus dem Menü:** Das Kästchen „Include the project content“ gab es nur im Fehler-Dialog. Das Design ergänzt einen kleinen Dialog für den Weg über das Menü (15.3).

## Verschoben auf spätere Stufen

Aus `festlegungen.md`, Teil 3, mit „später“:

| Nr. | Punkt | Stufe |
| --- | --- | --- |
| B18 | Farben für Zeitachse und Kennzahlen im Dashboard | v0.3 |
| F10 | Portfolio, Dashboard, Planung, Dateien, Verlauf als Bildschirme | v0.1b bis v0.3 |
| G24 | Baustein des Dashboards, Zeile einer Datei mit Vorschau, Änderungsübersicht, Wahl bei einem Konflikt, Zelle der Traceability-Matrix, Nachricht und Vorschau im KI-Fenster | v0.1b bis v0.6 |
| H18 | Auswirkungsmodus im Systemgraph | v0.2 |
| K3 | Prüfmarkierungen bestätigen, auch gesammelt; Probleme; Synchronisation | v0.1c, v0.2 |

## Offene Fragen an den Nutzer

1. Wie sieht „Muster 1“ am Windows-PC aus? Der Nutzer will die Seite dort noch öffnen (21.12.2026). Hält nichts auf.
2. Am Ende von Schritt 6: sein Ja zum Zusammenführen des Zweigs `design` in den Hauptzweig.
