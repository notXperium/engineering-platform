# Designvorgaben

Stand 21.12.2026: **Entwurf der Design-Sitzung.** Die Richtung und alle sieben Gruppen der Muster hat der Nutzer am 21.12.2026 freigegeben. Die Regeln in dieser Datei sind daraus abgeleitet; die Freigabe des Ganzen steht noch aus (`docs/design/STAND.md`).

**Für den Nutzer, kurz.** Gewählt ist die Richtung A „Fein“: Die Oberfläche ordnet sich durch dünne Linien wie eine technische Zeichnung, ist eckig und fast weiß (oder fast schwarz), hat ein einziges Blau für Auswahl und Hauptaktion, und Farbe steht sonst nur für einen Zustand. Ansehen kannst du die Muster als private Seiten in der Claude-App; die Adressen stehen in `docs/design/STAND.md`, Tabelle „Gezeigte Seiten“.

## Wie diese Datei zu lesen ist

| Ort | Inhalt |
| --- | --- |
| Diese Datei | Die Regeln, in der Gliederung des Abschnitts „Designkonzept“ im Konzept-Dokument (Abschnitte 1 bis 21) |
| `docs/design/tokens/` | Die benannten Werte als Dateien: `base.tokens.json` (Grundwerte, Schrift, Maße, Bewegung), `light.tokens.json` und `dark.tokens.json` (die Rollen der Farben). Format: Design Tokens 2025.10. **Sie sind die Quelle.** `tokens.css` wird daraus erzeugt (`node build-css.mjs`) |
| `docs/design/muster/` | Die freigegebenen Musterseiten als HTML und `bausteine.css`: jeder Baustein mit jedem Zustand, nur aus benannten Werten gebaut. **Genaueste Vorlage für den Bau.** Vorlage heißt: neu schneiden, nicht kopieren |
| `docs/design/muster/symbole.json` | Welche Bedeutung welches Symbol hat |
| `docs/design/STAND.md` | Nachweis, dass jeder Punkt aus `docs/design/festlegungen.md` erledigt ist, und was der Nutzer wann gesagt hat |
| `docs/architecture/07-pakete.md` | Schrift und Symbolsatz mit Version, Lizenz und Pflege |

Regeln für den Umgang:

1. Eine Komponente benutzt nur **Rollen** und Maße unter ihrem Namen, nie einen Grundwert der Palette und nie eine fest eingetragene Farbe, Größe oder Zeichenkette.
2. Widersprechen sich zwei Orte, gilt: der Abschnitt „Designkonzept“ im Konzept-Dokument vor dieser Datei; die Werte-Dateien vor einer Zahl in einer Musterseite; diese Datei vor `bausteine.css`, wo beide etwas anderes sagen. Der Widerspruch wird gemeldet und behoben.
3. Die Tabellen zwischen `<!-- ERZEUGT:… START -->` und `<!-- ERZEUGT:… ENDE -->` schreibt `node docs/design/tokens/build-doc.mjs` aus den Werte-Dateien. Sie werden nie von Hand geändert. `node docs/design/tokens/build-doc.mjs --check` meldet, wenn sie veraltet sind.
4. Fehlt ein Baustein für eine spätere Stufe, wird er aus den Regeln hier abgeleitet (vor allem Abschnitt 1 und Abschnitt 7.9) und dem Nutzer in der Skizze gezeigt. Muss ein benannter Wert geändert oder ergänzt werden: begründen, unten unter „Änderungen seit der Design-Runde“ eintragen, dem Nutzer melden, im Konzept-Dokument nachziehen. Sieht der Nutzer den Unterschied am Bildschirm, wird er vorher gefragt (`CLAUDE.md`, Abschnitt 3).
5. Maße ohne Einheit in dieser Datei sind Bildpunkte der Seite (CSS-`px`).
6. Als CSS-Variable wird aus dem Punkt im Namen ein Bindestrich: `color.surface.panel` wird `--color-surface-panel`.

## Änderungen seit der Design-Runde

Noch keine.

## 1. Leitlinie

**Richtung A „Fein“.** Ordnung entsteht durch dünne Linien, wie in einer technischen Zeichnung, nicht durch Flächen, Schatten oder Farbe. Alles ist eckig, die Flächen sind fast weiß (hell) oder fast schwarz (dunkel), und es ist dicht: viele Angaben auf einen Blick, in festen Zeilen. Es gibt genau eine Akzentfarbe, ein Blau; es steht für Auswahl, Fokus und die eine Hauptaktion. Jede andere Farbe ist ein Zustand: Grün heißt in Ordnung, Ocker heißt hinsehen, Rot heißt Problem; alles ohne Wertung ist grau. Jeder Zustand hat zusätzlich ein eigenes Zeichen und ein Wort, damit er auch ohne Farbe zu erkennen ist.

Was die Richtung ausschließt:

- Farbverläufe, durchscheinende Flächen, weiche Schatten als Gestaltungsmittel, Karten mit Schatten.
- Rundungen über 4, runde Schalter und Pillen-Formen.
- Eine zweite Akzentfarbe, Violett oder Indigo, farbige Linien im Graph, Farbe als Schmuck.
- Emojis, Zierbilder, Zeichnungen in leeren Zuständen, große Kacheln, große Überschriften.
- Bewegung als Schmuck (Abschnitt 16).
- Linien unter 1 Bildpunkt und dünne Schriftschnitte: Der Bildschirm des Nutzers ist nicht hochauflösend.
- Mehrere Wörter für dieselbe Sache und mehrere Formen für denselben Zustand.

Jede spätere Skizze und jeder neue Baustein muss dazu passen. Der Wunsch des Nutzers dahinter, im Wortlaut: „ich möchte nicht dass es nach ‚ai slop‘ aussieht. keine übermäßigen spielerein, einheitliches simples design und farb konzept.“

## 2. Grundlagen

### 2.1 Fenster und Platz

| Punkt | Regel | Benannter Wert |
| --- | --- | --- |
| Kleinste Fenstergröße | 1024 × 640 | `size.window.min-width`, `size.window.min-height` |
| Größe beim ersten Start | 1440 × 900, höchstens so groß wie der nutzbare Bereich des Bildschirms; dann mittig. Danach öffnet das Fenster mit der zuletzt benutzten Größe und Lage (Einstellung des Rechners) | `size.window.default-width`, `size.window.default-height` |
| Kleinste Breite der Arbeitsfläche | 480 | `size.workspace.min-width` |

Was bei wenig Platz weicht, in dieser Reihenfolge:

1. Die Arbeitsfläche wird schmaler, bis zu ihrer kleinsten Breite.
2. Dann gibt die rechte Leiste Breite ab, bis zu ihrer kleinsten Breite (`size.inspector.min-width`). Bei der kleinsten Fenstergröße passt damit alles nebeneinander. Von selbst klappt keine Leiste ein; das tut nur der Nutzer.
3. In der Höhe: Die aufgeklappte Prüfleiste nimmt höchstens die Hälfte der Höhe zwischen der Zeile der Reiter und dem unteren Fensterrand. Wird das Fenster niedriger, schrumpft sie mit, bis zu `size.review.min-height`.
4. In einer Zeile fester Höhe bricht Text nie um. Er wird am Ende mit Auslassungspunkten gekürzt; der Tooltip zeigt den ganzen Text.
5. Passen die Reiter nicht in ihre Zeile, sammelt der Knopf „n more“ die übrigen (Abschnitt 7.3). Passen die Bedienelemente einer Kopfzeile nicht, wandern sie von rechts her in ein Menü „More“; die Hauptaktion bleibt sichtbar (Abschnitt 7.9, Regel 6).
6. Das Feld „Suche und Befehle“ in der oberen Leiste ist höchstens `size.topbar.command-width` breit und schrumpft mit dem Fenster.

### 2.2 Dichte

Es gibt **eine feste Dichte**, keine Umschaltung zwischen kompakt und normal. Die Maße stehen in Abschnitt 5: Zeilen und Bedienelemente sind 26 hoch, die Grundschrift ist 13. Begründung: Eine umschaltbare Dichte verdoppelt die Maße und die Prüfarbeit; wer es größer braucht, nimmt die Vergrößerung aus 2.3.

### 2.3 Vergrößerung

1. Die Anwendung folgt der Vergrößerung des Betriebssystems (Windows 125 % und 150 %, hochauflösender Mac-Bildschirm). Alle Maße sind Bildpunkte der Seite; das Betriebssystem rechnet um.
2. Linien und Rahmen sind immer mindestens 1 Bildpunkt der Seite stark (`border.width.thin`). Dünnere Linien gibt es nicht, auch nicht auf hochauflösenden Bildschirmen.
3. Symbole werden nur in 16 und 32 gezeichnet (Abschnitt 6). Bei einer Vergrößerung, die keine ganze Zahl ist (125 %), können ihre Striche leicht weich wirken. Das wird hingenommen.
4. Die Anwendung bietet eine eigene Vergrößerung an: die Einstellung „Interface size“ mit den Stufen 90 %, 100 %, 110 %, 125 % und 150 %, Vorgabe 100 %. Sie vergrößert das ganze Fenster (Electron: `webContents.setZoomFactor`), gilt für den Rechner und steht in „Settings“ und im Menü „View“. Ein Tastenkürzel hat sie nicht: `⌘+` und `⌘−` zoomen den Systemgraph (Abschnitt 14).
5. Die kleinste Schrift ist 11 (`font.size.min`) und steht nur in Zählern und Marken.

### 2.4 Hell und Dunkel

1. Drei Möglichkeiten: „System“ (Vorgabe, folgt dem Betriebssystem), „Light“, „Dark“. Electron: `nativeTheme.themeSource`.
2. Der Schalter ist die Einstellung „Theme“ in „Settings“, Abschnitt „Appearance“. Dieselbe Wahl steht im Menü „View“ und in der Befehlspalette.
3. Die Wahl gilt für den Rechner, nicht für das Projekt. Sie wirkt sofort, ohne Neustart.
4. Hell und Dunkel benutzen dieselben Namen der Rollen. Eine Komponente kennt den Unterschied nicht.
5. Unter Windows bekommen die Fensterknöpfe beim Wechsel ihre Farben neu (`setTitleBarOverlay` mit `color.surface.window` und `color.text.default`).

### 2.5 Mac und Windows

Alles, was die Anwendung selbst zeichnet, sieht auf beiden gleich aus: Schrift, Farben, Maße, Rollbalken, Dialoge. Verschieden ist nur, was das Betriebssystem vorgibt:

| Punkt | Mac | Windows |
| --- | --- | --- |
| Fensterknöpfe | links in der oberen Leiste; dafür bleiben links `size.topbar.inset-mac` frei | rechts in der oberen Leiste; dafür bleiben rechts `size.topbar.inset-windows` frei. Höhe der Knöpfe gleich `size.topbar.height` |
| Menü der Anwendung | Menüleiste oben am Bildschirm | Menü-Knopf ganz links in der oberen Leiste, mit denselben Einträgen als Aufklappmenü. `F10` öffnet es |
| Haupttaste für Kürzel | `⌘` (Befehl) | `Strg`, in der Oberfläche `Ctrl` |
| Wiederholen (Redo) | `⇧⌘Z` | `Ctrl+Y`, zusätzlich `Ctrl+Shift+Z` |
| Löschen | `⌫` oder `⌦` | `Delete` |
| Anwendung beenden | `⌘Q` | `Alt+F4` |
| Vollbild | `⌃⌘F` | `F11` |
| Kontextmenü per Tastatur | `⇧F10`, dazu Klick mit gedrückter `⌃`-Taste | `Shift+F10` oder die Menü-Taste |
| Schreibweise eines Kürzels | Zeichen ohne Pluszeichen, in der Reihenfolge `⌃⌥⇧⌘` und dann die Taste: `⇧⌘Z` | Wörter mit Pluszeichen: `Ctrl+Shift+Z` |
| Einstellungen im Menü | im Menü mit dem Namen der Anwendung | im Menü „File“ |
| „Über die Anwendung“ | im Menü mit dem Namen der Anwendung | im Menü „Help“ |
| Papierkorb im Text | „Trash“ | „Recycle Bin“ |
| Ort einer Datei zeigen | „Show in Finder“ | „Show in File Explorer“ |
| Reihenfolge der Knöpfe im Dialog | auf beiden gleich: die ausführende Schaltfläche steht ganz rechts, „Cancel“ links daneben | wie Mac |
| Rollbalken | auf beiden gleich: schmal, von der Anwendung gezeichnet, über dem Inhalt | wie Mac |
| Schrift | auf beiden gleich: die mitgelieferte IBM Plex | wie Mac |

Wo ein Text je System verschieden ist, hat die Textsammlung zwei Fassungen.

### 2.6 Titelleiste

Die obere Leiste ist die Titelleiste. Eine Leiste des Betriebssystems darüber gibt es nicht. Electron: `titleBarStyle: 'hidden'`; am Mac `trafficLightPosition`, so dass die Fensterknöpfe senkrecht mittig in der Leiste sitzen; unter Windows `titleBarOverlay` mit `height` gleich `size.topbar.height`. Das Fenster wird an den freien Flächen der oberen Leiste gezogen (`app-region: drag`); jedes Bedienelement darin ist davon ausgenommen (`app-region: no-drag`). Ein Doppelklick auf die freie Fläche verhält sich wie beim Betriebssystem üblich. Den Namen des Fensters zeigt die Leiste nicht; der Name des Projekts steht links als Schaltfläche (Abschnitt 7.1).

### 2.7 Menü der Anwendung

Am Mac in dieser Reihenfolge in der Menüleiste; unter Windows dieselben Menüs als Untermenüs des Menü-Knopfs, ohne „Window“. Einträge, die gerade nicht gehen, sind deaktiviert, nicht versteckt. Kürzel stehen in Abschnitt 14; hier steht die Fassung für den Mac.

| Menü | Einträge der Stufe v0.1a (ein Strich trennt Gruppen) |
| --- | --- |
| Platform (nur Mac) | About Platform – Settings `⌘,` – Services – Hide Platform `⌘H`, Hide Others `⌥⌘H`, Show All – Quit Platform `⌘Q`. Die Einträge „About“, „Services“, „Hide“, „Show All“ und „Quit“ stellt das Betriebssystem mit seinem Wortlaut |
| File | New element `⌘N`, New requirement, New note – New project, Switch project `⌘O`, Project settings, Close project – Close tab `⌘W`. Unter Windows dazu: Settings `Ctrl+,` – Exit `Alt+F4` |
| Edit | Undo: ‹Aktion› `⌘Z`, Redo: ‹Aktion› `⇧⌘Z` – Cut `⌘X`, Copy `⌘C`, Paste `⌘V`, Select all `⌘A` – Rename `F2`, Delete `⌫`, Link to `⌘L`, Copy key |
| View | Navigation `⌘B`, Inspector `⇧⌘B`, Review `⌘J` (je mit Haken, wenn sichtbar) – Show in graph `⌘G` – Zoom in `⌘+`, Zoom out `⌘−`, Actual size `⌘0`, Zoom to fit `⇧1`, Arrange graph `⇧⌘L` – Theme ▸ System, Light, Dark; Interface size ▸ 90 %, 100 %, 110 %, 125 %, 150 % – Enter full screen `⌃⌘F` |
| Go | Search or run a command `⌘K` – Projects `⌘1`, System `⌘2`, Engineering `⌘3`, History `⌘4` – Next tab `⌃⇥`, Previous tab `⌃⇧⇥` – Next pane `F6`, Previous pane `⇧F6` |
| Window (nur Mac) | Minimize `⌘M`, Zoom – Bring All to Front. Wortlaut des Betriebssystems |
| Help | Save diagnostics file. Unter Windows dazu: About Platform |

Regeln:

1. Gibt es nichts zurückzunehmen, steht „Undo“ ohne Zusatz und ist deaktiviert; ebenso „Redo“.
2. „Save diagnostics file“ ist immer erreichbar, auch ohne offenes Projekt.
3. Ohne offenes Projekt sind alle Einträge deaktiviert, die ein Projekt brauchen.
4. Jeder Eintrag des Menüs steht auch in der Befehlspalette, mit demselben Namen.
5. Spätere Stufen ergänzen Einträge in diesen Menüs; ein neues Menü kommt nur dazu, wenn ein Bereich mehr als sechs eigene Einträge braucht.

## 3. Farben

### 3.1 Grundpalette

Fünf Familien. Die Stufen laufen von hell (kleine Zahl) nach dunkel. Eine Komponente benutzt die Palette nie direkt.

<!-- ERZEUGT:palette START -->
<!-- ERZEUGT:palette ENDE -->

### 3.2 Rollen

Jede Rolle hat für Hell und Dunkel je einen Wert unter demselben Namen. In Klammern steht die Stufe der Palette.

<!-- ERZEUGT:rollen START -->
<!-- ERZEUGT:rollen ENDE -->

### 3.3 Regeln für Farbe

1. **Flächen.** Es gibt drei Flächen im Fenster und keine weiteren: `color.surface.window` (obere Leiste, Navigation, Zeile der Reiter), `color.surface.panel` (rechte Leiste, Prüfleiste), `color.surface.content` (Arbeitsfläche). Darüber liegt nur, was sich öffnet: `color.surface.raised`. Zonen trennt eine Linie in `color.border.default`, Zeilen und Abschnitte eine Linie in `color.border.subtle`.
2. **Akzent.** `color.accent.*` steht für genau drei Dinge: die Hauptaktion, das Ausgewählte und Eingeschaltete, den Fokus. Nie für einen Zustand und nie als Schmuck.
3. **Zustand.** Jeder Zustand benutzt einen von vier Tönen: `color.tone.positive` (in Ordnung), `color.tone.attention` (hinsehen), `color.tone.negative` (Problem), `color.tone.neutral` (ohne Wertung). Jeder Ton hat drei Teile: `fg` für Zeichen und Wort, `bg` für eine getönte Fläche, `border` für eine Kante. Welcher Zustand welchen Ton hat, steht in Abschnitt 13. Neue Töne gibt es nicht; ein neuer Zustand bekommt einen der vier und ein eigenes Zeichen.
4. **Nie nur Farbe.** Farbe ist nie das einzige Merkmal. Zu jedem Ton gehören ein Zeichen und ein Wort (Abschnitt 13).
5. **Bearbeitungsstand** (Entwurf, freigegeben) ist kein Urteil und deshalb grau (`color.tone.neutral`); unterschieden wird über das Zeichen.
6. **Linien im Graph** haben eine einzige Farbe, `color.graph.edge`. Die Art einer Schnittstelle zeigt die Strichart (Abschnitt 9.4).
7. **Etiketten und Fachgebiete** haben keine eigene Farbe: dünner Rahmen, normaler Text.
8. **Änderungen** (hinzugefügt, geändert, entfernt) benutzen `color.change.*` und stehen immer mit ihrem Zeichen: `+`, `~`, `−`.
9. **Gefahr.** `color.danger.*` hat nur die Schaltfläche, die wirklich löscht oder verwirft.
10. **Deaktiviert** ist `color.text.disabled` auf `color.surface.disabled`, ohne eigenen Farbton. Für deaktivierte Teile gilt das Kontrastziel nicht.

### 3.4 Kontrast

Das Ziel als Zahl (WCAG 2.2, Kriterien 1.4.3 und 1.4.11): **Text mindestens 4,5 zu 1** gegen seine Fläche. **Zeichen, Linien, Rahmen von Bedienelementen und der Fokusring mindestens 3 zu 1** gegen die Umgebung. Trennlinien zwischen Zeilen und Zonen (`color.border.subtle`, `color.border.default`) sind Gliederung und kein Bedienelement; für sie gilt kein Ziel. Jede Paarung, die in einem Baustein vorkommt, ist gemessen. Kommt ein Baustein mit einer neuen Paarung dazu, wird sie in `docs/design/tokens/kontrast.mjs` in die Liste `PAIRS` eingetragen.

<!-- ERZEUGT:kontrast START -->
<!-- ERZEUGT:kontrast ENDE -->

**Probe für Rot-Grün-Schwäche.** Die drei Zustände „in Ordnung“, „zu prüfen“ und „Problem“ sind die klassische Falle. Geprüft am 21.12.2026 an `muster/07-zustaende.html` mit dem Knopf „Ohne Farbe“ (Graustufen): Innerhalb jeder Gruppe von Zuständen unterscheidet sich jeder Zustand von jedem anderen durch die Form seines Zeichens und durch sein Wort. Das Ergebnis hängt damit nicht von einer Farbe ab.

### 3.5 Kontrastmodus

Die Anwendung bringt kein eigenes Design für den Kontrastmodus mit. Es gilt eine Regel: **Nichts darf nur durch seine Flächenfarbe erkennbar sein.** Im Kontrastmodus von Windows (`forced-colors`) ersetzt das System die Farben der Seite, Schatten entfallen. Deshalb hat jede erhöhte Fläche (Menü, Popover, Dialog, Meldung) einen Rahmen; Bausteine ohne sichtbaren Rahmen (Tooltip, Hauptschaltfläche, ausgewählte Zeile, getönte Marke) bekommen einen durchsichtigen Rahmen von 1, den das System dann einfärbt; der Fokusring ist eine `outline` und bleibt. Bei „Kontrast erhöhen“ am Mac (`prefers-contrast: more`) werden `color.border.subtle` und `color.border.default` durch `color.border.strong` ersetzt und `color.text.muted` durch `color.text.default`; mehr nicht. Am Bildschirm geprüft wird das erst, wenn ein Nutzer es braucht; in v0.1a gilt nur die Regel.

## 4. Schrift

### 4.1 Schriften

<!-- ERZEUGT:schrift START -->
<!-- ERZEUGT:schrift ENDE -->

Beide Schriften werden mit der Anwendung ausgeliefert und nie aus dem Netz geladen (Lizenz in Abschnitt 18). Gebraucht werden sechs Dateien: IBM Plex Sans in Regular (400), Italic (400 kursiv), Medium (500) und SemiBold (600); IBM Plex Mono in Regular (400) und Medium (500). Andere Gewichte gibt es nicht; fett (700) und dünn kommen nicht vor.

### 4.2 Textstile

Eine Komponente wählt einen Textstil, nie eine Schriftgröße. Die Zeilenhöhe ist immer eine ganze Zahl.

<!-- ERZEUGT:textstile START -->
<!-- ERZEUGT:textstile ENDE -->

### 4.3 Regeln

1. **Gewichte.** 400 für Text und Werte. 500 für das, was in einer Reihe von Gleichen heraussticht: aktiver Reiter, Titel im Kasten, Kopf einer Tabelle, Text einer Hauptschaltfläche. 600 für Überschriften. Kursiv nur in Markdown.
2. **Großbuchstaben und Sperrung** gibt es nicht. Keine Überschrift in Versalien.
3. **Kennungen** (`EL-003`) stehen immer in `text.key` und zurückgenommen (`color.text.muted`). So lassen sie sich in jeder Zeile vom Titel unterscheiden.
4. **Zahlen** stehen in Tabellen rechtsbündig. Die Ziffern von IBM Plex sind von Haus aus gleich breit; ein Schalter dafür ist nicht nötig. Die Einheit steht mit Leerzeichen dahinter und zurückgenommen: „150 g“.
5. **Datum und Zeit** in der Form `2026-12-19` und `2026-12-19 14:05`, Zeit in der Ortszeit des Rechners mit 24 Stunden. Keine Angaben wie „gestern“.
6. **Lange Texte.** In einer Zeile fester Höhe (Tabelle, Liste, Baum, Reiter, Kasten) wird gekürzt, mit Auslassungspunkten am Ende und dem ganzen Text im Tooltip. Der Titel im Kopf des Inspectors und Text in Dialogen und Meldungen brechen um. Im Kasten bei kleiner Zoomstufe steht der Titel in höchstens zwei Zeilen.
7. **Leere Werte** bleiben in Tabellen leer, ohne Strich. Im Inspector steht an ihrer Stelle zurückgenommen, was man eintragen kann: „Add description“.
8. **Markdown, gelesen** (`.markdown` in `muster/bausteine.css`, Muster `muster/05-inspector.html#markdown`): Fließtext in `text.body`; Überschrift 1 in `text.dialog-title`, Überschrift 2 in `text.section-title`, Überschrift 3 wie 2 mit Gewicht 500; Abstand zwischen Absätzen `space.4`; Listen mit Einzug `space.6`; Verweise in `color.text.link`, unterstrichen; Code in `text.code` auf `color.tone.neutral.bg`; Zitat mit linker Linie in `border.width.thick` und zurückgenommenem Text. Bilder und Tabellen in Markdown: Abschnitt 20.
9. **Markdown, im Editor** (CodeMirror; `.editor`): dieselbe Schrift wie die Oberfläche (`text.body`), nicht Festbreite. Die Zeichen der Auszeichnung (`#`, `*`, `` ` ``) bleiben sichtbar und sind zurückgenommen; Überschrift und Fettes in Gewicht 600; Code in `text.code`; Markierung in `color.state.selected`; Schreibmarke in `color.accent.default`. Rahmen und Fokus wie ein Eingabefeld.

## 5. Abstände und Maße

### 5.1 Abstände

Acht Stufen. Andere Abstände gibt es nicht.

<!-- ERZEUGT:abstaende START -->
<!-- ERZEUGT:abstaende ENDE -->

Regeln:

1. Zwischen Symbol und Text: `space.3`. Zwischen zwei Bedienelementen in einer Zeile: `space.4`. Innenrand von Leisten, Kopfzeilen und Abschnitten links und rechts: `space.5`. Zwischen Gruppen von Bedienelementen: `space.6`.
2. Zonen des Fensters haben keinen Abstand zueinander. Sie stoßen aneinander und sind durch eine Linie getrennt.
3. Zeilen einer Liste haben keinen Abstand zueinander; die Höhe der Zeile ist der Abstand.

### 5.2 Höhen, Breiten und Größen

<!-- ERZEUGT:masse START -->
<!-- ERZEUGT:masse ENDE -->

Regeln:

1. **Eine Zeilenhöhe.** Jede Zeile in einer Liste ist 26 hoch: Tabelle, Baum, Navigation, Menü, Inspector, Befunde, Befehlspalette. Jedes Bedienelement ist 26 hoch; die kleine Form (22) steht nur innerhalb einer Zeile, etwa das Kreuz an einer Verknüpfung.
2. **Klickfläche.** Mindestens 24 × 24 (`size.hit-target.min`). Ein Symbol von 16 in einer Schaltfläche von 26 erfüllt das. Wo ein Bedienelement kleiner gezeichnet ist (22), reicht seine Klickfläche bis 24.
3. **Feste Höhen** stehen nie als Zahl in einer Komponente, immer unter ihrem Namen.

### 5.3 Rundung, Rahmen, Erhöhung, Ebenen

<!-- ERZEUGT:formen START -->
<!-- ERZEUGT:formen ENDE -->

Regeln:

1. **Rundung.** 0 für alles, was am Fensterrand oder an einer Leiste anliegt. 2 für Bedienelemente, Kästen und Marken. 4 nur für das, was über dem Fenster schwebt. Größere Rundungen gibt es nicht; rund sind nur das Wartezeichen, der Knotenpunkt im Graph und der Punkt einer Einfachauswahl.
2. **Rahmen.** Immer 1. Die Stärke 2 steht nur für Fokus, Auswahl und die Markierung des Aktiven.
3. **Erhöhung.** Einen Schatten hat nur, was über dem Fenster schwebt: Menü, Popover und Objektauswahl (`shadow.menu`), Dialog, Befehlspalette und Meldung (`shadow.dialog`). Immer zusammen mit einem Rahmen in `color.border.default`. Flächen im Fenster haben nie einen Schatten; Karten mit Schatten gibt es nicht. Der Tooltip hat keinen Schatten.
4. **Ebenen.** Die Reihenfolge von unten nach oben steht in `z.*`. Eine Komponente benutzt nie eine eigene Zahl.

## 6. Symbole

### 6.1 Symbolsatz und Regeln

Symbolsatz: **Carbon Icons** (`@carbon/icons`, Lizenz in Abschnitt 18). Die Zuordnung „Bedeutung → Name im Symbolsatz“ steht in `docs/design/muster/symbole.json`; eine Komponente nennt die Bedeutung, nie den Namen bei Carbon.

1. **Größe.** Symbole werden nur in 16 (`size.icon.md`) und 32 (`size.icon.lg`) gezeichnet, nie dazwischen und nie skaliert. Grund: Carbon zeichnet auf einem Raster von 32 mit Strichstärke 2; bei 16 ist der Strich 1, bei 20 oder 24 entstünden Bruchteile von Bildpunkten. 32 steht nur in leeren Zuständen.
2. **Zeichnung.** Für 16 wird die eigene Zeichnung des Satzes genommen, wo es eine gibt (Ordner `svg/16`), sonst die für 32, verkleinert. Die Strichstärke wird nie verändert.
3. **Farbe.** Ein Symbol hat die Farbe seines Textes (`currentColor`). Neben Text ist es zurückgenommen (`color.text.muted`), unter dem Zeiger und im Aktiven wie der Text. Ein Zeichen eines Zustands hat den Ton des Zustands.
4. **Abstand** zum Text: `space.3`.
5. **Allein stehen** darf ein Symbol nur als Schaltfläche mit Symbol (Abschnitt 8.2): immer mit Tooltip, der sagt, was sie tut, und mit demselben Text für Vorleseprogramme.
6. **Zustand.** Ein Zustand erscheint als Zeichen **und** Wort (Statusanzeige, Abschnitt 8.6). Nur wo der Platz fehlt, steht das Zeichen allein: im Kasten des Graphen und im Zähler der Prüfleiste. Dort nennt der Tooltip das Wort.
7. **Kein Schmuck.** Ein Symbol steht nur, wo es eine Sache benennt: einen Objekttyp, einen Bereich, eine Aktion, einen Zustand. Nicht vor Überschriften, nicht in Fließtext.
8. **Ein Symbol je Bedeutung**, überall dasselbe. Der Objekttyp hat überall dasselbe Symbol: im Objekt-Verweis, im Kopf des Inspectors, im Graph, in der Suche.
9. **Marken.** Symbole mit den Namen `logo--…`, `ibm--…` und `watson…` werden nicht benutzt.

**Eigene Symbole.** Nur wenn der Satz für eine Bedeutung nichts hat und kein vorhandenes Symbol sie trägt. Dann: gezeichnet auf dem Raster 16 mit Strichstärke 1 (und, falls für einen leeren Zustand gebraucht, auf 32 mit Strichstärke 2), in der Formensprache von Carbon (gerade Linien, rechte Winkel, keine Füllung außer bei Zeichen von Zuständen). Das Symbol liegt in einem eigenen Ordner des Pakets `ui`, steht in `symbole.json` mit der Vorsilbe `own:` und wird dem Nutzer in der Skizze gezeigt. Ein verändertes Carbon-Symbol gilt als eigenes Symbol und wird als verändert gekennzeichnet (Bedingung der Lizenz).

### 6.2 Zuordnung

| Bedeutung | Schlüssel in `symbole.json` | Name bei Carbon | Benutzt in |
| --- | --- | --- | --- |
| **Bereiche** | | | |
| Liste der Projekte | `projects` | `folders` | Navigation |
| System | `system` | `tree-view--alt` | Navigation |
| Engineering | `engineering` | `tools` | Navigation |
| History | `history` | `recently-viewed` | Navigation |
| Portfolio, Dashboard, Planning, Files (später) | `portfolio`, `dashboard`, `planning`, `files` | `portfolio`, `dashboard`, `calendar`, `folder` | Navigation |
| App-Einstellungen | `settings` | `settings` | Navigation unten, Reiter |
| Projekteinstellungen | `project-settings` | `settings--adjust` | Menü am Projektnamen, Reiter |
| **Objekttypen** | | | |
| Element | `element` | `cube` | Objekt-Verweis, Kopf des Inspectors, Graph |
| Software-Element (Fachgebiet nur „Software“) | `software` | `code` | Kasten im Graph, Objekt-Verweis |
| Funktion | `function` | `function` | wie Element |
| Interface | `interface` | `connect` | wie Element |
| Anforderung | `requirement` | `list--checked` | wie Element |
| Notiz | `note` | `document` | wie Element |
| Testfall (v0.2), Meilenstein (v0.3) | `test-case`, `milestone` | `task`, `flag` | wie Element |
| **Ansichten** | | | |
| Graph-Ansicht | `view-graph` | `flow` | Navigation, Reiter |
| Tabellen-Ansicht | `view-table` | `table` | Navigation, Reiter |
| Strukturbaum | `view-tree` | `tree-view` | Navigation, Reiter |
| **Zustände** | | | |
| In Ordnung, erfüllt, bestanden, gesichert | `ok` | `checkmark--outline` | Statusanzeige, Kasten, Zähler |
| Zu prüfen | `review` | `unknown` | Statusanzeige, Kasten |
| Warnung, unvollständig | `warning` | `warning--alt` | Befund, Statusanzeige, Hinweisband |
| Problem, Fehler, nicht erfüllt, nicht bestanden | `problem` | `misuse` | Befund, Statusanzeige, Feld, Hinweisband |
| Hinweis | `info` | `information` | Befund, Hinweisband |
| Entwurf | `draft` | `circle-dash` | Statusanzeige |
| Freigegeben | `check` | `checkmark` | Statusanzeige; auch der Haken im Kästchen und im Menü |
| Nicht eingeordnet | `unplaced` | `undefined` | Kasten, Baum, Statusanzeige |
| Schreibgeschützt | `locked` | `locked` | Feld |
| Ausgeblendete Objekte | `view` | `view` | Verknüpfungen im Inspector („2 hidden“) |
| Veraltet (v0.2) | `stale` | `time` | Statusanzeige |
| Schwere blockierend, hoch, niedrig (v0.3) | `severity-blocking`, `severity-high`, `severity-low` | `error--filled`, `arrow--up`, `arrow--down` | Statusanzeige |
| Offen, in Arbeit (v0.3) | `issue-open`, `in-progress` | `radio-button`, `in-progress` | Statusanzeige |
| Von der KI vorgeschlagen (v0.6) | `ai` | `ai-label` | Kasten, Zeile |
| Importiert und schreibgeschützt (v0.5) | `imported` | `document--import` | Kasten, Zeile; dazu `locked` |
| Gilt nur für bestimmte Varianten (v0.4) | `variant` | `branch` | Kasten, Zeile |
| Nicht reproduzierbar (v0.2) | `not-reproducible` | `unlink` | Statusanzeige |
| Geändert seit dem Sichern (v0.1c) | `changed` | `dot-mark` | obere Leiste, Zeile |
| Liegt auf dem Rechner, nur bei GitHub, ohne Verbindung, Konflikt (v0.1b, v0.1c) | `on-computer`, `on-github`, `offline`, `conflict` | `laptop`, `cloud`, `cloud--offline`, `compare` | Zeile einer Datei, obere Leiste |
| **Aktionen** | | | |
| Suchen | `search` | `search` | obere Leiste, Kopfzeile, Objektauswahl |
| Rückgängig, Wiederholen | `undo`, `redo` | `undo`, `redo` | obere Leiste |
| Anlegen, Hinzufügen | `add` | `add` | Schaltfläche, Zeile „New …“ |
| Schließen, Entfernen | `close` | `close` | Reiter, Etikett, Filter-Marke, Dialog, Meldung |
| Mehr | `more` | `overflow-menu--horizontal` | Kopf des Inspectors, „More“ in Kopfzeilen |
| Menü (Windows) | `menu` | `menu` | obere Leiste |
| Navigation ein und aus | `panel-left` | `open-panel--left` | obere Leiste |
| Rechte Leiste ein und aus | `panel-right` | `open-panel--right` | obere Leiste |
| Prüfleiste auf und zu | `panel-bottom` | `open-panel--bottom` | Menü; in der Leiste selbst der Pfeil |
| Rechte Leiste teilen | `split` | `split-screen` | Kopf der rechten Leiste (ab v0.6) |
| Assistent | `assistant` | `chat` | rechte Leiste (ab v0.6) |
| Auf- und Zuklappen | `chevron-right`, `chevron-down` | `chevron--right`, `chevron--down` | Abschnitt, Baum, Subsystem, Gruppe. Rechts heißt zu, unten heißt auf |
| Aufklappmenü, Sortierung | `chevron-down`, `sort-up`, `sort-down` | `chevron--down`, `arrow--up`, `arrow--down` | Auswahl, Kopf einer Spalte |
| Weitere Pfeile | `chevron-up`, `chevron-left` | `chevron--up`, `chevron--left` | Prüfleiste, Zurück |
| Bearbeiten | `edit` | `edit` | Wert im Inspector unter dem Zeiger |
| Löschen | `trash` | `trash-can` | Menü |
| Kopieren | `copy` | `copy` | Menü („Copy key“) |
| Verknüpfen | `link` | `link` | Menü („Link to“) |
| Im Graph zeigen, Anordnen | `show-in-graph`, `arrange` | `flow` | Menü, Kopfzeile des Graphen |
| Öffnen | `open` | `launch` | Menü |
| Filter | `filter` | `filter` | Kopfzeile |
| Gruppieren | `group` | `list--boxes` | Kopfzeile der Tabelle |
| Spalten | `columns` | `column` | Kopfzeile der Tabelle |
| Ebenen | `layers` | `layers` | Kopfzeile des Graphen |
| Alles zeigen | `fit` | `fit-to-screen` | Kopfzeile des Graphen |
| Vergrößern, Verkleinern | `zoom-in`, `zoom-out` | `zoom--in`, `zoom--out` | Kopfzeile des Graphen |
| Verknüpfungen aufklappen und zuklappen | `expand`, `collapse` | `row--expand`, `row--collapse` | Popover der zusammengefassten Linie |
| Ziehgriff | `grip` | `draggable` | Wahl der Spalten |
| Datum | `calendar` | `calendar` | Feld für Datum, Karte im Board |
| Sicherungskopie einspielen | `restore` | `reset` | Projektliste, Befund |
| Ordner zeigen | `folder-open` | `folder--open` | Projektliste |
| Diagnosedatei speichern | `diagnostics` | `document--download` | Dialog, Menü |
| Ausführen in der Befehlspalette | `enter` | `arrow--right` | Befehlspalette |
| Minus, Strich | `subtract` | `subtract` | teilweise angekreuztes Kästchen |
| Fensterknöpfe in Mustern | `win-minimize`, `win-maximize`, `win-close` | `subtract`, `checkbox`, `close` | nur Musterseiten. In der Anwendung zeichnet sie das Betriebssystem |

Braucht eine spätere Stufe ein Symbol für eine neue Bedeutung, sucht sie es in Carbon, trägt es in `symbole.json` ein und nennt es in ihrer Skizze.

## 7. Aufbau des Fensters und eines Bildschirms

Das Fenster hat fünf Zonen (`.window` in `muster/bausteine.css`, Muster `muster/01-fenster.html#fenster`): oben die obere Leiste über die ganze Breite; darunter links die Navigation, in der Mitte die Arbeitsfläche mit Reitern, rechts die rechte Leiste; unter der Arbeitsfläche die Prüfleiste. Navigation und rechte Leiste reichen bis zum unteren Fensterrand; die Prüfleiste liegt nur unter der Arbeitsfläche.

### 7.1 Obere Leiste

- **Zweck:** Titelleiste des Fensters und der Ort für alles, was das ganze Projekt betrifft.
- **Aufbau,** von links: am Mac der freie Platz für die Fensterknöpfe, unter Windows der Menü-Knopf; Knopf „Navigation ein und aus“; Name des Projekts als Schaltfläche mit Pfeil (öffnet das Menü mit „Project settings“, „Switch project“, „Close project“); ab v0.4 daneben der Umschalter der Variante. In der Mitte das Feld „Search or run a command“ mit dem Kürzel am rechten Rand. Rechts: Undo, Redo; ab v0.1c nach einer senkrechten Linie der Stand des Sicherns (Zeichen und Wort); ganz rechts Knopf „Rechte Leiste ein und aus“; unter Windows der freie Platz für die Fensterknöpfe.
- **Maße:** Höhe `size.topbar.height`; Innenrand `space.4`; drei Spalten, die mittlere höchstens `size.topbar.command-width`; Fläche `color.surface.window`; unten eine Linie in `color.border.default`.
- **Zustände:** Die Knöpfe sind Schaltflächen nur mit Symbol (Abschnitt 8.2). Undo und Redo sind deaktiviert, wenn es nichts gibt; ihr Tooltip nennt die Aktion: „Undo: Rename element“ und das Kürzel. Die beiden Knöpfe für die Leisten sind eingeschaltet, solange die Leiste sichtbar ist. Der Projektname: unter dem Zeiger `color.state.hover`, gedrückt `color.state.pressed`. Das Feld „Suche und Befehle“ sieht aus wie ein Eingabefeld, ist aber eine Schaltfläche: Ein Klick öffnet die Befehlspalette; unter dem Zeiger Rahmen in `color.border.strong`.
- **Tastatur:** `⌘K` öffnet die Befehlspalette, `⌘B` und `⇧⌘B` schalten die Leisten.
- **Nie:** kein Logo, kein Name der Anwendung, keine Reiter, keine Aktionen einer einzelnen Ansicht.
- **Muster:** `muster/01-fenster.html#obere-leiste`; Vorlage `.topbar`, `.command-field`.

### 7.2 Navigation

- **Zweck:** die Bereiche der Anwendung und ihre Ansichten.
- **Aufbau:** eine Zeile je Bereich mit Symbol und Name. Der Bereich, in dem die aktive Ansicht liegt, ist aufgeklappt und zeigt darunter seine Ansichten, eingerückt und ohne Symbol. Ein Klick auf einen Bereich klappt ihn auf und öffnet seine erste Ansicht (oder die zuletzt benutzte); ein Klick auf eine Ansicht öffnet sie als Reiter oder macht ihren Reiter aktiv. Ganz unten, über einer Linie, steht „Settings“. Bereiche in v0.1a, von oben: Projects, System (System graph, Structure, Elements, Functions, Interfaces), Engineering (Requirements), History (Notes). Gespeicherte Ansichten des Nutzers erscheinen nicht in der Navigation, sondern im Knopf der Ansicht in der Kopfzeile (Abschnitt 10.6).
- **Maße:** Breite `size.nav.width`, zugeklappt `size.nav.collapsed-width`; Zeile `size.row.md`; Innenrand `space.4`; Abstand der Zeilen `space.1`; Fläche `color.surface.window`; rechts eine Linie in `color.border.default`.
- **Zugeklappt:** nur die Symbole der Bereiche, je 26 × 26; ein Klick auf ein Symbol öffnet die erste Ansicht des Bereichs, alle Ansichten erreicht man über die Befehlspalette. Der Tooltip nennt den Namen des Bereichs und das Kürzel.

| Zustand | Fläche | Text | Sonstiges |
| --- | --- | --- | --- |
| normal | keine | `color.text.default`; Ansichten `color.text.muted` | Symbol `color.text.muted` |
| Zeiger darüber | `color.state.hover` | wie normal | |
| gedrückt | `color.state.pressed` | wie normal | |
| Fokus | wie normal | wie normal | Fokusring innen |
| Bereich offen | keine | Gewicht 500 | Symbol `color.text.default` |
| aktive Ansicht | `color.state.selected` | `color.text.link`, Gewicht 500 | Kante links, 2 breit, `color.accent.default` |
| deaktiviert, schreibgeschützt, Fehler, lädt | entfällt | | |

- **Tastatur:** `⌘1` bis `⌘9` öffnen den Bereich an dieser Stelle; in der Navigation bewegen `↑` `↓` den Fokus, `↵` öffnet.
- **Nie:** keine Zähler, keine Zustände, keine zweite Ebene unter den Ansichten.
- **Muster:** `muster/01-fenster.html#navigation`; Vorlage `.nav`.

### 7.3 Arbeitsfläche und Reiter

- **Zweck:** Hier steht die Ansicht. Mehrere Ansichten, auch aus verschiedenen Bereichen, können als Reiter offen sein.
- **Aufbau:** oben die Zeile der Reiter, darunter die Ansicht des aktiven Reiters (Aufbau in Abschnitt 7.9). Ein Reiter zeigt das Symbol der Ansicht, ihren Namen und ein Kreuz zum Schließen; das Kreuz ist am aktiven Reiter und unter dem Zeiger sichtbar. Eine Ansicht ist höchstens einmal offen. Passen nicht alle Reiter in die Zeile, steht rechts der Knopf „n more“ mit einem Menü der übrigen. Einen Knopf „neuer Reiter“ gibt es nicht; Reiter entstehen aus der Navigation, der Befehlspalette und aus „Open“. Auch „Project settings“ und „Settings“ sind Reiter. Welche Reiter offen sind, merkt sich der Rechner je Projekt.
- **Maße:** Zeile der Reiter `size.tab.height` auf `color.surface.window`, unten eine Linie in `color.border.default`; Reiter zwischen `size.tab.min-width` und `size.tab.max-width`, Innenrand links `space.5`, rechts `space.3`; zwischen zwei Reitern eine Linie in `color.border.subtle`.

| Zustand | Fläche | Text | Sonstiges |
| --- | --- | --- | --- |
| nicht aktiv | keine | `color.text.muted` | Kreuz unsichtbar |
| Zeiger darüber | `color.state.hover` | `color.text.default` | Kreuz sichtbar |
| aktiv | `color.surface.content` | `color.text.default`, Gewicht 500 | Linie oben, 2 hoch, `color.accent.default`; der Reiter überdeckt die Linie unter der Zeile |
| Fokus | wie zuvor | wie zuvor | Fokusring innen |
| gedrückt, deaktiviert, Fehler, lädt | entfällt | | |

- **Tastatur:** `⌃⇥` und `⌃⇧⇥` wechseln den Reiter, `⌘W` schließt den aktiven. In der Zeile der Reiter bewegen `←` `→` den Fokus.
- **Nie:** keine Reiter in Reitern in der Arbeitsfläche; kein Ziehen eines Reiters aus dem Fenster.
- **Muster:** `muster/01-fenster.html#reiter`; Vorlage `.tabs`, `.tab`.

### 7.4 Rechte Leiste

- **Zweck:** der Inspector (Abschnitt 11) und, ab v0.6, der Assistent.
- **Aufbau:** Bis v0.6 steht oben nur der Titel „Inspector“. Ab v0.6 stehen dort zwei kleine Reiter „Inspector“ und „Assistant“ und rechts ein Knopf, der die Leiste teilt: oben der Inspector, unten der Assistent, getrennt durch eine Linie in `color.border.default`; ein zweiter Klick macht wieder Reiter daraus. Die Leiste lässt sich mit dem Knopf in der oberen Leiste ganz einklappen.
- **Maße:** Breite `size.inspector.width`, zwischen `size.inspector.min-width` und `size.inspector.max-width`; Kopf `size.tab.height`; Fläche `color.surface.panel`; links eine Linie in `color.border.default`.
- **Muster:** `muster/01-fenster.html#rechte-leiste`; Vorlage `.side`, `.mini-tabs`.

### 7.5 Prüfleiste

Lage und Maße hier, der Inhalt in Abschnitt 12. Sie liegt unter der Arbeitsfläche, auf `color.surface.panel`, oben eine Linie in `color.border.default`. Zugeklappt ist sie eine Zeile (`size.review.collapsed-height`), aufgeklappt `size.review.default-height` hoch, mit der oberen Kante ziehbar, mindestens `size.review.min-height`. Muster: `muster/01-fenster.html#pruefleiste`; Vorlage `.review`.

### 7.6 Einstellungen

Es gibt zwei, und beide öffnen als Reiter der Arbeitsfläche, nie als eigenes Fenster oder Dialog:

| Einstellung | Wo sie sitzt | Inhalt in v0.1a |
| --- | --- | --- |
| „Project settings“ | im Menü am Projektnamen in der oberen Leiste | Name und Beschreibung des Projekts; Module ein- und ausblenden (je ein Schalter) |
| „Settings“ (der Anwendung) | unten in der Navigation; im Menü; `⌘,` | Abschnitt „Appearance“: „Theme“ (System, Light, Dark) und „Interface size“ |

Aufbau einer Einstellungs-Seite: Innenrand `space.6`; Inhalt linksbündig und höchstens `size.form.max-width` breit; je Thema ein Abschnitt mit Überschrift in `text.section-title` und einer Linie darunter; darin je Einstellung eine Zeile mit der Beschriftung links und dem Bedienelement rechts, darunter wenn nötig ein Satz in `text.small`, zurückgenommen. Eine Änderung gilt sofort; einen Knopf „Speichern“ gibt es nicht. Muster: `muster/01-fenster.html#einstellungen`.

### 7.7 Liste der Projekte

- **Zweck:** die Startseite, bis in v0.1c das Portfolio kommt. Sie ist der Bereich „Projects“.
- **Aufbau:** eine Seite mit Überschrift „Projects“ in `text.object-title`, rechts daneben die Hauptschaltfläche „Create project“; darunter die Tabelle (Abschnitt 10) mit den Spalten Name, Last opened, Objects. Unter dem Zeiger und in der ausgewählten Zeile stehen rechts die Aktionen „Open“ und ein Menü mit „Show in Finder“ (Windows: „Show in File Explorer“), „Restore backup“ und „Remove project“. Lässt sich ein Projekt nicht öffnen, steht in seiner Zeile statt der Zahl die Statusanzeige „Can’t open“, der Grund als Satz und „Restore backup“. Ist die Liste leer: leerer Zustand (Abschnitt 15.2).
- **Ohne offenes Projekt** zeigt das Fenster nur die obere Leiste und diese Seite: keine Navigation, keine rechte Leiste, keine Prüfleiste; in der oberen Leiste fehlen dann Projektname, Undo und Redo. **Mit offenem Projekt** ist sie ein Reiter wie jede Ansicht.
- **Maße:** Innenrand der Seite `space.6`.
- **Tastatur:** `↵` öffnet das Projekt der gewählten Zeile.
- **Muster:** `muster/06-meldungen.html#projektliste`, `#dialog` („Create project“, „Remove project“, „Restore a backup“); Vorlage `.page`.

### 7.8 Leisten in der Größe ändern und einklappen

Die Grenze zwischen zwei Zonen ist eine Linie von 1 in `color.border.default`; die Greiffläche darum ist `size.handle.width` breit. Unter dem Zeiger, beim Ziehen und mit Fokus wird die Linie 2 breit in `color.accent.default`. Ein Doppelklick stellt die Vorgabe her. Per Tastatur: Fokus auf der Grenze, dann `←` `→` (bei der Prüfleiste `↑` `↓`) in Schritten von 8. Ziehbar sind die rechte Leiste und die Höhe der Prüfleiste; die Navigation hat feste Breite und ist nur auf oder zu. Eingeklappt wird mit den Knöpfen der oberen Leiste und dem Pfeil in der Prüfleiste. Größe und Zustand der Leisten merkt sich der Rechner. Muster: `muster/01-fenster.html#leisten`; Vorlage `.handle`.

### 7.9 Regeln für den Aufbau eines neuen Bildschirms

Nach diesen Regeln zeichnet die leitende Sitzung jede Skizze.

1. **Ein Bildschirm ist eine Ansicht in einem Reiter.** Kein eigenes Fenster, keine Seite, die die Navigation verdeckt. Einzige Ausnahme ist die Liste der Projekte, solange kein Projekt offen ist.
2. **Aufbau von oben nach unten:** die Kopfzeile der Ansicht (`size.viewbar.height`); wenn Filter gesetzt sind, die Zeile der Filter-Marken; wenn nötig ein Hinweisband; dann der Inhalt, der den Rest füllt. Nur der Inhalt rollt, nie die ganze Ansicht.
3. **Kopfzeile, links:** was gezeigt wird. Zuerst der Knopf der gespeicherten Ansicht (Name und Pfeil), dann die Bedienelemente, die die Anzeige verändern, in der Reihenfolge vom Groben zum Feinen: Ebenen („Layers“), Filter, Gruppierung („Group“), Spalten („Columns“).
4. **Kopfzeile, rechts:** die Werkzeuge der Ansicht (Suche in der Ansicht, Anordnen, Zoom) und ganz rechts die eine Aktion zum Anlegen, als gewöhnliche Schaltfläche mit Pluszeichen und Namen („New element“).
5. **Abstände in der Kopfzeile:** Innenrand `space.5`, zwischen Bedienelementen `space.4`, zwischen der linken und der rechten Gruppe der freie Platz. Schaltflächen in der Kopfzeile sind von der Art „unauffällig“ oder „normal“, nie die Hauptaktion.
6. **Bei wenig Platz** wandern Bedienelemente der Kopfzeile von rechts her in ein Menü „More“; die Aktion zum Anlegen und der Knopf der Ansicht bleiben.
7. **Hauptschaltfläche (blau):** höchstens eine je Dialog, je leerem Zustand und auf der Seite der Projekte. In der Kopfzeile einer Ansicht nie.
8. **Eine Ansicht zeigt viele Objekte, der Inspector eines.** Einzelheiten zu einem Objekt stehen nie in der Ansicht selbst und nie in einem Dialog, sondern im Inspector. Eine Ansicht öffnet für ein Objekt keine eigene Seite.
9. **Jede Liste ist die Tabelle** aus Abschnitt 10. Keine Raster aus Karten. Karten gibt es nur im Board (ab v0.3), klein und dicht (Abschnitt 8.22).
10. **Flächen:** Der Inhalt liegt auf `color.surface.content`. Eine Ansicht führt keine neue Flächenfarbe ein. Gegliedert wird mit Linien und Abständen, nicht mit getönten Kästen.
11. **Auswahl** sieht überall gleich aus: `color.state.selected` und eine Kante oder ein Rahmen in `color.accent.default`; im Bereich ohne Fokus `color.state.selected-inactive`. Was in einer Ansicht ausgewählt ist, zeigt der Inspector.
12. **Zustände** erscheinen immer als Statusanzeige (Zeichen und Wort) mit dem Ton aus Abschnitt 13. Eine Ansicht erfindet keine eigene Darstellung.
13. **Nichts da, Warten, Fehler:** immer nach Abschnitt 15. Eine leere Fläche ohne Erklärung gibt es nicht.
14. **Kontextmenü:** An jedem Objekt dieselben Aktionen in derselben Reihenfolge (Abschnitt 8.10). Eine Ansicht darf eigene Einträge darunter ergänzen.
15. **Tastatur:** Jede Aktion der Ansicht ist per Tastatur erreichbar und steht in der Befehlspalette (Abschnitt 14).
16. **Speichern:** Jede Änderung gilt sofort und lässt sich zurücknehmen. Einen Knopf „Speichern“ gibt es in keiner Ansicht.
17. **Text** kommt aus der Textsammlung und folgt Abschnitt 17. **Werte** kommen aus den benannten Werten.
18. **Ansichten späterer Stufen** (Dashboard, Planung, Dateien, Verlauf) folgen denselben Regeln; was sie darüber hinaus brauchen, steht in Abschnitt 20.

Muster der Kopfzeile: `muster/03-systemgraph.html#ansicht-kopf`, `muster/04-tabelle.html#tabelle`; Vorlage `.viewbar`.

## 8. Bausteine

Jeder Steckbrief nennt Zweck, Aufbau, Maße, Zustände, Tastatur, was nie geschieht, und das Muster. Die genaue Vorlage ist die genannte Klasse in `docs/design/muster/bausteine.css`. In den Tabellen der Zustände heißt „wie normal“: unverändert gegenüber der Zeile „normal“. Zustände, die bei einem Baustein nicht vorkommen, stehen in der letzten Zeile mit „entfällt“.

**Was für alle gilt:**

- Der Fokus sieht an jedem Baustein gleich aus (Abschnitt 14.1).
- Ein Wechsel der Farbe unter dem Zeiger und beim Drücken dauert `motion.duration.fast`.
- Ein deaktivierter Baustein reagiert nicht auf den Zeiger und bekommt keinen Fokus. Sein Tooltip sagt, warum er deaktiviert ist, wenn das nicht offensichtlich ist.
- Bedienelemente kommen ohne Aussehen aus Radix; ihr Zustand steht dort als Merkmal am Element (`data-state`, `data-disabled`, `data-highlighted`). Das Aussehen kommt allein aus diesen Steckbriefen.

### 8.1 Schaltfläche (button)

- **Zweck:** eine Aktion auslösen.
- **Aufbau:** Text; davor wahlweise ein Symbol. Der Text nennt die Aktion mit Verb und Gegenstand („Create project“).
- **Arten:** *normal* für jede Aktion. *Hauptaktion* (`primary`, blau): höchstens eine je Dialog, leerem Zustand oder Seite; nie in der Kopfzeile einer Ansicht. *Unauffällig* (`subtle`, ohne Rahmen): in Leisten und Kopfzeilen, wo ein Rahmen ablenkt. *Gefährlich* (`danger`, rot): nur die Schaltfläche, die wirklich löscht oder verwirft, und nur im Dialog. *Eingeschaltet* (`aria-pressed`): eine normale Schaltfläche, die etwas ein- und ausschaltet, etwa eine Ebene im Graph.
- **Maße:** Höhe `size.control.md`, klein `size.control.sm`; Innenrand links und rechts `space.5`, klein `space.4`; Abstand Symbol zu Text `space.3`; Rundung `radius.sm`; Rahmen `border.width.thin`; Schrift `text.body`, bei Hauptaktion und gefährlich Gewicht 500.

| Zustand | normal | Hauptaktion | unauffällig | gefährlich |
| --- | --- | --- | --- | --- |
| normal | Fläche `color.surface.content`, Rahmen `color.border.control`, Text `color.text.default`, Symbol `color.text.muted` | Fläche und Rahmen `color.accent.default`, Text `color.text.on-accent` | keine Fläche, kein Rahmen, Text `color.text.default` | Fläche und Rahmen `color.danger.default`, Text `color.text.on-danger` |
| Zeiger darüber | Fläche `color.state.hover`, Rahmen `color.border.strong` | Fläche und Rahmen `color.accent.hover` | Fläche `color.state.hover` | Fläche und Rahmen `color.danger.hover` |
| gedrückt | Fläche `color.state.pressed`, Rahmen `color.border.strong` | Fläche und Rahmen `color.accent.pressed` | Fläche `color.state.pressed` | wie Zeiger darüber |
| Fokus | Fokusring außen | ebenso | ebenso | ebenso |
| eingeschaltet | Fläche `color.accent.soft`, Rahmen `color.accent.default`, Text und Symbol `color.text.link` | entfällt | entfällt | entfällt |
| deaktiviert | Fläche `color.surface.disabled`, Rahmen `color.border.subtle`, Text `color.text.disabled`, Gewicht 400 | ebenso | keine Fläche, Text `color.text.disabled` | wie normal deaktiviert |
| lädt | Die Schaltfläche ist deaktiviert; an der Stelle ihres Symbols steht das Wartezeichen, der Text bleibt | ebenso | ebenso | ebenso |
| ausgewählt, schreibgeschützt, Fehler | entfällt | | | |

- **Tastatur:** `Leertaste` oder `↵` löst aus.
- **Nie:** keine Schaltfläche nur mit „OK“, „Yes“ oder „No“; keine zwei Hauptaktionen nebeneinander; keine Schaltfläche, die breiter wird als ihr Text verlangt, außer in schmalen Formularen.
- **Muster:** `muster/02-bedienelemente.html#schaltflaeche`; Vorlage `.button`.

**Aktion, die wie Text aussieht** (`.link`): Text in `color.text.link`, unter dem Zeiger unterstrichen. Für eine Aktion am Ende einer Zeile oder eines Satzes, etwa „Show“ in einem Befund oder „Undo“ in einer Meldung (dort mit Gewicht 500, `.link-button`). Nie für die Hauptaktion eines Dialogs.

### 8.2 Schaltfläche nur mit Symbol (icon-button)

- **Zweck:** eine häufige Aktion auf engem Raum.
- **Aufbau:** ein Symbol in 16, mittig. Immer mit Tooltip (Name der Aktion und Kürzel) und demselben Text für Vorleseprogramme.
- **Maße:** `size.control.md` im Quadrat; innerhalb einer Zeile `size.control.sm`; Rundung `radius.sm`; kein Rahmen.

| Zustand | Fläche | Symbol |
| --- | --- | --- |
| normal | keine | `color.text.muted` |
| Zeiger darüber | `color.state.hover` | `color.text.default` |
| gedrückt | `color.state.pressed` | `color.text.default` |
| Fokus | wie normal | wie normal; Fokusring außen |
| eingeschaltet | `color.accent.soft` | `color.text.link` |
| deaktiviert | keine | `color.text.disabled` |
| ausgewählt, schreibgeschützt, Fehler, lädt | entfällt | |

- **Nie:** ohne Tooltip; für eine Aktion, die löscht, ohne Rückfrage oder Undo.
- **Muster:** `muster/02-bedienelemente.html#schaltflaeche`; Vorlage `.icon-button`.

### 8.3 Eingabefeld (field)

- **Zweck:** einen Wert eingeben: Text einzeilig, Text mehrzeilig, Zahl, Zahl mit Einheit, Datum.
- **Aufbau:** Rahmen, darin der Wert; davor wahlweise ein Symbol; bei „Zahl mit Einheit“ rechts, durch eine Linie abgeteilt, die Einheit als Auswahl. Im Formular steht die Beschriftung darüber in `text.label`, zurückgenommen; im Inspector steht sie links (Abschnitt 11.3). Der Platzhalter sagt, was man eintragen kann, und ist nie die einzige Beschriftung.
- **Arten:** einzeilig; mehrzeilig (mindestens drei Zeilen, `size.field.min-height-multiline`, wächst mit dem Text); Zahl (rechtsbündig); Zahl mit Einheit (Breite der Einheit `size.field.unit-width`); Datum (Eingabe in der Form `2026-12-19`, rechts ein Symbol, das einen Kalender als Popover öffnet).
- **Maße:** Höhe `size.control.md`; Innenrand `space.4`; Rundung `radius.sm`; Schrift `text.body`.
- **Speichern:** Der Wert wird übernommen, sobald das Feld den Fokus verliert oder `↵` gedrückt wird. Einen Knopf „Speichern“ gibt es nicht.

| Zustand | Fläche | Text | Rahmen | Sonstiges |
| --- | --- | --- | --- | --- |
| normal | `color.surface.content` | `color.text.default`; Platzhalter `color.text.placeholder` | `color.border.control` | |
| Zeiger darüber | wie normal | wie normal | `color.border.strong` | |
| Fokus | wie normal | wie normal | `color.state.focus`, dazu der Fokusring direkt am Rahmen | Der Rahmen wirkt doppelt so dick |
| Fehler | wie normal | wie normal | `color.tone.negative.border` | Darunter in `text.small` und `color.tone.negative.fg`: Zeichen „Problem“ und ein Satz, warum der Wert nicht geht |
| schreibgeschützt | `color.surface.disabled` | `color.text.default` | `color.border.subtle` | rechts das Symbol „Schloss“; Text lässt sich markieren und kopieren |
| deaktiviert | `color.surface.disabled` | `color.text.disabled` | `color.border.subtle` | |
| gedrückt, ausgewählt, lädt | entfällt | | | |

- **Tastatur:** `↵` übernimmt (einzeilig), `⌘↵` übernimmt (mehrzeilig), `Esc` verwirft die Eingabe und stellt den alten Wert her, `⇥` übernimmt und geht weiter.
- **Nie:** ein Feld ohne Beschriftung; eine Fehlermeldung als Dialog; ein Wert, der stillschweigend verändert wird.
- **Muster:** `muster/02-bedienelemente.html#eingabefeld`; Vorlage `.field`, `.field-message`.

### 8.4 Auswahl und Mehrfachauswahl (select)

- **Zweck:** einen oder mehrere Werte aus einer festen Liste wählen.
- **Aufbau:** Die Auswahl sieht aus wie ein Eingabefeld mit Pfeil nach unten am rechten Rand. Die Liste ist ein Menü (Abschnitt 8.10) unter dem Feld, so breit wie das Feld. Der gewählte Eintrag hat einen Haken links und die Fläche `color.state.selected`. Bei der Mehrfachauswahl stehen die gewählten Werte als Etiketten mit Kreuz im Feld, das Feld wächst in der Höhe; in der Liste hat jeder Eintrag ein Kontrollkästchen. Bei mehr als zehn Einträgen hat die Liste oben ein Suchfeld (gebaut wie die Objektauswahl, Abschnitt 8.9).
- **Zustände:** wie das Eingabefeld. Offen: Rahmen und Ring wie bei Fokus.
- **Tastatur:** `↵`, `Leertaste` oder `↓` öffnet; `↑` `↓` bewegen; `↵` wählt; Tippen springt zum Eintrag; `Esc` schließt ohne Änderung. Mehrfachauswahl: `Leertaste` kreuzt an, `⌫` im Feld entfernt den letzten Wert.
- **Nie:** eine Auswahl für zwei Werte, die sofort wirken (dafür der Schalter); der gewählte Eintrag nur durch Farbe markiert.
- **Muster:** `muster/02-bedienelemente.html#auswahl`; Vorlage `.field`, `.menu__item--selected`, `.field--tags`.

### 8.5 Kontrollkästchen, Schalter und Einfachauswahl

- **Kontrollkästchen** (`.checkbox`): für etwas, das erst mit einem weiteren Schritt wirkt (Module beim Anlegen eines Projekts, Spalten wählen). Kästchen `size.checkbox.size`, Rundung `radius.sm`, daneben mit `space.4` Abstand der Text.
- **Schalter** (`.switch`): für etwas, das sofort wirkt (ein Modul ein- und ausblenden). Eckig: Spur `size.switch.width` × `size.switch.height`, Griff `size.switch.thumb` im Quadrat. Ob er an ist, zeigt die Lage des Griffs (links aus, rechts an), nicht nur die Farbe.
- **Einfachauswahl** (`.radio`): für genau eine von wenigen Möglichkeiten, die erklärt werden müssen, etwa im Dialog zum Löschen. Punkt `size.checkbox.size`, rund; daneben der Text und darunter in `text.small`, zurückgenommen, die Erklärung.

| Zustand | Kontrollkästchen | Schalter | Einfachauswahl |
| --- | --- | --- | --- |
| aus | Fläche `color.surface.content`, Rahmen `color.border.control` | Spur wie Kästchen, Griff `color.text.muted` links | Kreis mit Rahmen `color.border.control` |
| an | Fläche und Rahmen `color.accent.default`, Haken `color.text.on-accent` | Spur `color.accent.default`, Griff `color.text.on-accent` rechts | Rahmen `color.accent.default`, innen ein Punkt in `color.accent.default` |
| teilweise | wie an, mit Strich statt Haken | entfällt | entfällt |
| Zeiger darüber | Rahmen `color.border.strong` | ebenso | ebenso |
| Fokus | Fokusring außen um das Kästchen | um die Spur | um den Kreis |
| deaktiviert | Fläche `color.surface.disabled`, Rahmen `color.border.subtle`, Text `color.text.disabled` | ebenso, Griff `color.text.disabled` | ebenso |
| gedrückt, schreibgeschützt, Fehler, lädt | entfällt | | |

- **Tastatur:** `Leertaste` schaltet; bei der Einfachauswahl bewegen `↑` `↓` die Wahl.
- **Nie:** ein runder Schalter; ein Schalter für etwas, das erst nach „Create“ wirkt.
- **Muster:** `muster/02-bedienelemente.html#kaestchen-schalter`, `muster/06-meldungen.html#dialog`.

### 8.6 Statusanzeige (status)

- **Zweck:** die eine Form, in der ein Zustand überall erscheint.
- **Aufbau:** Zeichen (16) und Wort, Abstand `space.3`, beide im Ton des Zustands (`color.tone.<ton>.fg`), auf der Fläche, auf der sie stehen, ohne eigenen Hintergrund und ohne Rahmen. Welcher Zustand welches Zeichen, Wort und welchen Ton hat, steht in Abschnitt 13.
- **Arten:** Zeichen und Wort (Regel); nur Zeichen mit Tooltip (im Kasten des Graphen, im Zähler der Prüfleiste).
- **Zustände:** keine eigenen; die Statusanzeige ist kein Bedienelement. Ist der Bearbeitungsstand änderbar, steht sie als Wert einer Auswahl (Abschnitt 8.4).
- **Nie:** eine farbige Pille; ein farbiger Punkt ohne eigene Form; ein Zustand nur als Farbe.
- **Muster:** `muster/02-bedienelemente.html#statusanzeige`, `muster/07-zustaende.html#zustaende`; Vorlage `.status`.

### 8.7 Etikett (tag)

- **Zweck:** ein kurzer Wert ohne Wertung: das Fachgebiet, ein gewählter Wert in der Mehrfachauswahl.
- **Aufbau:** Text in `text.small` in einem Rahmen; wo entfernbar, ein Kreuz rechts.
- **Maße:** Höhe `size.tag.height`, Innenrand `space.3`, Rundung `radius.sm`, Rahmen `color.border.default`, Fläche `color.surface.content`, Text `color.text.default`.
- **Zustände:** keine; nur das Kreuz reagiert (unter dem Zeiger `color.text.default`).
- **Nie:** farbige Etiketten; ein Etikett für einen Zustand (dafür die Statusanzeige).
- **Muster:** `muster/02-bedienelemente.html#etikett`; Vorlage `.tag`.

### 8.8 Objekt-Verweis (objref)

- **Zweck:** So erscheint jedes Objekt in einer Zeile, überall gleich.
- **Aufbau:** Symbol des Typs (zurückgenommen), Kennung in `text.key` (zurückgenommen), Titel in `text.body`; Abstand je `space.3`. Hat der Typ keine Kennung (Notiz, Ansicht), entfällt sie. Der Titel wird gekürzt, die Kennung nie.
- **Arten:** als Text (in einer Zeile, die selbst anklickbar ist); als Verweis (`.objref--link`): Der Titel ist unter dem Zeiger unterstrichen, ein Klick wählt das Objekt aus und zeigt es im Inspector, ein Doppelklick führt „Open“ aus; ausgeblendet (`.objref--hidden`): Symbol „Auge“ und der Text „2 hidden“, zurückgenommen, für Objekte ausgeblendeter Module.
- **Tastatur:** als Verweis mit `⇥` erreichbar; `↵` wie Klick; das Kontextmenü ist das des Objekts.
- **Nie:** ein Objekt nur mit Kennung oder nur mit Titel, wo Platz für beides ist; ein eigenes Aussehen je Ansicht.
- **Muster:** `muster/02-bedienelemente.html#objekt-verweis`; Vorlage `.objref`.

### 8.9 Objektauswahl zum Verknüpfen (picker)

- **Zweck:** ein Objekt als Ziel einer Verknüpfung wählen. Sie zeigt nur erlaubte Ziele.
- **Aufbau:** ein Popover: oben ein Suchfeld mit Lupe (der Platzhalter nennt, was gesucht wird, etwa „Elements that can satisfy this requirement“), darunter die Liste der Treffer als Objekt-Verweise, höchstens zehn Zeilen, dann rollt sie. Ohne Eingabe stehen die zuletzt benutzten und dann die übrigen erlaubten Objekte. Kein Treffer: ein Satz in `color.text.muted`.
- **Maße:** Breite `size.popover.width`; Suchzeile `size.control.md` plus `space.4`; Zeile `size.row.md`; Fläche `color.surface.raised`, Rahmen `color.border.default`, Rundung `radius.md`, `shadow.menu`.

| Zustand der Zeile | Fläche |
| --- | --- |
| normal | keine |
| Zeiger darüber | `color.state.hover` |
| markiert (Tastatur) | `color.state.selected` |
| alle anderen | entfällt |

- **Tastatur:** Tippen sucht; `↑` `↓` bewegen; `↵` verknüpft und schließt; `Esc` schließt.
- **Bau:** Radix hat keine Auswahl mit Suche; gebaut wird sie aus cmdk oder aus Popover und Liste.
- **Nie:** Objekte zeigen, mit denen die Beziehung nicht erlaubt ist; Objekte ausgeblendeter Module zeigen.
- **Muster:** `muster/05-inspector.html#verknuepfungen`; Vorlage `.picker`.

### 8.10 Menü und Kontextmenü (menu)

- **Zweck:** eine kurze Liste von Aktionen oder Werten.
- **Aufbau:** Zeilen mit wahlweise Symbol, Text und rechts dem Kürzel (zurückgenommen); Trennlinien zwischen Gruppen; wahlweise eine Überschrift der Gruppe in `text.label`. Ein Eintrag mit Untermenü hat rechts einen Pfeil.
- **Maße:** Breite zwischen `size.menu.min-width` und `size.menu.max-width`; Zeile `size.row.md`; Innenrand der Zeile `space.5`; oben und unten `space.2`; Fläche `color.surface.raised`; Rahmen `color.border.default`; Rundung `radius.md`; `shadow.menu`; Ebene `z.menu`.

| Zustand des Eintrags | Fläche | Text | Sonstiges |
| --- | --- | --- | --- |
| normal | keine | `color.text.default` | Symbol und Kürzel `color.text.muted` |
| Zeiger darüber, markiert | `color.state.hover` | wie normal | |
| gewählt (in einer Auswahl) | `color.state.selected` | wie normal | Haken links in `color.text.link` |
| deaktiviert | keine | `color.text.disabled` | |
| gefährlich | keine | `color.tone.negative.fg` | steht als letzter Eintrag, nach einer Trennlinie |
| Fokus | wie markiert | | Der markierte Eintrag ist der Fokus; kein Ring |
| gedrückt, schreibgeschützt, Fehler, lädt | entfällt | | |

- **Kontextmenü eines Objekts:** überall dieselben Einträge in dieser Reihenfolge: Open `↵`, Link to `⌘L`, Show in graph `⌘G` – Rename `F2`, Copy key – Delete `⌫` (gefährlich). Eine Ansicht darf darunter eigene Gruppen ergänzen (im Graph etwa „Collapse“ und „Expand“; in der Tabelle der Anforderungen „Derive requirement“). Für mehrere ausgewählte Objekte stehen nur die Einträge, die für alle gehen. Spätere Stufen ergänzen „Create task“ und „History“.
- **Was die Einträge tun:** „Open“ wählt das Objekt aus, zeigt es im Inspector und setzt den Fokus dorthin; zeigt die aktive Ansicht das Objekt nicht, öffnet vorher die Tabelle seines Typs und markiert seine Zeile. „Link to“ öffnet die Objektauswahl; davor steht, wenn mehrere Beziehungen möglich sind, ein Menü der erlaubten Beziehungen. „Show in graph“ öffnet den Systemgraph, klappt auf, was nötig ist, wählt das Objekt aus und holt es in die Mitte. „Rename“ macht den Titel an Ort und Stelle zum Eingabefeld. „Copy key“ legt die Kennung in die Zwischenablage. „Delete“ löscht nach den Regeln aus Abschnitt 15.3.
- **Tastatur:** `↑` `↓` bewegen, `→` öffnet ein Untermenü, `←` schließt es, `↵` löst aus, Tippen springt, `Esc` schließt.
- **Nie:** mehr als zwölf Einträge ohne Gruppen; Einträge verstecken statt deaktivieren; ein eigenes Kontextmenü auf den ziehbaren Flächen der oberen Leiste.
- **Muster:** `muster/06-meldungen.html#befehlspalette` (Kontextmenü), `muster/01-fenster.html#einstellungen` (Menü am Projektnamen); Vorlage `.menu`.

### 8.11 Tooltip und Popover

- **Tooltip** (`.tooltip`): sagt, was ein Bedienelement tut, und zeigt gekürzten Text ganz. Eine Zeile in `text.small`, Fläche `color.surface.tooltip`, Text `color.text.on-tooltip`, Innenrand `space.2` und `space.4`, Rundung `radius.sm`, kein Schatten, dazu ein durchsichtiger Rahmen für den Kontrastmodus. Das Kürzel steht dahinter als Hinweis auf eine Taste. Er erscheint nach `motion.delay.tooltip`, sofort, wenn schon einer offen war, und auch bei Fokus per Tastatur; er verschwindet, sobald der Zeiger geht oder eine Taste gedrückt wird. Er enthält nie Bedienelemente und nie eine Auskunft, die es sonst nirgends gibt.
- **Popover** (`.popover`): eine kleine Fläche, die an einem Baustein hängt und Bedienelemente enthalten darf: die Liste hinter einer zusammengefassten Linie, das Formular für einen Filter, die Wahl der Spalten. Breite `size.popover.width`, Innenrand `space.5`, Fläche `color.surface.raised`, Rahmen `color.border.default`, Rundung `radius.md`, `shadow.menu`, Ebene `z.popover`. Oben wahlweise ein Titel in `text.section-title`, unten rechts wahlweise Schaltflächen wie im Dialog. Es schließt mit `Esc`, mit einem Klick daneben und nach seiner Aktion; der Fokus geht zurück an den Baustein, der es geöffnet hat.
- **Muster:** `muster/02-bedienelemente.html#popover`.

### 8.12 Dialog

- **Zweck:** eine Entscheidung, ohne die es nicht weitergeht, oder eine Rückfrage vor etwas, das löscht (Abschnitt 15.1).
- **Aufbau:** mittig über dem abgedunkelten Fenster (`color.surface.scrim`). Oben der Titel in `text.dialog-title`: die Frage oder die Aktion, mit dem Namen des Objekts („Delete “Mainboard”?“). Darunter der Inhalt: ein Satz oder ein Formular; Zahlen der Folgen in einer Liste (`.fact-list`). Unten, über einer Linie, rechts die Schaltflächen: ganz rechts die ausführende, links daneben „Cancel“. Ein Kreuz oben rechts gibt es nur, wo es kein „Cancel“ gibt.
- **Arten:** Rückfrage (Breite `size.dialog.width-sm`); Formular (Breite `size.dialog.width-md`); Mitteilung mit nur „Close“.
- **Maße:** Innenrand `space.6`; Abstand der Teile `space.5`; Fläche `color.surface.raised`; Rahmen `color.border.default`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.dialog`.
- **Regeln:** Die ausführende Schaltfläche nennt die Aktion („Delete element“, „Create project“, „Restore backup“). Sie ist die Hauptaktion (blau); rot (gefährlich) nur, wenn sie löscht oder verwirft. Sie ist deaktiviert, solange ein Pflichtfeld leer ist. Lässt sich die Aktion zurücknehmen, sagt der Dialog das in einem Satz („You can undo this with one step.“).
- **Tastatur:** Der Fokus bleibt im Dialog. Er beginnt im ersten Feld; ohne Feld auf „Cancel“, wenn die Aktion löscht, sonst auf der ausführenden Schaltfläche. `Esc` ist „Cancel“. `↵` löst die Schaltfläche mit Fokus aus, `⌘↵` die ausführende. Beim Schließen geht der Fokus dorthin zurück, wo er war.
- **Nie:** ein Dialog für eine Fehlermeldung zu einem Feld, für einen Befund oder für eine Erfolgsmeldung; ein Dialog über einem Dialog; mehr als drei Schaltflächen.
- **Muster:** `muster/06-meldungen.html#dialog`; Vorlage `.dialog`, `.scrim`.

### 8.13 Meldung und Hinweisband

- **Meldung** (`.toast`): bestätigt, was gerade geschehen ist, oder sagt, warum etwas nicht ging. Unten rechts im Fenster, `space.6` vom Rand; Zeichen, Text, wahlweise eine Aktion als Text („Undo“), ein Kreuz. Breite zwischen `size.toast.min-width` und `size.toast.max-width`; Fläche `color.surface.raised`; Rahmen `color.border.default`, bei einer Ablehnung `color.tone.negative.border`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.toast`. Sie verschwindet nach `motion.duration.toast` von selbst; solange der Zeiger auf ihr ruht oder sie den Fokus hat, bleibt sie. Höchstens drei stehen übereinander, die neueste unten; eine neue Meldung derselben Art ersetzt die alte. Zeichen: Erfolg „in Ordnung“ in `color.tone.positive.fg`; Ablehnung „Problem“ in `color.tone.negative.fg`; sonst „Hinweis“ zurückgenommen.
- **Hinweisband** (`.banner`): für einen Zustand, der andauert und die Arbeit in dieser Ansicht oder im ganzen Projekt betrifft. Es liegt oben in der Arbeitsfläche unter der Kopfzeile der Ansicht (betrifft es das ganze Projekt: unter der Zeile der Reiter) und bleibt, bis der Grund weg ist oder der Nutzer es mit „Dismiss“ schließt. Zeichen, ein Satz, rechts höchstens zwei Aktionen. Mindesthöhe `size.banner.min-height`; unten eine Linie in `color.border.default`. Drei Arten: Hinweis (Fläche `color.surface.header`, Zeichen zurückgenommen), Warnung (Fläche `color.tone.attention.bg`, Zeichen `color.tone.attention.fg`), Problem (Fläche `color.tone.negative.bg`, Zeichen `color.tone.negative.fg`). Der Text ist immer `color.text.default`.
- **Tastatur:** Eine Meldung wird Vorleseprogrammen angesagt und nimmt den Fokus nicht weg. `⌘Z` wirkt wie ihr „Undo“.
- **Nie:** eine Meldung für etwas, das der Nutzer ohnehin sieht (ein angelegtes Element erscheint in der Tabelle; dafür keine Meldung); eine Meldung, die eine Entscheidung verlangt.
- **Muster:** `muster/06-meldungen.html#meldung`.

### 8.14 Kleine Reiter (mini-tabs)

Für zwei bis vier Ansichten innerhalb einer Leiste oder eines Popovers, etwa „Inspector“ und „Assistant“. Nur Text: nicht aktiv `color.text.muted`, unter dem Zeiger `color.text.default`, aktiv `color.text.default` mit Gewicht 600 und einer Linie unten, 2 hoch, in `color.accent.default`. Innenrand `space.4`. Tastatur: `←` `→`. Nie in der Arbeitsfläche als zweite Reihe von Reitern. Muster: `muster/01-fenster.html#rechte-leiste`; Vorlage `.mini-tab`.

### 8.15 Abschnitt mit Kopf (section)

- **Zweck:** Inhalt in einer Leiste gliedern, auf- und zuklappbar.
- **Aufbau:** Kopf mit Pfeil (rechts heißt zu, unten heißt auf), Titel in `text.section-title`, dahinter zurückgenommen die Anzahl, ganz rechts wahlweise eine Schaltfläche mit Symbol („Add“). Darunter der Inhalt. Über dem Kopf eine Linie in `color.border.subtle`.
- **Maße:** Kopf `size.section.header-height`, Innenrand links `space.4`.
- **Zustände:** Kopf unter dem Zeiger `color.state.hover`; Fokus: Ring innen. Ob ein Abschnitt offen ist, merkt sich der Rechner je Typ des Objekts.
- **Tastatur:** `↵` oder `Leertaste` klappt um; `→` auf, `←` zu.
- **Muster:** `muster/05-inspector.html#inspector`; Vorlage `.section`.

### 8.16 Rollbalken

Von der Anwendung gezeichnet, damit er auf Mac und Windows gleich aussieht (Radix `ScrollArea`). Er liegt über dem Inhalt und nimmt keinen Platz weg. Spur `size.scrollbar.width`, ohne Fläche; Griff `size.scrollbar.thumb` breit, mindestens `size.scrollbar.thumb-min-length` lang, Rundung `radius.sm`, `color.scrollbar.thumb`, unter dem Zeiger `color.scrollbar.thumb-hover`. Er ist sichtbar, solange gerollt wird oder der Zeiger über dem Bereich ist. Muster: `muster/02-bedienelemente.html#rollbalken`; Vorlage `.scrollbar`.

### 8.17 Hinweis auf eine Taste (kbd)

Ein Kürzel in `text.small`, zurückgenommen, in einem Rahmen (`color.border.default`, Rundung `radius.sm`, Innenrand `space.2`). Steht im Tooltip, in der Befehlspalette, im Feld „Suche und Befehle“. Im Menü steht das Kürzel ohne Rahmen rechts. Schreibweise je System: Abschnitt 2.5. Muster: `muster/02-bedienelemente.html#schaltflaeche`; Vorlage `.kbd`.

### 8.18 Befehlspalette (palette)

- **Zweck:** alles per Tastatur: hingehen, anlegen, Befehle ausführen, suchen. Ein Feld für alles.
- **Aufbau:** mittig im oberen Drittel des Fensters, ohne Abdunklung. Oben die Eingabezeile mit Lupe und dem Platzhalter „Search or run a command“. Darunter die Liste in Gruppen mit Überschrift: ohne Eingabe „Go to“ (die Ansichten), „Create“ (New element, New requirement, New note) und „Commands“ (alle Einträge des Menüs; zuerst Undo und Redo mit dem Namen der Aktion). Ein Eintrag: Symbol, Name, rechts das Kürzel. Unten eine Zeile mit den Tasten („↑ ↓ move“, „↵ run“, „Esc close“). Sobald getippt wird, sucht sie zugleich in den Befehlen und in den Objekten (Abschnitt 8.19).
- **Maße:** Breite `size.palette.width`; Eingabezeile `size.palette.input-height`; Zeile `size.row.md`; Liste höchstens `size.palette.max-list-height`, dann rollt sie; Fläche `color.surface.raised`; Rahmen `color.border.default`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.dialog`.

| Zustand des Eintrags | Fläche | Sonstiges |
| --- | --- | --- |
| normal | keine | Symbol `color.text.muted` |
| Zeiger darüber | `color.state.hover` | |
| markiert | `color.state.selected` | Kante links, 2 breit, `color.accent.default`. Es ist immer genau ein Eintrag markiert |
| deaktiviert | keine | Text `color.text.disabled`; der Eintrag bleibt in der Liste |
| alle anderen | entfällt | |

- **Tastatur:** `⌘K` öffnet und schließt; `↑` `↓` bewegen; `↵` führt aus; `Esc` schließt. Der Fokus bleibt in der Eingabezeile.
- **Bau:** cmdk; der markierte Eintrag trägt dort `data-selected="true"`.
- **Nie:** ein Befehl, den es nur hier gibt und der nirgends sonst erreichbar wäre, außer Befehlen für Fehlersuche.
- **Muster:** `muster/06-meldungen.html#befehlspalette`; Vorlage `.palette`.

### 8.19 Suche

Die Suche ist die Befehlspalette, sobald getippt wird. Treffer stehen in Gruppen je Typ in der Reihenfolge Elements, Functions, Interfaces, Requirements, Notes, darüber passende Befehle unter „Commands“. Ein Treffer ist ein Objekt-Verweis; rechts steht zurückgenommen, wo es liegt (das übergeordnete Element) oder sein Zustand, bei Notizen das Datum. Der gefundene Teil ist hervorgehoben: Gewicht 600 auf `color.accent.soft` (`.match`). Gesucht wird in Kennung, Titel, Beschreibung und Notiztext; Objekte ausgeblendeter Module fehlen. Je Gruppe höchstens fünf Treffer, darunter „Show all n“. `↵` führt „Open“ aus, `⌘↵` „Show in graph“; die Fußzeile nennt beides. Kein Treffer: „No results for “…”. The search covers keys, titles, descriptions and notes.“ Die Suche **in einer Ansicht** (Lupe in der Kopfzeile, `⌘F`) filtert oder markiert nur in dieser Ansicht (Graph: Abschnitt 9.11). Muster: `muster/06-meldungen.html#suche`.

### 8.20 Warten (waiting, progress)

1. Dauert etwas kürzer als `motion.delay.waiting`, zeigt die Anwendung nichts.
2. Dauert es länger: ein Wartezeichen (Ring von 16, Strich 2, ein Viertel in `color.accent.default`, der Rest `color.border.default`, eine Umdrehung in `motion.duration.spin`) und daneben ein Wort mit Auslassungspunkten („Arranging…“, „Opening…“), zurückgenommen. Das Wartezeichen steht nie ohne Wort.
3. Ist die Dauer bekannt: ein Balken, `size.progress.height` hoch, Spur `color.border.subtle`, Füllung `color.accent.default`, darüber der Text mit Zahl („Reading 120 of 400 objects“).
4. Das Wartezeichen steht dort, wo das Ergebnis erscheinen wird: an der Stelle der Schaltfläche, in der Mitte der Ansicht. Das Fenster bleibt bedienbar. Was länger als fünf Sekunden dauern kann, hat „Cancel“.
5. Platzhalter-Flächen, die den Inhalt vortäuschen, gibt es nicht.

Muster: `muster/02-bedienelemente.html#warten`; Vorlage `.waiting`, `.spinner`, `.progress`.

### 8.21 Leerer Zustand (empty)

- **Aufbau:** mittig in der Fläche: ein Symbol in 32, zurückgenommen (nur in der vollen Form); eine Überschrift in `text.section-title`; ein Satz, zurückgenommen, der sagt, wie man anfängt, höchstens 44 Zeichen breit je Zeile; höchstens eine Schaltfläche. Abstand der Teile `space.4`, Rand `space.8`.
- **Arten:** volle Form für eine ganze Ansicht; kurze Form ohne Symbol für eine Leiste oder einen Abschnitt („Nothing selected“).
- **Nie:** eine Zeichnung, ein Ausrufezeichen, mehrere Schaltflächen, ein Scherz.
- **Muster:** `muster/06-meldungen.html#leer`; Vorlage `.empty`. Die Texte der Stufe: Abschnitt 15.2.

### 8.22 Karte im Board (ab v0.3)

Wert jetzt, gebaut ab v0.3. Klein und dicht, keine Kachel. Spalte und Karte `size.board.card-width` breit, Abstand der Spalten `size.board.column-gap`. Kopf der Spalte: Titel in `text.section-title`, dahinter zurückgenommen die Anzahl, unten eine Linie. Karte: Rahmen `color.border.default`, Fläche `color.surface.content`, Rundung `radius.sm`, kein Schatten, Innenrand `space.4`; oben der Titel in höchstens zwei Zeilen; darunter eine Zeile in `text.small`, zurückgenommen: Kennung, Datum mit Symbol, Objekt-Verweis auf das Bezugsobjekt. Ein überfälliges Datum steht in `color.tone.negative.fg` mit dem Zeichen „Problem“.

| Zustand | Fläche | Rahmen | Sonstiges |
| --- | --- | --- | --- |
| normal | `color.surface.content` | `color.border.default` | |
| Zeiger darüber | wie normal | `color.border.strong` | |
| ausgewählt | `color.state.selected` | `color.accent.default`, doppelt | |
| Fokus | wie normal | wie normal | Fokusring außen |
| wird gezogen | wie normal | wie normal | Deckkraft `graph.search.dim-opacity`; an der Zielstelle eine Linie, 2 hoch, in `color.accent.default` |
| alle anderen | entfällt | | |

Muster: `muster/07-zustaende.html#board-karte`; Vorlage `.board`, `.card`.

### 8.23 Balken der Zeitachse (ab v0.3)

Wert jetzt, gebaut ab v0.3. Zeile `size.timeline.row-height`; Balken `size.timeline.bar-height` hoch, Rahmen `color.border.strong`, Fläche `color.surface.header`, Rundung `radius.sm`, Text in `text.small`; ein Tag ist `size.timeline.day-width` breit; alle sieben Tage eine senkrechte Linie in `color.border.subtle`. Eine Phase ist ein Balken ohne Fläche mit gestricheltem Rahmen. Ein Meilenstein ist eine Raute (`size.timeline.milestone`) in `color.text.default`, erreicht als hohle Raute, mit Namen daneben. Heute ist eine senkrechte Linie, 2 breit, in `color.accent.default` mit dem Wort „Today“ im Kopf. Überfällig: Rahmen `color.tone.negative.border` und Zeichen „Problem“ im Balken. Unter dem Zeiger Rahmen `color.text.default`; ausgewählt wie die Karte. Farben für Kennzahlen und weitere Arten von Balken: Abschnitt 20. Muster: `muster/07-zustaende.html#zeitachse`; Vorlage `.timeline`, `.bar`, `.milestone`.

### 8.24 Filter-Marke (chip)

Eine gesetzte Bedingung eines Filters: Feld (zurückgenommen), Bedingung (zurückgenommen), Wert, ein Kreuz. Höhe `size.control.sm`, Rahmen `color.border.control`, unter dem Zeiger `color.border.strong`, Rundung `radius.sm`, Fläche `color.surface.content`. Ein Klick öffnet das Formular der Bedingung als Popover, das Kreuz entfernt sie. Muster: `muster/04-tabelle.html#filter`; Vorlage `.chip`.

## 9. Systemgraph

Gebaut mit React Flow (`@xyflow/react`). Jeder Kasten und jede Linie ist eine eigene Komponente; von React Flow wird nur die Grund-Stilvorlage geladen (`base.css`), seine Stellgrößen (`--xy-…`) werden aus den benannten Werten gesetzt. Alle Muster: `muster/03-systemgraph.html`. Werte nur für den Graph:

<!-- ERZEUGT:graph START -->
<!-- ERZEUGT:graph ENDE -->

### 9.1 Zeichenfläche

Fläche `color.surface.canvas` mit einem Punktraster: Punkte von 1 in `color.graph.grid-dot` im Abstand `graph.grid.dot-gap`. Das Gerät (Wurzelelement oder das Element aus `scope`) ist der äußerste Kasten: ein aufgeklapptes Subsystem, dessen Kopfzeile keine Fläche hat. Noch nicht eingeordnete Elemente liegen außerhalb dieses Kastens, unterhalb davon. Funktionen liegen links, Anforderungen rechts vom Gerät (Abschnitt 9.9). Kästen rasten beim Ziehen auf `graph.grid.step` ein. Verschoben wird die Ansicht mit der mittleren Maustaste, mit Leertaste plus Ziehen oder durch Rollen; gezoomt mit `⌘` plus Rollen, mit der Geste auf dem Trackpad und den Kürzeln aus Abschnitt 14. Zoom zwischen 10 % und 200 %. Eine Übersichtskarte gibt es nicht. Ein Doppelklick auf die freie Fläche in einem Kasten legt dort ein Element an und setzt die Schreibmarke in seinen Titel. Muster: `#zusammenspiel`; Vorlage `.canvas`.

### 9.2 Kasten eines Elements

- **Aufbau:** zwei Zeilen. Zeile 1: Titel (Gewicht 500, gekürzt), dahinter die Menge als „×2“ (zurückgenommen, nur wenn sie größer als 1 ist), ganz rechts das Zeichen des Zustands (ab v0.2). Zeile 2: Symbol des Typs, Kennung in `text.key`, das Etikett des Elements in `text.small` zurückgenommen, rechts die Zeichen späterer Markierungen (Abschnitt 13). Fachgebiete, Phase und alles Weitere stehen nicht im Kasten, sondern im Inspector.
- **Maße:** `graph.node.width` × `graph.node.height`; Innenrand links `space.5`, rechts `space.4`; Rahmen 1 in `color.border.strong`; Rundung `radius.sm`; Fläche `color.surface.canvas`; kein Schatten.

| Zustand | Fläche | Rahmen | Sonstiges |
| --- | --- | --- | --- |
| normal | `color.surface.canvas` | `color.border.strong` | |
| Zeiger darüber | wie normal | `color.text.default` | die vier Anschlusspunkte erscheinen |
| ausgewählt | `color.state.selected` | `color.accent.default`, doppelte Stärke (Rahmen 1 und Ring 1 außen) | |
| Fokus (Tastatur) | wie normal | wie normal | Fokusring außen |
| Ziel beim Hineinziehen oder Verbinden | `color.state.drop-target` | `color.accent.default`, gestrichelt, doppelte Stärke | |
| wird gezogen | wie ausgewählt | | bewegt sich mit dem Zeiger, ohne Schatten |
| nicht eingeordnet | wie normal | gestrichelt | in Zeile 2 statt des Etiketts das Zeichen „nicht eingeordnet“ und der Text „Not placed“ |
| in Ordnung (ab v0.2) | wie normal | wie normal | nur das Zeichen „in Ordnung“ in `color.tone.positive.fg`; keine Kante |
| zu prüfen (ab v0.2) | wie normal | wie normal | Kante links, `graph.node.status-bar` breit, `color.tone.attention.border`; Zeichen „zu prüfen“ in `color.tone.attention.fg` |
| Problem (ab v0.2) | wie normal | wie normal | Kante links in `color.tone.negative.border`; Zeichen „Problem“ in `color.tone.negative.fg` |
| schreibgeschützt (ab v0.5) | wie normal | wie normal | Zeichen „importiert“ und „Schloss“ in Zeile 2; lässt sich auswählen, nicht ändern |
| deaktiviert, Fehler, lädt | entfällt | | |

- **Tastatur:** Abschnitt 14. Ein Doppelklick auf den Titel benennt um.
- **Nie:** mehr als zwei Zeilen; eine getönte Fläche bei normaler Zoomstufe; ein Schatten.
- **Muster:** `#kasten`; Vorlage `.g-node`.

### 9.3 Subsystem

Ein Element mit Unterelementen. Kein eigener Typ.

- **Aufgeklappt** (`.g-sub`): ein Rahmen (1, `color.border.strong`, Rundung `radius.sm`) mit Kopfzeile (`graph.subsystem.header-height`, Fläche `color.surface.header`, unten eine Linie in `color.border.default`). In der Kopfzeile von links: der Pfeil zum Zuklappen (Schaltfläche mit Symbol, klein), die Kennung, der Titel (Gewicht 600), rechts zurückgenommen die Zahl der Unterelemente („6 elements“). Die ganze Kopfzeile ist der Ziehgriff. Innen bleibt rundum `graph.subsystem.padding` frei. Der Kasten ist mindestens so groß, dass alle sichtbaren Unterelemente hineinpassen; an Rand und Ecken lässt er sich größer ziehen. Ausgewählt: Rahmen in `color.accent.default` in doppelter Stärke, Kopfzeile `color.state.selected`. Als Ziel beim Hineinziehen: Rahmen gestrichelt in `color.accent.default`, Fläche `color.state.drop-target`.
- **Zugeklappt** (`.g-node--collapsed`): so groß wie ein gewöhnlicher Kasten, mit demselben Aufbau; ganz links in Zeile 1 der Pfeil zum Aufklappen; in Zeile 2 statt des Etiketts die Zahl der Unterelemente. Dahinter liegt, um `graph.node.stack-offset` nach rechts unten versetzt, eine zweite Kontur: Sie sagt, dass mehr darin steckt. Ab v0.2 zeigt das zugeklappte Subsystem den schlechtesten Zustand seiner Unterelemente.
- **Auf- und Zuklappen** geschieht ohne Übergang.
- **Muster:** `#subsystem`.

### 9.4 Linien

Alle Linien haben eine Farbe (`color.graph.edge`), laufen rechtwinklig mit scharfen Ecken (React Flow: Linienart `step`) und setzen in der Mitte einer der vier Seiten eines Kastens an. Sie werden auf ganze Bildpunkte gezeichnet (`shape-rendering: crispEdges`). Eine Linie liegt nie unter der Fläche eines Subsystems.

| Linie | Strich | Stärke | Ende |
| --- | --- | --- | --- |
| Schnittstelle, Art Daten | durchgezogen (`graph.edge.style.data`) | `graph.edge.width` | ohne Pfeil |
| Schnittstelle, Art elektrisch | gestrichelt (`graph.edge.style.electrical`) | `graph.edge.width` | ohne Pfeil |
| Schnittstelle, Art Energie | durchgezogen | `graph.edge.width-power` | ohne Pfeil |
| Schnittstelle, Art mechanisch | Strich-Punkt (`graph.edge.style.mechanical`) | `graph.edge.width` | ohne Pfeil |
| Schnittstelle ohne Art | wie Daten | `graph.edge.width` | ohne Pfeil |
| Jede andere Beziehung (runs on, realizes, satisfies, depends on, derived from) | gepunktet (`graph.edge.style.relation`) | `graph.edge.width` | gefüllte Pfeilspitze am Ziel |
| „relates to“ | gepunktet | `graph.edge.width` | ohne Pfeil |
| „contains“ | wird nicht als Linie gezeichnet; das zeigt die Verschachtelung | | |

- **Beschriftung:** Auf einer Schnittstelle steht mittig ihre Kurzangabe (`spec`), sonst ihr Titel, in `text.small`, zurückgenommen, auf einem Stück in der Farbe der Zeichenfläche, höchstens `graph.edge.label-max-width` breit, dann gekürzt. Der Name einer anderen Beziehung erscheint nur unter dem Zeiger und bei Auswahl.
- **Zustände:** unter dem Zeiger Farbe `color.text.default`; ausgewählt Farbe `color.accent.default` und Stärke `graph.edge.width-selected` (die dicke und die zusammengefasste Linie behalten ihre Stärke), Beschriftung in `color.text.link`. Die Klickfläche einer Linie ist breiter als die Linie (mindestens 12).
- **Unvollständige Schnittstelle** (weniger als zwei Enden): Die Linie endet nach kurzem Stück in einem hohlen Ring (`graph.junction.size`, Rahmen `color.tone.attention.fg`).
- **Muster:** `#linien`; Vorlage `.g-edge`, `.g-edge-label`, `.g-open-end`.

### 9.5 Zusammengefasste Linie

Liegt ein Ende einer Linie in einem zugeklappten Subsystem, verbindet eine **Doppellinie** die zwei Kästen, die nebeneinander im selben übergeordneten Kasten liegen. Sie steht für alle Verknüpfungen dahinter. Gezeichnet als zwei Pfade übereinander: außen `graph.edge.width-merged` in `color.graph.edge`, darauf ein Kern von `graph.edge.width-merged-inner` in `color.surface.canvas`. Mittig trägt sie die Zahl der Verknüpfungen in einem Kästchen (`.g-count`: `text.key` mit Gewicht 500, Rahmen 1 in `color.graph.edge`, Fläche der Zeichenfläche, Höhe `size.tag.height`). Sie sieht immer so aus, auch wenn nur eine Verknüpfung dahintersteckt; so ist sie nie mit einer einzelnen Verknüpfung zu verwechseln. Ein Klick auf die Zahl oder die Linie öffnet ein Popover: Überschrift „3 links between Mainboard and Faceplate“, darunter je Verknüpfung eine Zeile mit Objekt-Verweis und den beiden Enden; ein Klick auf eine Zeile wählt die Verknüpfung aus; unten die Schaltfläche „Expand both“, die beide Subsysteme aufklappt. Unter dem Zeiger: Rahmen des Kästchens `color.text.default`, Fläche `color.state.hover`; ausgewählt: Linie und Rahmen `color.accent.default`, Kästchen `color.accent.soft`. Muster: `#zusammengefasst`.

### 9.6 Knotenpunkt

Eine Schnittstelle mit mehr als zwei Enden ist ein gefüllter Punkt (`graph.junction.size`, `color.graph.edge`) mit einer rechtwinkligen Linie je Ende, in der Strichart ihrer Art. Daneben stehen Kennung und Titel in `text.small` auf einem Stück in der Farbe der Zeichenfläche. Der Punkt lässt sich verschieben und auswählen wie ein Kasten; ausgewählt ist er `color.accent.default` mit einem Ring in 2 Abstand. Liegt ein Ende in einem zugeklappten Subsystem, endet seine Linie an diesem Kasten. Muster: `#knotenpunkt`; Vorlage `.g-junction`.

### 9.7 Verbinden

Die Anschlusspunkte (`graph.handle.size`, quadratisch, Fläche der Zeichenfläche, Rahmen `color.border.strong`) sitzen in der Mitte der vier Seiten und erscheinen nur, wenn der Zeiger über dem Kasten ist oder gerade verbunden wird; der gegriffene Punkt ist `color.accent.default`. Im Bau bleiben sie vorhanden und sind nur unsichtbar (`visibility`, nie `display: none`). Die Linie am Zeiger ist `color.accent.default`, Stärke `graph.edge.width-selected`, gestrichelt (`graph.edge.style.connecting`). Der Kasten unter dem Zeiger wird als Ziel markiert (Abschnitt 9.2). Nach dem Loslassen erscheint am Ziel ein Menü mit genau den Beziehungen, die zwischen den beiden erlaubt sind, die Schnittstelle zuerst: „New interface“, „Runs on“, „Depends on“, „Relates to“. Ist nur eine erlaubt, entsteht sie ohne Menü. Eine neue Schnittstelle heißt zunächst „New interface“; ihr Titel ist sofort zum Überschreiben markiert. Loslassen auf der freien Fläche bricht ab. Muster: `#verbinden`; Vorlage `.g-handle`, `.g-edge--connecting`.

### 9.8 Auswahl

Ein Klick wählt aus, `⇧` plus Klick nimmt dazu oder heraus. Mit gedrückter `⇧`-Taste auf der freien Fläche ziehen spannt einen Auswahlrahmen auf: Rahmen 1 in `color.accent.default`, Fläche `color.graph.marquee-fill`. Ausgewähltes sieht aus wie in Abschnitt 9.2 bis 9.6. Ein Klick auf die freie Fläche oder `Esc` hebt die Auswahl auf. Der Inspector zeigt, was ausgewählt ist. Muster: `#auswahl`; Vorlage `.g-marquee`.

### 9.9 Ebenen

Die Kopfzeile schaltet die Ebenen „Functions“ und „Requirements“ ein und aus. Ihre Objekte erscheinen außerhalb des Geräts: Funktionen links, Anforderungen rechts, untereinander. Ein solcher Knoten (`.g-layer-node`) ist einzeilig: Symbol des Typs, Kennung, Titel; `graph.node.layer-width` × `graph.node.layer-height`; Fläche `color.graph.layer-node`; Rahmen 1 in `color.border.strong`. So ist er nicht mit einem Element zu verwechseln. Seine Linien zu den Elementen sind gepunktet mit Pfeil (Abschnitt 9.4). Ausgewählt wie ein Kasten. Muster: `#ebenen`.

### 9.10 Kleine Zoomstufe

Unter der Zoomstufe `graph.lod.zoom-threshold` zeigt ein Kasten nur noch: den Rahmen, den Titel in `text.graph-lod-title` in höchstens zwei Zeilen, und den Zustand als breite Kante links (`graph.lod.status-bar`) mit getönter Fläche (`color.tone.attention.bg` oder `color.tone.negative.bg`). „In Ordnung“ bleibt ohne Farbe. Kennung, Etikett, Menge, Zeichen, Anschlusspunkte und die Beschriftungen der Linien entfallen. Die Kopfzeile eines Subsystems zeigt nur den Titel. Die Linien bleiben, mit ihrer Strichart. Muster: `#zoom`; Vorlage `.g-node--lod`.

### 9.11 Kopfzeile der Graph-Ansicht

Von links: der Knopf der gespeicherten Ansicht („Overview“); „Layers“ mit den zwei Ebenen als eingeschaltete Schaltflächen; „Filter“ (Fachgebiete und Beziehungen als Popover). Rechts: die Suche im Graph, „Arrange“, der Zoom (Verkleinern, der Wert in Prozent, Vergrößern) und „Alles zeigen“.

- **Suche im Graph:** Treffer bleiben kräftig; alles andere bekommt die Deckkraft `graph.search.dim-opacity`. Der Treffer, auf dem die Suche steht, hat einen Rahmen von 2 in `color.accent.default` mit 2 Abstand. `↵` springt zum nächsten Treffer.
- **Automatisch anordnen:** Während gerechnet wird, steht an der Stelle des Knopfs das Wartezeichen mit „Arranging…“ und „Cancel“; das Fenster bleibt bedienbar. Danach liegt das Ergebnis nur zur Ansicht da, und ein Hinweisband sagt: „The new arrangement is not saved yet.“ mit „Revert“ und „Keep arrangement“. Dauert es länger als fünf Sekunden, bricht die Anwendung ab und sagt im Hinweisband: „Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.“
- **Muster:** `#ansicht-kopf`.

### 9.12 Bewegung und Rückfall

1. Im Graph bewegt sich nichts von selbst: kein Übergang beim Auf- und Zuklappen, keine laufenden Striche, kein Pulsieren. Einzige Ausnahme: Springt die Ansicht zu einem Objekt („Show in graph“, „Zoom to fit“, nächster Treffer), gleitet der Ausschnitt in `motion.duration.slow` dorthin; bei „Bewegung reduzieren“ springt er.
2. **Rückfall,** falls der Kasten die Grenzen der Messung nicht hält (500 sichtbare Kästen bei mindestens 30 Bildern je Sekunde, 150 bei mindestens 50). Dann fällt in dieser Reihenfolge weg, bis die Grenzen gehalten werden: (a) während des Verschiebens und Zoomens zeigen alle Kästen die Form der kleinen Zoomstufe; (b) die Schwelle `graph.lod.zoom-threshold` steigt von 0,5 auf 0,7; (c) die Beschriftungen der Linien erscheinen nur unter dem Zeiger und bei Auswahl; (d) die zweite Kontur am zugeklappten Subsystem entfällt. Nie fallen weg: Rahmen, Titel, das Zeichen oder die Kante des Zustands und die Strichart einer Linie. Was davon gebraucht wurde, trägt die leitende Sitzung unter „Änderungen seit der Design-Runde“ ein.

## 10. Tabellen und Strukturbaum

Jede Liste der Anwendung ist diese Tabelle: Elemente, Funktionen, Schnittstellen, Anforderungen, Notizen, Projekte. Gebaut mit TanStack Table und TanStack Virtual. Alle Muster: `muster/04-tabelle.html`.

### 10.1 Aufbau und Maße

- **Kopf:** `size.table.header-height`, Fläche `color.surface.header`, Schrift `text.table-header`, zurückgenommen, unten eine Linie in `color.border.default`. Er bleibt beim Rollen stehen.
- **Zeile:** feste Höhe `size.table.row-height`; unten eine Linie in `color.border.subtle`. Es gibt nur waagrechte Linien, keine senkrechten.
- **Zelle:** Innenrand links und rechts `space.4`; Inhalt einzeilig, gekürzt; Abstand zwischen Teilen `space.3`.
- **Spalte:** ohne gespeicherte Breite `size.table.column-width`, mindestens `size.table.column-min-width`. Die erste Spalte ist bei Objekten die Kennung, die zweite der Titel.
- **Kein Kontrollkästchen je Zeile.** Ausgewählt wird durch Klick, `⇧` plus Klick (Bereich) und `⌘` plus Klick (einzeln dazu).
- **Fläche:** `color.surface.content`. Keine Streifen.
- **Muster:** `#tabelle`; Vorlage `.table`.

### 10.2 Zustände von Zeile und Zelle

| Zustand | Fläche | Sonstiges |
| --- | --- | --- |
| Zeile normal | keine | |
| Zeile, Zeiger darüber | `color.state.hover` | |
| Zeile ausgewählt | `color.state.selected` | Kante links, 2 breit, `color.accent.default` |
| Zeile ausgewählt, Tabelle ohne Fokus | `color.state.selected-inactive` | keine Kante |
| Zelle mit Fokus | wie die Zeile | Ring innen, 2, `color.state.focus` |
| Zelle wird bearbeitet | `color.surface.content` | Das Feld füllt die Zelle; Ring innen, 2, `color.state.focus`; Baustein je Datentyp wie im Inspector (Abschnitt 11.4) |
| Zelle, Wert abgelehnt | wie bearbeitet | Ring innen in `color.tone.negative.border`; direkt unter der Zelle eine kleine Fläche (`color.surface.raised`, Rahmen `color.tone.negative.border`) mit Zeichen „Problem“ und einem Satz in `text.small` |
| Zelle schreibgeschützt | wie die Zeile | lässt sich nicht bearbeiten; `↵` und Tippen tun nichts |
| Zeile wird gezogen (Baum) | | Deckkraft `graph.search.dim-opacity` |
| deaktiviert, lädt | entfällt | Lädt die Tabelle, steht das Wartezeichen mittig in der Fläche |

Die Zeile der Zelle mit Fokus ist ausgewählt; der Inspector zeigt ihr Objekt. Muster: `#zeile-zelle`.

### 10.3 Kopf einer Spalte: Sortieren und Breite

Ein Klick auf den Kopf sortiert aufsteigend, ein zweiter absteigend, ein dritter hebt die Sortierung auf. Die sortierte Spalte zeigt hinter dem Namen einen Pfeil (nach oben: aufsteigend) und hat den Text in `color.text.default`. Unter dem Zeiger: Fläche `color.state.hover`. Am rechten Rand des Kopfs liegt die Greiffläche für die Breite (`size.handle.width`); unter dem Zeiger erscheint dort eine Linie, 2 breit, in `color.accent.default`; ein Doppelklick passt die Breite dem Inhalt an. Die Reihenfolge der Spalten ändert man durch Ziehen des Kopfs oder im Popover „Columns“. Muster: `#kopf`.

### 10.4 Filter

In der Kopfzeile der Ansicht steht „Add filter“. Es öffnet ein Popover mit drei Feldern: „Field“, „Condition“ (is, is not, contains, is empty, is not empty) und „Value“; unten „Cancel“ und „Add filter“. Bei „is empty“ und „is not empty“ entfällt der Wert. Gesetzte Bedingungen stehen als Filter-Marken (Abschnitt 8.24) in einer eigenen Zeile unter der Kopfzeile; alle müssen zutreffen. Trifft nichts zu: leerer Zustand „Nothing matches the filter“ mit „Clear filter“. Muster: `#filter`.

### 10.5 Gruppen und Anlegen

- **Gruppe:** „Group“ in der Kopfzeile wählt ein Feld. Jede Gruppe beginnt mit einer Zeile auf `color.surface.header`: Pfeil, „Feld: Wert“ in Gewicht 600, dahinter zurückgenommen die Anzahl. Die Zeilen darunter sind um `size.table.group-indent` eingerückt. Auch leere Gruppen einer Auswahl stehen da, mit 0.
- **Anlegen:** Die letzte Zeile ist „New element“ (der Name des Typs), mit Pluszeichen, zurückgenommen. Ein Klick oder Tippen setzt die Schreibmarke in den Titel; `↵` legt an und geht in die nächste neue Zeile. Dazu die Schaltfläche rechts in der Kopfzeile, die dasselbe tut. Pflicht ist nur der Titel.
- **Muster:** `#gruppen`, `#tabelle`.

### 10.6 Spalten und gespeicherte Ansicht

- **Spalten:** „Columns“ öffnet ein Popover: je Feld eine Zeile mit Ziehgriff, Kontrollkästchen und Name. Die Kennung und der Titel lassen sich nicht abwählen.
- **Gespeicherte Ansicht:** Der Knopf ganz links in der Kopfzeile zeigt den Namen der Ansicht und einen Pfeil. Sein Menü: die Ansichten dieser Tabelle (Haken an der aktuellen), dann „New view“, „Rename“, „Delete view“. Jede Änderung an Spalten, Breite, Sortierung, Filter und Gruppe gilt sofort für die Ansicht; „Speichern“ gibt es nicht. Die erste Ansicht jeder Tabelle heißt „All elements“ (der Name des Typs in der Mehrzahl) und lässt sich nicht löschen.
- **Muster:** `#spalten`, `#ansicht`.

### 10.7 Darstellung je Datentyp

| Datentyp | So steht er in der Zelle | Ausrichtung |
| --- | --- | --- |
| Kennung | `text.key`, zurückgenommen | links |
| Text | einzeilig, gekürzt | links |
| Markdown-Text | die erste Zeile, ohne Zeichen der Auszeichnung, gekürzt | links |
| Ganzzahl, Zahl | Ziffern | rechts |
| Größe mit Einheit | Zahl, Leerzeichen, Einheit zurückgenommen: „150 g“. Ein Gesamtwert trägt dahinter zurückgenommen „Total“ | rechts |
| Auswahl | der englische Text des Werts | links |
| Bearbeitungsstand und jeder Zustand | Statusanzeige: Zeichen und Wort | links |
| Mehrfachauswahl | Etiketten; passen nicht alle, steht am Ende „+2“ | links |
| Phase | der Name der Phase | links |
| Datum, Zeitpunkt | `2026-12-19`, `2026-12-19 14:05` | links |
| Verweis auf Objekte | Objekt-Verweis; bei mehreren der erste und „+4“ | links |
| Ja oder Nein | Haken oder leer | links |
| Leer | Die Zelle bleibt leer, ohne Strich und ohne Platzhalter | |

Die Überschrift einer Zahlenspalte steht rechtsbündig wie ihre Werte. Eine Überschrift darf kürzer sein als der Name des Felds, wenn die Spalte schmal ist; festgelegt ist „Qty“ für „Quantity“. Muster: `#datentypen`.

### 10.8 Strukturbaum

Der Baum zeigt, was was enthält. Eine Zeile (`size.row.md`): Pfeil zum Auf- und Zuklappen (fehlt bei Elementen ohne Unterelemente, der Platz bleibt), Objekt-Verweis, rechts zurückgenommen die Zahl der Unterelemente. Einzug je Ebene `size.tree.indent`. Zustände der Zeile wie in der Tabelle. Unter dem Gerät steht, wenn es welche gibt, eine Gruppe „Not placed“ mit den nicht eingeordneten Elementen. Umhängen durch Ziehen: Die gezogene Zeile wird blass; die Zeile, in die sie fallen würde, hat die Fläche `color.state.drop-target` und einen gestrichelten Rahmen in `color.accent.default`, dieselbe Darstellung wie das Ziel im Graph. Ein Ziel, das nicht erlaubt ist (das Element selbst oder eines seiner Unterelemente), wird nicht markiert. Muster: `#strukturbaum`; Vorlage `.tree`.

## 11. Inspector

Der Inspector zeigt das eine ausgewählte Objekt, in jedem Bereich gleich aufgebaut. Alle Muster: `muster/05-inspector.html`.

### 11.1 Kopf

Zeile 1: Symbol des Typs, Kennung in `text.key`, rechts die Schaltfläche „Mehr“ mit dem Kontextmenü des Objekts. Zeile 2: der Titel in `text.object-title`, über die ganze Breite, umbrechend. Ein Klick auf den Titel macht ihn zum Eingabefeld (unter dem Zeiger `color.state.hover`). Darunter, ab v0.2, der Zustand als Statusanzeige. Innenrand `space.5`. Vorlage `.insp-head`.

### 11.2 Abschnitte

In dieser Reihenfolge, je als Abschnitt mit Kopf (Abschnitt 8.15):

1. **Properties:** die Felder des Objekts. Zuerst die gemeinsamen (Status, wo es einen gibt), dann die des Typs in der Reihenfolge aus Abschnitt 17.4, zuletzt „Description“ über die ganze Breite.
2. **Links:** die Verknüpfungen, gruppiert nach Beziehung und Richtung (Abschnitt 11.5). Die Zahl im Kopf zählt alle.
3. **Abschnitte der Module:** was ein Modul zu diesem Typ beiträgt, etwa „Requirements“ an einem Element (die Anforderungen, die es erfüllt, mit ihrem Stand). Ein Abschnitt je Modul, in der Reihenfolge der Module.
4. **Notes:** die Notizen zu diesem Objekt (Abschnitt 11.6).

Abschnitte ohne Inhalt bleiben stehen, zugeklappt und mit 0, damit man dort etwas anlegen kann. Muster: `#inspector`.

### 11.3 Zeile eines Felds

Links die Beschriftung in `text.label`, zurückgenommen, `size.inspector.label-width` breit, gekürzt; rechts der Wert. Zeile `size.row.md`; die Beschriftung ist bis unter den Titel des Abschnitts eingerückt. **Der Wert sieht aus wie Text und wird beim Anklicken zum Feld.**

| Zustand | Fläche | Rahmen | Sonstiges |
| --- | --- | --- | --- |
| normal | keine | keiner | sieht aus wie Text |
| leer | keine | keiner | zurückgenommen steht, was man eintragen kann: „Add manufacturer“ (`color.text.placeholder`) |
| Zeiger darüber | `color.state.hover` | keiner | rechts erscheint das Symbol „Bearbeiten“ oder der Pfeil der Auswahl |
| Fokus | wie normal | | Fokusring außen |
| wird bearbeitet | `color.surface.content` | `color.state.focus`, dazu der Ring | der Baustein des Datentyps (Abschnitt 11.4) |
| abgelehnt | `color.surface.content` | `color.tone.negative.border` | darunter Zeichen „Problem“ und ein Satz in `text.small`, `color.tone.negative.fg`: „Use 40 characters or fewer.“ |
| fehlerhaft in der Datei | `color.surface.content` | `color.tone.negative.border` | Der Wortlaut aus der Datei steht in `text.code` auf `color.tone.negative.bg`; darunter ein Satz („This value is not a whole number.“) und die Aktionen „Replace“ und „Clear“ |
| schreibgeschützt | keine | keiner | rechts das Symbol „Schloss“; kein Wechsel unter dem Zeiger |
| mehrere Objekte, verschiedene Werte | keine | keiner | zurückgenommen „Mixed values“ |
| gedrückt, deaktiviert, lädt | entfällt | | |

Ein Wert wird übernommen, wenn das Feld den Fokus verliert oder mit `↵`; `Esc` verwirft. Vorlage `.prop`. Muster: `#feld`.

### 11.4 Feld je Datentyp

| Datentyp | Baustein beim Bearbeiten | Anmerkung |
| --- | --- | --- |
| Text, eine Zeile | Eingabefeld | |
| Markdown-Text | Texteditor über die ganze Breite, mindestens `size.editor.min-height`; gelesen als Markdown (Abschnitt 4.3) | übernehmen mit `⌘↵` oder beim Verlassen |
| Ganzzahl, Zahl | Eingabefeld, rechtsbündig | Komma und Punkt gelten beide als Dezimalzeichen; angezeigt wird der Punkt |
| Größe mit Einheit | Eingabefeld für die Zahl und Auswahl der Einheit; dahinter das Kästchen „Total value“ | |
| Auswahl | Auswahl | der leere Eintrag heißt „None“ |
| Bearbeitungsstand | Auswahl, Einträge als Statusanzeige | |
| Mehrfachauswahl | Mehrfachauswahl mit Etiketten | |
| Phase | Auswahl mit den Phasen des Projekts in ihrer Reihenfolge | |
| Datum, Zeitpunkt | Eingabefeld für Datum; beim Zeitpunkt dahinter die Uhrzeit | |
| Verweis auf Objekte | Objektauswahl | |
| Ja oder Nein | Kontrollkästchen | |

Muster: `#feld-datentyp`.

### 11.5 Verknüpfungen

Je Beziehung und Richtung eine Gruppe mit ihrer Lesart als Überschrift in `text.label`, zurückgenommen („Part of“, „Interfaces“, „Satisfied by“); rechts in der Überschrift die Schaltfläche „Add“ (Pluszeichen), die die Objektauswahl mit den erlaubten Zielen öffnet. Darunter je Verknüpfung eine Zeile (`size.row.md`): Objekt-Verweis auf das andere Ende; dahinter zurückgenommen eine Angabe der Verknüpfung, wo es eine gibt (am Ende einer Schnittstelle die Rolle). Unter dem Zeiger: Fläche `color.state.hover` und rechts ein Kreuz, das die Verknüpfung löscht (Tooltip „Delete link“). Ein Klick auf den Objekt-Verweis wählt das andere Objekt aus. Hat die Verknüpfung eigene Felder (am Ende einer Schnittstelle „Port“ und „Role“), klappt ein Klick auf die Zeile sie darunter auf, auf `color.state.selected-inactive`. Gruppen ohne Verknüpfung erscheinen nicht; angelegt wird dann über „Add“ im Kopf des Abschnitts, das zuerst nach der Beziehung fragt. Mehr als fünf Zeilen einer Gruppe: die ersten fünf und „Show 2 more“. Objekte ausgeblendeter Module stehen als eine Zeile „2 hidden“ mit dem Symbol „Auge“, zurückgenommen. Ohne jede Verknüpfung steht im Abschnitt „No links“. Vorlage `.link-group`, `.link-row`. Muster: `#verknuepfungen`.

### 11.6 Notizen, nichts gewählt, mehreres gewählt

- **Notizen:** je Notiz eine Zeile mit dem Datum in `text.small`, zurückgenommen, und darunter der ersten Zeile des Textes; ein Klick wählt die Notiz aus. Darunter „Add note“: Es öffnet an Ort und Stelle den Texteditor mit „Cancel“ und „Add note“; die erste Zeile wird der Titel.
- **Nichts gewählt:** leerer Zustand in kurzer Form: „Nothing selected“ und „Select an object to see its properties.“
- **Mehreres gewählt:** im Kopf das Symbol des Typs und „3 elements“, als Titel „3 elements selected“ (bei verschiedenen Typen „3 objects selected“). Darunter nur der Abschnitt „Properties“ mit den Feldern, die alle gemeinsam haben; wo die Werte verschieden sind, steht „Mixed values“. Eine Änderung gilt für alle und ist ein Undo-Schritt. Im Menü „Mehr“ stehen „Link to“ und „Delete“.
- **Muster:** `#notizen`, `#auswahl`.

## 12. Prüfleiste

Die Prüfleiste heißt in der Oberfläche „Review“. Sie zeigt Befunde: was am Projekt unvollständig oder verdächtig ist. Ein Befund sperrt nie etwas. Lage und Maße: Abschnitt 7.5.

- **Zugeklappt:** eine Zeile. Links der Titel „Review“ in `text.section-title`; daneben je Stufe, die vorkommt, ein Zähler mit eigenem Zeichen im Ton der Stufe: „1 problem“, „2 warnings“, „1 note“; ganz rechts der Pfeil zum Aufklappen. Gibt es keinen Befund: das Zeichen „in Ordnung“ und „Nothing to review“ in `color.tone.positive.fg`. Ein Klick auf die Zeile klappt auf.
- **Aufgeklappt:** der Kopf wie zugeklappt, darunter die Liste. **Eine Zeile je Befund** (`size.row.md`, unten eine Linie in `color.border.subtle`): in der ersten Spalte (`size.review.level-width`) Zeichen und Wort der Stufe als Statusanzeige; in der zweiten (`size.review.ref-width`) der Objekt-Verweis; dann ein Satz, gekürzt; ganz rechts die Aktion als Text: „Show“, bei einem Befund mit Abhilfe diese („Restore backup“). Die schwerste Stufe steht oben, innerhalb einer Stufe nach Kennung.
- **Stufen:** Problem (Zeichen „Problem“, `color.tone.negative`), Warning (Zeichen „Warnung“, `color.tone.attention`), Note (Zeichen „Hinweis“, `color.tone.neutral`). Bezeichner: `problem`, `warning`, `info`.

| Zustand der Zeile | Fläche | Sonstiges |
| --- | --- | --- |
| normal | keine | |
| Zeiger darüber | `color.state.hover` | |
| ausgewählt | `color.state.selected` | Kante links, 2 breit, `color.accent.default` |
| Fokus | wie normal | Fokusring innen |
| alle anderen | entfällt | |

- **Bedienung:** Ein Klick auf die Zeile oder „Show“ wählt das Objekt aus und zeigt es: in der aktiven Ansicht, wenn sie es zeigt, sonst wie „Open“. Der ganze Satz steht im Tooltip.
- **Tastatur:** `⌘J` klappt auf und zu; in der Liste `↑` `↓`, `↵` wie „Show“.
- **Die Befunde der Stufe v0.1a** und ihre Texte: Abschnitt 15.4.
- **Nie:** ein Befund als Dialog oder als Meldung; eine Schaltfläche „alle ausblenden“.
- **Muster:** `muster/06-meldungen.html#befund`, `muster/01-fenster.html#pruefleiste`; Vorlage `.finding-row`, `.count`.

Prüfmarkierungen bestätigen, Probleme und der Stand der Synchronisation kommen später in diese Leiste: Abschnitt 20.
