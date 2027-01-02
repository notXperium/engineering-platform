# Designvorgaben

Stand 21.12.2026: **Ergebnis der Design-Sitzung.** Der Nutzer hat am 21.12.2026 die Richtung A „Fein“ gewählt und alle sieben Gruppen der Muster freigegeben. Die Regeln in dieser Datei sind daraus abgeleitet; am selben Tag hat er gesagt, dass er sie nicht einzeln durchgehen will. Ein Agent ohne Vorwissen hat geprüft, ob sich AP4 und AP7 bis AP11 damit bauen lassen; seine 25 Befunde sind eingearbeitet (`docs/design/STAND.md`). Am 21.12.2026 hat der Nutzer das Zusammenführen in den Hauptzweig freigegeben.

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

Kein benannter Wert ist geändert. Mit v0.1b kommen benannte Werte dazu (Zeilen vom 28.12.2026: Breite einer Spalte je Datentyp, Abstand einer Linie zu einem Kasten) und der Bereich „Files“ (Zeile vom 31.12.2026). Die Zeilen ändern, womit gebaut wird, stellen Regeln klar, ergänzen einen Dialog, den der Nutzer freigegeben hat, und füllen Kleinigkeiten, die das Design offen ließ (Entscheidung Nr. 87: Solche entscheidet die leitende Sitzung und meldet sie):

| Datum | Stelle | Änderung | Grund |
| --- | --- | --- | --- |
| 22.12.2026 | 8.16 und „Hinweise für den Bau“, Zeile 13 | Der Rollbalken ist ein eigener kleiner Baustein, nicht Radix `ScrollArea`. Aussehen und Verhalten bleiben wie in 8.16. Ebenso: die Auswahl (8.4) aus Popover und Liste statt Radix `Select`; der Dialog (8.12) mit eigener Abdunklung; Menü und Popover ohne die Sperre des Rollens von Radix | Diese Bausteine von Radix setzen zur Laufzeit einen `<style>`-Block ins Dokument. Die Inhaltsrichtlinie des Fensters sperrt das, und sie wird nicht gelockert (Entscheidung L-23 der leitenden Sitzung, AP7a) |
| 22.12.2026 | 14.3, Regel 3 | Klargestellt: Ein Kürzel mit einem Buchstaben gilt für die Taste mit dieser Aufschrift in der Tastaturbelegung des Nutzers. Undo liegt auf einer deutschen Tastatur also auf der Taste Z. Nur wo die Belegung keine lateinischen Buchstaben hat, gilt die Lage der Taste. Ziffern gelten nach der Lage: `⇧1` ist die Taste 1 der oberen Reihe, auch wenn sie mit `⇧` ein anderes Zeichen gibt | Nach der Lage der Taste gelesen läge Undo auf einer deutschen Tastatur auf der Taste Y. Das widerspräche 14.5 und der Anzeige im Menü (Entscheidung L-25, AP7a) |
| 22.12.2026 | 14.4 und 2.7 | Genauer gefasst: Ein Kürzel ohne Haupttaste (`⌫`, `F2`, `⇧1`) meint nur dann ein Objekt, wenn der Fokus in einer Ansicht steht, die Objekte zeigt (Tabelle, Baum, Graph), und dort nicht in einem Bedienelement, das die Taste selbst braucht. Steht der Fokus woanders, etwa in der Navigation oder im Inspector, sind „Rename“, „Delete“ und „Zoom to fit“ im Menü deaktiviert; Löschen bleibt dort über „More actions“ und das Kontextmenü erreichbar | So löscht `⌫` nie ein Objekt, während der Nutzer in einem Bedienelement arbeitet (Befund N1 der Prüfung von AP7a). 14.4 nannte „ausgewählte Objekte“ ohne diese Einschränkung (Entscheidung L-35) |
| 22.12.2026 | 15.3 | Neue Zeile „Schließen oder Beenden, während das Schreiben scheitert“: eine Rückfrage nach dem Muster der vorhandenen Rückfragen (8.12), mit dem Titel „Close without saving?“, einem Satz und den Schaltflächen „Cancel“ und „Close without saving“ (rot). Neu sind nur die Texte | Die Architektur verlangt vor dem Schließen eine Rückfrage, wenn das Speichern scheitert; das Design hatte dafür keinen Dialog. Vom Nutzer am 22.12.2026 freigegeben (Entscheidung Nr. 88) |
| 22.12.2026 | 10.8 und 14.4 | Ergänzt, weil kein Weg per Tastatur genannt war: Umhängen im Strukturbaum mit `⌘X` (aufnehmen), Pfeiltasten (Ziel wählen), `⌘V` (einsetzen), `Esc` (abbrechen); die Zeilen sehen dabei aus wie beim Ziehen. Nichts geht in die Zwischenablage des Systems | 7.9, Regel 15, verlangt für jede Aktion einen Weg per Tastatur (Entscheidung L-33, AP9) |
| 22.12.2026 | 10.3 und 14.4 | Ergänzt: Mit `↑` gelangt man aus der ersten Zeile in den Kopf der Tabelle; dort sortiert `↵`, `⇧←` und `⇧→` ändern die Breite der Spalte; die Reihenfolge ändert man im Popover „Columns“ am Ziehgriff mit `↑` und `↓` | wie oben (L-33) |
| 22.12.2026 | 10.1 und 7.9 | Ergänzt: „Find in view“ in der Tabelle ist eine Lupe rechts in der Kopfzeile; sie öffnet dort das Suchfeld aus dem Muster. Es zeigt nur Zeilen, deren sichtbare Spalten den Text enthalten; `Esc` leert und schließt; die Suche gehört nicht zur gespeicherten Ansicht | Das Muster hatte nur den Platzhalter „Find in this table“, keinen Ort und kein Verhalten (L-33) |
| 22.12.2026 | 11.4 und 4.3 | Reihenfolge des Baus: Das Feld „Markdown“ ist zuerst ein gewöhnliches mehrzeiliges Feld (AP9); der Editor mit zurückgenommenen Zeichen kommt mit dem Inspector (AP8) an dieselbe Stelle. Am Ende der Stufe gilt 11.4 unverändert | Der Editor braucht ein eigenes Paket und eine Prüfung gegen die Inhaltsrichtlinie; das gehört zum Inspector (L-33) |
| 22.12.2026 | 11.4, 17.1 (Regel 10) und 8.3 | Genauer gefasst, weil zwei Regeln einander im Weg standen: Die Anzeige schreibt Tausender mit Komma („5,000“), bei der Eingabe gilt das Komma als Dezimalzeichen; wer „5,000“ tippte, bekam still 5. Jetzt gilt: Eine Eingabe, die genau wie ein angezeigter Tausenderwert aussieht (ein bis drei Ziffern, dann ein- oder mehrmals Komma und genau drei Ziffern, ohne Punkt), wird abgelehnt, mit einem Satz am Feld, der sagt, was man stattdessen tippt. In einem Feld für ganze Zahlen wird jedes Dezimalzeichen abgelehnt. „1,5“, „0,25“, „5,00“ bleiben Dezimalzahlen. Ebenso bei Einheiten: Die Einheit gilt in genauer Schreibweise („5 MW“ wird nie 5 mW); ganz klein Getipptes wird nur angenommen, wenn genau eine Einheit des Felds passt | 8.3 verlangt: nie ein Wert, der stillschweigend verändert wird. Befunde 3 und 4 der Prüfung von AP9 (L-37) |
| 22.12.2026 | 9.4 | Genauer gefasst: Die Beschriftung einer Linie ist höchstens 140 breit und nie breiter als die freie Strecke, auf der sie liegt; sie liegt nie unter einem Kasten. Reicht der Platz nicht, entfällt sie an der Linie und steht in deren Tooltip | Im dichten Beispielprojekt lagen Kästen über Beschriftungen, der Anfang des Texts fehlte (Befund 6 der Prüfung von AP10; L-39) |
| 22.12.2026 | 9.x, 14.4 und 11.4 | Ergänzt, weil kein Weg per Tastatur genannt war: Ein Element löst man per Tastatur aus der Einordnung mit dem Eintrag „None“ unter „Link to“, „Part of“ (so heißt der leere Eintrag einer Auswahl). Mit der Maus zieht man es auf die freie Fläche | Abschnitt 14 verlangt für jede Geste einen Weg per Tastatur (Prüfung von AP10, G11; L-39) |
| 28.12.2026 | 10.1, 10.7 | Eine Spalte ohne gespeicherte Breite öffnet mit einer Breite je Datentyp statt überall mit `size.table.column-width`; der Titel bekommt 240. Elf neue benannte Werte (`size.table.column.*`), Tabelle in 10.1. Sie stehen ab AP2 von v0.1b in den Token-Dateien | Entscheidung Nr. 91 (P1): passende Breite je Spalte, der Name bekommt mehr Platz. Die Werte folgen dem freigegebenen Muster der Tabelle (84, 180, 110, 256, 52, 84, 150) und sind so gewählt, dass „Elements“ bei 1440 × 900 ohne Querrollen passt |
| 28.12.2026 | 11.4, 17.1 (Regel 10) | Eine Eingabe, die wie eine deutsche Tausenderzahl aussieht („5.000“, „1.250.000“), wird abgelehnt, mit einem Satz am Feld. Sie ergänzt die Regel vom 22.12.2026 für „5,000“ | Entscheidung Nr. 91 (P3): „5.000“ wurde still zu 5 |
| 28.12.2026 | 9.4 | Neuer Absatz „Ausweichen“: Eine Linie läuft nicht durch einen Kasten, den sie nicht verbindet. Ein neuer benannter Wert, `graph.edge.clearance` (8 px); er steht ab AP3 von v0.1b in den Token-Dateien | Entscheidung Nr. 91 (P4) |
| 28.12.2026 | 8.19 | Ein Treffer mit langem Titel zeigt den Teil mit der Fundstelle | Entscheidung Nr. 91 (P5) |
| 28.12.2026 | 10.7, 17.6 | Für Dateien (v0.1b) ergänzt, aus den Regeln abgeleitet: die Schreibweise der Größe einer Datei („640 kB“, „2.4 MB“) und der Text je Befehl für Dateien. Ein Verweis auf eine Netzadresse heißt in der Oberfläche „web link“, nicht nur „link“, weil „Links“ im Inspector schon die Verknüpfungen zwischen Objekten sind. Der übrige Teil für Dateien (Bereich „Files“, drei neue Zustände, Symbole, Kürzel) folgt, sobald der Nutzer die Skizzen bestätigt hat. Im Konzept-Dokument wird beides zusammen nachgezogen | Das erste Arbeitspaket mit Dateien braucht die Texte je Befehl und darf keine erfinden (Prüfung der Architektur, Befund 17) |
| 31.12.2026 | 10.9 (neu), 2.7, 6.2, 9.9, 13, 20 | Der Bereich „Files“: Aufbau, Ordnerbaum, Inspector einer Datei, Dateien am Objekt, die Ebene „Files“, vier Dialoge, Befunde und Texte. Drei neue Zustände („Missing“, „Unclear“, „Not added“) mit zwei neuen Symbolen (`file-unclear`, `file-not-added`); „On this computer“ und „Only on GitHub“ kommen erst mit v0.1c. „Files“ liegt auf `⌘4`, „History“ rückt auf `⌘5`. Die Symbole stehen ab AP7 in `muster/symbole.json` | Vom Nutzer an drei Skizzen bestätigt (Entscheidungen Nr. 94 bis 96); Abschnitt 20 hatte den Aufbau für v0.1b offen gelassen |
| 31.12.2026 | 10.1, 11.4 | `size.table.column.number` ist 100 statt 84 px. Eine Zahl ist in der Tabelle nie links angeschnitten; ist die Zelle zu schmal, weicht zuerst das Etikett. Beim Bearbeiten in einer Zelle nimmt die Einheit nur ihre eigene Breite, höchstens `size.field.unit-width` | Beim Bau von AP2 (v0.1b) am Bildschirm gesehen: Bei 84 braucht „150 g“ mit dem Etikett „Total“ rund 95 px und war links angeschnitten („l50 g“); beim Bearbeiten blieben neben der festen Breite der Einheit 20 px für die Zahl. Mit 100 passt „Elements“ bei 1440 × 900 weiter ohne Querrollen (Summe der Spalten genau 912). Der Wert 84 war nie in einer Testversion |
| 31.12.2026 | 10.8, 10.2, 16 | Genauer gefasst, aus dem Bau von AP2 (v0.1b): (1) Aus der Einordnung lösen durch Ziehen: „Not placed“ ist ein Ziel wie jede Zeile; gibt es die Gruppe noch nicht, erscheint sie mit 0, solange ein eingeordnetes Element gezogen wird. (2) Der Satz an einer abgelehnten Zelle endet in der rechten Hälfte der Tabelle an der rechten Kante der Zelle. (3) Eine Fläche, die geschlossen wird, während sie noch erscheint, blendet von ihrer augenblicklichen Deckkraft aus | (1) Entscheidung Nr. 91 (P2) verlangt das Lösen mit der Maus; ein Ziel im Baum ist immer eine Zeile, und so geht es auch, wenn der Baum das Fenster füllt. (2) In der Spalte „Mass“ lief der Satz zu „5.000“ rechts aus der Tabelle. (3) Sonst blitzt die Fläche kurz auf oder verschwindet ohne Ausblenden (Fehler aus v0.1a). Vom Prüf-Agenten gegen die Regeln gelesen: kein Widerspruch (L-74) |
| 01.01.2027 | 17 (Texte: „Project settings, Modules“, „Create project“, Feld `modules`) | Das Modul für Dateien heißt in der Oberfläche „Resources“. Es steht in den Einstellungen des Projekts und im Dialog „Create project“ als Zeile, immer an, wie „Architecture“ | Der Name stammt aus dem Konzept-Dokument (Kernmodule; „Dashboard, Architecture, Resources und Configuration bleiben immer sichtbar“). Gebraucht ab AP4a von v0.1b, sichtbar ab AP7 (L-81) |
| 01.01.2027 | 17.6 | Neue Tabelle „Ablehnungen und Befunde an Dateien“: vierzehn Sätze für Fälle, die das Design nicht wörtlich nannte | Im Bau von AP4a nach den Regeln aus 15.3 und 17.1 gebildet, vom Prüf-Agenten gegen 17.1 gelesen; zwei Sätze hat die Leitung geändert (kein Ordner in Anführungszeichen, kein „Unicode form NFC“; L-84). Der Nutzer kennt keinen dieser Sätze aus einer Testversion |
| 01.01.2027 | 9.4, 9.5, 9.6 | Genauer gefasst, aus dem Bau von AP3 (v0.1b): (1) „Ausweichen“: der eigene Kasten ist ein Hindernis; der direkte Weg bleibt, wenn er frei ist; ein Subsystem wird nur gekreuzt, auch seine Kopfzeile; ein Stück zwischen zwei Kästen liegt in der Mitte; dieselbe Lage ergibt dieselben Wege; in sehr großen Graphen ist die Suche begrenzt. (2) Eine Beschriftung berührt nichts und rückt auf ihrer Linie an eine freie Stelle, sonst steht sie im Tooltip. (3) Zusammengefasste Linien liegen unter den anderen und werden zwischen 50 % und 100 % weich gezeichnet; ihre Zahl sucht eine freie Stelle. (4) Ein Knotenpunkt ohne gespeicherte Lage bekommt einen Platz, an dem sein Name frei steht | Entscheidung Nr. 91 verlangt das Ausweichen; das Übrige folgt daraus und aus der Prüfung (L-79). Die eine Abweichung von „auf ganze Bildpunkte“ gilt nur für die zusammengefasste Linie unter 100 %: Sonst fehlen ihre dünnen Ränder an manchen Stücken. Bei 100 % ändert sich nichts. Dem Nutzer mit den Bildern vorher und nachher gezeigt |
| 02.01.2027 | 17.6 | Neue Tabelle „Ablehnungen des Dateidienstes und beim Verlegen der Projekte“: 36 Sätze für Fälle, die das Design nicht wörtlich nannte | Im Bau von AP6a nach den Regeln aus 15.3 und 17.1 gebildet; die erste Fassung hielt die Form nur zum Teil ein und wurde in der Korrekturrunde angeglichen (L-102), ein Satz nach der Nachprüfung getrennt (L-105); ein Test hält die Form fest. Der Nutzer kennt keinen dieser Sätze aus einer Testversion |
| 02.01.2027 | 15.3, Zeile „Löschen eines Elements“ | Im Beispiel steht „67 links“ statt „64 links“ | Das Beispielprojekt hat seit AP6a seine Dateien; am Mainboard und seinen zehn Teilen hängen damit drei Verknüpfungen mehr (an den Daten nachgezählt, L-100). Kein Wert des Designs, nur die Zahl im Beispiel |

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
| Edit | Undo: ‹Aktion› `⌘Z`, Redo: ‹Aktion› `⇧⌘Z` – Cut `⌘X`, Copy `⌘C`, Paste `⌘V`, Select all `⌘A` – Find in view `⌘F` – Rename `F2`, Delete `⌫`, Link to `⌘L`, Copy key |
| View | Navigation `⌘B`, Inspector `⇧⌘B`, Review `⌘J` (je mit Haken, wenn sichtbar) – Show in graph `⌘G` – Zoom in `⌘+`, Zoom out `⌘−`, Actual size `⌘0`, Zoom to fit `⇧1`, Arrange graph `⇧⌘L` – Theme ▸ System, Light, Dark; Interface size ▸ 90 %, 100 %, 110 %, 125 %, 150 % – Enter full screen `⌃⌘F` |
| Go | Search or run a command `⌘K` – Projects `⌘1`, System `⌘2`, Engineering `⌘3`, Files `⌘4` (ab v0.1b), History `⌘5` (bis v0.1a `⌘4`) – Next tab `⌃⇥`, Previous tab `⌃⇧⇥` – Next pane `F6`, Previous pane `⇧F6` |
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
| Familie | Name | Stufen und Werte |
| --- | --- | --- |
| neutral | `color.palette.neutral.<stufe>` | 0 `#ffffff` · 50 `#f8f9fa` · 100 `#f3f4f6` · 150 `#e9ecef` · 200 `#dfe2e6` · 300 `#c9ced5` · 400 `#a3aab3` · 450 `#868e99` · 500 `#69717c` · 600 `#555c66` · 650 `#474e57` · 700 `#3b4149` · 750 `#2f343a` · 800 `#272b30` · 850 `#1f2226` · 900 `#1b1e21` · 950 `#17191c` · 1000 `#0e1012` |
| blue | `color.palette.blue.<stufe>` | 50 `#f0f5fe` · 100 `#e2eafb` · 200 `#c4d6f8` · 300 `#a3c0ff` · 400 `#78a6ff` · 600 `#1f5cd1` · 700 `#1a4fb8` · 800 `#163f91` · 900 `#1d2d4d` · 950 `#111c33` |
| green | `color.palette.green.<stufe>` | 100 `#e3f3e8` · 400 `#58c487` · 600 `#1d7a45` · 900 `#17301f` |
| amber | `color.palette.amber.<stufe>` | 100 `#fdf1d3` · 400 `#f0b63a` · 500 `#c28600` · 700 `#935700` · 900 `#3a2c0c` |
| red | `color.palette.red.<stufe>` | 100 `#fce5e3` · 300 `#ff9d97` · 400 `#ff7068` · 600 `#c4221b` · 700 `#a51b15` · 900 `#40201d` |
<!-- ERZEUGT:palette ENDE -->

### 3.2 Rollen

Jede Rolle hat für Hell und Dunkel je einen Wert unter demselben Namen. In Klammern steht die Stufe der Palette.

<!-- ERZEUGT:rollen START -->
| Name | Bedeutung | Hell | Dunkel |
| --- | --- | --- | --- |
| `color.surface.window` | Obere Leiste, Navigation und die Zeile der Reiter | `#f3f4f6` (neutral.100) | `#1f2226` (neutral.850) |
| `color.surface.panel` | Rechte Leiste und Prüfleiste | `#f8f9fa` (neutral.50) | `#1b1e21` (neutral.900) |
| `color.surface.content` | Arbeitsfläche: Tabellen, Kopfzeile einer Ansicht, Eingabefelder | `#ffffff` (neutral.0) | `#17191c` (neutral.950) |
| `color.surface.canvas` | Zeichenfläche des Systemgraphen und Fläche eines Kastens | `#ffffff` (neutral.0) | `#17191c` (neutral.950) |
| `color.surface.header` | Kopf einer Tabelle, Kopfzeile eines Subsystems | `#f3f4f6` (neutral.100) | `#1f2226` (neutral.850) |
| `color.surface.raised` | Menü, Popover, Dialog, Befehlspalette, Meldung | `#ffffff` (neutral.0) | `#272b30` (neutral.800) |
| `color.surface.tooltip` | Tooltip | `#272b30` (neutral.800) | `#e9ecef` (neutral.150) |
| `color.surface.scrim` | Abdunklung hinter einem Dialog | `#0e1012`, 40 % deckend | `#000000`, 60 % deckend |
| `color.surface.disabled` | Fläche eines deaktivierten oder schreibgeschützten Felds | `#f3f4f6` (neutral.100) | `#1f2226` (neutral.850) |
| `color.text.default` | Normaler Text | `#17191c` (neutral.950) | `#e9ecef` (neutral.150) |
| `color.text.muted` | Zurückgenommener Text: Beschriftungen, Kennungen, Zusatzangaben | `#555c66` (neutral.600) | `#a3aab3` (neutral.400) |
| `color.text.disabled` | Text eines deaktivierten Bedienelements | `#a3aab3` (neutral.400) | `#69717c` (neutral.500) |
| `color.text.placeholder` | Platzhalter in einem leeren Feld | `#69717c` (neutral.500) | `#868e99` (neutral.450) |
| `color.text.on-accent` | Text auf der Akzentfarbe | `#ffffff` (neutral.0) | `#111c33` (blue.950) |
| `color.text.on-tooltip` | Text im Tooltip | `#ffffff` (neutral.0) | `#17191c` (neutral.950) |
| `color.text.link` | Verweis und Aktion, die wie Text aussieht | `#1a4fb8` (blue.700) | `#a3c0ff` (blue.300) |
| `color.text.on-danger` | Text auf einer gefährlichen Schaltfläche | `#ffffff` (neutral.0) | `#0e1012` (neutral.1000) |
| `color.border.subtle` | Trennlinie zwischen Zeilen und Abschnitten | `#dfe2e6` (neutral.200) | `#2f343a` (neutral.750) |
| `color.border.default` | Trennlinie zwischen den Zonen des Fensters, Rahmen von Menü und Dialog | `#c9ced5` (neutral.300) | `#3b4149` (neutral.700) |
| `color.border.control` | Rahmen eines Bedienelements. Mindestens 3 zu 1 gegen die Fläche | `#868e99` (neutral.450) | `#868e99` (neutral.450) |
| `color.border.strong` | Rahmen eines Kastens im Graph | `#69717c` (neutral.500) | `#868e99` (neutral.450) |
| `color.state.hover` | Fläche unter dem Zeiger | `#e9ecef` (neutral.150) | `#2f343a` (neutral.750) |
| `color.state.pressed` | Fläche beim Drücken | `#dfe2e6` (neutral.200) | `#3b4149` (neutral.700) |
| `color.state.selected` | Ausgewählt, im Bereich mit Fokus | `#e2eafb` (blue.100) | `#1d2d4d` (blue.900) |
| `color.state.selected-inactive` | Ausgewählt, im Bereich ohne Fokus | `#e9ecef` (neutral.150) | `#2f343a` (neutral.750) |
| `color.state.focus` | Fokusring | `#1f5cd1` (blue.600) | `#78a6ff` (blue.400) |
| `color.state.drop-target` | Fläche eines Ziels beim Ziehen. Dazu ein Rahmen in der Akzentfarbe | `#f0f5fe` (blue.50) | `#111c33` (blue.950) |
| `color.accent.default` | Die eine Akzentfarbe: Hauptaktion, Auswahl, aktiver Reiter | `#1f5cd1` (blue.600) | `#78a6ff` (blue.400) |
| `color.accent.hover` | Hauptaktion unter dem Zeiger | `#1a4fb8` (blue.700) | `#a3c0ff` (blue.300) |
| `color.accent.soft` | Getönte Fläche für Ausgewähltes und Eingeschaltetes | `#e2eafb` (blue.100) | `#1d2d4d` (blue.900) |
| `color.accent.pressed` | Hauptaktion beim Drücken | `#163f91` (blue.800) | `#c4d6f8` (blue.200) |
| `color.tone.positive.fg` | Zeichen und Text für „in Ordnung“ | `#1d7a45` (green.600) | `#58c487` (green.400) |
| `color.tone.positive.bg` | Getönte Fläche für „in Ordnung“ | `#e3f3e8` (green.100) | `#17301f` (green.900) |
| `color.tone.positive.border` | Kante für „in Ordnung“ | `#1d7a45` (green.600) | `#58c487` (green.400) |
| `color.tone.attention.fg` | Zeichen und Text für „zu prüfen“ und Warnung | `#935700` (amber.700) | `#f0b63a` (amber.400) |
| `color.tone.attention.bg` | Getönte Fläche für „zu prüfen“ und Warnung | `#fdf1d3` (amber.100) | `#3a2c0c` (amber.900) |
| `color.tone.attention.border` | Kante für „zu prüfen“ und Warnung | `#c28600` (amber.500) | `#f0b63a` (amber.400) |
| `color.tone.negative.fg` | Zeichen und Text für „Problem“ und Fehler | `#c4221b` (red.600) | `#ff7068` (red.400) |
| `color.tone.negative.bg` | Getönte Fläche für „Problem“ und Fehler | `#fce5e3` (red.100) | `#40201d` (red.900) |
| `color.tone.negative.border` | Kante für „Problem“ und Fehler | `#c4221b` (red.600) | `#ff7068` (red.400) |
| `color.tone.neutral.fg` | Zeichen und Text für Hinweise und alles ohne Wertung | `#555c66` (neutral.600) | `#a3aab3` (neutral.400) |
| `color.tone.neutral.bg` | Getönte Fläche ohne Wertung | `#e9ecef` (neutral.150) | `#2f343a` (neutral.750) |
| `color.tone.neutral.border` | Kante ohne Wertung | `#69717c` (neutral.500) | `#868e99` (neutral.450) |
| `color.graph.edge` | Linie im Systemgraph | `#474e57` (neutral.650) | `#a3aab3` (neutral.400) |
| `color.graph.grid-dot` | Rasterpunkt der Zeichenfläche | `#c9ced5` (neutral.300) | `#3b4149` (neutral.700) |
| `color.graph.marquee-fill` | Fläche des Auswahlrahmens im Graph | `#1f5cd1`, 12 % deckend | `#78a6ff`, 16 % deckend |
| `color.graph.layer-node` | Fläche eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | `#f3f4f6` (neutral.100) | `#1f2226` (neutral.850) |
| `color.window.control` | Platzhalter für die Fensterknöpfe in Mustern. In der Anwendung zeichnet sie das Betriebssystem | `#a3aab3` (neutral.400) | `#69717c` (neutral.500) |
| `color.danger.default` | Schaltfläche, die etwas löscht oder verwirft | `#c4221b` (red.600) | `#ff7068` (red.400) |
| `color.danger.hover` | Gefährliche Schaltfläche unter dem Zeiger und beim Drücken | `#a51b15` (red.700) | `#ff9d97` (red.300) |
| `color.scrollbar.thumb` | Griff des Rollbalkens | `#a3aab3` (neutral.400) | `#69717c` (neutral.500) |
| `color.scrollbar.thumb-hover` | Griff des Rollbalkens unter dem Zeiger | `#69717c` (neutral.500) | `#868e99` (neutral.450) |
| `color.change.added.fg` | Zeichen und Text für „hinzugefügt“ | `#1d7a45` | `#58c487` |
| `color.change.added.bg` | Fläche für „hinzugefügt“ | `#e3f3e8` | `#17301f` |
| `color.change.changed.fg` | Zeichen und Text für „geändert“ | `#935700` | `#f0b63a` |
| `color.change.changed.bg` | Fläche für „geändert“ | `#fdf1d3` | `#3a2c0c` |
| `color.change.removed.fg` | Zeichen und Text für „entfernt“ | `#c4221b` | `#ff7068` |
| `color.change.removed.bg` | Fläche für „entfernt“ | `#fce5e3` | `#40201d` |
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
| Vordergrund | Fläche | Wofür | Hell | Dunkel | Ziel | Erfüllt |
| --- | --- | --- | --- | --- | --- | --- |
| `color.text.default` | `color.surface.window` | Text in oberer Leiste und Navigation | 16,0 : 1 | 13,5 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.panel` | Text in rechter Leiste und Prüfleiste | 16,7 : 1 | 14,1 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.content` | Text in Tabellen und Feldern | 17,6 : 1 | 14,9 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.canvas` | Titel im Kasten | 17,6 : 1 | 14,9 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.raised` | Text in Menü und Dialog | 17,6 : 1 | 12,0 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.header` | Text im Tabellenkopf | 16,0 : 1 | 13,5 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.state.hover` | Text auf einer Zeile unter dem Zeiger | 14,9 : 1 | 10,6 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.state.selected` | Text auf einer ausgewählten Zeile | 14,6 : 1 | 11,5 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.state.selected-inactive` | Text auf einer ausgewählten Zeile ohne Fokus | 14,9 : 1 | 10,6 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.window` | Zurückgenommener Text in der Navigation | 6,1 : 1 | 6,8 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.panel` | Beschriftung im Inspector | 6,4 : 1 | 7,1 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.content` | Kennung in der Tabelle | 6,8 : 1 | 7,5 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.canvas` | Kennung im Kasten | 6,8 : 1 | 7,5 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.raised` | Kürzel im Menü | 6,8 : 1 | 6,1 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.state.hover` | Zurückgenommener Text unter dem Zeiger | 5,7 : 1 | 5,4 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.state.selected` | Kennung auf einer ausgewählten Zeile | 5,6 : 1 | 5,8 : 1 | 4,5 : 1 | ja |
| `color.text.placeholder` | `color.surface.content` | Platzhalter im Feld | 4,9 : 1 | 5,3 : 1 | 4,5 : 1 | ja |
| `color.text.link` | `color.surface.panel` | Verweis in der Prüfleiste | 7,0 : 1 | 9,2 : 1 | 4,5 : 1 | ja |
| `color.text.link` | `color.surface.content` | Verweis in der Arbeitsfläche | 7,4 : 1 | 9,7 : 1 | 4,5 : 1 | ja |
| `color.text.link` | `color.state.selected` | Aktiver Eintrag der Navigation | 6,1 : 1 | 7,5 : 1 | 4,5 : 1 | ja |
| `color.text.on-accent` | `color.accent.default` | Text der Hauptaktion | 6,0 : 1 | 7,0 : 1 | 4,5 : 1 | ja |
| `color.text.on-accent` | `color.accent.hover` | Text der Hauptaktion unter dem Zeiger | 7,4 : 1 | 9,3 : 1 | 4,5 : 1 | ja |
| `color.text.on-tooltip` | `color.surface.tooltip` | Text im Tooltip | 14,2 : 1 | 14,9 : 1 | 4,5 : 1 | ja |
| `color.accent.default` | `color.surface.content` | Markierung des aktiven Reiters, Rahmen der Auswahl | 6,0 : 1 | 7,3 : 1 | 3,0 : 1 | ja |
| `color.accent.default` | `color.surface.window` | Markierung des aktiven Eintrags | 5,4 : 1 | 6,6 : 1 | 3,0 : 1 | ja |
| `color.state.focus` | `color.surface.content` | Fokusring auf der Arbeitsfläche | 6,0 : 1 | 7,3 : 1 | 3,0 : 1 | ja |
| `color.state.focus` | `color.surface.window` | Fokusring in Leiste und Navigation | 5,4 : 1 | 6,6 : 1 | 3,0 : 1 | ja |
| `color.state.focus` | `color.surface.panel` | Fokusring in der rechten Leiste | 5,7 : 1 | 6,9 : 1 | 3,0 : 1 | ja |
| `color.border.control` | `color.surface.content` | Rahmen eines Felds auf der Arbeitsfläche | 3,3 : 1 | 5,3 : 1 | 3,0 : 1 | ja |
| `color.border.control` | `color.surface.panel` | Rahmen eines Felds in der rechten Leiste | 3,1 : 1 | 5,1 : 1 | 3,0 : 1 | ja |
| `color.border.control` | `color.surface.window` | Rahmen eines Felds in der oberen Leiste | 3,0 : 1 | 4,8 : 1 | 3,0 : 1 | ja |
| `color.border.control` | `color.surface.raised` | Rahmen eines Felds im Dialog | 3,3 : 1 | 4,3 : 1 | 3,0 : 1 | ja |
| `color.border.strong` | `color.surface.canvas` | Rahmen eines Kastens | 4,9 : 1 | 5,3 : 1 | 3,0 : 1 | ja |
| `color.graph.edge` | `color.surface.canvas` | Linie im Graph | 8,4 : 1 | 7,5 : 1 | 3,0 : 1 | ja |
| `color.tone.positive.fg` | `color.surface.canvas` | Zeichen „in Ordnung“ im Kasten | 5,4 : 1 | 8,1 : 1 | 3,0 : 1 | ja |
| `color.tone.positive.fg` | `color.surface.panel` | Text „in Ordnung“ in der rechten Leiste | 5,1 : 1 | 7,7 : 1 | 4,5 : 1 | ja |
| `color.tone.positive.fg` | `color.surface.content` | Text „in Ordnung“ in der Tabelle | 5,4 : 1 | 8,1 : 1 | 4,5 : 1 | ja |
| `color.tone.attention.fg` | `color.surface.canvas` | Zeichen „zu prüfen“ im Kasten | 5,8 : 1 | 9,6 : 1 | 3,0 : 1 | ja |
| `color.tone.attention.fg` | `color.surface.panel` | Text „zu prüfen“ in der Prüfleiste | 5,5 : 1 | 9,1 : 1 | 4,5 : 1 | ja |
| `color.tone.attention.fg` | `color.surface.content` | Text „zu prüfen“ in der Tabelle | 5,8 : 1 | 9,6 : 1 | 4,5 : 1 | ja |
| `color.tone.attention.fg` | `color.tone.attention.bg` | Text auf getönter Fläche „zu prüfen“ | 5,2 : 1 | 7,4 : 1 | 4,5 : 1 | ja |
| `color.tone.attention.border` | `color.surface.canvas` | Kante „zu prüfen“ am Kasten (dazu immer das Zeichen) | 3,1 : 1 | 9,6 : 1 | 3,0 : 1 | ja |
| `color.tone.negative.fg` | `color.surface.canvas` | Zeichen „Problem“ im Kasten | 5,8 : 1 | 6,5 : 1 | 3,0 : 1 | ja |
| `color.tone.negative.fg` | `color.surface.panel` | Text „Problem“ in der Prüfleiste | 5,5 : 1 | 6,2 : 1 | 4,5 : 1 | ja |
| `color.tone.negative.fg` | `color.surface.content` | Text „Problem“ in der Tabelle | 5,8 : 1 | 6,5 : 1 | 4,5 : 1 | ja |
| `color.tone.negative.fg` | `color.tone.negative.bg` | Text auf getönter Fläche „Problem“ | 4,9 : 1 | 5,4 : 1 | 4,5 : 1 | ja |
| `color.tone.negative.border` | `color.surface.canvas` | Kante „Problem“ am Kasten | 5,8 : 1 | 6,5 : 1 | 3,0 : 1 | ja |
| `color.tone.positive.fg` | `color.tone.positive.bg` | Text auf getönter Fläche „in Ordnung“ | 4,7 : 1 | 6,5 : 1 | 4,5 : 1 | ja |
| `color.tone.neutral.fg` | `color.tone.neutral.bg` | Text auf getönter Fläche ohne Wertung | 5,7 : 1 | 5,4 : 1 | 4,5 : 1 | ja |
| `color.tone.neutral.fg` | `color.surface.panel` | Zeichen eines Hinweises in der Prüfleiste | 6,4 : 1 | 7,1 : 1 | 3,0 : 1 | ja |
| `color.text.default` | `color.tone.attention.bg` | Normaler Text auf getönter Fläche „zu prüfen“ | 15,7 : 1 | 11,5 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.tone.negative.bg` | Normaler Text auf getönter Fläche „Problem“ | 14,6 : 1 | 12,3 : 1 | 4,5 : 1 | ja |
| `color.text.on-accent` | `color.accent.pressed` | Text der Hauptaktion beim Drücken | 9,7 : 1 | 11,6 : 1 | 4,5 : 1 | ja |
| `color.text.on-danger` | `color.danger.default` | Text der gefährlichen Schaltfläche | 5,8 : 1 | 7,1 : 1 | 4,5 : 1 | ja |
| `color.text.on-danger` | `color.danger.hover` | Text der gefährlichen Schaltfläche unter dem Zeiger | 7,6 : 1 | 9,6 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.surface.disabled` | Wert in einem schreibgeschützten Feld | 16,0 : 1 | 13,5 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.surface.header` | Kopf einer Tabellenspalte | 6,1 : 1 | 6,8 : 1 | 4,5 : 1 | ja |
| `color.accent.default` | `color.surface.panel` | Kästchen und Schalter eingeschaltet, in der rechten Leiste | 5,7 : 1 | 6,9 : 1 | 3,0 : 1 | ja |
| `color.accent.default` | `color.surface.raised` | Kästchen und Schalter eingeschaltet, im Dialog | 6,0 : 1 | 5,9 : 1 | 3,0 : 1 | ja |
| `color.scrollbar.thumb` | `color.surface.content` | Griff des Rollbalkens (Zusatz, nicht nötig zum Bedienen) | 2,3 : 1 | 3,6 : 1 | 1,5 : 1 | ja |
| `color.tone.negative.border` | `color.surface.content` | Rahmen eines Felds mit Fehler | 5,8 : 1 | 6,5 : 1 | 3,0 : 1 | ja |
| `color.tone.negative.fg` | `color.surface.raised` | Fehlertext im Dialog | 5,8 : 1 | 5,3 : 1 | 4,5 : 1 | ja |
| `color.text.default` | `color.graph.layer-node` | Titel im Knoten einer Ebene | 16,0 : 1 | 13,5 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.graph.layer-node` | Kennung im Knoten einer Ebene | 6,1 : 1 | 6,8 : 1 | 4,5 : 1 | ja |
| `color.accent.default` | `color.surface.canvas` | Rahmen eines ausgewählten Kastens, ausgewählte Linie | 6,0 : 1 | 7,3 : 1 | 3,0 : 1 | ja |
| `color.text.default` | `color.state.drop-target` | Titel im Kasten, der Ziel beim Ziehen ist | 16,1 : 1 | 14,3 : 1 | 4,5 : 1 | ja |
| `color.text.muted` | `color.state.selected` | Kennung im ausgewählten Kasten | 5,6 : 1 | 5,8 : 1 | 4,5 : 1 | ja |

Gemessen mit `docs/design/tokens/kontrast.mjs`: 67 Paare, alle erreichen ihr Ziel.
<!-- ERZEUGT:kontrast ENDE -->

**Probe für Rot-Grün-Schwäche.** Die drei Zustände „in Ordnung“, „zu prüfen“ und „Problem“ sind die klassische Falle. Geprüft am 21.12.2026 an `muster/07-zustaende.html` mit dem Knopf „Ohne Farbe“ (Graustufen): Innerhalb jeder Gruppe von Zuständen unterscheidet sich jeder Zustand von jedem anderen durch die Form seines Zeichens und durch sein Wort. Das Ergebnis hängt damit nicht von einer Farbe ab.

### 3.5 Kontrastmodus

Die Anwendung bringt kein eigenes Design für den Kontrastmodus mit. Es gilt eine Regel: **Nichts darf nur durch seine Flächenfarbe erkennbar sein.** Im Kontrastmodus von Windows (`forced-colors`) ersetzt das System die Farben der Seite, Schatten entfallen. Deshalb hat jede erhöhte Fläche (Menü, Popover, Dialog, Meldung) einen Rahmen; Bausteine ohne sichtbaren Rahmen (Tooltip, Hauptschaltfläche, ausgewählte Zeile, getönte Marke) bekommen einen durchsichtigen Rahmen von 1, den das System dann einfärbt; der Fokusring ist eine `outline` und bleibt. Bei „Kontrast erhöhen“ am Mac (`prefers-contrast: more`) werden `color.border.subtle` und `color.border.default` durch `color.border.strong` ersetzt und `color.text.muted` durch `color.text.default`; mehr nicht. Am Bildschirm geprüft wird das erst, wenn ein Nutzer es braucht; in v0.1a gilt nur die Regel.

## 4. Schrift

### 4.1 Schriften

<!-- ERZEUGT:schrift START -->
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `font.family.ui` | Schrift der Oberfläche. IBM Plex Sans wird mitgeliefert, der Rest ist Ersatz | IBM Plex Sans, Segoe UI, system-ui, sans-serif |
| `font.family.mono` | Festbreitenschrift für Kennungen und Code. IBM Plex Mono wird mitgeliefert | IBM Plex Mono, ui-monospace, Menlo, Consolas, monospace |
| `font.weight.regular` | Fließtext und Werte | 400 |
| `font.weight.medium` | Titel eines Objekts in einer Zeile, aktiver Reiter, Kopf einer Tabelle | 500 |
| `font.weight.semibold` | Überschriften und Titel | 600 |
| `font.size.min` | Kleinste erlaubte Schriftgröße. Nur für Zähler und Marken, nie für Fließtext | 11 px |
<!-- ERZEUGT:schrift ENDE -->

Beide Schriften werden mit der Anwendung ausgeliefert und nie aus dem Netz geladen (Lizenz in Abschnitt 18). Gebraucht werden sechs Dateien: IBM Plex Sans in Regular (400), Italic (400 kursiv), Medium (500) und SemiBold (600); IBM Plex Mono in Regular (400) und Medium (500). Andere Gewichte gibt es nicht; fett (700) und dünn kommen nicht vor.

### 4.2 Textstile

Eine Komponente wählt einen Textstil, nie eine Schriftgröße. Die Zeilenhöhe ist immer eine ganze Zahl.

<!-- ERZEUGT:textstile START -->
| Name | Wofür | Schrift | Größe / Zeilenhöhe | Gewicht |
| --- | --- | --- | --- | --- |
| `text.body` | Grundtext in Tabellen, Feldern, Listen und Menüs | IBM Plex Sans | 13 / 18 | 400 |
| `text.body-strong` | Hervorgehobener Grundtext, etwa der Name des Projekts | IBM Plex Sans | 13 / 18 | 600 |
| `text.small` | Kleiner Text: Zusatzangaben, Hinweise unter einem Feld, Beschriftung einer Linie im Graph | IBM Plex Sans | 12 / 16 | 400 |
| `text.label` | Beschriftung eines Felds | IBM Plex Sans | 12 / 16 | 400 |
| `text.table-header` | Kopf einer Tabellenspalte | IBM Plex Sans | 12 / 16 | 500 |
| `text.section-title` | Überschrift eines Abschnitts, etwa im Inspector | IBM Plex Sans | 13 / 18 | 600 |
| `text.object-title` | Titel des gewählten Objekts im Kopf des Inspectors | IBM Plex Sans | 16 / 22 | 600 |
| `text.dialog-title` | Titel eines Dialogs | IBM Plex Sans | 14 / 20 | 600 |
| `text.key` | Kennung eines Objekts, etwa EL-003 | IBM Plex Mono | 12 / 16 | 400 |
| `text.code` | Code und Wortlaut eines fehlerhaften Werts | IBM Plex Mono | 12 / 18 | 400 |
| `text.badge` | Zähler und Marken. Kleinste Schrift | IBM Plex Sans | 11 / 14 | 500 |
| `text.graph-lod-title` | Titel im Kasten bei kleiner Zoomstufe. Groß, damit er verkleinert lesbar bleibt | IBM Plex Sans | 22 / 24 | 600 |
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
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `space.1` | Abstand zwischen eng zusammengehörigen Teilen, etwa Symbol und Zahl | 2 px |
| `space.2` | Innenabstand kleiner Bausteine | 4 px |
| `space.3` | Abstand zwischen Symbol und Text | 6 px |
| `space.4` | Üblicher Innenabstand links und rechts | 8 px |
| `space.5` | Innenabstand von Leisten und Abschnitten | 12 px |
| `space.6` | Abstand zwischen Gruppen | 16 px |
| `space.7` | Abstand zwischen Abschnitten eines Dialogs | 24 px |
| `space.8` | Größter Abstand, etwa um einen leeren Zustand | 32 px |
<!-- ERZEUGT:abstaende ENDE -->

Regeln:

1. Zwischen Symbol und Text: `space.3` in Bedienelementen, Zellen und im Objekt-Verweis; `space.4` in den Zeilen von Menü, Navigation und Befehlspalette, in der Meldung und im Hinweisband. Zwischen zwei Bedienelementen in einer Zeile: `space.4`. Innenrand von Leisten, Kopfzeilen und Abschnitten links und rechts: `space.5`. Zwischen Gruppen von Bedienelementen: `space.6`.
2. Zonen des Fensters haben keinen Abstand zueinander. Sie stoßen aneinander und sind durch eine Linie getrennt.
3. Zeilen einer Liste haben keinen Abstand zueinander; die Höhe der Zeile ist der Abstand.

### 5.2 Höhen, Breiten und Größen

<!-- ERZEUGT:masse START -->
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `size.control.sm` | Höhe eines kleinen Bedienelements in einer dichten Zeile | 22 px |
| `size.control.md` | Höhe eines Bedienelements: Schaltfläche, Eingabefeld, Auswahl | 26 px |
| `size.row.md` | Höhe einer Zeile in Listen: Navigation, Baum, Menü, Inspector, Befunde | 26 px |
| `size.table.row-height` | Höhe einer Tabellenzeile. Fest, damit lange Tabellen flüssig blättern | 26 px |
| `size.table.header-height` | Höhe des Tabellenkopfs | 28 px |
| `size.table.column-width` | Breite einer Spalte, wenn nichts gespeichert ist | 160 px |
| `size.table.column-min-width` | Kleinste Breite einer Spalte | 56 px |
| `size.table.column.key` | Breite der Spalte für die Kennung, wenn nichts gespeichert ist | 84 px |
| `size.table.column.title` | Breite der Spalte für den Titel, wenn nichts gespeichert ist | 240 px |
| `size.table.column.text` | Breite einer Spalte mit Text in einer Zeile, wenn nichts gespeichert ist | 128 px |
| `size.table.column.long-text` | Breite einer Spalte mit Markdown-Text, wenn nichts gespeichert ist | 240 px |
| `size.table.column.narrow` | Breite einer Spalte mit Ganzzahlen oder mit Ja und Nein, wenn nichts gespeichert ist | 56 px |
| `size.table.column.number` | Breite einer Spalte mit Zahlen, Größen mit Einheit oder Dateigrößen, wenn nichts gespeichert ist | 100 px |
| `size.table.column.choice` | Breite einer Spalte mit Auswahl, Bearbeitungsstand, anderem Zustand oder Phase, wenn nichts gespeichert ist | 120 px |
| `size.table.column.multi` | Breite einer Spalte mit Mehrfachauswahl, wenn nichts gespeichert ist | 176 px |
| `size.table.column.date` | Breite einer Spalte mit Datum, wenn nichts gespeichert ist | 96 px |
| `size.table.column.datetime` | Breite einer Spalte mit Zeitpunkt, wenn nichts gespeichert ist | 136 px |
| `size.table.column.reference` | Breite einer Spalte mit Verweisen auf Objekte, wenn nichts gespeichert ist | 176 px |
| `size.table.group-indent` | Einzug der Zeilen unter einer Gruppe | 24 px |
| `size.topbar.height` | Höhe der oberen Leiste | 40 px |
| `size.topbar.inset-mac` | Freier Platz links in der oberen Leiste für die Fensterknöpfe von macOS | 76 px |
| `size.topbar.inset-windows` | Freier Platz rechts in der oberen Leiste für die Fensterknöpfe von Windows | 138 px |
| `size.topbar.command-width` | Größte Breite des Felds „Suche und Befehle“ | 400 px |
| `size.tab.height` | Höhe eines Reiters der Arbeitsfläche | 32 px |
| `size.tab.min-width` | Kleinste Breite eines Reiters | 96 px |
| `size.tab.max-width` | Größte Breite eines Reiters | 220 px |
| `size.viewbar.height` | Höhe der Kopfzeile einer Ansicht | 36 px |
| `size.section.header-height` | Höhe des Kopfs eines Abschnitts | 28 px |
| `size.review.collapsed-height` | Höhe der zugeklappten Prüfleiste | 28 px |
| `size.review.default-height` | Höhe der aufgeklappten Prüfleiste, wenn nichts gespeichert ist | 156 px |
| `size.review.min-height` | Kleinste Höhe der aufgeklappten Prüfleiste | 96 px |
| `size.review.level-width` | Breite der Spalte mit Zeichen und Wort der Stufe in der Prüfleiste | 104 px |
| `size.review.ref-width` | Breite der Spalte mit dem Objekt-Verweis in der Prüfleiste | 240 px |
| `size.nav.width` | Breite der Navigation | 196 px |
| `size.nav.collapsed-width` | Breite der zugeklappten Navigation, nur Symbole | 44 px |
| `size.inspector.width` | Breite der rechten Leiste, wenn nichts gespeichert ist | 332 px |
| `size.inspector.min-width` | Kleinste Breite der rechten Leiste | 280 px |
| `size.inspector.max-width` | Größte Breite der rechten Leiste | 560 px |
| `size.inspector.label-width` | Breite der Beschriftung links neben einem Wert im Inspector | 108 px |
| `size.icon.md` | Größe eines Symbols. Symbole werden nie kleiner und nie in Zwischengrößen gezeichnet | 16 px |
| `size.icon.lg` | Größe eines Symbols in leeren Zuständen. Nur 16 und 32 ergeben Striche in ganzen Bildpunkten | 32 px |
| `size.hit-target.min` | Kleinste Klickfläche, in beiden Richtungen | 24 px |
| `size.window.min-width` | Kleinste Breite des Fensters | 1024 px |
| `size.window.min-height` | Kleinste Höhe des Fensters | 640 px |
| `size.window.default-width` | Breite des Fensters beim ersten Start | 1440 px |
| `size.window.default-height` | Höhe des Fensters beim ersten Start | 900 px |
| `size.dialog.width-sm` | Breite eines Bestätigungsdialogs | 400 px |
| `size.dialog.width-md` | Breite eines Dialogs mit Formular | 560 px |
| `size.handle.width` | Breite der Greiffläche zwischen zwei Leisten | 5 px |
| `size.menu.min-width` | Kleinste Breite eines Menüs | 200 px |
| `size.menu.max-width` | Größte Breite eines Menüs | 360 px |
| `size.switch.width` | Breite eines Schalters | 28 px |
| `size.switch.height` | Höhe eines Schalters | 16 px |
| `size.switch.thumb` | Kantenlänge des Griffs im Schalter | 10 px |
| `size.checkbox.size` | Kantenlänge eines Kontrollkästchens | 16 px |
| `size.tag.height` | Höhe eines Etiketts | 18 px |
| `size.field.min-height-multiline` | Kleinste Höhe eines mehrzeiligen Felds: drei Zeilen | 62 px |
| `size.field.unit-width` | Breite der Einheit an einem Feld für Größe mit Einheit | 64 px |
| `size.scrollbar.width` | Breite der Spur eines Rollbalkens | 10 px |
| `size.scrollbar.thumb` | Breite des Griffs im Rollbalken | 6 px |
| `size.scrollbar.thumb-min-length` | Kleinste Länge des Griffs | 24 px |
| `size.progress.height` | Höhe des Fortschrittsbalkens | 4 px |
| `size.popover.width` | Breite eines Popovers, wenn der Inhalt nichts anderes verlangt | 280 px |
| `size.banner.min-height` | Kleinste Höhe eines Hinweisbands | 32 px |
| `size.tree.indent` | Einzug je Ebene im Strukturbaum | 16 px |
| `size.editor.min-height` | Kleinste Höhe des Texteditors für Markdown: fünf Zeilen | 98 px |
| `size.palette.width` | Breite der Befehlspalette | 560 px |
| `size.palette.input-height` | Höhe der Eingabezeile der Befehlspalette | 40 px |
| `size.palette.max-list-height` | Größte Höhe der Liste: dreizehn Zeilen | 338 px |
| `size.toast.min-width` | Kleinste Breite einer Meldung | 280 px |
| `size.toast.max-width` | Größte Breite einer Meldung | 440 px |
| `size.board.card-width` | Breite einer Karte und einer Spalte im Board | 240 px |
| `size.board.column-gap` | Abstand zwischen zwei Spalten im Board | 12 px |
| `size.timeline.bar-height` | Höhe eines Balkens der Zeitachse | 18 px |
| `size.timeline.row-height` | Höhe einer Zeile der Zeitachse | 26 px |
| `size.timeline.milestone` | Kantenlänge der Raute eines Meilensteins | 12 px |
| `size.timeline.day-width` | Breite eines Tages bei der Vorgabe-Zoomstufe | 24 px |
| `size.workspace.min-width` | Kleinste Breite der Arbeitsfläche. Wird das Fenster schmaler, gibt zuerst die rechte Leiste Breite ab | 480 px |
| `size.form.max-width` | Größte Breite des Inhalts einer Einstellungs-Seite und eines Formulars in der Arbeitsfläche | 640 px |
<!-- ERZEUGT:masse ENDE -->

Regeln:

1. **Eine Zeilenhöhe.** Jede Zeile in einer Liste ist 26 hoch: Tabelle, Baum, Navigation, Menü, Inspector, Befunde, Befehlspalette. Jedes Bedienelement ist 26 hoch; die kleine Form (22) steht nur innerhalb einer Zeile, etwa das Kreuz an einer Verknüpfung.
2. **Klickfläche.** Mindestens 24 × 24 (`size.hit-target.min`). Ein Symbol von 16 in einer Schaltfläche von 26 erfüllt das. Wo ein Bedienelement kleiner gezeichnet ist (22), reicht seine Klickfläche bis 24.
3. **Feste Höhen** stehen nie als Zahl in einer Komponente, immer unter ihrem Namen.

### 5.3 Rundung, Rahmen, Erhöhung, Ebenen

<!-- ERZEUGT:formen START -->
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `radius.none` | Fenster, Leisten, Zeilen | 0 px |
| `radius.sm` | Bedienelemente, Kästen im Graph, Marken | 2 px |
| `radius.md` | Menü, Popover, Dialog, Meldung | 4 px |
| `border.width.thin` | Jede Linie und jeder Rahmen | 1 px |
| `border.width.thick` | Fokusring, Markierung des aktiven Reiters und der aktiven Zeile | 2 px |
| `shadow.menu` | Menü, Popover und Objektauswahl. Dazu immer ein Rahmen, weil der Schatten im Kontrastmodus entfällt | 0 4 12 0 `#0e1012`, 16 % deckend |
| `shadow.dialog` | Dialog, Befehlspalette und Meldung. Dazu immer ein Rahmen | 0 12 32 0 `#0e1012`, 24 % deckend |
| `z.base` | Inhalt | 0 |
| `z.sticky` | Feststehender Tabellenkopf | 10 |
| `z.panel` | Leisten und ihre Greifflächen | 20 |
| `z.popover` | Popover | 100 |
| `z.menu` | Menü und Kontextmenü | 110 |
| `z.dialog` | Dialog samt Abdunklung | 200 |
| `z.toast` | Meldung, die von selbst verschwindet | 300 |
| `z.tooltip` | Tooltip | 400 |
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
4. **Abstand** zum Text: `space.3`; in den Zeilen von Menü, Navigation und Befehlspalette, in der Meldung und im Hinweisband `space.4`.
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
| Testfall, Testlauf (v0.2) | `test-case`, `test-run` | `task`, `play--outline` | wie Element |
| Artefakt, in der Oberfläche „File“ (v0.1b) | `artifact` | `attachment` | wie Element |
| Aufgabe, Meilenstein, Phase review (v0.3) | `task`, `milestone`, `phase-review` | `checkbox--checked`, `flag`, `stamp` | wie Element |
| Issue, Risiko, Entscheidung, Logeintrag, Teil (v0.3) | `issue`, `risk`, `decision`, `log-entry`, `part` | `debug`, `warning--hex`, `decision-tree`, `notebook`, `inventory-management` | wie Element |
| Baseline, Variante (v0.4) | `baseline`, `variant` | `tag`, `branch` | wie Element; die Variante auch als Zeichen im Kasten |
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
| Datei unklar, Datei nicht aufgenommen (v0.1b) | `file-unclear`, `file-not-added` | `document--unknown`, `document--add` | Zeile einer Datei, Knoten im Graph |
| Liegt auf dem Rechner, nur bei GitHub, ohne Verbindung, Konflikt (v0.1c) | `on-computer`, `on-github`, `offline`, `conflict` | `laptop`, `cloud`, `cloud--offline`, `compare` | Zeile einer Datei, obere Leiste |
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
- **Zugeklappt:** nur die Symbole der Bereiche, je 26 × 26; der Bereich der aktiven Ansicht ist markiert wie eine aktive Ansicht; ein Klick auf ein Symbol öffnet die erste Ansicht des Bereichs, alle Ansichten erreicht man über die Befehlspalette. Der Tooltip nennt den Namen des Bereichs und das Kürzel.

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

Die zwei Seiten im Einzelnen:

| Seite | Abschnitt | Zeile | Bedienelement | Satz darunter |
| --- | --- | --- | --- | --- |
| Project settings | General | Name | Eingabefeld | – |
| Project settings | General | Description | Eingabefeld, mehrzeilig | – |
| Project settings | Modules | je Modul eine Zeile mit seinem Namen: Architecture, Requirements; seit v0.1b auch Resources (das Modul für Dateien) | Schalter. „Architecture“ ist immer an und deaktiviert, mit dem Zusatz „always on“; „Resources“ ebenso | unter der Überschrift des Abschnitts: „A hidden module keeps its data. Its objects no longer appear in views and in search.“ |
| Settings | Appearance | Theme | Auswahl: System, Light, Dark | „System follows the setting of your computer.“ |
| Settings | Appearance | Interface size | Auswahl: 90 %, 100 %, 110 %, 125 %, 150 % | – |

Unter „Settings“ steht in v0.1a nichts weiter. „Save diagnostics file“ steht im Menü „Help“.

### 7.7 Liste der Projekte

- **Zweck:** die Startseite, bis in v0.1c das Portfolio kommt. Sie ist der Bereich „Projects“.
- **Aufbau:** eine Seite mit Überschrift „Projects“ in `text.object-title`, rechts daneben die Hauptschaltfläche „Create project“; darunter die Tabelle (Abschnitt 10) mit den Spalten Name, Last opened, Objects; die Zellen lassen sich nicht bearbeiten. Lässt sich `project.json` nicht lesen, steht als Name der Name des Ordners. Unter dem Zeiger und in der ausgewählten Zeile stehen rechts die Aktionen „Open“ und ein Menü mit „Show in Finder“ (Windows: „Show in File Explorer“), „Restore backup“ und „Remove project“. Lässt sich ein Projekt nicht öffnen, steht in seiner Zeile statt der Zahl die Statusanzeige „Can’t open“, der Grund als Satz und „Restore backup“. Ist die Liste leer: leerer Zustand (Abschnitt 15.2).
- **Ohne offenes Projekt** zeigt das Fenster die obere Leiste und darunter die Arbeitsfläche über die ganze Breite, mit der Zeile der Reiter: Der Reiter „Projects“ ist offen und lässt sich nicht schließen; daneben kann „Settings“ offen sein (`⌘,`, Menü, Befehlspalette). Es gibt keine Navigation, keine rechte Leiste und keine Prüfleiste; in der oberen Leiste fehlen dann der Projektname, Undo, Redo und die zwei Knöpfe für die Leisten, das Feld „Search or run a command“ bleibt. **Mit offenem Projekt** ist „Projects“ ein Reiter wie jede Ansicht.
- **Was die Architektur dafür noch liefern muss:** Die Spalten „Last opened“ und „Objects“ und die Zahl der Objekte je Sicherungskopie stehen im freigegebenen Muster, aber der Aufruf `projects.list` liefert sie bisher nicht (`docs/architecture/02-befehle.md`, Abschnitt 8). Die leitende Sitzung ergänzt den Aufruf. Bis dahin entfällt eine Spalte oder Angabe, für die es keinen Wert gibt; die übrige Darstellung bleibt.
- **Maße:** Innenrand der Seite `space.6`.
- **Tastatur:** `↵` öffnet das Projekt der gewählten Zeile. Die Zellen dieser Tabelle lassen sich nicht bearbeiten.
- **Muster:** `muster/06-meldungen.html#projektliste`, `#dialog` („Create project“, „Remove project“, „Restore a backup“); Vorlage `.page`.

### 7.8 Leisten in der Größe ändern und einklappen

Die Grenze zwischen zwei Zonen ist eine Linie von 1 in `color.border.default`; die Greiffläche darum ist `size.handle.width` breit. Unter dem Zeiger, beim Ziehen und mit Fokus wird die Linie 2 breit in `color.accent.default`. Ein Doppelklick stellt die Vorgabe her. Per Tastatur: Fokus auf der Grenze, dann `←` `→` (bei der Prüfleiste `↑` `↓`) in Schritten von 8. Ziehbar sind die rechte Leiste und die Höhe der Prüfleiste; die Navigation hat feste Breite und ist nur auf oder zu. Eingeklappt wird mit den Knöpfen der oberen Leiste und dem Pfeil in der Prüfleiste. Größe und Zustand der Leisten merkt sich der Rechner. Muster: `muster/01-fenster.html#leisten`; Vorlage `.handle`.

### 7.9 Regeln für den Aufbau eines neuen Bildschirms

Nach diesen Regeln zeichnet die leitende Sitzung jede Skizze.

1. **Ein Bildschirm ist eine Ansicht in einem Reiter.** Kein eigenes Fenster, keine Seite, die die Navigation verdeckt. Einzige Ausnahme ist die Liste der Projekte, solange kein Projekt offen ist.
2. **Aufbau von oben nach unten:** die Kopfzeile der Ansicht (`size.viewbar.height`); wenn nötig ein Hinweisband; dann der Inhalt, der den Rest füllt. Nur der Inhalt rollt, nie die ganze Ansicht.
3. **Kopfzeile, links:** was gezeigt wird. Zuerst der Knopf der gespeicherten Ansicht (Name und Pfeil, normale Schaltfläche), dann nach einer senkrechten Linie, was den Inhalt einschränkt: Ebenen („Layers“), die gesetzten Filter als Filter-Marken und „Add filter“ (im Graph: „Filter“).
4. **Kopfzeile, rechts:** wie es gezeigt wird und die Werkzeuge der Ansicht („Group“, „Columns“; Suche in der Ansicht, „Arrange“, Zoom), als unauffällige Schaltflächen mit Symbol, und ganz rechts, wo die Ansicht eine hat, die eine Aktion zum Anlegen, als normale Schaltfläche mit Pluszeichen und Namen („New element“). Tabellen haben sie; im Graph legt man mit Doppelklick und `⌘N` an, dort steht keine.
5. **Abstände in der Kopfzeile:** Innenrand `space.5`, zwischen Bedienelementen `space.4`, zwischen der linken und der rechten Gruppe der freie Platz. Schaltflächen in der Kopfzeile sind von der Art „unauffällig“ oder „normal“, nie die Hauptaktion. Die Kopfzeile ist immer eine Zeile hoch: Passen die Filter-Marken nicht, steht nach den sichtbaren eine Marke „+2“, die die übrigen in einem Popover zeigt.
6. **Bei wenig Platz** wandern Bedienelemente der Kopfzeile von rechts her in ein Menü „More“; die Aktion zum Anlegen und der Knopf der Ansicht bleiben.
7. **Hauptschaltfläche (blau):** höchstens eine je Dialog, je Formular in einem Popover oder in einer Leiste („Add filter“, „Add note“), je leerem Zustand, auf der Seite der Projekte und in einem Hinweisband, das eine Entscheidung verlangt („Keep arrangement“). In der Kopfzeile einer Ansicht nie.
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
- **Arten:** *normal* für jede Aktion. *Hauptaktion* (`primary`, blau): höchstens eine je Dialog, Formular in einem Popover, leerem Zustand, Seite oder Hinweisband, das eine Entscheidung verlangt; nie in der Kopfzeile einer Ansicht. *Unauffällig* (`subtle`, ohne Rahmen): in Leisten und Kopfzeilen, wo ein Rahmen ablenkt. *Gefährlich* (`danger`, rot): nur die Schaltfläche, die wirklich löscht oder verwirft, und nur im Dialog. *Eingeschaltet* (`aria-pressed`): eine normale Schaltfläche, die etwas ein- und ausschaltet, etwa eine Ebene im Graph.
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
- **Arten:** einzeilig; mehrzeilig (mindestens drei Zeilen, `size.field.min-height-multiline`, wächst mit dem Text); Zahl (rechtsbündig); Zahl mit Einheit (Breite der Einheit `size.field.unit-width`; beim Bearbeiten in einer Tabellenzelle nimmt die Einheit nur ihre eigene Breite, höchstens diesen Wert, damit die Zahl Platz hat); Datum und Zeitpunkt (ein einziges Feld; Eingabe als Text in der Form `2026-12-19` oder `2026-12-19 14:05`; rechts das Symbol `calendar`, das den Datentyp zeigt. In v0.1a öffnet es nichts; ein Kalender zum Anklicken ist verschoben, Abschnitt 20. Passt die Eingabe nicht: „Enter a date like 2026-12-19 14:05.“).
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

- **Kontextmenü eines Objekts:** überall dieselben Einträge in dieser Reihenfolge: Open `↵` (in der Tabelle ohne Kürzel), Link to `⌘L`, Show in graph `⌘G` – Rename `F2`, Copy key – Delete `⌫` (gefährlich). Eine Ansicht darf darunter eigene Gruppen ergänzen (im Graph etwa „Collapse“ und „Expand“; in der Tabelle der Anforderungen „Derive requirement“). Für mehrere ausgewählte Objekte stehen nur die Einträge, die für alle gehen. Spätere Stufen ergänzen „Create task“ und „History“.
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
- **Aufbau:** mittig über dem abgedunkelten Fenster (`color.surface.scrim`). Oben der Titel in `text.dialog-title`: die Frage oder die Aktion, mit dem Namen des Objekts („Delete “Mainboard”?“). Darunter der Inhalt: ein Satz oder ein Formular; Zahlen der Folgen in einer Liste (`.fact-list`). Unten, über einer Linie, rechts die Schaltflächen: ganz rechts die ausführende, links daneben „Cancel“. Oben rechts steht ein Kreuz; es wirkt wie „Cancel“ (in einer Mitteilung wie „Close“).
- **Arten:** Rückfrage (Breite `size.dialog.width-sm`); Formular (Breite `size.dialog.width-md`); Mitteilung mit nur „Close“.
- **Maße:** Innenrand `space.6`; Abstand der Teile `space.5`; Fläche `color.surface.raised`; Rahmen `color.border.default`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.dialog`.
- **Regeln:** Die ausführende Schaltfläche nennt die Aktion („Delete element“, „Create project“, „Restore backup“). Sie ist die Hauptaktion (blau); rot (gefährlich) nur, wenn sie löscht oder verwirft. Sie ist deaktiviert, solange ein Pflichtfeld leer ist. Lässt sich die Aktion zurücknehmen, sagt der Dialog das in einem Satz („You can undo this with one step.“).
- **Tastatur:** Der Fokus bleibt im Dialog. Er beginnt im ersten Feld; ohne Feld auf „Cancel“, wenn die Aktion löscht, sonst auf der ausführenden Schaltfläche. `Esc` ist „Cancel“. `↵` löst die Schaltfläche mit Fokus aus, `⌘↵` die ausführende. Beim Schließen geht der Fokus dorthin zurück, wo er war.
- **Nie:** ein Dialog für eine Fehlermeldung zu einem Feld, für einen Befund oder für eine Erfolgsmeldung; ein Dialog über einem Dialog; mehr als drei Schaltflächen.
- **Muster:** `muster/06-meldungen.html#dialog`; Vorlage `.dialog`, `.scrim`.

### 8.13 Meldung und Hinweisband

- **Meldung** (`.toast`): bestätigt, was gerade geschehen ist, oder sagt, warum etwas nicht ging. Unten rechts im Fenster, `space.6` vom Rand; Zeichen, Text, wahlweise eine Aktion als Text („Undo“), ein Kreuz. Breite zwischen `size.toast.min-width` und `size.toast.max-width`; Fläche `color.surface.raised`; Rahmen `color.border.default`, bei einer Ablehnung `color.tone.negative.border`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.toast`. Sie verschwindet nach `motion.duration.toast` von selbst; solange der Zeiger auf ihr ruht oder sie den Fokus hat, bleibt sie. Höchstens drei stehen übereinander, die neueste unten; eine neue Meldung derselben Art ersetzt die alte. Zeichen: Erfolg `ok` in `color.tone.positive.fg`; Ablehnung `problem` in `color.tone.negative.fg`; nach Undo und Redo das Symbol `undo` oder `redo`, zurückgenommen; sonst `info`, zurückgenommen.
- **Hinweisband** (`.banner`): für einen Zustand, der andauert und die Arbeit in dieser Ansicht oder im ganzen Projekt betrifft. Es liegt oben in der Arbeitsfläche unter der Kopfzeile der Ansicht (betrifft es das ganze Projekt: unter der Zeile der Reiter) und bleibt, bis der Grund weg ist oder der Nutzer es mit „Dismiss“ schließt. Zeichen (`info`, `warning` oder `problem`), ein Satz, rechts höchstens zwei Aktionen: die wichtigere als normale Schaltfläche, die andere unauffällig. Mindesthöhe `size.banner.min-height`; unten eine Linie in `color.border.default`. Drei Arten: Hinweis (Fläche `color.surface.header`, Zeichen zurückgenommen), Warnung (Fläche `color.tone.attention.bg`, Zeichen `color.tone.attention.fg`), Problem (Fläche `color.tone.negative.bg`, Zeichen `color.tone.negative.fg`). Der Text ist immer `color.text.default`.
- **Tastatur:** Eine Meldung wird Vorleseprogrammen angesagt und nimmt den Fokus nicht weg. `⌘Z` wirkt wie ihr „Undo“.
- **Nie:** eine Meldung für etwas, das der Nutzer ohnehin sieht (ein angelegtes Element erscheint in der Tabelle; dafür keine Meldung); eine Meldung, die eine Entscheidung verlangt.
- **Muster:** `muster/06-meldungen.html#meldung`.

### 8.14 Kleine Reiter (mini-tabs)

Für zwei bis vier Ansichten innerhalb einer Leiste oder eines Popovers, etwa „Inspector“ und „Assistant“. Nur Text: nicht aktiv `color.text.muted`, unter dem Zeiger `color.text.default`, aktiv `color.text.default` mit Gewicht 600 und einer Linie unten, 2 hoch, in `color.accent.default`. Innenrand `space.4`. Tastatur: `←` `→`. Nie in der Arbeitsfläche als zweite Reihe von Reitern. Muster: `muster/01-fenster.html#rechte-leiste`; Vorlage `.mini-tab`.

### 8.15 Abschnitt mit Kopf (section)

- **Zweck:** Inhalt in einer Leiste gliedern, auf- und zuklappbar.
- **Aufbau:** Kopf mit Pfeil (rechts heißt zu, unten heißt auf), Titel in `text.section-title`, dahinter zurückgenommen die Anzahl (bei „Properties“ keine), ganz rechts wahlweise eine Schaltfläche mit Symbol („Add“). Darunter der Inhalt. Über dem Kopf eine Linie in `color.border.subtle`.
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
- **Aufbau:** mittig im oberen Drittel des Fensters, ohne Abdunklung. Oben die Eingabezeile mit Lupe und dem Platzhalter „Search or run a command“. Darunter die Liste in Gruppen mit Überschrift: ohne Eingabe „Go to“ (die Ansichten), „Create“ (New element, New function, New requirement, New note) und „Commands“ (alle Einträge des Menüs; zuerst Undo und Redo mit dem Namen der Aktion). Ein Eintrag: Symbol, Name, rechts das Kürzel. Unten eine Zeile mit den Tasten („↑ ↓ move“, „↵ run“, „Esc close“). Sobald getippt wird, sucht sie zugleich in den Befehlen und in den Objekten (Abschnitt 8.19).
- **Maße:** Breite `size.palette.width`; Eingabezeile `size.palette.input-height`; Zeile `size.row.md`; Liste höchstens `size.palette.max-list-height`, dann rollt sie; Fläche `color.surface.raised`; Rahmen `color.border.default`; Rundung `radius.md`; `shadow.dialog`; Ebene `z.dialog`.

| Zustand des Eintrags | Fläche | Sonstiges |
| --- | --- | --- |
| normal | keine | Symbol `color.text.muted` |
| Zeiger darüber | `color.state.hover` | |
| markiert | `color.state.selected` | Kante links, 2 breit, `color.accent.default`. Es ist immer genau ein Eintrag markiert |
| deaktiviert | keine | Text `color.text.disabled`; der Eintrag bleibt in der Liste |
| alle anderen | entfällt | |

- **Tastatur:** `⌘K` öffnet und schließt; `↑` `↓` bewegen; `↵` führt aus; `Esc` schließt. Der Fokus bleibt in der Eingabezeile.
- **Was „Create“ tut:** „New element“ wie `⌘N` (Abschnitt 14.4). „New function“, „New requirement“ und „New note“ öffnen die Tabelle ihres Typs und setzen die Schreibmarke in die Zeile „New …“. Eine Schnittstelle entsteht durch Verbinden im Graph oder in der letzten Zeile der Tabelle „Interfaces“.
- **Bau:** cmdk; der markierte Eintrag trägt dort `data-selected="true"`.
- **Nie:** ein Befehl, den es nur hier gibt und der nirgends sonst erreichbar wäre, außer Befehlen für Fehlersuche.
- **Muster:** `muster/06-meldungen.html#befehlspalette`; Vorlage `.palette`.

### 8.19 Suche

Die Suche ist die Befehlspalette, sobald getippt wird. Treffer stehen in Gruppen je Typ in der Reihenfolge Elements, Functions, Interfaces, Requirements, Notes, darüber passende Befehle unter „Commands“. Ein Treffer ist ein Objekt-Verweis; rechts steht zurückgenommen, wo es liegt (das übergeordnete Element) oder sein Zustand, bei Notizen das Datum. Der gefundene Teil ist hervorgehoben: Gewicht 600 auf `color.accent.soft` (`.match`). Passt ein Titel nicht in die Zeile und läge die Fundstelle im abgeschnittenen Teil, zeigt der Treffer den Teil mit der Fundstelle: Der Text beginnt mit „…“ kurz vor ihr, an einer Wortgrenze, höchstens zwölf Zeichen davor (seit v0.1b, Entscheidung Nr. 91). Die Kennung bleibt immer sichtbar. Gesucht wird in Kennung, Titel, Beschreibung und Notiztext; Objekte ausgeblendeter Module fehlen. Je Gruppe höchstens fünf Treffer; weiteres Tippen grenzt ein. `↵` führt „Open“ aus, `⌘↵` „Show in graph“; die Fußzeile nennt beides. Kein Treffer: „No results for “…”. The search covers keys, titles, descriptions and notes.“ Die Suche **in einer Ansicht** (Lupe in der Kopfzeile, `⌘F`; Tooltip „Find in graph“ oder „Find in this table“): Ein Klick macht aus der Lupe ein Eingabefeld von 200 Breite in der Kopfzeile, mit Lupe links und einem Kreuz rechts, das die Suche beendet; `Esc` beendet sie ebenfalls. Im Graph markiert sie (Abschnitt 9.11): rechts im Feld steht zurückgenommen „2 of 5“, `↵` geht zum nächsten, `⇧↵` zum vorigen Treffer. In der Tabelle filtert sie beim Tippen: Es bleiben die Zeilen, deren Kennung oder Titel den Text enthält, der gefundene Teil ist hervorgehoben wie oben; sie ist keine Bedingung der Ansicht und wird nicht gespeichert. Muster: `muster/06-meldungen.html#suche`.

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

Eine gesetzte Bedingung eines Filters: Feld (zurückgenommen), Bedingung (zurückgenommen), Wert, ein Kreuz. Höhe `size.control.sm`, Rahmen `color.border.control`, unter dem Zeiger `color.border.strong`, Rundung `radius.sm`, Fläche `color.surface.content`. Die Marken stehen in der Kopfzeile der Ansicht, zwischen dem Knopf der Ansicht und „Add filter“. Ein Klick öffnet das Formular der Bedingung als Popover, das Kreuz entfernt sie. Muster: `muster/04-tabelle.html#filter`; Vorlage `.chip`.

## 9. Systemgraph

Gebaut mit React Flow (`@xyflow/react`). Jeder Kasten und jede Linie ist eine eigene Komponente; von React Flow wird nur die Grund-Stilvorlage geladen (`base.css`), seine Stellgrößen (`--xy-…`) werden aus den benannten Werten gesetzt. Alle Muster: `muster/03-systemgraph.html`. Werte nur für den Graph:

<!-- ERZEUGT:graph START -->
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `graph.node.width` | Breite eines Kastens, auch eines zugeklappten Subsystems | 180 px |
| `graph.node.height` | Höhe eines Kastens, auch eines zugeklappten Subsystems | 56 px |
| `graph.node.status-bar` | Breite der farbigen Kante links am Kasten bei „zu prüfen“ und „Problem“ | 4 px |
| `graph.node.stack-offset` | Versatz der zweiten Kontur an einem zugeklappten Subsystem | 4 px |
| `graph.node.layer-height` | Höhe eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | 26 px |
| `graph.node.layer-width` | Breite eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | 240 px |
| `graph.subsystem.header-height` | Höhe der Kopfzeile eines Subsystems | 28 px |
| `graph.subsystem.padding` | Abstand zwischen dem Rand eines Subsystems und seinen Unterelementen | 16 px |
| `graph.grid.step` | Schrittweite des Fangrasters | 8 px |
| `graph.grid.dot-gap` | Abstand der Rasterpunkte auf der Zeichenfläche | 16 px |
| `graph.lod.zoom-threshold` | Unterhalb dieser Zoomstufe zeigt ein Kasten nur Rahmen, Titel und Zustand | 0,5 |
| `graph.lod.status-bar` | Breite der farbigen Kante bei kleiner Zoomstufe | 10 px |
| `graph.junction.size` | Durchmesser eines Knotenpunkts | 9 px |
| `graph.edge.width` | Strichstärke einer Linie | 1 px |
| `graph.edge.width-power` | Strichstärke einer Linie der Art Energie | 3 px |
| `graph.edge.width-merged` | Außenbreite einer zusammengefassten Linie | 7 px |
| `graph.edge.width-merged-inner` | Breite des hellen Kerns einer zusammengefassten Linie | 5 px |
| `graph.edge.style.data` | Schnittstelle der Art Daten: durchgezogen, dünn | durchgezogen |
| `graph.edge.style.power` | Schnittstelle der Art Energie: durchgezogen, dick | durchgezogen |
| `graph.edge.style.electrical` | Schnittstelle der Art elektrisch: gestrichelt | Strich und Lücke: 7 3 |
| `graph.edge.style.mechanical` | Schnittstelle der Art mechanisch: Strich-Punkt | Strich und Lücke: 11 3 2 3 |
| `graph.edge.style.relation` | Jede andere Beziehung: gepunktet, mit Pfeil | Strich und Lücke: 2 3 |
| `graph.edge.style.connecting` | Linie, die beim Verbinden am Zeiger hängt: gestrichelt, in der Akzentfarbe | Strich und Lücke: 4 3 |
| `graph.edge.width-selected` | Strichstärke einer ausgewählten Linie | 2 px |
| `graph.edge.label-max-width` | Größte Breite der Beschriftung einer Linie; längerer Text wird gekürzt | 140 px |
| `graph.edge.clearance` | Kleinster Abstand einer Linie zu einem Kasten, den sie nicht verbindet | 8 px |
| `graph.handle.size` | Kantenlänge eines Anschlusspunkts | 7 px |
| `graph.search.dim-opacity` | Deckkraft der Knoten und Linien, die bei der Suche im Graph kein Treffer sind | 0,35 |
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
| nicht eingeordnet | wie normal | gestrichelt | in Zeile 2 steht an der Stelle des Typ-Symbols das Zeichen „nicht eingeordnet“ und an der Stelle des Etiketts der Text „Not placed“ |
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
- **Zugeklappt** (`.g-node--collapsed`): so groß wie ein gewöhnlicher Kasten, mit demselben Aufbau; ganz links in Zeile 1 der Pfeil zum Aufklappen; in Zeile 2 die Kennung und die Zahl der Unterelemente („2 elements“), ohne Symbol des Typs. Dahinter liegt, um `graph.node.stack-offset` nach rechts unten versetzt, eine zweite Kontur: Sie sagt, dass mehr darin steckt. Ab v0.2 zeigt das zugeklappte Subsystem den schlechtesten Zustand seiner Unterelemente.
- **Auf- und Zuklappen** geschieht ohne Übergang.
- **Muster:** `#subsystem`.

### 9.4 Linien

Alle Linien haben eine Farbe (`color.graph.edge`), laufen rechtwinklig mit scharfen Ecken (React Flow: Linienart `step`) und setzen in der Mitte einer der vier Seiten eines Kastens an. Sie werden auf ganze Bildpunkte gezeichnet (`shape-rendering: crispEdges`). Die eine Ausnahme ist die zusammengefasste Linie zwischen 50 % und 100 % (9.5). Eine Linie liegt nie unter der Fläche eines Subsystems. Linien zu Objekten ausgeblendeter Module werden nicht gezeichnet.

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

- **Beschriftung:** Auf einer Schnittstelle steht mittig ihre Kurzangabe (`spec`), sonst ihr Titel, in `text.small`, zurückgenommen, auf einem Stück in der Farbe der Zeichenfläche, höchstens `graph.edge.label-max-width` breit, dann gekürzt. Der Name einer anderen Beziehung erscheint nur unter dem Zeiger und bei Auswahl. Eine Beschriftung berührt nichts (seit v0.1b): keinen Kasten, keine andere Beschriftung, keinen Namen eines Knotenpunkts. Ist in der Mitte kein Platz, rückt sie auf ihrer Linie an eine freie Stelle; findet sie keine, wird sie nicht gezeichnet und steht im Tooltip der Linie. Wer zuerst Platz bekommt, steht fest: die Zahlen zusammengefasster Linien, dann die Schnittstellen, dann eine ausgewählte Verknüpfung, je in der Reihenfolge des Projekts.
- **Zustände:** unter dem Zeiger Farbe `color.text.default`; ausgewählt Farbe `color.accent.default` und Stärke `graph.edge.width-selected` (die dicke und die zusammengefasste Linie behalten ihre Stärke), Beschriftung in `color.text.link`. Die Klickfläche einer Linie ist breiter als die Linie (mindestens 12).
- **Unvollständige Schnittstelle** (weniger als zwei Enden): Die Linie endet nach kurzem Stück in einem hohlen Ring (`graph.junction.size`, Rahmen `color.tone.attention.fg`).
- **Ausweichen** (seit v0.1b, Entscheidung Nr. 91): Eine Linie läuft nicht durch einen Kasten, den sie nicht verbindet, und nicht an dessen Rand entlang. Sie führt rechtwinklig um ihn herum, mit mindestens `graph.edge.clearance` (8 px) Abstand zum Rand. Von den freien Wegen gilt der mit den wenigsten Ecken, bei gleich vielen der kürzeste. Ein Subsystem, in dem eines ihrer Enden liegt, darf sie durchqueren; ein fremdes Subsystem ist ein Kasten wie jeder andere. Linien dürfen einander kreuzen. Das gilt auch für frei gelegte Kästen und während des Ziehens: Die Linien folgen dem gezogenen Kasten. Gibt es keinen freien Weg, etwa weil Kästen einander überdecken, läuft die Linie auf dem direkten rechtwinkligen Weg wie bisher. Die Beschriftung liegt weiter auf ihrer Linie und nie unter einem Kasten. **Genauer** (aus dem Bau, 01.01.2027): Auch der eigene Kasten ist ein Hindernis; eine Linie verlässt ihn gerade, in der Regel 16 px weit, und läuft nicht über ihn zurück, und die Linien eines Knotenpunkts lassen dessen Namen frei. Ist der direkte Weg frei, bleibt er. Sonst darf die Linie an jeder der vier Seiten beider Kästen ansetzen; bei Gleichstand bleibt die Seite von vorher. Ein Subsystem, das sie durchqueren darf, kreuzt sie nur: Sie läuft nicht näher als `graph.edge.clearance` neben seinem Rahmen her und nie längs durch seine Kopfzeile. Ein Stück zwischen zwei Kästen liegt in der Mitte der Lücke. Mehrere Linien zwischen denselben zwei Kästen setzen an verschiedenen Seiten an, solange es welche gibt. Dieselbe Lage ergibt immer dieselben Wege, gleich was vorher gezogen wurde. **Sehr große Graphen:** Die Suche ist begrenzt, je Linie und je Augenblick, gezählt in Arbeit und nicht in Zeit. Bis etwa 500 Kästen merkt man davon nichts. Weit darüber laufen die Linien nach dem Öffnen zuerst direkt, und das Fenster antwortet; danach springen sie einmal gemeinsam um. Eine Linie, deren Suche allein länger als etwa zwei Bilder dauerte, bleibt auf dem direkten Weg.
- **Muster:** `#linien`; Vorlage `.g-edge`, `.g-edge-label`, `.g-open-end`.

### 9.5 Zusammengefasste Linie

Liegt ein Ende einer Linie in einem zugeklappten Subsystem, verbindet eine **Doppellinie** die zwei Kästen, die nebeneinander im selben übergeordneten Kasten liegen. Sie steht für alle Verknüpfungen dahinter. Gezeichnet als zwei Pfade übereinander: außen `graph.edge.width-merged` in `color.graph.edge`, darauf ein Kern von `graph.edge.width-merged-inner` in `color.surface.canvas`. Mittig trägt sie die Zahl der Verknüpfungen in einem Kästchen (`.g-count`: `text.key` mit Gewicht 500, Rahmen 1 in `color.graph.edge`, Fläche der Zeichenfläche, Höhe `size.tag.height`). Sie sieht immer so aus, auch wenn nur eine Verknüpfung dahintersteckt; so ist sie nie mit einer einzelnen Verknüpfung zu verwechseln. Seit v0.1b: Zusammengefasste Linien liegen unter allen anderen Linien; so endet keine einfache Linie scheinbar im Leeren. Zwischen 50 % und 100 % werden sie weich gezeichnet statt auf ganze Bildpunkte, damit ihre zwei dünnen Ränder auf jedem Stück zu sehen sind; ab 100 % wie alle Linien. Die Zahl steht in der Mitte, wenn dort frei ist, sonst an der freien Stelle ihrer Linie, die der Mitte am nächsten liegt; gibt es keine, bleibt sie in der Mitte, weil man sie anklickt. Ein Klick auf die Zahl oder die Linie öffnet ein Popover: Überschrift „3 links between Mainboard and Faceplate“, darunter je Verknüpfung eine Zeile mit Objekt-Verweis und den beiden Enden; ein Klick auf eine Zeile wählt die Verknüpfung aus; unten die Schaltfläche „Expand both“, die beide Subsysteme aufklappt. Unter dem Zeiger: Rahmen des Kästchens `color.text.default`, Fläche `color.state.hover`; ausgewählt: Linie und Rahmen `color.accent.default`, Kästchen `color.accent.soft`. Muster: `#zusammengefasst`.

### 9.6 Knotenpunkt

Eine Schnittstelle mit mehr als zwei Enden ist ein gefüllter Punkt (`graph.junction.size`, `color.graph.edge`) mit einer rechtwinkligen Linie je Ende, in der Strichart ihrer Art. Daneben stehen Kennung und Titel in `text.small` auf einem Stück in der Farbe der Zeichenfläche. Der Punkt lässt sich verschieben und auswählen wie ein Kasten; ausgewählt ist er `color.accent.default` mit einem Ring in 2 Abstand. Liegt ein Ende in einem zugeklappten Subsystem, endet seine Linie an diesem Kasten. Ohne gespeicherte Lage bekommt er einen Platz, an dem auch sein Name frei steht und seine Linien wegkommen (16 px zu Kästen und anderen Knotenpunkten; seit v0.1b). Muster: `#knotenpunkt`; Vorlage `.g-junction`.

### 9.7 Verbinden

Die Anschlusspunkte (`graph.handle.size`, quadratisch, Fläche der Zeichenfläche, Rahmen `color.border.strong`) sitzen in der Mitte der vier Seiten und erscheinen nur, wenn der Zeiger über dem Kasten ist oder gerade verbunden wird; der gegriffene Punkt ist `color.accent.default`. Im Bau bleiben sie vorhanden und sind nur unsichtbar (`visibility`, nie `display: none`). Die Linie am Zeiger ist `color.accent.default`, Stärke `graph.edge.width-selected`, gestrichelt (`graph.edge.style.connecting`). Der Kasten unter dem Zeiger wird als Ziel markiert (Abschnitt 9.2). Nach dem Loslassen erscheint am Ziel ein Menü: als Überschrift die beiden Enden („ESP32 firmware to ESP32 module“), darunter genau die Beziehungen, die zwischen den beiden erlaubt sind („Runs on“, „Depends on“, „Relates to“), und nach einer Trennlinie „New interface“. Ist nur eines davon möglich, entsteht es ohne Menü. Eine neue Schnittstelle heißt zunächst „New interface“; ihr Titel ist sofort zum Überschreiben markiert. Loslassen auf der freien Fläche bricht ab. Muster: `#verbinden`; Vorlage `.g-handle`, `.g-edge--connecting`.

### 9.8 Auswahl

Ein Klick wählt aus, `⇧` plus Klick nimmt dazu oder heraus. Mit gedrückter `⇧`-Taste auf der freien Fläche ziehen spannt einen Auswahlrahmen auf: Rahmen 1 in `color.accent.default`, Fläche `color.graph.marquee-fill`. Ausgewähltes sieht aus wie in Abschnitt 9.2 bis 9.6. Ein Klick auf die freie Fläche oder `Esc` hebt die Auswahl auf. Der Inspector zeigt, was ausgewählt ist. Muster: `#auswahl`; Vorlage `.g-marquee`.

### 9.9 Ebenen

Die Kopfzeile schaltet die Ebenen „Functions“ und „Requirements“ ein und aus. Ihre Objekte erscheinen außerhalb des Geräts: Funktionen links, Anforderungen rechts, untereinander. Ein solcher Knoten (`.g-layer-node`) ist einzeilig: Symbol des Typs, Kennung, Titel; `graph.node.layer-width` × `graph.node.layer-height`; Fläche `color.graph.layer-node`; Rahmen 1 in `color.border.strong`. So ist er nicht mit einem Element zu verwechseln. Seine Linien zu den Elementen sind gepunktet mit Pfeil (Abschnitt 9.4). Sie werden nie zusammengefasst: Liegt das Element in einem zugeklappten Subsystem, endet jede einzeln an dessen Kasten. Ausgewählt wie ein Kasten. Muster: `#ebenen`.

Ab v0.1b gibt es eine dritte Ebene, „Files“ (Abschnitt 10.9): Ihre Knoten stehen rechts vom Gerät, in einer eigenen Spalte außen neben den Anforderungen, je auf der Höhe ihres Elements. Gezeigt werden nur Dateien, die mit einem sichtbaren Element verknüpft sind.

### 9.10 Kleine Zoomstufe

Unter der Zoomstufe `graph.lod.zoom-threshold` zeigt ein Kasten nur noch: den Rahmen, den Titel in `text.graph-lod-title` in höchstens zwei Zeilen, und den Zustand als breite Kante links (`graph.lod.status-bar`) mit getönter Fläche (`color.tone.attention.bg` oder `color.tone.negative.bg`). „In Ordnung“ bleibt ohne Farbe. Kennung, Etikett, Menge, Zeichen, Anschlusspunkte und die Beschriftungen der Linien entfallen. Die Kopfzeile eines Subsystems zeigt nur den Titel. Die Linien bleiben, mit ihrer Strichart. Muster: `#zoom`; Vorlage `.g-node--lod`.

### 9.11 Kopfzeile der Graph-Ansicht

Von links: der Knopf der gespeicherten Ansicht („Overview“ mit Pfeil, normale Schaltfläche); nach einer senkrechten Linie das Wort „Layers“ und die zwei Ebenen „Functions“ und „Requirements“ als Schaltflächen mit Symbol, die ein- und ausschalten; nach einer weiteren Linie „Filter“ (unauffällig, mit Symbol; öffnet Fachgebiete und Beziehungen als Popover). Rechts: die Suche im Graph (Lupe), „Arrange“ (normale Schaltfläche mit Symbol), der Zoom (Verkleinern, der Wert in Prozent, Vergrößern) und „Alles zeigen“, je als Schaltfläche nur mit Symbol.

- **Suche im Graph:** Treffer bleiben kräftig; alles andere bekommt die Deckkraft `graph.search.dim-opacity`. Der Treffer, auf dem die Suche steht, hat einen Rahmen von 2 in `color.accent.default` mit 2 Abstand. `↵` springt zum nächsten Treffer.
- **Automatisch anordnen:** Während gerechnet wird, steht an der Stelle des Knopfs das Wartezeichen mit „Arranging…“ und „Cancel“; das Fenster bleibt bedienbar. Danach liegt das Ergebnis nur zur Ansicht da, und ein Hinweisband (Art Hinweis, Zeichen `info`) sagt: „The new arrangement is not saved yet.“ mit „Revert“ und der Hauptschaltfläche „Keep arrangement“. Dauert es länger als fünf Sekunden, bricht die Anwendung ab und sagt im Hinweisband (Art Hinweis, Zeichen `warning`): „Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.“ mit „Dismiss“.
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
- **Spalte:** mindestens `size.table.column-min-width`; ohne gespeicherte Breite die Breite ihres Datentyps (Tabelle am Ende dieses Abschnitts). Die erste Spalte ist bei Objekten die Kennung, die zweite der Titel.
- **Spalten der Vorgabe** („All …“), in dieser Reihenfolge; sortiert ist nach der Kennung aufsteigend, bei Notizen nach dem Datum absteigend: Elements: Key, Title, Label, Disciplines, Qty, Mass, Manufacturer. Functions: Key, Title, Description. Interfaces: Key, Title, Kind, Spec. Requirements: Key, Title, Status, Kind, Priority, Verification. Notes: Date, Title. Eine Spalte kann nur ein Feld zeigen (`docs/architecture/01-datenschema.md`, Abschnitt 7.6, „Feldpfade“). Die Spalte „Interfaces“ im Muster zeigt eine Beziehung; dafür fehlt der Architektur noch ein Feldpfad. Sie gehört deshalb nicht zur Vorgabe und kommt, wenn die leitende Sitzung den Feldpfad ergänzt; ihre Zelle sieht dann aus wie „Verweis auf Objekte“ in Abschnitt 10.7.
- **Ausgeblendete Objekte:** Verweist eine Zelle auf Objekte ausgeblendeter Module, stehen sie nicht einzeln da, sondern am Ende der Zelle als „2 hidden“ mit dem Symbol `view`, zurückgenommen.
- **Kein Kontrollkästchen je Zeile.** Ausgewählt wird durch Klick, `⇧` plus Klick (Bereich) und `⌘` plus Klick (einzeln dazu).
- **Fläche:** `color.surface.content`. Keine Streifen.
- **Muster:** `#tabelle`; Vorlage `.table`.

**Breite einer Spalte ohne gespeicherte Breite** (seit v0.1b, Entscheidung Nr. 91):

| Spalte | Benannter Wert | Breite |
| --- | --- | --- |
| Kennung | `size.table.column.key` | 84 px |
| Titel | `size.table.column.title` | 240 px |
| Text, eine Zeile | `size.table.column.text` | 128 px |
| Markdown-Text | `size.table.column.long-text` | 240 px |
| Ganzzahl; Ja oder Nein | `size.table.column.narrow` | 56 px |
| Zahl; Größe mit Einheit; Größe einer Datei | `size.table.column.number` | 100 px |
| Auswahl; Bearbeitungsstand und jeder Zustand; Phase | `size.table.column.choice` | 120 px |
| Mehrfachauswahl | `size.table.column.multi` | 176 px |
| Datum | `size.table.column.date` | 96 px |
| Zeitpunkt | `size.table.column.datetime` | 136 px |
| Verweis auf Objekte | `size.table.column.reference` | 176 px |
| alles andere | `size.table.column-width` | 160 px |

Eine Zahl ist nie links angeschnitten: Ist eine Zelle schmaler als ihr Inhalt, weicht zuerst das Etikett daneben (etwa „Total“), die Zahl bleibt rechtsbündig stehen. Eine Breite, die der Nutzer zieht, gilt wie bisher für die Ansicht und wird mit ihr gespeichert. Der Doppelklick am Rand des Kopfs passt die Breite weiter dem Inhalt an (Abschnitt 10.3).

### 10.2 Zustände von Zeile und Zelle

| Zustand | Fläche | Sonstiges |
| --- | --- | --- |
| Zeile normal | keine | |
| Zeile, Zeiger darüber | `color.state.hover` | |
| Zeile ausgewählt | `color.state.selected` | Kante links, 2 breit, `color.accent.default` |
| Zeile ausgewählt, Tabelle ohne Fokus | `color.state.selected-inactive` | keine Kante |
| Zelle mit Fokus | wie die Zeile | Ring innen, 2, `color.state.focus` |
| Zelle wird bearbeitet | `color.surface.content` | Das Feld füllt die Zelle; Ring innen, 2, `color.state.focus`; Baustein je Datentyp wie im Inspector (Abschnitt 11.4) |
| Zelle, Wert abgelehnt | wie bearbeitet | Ring innen in `color.tone.negative.border`; direkt unter der Zelle, in der rechten Hälfte der Tabelle an ihrer rechten Kante ausgerichtet, sonst an ihrer linken, eine kleine Fläche (`color.surface.raised`, Rahmen `color.tone.negative.border`) mit Zeichen „Problem“ und einem Satz in `text.small` |
| Zelle schreibgeschützt | wie die Zeile | lässt sich nicht bearbeiten; `↵` und Tippen beginnen kein Bearbeiten |
| Zeile wird gezogen (Baum) | | Deckkraft `graph.search.dim-opacity` |
| deaktiviert, lädt | entfällt | Lädt die Tabelle, steht das Wartezeichen mittig in der Fläche |

Die Zeile der Zelle mit Fokus ist ausgewählt; der Inspector zeigt ihr Objekt. Bearbeitet wird eine Zelle mit `↵`, `F2`, einem Doppelklick oder einfach durch Tippen (das ersetzt den Wert); `Esc` bricht ab. Muster: `#zeile-zelle`.

### 10.3 Kopf einer Spalte: Sortieren und Breite

Ein Klick auf den Kopf sortiert aufsteigend, ein zweiter absteigend, ein dritter hebt die Sortierung auf. Die sortierte Spalte zeigt hinter dem Namen einen Pfeil (nach oben: aufsteigend) und hat den Text in `color.text.default`. Unter dem Zeiger: Fläche `color.state.hover`. Am rechten Rand des Kopfs liegt die Greiffläche für die Breite (`size.handle.width`); unter dem Zeiger erscheint dort eine Linie, 2 breit, in `color.accent.default`; ein Doppelklick passt die Breite dem Inhalt an. Die Reihenfolge der Spalten ändert man durch Ziehen des Kopfs oder im Popover „Columns“. Muster: `#kopf`.

### 10.4 Filter

In der Kopfzeile der Ansicht steht links, nach dem Knopf der Ansicht, „Add filter“ (unauffällig, mit Symbol). Es öffnet ein Popover mit dem Titel „Filter“ und drei Feldern: „Field“ und „Condition“ nebeneinander (is, is not, contains, is empty, is not empty), darunter „Value“; unten rechts „Cancel“ und die Hauptschaltfläche „Add filter“. Bei „is empty“ und „is not empty“ entfällt der Wert. Gesetzte Bedingungen stehen als Filter-Marken (Abschnitt 8.24) in der Kopfzeile, vor „Add filter“; alle müssen zutreffen. Trifft nichts zu: leerer Zustand „Nothing matches the filter“ mit „Clear filter“. Muster: `#filter`.

### 10.5 Gruppen und Anlegen

- **Gruppe:** „Group“ rechts in der Kopfzeile wählt ein Feld. Jede Gruppe beginnt mit einer Zeile auf `color.surface.header`: Pfeil, „Feld: Wert“ in Gewicht 600, dahinter zurückgenommen die Anzahl. Die Zeilen darunter sind um `size.table.group-indent` eingerückt. Auch leere Gruppen einer Auswahl stehen da, mit 0.
- **Anlegen:** Die letzte Zeile ist „New element“ (der Name des Typs), mit Pluszeichen, zurückgenommen. Ein Klick oder Tippen setzt die Schreibmarke in den Titel; `↵` legt an und geht in die nächste neue Zeile. Dazu die Schaltfläche rechts in der Kopfzeile, die dasselbe tut. Pflicht ist nur der Titel.
- **Muster:** `#gruppen`, `#tabelle`.

### 10.6 Spalten und gespeicherte Ansicht

- **Spalten:** „Columns“ rechts in der Kopfzeile öffnet ein Popover mit dem Titel „Columns“: je Feld eine Zeile mit Ziehgriff, Kontrollkästchen und Name. Die Kennung und der Titel lassen sich nicht abwählen.
- **Gespeicherte Ansicht:** Der Knopf ganz links in der Kopfzeile zeigt den Namen der Ansicht und einen Pfeil. Sein Menü: unter der Überschrift „Views“ die Ansichten dieser Tabelle (Haken an der aktuellen), dann nach einer Trennlinie „New view“, „Rename“, „Delete view“, je mit Symbol. Jede Änderung an Spalten, Breite, Sortierung, Filter und Gruppe gilt sofort für die Ansicht; „Speichern“ gibt es nicht. Die erste Ansicht jeder Tabelle heißt „All elements“ (der Name des Typs in der Mehrzahl) und lässt sich nicht löschen.
- **Muster:** `#spalten`, `#ansicht`.

### 10.7 Darstellung je Datentyp

| Datentyp | So steht er in der Zelle | Ausrichtung |
| --- | --- | --- |
| Kennung | `text.key`, zurückgenommen | links |
| Text | einzeilig, gekürzt | links |
| Markdown-Text | die erste Zeile, ohne Zeichen der Auszeichnung, gekürzt | links |
| Ganzzahl, Zahl | Ziffern | rechts |
| Größe mit Einheit | Zahl, Leerzeichen, Einheit zurückgenommen: „150 g“. Ein Gesamtwert trägt dahinter das Etikett „Total“ | rechts |
| Größe einer Datei (ab v0.1b) | wie eine Größe mit Einheit, in Schritten von 1.000: „512 B“, „640 kB“, „2.4 MB“, „1.2 GB“; ab MB mit einer Nachkommastelle, darunter ohne | rechts |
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

Der Baum zeigt, was was enthält. Eine Zeile (`size.row.md`): Pfeil zum Auf- und Zuklappen (fehlt bei Elementen ohne Unterelemente, der Platz bleibt), Objekt-Verweis, rechts zurückgenommen die Zahl der Unterelemente. Einzug je Ebene `size.tree.indent`. Zustände der Zeile wie in der Tabelle. Unter dem Gerät steht, wenn es welche gibt, eine Gruppe „Not placed“ mit den nicht eingeordneten Elementen. Umhängen durch Ziehen: Die gezogene Zeile wird blass; die Zeile, in die sie fallen würde, hat die Fläche `color.state.drop-target` und einen gestrichelten Rahmen in `color.accent.default`, dieselbe Darstellung wie das Ziel im Graph. Ein Ziel, das nicht erlaubt ist (das Element selbst oder eines seiner Unterelemente), wird nicht markiert. Aus der Einordnung lösen durch Ziehen (seit v0.1b, Entscheidung Nr. 91): Die Gruppe „Not placed“ ist ein Ziel wie jede Zeile; wer ein Element darauf fallen lässt, löst es aus seiner Einordnung. Gibt es die Gruppe noch nicht, erscheint sie mit der Zahl 0, solange ein eingeordnetes Element gezogen wird; sie ist dann das Ziel für die ganze freie Fläche unter dem Baum und verschwindet wieder, wenn das Element nicht dort fällt. Muster: `#strukturbaum`; Vorlage `.tree`.

### 10.9 Dateien (ab v0.1b)

Der Bereich „Files“ zeigt die Arbeitsdateien des Projekts. Der Nutzer hat ihn am 31.12.2026 an drei Skizzen bestätigt (Entscheidungen Nr. 94 bis 96; im Code-Repository unter `docs/skizzen/v0.1b/`). Er besteht aus den vorhandenen Bausteinen; neu sind drei Zustände (Abschnitt 13) und die Vorschau.

- **Ansichten:** „Folders“ (der Ordnerbaum, die erste Ansicht), „All files“ (die gemeinsame Tabelle über alle Dateien und Verweise; Spalten der Vorgabe: Key, Title, Kind, Size, Used by, Path) und „Unlinked“ (dieselbe Tabelle mit dem Filter „Used by is empty“; darüber, wenn es welche gibt, die Gruppe „Not added“ mit den nicht aufgenommenen Dateien).
- **Ordnerbaum:** der Baum aus 10.8. Zeile eines Ordners: Pfeil, Symbol `files`, Name, rechts zurückgenommen die Zahl der Dateien darin („3 files“, „1 file“, „0 files“). In einem Ordner stehen zuerst die Unterordner, dann die Dateien, je alphabetisch. Zeile einer Datei: Symbol `artifact`, Kennung, Name; rechts in festen Spalten der Zustand als Statusanzeige (nur wenn es einen gibt) und die Größe. Eine nicht aufgenommene Datei hat keine Kennung; unter dem Zeiger und bei Fokus steht vor ihrem Zustand die Aktion „Add to project“ in `color.text.link`. Unter dem Baum steht, wenn es Verweise gibt, die Gruppe „Web links“ mit Anzahl (Gruppenzeile wie in 10.5), darin je Verweis eine Zeile mit Symbol, Kennung und Titel.
- **Kopfzeile der Ansicht „Folders“:** links zurückgenommen „Files of ‹Name des Projekts›“; rechts die Lupe („Find in view“), „More actions“ (Add folder, New folder, New file, Add web link) und die Schaltfläche „Add files“.
- **Bedienung:** Dateien und Ordner aus dem Dateiverwalter lassen sich hineinziehen: auf einen Ordner im Baum (dorthin), auf die freie Fläche (nach Art einsortiert), auf eine Zeile einer Tabelle oder des Strukturbaums oder auf einen Kasten im Graph (dann sind sie zugleich mit diesem Objekt verknüpft). Im Baum verschiebt Ziehen eine Datei in einen anderen Ordner; per Tastatur wie in 10.8 (`⌘X`, Pfeiltasten, `⌘V`). `F2` benennt um, `↵` und Doppelklick öffnen die Datei im zugehörigen Programm, `⌫` löscht nach der Rückfrage. Während Dateien kopiert werden, zeigt die Kopfzeile den Fortschritt (Abschnitt 8.20) mit „Adding 14 files…“ und „Cancel“.
- **Zustände einer Datei** (Abschnitt 13): „Missing“, „Unclear“, „Not added“. Eine Datei ohne Besonderheit trägt keinen Zustand. An „Unclear“ öffnet ein Klick auf den Zustand die Rückfrage.
- **Inspector einer Datei:** Der Titel ist der Dateiname; ihn zu ändern benennt die Datei um. Abschnitt „Properties“: Kind, Path und Size, schreibgeschützt mit Schloss, dazu Description; bei einem Verweis Kind und Address, beide änderbar. Abschnitt „Preview“: die Vorschau über die Breite der Leiste; bei einem PDF darunter „Page 1 of 3“ mit zwei Pfeilen; darunter die Schaltfläche „Open file“ und unauffällig „Show in Finder“ (Windows: „Show in File Explorer“). Ein PDF-Blatt bleibt auch im dunklen Modus hell. Ohne Vorschau steht der Satz „No preview for this file type“ mit „Open file“; ist die Datei zu groß: „This file is too large to preview“. Abschnitt „Links“ mit der Gruppe „Used by“: je Objekt eine Zeile, am Zeilenende die Rolle.
- **Dateien am Objekt:** Im Inspector jedes Objekts, das keine Datei ist, steht der Abschnitt „Files“ mit Anzahl und Pluszeichen (Tooltip „Add file“; öffnet die Objektauswahl über die Dateien des Projekts). Je Datei eine Zeile: Objekt-Verweis, am Zeilenende die Rolle. Ein Klick klappt die Zeile auf: „Role“ als Auswahl (Original, Export, Document), darunter eine kleine Vorschau oder „No preview for this file type“, und „Open file“.
- **Ebene „Files“ im Systemgraph:** Abschnitt 9.9. Eine fehlende oder unklare Datei trägt ihr Zeichen rechts im Knoten, mit Tooltip; der Titel kürzt davor.
- **Dialoge** (Baustein 8.12):
  - Einen Ordner aufnehmen: Titel „Add the folder “case-exports”?“; Tatsachen „14 files, 38.2 MB“ und „2 files are left out: system and temporary files“; Einfachauswahl „Keep the folder“ (vorgewählt; darunter „The files go to files/case-exports.“) und „Sort the files by type“ (darunter „9 go to mechanical, 3 to documentation, 2 to assets.“); der Satz „The files are copied. The originals stay where they are.“; Schaltflächen „Cancel“ und „Add 14 files“.
  - Unklare Zuordnung: Titel „Which file is “battery-holder.step”?“; der Satz „FILE-006 is no longer at files/mechanical/battery-holder.step. One of these files could be it:“; Einfachauswahl mit einer Zeile je Kandidatin (Name; darunter Ordner, Größe und „changed 2026-12-27“; liegt sie am alten Platz: „same place, changed content“) und zuletzt „None of these“ (darunter „FILE-006 stays in the project and is marked as missing.“). Nichts ist vorgewählt; die ausführende Schaltfläche ist bis zur Wahl deaktiviert und heißt „Use this file“, bei „None of these“ „Mark as missing“.
  - Eine Datei löschen: Titel „Delete “case-back.step”?“; „The file moves to the trash of your computer.“ (Windows: „Recycle Bin“); „This also affects:“ mit der Liste der Folgen („1 link“); „You can get the file back from the trash.“; Schaltflächen „Cancel“ und „Delete file“ (rot).
  - Gleicher Name beim Aufnehmen (Entscheidung Nr. 95): Titel „Replace “case-back.step”?“, bei mehreren „Replace 3 files?“; der Satz „A file with this name is already in files/mechanical.“, bei mehreren „3 files with these names are already in the project.“; darunter „Replace: the current file moves to the trash; its links stay. Keep both: the new file is added as “case-back-2.step”.“; Schaltflächen „Cancel“, „Keep both“ und „Replace file“ (rot; bei mehreren „Replace 3 files“). Drei Schaltflächen sind die Obergrenze aus 8.12.
- **Befunde** (Abschnitt 15.4), alle der Stufe „Warning“: „“faceplate.kicad_pcb” is missing. It is no longer at files/electronics/faceplate.kicad_pcb.“; „Platform is not sure which file “battery-holder.step” is.“ mit der Aktion „Choose file“; „The path of “…” has more than 150 characters. Some programs on Windows can’t open it.“
- **Leerer Zustand** (Abschnitt 8.21): „No files yet. Drag files here or use “Add files”.“
- **Texte:** Aktionen: Add files; Add folder; New folder; New file; Add web link; Add to project; Add file; Open file; Show in Finder / Show in File Explorer; Copy path; Choose file; Move projects. Felder und Werte: Kind (File, Web link, Cloud document), Path, Size, Address, Role (Original, Export, Document). Die Beziehung „hat Datei“ heißt am Objekt „Files“, an der Datei „Used by“.
- **Einstellungen:** in „Settings“ die Zeile „Projects folder“ mit dem Ort und der Schaltfläche „Move projects“; darunter zurückgenommen „Don’t choose a folder that a cloud service syncs, such as iCloud, OneDrive or Dropbox.“

## 11. Inspector

Der Inspector zeigt das eine ausgewählte Objekt, in jedem Bereich gleich aufgebaut. Alle Muster: `muster/05-inspector.html`.

### 11.1 Kopf

Zeile 1: Symbol des Typs, Kennung in `text.key`, rechts die Schaltfläche „Mehr“ mit dem Kontextmenü des Objekts. Zeile 2: der Titel in `text.object-title`, über die ganze Breite, umbrechend. Ein Klick auf den Titel macht ihn zum Eingabefeld (unter dem Zeiger `color.state.hover`). Darunter steht der Zustand als Statusanzeige: in v0.1a „Not placed“ am nicht eingeordneten Element und „Incomplete“ an der Schnittstelle mit weniger als zwei Enden, ab v0.2 der berechnete Zustand. Der Tooltip der Schaltfläche „Mehr“ ist „More actions“. Innenrand `space.5`. Vorlage `.insp-head`.

### 11.2 Abschnitte

In dieser Reihenfolge, je als Abschnitt mit Kopf (Abschnitt 8.15):

1. **Properties:** die Felder des Objekts. Zuerst die gemeinsamen (Status, wo es einen gibt), dann die des Typs in der Reihenfolge aus Abschnitt 17.4, zuletzt „Description“ über die ganze Breite.
2. **Links:** die Verknüpfungen, gruppiert nach Beziehung und Richtung (Abschnitt 11.5). Die Zahl im Kopf zählt, was in diesem Abschnitt steht.
3. **Abschnitte der Module:** was ein Modul zu diesem Typ beiträgt, etwa „Requirements“ an einem Element (die Anforderungen, die es erfüllt, mit ihrem Stand). Ein Abschnitt je Modul, in der Reihenfolge der Module. Was dort steht, steht nicht noch einmal unter „Links“. Am Element in v0.1a: der Abschnitt „Requirements“ mit den Anforderungen, die das Element erfüllt (Beziehung „Satisfies“): je Anforderung eine Zeile wie eine Verknüpfung (Objekt-Verweis, unter dem Zeiger das Kreuz „Delete link“), rechts zurückgenommen ihr Bearbeitungsstand als Wort, ab v0.2 stattdessen die Statusanzeige der Erfüllung; das Pluszeichen im Kopf des Abschnitts öffnet die Objektauswahl. An der Funktion ebenso.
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
| Ganzzahl, Zahl | Eingabefeld, rechtsbündig | Komma und Punkt gelten beide als Dezimalzeichen; angezeigt wird der Punkt. Sieht die Eingabe wie eine Tausenderzahl aus („5,000“, „5.000“), wird sie abgelehnt, mit einem Satz am Feld (Abschnitt 17.1, Regel 10) |
| Größe mit Einheit | Eingabefeld für die Zahl mit der Einheit als Auswahl am rechten Rand; darunter der Schalter „Total value“ | gelesen: Zahl, Einheit und bei einem Gesamtwert das Etikett „Total“ |
| Auswahl | Auswahl | der leere Eintrag heißt „None“ |
| Bearbeitungsstand | Auswahl, Einträge als Statusanzeige | |
| Mehrfachauswahl | Mehrfachauswahl mit Etiketten | |
| Phase | Auswahl mit den Phasen des Projekts in ihrer Reihenfolge | |
| Datum, Zeitpunkt | ein Eingabefeld für Datum und Zeitpunkt (Abschnitt 8.3), mit dem Symbol `calendar` am rechten Rand | Eingabe als Text; ohne Uhrzeit gilt 00:00 |
| Verweis auf Objekte | Objektauswahl | |
| Ja oder Nein | Kontrollkästchen | |

Muster: `#feld-datentyp`.

### 11.5 Verknüpfungen

Je Beziehung und Richtung eine Gruppe mit ihrer Lesart als Überschrift in `text.label`, zurückgenommen („Part of“, „Interfaces“, „Satisfied by“); rechts in der Überschrift eine Schaltfläche mit Pluszeichen (Tooltip „Add link“), die die Objektauswahl mit den erlaubten Zielen öffnet. Darunter je Verknüpfung eine Zeile (`size.row.md`): Objekt-Verweis auf das andere Ende; dahinter zurückgenommen eine Angabe der Verknüpfung, wo es eine gibt (am Ende einer Schnittstelle die Rolle). Unter dem Zeiger: Fläche `color.state.hover` und rechts ein Kreuz, das die Verknüpfung löscht (Tooltip „Delete link“). Ein Klick auf den Objekt-Verweis wählt das andere Objekt aus. Hat die Verknüpfung eigene Felder (am Ende einer Schnittstelle „Port“ und „Role“), klappt ein Klick auf die Zeile sie darunter auf, auf `color.state.selected-inactive`. Eine Gruppe ohne Verknüpfung erscheint nur dort, wo ihr Fehlen etwas bedeutet, mit dem Wort „No links“ darunter: an der Anforderung „Satisfied by“ und „Derived from“, am Interface „Connects“, an der Funktion „Realized by“. Jede andere Beziehung legt man über „Link to“ an (Menü „Mehr“ im Kopf des Inspectors, Kontextmenü, `⌘L`); es fragt zuerst nach der Beziehung. Mehr als fünf Zeilen einer Gruppe: die ersten fünf und „Show 2 more“. Objekte ausgeblendeter Module stehen als eine Zeile „2 hidden“ mit dem Symbol „Auge“, zurückgenommen. Hat ein Objekt gar keine Verknüpfung und keine solche Gruppe, steht im Abschnitt „No links“. Vorlage `.link-group`, `.link-row`. Muster: `#verknuepfungen`.

### 11.6 Notizen, nichts gewählt, mehreres gewählt

- **Notizen:** je Notiz eine Zeile mit dem Datum in `text.small`, zurückgenommen, und darunter der ersten Zeile des Textes; ein Klick wählt die Notiz aus. Darunter ein Eingabefeld mit dem Platzhalter „Write a note“: Ein Klick macht daraus an Ort und Stelle den Texteditor, mit „Cancel“ und der Hauptschaltfläche „Add note“ darunter; die erste Zeile wird der Titel.
- **Nichts gewählt:** leerer Zustand in kurzer Form: „Nothing selected“ und „Select an object to see its properties.“
- **Mehreres gewählt:** im Kopf das Symbol des Typs und „3 elements“, als Titel „3 elements selected“ (bei verschiedenen Typen „3 objects selected“). Darunter nur der Abschnitt „Properties“ mit den Feldern, die alle gemeinsam haben; wo die Werte verschieden sind, steht „Mixed values“. Eine Änderung gilt für alle und ist ein Undo-Schritt. Unter den Feldern stehen, über einer Linie, die zwei Schaltflächen „Link to“ und „Delete“, je mit Symbol.
- **Muster:** `#notizen`, `#auswahl`.

### 11.7 Eine Verknüpfung ist gewählt

Wählt man im Graph eine Linie, die kein Objekt ist (etwa „Runs on“), oder eine Zeile im Popover der zusammengefassten Linie, zeigt der Inspector die Verknüpfung: im Kopf das Symbol `link` und als Titel ihre Lesart („Runs on“); darunter der Abschnitt „Properties“ mit den Zeilen „From“ und „To“ (je ein Objekt-Verweis, als Verweis anklickbar) und den eigenen Feldern der Verknüpfung, wo es welche gibt („Port“, „Role“). Das Menü „Mehr“ enthält „Delete“. Die Linie einer Schnittstelle ist ein Objekt: Dann zeigt der Inspector die Schnittstelle wie in Abschnitt 11.2.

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

## 13. Zustände

Jeder Zustand, den das Konzept im Abschnitt „Zustände, die sichtbar sein müssen“ verlangt, dazu die der Stufe v0.1a. Jeder Zustand erscheint als Statusanzeige (Zeichen und Wort, Abschnitt 8.6), wo nichts anderes steht. „Ton“ ist einer der vier Töne aus Abschnitt 3.3; das Zeichen und das Wort haben die Farbe `color.tone.<ton>.fg`. „Symbol“ ist der Schlüssel in `symbole.json`. Der englische Text steht in der Textsammlung; „Bezeichner“ ist der feste Name in den Dateien, wo es einen gibt. Muster für alle: `muster/07-zustaende.html#zustaende`.

| Gruppe | Zustand | Bezeichner | Englischer Text | Ton | Symbol | Merkmal ohne Farbe | Erscheint in | Für |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Befund | Hinweis | `info` | Note | neutral | `info` | Kreis mit i | Prüfleiste | v0.1a |
| Befund | Warnung | `warning` | Warning | attention | `warning` | Dreieck mit Ausrufezeichen | Prüfleiste | v0.1a |
| Befund | Problem | `problem` | Problem | negative | `problem` | gefüllter Kreis mit Kreuz | Prüfleiste | v0.1a |
| Anforderung, Bearbeitungsstand | Entwurf | `draft` | Draft | neutral | `draft` | gestrichelter Kreis | Tabelle, Inspector, Suche | v0.1a |
| Anforderung, Bearbeitungsstand | freigegeben | `approved` | Approved | neutral | `check` | Haken ohne Kreis | Tabelle, Inspector, Suche | v0.1a |
| Art einer Schnittstelle | Daten | `data` | Data | Linie in `color.graph.edge` | – | dünne durchgezogene Linie | Graph; als Text im Inspector und in der Tabelle | v0.1a |
| Art einer Schnittstelle | elektrisch | `electrical` | Electrical | wie Daten | – | gestrichelte Linie | wie Daten | v0.1a |
| Art einer Schnittstelle | Energie | `power` | Power | wie Daten | – | dicke Linie | wie Daten | v0.1a |
| Art einer Schnittstelle | mechanisch | `mechanical` | Mechanical | wie Daten | – | Strich-Punkt-Linie | wie Daten | v0.1a |
| Element | noch nicht eingeordnet | berechnet | Not placed | neutral | `unplaced` | Raute mit Strich; im Graph gestrichelter Rahmen; im Baum eigene Gruppe | Graph (Kasten), Baum (eigene Gruppe), Tabelle (Statusanzeige hinter dem Titel, in der Zelle des Titels), Inspector (unter dem Titel); dazu ein Befund „Warning“ | v0.1a |
| Schnittstelle | weniger als zwei Enden | berechnet | Incomplete | attention | `warning` | Dreieck; im Graph endet die Linie in einem hohlen Ring | Graph, Tabelle (Statusanzeige hinter dem Titel), Inspector (unter dem Titel); dazu ein Befund „Warning“ | v0.1a |
| Feld | fehlerhaft in der Datei | – | Invalid value | negative | `problem` | roter Rahmen mit Zeichen; der Wortlaut steht in Festbreitenschrift | Inspector; dazu ein Befund | v0.1a |
| Feld | Eingabe abgelehnt | – | (der Satz mit dem Grund) | negative | `problem` | Rahmen, Zeichen und ein Satz unter dem Feld | Feld, Zelle | v0.1a |
| Feld | schreibgeschützt | – | (Tooltip) Read-only | neutral | `locked` | Schloss | Feld, Inspector | v0.1a |
| Datei des Projekts | Zeile beschädigt | – | Damaged line | negative | `problem` | Befund der Stufe „Problem“ | Prüfleiste | v0.1a |
| Projekt | nicht zu öffnen | – | Can’t open | negative | `problem` | gefüllter Kreis mit Kreuz und der Grund als Satz | Liste der Projekte | v0.1a |
| Linie | einzelne Verknüpfung | – | – | `color.graph.edge` | – | einfache Linie | Graph | v0.1a |
| Linie | zusammengefasst | – | (die Zahl) | `color.graph.edge` | – | Doppellinie mit Zahl im Kästchen | Graph | v0.1a |
| Verknüpfungen | Objekte ausgeblendeter Module | – | 2 hidden | neutral | `view` | Auge mit Zahl | Inspector (eine Zeile je Gruppe), Tabelle (am Ende der Zelle). Im Graph werden Linien zu ausgeblendeten Objekten nicht gezeichnet; die Zahl nennt der Inspector | v0.1a |
| Bedienung | ausgewählt | – | – | `color.state.selected` und `color.accent.default` | – | Kante oder Rahmen in doppelter Stärke | überall | v0.1a |
| Bedienung | eingeschaltet | – | – | `color.accent.soft` | – | Rahmen; bei Menüpunkten ein Haken | Schaltflächen, Menü | v0.1a |
| Element | in Ordnung | berechnet | OK | positive | `ok` | Kreis mit Haken; keine Kante | Graph, Tabelle, Inspector | v0.2 |
| Element | zu prüfen | berechnet | To review | attention | `review` | Raute mit Fragezeichen; im Graph Kante links | Graph, Tabelle, Inspector | v0.2 |
| Element | Problem | berechnet | Problem | negative | `problem` | gefüllter Kreis mit Kreuz; im Graph Kante links | Graph, Tabelle, Inspector | v0.2 |
| Anforderung, Erfüllung | erfüllt | berechnet | Met | positive | `ok` | Kreis mit Haken | Tabelle, Inspector, Ebene im Graph | v0.2 |
| Anforderung, Erfüllung | nicht erfüllt | berechnet | Not met | negative | `problem` | gefüllter Kreis mit Kreuz | wie zuvor | v0.2 |
| Anforderung, Erfüllung | zu prüfen | berechnet | To review | attention | `review` | Raute mit Fragezeichen | wie zuvor | v0.2 |
| Verknüpfung | Prüfmarkierung gesetzt | – | To review | attention | `review` | Raute mit Fragezeichen an der Verknüpfung | Inspector, Prüfleiste, Linie im Graph | v0.2 |
| Testfall | bestanden | – | Passed | positive | `ok` | Kreis mit Haken | Tabelle, Inspector | v0.2 |
| Testfall | nicht bestanden | – | Failed | negative | `problem` | gefüllter Kreis mit Kreuz | Tabelle, Inspector | v0.2 |
| Testfall | veraltet | – | Outdated | attention | `stale` | Uhr | Tabelle, Inspector | v0.2 |
| Testlauf | nicht reproduzierbar | – | Not reproducible | attention | `not-reproducible` | aufgetrennte Kette | Tabelle, Inspector | v0.2 |
| Issue, Schwere | blockierend | `blocking` | Blocking | negative | `severity-blocking` | gefüllter Kreis mit Ausrufezeichen | Tabelle, Board, Inspector | v0.3 |
| Issue, Schwere | hoch | `high` | High | attention | `severity-high` | Pfeil nach oben | wie zuvor | v0.3 |
| Issue, Schwere | niedrig | `low` | Low | neutral | `severity-low` | Pfeil nach unten | wie zuvor | v0.3 |
| Issue, Stand | offen | `open` | Open | neutral | `issue-open` | leerer Kreis | Tabelle, Board, Inspector | v0.3 |
| Issue, Stand | in Arbeit | `in-progress` | In progress | neutral | `in-progress` | teilweise gefüllter Kreis | wie zuvor | v0.3 |
| Issue, Stand | gelöst | `resolved` | Resolved | positive | `ok` | Kreis mit Haken | wie zuvor | v0.3 |
| Aufgabe, Meilenstein | überfällig | berechnet | Overdue | negative | `problem` | Zeichen am Datum; im Balken roter Rahmen | Board, Zeitachse | v0.3 |
| Herkunft | von der KI vorgeschlagen | `origin` | Suggested by AI | neutral | `ai` | Zeichen „AI“ im Rahmen | Kasten, Zeile, Inspector | v0.6 |
| Herkunft | importiert und schreibgeschützt | `origin` | Imported, read-only | neutral | `imported`, `locked` | Dokument mit Pfeil und Schloss | Kasten, Zeile, Inspector | v0.5 |
| Datei | geändert seit dem letzten Sichern | – | Changed | neutral | `changed` | gefüllter Punkt | Zeile der Datei, obere Leiste | v0.1c |
| Datei | liegt auf dem Rechner | – | On this computer | neutral | `on-computer` | Rechner | Zeile der Datei | v0.1c |
| Datei | liegt nur bei GitHub | – | Only on GitHub | neutral | `on-github` | Wolke | Zeile der Datei | v0.1c |
| Projekt | gesichert und hochgeladen | – | Saved | positive | `ok` | Kreis mit Haken | obere Leiste | v0.1c |
| Projekt | wird gesichert | – | Saving… | neutral | Wartezeichen | drehender Ring und Wort | obere Leiste | v0.1c |
| Projekt | wartet auf Verbindung | – | Waiting for connection | neutral | `offline` | durchgestrichene Wolke | obere Leiste | v0.1c |
| Projekt | Konflikt | – | Conflict | negative | `conflict` | zwei Spalten nebeneinander | obere Leiste, Prüfleiste | v0.1c |
| Variante | gilt für alle | – | – | – | – | nichts | – | v0.4 |
| Variante | gilt nur für bestimmte | `variants` | Only in: ‹Name der Variante› | neutral | `variant` | Verzweigung, dazu der Name | Kasten, Zeile, Inspector | v0.4 |
| Änderung | hinzugefügt | – | Added | `color.change.added.*` | Zeichen `+` | Pluszeichen vor dem Text | Änderungsübersicht | v0.1c |
| Änderung | geändert | – | Changed | `color.change.changed.*` | Zeichen `~` | Tilde vor dem Text | Änderungsübersicht | v0.1c |
| Änderung | entfernt | – | Removed | `color.change.removed.*` | Zeichen `−` | Minuszeichen, Text durchgestrichen | Änderungsübersicht | v0.1c |
| Datei | fehlt | berechnet | Missing | attention | `warning` | Dreieck mit Ausrufezeichen | Zeile der Datei, Knoten im Graph, Inspector (unter dem Titel); dazu ein Befund „Warning“ | v0.1b |
| Datei | Zuordnung unklar | berechnet | Unclear | attention | `file-unclear` | Blatt mit Fragezeichen | wie zuvor; ein Klick öffnet die Rückfrage | v0.1b |
| Datei | nicht aufgenommen | berechnet | Not added | neutral | `file-not-added` | Blatt mit Pluszeichen | Zeile der Datei im Ordnerbaum und in „Unlinked“ | v0.1b |

Regeln:

1. **Ein Zustand, eine Form.** Derselbe Zustand sieht in Graph, Tabelle, Inspector und Prüfleiste gleich aus: dasselbe Zeichen, dasselbe Wort, derselbe Ton.
2. **Leise, wenn alles gut ist.** „In Ordnung“ bekommt im Graph nur das Zeichen, keine Kante und keine Fläche. Farbe im Graph heißt immer: hinsehen.
3. **Im Kasten des Graphen** steht das Zeichen eines Zustands rechts in Zeile 1; die Zeichen für Herkunft und Variante stehen rechts in Zeile 2, in der Reihenfolge KI, importiert, Variante. Jedes hat einen Tooltip mit dem englischen Text.
4. **Schlechtester Zustand.** Ein zugeklapptes Subsystem zeigt den schlechtesten Zustand seiner Unterelemente: Problem vor „zu prüfen“ vor „in Ordnung“.
5. **Neuer Zustand in einer späteren Stufe:** einer der vier Töne, ein eigenes Zeichen, das sich in der Form von den anderen seiner Gruppe unterscheidet, ein Wort. Er wird in diese Tabelle eingetragen und an `muster/07-zustaende.html` mit dem Knopf „Ohne Farbe“ geprüft.
6. Die Zeichen der Stufen v0.4 bis v0.6 (KI, importiert, Variante) haben ein Muster im Kasten (`muster/03-systemgraph.html#kasten`), sind dort aber noch nicht im Zusammenspiel mit allem anderen erprobt; die Stufe zeigt sie dem Nutzer in ihrer Skizze.

## 14. Tastatur und Fokus

### 14.1 Fokus

Der Fokus sieht an jedem Baustein gleich aus: eine `outline` von `border.width.thick` in `color.state.focus`. Bei freistehenden Bausteinen (Schaltfläche, Kästchen, Kasten im Graph) liegt er außen mit `border.width.thin` Abstand; bei Zeilen, Zellen und Reitern innen. Beim Eingabefeld färbt sich zusätzlich der Rahmen. Der Ring erscheint nur, wenn mit der Tastatur bedient wird (`:focus-visible`), nicht nach einem Klick. Er wird nie abgeschaltet und nie durch eine bloße Farbänderung ersetzt. Vorlage: Abschnitt „Fokus“ in `muster/bausteine.css`; gezeigt an jedem Muster.

### 14.2 Wechsel zwischen den Zonen

1. Das Fenster hat fünf Zonen in dieser Reihenfolge: obere Leiste, Navigation, Arbeitsfläche (Zeile der Reiter, dann die Ansicht), rechte Leiste, Prüfleiste. `F6` springt zur nächsten Zone, `⇧F6` zur vorigen. Eingeklappte Zonen werden übersprungen.
2. In einer Zone geht `⇥` von Bedienelement zu Bedienelement. Eine Liste, eine Tabelle, ein Baum, eine Reihe von Reitern und ein Menü sind **ein** Halt für `⇥`; darin bewegen die Pfeiltasten. Ausnahme ist der Graph: Dort geht `⇥` von Kasten zu Kasten, weil die Pfeiltasten die ausgewählten Kästen verschieben; aus dem Graph heraus führt `F6`.
3. Jede Zone merkt sich, wo ihr Fokus war, und nimmt ihn dort wieder auf.
4. Auswahl und Fokus sind zwei Dinge: Was ausgewählt ist, bleibt ausgewählt, wenn der Fokus die Zone verlässt; es wechselt dann von `color.state.selected` zu `color.state.selected-inactive`.
5. Was sich öffnet (Menü, Popover, Dialog, Befehlspalette), bekommt den Fokus und gibt ihn beim Schließen dorthin zurück, wo er war.
6. `Esc` tut das Erste, das zutrifft: das oberste Geöffnete schließen; eine Eingabe verwerfen; im Graph die Auswahl aufheben; aus rechter Leiste oder Prüfleiste zurück in die Ansicht.
7. Wird ein Reiter aktiv, geht der Fokus in seine Ansicht. Wird ein Objekt mit „Open“ gezeigt, geht der Fokus in den Inspector.

### 14.3 Regel für Mac und Windows

1. Die Haupttaste ist am Mac `⌘`, unter Windows `Ctrl`. Wo die Tabelle unten nur die Fassung für den Mac nennt, gilt unter Windows dasselbe mit `Ctrl` statt `⌘`, `Alt` statt `⌥` und `Shift` statt `⇧`.
2. Angezeigt wird ein Kürzel im Tooltip des Bedienelements, rechts im Menü und in der Befehlspalette, in der Schreibweise des Systems (Abschnitt 2.5).
3. Kürzel mit Buchstaben gelten für die Taste, nicht für das Zeichen der Tastaturbelegung; `⇧1` meint die Taste 1 der oberen Reihe.
4. In einem Eingabefeld gelten die Kürzel des Felds (Ausschneiden, Kopieren, Einfügen, alles markieren, Rückgängig im Text). Kürzel ohne Haupttaste (`F2`, `⌫`, `⇧1`, Pfeile) wirken dort nicht auf Objekte.
5. Kürzel aus `Ctrl+Alt` plus Buchstabe gibt es nicht, weil das unter Windows der Taste AltGr entspricht.
6. In v0.1a kann der Nutzer Kürzel nicht umbelegen.

### 14.4 Kürzel der Stufe v0.1a

| Aktion | Mac | Windows | Gilt wo |
| --- | --- | --- | --- |
| Suche und Befehle öffnen | `⌘K` | `Ctrl+K` | überall |
| Rückgängig | `⌘Z` | `Ctrl+Z` | überall; im Eingabefeld für den Text |
| Wiederholen | `⇧⌘Z` | `Ctrl+Y`, `Ctrl+Shift+Z` | überall |
| Neues Element (Schnell-Anlegen) | `⌘N` | `Ctrl+N` | überall; legt in der aktiven Ansicht an: im Graph im ausgewählten Kasten, in der Tabelle als neue Zeile, sonst nicht eingeordnet, und setzt die Schreibmarke in den Titel |
| Bereich an Stelle 1 bis 9 der Navigation (v0.1a: Projects, System, Engineering, History) | `⌘1` … `⌘9` | `Ctrl+1` … `Ctrl+9` | überall |
| Navigation ein und aus | `⌘B` | `Ctrl+B` | überall |
| Rechte Leiste ein und aus | `⇧⌘B` | `Ctrl+Shift+B` | überall |
| Prüfleiste auf und zu | `⌘J` | `Ctrl+J` | überall |
| Nächste, vorige Zone | `F6`, `⇧F6` | `F6`, `Shift+F6` | überall |
| Nächster, voriger Reiter | `⌃⇥`, `⌃⇧⇥` | `Ctrl+Tab`, `Ctrl+Shift+Tab` | überall |
| Reiter schließen | `⌘W` | `Ctrl+W` | überall |
| Einstellungen | `⌘,` | `Ctrl+,` | überall |
| Projekt wechseln (öffnet „Projects“) | `⌘O` | `Ctrl+O` | überall |
| Öffnen (im Inspector zeigen) | `↵` | `Enter` | Objekt mit Fokus in Graph, Baum, Suche, Prüfleiste und Liste der Projekte (dort: das Projekt öffnen). Nicht in einer Tabellenzelle: Dort beginnt `↵` das Bearbeiten |
| Umbenennen | `F2` | `F2` | Objekt mit Fokus in Graph und Baum: Der Titel wird an Ort und Stelle zum Eingabefeld. In der Tabelle bearbeitet `F2` die Zelle mit Fokus; „Rename“ aus dem Kontextmenü bearbeitet dort die Zelle des Titels |
| Löschen | `⌫`, `⌦` | `Delete` | ausgewählte Objekte und Verknüpfungen |
| Verknüpfen | `⌘L` | `Ctrl+L` | ausgewähltes Objekt |
| Im Graph zeigen | `⌘G` | `Ctrl+G` | ausgewähltes Objekt; in der Suche `⌘↵` |
| Kontextmenü | `⇧F10` | `Shift+F10`, Menü-Taste | Objekt mit Fokus |
| Alles auswählen | `⌘A` | `Ctrl+A` | Tabelle, Baum, Graph |
| In der Ansicht suchen („Find in view“) | `⌘F` | `Ctrl+F` | Graph, Tabelle. Im Graph: `↵` nächster, `⇧↵` voriger Treffer |
| Abbrechen, Schließen | `Esc` | `Esc` | Abschnitt 14.2, Regel 6 |
| **Graph** | | | |
| Vergrößern, Verkleinern | `⌘+`, `⌘−` | `Ctrl++`, `Ctrl+−` | Graph mit Fokus. Gemeint sind die Tasten mit Plus und Minus der Buchstabenreihe und des Ziffernblocks; `⌘=` gilt wie `⌘+` |
| Zoom 100 % | `⌘0` | `Ctrl+0` | Graph |
| Alles zeigen | `⇧1` | `Shift+1` | Graph |
| Auswahl zeigen | `⇧2` | `Shift+2` | Graph |
| Automatisch anordnen | `⇧⌘L` | `Ctrl+Shift+L` | Graph |
| Subsystem aufklappen, zuklappen | `⌥→`, `⌥←` | `Alt+Right`, `Alt+Left` | ausgewähltes Subsystem |
| Nächster, voriger Kasten | `⇥`, `⇧⇥` | `Tab`, `Shift+Tab` | Graph. Die Leertaste wählt den Kasten mit Fokus aus oder ab; `↵` wählt ihn aus und öffnet ihn |
| Ausgewählte Kästen verschieben | Pfeiltasten: ein Rasterschritt; mit `⇧` vier | ebenso | Graph. React Flow bringt das mit |
| Ansicht verschieben | Leertaste plus Ziehen, mittlere Maustaste, Rollen | ebenso | Graph |
| Mehrere auswählen | `⇧` plus Klick; `⇧` plus Ziehen auf freier Fläche | ebenso | Graph |
| **Tabelle** | | | |
| Zelle wechseln | Pfeiltasten | ebenso | Tabelle |
| Erste, letzte Zelle der Zeile | `Home`, `End` (Mac: `Fn←`, `Fn→`) | `Home`, `End` | Tabelle |
| Erste, letzte Zeile | `⌘↑`, `⌘↓` | `Ctrl+Home`, `Ctrl+End` | Tabelle |
| Seite hoch, runter | `Page Up`, `Page Down` | ebenso | Tabelle |
| Auswahl erweitern | `⇧↑`, `⇧↓` | `Shift+Up`, `Shift+Down` | Tabelle, Baum |
| Zelle bearbeiten | `↵`, `F2`, Doppelklick, oder einfach tippen (ersetzt den Wert) | ebenso | Zelle mit Fokus |
| Eingabe übernehmen | `↵` (weiter in die Zeile darunter), `⇥` (weiter nach rechts), `⇧⇥` (nach links) | ebenso | Zelle wird bearbeitet |
| Eingabe verwerfen | `Esc` | `Esc` | Zelle wird bearbeitet |
| Gruppe auf, zu | `→`, `←` | ebenso | Zeile einer Gruppe |
| **Baum** | | | |
| Zeile wechseln | `↑`, `↓` | ebenso | Baum |
| Aufklappen oder zum ersten Unterelement; zuklappen oder zum übergeordneten | `→`; `←` | ebenso | Baum |
| **Inspector** | | | |
| Feld wechseln | `⇥`, `⇧⇥` | ebenso | Inspector |
| Wert bearbeiten | `↵` oder Leertaste | ebenso | Wert mit Fokus |
| Übernehmen | `↵`; im mehrzeiligen Feld `⌘↵` | `Enter`; `Ctrl+Enter` | Feld |
| Verwerfen | `Esc` | `Esc` | Feld |
| **Befehlspalette, Menü, Dialog** | | | |
| Bewegen, ausführen, schließen | `↑` `↓`, `↵`, `Esc` | ebenso | Befehlspalette, Menü, Objektauswahl |
| Ausführende Schaltfläche des Dialogs | `⌘↵` | `Ctrl+Enter` | Dialog |
| **System** | | | |
| Beenden; Fenster schließen; Vollbild | `⌘Q`; –; `⌃⌘F` | `Alt+F4`; `Alt+F4`; `F11` | überall |
| Menü öffnen | – | `F10` | überall |

In der Tabelle beginnt `↵` das Bearbeiten der Zelle; so hat es der Nutzer am Muster freigegeben. Das Objekt der Zeile zeigt der Inspector dort ohnehin; mit `F6` geht der Fokus hinüber. „Open“ steht in der Tabelle im Kontextmenü, ohne Kürzel. `⌘G` heißt am Mac sonst „Weitersuchen“; hier heißt es „Show in graph“, wie am Muster freigegeben, und weitergesucht wird mit `↵` im Suchfeld.

### 14.5 Was nie umbelegt wird

Diese Kürzel behalten in jeder Stufe ihre übliche Bedeutung und werden nie für etwas anderes benutzt: `⌘Z`, `⇧⌘Z` und `Ctrl+Y` (Rückgängig, Wiederholen); `⌘X`, `⌘C`, `⌘V`, `⌘A` (Ausschneiden, Kopieren, Einfügen, alles auswählen); `⌘F` (Suchen); `⌘W` (Schließen); `⌘Q`, `⌘H`, `⌘M`, `⌘,` und `⌘Tab` am Mac; `Alt+F4`, `F10`, `F11` und `Alt+Tab` unter Windows; `F2` (Umbenennen), `F6` (nächste Zone), `Esc`, `⇥`, `↵`, Leertaste und die Pfeiltasten. Neue Kürzel späterer Stufen kommen in die Tabelle oben; ein Kürzel, das dort schon steht, bekommt keine zweite Bedeutung.

## 15. Leere Zustände, Warten, Fehler, Meldungen

### 15.1 Welche Nachricht auf welchem Weg

| Was mitgeteilt wird | Wo es erscheint | Baustein |
| --- | --- | --- |
| Eine Eingabe in einem Feld wird abgelehnt | am Feld: roter Rahmen, darunter ein Satz | Eingabefeld, Zelle, Zeile im Inspector |
| Eine Aktion ist ausgeführt, und man sieht ihr Ergebnis nicht ohnehin | Meldung unten rechts, mit „Undo“, wo es geht | Meldung |
| Eine Aktion ohne Feld wird abgelehnt, etwa Undo oder Umhängen | Meldung unten rechts, mit dem Grund | Meldung, Art Ablehnung |
| Etwas am Projekt ist unvollständig oder verdächtig | Befund in der Prüfleiste. Nie ein Dialog, nie eine Meldung | Prüfleiste |
| Ein Zustand, der andauert und die Arbeit betrifft | Hinweisband oben in der Arbeitsfläche | Hinweisband |
| Etwas wird gelöscht und reißt anderes mit, oder es lässt sich nicht zurücknehmen | Dialog mit Vorschau der Folgen, vor der Aktion | Dialog |
| Die Anwendung braucht eine Entscheidung, um weiterzumachen | Dialog | Dialog |
| Es ist noch nichts da | leerer Zustand an der Stelle des Inhalts | leerer Zustand |
| Es dauert | Wartezeichen an der Stelle des Ergebnisses | Warten |

Muster: `muster/06-meldungen.html#meldung`.

### 15.2 Leere Zustände der Stufe

| Fall | Form | Überschrift | Satz | Aktion |
| --- | --- | --- | --- | --- |
| Noch kein Projekt | voll, Symbol `projects` | No projects yet | A project holds everything about one device: its parts, requirements and notes. | Create project (Hauptschaltfläche) |
| Graph nur mit dem Gerät | voll, Symbol `view-graph`, mittig im äußersten Kasten | Only the device so far | Double-click the canvas to add the first element. | – |
| Leere Tabelle | voll, Symbol `view-table`; die Zeile „New …“ bleibt sichtbar | No requirements yet (je Typ: No elements yet, No functions yet, No interfaces yet, No notes yet) | Type a title in the last row to add one. | – |
| Kein Treffer im Filter | voll, Symbol `filter` | Nothing matches the filter | No element meets all 3 conditions. (Einzahl: „meets the condition“) | Clear filter |
| Kein Treffer in der Suche | ein Satz in der Liste | – | No results for “gyroscope”. The search covers keys, titles, descriptions and notes. | – |
| Kein Treffer in der Objektauswahl | ein Satz in der Liste | – | No matching objects. Only objects that this link allows are listed. | – |
| Nichts ausgewählt (Inspector) | kurz | Nothing selected | Select an object to see its properties. | – |
| Keine Befunde (Prüfleiste) | in der Kopfzeile der Leiste, Zeichen `ok` | Nothing to review | – | – |
| Keine Verknüpfungen | ein Wort im Abschnitt oder in der Gruppe | – | No links | das Pluszeichen der Gruppe; sonst „Link to“ |
| Keine Notizen | nur das Eingabefeld | – | (Platzhalter) Write a note | – |

Muster: `muster/06-meldungen.html#leer`, `muster/01-fenster.html#fenster`, `muster/05-inspector.html#notizen`.

### 15.3 Fehlerbilder der Stufe

Die Namen in Anführungszeichen sind Beispiele; an ihrer Stelle steht der echte Name.

| Fall | Weg | Text | Aktionen |
| --- | --- | --- | --- |
| Befehl abgelehnt, mit Feld | am Feld | der Grund in einem Satz, etwa „Use 40 characters or fewer.“, „Enter a whole number of 1 or more.“, „A title is required.“ | – |
| Befehl abgelehnt, ohne Feld | Meldung, Art Ablehnung | „Can’t move “Mainboard” into one of its own child elements.“, „The root element can’t be deleted.“ | – |
| Undo oder Redo abgelehnt | Meldung, Art Ablehnung | „Can’t undo: the title was changed in the meantime.“ Ebenso „Can’t redo: …“. Nach dem Doppelpunkt steht der Grund | – |
| Projekt anlegen | Dialog, Formular | Titel „Create project“; Felder „Name“ (Pflicht) und „Description“ (mehrzeilig, Platzhalter „What is this project about? You can leave this empty.“); darunter „Modules“ mit je einem Kästchen: „Architecture“ mit dem Zusatz „(always on)“, angekreuzt und deaktiviert, und „Requirements“, angekreuzt; seit v0.1b dazu „Resources“, wie „Architecture“ | Cancel; Create project |
| Löschen eines Elements | Dialog, Rückfrage | Titel „Delete “Mainboard”?“; „This also affects:“ und die Liste „10 child elements“, „67 links“, „11 interfaces that would have fewer than two ends“; die Wahl „Delete the child elements too“ (darunter „All 10 child elements are deleted.“) oder „Keep the child elements“ (darunter „They move up one level, into “Tangara”.“); „You can undo this with one step.“ | Cancel; Delete element (rot) |
| Löschen ohne Folgen (ein Objekt ohne Unterelemente und ohne Verknüpfungen, eine Verknüpfung, eine Notiz) | kein Dialog; danach eine Meldung | „Deleted “Faceplate”.“ | Undo |
| Projekt nicht zu öffnen | in der Zeile der Projektliste | Statusanzeige „Can’t open“ und der Grund, etwa „The project file is not valid JSON.“, „This project is already open in another window of Platform.“ (dann ohne „Restore backup“), „The update to format version 2 failed. Nothing was changed.“ | Restore backup (öffnet den Dialog „Restore a backup“) |
| Sicherungskopie einspielen | Dialog | Titel „Restore a backup“; „The current state is saved as a new backup first.“; Liste der Sicherungskopien als Einfachauswahl: Zeitpunkt, darunter der Anlass und die Zahl der Objekte. Anlässe: `daily` → „Daily backup“, `migration` → „Before the update to format version 2“, `restore` → „Before restoring a backup“ | Cancel; Restore backup |
| Wurzelelement beschädigt und ersetzt | Befund, Stufe Problem | „The line of the root element was damaged. A replacement is in use.“ | Restore backup |
| Projekt aus einer neueren Version | Dialog, Mitteilung | Titel „This project needs a newer version“; „“Tangara” was saved with a newer version of Platform. Update Platform to open it. Nothing was changed.“ | Close |
| Änderung von außen erkannt | Hinweisband, Art Hinweis | „This project was changed outside Platform. The newer state is loaded.“ | Dismiss |
| Ein Schritt wurde nach einer Änderung von außen nicht übernommen | Hinweisband, Art Warnung | „1 of your last 3 changes could not be applied to the newer state.“ | Show details; Dismiss |
| Schreiben fehlgeschlagen | Hinweisband, Art Problem | „The project file could not be written. Your changes are kept in memory.“ | Try again; Save diagnostics file |
| Schließen oder Beenden, während das Schreiben scheitert (ergänzt am 22.12.2026, Entscheidung Nr. 88) | Dialog, Rückfrage | Titel „Close without saving?“; „The last changes to “Tangara” could not be written to disk. If you close now, they are lost.“ | Cancel; Close without saving (rot) |
| Unerwarteter Fehler | Dialog | Titel „Something went wrong“; „Platform ran into an unexpected error. Your project is saved up to your last change.“; „A diagnostics file helps to find the cause. It contains no project content unless you tick the box.“; Kästchen „Include the project content“ | Save diagnostics file; Close |
| „Save diagnostics file“ aus dem Menü oder einem Hinweisband | Dialog, Formular klein | Titel „Save diagnostics file“; „A diagnostics file helps to find the cause of a problem. It contains no project content unless you tick the box.“; Kästchen „Include the project content“ (nur mit offenem Projekt). Danach fragt das Betriebssystem nach dem Ort | Cancel; Save diagnostics file |
| Entfernen oder Einspielen scheitert | Meldung, Art Ablehnung | „Can’t remove “Tangara”: the project is open.“, „Can’t move the project files to the trash. Nothing was changed.“, „Can’t restore the backup: the project is open.“ | – |
| Automatische Anordnung abgebrochen | Hinweisband, Art Hinweis, Zeichen `warning` | „Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.“ | Dismiss |
| Projekt aus der Liste entfernen | Dialog, Rückfrage | Titel „Remove “Tangara” from the list?“; die Wahl „Remove from the list only“ („The project files stay on this computer.“) oder „Move the project files to the trash“ („You can get them back from the trash of your computer.“; Windows: „Recycle Bin“) | Cancel; Remove project (rot) |
| Ansicht löschen | Dialog, Rückfrage | Titel „Delete this view?“; „The view “Electronics only” will be deleted. The objects it shows are not affected.“ | Cancel; Delete view (rot) |

**Fälle ohne eigenen Text.** Für eine Ablehnung, die hier nicht steht, gilt die Form „Can’t ‹Aktion›: ‹Grund›.“ mit den Schreibregeln aus Abschnitt 17.1; der Grund nennt, was der Nutzer tun kann. Das ist Anwenden der Regel, kein Erfinden.

Muster: `muster/06-meldungen.html#meldung`, `#dialog`, `#befund`, `#projektliste`; `muster/03-systemgraph.html#ansicht-kopf`.

### 15.4 Befunde der Stufe

Welche Regel welchen Befund in welcher Stufe meldet, legt der Code fest (`docs/architecture/03-module.md`, Abschnitt 2). Hier stehen Aussehen und Text.

| Befund | Stufe | Verweis | Satz | Aktion |
| --- | --- | --- | --- | --- |
| Beschädigte Zeile | Problem | der Name der Datei statt eines Objekts, in `text.key` | „Line 14 of elements.jsonl could not be read. It is kept unchanged and left out of the project.“ | Show in Finder (Windows: Show in File Explorer) |
| Beschädigte Zeile, Sonderfälle | Problem | der Name der Datei | derselbe Satzbau mit dem Grund: „Line 14 of elements.jsonl repeats an ID that is already in use. It is kept unchanged and left out of the project.“; „Line 9 of links.jsonl points to an object that does not exist. …“; „Line 9 of links.jsonl gives an element a second parent. …“; „Line 9 of links.jsonl repeats a link that already exists. …“ | Show in Finder |
| Wurzelelement ersetzt | Problem | das Gerät | „The line of the root element was damaged. A replacement is in use.“ | Restore backup |
| Fehlerhaftes Feld | Problem | das Objekt | „The field “Quantity” has a value that does not fit. Replace or clear it.“ | Show |
| Interface mit weniger als zwei Enden | Warning | die Schnittstelle | „This interface has only one end. An interface needs at least two.“ (ohne Ende: „This interface has no ends yet. …“) | Show |
| Element nicht eingeordnet | Warning | das Element | „Not placed in the structure yet.“ | Show |
| Unbekanntes Feld | Note | das Objekt | „The field “legacyNote” is unknown to this version. It is kept unchanged.“ | Show |

### 15.5 Rückmeldung nach Undo und Redo

1. Vor dem Ausführen sagt die Anwendung, was zurückgenommen würde: im Tooltip der Knöpfe und im Menü steht „Undo: Rename element“ und „Redo: Rename element“ (Texte je Befehl in Abschnitt 17.6).
2. Nach dem Ausführen erscheint eine Meldung: „Undid: Rename element“ oder „Redid: Rename element“, ohne Aktion.
3. Betraf der Schritt etwas, das in der aktiven Ansicht nicht zu sehen ist, wählt die Anwendung das betroffene Objekt aus, wechselt aber nicht von selbst die Ansicht.
4. Wird Undo oder Redo abgelehnt, sagt die Meldung den Grund (Abschnitt 15.3).
5. Eine Meldung mit „Undo“ nach einer Aktion nimmt genau diese Aktion zurück, auch wenn danach anderes geschah, solange der Befehl das erlaubt; sonst wird sie abgelehnt wie oben.

## 16. Bewegung

<!-- ERZEUGT:bewegung START -->
| Name | Bedeutung | Wert |
| --- | --- | --- |
| `motion.duration.fast` | Wechsel der Farbe beim Darüberfahren und Drücken | 80 ms |
| `motion.duration.normal` | Menü, Popover, Auf- und Zuklappen eines Abschnitts | 140 ms |
| `motion.duration.slow` | Dialog, Ein- und Ausklappen einer Leiste | 220 ms |
| `motion.duration.spin` | Eine Umdrehung des Wartezeichens | 800 ms |
| `motion.duration.toast` | So lange bleibt eine Meldung stehen, die von selbst verschwindet | 6000 ms |
| `motion.easing.standard` | Alles, was erscheint oder sich öffnet | cubic-bezier(0.2, 0, 0, 1) |
| `motion.easing.exit` | Alles, was verschwindet | cubic-bezier(0.4, 0, 1, 1) |
| `motion.delay.tooltip` | So lange ruht der Zeiger, bevor ein Tooltip erscheint | 500 ms |
| `motion.delay.waiting` | So lange wartet die Anwendung, bevor sie ein Wartezeichen zeigt. Kürzere Vorgänge zeigen nichts | 1000 ms |
<!-- ERZEUGT:bewegung ENDE -->

**Wo sich etwas bewegt:**

| Was | Wie | Dauer |
| --- | --- | --- |
| Farbe unter dem Zeiger, beim Drücken, bei Fokus | Farbwechsel | `motion.duration.fast` |
| Menü, Popover, Tooltip, Befehlspalette, Objektauswahl erscheinen | nur die Deckkraft, von 0 auf 1; kein Gleiten, kein Wachsen | `motion.duration.normal`, `motion.easing.standard` |
| Dieselben verschwinden | Deckkraft | `motion.duration.fast`, `motion.easing.exit` |
| Dialog und Abdunklung | Deckkraft | `motion.duration.slow` |
| Meldung erscheint und verschwindet | Deckkraft | `motion.duration.normal`; sie bleibt `motion.duration.toast` |
| Abschnitt auf- und zuklappen | Höhe | `motion.duration.normal` |
| Leiste ein- und ausklappen | Breite oder Höhe | `motion.duration.slow` |
| Wartezeichen | dreht sich | `motion.duration.spin` je Umdrehung |
| Ausschnitt des Graphen springt zu einem Objekt | gleitet | `motion.duration.slow` |

**Schließen, während etwas noch erscheint:** Die Fläche blendet von der Deckkraft aus, die sie gerade hat, mit Dauer und Kurve des Verschwindens. Sie springt nicht erst auf volle Deckkraft und verschwindet nicht ohne Ausblenden.

**Wo sich nie etwas bewegt:** im Systemgraph (Auf- und Zuklappen, Linien, Kästen; Ausnahme siehe oben); in Tabellen und im Baum (Zeilen erscheinen und verschwinden sofort, auch beim Sortieren und Filtern); beim Wechsel eines Reiters oder einer Ansicht; Text. Es gibt kein Federn, kein Nachschwingen, kein Pulsieren, kein Schimmern, kein Anheben unter dem Zeiger und keine Bewegung, die auf sich aufmerksam machen soll. Bewegung erklärt nur, woher etwas kommt.

**„Bewegung reduzieren“** (Einstellung des Betriebssystems, `prefers-reduced-motion`): Alle Dauern außer dem Farbwechsel werden 0; was erschien, ist sofort da. Der Ausschnitt des Graphen springt. Das Wartezeichen steht still; das Wort daneben sagt weiter, dass gewartet wird. Die Meldung bleibt gleich lang stehen.

## 17. Englische Bezeichnungen

Die Oberfläche ist englisch. Jeder Text steht in `packages/texts`; welchen Schlüssel er dort bekommt, entscheidet der Bau. Die Bezeichner in den Dateien stehen fest (`docs/architecture/01-datenschema.md`); hier stehen nur die angezeigten Texte.

### 17.1 Schreibregeln

1. **Sprache:** amerikanisches Englisch.
2. **Groß und klein:** Nur das erste Wort und Eigennamen beginnen groß („Save checkpoint“, „New element“, „Project settings“), überall: Schaltflächen, Menüs, Überschriften, Spalten, Reiter. Namen von Objekttypen stehen im Satz klein („Delete element“, „3 elements“). Ausnahmen: die Einträge, die das Betriebssystem stellt; Namen, die der Nutzer oder das Projekt vergeben hat (Titel, Namen der Phasen); und die Lesart einer Beziehung auf einer Linie im Graph, die klein steht („runs on“, „satisfies“).
3. **Punkt:** Kein Punkt am Ende von Schaltflächen, Menüpunkten, Überschriften, Beschriftungen, Tooltips und Zellen. Ganze Sätze (Meldungen, Hinweise, Befunde, der Satz im leeren Zustand) enden mit Punkt. Kein Ausrufezeichen. Ein Fragezeichen nur im Titel eines Dialogs, der fragt.
4. **Auslassungspunkte:** das eine Zeichen „…“. Es steht nur für etwas, das gerade läuft („Saving…“, „Arranging…“), und in gekürztem Text. Nicht an Schaltflächen oder Menüpunkten, die einen Dialog öffnen.
5. **Anführungszeichen und Apostroph:** typografisch. Namen, die der Nutzer vergeben hat, stehen in „“ ”“ („Delete “Mainboard”?“). Der Apostroph ist „’“ („Can’t open“). Auch der Name eines Felds steht in einem Satz in Anführungszeichen („The field “Quantity” …“). Kennungen stehen ohne.
6. **Anrede und Ton:** knapp und sachlich. Die Anwendung nennt sich beim Namen („Platform“), nie „we“ oder „I“. „You“ nur, wo es ohne nicht geht. Kein „please“, kein „sorry“, kein „oops“, kein Scherz. Verkürzungen wie „can’t“ sind erlaubt.
7. **Meldungen:** zuerst, was geschehen ist, dann, was der Nutzer tun kann. Ein oder zwei Sätze. Das betroffene Objekt wird genannt. Keine Schuld, keine Fehlernummer; Einzelheiten stehen in der Diagnosedatei.
8. **Schaltflächen** nennen die Aktion mit Verb und Gegenstand („Delete element“, „Create project“, „Restore backup“). Nie „OK“, „Yes“, „No“. Abbrechen heißt immer „Cancel“; nur schließen heißt „Close“; ein Hinweisband schließen heißt „Dismiss“.
9. **Ein Wort je Sache.** Es gelten die Tabellen unten; Synonyme gibt es nicht. Besonders: „Delete“ für alles, was danach im Projekt nicht mehr da ist (Objekt, Verknüpfung, Ansicht). „Remove“ für etwas, das nur aus einer Liste genommen wird und bestehen bleibt (ein Projekt aus der Liste, ein Filter, ein Wert aus einer Mehrfachauswahl). „Create“ und „New“: Der Eintrag zum Anlegen heißt „New element“, die ausführende Schaltfläche im Dialog „Create project“. „Add“ für etwas, das zu einem Objekt hinzukommt (eine Verknüpfung, eine Notiz, ein Filter).
10. **Zahlen:** immer Ziffern („3 elements“). Einzahl und Mehrzahl stimmen („1 element“, „2 elements“); die Textsammlung hat beide Formen. Dezimalzeichen ist der Punkt („57.4“), Tausender mit Komma („5,000“). Bei der Eingabe gelten Komma und Punkt beide als Dezimalzeichen. Eine Eingabe, die wie eine Tausenderzahl aussieht, ist nicht eindeutig und wird abgelehnt: ein bis drei Ziffern, die nicht mit 0 beginnen, dann ein- oder mehrmals dasselbe Zeichen (Komma oder Punkt) und genau drei Ziffern („5,000“, „5.000“, „1.250.000“). Der Satz am Feld sagt, was man stattdessen tippt („Enter 5000 or 5.0. “5.000” can be read both ways.“; bei mehr als einem Trennzeichen nur die ganze Zahl). „5.5“, „0.125“, „5.0000“ und „5000“ gelten wie getippt. Zahlen, die der Nutzer in einen Text geschrieben hat, bleiben, wie sie sind.
11. **Einheiten:** Leerzeichen zwischen Zahl und Einheit, auch vor dem Prozentzeichen („150 g“, „3.3 V“, „100 %“). Mal ist „×“ („×2“, „57.4 × 101.1 mm“), Minus ist „−“.
12. **Datum und Zeit:** `2026-12-19` und `2026-12-19 14:05`, Ortszeit, 24 Stunden.
13. **Kennungen:** in Festbreitenschrift, mit Bindestrich: `EL-003`. Ein Objekt wird als Kennung und Titel genannt. Zwischen zwei Enden steht ein Halbgeviertstrich mit Leerzeichen („Mainboard – Faceplate“).
14. **Platzhalter** in einem leeren Feld sagen, was man eintragen kann („Add description“), und sind nie die einzige Beschriftung.
15. **Tooltips** nennen die Aktion und ihr Kürzel, keinen Satz.
16. **Kürzel:** Schreibweise je System nach Abschnitt 2.5.

### 17.2 Bereiche und Ansichten

| Deutsch im Konzept | Englisch in der Oberfläche | Ansichten darin | Für |
| --- | --- | --- | --- |
| Liste der Projekte | Projects | – | v0.1a |
| Portfolio | Portfolio (ersetzt dann „Projects“) | – | v0.1c |
| Dashboard | Dashboard | – | v0.3 |
| System | System | System graph, Structure, Elements, Functions, Interfaces | v0.1a |
| Engineering | Engineering | Requirements | v0.1a |
| Planung | Planning | – | v0.3 |
| Dateien | Files | – | v0.1b |
| Verlauf | History | Notes | v0.1a |
| Projekteinstellungen | Project settings | – | v0.1a |
| App-Einstellungen | Settings | – | v0.1a |
| Rechte Leiste | Inspector; ab v0.6 dazu Assistant | – | v0.1a |
| Prüfleiste | Review | – | v0.1a |

Vorgaben für Namen, die die Anwendung selbst vergibt: Die erste Graph-Ansicht eines Projekts heißt „Overview“. Die erste Ansicht einer Tabelle heißt „All elements“, „All functions“, „All interfaces“, „All requirements“, „All notes“. Eine neue Ansicht heißt „New view“, eine neue Schnittstelle „New interface“; beides ist sofort zum Überschreiben markiert.

### 17.3 Objekttypen

| Deutsch im Konzept | Bezeichner in den Dateien | Englisch, Einzahl | Englisch, Mehrzahl | Kürzel | Für |
| --- | --- | --- | --- | --- | --- |
| Projekt | `project` | Project | Projects | – | v0.1a |
| Element | `element` | Element | Elements | EL | v0.1a |
| Funktion | `function` | Function | Functions | FN | v0.1a |
| Interface | `interface` | Interface | Interfaces | IF | v0.1a |
| Anforderung | `requirement` | Requirement | Requirements | REQ | v0.1a |
| Notiz | `note` | Note | Notes | – | v0.1a |
| Ansicht | `view` | View | Views | – | v0.1a |
| Variante | `variant` | Variant | Variants | – | v0.4 |
| Artefakt | `artifact` | File | Files | – | v0.1b |
| Testfall | `test-case` | Test case | Test cases | – | v0.2 |
| Testlauf | `test-run` | Test run | Test runs | – | v0.2 |
| Aufgabe | `task` | Task | Tasks | – | v0.3 |
| Meilenstein | `milestone` | Milestone | Milestones | – | v0.3 |
| Review | `review` | Phase review | Phase reviews | – | v0.3 |
| Issue | `issue` | Issue | Issues | – | v0.3 |
| Risiko | `risk` | Risk | Risks | – | v0.3 |
| Entscheidung | `decision` | Decision | Decisions | – | v0.3 |
| Logeintrag | `log-entry` | Log entry | Log entries | – | v0.3 |
| Teil (Kleinteil) | `part` | Part | Parts | – | v0.3 |
| Baseline | `baseline` | Baseline | Baselines | – | v0.4 |

Für mehrere Objekte verschiedener Typen: „object“, „objects“. Kürzel späterer Typen legt die Architektur fest.

### 17.4 Felder und Auswahlwerte der Stufe v0.1a

Die Reihenfolge der Zeilen je Typ ist die Reihenfolge der Felder im Inspector.

| Wo | Bezeichner | Englischer Text | Auswahlwerte: Bezeichner → Text |
| --- | --- | --- | --- |
| alle Objekte | `key` | Key | |
| alle Objekte | `title` | Title | |
| alle Objekte | `type` | Type | die Namen aus 17.3 |
| alle mit Statusliste | `status` | Status | Anforderung: `draft` → Draft, `approved` → Approved |
| alle Objekte | `description` | Description | |
| alle Objekte | `variants` | Variants (Bedienung ab v0.4) | |
| alle Objekte | `origin` | Origin (Bedienung ab v0.5) | |
| Element | `props.label` | Label | frei; Vorschläge: System, Subsystem, Assembly, Component, Firmware |
| Element | `props.disciplines` | Disciplines | `electronics` → Electronics, `mechanical` → Mechanical, `software` → Software |
| Element | `props.phase` | Phase | die Namen der Phasen des Projekts. Vorgabe beim Anlegen: Ideation, Concept, Preliminary Design, Detailed Design, Implementation, Integration, Verification & Validation, Release, Maintenance |
| Element | `props.quantity` | Quantity (Kopf einer schmalen Spalte: Qty) | |
| Element | `props.manufacturer` | Manufacturer | |
| Element | `props.model` | Model | |
| Element | `props.partNumber` | Part number | |
| Element | `props.metrics.mass` | Mass | Einheiten: g, kg, mg |
| Element | `props.metrics.power` | Power | Einheiten: W, mW |
| Element | `props.metrics.cost` | Cost | Einheit: die Währung des Projekts, etwa EUR |
| Element | `props.metrics` | Metrics (Name der Gruppe, etwa in der Wahl der Spalten) | |
| Element, Kenngröße | `basis: total` | Total value (Schalter unter dem Feld); gelesen steht hinter dem Wert das Etikett „Total“ | |
| Interface | `props.kind` | Kind | `data` → Data, `electrical` → Electrical, `power` → Power, `mechanical` → Mechanical |
| Interface | `props.spec` | Spec | |
| Ende eines Interface | `port` | Port | |
| Ende eines Interface | `role` | Role | frei; Vorschläge: source, sink, controller, peripheral, host, device |
| Anforderung | `props.kind` | Kind | `goal` → Goal, `functional` → Functional, `performance` → Performance, `constraint` → Constraint |
| Anforderung | `props.priority` | Priority | `must` → Must, `should` → Should, `could` → Could |
| Anforderung | `props.verification` | Verification | `test` → Test, `analysis` → Analysis, `inspection` → Inspection, `demonstration` → Demonstration |
| Anforderung | `props.rationale` | Rationale | |
| Notiz | `props.date` | Date | |
| Notiz | `description` | Text | |
| Ansicht | `title` | Name | |
| Ansicht | `props.kind` | Kind | `graph` → Graph, `table` → Table |
| Graph-Ansicht | `props.layers` | Layers | `functions` → Functions, `requirements` → Requirements |
| Graph-Ansicht | `props.scope` | Scope | |
| Graph-Ansicht | `props.nodes` | Positions (erscheint nur im Text eines Befunds) | |
| Graph-Ansicht | `props.relations`, `props.disciplines` | Filter: Relations, Disciplines | die Namen aus 17.5 und oben |
| Tabellen-Ansicht | `props.columns` | Columns | |
| Tabellen-Ansicht | `props.target` | Object type | die Namen aus 17.3 |
| Tabellen-Ansicht | `props.sort` | Sort | `asc` → Ascending, `desc` → Descending |
| Tabellen-Ansicht | `props.filter` | Filter; im Formular: Field, Condition, Value | `eq` → is, `ne` → is not, `contains` → contains, `empty` → is empty, `not-empty` → is not empty |
| Tabellen-Ansicht | `props.group` | Group | |
| Projekt | `title` | Name | |
| Projekt | `description` | Description | |
| Projekt | `modules` | Modules | `architecture` → Architecture (mit dem Zusatz „always on“), `requirements` → Requirements; seit v0.1b `resources` → Resources (mit dem Zusatz „always on“) |
| Liste der Projekte | – | Name, Last opened, Objects | |
| Einstellungen | – | Appearance; Theme; Interface size | System, Light, Dark |
| Leerer Wert einer Auswahl | – | None | |
| Verknüpfung im Inspector | – | From, To | |
| Sicherungskopie, Anlass | `daily`, `migration`, `restore` | Daily backup; Before the update to format version 2; Before restoring a backup | |
| Einstellungen des Projekts | – | General; Modules | |
| Verschiedene Werte bei mehreren Objekten | – | Mixed values | |

Der leere Wert im Inspector heißt „Add“ plus der Name des Felds in Kleinbuchstaben: „Add description“, „Add manufacturer“, „Add mass“. Eine leere Auswahl in einem Formular (Dialog, Popover) zeigt als Platzhalter „Choose“ plus den Namen des Felds: „Choose priority“.

### 17.5 Beziehungen

| Deutsch im Konzept | Bezeichner | Vorwärts gelesen | Rückwärts gelesen | Für |
| --- | --- | --- | --- | --- |
| enthält | `contains` | Contains | Part of | v0.1a |
| realisiert | `realizes` | Realizes | Realized by | v0.1a |
| verbindet | `connects` | Connects | Interfaces | v0.1a |
| läuft auf | `runs-on` | Runs on | Hosts | v0.1a |
| erfüllt | `satisfies` | Satisfies | Satisfied by | v0.1a |
| abgeleitet von | `derives-from` | Derived from | Refined by | v0.1a |
| hängt ab von | `depends-on` | Depends on | Required by | v0.1a |
| bezieht sich auf | `relates-to` | Relates to | Relates to | v0.1a |
| betrifft | `concerns` | About | Notes | v0.1a |
| verifiziert | `verifies` | Verifies | Verified by | v0.2 |
| Durchführung von | `run-of` | Run of | Test runs | v0.2 |
| hat Datei | `has-file` | Files | Used by | v0.1b |
| verwendet | `uses` | Uses | Used in | v0.3 |
| ersetzt | `supersedes` | Replaces | Replaced by | v0.3 |

Die Lesart ist die Überschrift der Gruppe im Inspector und der Eintrag im Menü beim Verbinden. Am Objekt, von dem die Verknüpfung ausgeht, steht die Lesart vorwärts, am Ziel die Lesart rückwärts. Die Architektur nennt als Lesarten zum Teil andere Wörter („has interface“, „concerns“, „has note“); für die Oberfläche gelten die Texte dieser Tabelle. Notizen zu einem Objekt stehen im Abschnitt „Notes“, nicht unter „Links“.

### 17.6 Aktionen und der Text je Befehl

**Aktionen** in Menü, Kontextmenü, Kopfzeilen und Befehlspalette:

| Aktion | Englischer Text | Wo |
| --- | --- | --- |
| Öffnen, Verknüpfen, Im Graph zeigen | Open; Link to; Show in graph | Kontextmenü, Menü |
| Umbenennen, Kennung kopieren, Löschen | Rename; Copy key; Delete | Kontextmenü, Menü |
| Anlegen | New element; New function; New interface; New requirement; New note; New view; New project; im Popover für eine neue Ansicht: Create view | Befehlspalette (Gruppe „Create“: New element, New function, New requirement, New note), Kopfzeile, letzte Zeile der Tabelle, Menü |
| Anforderung ableiten | Derive requirement | Kontextmenü einer Anforderung |
| Rückgängig, Wiederholen | Undo; Redo (mit Zusatz: „Undo: Rename element“) | obere Leiste, Menü |
| Projekt | Create project; Switch project; Close project; Project settings; Remove project; Restore backup; Show in Finder / Show in File Explorer | Projektliste, Menü am Projektnamen |
| Graph | Layers; Filter; Arrange; Arrange graph (im Menü); Keep arrangement; Revert; Zoom in; Zoom out; Actual size; Zoom to fit; Zoom to selection; Collapse; Expand; Expand both; Tooltip am Kreuz einer Filter-Marke: Remove filter | Kopfzeile, Menü, Popover |
| Tabelle | Add filter; Clear filter; Group; Columns; Rename; Delete view | Kopfzeile |
| Inspector | Add link (Tooltip am Pluszeichen); Write a note (Platzhalter); Add note; Replace; Clear; Show 2 more; Delete link | Abschnitte |
| Fenster | Navigation; Inspector; Review (im Menü); als Tooltip der Knöpfe: Hide navigation / Show navigation, Hide inspector / Show inspector, Hide the list / Show the list (Prüfleiste), Show both / Show one at a time (rechte Leiste teilen), Menu (Windows), Close tab, More actions; Settings; Next tab; Previous tab; Close tab; Next pane; Previous pane; n more | Menü, Reiter |
| Prüfleiste und Bänder | Show; Show details; Dismiss; Try again; Save diagnostics file | Befund, Hinweisband |
| Dialog | Cancel; Close; und die ausführende Schaltfläche mit ihrer Aktion | Dialog |
| Suche | Search or run a command; Go to; Create; Commands; Find in view (Menü); Find in graph; Find in this table | Befehlspalette |

**Text je Befehl** für „Undo: …“, „Redo: …“, „Undid: …“ und „Redid: …“. Die Befehle stehen in `docs/architecture/02-befehle.md`, Abschnitt 7. Wo die Oberfläche eine genauere Fassung kennt, nimmt sie diese; sonst die erste.

| Befehl | Text | Genauere Fassungen |
| --- | --- | --- |
| `project.update` | Edit project | Rename project (wenn der Name geändert wurde) |
| `project.setModules` | Change modules | |
| `object.create` | Create ‹Typ›: Create function, Create requirement, Create view | |
| `object.update` | Edit ‹Typ›: Edit element | Rename ‹Typ› (nur der Titel); Change status (nur der Status); Edit view (jede Änderung an Spalten, Filter, Sortierung, Gruppe, Ebenen) |
| `object.delete` | Delete ‹Typ› | bei mehreren: Delete 3 requirements; bei verschiedenen Typen: Delete 3 objects |
| `link.create` | Create link | |
| `link.update` | Edit link | |
| `link.delete` | Delete link | bei mehreren: Delete 3 links |
| `view.setNodes` | Move in graph | Collapse subsystem; Expand subsystem; Resize box; Arrange graph (nach „Keep arrangement“) |
| `note.create` | Create note | |
| `element.create` | Create element | |
| `element.move` | Move element | |
| `element.delete` | Delete element | |
| `interface.connect` | Connect elements | |
| `requirement.derive` | Derive requirement | |
| `artifact.register` (ab v0.1b) | Add file | bei mehreren, als `batch`: Add 14 files |
| `artifact.addReference` (ab v0.1b) | Add web link | |
| `artifact.updateReference` (ab v0.1b) | Edit web link | Rename web link (nur der Titel) |
| `artifact.relink` (ab v0.1b) | Move file | Rename file (nur der Name hat sich geändert) |
| `artifact.updateFromDisk` (ab v0.1b) | Update file | |
| `batch` | der Text, den der Auslöser mitgibt (`label`), etwa „Edit 3 elements“ bei einer Änderung an mehreren Objekten | ohne Angabe: Several changes |

**Meldung nach einer Aktion,** wo man das Ergebnis nicht ohnehin sieht: Vergangenheit, mit dem Namen, ganzer Satz: „Deleted “Faceplate” and 2 child elements.“, „Backup from 2026-12-18 restored.“, „Key copied.“

**Ablehnungen und Befunde an Dateien** (seit v0.1b; gebildet nach 15.3 und 17.1 im Bau von AP4a, von der Leitung am 01.01.2027 durchgesehen). Ein Name steht in Anführungszeichen, ein Ordner des Projekts nicht.

| Fall | Text |
| --- | --- |
| Die Datei liegt nicht unter dem Ordner der Dateien | The file must be in the files folder of the project. |
| Der Name ist in einer Zeichenform geschrieben, die nicht überall gleich gelesen wird | The name uses characters in a form that does not work on every computer. Rename the file or its folder. |
| Ein Ordner oder eine Datei ohne Namen | The path has a folder or a file without a name. |
| Der Name ist `.` oder `..` | The name “..” is not possible. Choose another one. |
| Ein Zeichen, das unter Windows nicht geht | The name “a:b.txt” has the character “:”, which does not work on Windows. Choose another one. |
| Leerraum am Anfang oder Ende | The name “ plan.pdf” starts or ends with a space. Choose another one. |
| Punkt am Ende | The name “plan.” ends with a period. Choose another one. |
| Unter Windows vergebener Name | The name “aux.h” is reserved on Windows. Choose another one. |
| Name zu lang | The name is too long. Choose a shorter one. |
| Adresse eines Verweises ohne `https://` oder `http://` | Enter an address that starts with https:// or http://. |
| Ein Feld, das nur die Anwendung setzt | The field “Path” can’t be changed here. |
| Eine Aktion für Dateien an einem Verweis, und umgekehrt | This works only with files. Choose a file. / This works only with web links. Choose a web link. |
| Befund: Pfad mit mehr als 150 Zeichen | The path of “‹Name›” has more than 150 characters. Some programs on Windows can’t open it. |
| Befund: fehlerhaftes Artefakt | This file has a field that is missing or does not fit. It is kept unchanged. |

**Ablehnungen des Dateidienstes und beim Verlegen der Projekte** (seit v0.1b; gebildet nach 15.3 und 17.1 im Bau von AP6a, vom Prüf-Agenten gegen 15.3 und 17.1 gelesen, von der Leitung am 02.01.2027 durchgesehen). Die Form ist „Can’t ‹Aktion›: ‹Grund›.“, dann, was der Nutzer tun kann; höchstens zwei Sätze; für Platte und Laufwerk steht immer „disk“. Ausgenommen sind die zwei Hinweise nach einem Abbruch durch den Nutzer und die zwei Sätze nach einem gelungenen Verlegen. Drei Sätze gelten für mehrere Aktionen und nennen deshalb eine allgemeine („Can’t use “‹Name›”: it is no longer in the files …“, „Can’t continue: …“, „Can’t change the projects: …“); wo ein Bildschirm die wirkliche Aktion kennt, bekommt sie mit AP7a oder AP7b einen eigenen Satz.

| Fall | Text |
| --- | --- |
| Anlegen, Öffnen oder Ändern der Liste, während die Projekte verlegt werden | Can’t change the projects: they are being moved. Try again when this is done. |
| Verlegen oder zurück zum üblichen Ordner, während ein Projekt geöffnet ist | Can’t change the projects folder: a project is open. Close it first. |
| Der Ordner der Projekte ist nicht da | Can’t find the projects folder: its disk may not be connected. Connect it, or use the usual folder again. |
| Verlegen: der gewählte Ordner ist nicht leer | Can’t move the projects: the folder is not empty. Choose an empty folder or a new one. |
| Verlegen: der gewählte Ordner liegt im bisherigen, umfasst ihn oder gehört der Anwendung | Can’t move the projects: the folder overlaps with the present one or belongs to Platform. Choose another one. |
| Verlegen: in den gewählten Ordner lässt sich nicht schreiben | Can’t move the projects: nothing can be written to this folder. Choose another one. |
| Verlegen: ein anderes Programm hat währenddessen Projektdateien geändert | Can’t move the projects: another program changed their files in the meantime. Close that program and try again. |
| Verlegen: die Kopie war nicht vollständig | Can’t move the projects: the copy was not complete. Try again. |
| Verlegen: die Dateien ließen sich nicht kopieren | Can’t move the projects: their files could not be copied. Check that both disks are connected and not full. |
| Verlegen: unerwarteter Fehler | Can’t move the projects: Platform ran into an unexpected error. Try again. |
| Verlegen vom Nutzer abgebrochen (ein Hinweis, keine Ablehnung) | Moving the projects was stopped. They stay where they were. |
| Verlegt, aber die alten Ordner liegen noch da, weil das System die Kopien nicht bestätigen konnte | The projects were moved, but the old folders are still there: the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself. |
| Verlegt, aber alte Ordner kamen nicht in den Papierkorb | The projects were moved, but some of the old folders could not go to the trash. Delete them yourself. |
| Der Dateidienst steht nicht bereit | Can’t use the files of the project: they are not available. Start Platform again. |
| Der Ordner der Dateien lässt sich nicht lesen | Can’t read the files of the project: their folder does not answer. Check that its disk is connected. |
| Eine Datei ließ sich nicht lesen oder schreiben | Can’t use the file: it could not be read or written. Check that its disk is connected. |
| Die Platte ist voll | Can’t save the files: the disk is full. Free some space and try again. |
| Das System erlaubt die Änderung nicht | Can’t change the files: the system does not allow it. Check who may write to the file and its folder. |
| Der Papierkorb nimmt die Datei nicht | Can’t move “‹Name›” to the trash: the system did not take it. Check that no other program uses it. |
| Das System findet keinen Weg, die Datei zu öffnen | Can’t open the file: the system found no way to open it. Show it in its folder instead. |
| Der Ordner der Datei lässt sich nicht zeigen | Can’t show the file: the system did not open the folder. Try again. |
| Der Pfad lässt sich nicht kopieren | Can’t copy the path: the system did not take it. Try again. |
| Der Dialog oder das Ziehen gibt die Auswahl nicht her | Can’t use what was chosen: the system did not hand it over. Try again. |
| Die Datei ist nicht mehr unter den Dateien des Projekts | Can’t use “‹Name›”: it is no longer in the files of the project. Choose another one. |
| Eine gewählte Datei von außen ist nicht mehr da | Can’t add “‹Name›”: it is no longer there. Choose the files again. |
| Die Auswahl ist verfallen oder verworfen | Can’t add the files: they are no longer selected. Choose them again. |
| Der Name ist am Ziel schon vergeben | Can’t use the name “‹Name›”: it is already taken there. Choose another name or folder. |
| Zwei Dateien tragen denselben Namen (nur Groß- und Kleinschreibung oder Zeichenform verschieden) | Can’t use “‹Name›”: two files have this name. Rename one of them outside Platform. |
| Ein Ordner soll in sich selbst (der Grund steckt in der Aktion, wie im Beispiel aus 15.3) | Can’t move “‹Name›” into itself. Choose another folder. |
| Ein neuer Name, den die Anwendung auslässt (Ausnahmeliste) | Can’t use the name “‹Name›”: Platform leaves out files and folders with such names. Choose another one. |
| Aufnehmen einer Datei, deren Name die Regeln für Pfade verletzt | Can’t add “‹Name›”: some systems don’t allow this name. Rename the file first. |
| Eine gewählte Datei von außen lässt sich nicht lesen | Can’t add “‹Name›”: it can’t be read. Check that no other program uses it. |
| Ein anderes Programm benutzt die Datei | Can’t change the file: another program is using it. Close it there and try again. |
| Die Datei wird noch geschrieben | Can’t add “‹Name›”: it is still being written. Try again in a moment. |
| Aufnehmen vom Nutzer abgebrochen (ein Hinweis, keine Ablehnung) | Adding the files was stopped. Nothing was added. |
| Die Dateien haben sich seit der Anzeige geändert (Rückfrage, Ersetzen) | Can’t continue: the files were changed in the meantime. Check them and choose again. |

Feld „Kind“ nennt außer den Werten aus 10.9 auch „Bundle“ und „Repository“; beide haben bis v0.5 und v0.4 keine Bedienung.

### 17.7 Begriffe

Die Begriffe aus der Tabelle „Begriffe in diesem Dokument“ des Konzepts und weitere, damit nicht jede Stufe ein anderes Wort wählt.

| Deutsch im Konzept | Englisch in der Oberfläche | Anmerkung | Für |
| --- | --- | --- | --- |
| Sichern (der Vorgang) | Save checkpoint | Schaltfläche und Menüpunkt | v0.1c |
| Checkpoint, Sicherungspunkt | Checkpoint | ein gesicherter Stand des Projekts | v0.1c |
| Baseline, Version | Baseline | ein benannter, eingefrorener Stand, etwa „Prototype 1“ | v0.4 |
| Release | Release | eine freigegebene Baseline | v0.4 |
| Fassung (einer Datei) | Version | ein gesicherter Stand einer einzelnen Datei | v0.1b |
| Sicherungskopie | Backup | die Kopie des Projekts auf dem Rechner | v0.1a |
| Prüfmarkierung | Review flag | Hinweis an einer Verknüpfung nach einer Änderung | v0.2 |
| Prüfliste, Prüfleiste | Review | die Leiste unten | v0.1a |
| Review (Freigabe einer Phase) | Phase review | damit es sich von der Leiste „Review“ unterscheidet | v0.3 |
| Befund | Finding | eine Zeile in der Leiste „Review“. Stufen: Problem, Warning, Note | v0.1a |
| Issue, Problem (das Objekt) | Issue | „Problem“ bleibt das Wort für die Stufe eines Befunds und den Zustand | v0.3 |
| Subsystem | Subsystem | ein Element mit Unterelementen; kein eigener Typ | v0.1a |
| Unterelement, übergeordnetes Element | Child element, parent element | | v0.1a |
| Gerät, Wurzelelement | Device; in Fehlertexten „root element“ | | v0.1a |
| Kleinteil | Part | | v0.3 |
| Artefakt | File | für Dateien; für Netzadressen „Link“, für Software „Repository“ | v0.1b |
| Inspector, rechte Leiste | Inspector | | v0.1a |
| KI-Fenster | Assistant | | v0.6 |
| Modul, Fachmodul | Module | | v0.1a |
| Variante | Variant | | v0.4 |
| Kenngröße | Metric | Mass, Power, Cost | v0.1a |
| Gesamtwert | Total value | | v0.1a |
| Fachgebiet | Discipline | | v0.1a |
| Etikett (eines Elements) | Label | | v0.1a |
| Ebene (im Graph) | Layer | | v0.1a |
| Ansicht | View | | v0.1a |
| Verknüpfung | Link | | v0.1a |
| Kennung, Kürzel | Key | | v0.1a |
| noch nicht eingeordnet | Not placed | | v0.1a |
| Diagnosedatei | Diagnostics file | | v0.1a |
| Papierkorb | Trash (Mac), Recycle Bin (Windows) | | v0.1a |

Die Texte der Zustände stehen in Abschnitt 13. Muster: `muster/07-zustaende.html#namen-bereiche`, `#namen-begriffe`, `#namen-typen`.

## 18. Lizenzen

Ausführlich in `docs/architecture/07-pakete.md`. Geprüft an der Quelle am 21.12.2026.

| Was | Paket und Version | Lizenz | Letzte Veröffentlichung | Was beiliegen muss |
| --- | --- | --- | --- | --- |
| Schrift IBM Plex Sans | `@ibm/plex-sans` 2.0.0 | SIL Open Font License 1.1 | 18.11.2026 | Lizenztext und Urheberhinweis („Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"“). Die Schriftdateien werden unverändert mitgeliefert |
| Schrift IBM Plex Mono | `@ibm/plex-mono` 2.5.0 | SIL Open Font License 1.1 | 11.06.2026 | wie oben |
| Symbole Carbon Icons | `@carbon/icons` 11.94.0 | Apache-2.0 | 16.12.2026 | Lizenztext und die Zeile „Carbon Icons, Copyright IBM Corp., Apache-2.0“. Veränderte Symbole werden als verändert gekennzeichnet |

## 19. Antworten auf die neun Fragen der Architektur

| Nr. | Frage | Antwort | Abschnitt |
| --- | --- | --- | --- |
| 1 | Wo App-Einstellungen und Projekteinstellungen sitzen | Projekteinstellungen im Menü am Projektnamen in der oberen Leiste, App-Einstellungen unten in der Navigation; beide öffnen als Reiter | 7.6 |
| 2 | Ob Inspector und KI-Fenster zugleich sichtbar sein können | Ja, auf Wunsch: zwei Reiter in der rechten Leiste, ein Knopf teilt sie (Inspector oben, Assistent unten) | 7.4 |
| 3 | Schnittstelle mit mehr als zwei Enden | ein gefüllter Punkt mit einer rechtwinkligen Linie je Ende; Kennung und Titel stehen daneben | 9.6 |
| 4 | „Noch nicht eingeordnet“, „von KI vorgeschlagen“, „importiert und schreibgeschützt“, „gilt nur für bestimmte Varianten“ ohne Farbe | Nicht eingeordnet: gestrichelter Rahmen, Raute mit Strich, Text „Not placed“. Die drei anderen: je ein eigenes kleines Zeichen in der zweiten Zeile des Kastens („AI“ im Rahmen; Dokument mit Pfeil und Schloss; Verzweigung), in Zeilen als Statusanzeige mit Wort | 9.2, 13 |
| 5 | Englische Namen der Bereiche in v0.1a | Projects, System, Engineering, History; dazu Project settings und Settings | 17.2 |
| 6 | Befunde in der Prüfleiste | eine Zeile je Befund: Zeichen und Wort der Stufe, Objekt-Verweis, ein Satz, eine Aktion. Zugeklappt Zähler je Stufe | 12 |
| 7 | Gehobene Linie | Doppellinie mit Zahl im Kästchen, auch bei nur einer Verknüpfung; ein Klick öffnet die Liste dahinter und bietet an, beide Subsysteme aufzuklappen | 9.5 |
| 8 | Kasten bei kleiner Zoomstufe | unter Zoom 0,5: Rahmen, Titel in großer Schrift, Zustand als breite Kante mit getönter Fläche; „in Ordnung“ ohne Farbe | 9.10 |
| 9 | Kopfzeile eines Subsystems | 28 hoch, getönt; Pfeil zum Zuklappen links, dann Kennung und Titel, rechts die Zahl der Unterelemente; die ganze Kopfzeile ist der Ziehgriff | 9.3 |

## 20. Verschoben

Was erst eine spätere Stufe festlegt. Sie leitet es aus den Regeln hier ab und zeigt es dem Nutzer in ihrer Skizze.

| Punkt | Was offen bleibt | Stufe |
| --- | --- | --- |
| Farben für Zeitachse und Kennzahlen im Dashboard (B18) | Farben für mehrere Reihen in einem Schaubild. Bis dahin gilt: keine neuen Farben; Grau und die vier Töne | v0.3 |
| Bildschirme Portfolio, Dashboard, Planung, Verlauf (F10) | ihr Aufbau; es gelten die Regeln aus Abschnitt 7.9. Der Bereich „Files“ steht seit v0.1b in Abschnitt 10.9 | v0.1c bis v0.3 |
| Weitere Bausteine (G24) | Baustein des Dashboards; Änderungsübersicht; Wahl bei einem Konflikt; Zelle der Traceability-Matrix; Nachricht und Vorschau im Assistenten. Farben, Zeichen und Wörter dafür stehen schon in Abschnitt 13 | v0.1b bis v0.6 |
| Auswirkungsmodus im Systemgraph (H18) | wie betroffene Kästen und Linien hervortreten. Vorgabe: wie die Suche im Graph (alles andere blass), dazu der Ton „attention“ | v0.2 |
| Prüfleiste: Prüfmarkierungen bestätigen, auch gesammelt; Probleme; Synchronisation (K3) | Aufbau der zusätzlichen Zeilen und der Sammelaktion | v0.1c, v0.2 |
| Umschalter der Variante in der oberen Leiste | Aussehen; der Platz neben dem Projektnamen ist frei gehalten | v0.4 |
| Bilder und Tabellen in Markdown | Darstellung im gelesenen Text | v0.1b |
| Kalender zum Anklicken am Feld für Datum und Zeitpunkt | Aussehen des Popovers; bis dahin Eingabe als Text | wenn gebraucht |
| Spalte für eine Beziehung in der Tabelle (im Muster „Interfaces“) | braucht zuerst einen Feldpfad der Architektur; die Zelle sieht aus wie „Verweis auf Objekte“ | wenn die Architektur ihn hat |
| Kürzel vom Nutzer umbelegen | ob und wie | offen, keine Stufe |
| Kontrastmodus am Bildschirm prüfen | in v0.1a gilt nur die Regel aus Abschnitt 3.5 | wenn gebraucht |
| Kürzel der Objekttypen späterer Stufen | legt die Architektur fest | je Stufe |

## 21. Verzeichnis der benannten Werte

Jeder Name mit Bedeutung und Wert. Quelle sind die Dateien in `docs/design/tokens/`.

<!-- ERZEUGT:verzeichnis START -->
**Rollen der Farben** (58 Namen, je ein Wert für Hell und Dunkel)

| Name | Bedeutung | Hell | Dunkel |
| --- | --- | --- | --- |
| `color.surface.window` | Obere Leiste, Navigation und die Zeile der Reiter | `#f3f4f6` | `#1f2226` |
| `color.surface.panel` | Rechte Leiste und Prüfleiste | `#f8f9fa` | `#1b1e21` |
| `color.surface.content` | Arbeitsfläche: Tabellen, Kopfzeile einer Ansicht, Eingabefelder | `#ffffff` | `#17191c` |
| `color.surface.canvas` | Zeichenfläche des Systemgraphen und Fläche eines Kastens | `#ffffff` | `#17191c` |
| `color.surface.header` | Kopf einer Tabelle, Kopfzeile eines Subsystems | `#f3f4f6` | `#1f2226` |
| `color.surface.raised` | Menü, Popover, Dialog, Befehlspalette, Meldung | `#ffffff` | `#272b30` |
| `color.surface.tooltip` | Tooltip | `#272b30` | `#e9ecef` |
| `color.surface.scrim` | Abdunklung hinter einem Dialog | `#0e1012`, 40 % deckend | `#000000`, 60 % deckend |
| `color.surface.disabled` | Fläche eines deaktivierten oder schreibgeschützten Felds | `#f3f4f6` | `#1f2226` |
| `color.text.default` | Normaler Text | `#17191c` | `#e9ecef` |
| `color.text.muted` | Zurückgenommener Text: Beschriftungen, Kennungen, Zusatzangaben | `#555c66` | `#a3aab3` |
| `color.text.disabled` | Text eines deaktivierten Bedienelements | `#a3aab3` | `#69717c` |
| `color.text.placeholder` | Platzhalter in einem leeren Feld | `#69717c` | `#868e99` |
| `color.text.on-accent` | Text auf der Akzentfarbe | `#ffffff` | `#111c33` |
| `color.text.on-tooltip` | Text im Tooltip | `#ffffff` | `#17191c` |
| `color.text.link` | Verweis und Aktion, die wie Text aussieht | `#1a4fb8` | `#a3c0ff` |
| `color.text.on-danger` | Text auf einer gefährlichen Schaltfläche | `#ffffff` | `#0e1012` |
| `color.border.subtle` | Trennlinie zwischen Zeilen und Abschnitten | `#dfe2e6` | `#2f343a` |
| `color.border.default` | Trennlinie zwischen den Zonen des Fensters, Rahmen von Menü und Dialog | `#c9ced5` | `#3b4149` |
| `color.border.control` | Rahmen eines Bedienelements. Mindestens 3 zu 1 gegen die Fläche | `#868e99` | `#868e99` |
| `color.border.strong` | Rahmen eines Kastens im Graph | `#69717c` | `#868e99` |
| `color.state.hover` | Fläche unter dem Zeiger | `#e9ecef` | `#2f343a` |
| `color.state.pressed` | Fläche beim Drücken | `#dfe2e6` | `#3b4149` |
| `color.state.selected` | Ausgewählt, im Bereich mit Fokus | `#e2eafb` | `#1d2d4d` |
| `color.state.selected-inactive` | Ausgewählt, im Bereich ohne Fokus | `#e9ecef` | `#2f343a` |
| `color.state.focus` | Fokusring | `#1f5cd1` | `#78a6ff` |
| `color.state.drop-target` | Fläche eines Ziels beim Ziehen. Dazu ein Rahmen in der Akzentfarbe | `#f0f5fe` | `#111c33` |
| `color.accent.default` | Die eine Akzentfarbe: Hauptaktion, Auswahl, aktiver Reiter | `#1f5cd1` | `#78a6ff` |
| `color.accent.hover` | Hauptaktion unter dem Zeiger | `#1a4fb8` | `#a3c0ff` |
| `color.accent.soft` | Getönte Fläche für Ausgewähltes und Eingeschaltetes | `#e2eafb` | `#1d2d4d` |
| `color.accent.pressed` | Hauptaktion beim Drücken | `#163f91` | `#c4d6f8` |
| `color.tone.positive.fg` | Zeichen und Text für „in Ordnung“ | `#1d7a45` | `#58c487` |
| `color.tone.positive.bg` | Getönte Fläche für „in Ordnung“ | `#e3f3e8` | `#17301f` |
| `color.tone.positive.border` | Kante für „in Ordnung“ | `#1d7a45` | `#58c487` |
| `color.tone.attention.fg` | Zeichen und Text für „zu prüfen“ und Warnung | `#935700` | `#f0b63a` |
| `color.tone.attention.bg` | Getönte Fläche für „zu prüfen“ und Warnung | `#fdf1d3` | `#3a2c0c` |
| `color.tone.attention.border` | Kante für „zu prüfen“ und Warnung | `#c28600` | `#f0b63a` |
| `color.tone.negative.fg` | Zeichen und Text für „Problem“ und Fehler | `#c4221b` | `#ff7068` |
| `color.tone.negative.bg` | Getönte Fläche für „Problem“ und Fehler | `#fce5e3` | `#40201d` |
| `color.tone.negative.border` | Kante für „Problem“ und Fehler | `#c4221b` | `#ff7068` |
| `color.tone.neutral.fg` | Zeichen und Text für Hinweise und alles ohne Wertung | `#555c66` | `#a3aab3` |
| `color.tone.neutral.bg` | Getönte Fläche ohne Wertung | `#e9ecef` | `#2f343a` |
| `color.tone.neutral.border` | Kante ohne Wertung | `#69717c` | `#868e99` |
| `color.graph.edge` | Linie im Systemgraph | `#474e57` | `#a3aab3` |
| `color.graph.grid-dot` | Rasterpunkt der Zeichenfläche | `#c9ced5` | `#3b4149` |
| `color.graph.marquee-fill` | Fläche des Auswahlrahmens im Graph | `#1f5cd1`, 12 % deckend | `#78a6ff`, 16 % deckend |
| `color.graph.layer-node` | Fläche eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | `#f3f4f6` | `#1f2226` |
| `color.window.control` | Platzhalter für die Fensterknöpfe in Mustern. In der Anwendung zeichnet sie das Betriebssystem | `#a3aab3` | `#69717c` |
| `color.danger.default` | Schaltfläche, die etwas löscht oder verwirft | `#c4221b` | `#ff7068` |
| `color.danger.hover` | Gefährliche Schaltfläche unter dem Zeiger und beim Drücken | `#a51b15` | `#ff9d97` |
| `color.scrollbar.thumb` | Griff des Rollbalkens | `#a3aab3` | `#69717c` |
| `color.scrollbar.thumb-hover` | Griff des Rollbalkens unter dem Zeiger | `#69717c` | `#868e99` |
| `color.change.added.fg` | Zeichen und Text für „hinzugefügt“ | `#1d7a45` | `#58c487` |
| `color.change.added.bg` | Fläche für „hinzugefügt“ | `#e3f3e8` | `#17301f` |
| `color.change.changed.fg` | Zeichen und Text für „geändert“ | `#935700` | `#f0b63a` |
| `color.change.changed.bg` | Fläche für „geändert“ | `#fdf1d3` | `#3a2c0c` |
| `color.change.removed.fg` | Zeichen und Text für „entfernt“ | `#c4221b` | `#ff7068` |
| `color.change.removed.bg` | Fläche für „entfernt“ | `#fce5e3` | `#40201d` |

**Werte, die in Hell und Dunkel gleich sind** (157 Namen)

| Name | Bedeutung | Wert |
| --- | --- | --- |
| `font.family.ui` | Schrift der Oberfläche. IBM Plex Sans wird mitgeliefert, der Rest ist Ersatz | IBM Plex Sans, Segoe UI, system-ui, sans-serif |
| `font.family.mono` | Festbreitenschrift für Kennungen und Code. IBM Plex Mono wird mitgeliefert | IBM Plex Mono, ui-monospace, Menlo, Consolas, monospace |
| `font.weight.regular` | Fließtext und Werte | 400 |
| `font.weight.medium` | Titel eines Objekts in einer Zeile, aktiver Reiter, Kopf einer Tabelle | 500 |
| `font.weight.semibold` | Überschriften und Titel | 600 |
| `font.size.min` | Kleinste erlaubte Schriftgröße. Nur für Zähler und Marken, nie für Fließtext | 11 px |
| `text.body` | Grundtext in Tabellen, Feldern, Listen und Menüs | IBM Plex Sans, 13 / 18, Gewicht 400 |
| `text.body-strong` | Hervorgehobener Grundtext, etwa der Name des Projekts | IBM Plex Sans, 13 / 18, Gewicht 600 |
| `text.small` | Kleiner Text: Zusatzangaben, Hinweise unter einem Feld, Beschriftung einer Linie im Graph | IBM Plex Sans, 12 / 16, Gewicht 400 |
| `text.label` | Beschriftung eines Felds | IBM Plex Sans, 12 / 16, Gewicht 400 |
| `text.table-header` | Kopf einer Tabellenspalte | IBM Plex Sans, 12 / 16, Gewicht 500 |
| `text.section-title` | Überschrift eines Abschnitts, etwa im Inspector | IBM Plex Sans, 13 / 18, Gewicht 600 |
| `text.object-title` | Titel des gewählten Objekts im Kopf des Inspectors | IBM Plex Sans, 16 / 22, Gewicht 600 |
| `text.dialog-title` | Titel eines Dialogs | IBM Plex Sans, 14 / 20, Gewicht 600 |
| `text.key` | Kennung eines Objekts, etwa EL-003 | IBM Plex Mono, 12 / 16, Gewicht 400 |
| `text.code` | Code und Wortlaut eines fehlerhaften Werts | IBM Plex Mono, 12 / 18, Gewicht 400 |
| `text.badge` | Zähler und Marken. Kleinste Schrift | IBM Plex Sans, 11 / 14, Gewicht 500 |
| `text.graph-lod-title` | Titel im Kasten bei kleiner Zoomstufe. Groß, damit er verkleinert lesbar bleibt | IBM Plex Sans, 22 / 24, Gewicht 600 |
| `space.1` | Abstand zwischen eng zusammengehörigen Teilen, etwa Symbol und Zahl | 2 px |
| `space.2` | Innenabstand kleiner Bausteine | 4 px |
| `space.3` | Abstand zwischen Symbol und Text | 6 px |
| `space.4` | Üblicher Innenabstand links und rechts | 8 px |
| `space.5` | Innenabstand von Leisten und Abschnitten | 12 px |
| `space.6` | Abstand zwischen Gruppen | 16 px |
| `space.7` | Abstand zwischen Abschnitten eines Dialogs | 24 px |
| `space.8` | Größter Abstand, etwa um einen leeren Zustand | 32 px |
| `size.control.sm` | Höhe eines kleinen Bedienelements in einer dichten Zeile | 22 px |
| `size.control.md` | Höhe eines Bedienelements: Schaltfläche, Eingabefeld, Auswahl | 26 px |
| `size.row.md` | Höhe einer Zeile in Listen: Navigation, Baum, Menü, Inspector, Befunde | 26 px |
| `size.table.row-height` | Höhe einer Tabellenzeile. Fest, damit lange Tabellen flüssig blättern | 26 px |
| `size.table.header-height` | Höhe des Tabellenkopfs | 28 px |
| `size.table.column-width` | Breite einer Spalte, wenn nichts gespeichert ist | 160 px |
| `size.table.column-min-width` | Kleinste Breite einer Spalte | 56 px |
| `size.table.column.key` | Breite der Spalte für die Kennung, wenn nichts gespeichert ist | 84 px |
| `size.table.column.title` | Breite der Spalte für den Titel, wenn nichts gespeichert ist | 240 px |
| `size.table.column.text` | Breite einer Spalte mit Text in einer Zeile, wenn nichts gespeichert ist | 128 px |
| `size.table.column.long-text` | Breite einer Spalte mit Markdown-Text, wenn nichts gespeichert ist | 240 px |
| `size.table.column.narrow` | Breite einer Spalte mit Ganzzahlen oder mit Ja und Nein, wenn nichts gespeichert ist | 56 px |
| `size.table.column.number` | Breite einer Spalte mit Zahlen, Größen mit Einheit oder Dateigrößen, wenn nichts gespeichert ist | 100 px |
| `size.table.column.choice` | Breite einer Spalte mit Auswahl, Bearbeitungsstand, anderem Zustand oder Phase, wenn nichts gespeichert ist | 120 px |
| `size.table.column.multi` | Breite einer Spalte mit Mehrfachauswahl, wenn nichts gespeichert ist | 176 px |
| `size.table.column.date` | Breite einer Spalte mit Datum, wenn nichts gespeichert ist | 96 px |
| `size.table.column.datetime` | Breite einer Spalte mit Zeitpunkt, wenn nichts gespeichert ist | 136 px |
| `size.table.column.reference` | Breite einer Spalte mit Verweisen auf Objekte, wenn nichts gespeichert ist | 176 px |
| `size.table.group-indent` | Einzug der Zeilen unter einer Gruppe | 24 px |
| `size.topbar.height` | Höhe der oberen Leiste | 40 px |
| `size.topbar.inset-mac` | Freier Platz links in der oberen Leiste für die Fensterknöpfe von macOS | 76 px |
| `size.topbar.inset-windows` | Freier Platz rechts in der oberen Leiste für die Fensterknöpfe von Windows | 138 px |
| `size.topbar.command-width` | Größte Breite des Felds „Suche und Befehle“ | 400 px |
| `size.tab.height` | Höhe eines Reiters der Arbeitsfläche | 32 px |
| `size.tab.min-width` | Kleinste Breite eines Reiters | 96 px |
| `size.tab.max-width` | Größte Breite eines Reiters | 220 px |
| `size.viewbar.height` | Höhe der Kopfzeile einer Ansicht | 36 px |
| `size.section.header-height` | Höhe des Kopfs eines Abschnitts | 28 px |
| `size.review.collapsed-height` | Höhe der zugeklappten Prüfleiste | 28 px |
| `size.review.default-height` | Höhe der aufgeklappten Prüfleiste, wenn nichts gespeichert ist | 156 px |
| `size.review.min-height` | Kleinste Höhe der aufgeklappten Prüfleiste | 96 px |
| `size.review.level-width` | Breite der Spalte mit Zeichen und Wort der Stufe in der Prüfleiste | 104 px |
| `size.review.ref-width` | Breite der Spalte mit dem Objekt-Verweis in der Prüfleiste | 240 px |
| `size.nav.width` | Breite der Navigation | 196 px |
| `size.nav.collapsed-width` | Breite der zugeklappten Navigation, nur Symbole | 44 px |
| `size.inspector.width` | Breite der rechten Leiste, wenn nichts gespeichert ist | 332 px |
| `size.inspector.min-width` | Kleinste Breite der rechten Leiste | 280 px |
| `size.inspector.max-width` | Größte Breite der rechten Leiste | 560 px |
| `size.inspector.label-width` | Breite der Beschriftung links neben einem Wert im Inspector | 108 px |
| `size.icon.md` | Größe eines Symbols. Symbole werden nie kleiner und nie in Zwischengrößen gezeichnet | 16 px |
| `size.icon.lg` | Größe eines Symbols in leeren Zuständen. Nur 16 und 32 ergeben Striche in ganzen Bildpunkten | 32 px |
| `size.hit-target.min` | Kleinste Klickfläche, in beiden Richtungen | 24 px |
| `size.window.min-width` | Kleinste Breite des Fensters | 1024 px |
| `size.window.min-height` | Kleinste Höhe des Fensters | 640 px |
| `size.window.default-width` | Breite des Fensters beim ersten Start | 1440 px |
| `size.window.default-height` | Höhe des Fensters beim ersten Start | 900 px |
| `size.dialog.width-sm` | Breite eines Bestätigungsdialogs | 400 px |
| `size.dialog.width-md` | Breite eines Dialogs mit Formular | 560 px |
| `size.handle.width` | Breite der Greiffläche zwischen zwei Leisten | 5 px |
| `size.menu.min-width` | Kleinste Breite eines Menüs | 200 px |
| `size.menu.max-width` | Größte Breite eines Menüs | 360 px |
| `size.switch.width` | Breite eines Schalters | 28 px |
| `size.switch.height` | Höhe eines Schalters | 16 px |
| `size.switch.thumb` | Kantenlänge des Griffs im Schalter | 10 px |
| `size.checkbox.size` | Kantenlänge eines Kontrollkästchens | 16 px |
| `size.tag.height` | Höhe eines Etiketts | 18 px |
| `size.field.min-height-multiline` | Kleinste Höhe eines mehrzeiligen Felds: drei Zeilen | 62 px |
| `size.field.unit-width` | Breite der Einheit an einem Feld für Größe mit Einheit | 64 px |
| `size.scrollbar.width` | Breite der Spur eines Rollbalkens | 10 px |
| `size.scrollbar.thumb` | Breite des Griffs im Rollbalken | 6 px |
| `size.scrollbar.thumb-min-length` | Kleinste Länge des Griffs | 24 px |
| `size.progress.height` | Höhe des Fortschrittsbalkens | 4 px |
| `size.popover.width` | Breite eines Popovers, wenn der Inhalt nichts anderes verlangt | 280 px |
| `size.banner.min-height` | Kleinste Höhe eines Hinweisbands | 32 px |
| `size.tree.indent` | Einzug je Ebene im Strukturbaum | 16 px |
| `size.editor.min-height` | Kleinste Höhe des Texteditors für Markdown: fünf Zeilen | 98 px |
| `size.palette.width` | Breite der Befehlspalette | 560 px |
| `size.palette.input-height` | Höhe der Eingabezeile der Befehlspalette | 40 px |
| `size.palette.max-list-height` | Größte Höhe der Liste: dreizehn Zeilen | 338 px |
| `size.toast.min-width` | Kleinste Breite einer Meldung | 280 px |
| `size.toast.max-width` | Größte Breite einer Meldung | 440 px |
| `size.board.card-width` | Breite einer Karte und einer Spalte im Board | 240 px |
| `size.board.column-gap` | Abstand zwischen zwei Spalten im Board | 12 px |
| `size.timeline.bar-height` | Höhe eines Balkens der Zeitachse | 18 px |
| `size.timeline.row-height` | Höhe einer Zeile der Zeitachse | 26 px |
| `size.timeline.milestone` | Kantenlänge der Raute eines Meilensteins | 12 px |
| `size.timeline.day-width` | Breite eines Tages bei der Vorgabe-Zoomstufe | 24 px |
| `size.workspace.min-width` | Kleinste Breite der Arbeitsfläche. Wird das Fenster schmaler, gibt zuerst die rechte Leiste Breite ab | 480 px |
| `size.form.max-width` | Größte Breite des Inhalts einer Einstellungs-Seite und eines Formulars in der Arbeitsfläche | 640 px |
| `radius.none` | Fenster, Leisten, Zeilen | 0 px |
| `radius.sm` | Bedienelemente, Kästen im Graph, Marken | 2 px |
| `radius.md` | Menü, Popover, Dialog, Meldung | 4 px |
| `border.width.thin` | Jede Linie und jeder Rahmen | 1 px |
| `border.width.thick` | Fokusring, Markierung des aktiven Reiters und der aktiven Zeile | 2 px |
| `shadow.menu` | Menü, Popover und Objektauswahl. Dazu immer ein Rahmen, weil der Schatten im Kontrastmodus entfällt | 0 4 12 0 `#0e1012`, 16 % deckend |
| `shadow.dialog` | Dialog, Befehlspalette und Meldung. Dazu immer ein Rahmen | 0 12 32 0 `#0e1012`, 24 % deckend |
| `z.base` | Inhalt | 0 |
| `z.sticky` | Feststehender Tabellenkopf | 10 |
| `z.panel` | Leisten und ihre Greifflächen | 20 |
| `z.popover` | Popover | 100 |
| `z.menu` | Menü und Kontextmenü | 110 |
| `z.dialog` | Dialog samt Abdunklung | 200 |
| `z.toast` | Meldung, die von selbst verschwindet | 300 |
| `z.tooltip` | Tooltip | 400 |
| `motion.duration.fast` | Wechsel der Farbe beim Darüberfahren und Drücken | 80 ms |
| `motion.duration.normal` | Menü, Popover, Auf- und Zuklappen eines Abschnitts | 140 ms |
| `motion.duration.slow` | Dialog, Ein- und Ausklappen einer Leiste | 220 ms |
| `motion.duration.spin` | Eine Umdrehung des Wartezeichens | 800 ms |
| `motion.duration.toast` | So lange bleibt eine Meldung stehen, die von selbst verschwindet | 6000 ms |
| `motion.easing.standard` | Alles, was erscheint oder sich öffnet | cubic-bezier(0.2, 0, 0, 1) |
| `motion.easing.exit` | Alles, was verschwindet | cubic-bezier(0.4, 0, 1, 1) |
| `motion.delay.tooltip` | So lange ruht der Zeiger, bevor ein Tooltip erscheint | 500 ms |
| `motion.delay.waiting` | So lange wartet die Anwendung, bevor sie ein Wartezeichen zeigt. Kürzere Vorgänge zeigen nichts | 1000 ms |
| `graph.node.width` | Breite eines Kastens, auch eines zugeklappten Subsystems | 180 px |
| `graph.node.height` | Höhe eines Kastens, auch eines zugeklappten Subsystems | 56 px |
| `graph.node.status-bar` | Breite der farbigen Kante links am Kasten bei „zu prüfen“ und „Problem“ | 4 px |
| `graph.node.stack-offset` | Versatz der zweiten Kontur an einem zugeklappten Subsystem | 4 px |
| `graph.node.layer-height` | Höhe eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | 26 px |
| `graph.node.layer-width` | Breite eines Knotens der Ebenen „Funktionen“ und „Anforderungen“ | 240 px |
| `graph.subsystem.header-height` | Höhe der Kopfzeile eines Subsystems | 28 px |
| `graph.subsystem.padding` | Abstand zwischen dem Rand eines Subsystems und seinen Unterelementen | 16 px |
| `graph.grid.step` | Schrittweite des Fangrasters | 8 px |
| `graph.grid.dot-gap` | Abstand der Rasterpunkte auf der Zeichenfläche | 16 px |
| `graph.lod.zoom-threshold` | Unterhalb dieser Zoomstufe zeigt ein Kasten nur Rahmen, Titel und Zustand | 0,5 |
| `graph.lod.status-bar` | Breite der farbigen Kante bei kleiner Zoomstufe | 10 px |
| `graph.junction.size` | Durchmesser eines Knotenpunkts | 9 px |
| `graph.edge.width` | Strichstärke einer Linie | 1 px |
| `graph.edge.width-power` | Strichstärke einer Linie der Art Energie | 3 px |
| `graph.edge.width-merged` | Außenbreite einer zusammengefassten Linie | 7 px |
| `graph.edge.width-merged-inner` | Breite des hellen Kerns einer zusammengefassten Linie | 5 px |
| `graph.edge.style.data` | Schnittstelle der Art Daten: durchgezogen, dünn | durchgezogen |
| `graph.edge.style.power` | Schnittstelle der Art Energie: durchgezogen, dick | durchgezogen |
| `graph.edge.style.electrical` | Schnittstelle der Art elektrisch: gestrichelt | Strich und Lücke: 7 3 |
| `graph.edge.style.mechanical` | Schnittstelle der Art mechanisch: Strich-Punkt | Strich und Lücke: 11 3 2 3 |
| `graph.edge.style.relation` | Jede andere Beziehung: gepunktet, mit Pfeil | Strich und Lücke: 2 3 |
| `graph.edge.style.connecting` | Linie, die beim Verbinden am Zeiger hängt: gestrichelt, in der Akzentfarbe | Strich und Lücke: 4 3 |
| `graph.edge.width-selected` | Strichstärke einer ausgewählten Linie | 2 px |
| `graph.edge.label-max-width` | Größte Breite der Beschriftung einer Linie; längerer Text wird gekürzt | 140 px |
| `graph.edge.clearance` | Kleinster Abstand einer Linie zu einem Kasten, den sie nicht verbindet | 8 px |
| `graph.handle.size` | Kantenlänge eines Anschlusspunkts | 7 px |
| `graph.search.dim-opacity` | Deckkraft der Knoten und Linien, die bei der Suche im Graph kein Treffer sind | 0,35 |

**Grundpalette** (43 Namen; nur die Rollen dürfen darauf verweisen, nie eine Komponente)

| Name | Wert |
| --- | --- |
| `color.palette.neutral.0` | `#ffffff` |
| `color.palette.neutral.50` | `#f8f9fa` |
| `color.palette.neutral.100` | `#f3f4f6` |
| `color.palette.neutral.150` | `#e9ecef` |
| `color.palette.neutral.200` | `#dfe2e6` |
| `color.palette.neutral.300` | `#c9ced5` |
| `color.palette.neutral.400` | `#a3aab3` |
| `color.palette.neutral.450` | `#868e99` |
| `color.palette.neutral.500` | `#69717c` |
| `color.palette.neutral.600` | `#555c66` |
| `color.palette.neutral.650` | `#474e57` |
| `color.palette.neutral.700` | `#3b4149` |
| `color.palette.neutral.750` | `#2f343a` |
| `color.palette.neutral.800` | `#272b30` |
| `color.palette.neutral.850` | `#1f2226` |
| `color.palette.neutral.900` | `#1b1e21` |
| `color.palette.neutral.950` | `#17191c` |
| `color.palette.neutral.1000` | `#0e1012` |
| `color.palette.blue.50` | `#f0f5fe` |
| `color.palette.blue.100` | `#e2eafb` |
| `color.palette.blue.200` | `#c4d6f8` |
| `color.palette.blue.300` | `#a3c0ff` |
| `color.palette.blue.400` | `#78a6ff` |
| `color.palette.blue.600` | `#1f5cd1` |
| `color.palette.blue.700` | `#1a4fb8` |
| `color.palette.blue.800` | `#163f91` |
| `color.palette.blue.900` | `#1d2d4d` |
| `color.palette.blue.950` | `#111c33` |
| `color.palette.green.100` | `#e3f3e8` |
| `color.palette.green.400` | `#58c487` |
| `color.palette.green.600` | `#1d7a45` |
| `color.palette.green.900` | `#17301f` |
| `color.palette.amber.100` | `#fdf1d3` |
| `color.palette.amber.400` | `#f0b63a` |
| `color.palette.amber.500` | `#c28600` |
| `color.palette.amber.700` | `#935700` |
| `color.palette.amber.900` | `#3a2c0c` |
| `color.palette.red.100` | `#fce5e3` |
| `color.palette.red.300` | `#ff9d97` |
| `color.palette.red.400` | `#ff7068` |
| `color.palette.red.600` | `#c4221b` |
| `color.palette.red.700` | `#a51b15` |
| `color.palette.red.900` | `#40201d` |
<!-- ERZEUGT:verzeichnis ENDE -->

## Hinweise für den Bau

Ergebnis der Prüfung gegen die aktuelle Dokumentation der Bausteine am 21.12.2026 (`@xyflow/react` 13.1.0, `electron` 45.8.2, `radix-ui` 1.9.1, `cmdk` 1.1.1, `react-resizable-panels` 4.27.6, `@tanstack/react-table` 9.3.3, `@tanstack/react-virtual` 3.15.4, CodeMirror 6). Das Design ist damit baubar. Was der Bau wissen muss:

| Nr. | Baustein | Hinweis | Quelle |
| --- | --- | --- | --- |
| 1 | Electron | Eigene Titelleiste: `titleBarStyle: 'hidden'`; am Mac `trafficLightPosition`; unter Windows `titleBarOverlay` mit `color`, `symbolColor`, `height`, zur Laufzeit `setTitleBarOverlay`. Farbe und Höhe der Fensterknöpfe lassen sich nur unter Windows setzen | https://www.electronjs.org/docs/latest/tutorial/custom-title-bar |
| 2 | Electron | Unter Windows gibt es mit eigener Titelleiste keine Menüleiste des Systems; auch `Alt` blendet sie nicht ein. Die Kürzel des Menüs bleiben wirksam. Deshalb der Menü-Knopf (Abschnitt 2.5) | Quelltext von Electron 45.8.2 |
| 3 | Electron | Ziehen des Fensters: `app-region: drag`; jedes Bedienelement darin `no-drag`; kein eigenes Kontextmenü auf ziehbaren Flächen | https://www.electronjs.org/docs/latest/tutorial/custom-window-interactions |
| 4 | Electron | Hell, Dunkel, System: `nativeTheme.themeSource`; Kontrast: `shouldUseHighContrastColors`, `inForcedColorsMode`. Fenster: `minWidth`, `minHeight`, `backgroundColor` (beim Start `color.surface.window`), Vergrößerung `webContents.setZoomFactor` | https://www.electronjs.org/docs/latest/api/native-theme |
| 5 | React Flow | Rechtwinklige Linien: Linienart `step`. Eigene Linien dürfen beliebiges SVG zeichnen (Doppellinie aus zwei Pfaden); Beschriftung und anklickbare Zahl über `EdgeLabelRenderer` mit `pointerEvents: 'all'` und der Klasse `nopan`; eigene Pfeilspitze über `markerEnd` | https://reactflow.dev/learn/customization/custom-edges |
| 6 | React Flow | Verschachtelung über `parentId`. Der eingebaute Gruppenknoten hat keine Anschlusspunkte: Das Subsystem ist ein eigener Knotentyp | https://reactflow.dev/learn/layouting/sub-flows |
| 7 | React Flow | Linien an einem Unterelement liegen von selbst über den Kästen; eine Linie zwischen zwei Kästen der obersten Ebene liegt darunter. Solchen Linien `zIndex` geben, damit keine Linie unter der Fläche eines Subsystems liegt | https://reactflow.dev/api-reference/types/edge |
| 8 | React Flow | Umhängen durch Hineinziehen ist nur als kostenpflichtiges Beispiel beschrieben; die Bausteine dafür sind frei. Selbst schreiben, wie im Versuch 1 | https://reactflow.dev/learn/layouting/sub-flows |
| 9 | React Flow | Feste Anschlussseiten (oben, rechts, unten, links, je Mitte). Frei wandernde Ansatzpunkte sind nur Beispielcode und nicht vorgesehen | https://reactflow.dev/learn/customization/handles |
| 10 | React Flow | Version 13: `useStore` ist entfernt; die Zoomstufe liest man mit `useViewportStore`. Die Stilregeln der Bibliothek liegen in der CSS-Ebene `xyflow`; eigene Regeln ohne Ebene gewinnen. Nötig ist nur `@xyflow/react/dist/base.css`; Farben über die Stellgrößen `--xy-…` | https://reactflow.dev/learn/customization/theming |
| 11 | React Flow | Punktraster: `Background` mit `variant` Dots, `gap`, `size`, `color`. Größe ziehen: `NodeResizer`. Auswahlrahmen: `selectionKeyCode`. Linie beim Verbinden: `connectionLineComponent` | https://reactflow.dev/api-reference/react-flow |
| 12 | React Flow | Verschieben ausgewählter Kästen mit den Pfeiltasten bringt die Bibliothek mit. Der Bau prüft, dass ein Schritt `graph.grid.step` ist und `⇧` vier Schritte | https://reactflow.dev/api-reference/react-flow |
| 13 | Radix | Kein eigenes Aussehen. Zustände als `data-state`, `data-disabled`, `data-highlighted`. Der Tooltip meldet `closed`, `delayed-open`, `instant-open`. Eine Auswahl mit Suche gibt es nicht: Die Objektauswahl wird aus cmdk oder aus Popover und Liste gebaut. Rollbalken: `ScrollArea` | https://www.radix-ui.com/primitives/docs/guides/styling |
| 14 | cmdk | Der markierte Eintrag trägt `data-selected="true"` | README des Pakets |
| 15 | react-resizable-panels | Version 4: `Group`, `Panel`, `Separator`; Zahlen sind Bildpunkte; gespeichert wird über `useDefaultLayout`; der Zustand der Grenze steht in `data-separator` (`inactive`, `hover`, `active`, `focus`) | README des Pakets |
| 16 | TanStack Table | Version 9: Jede Funktion wird einzeln angemeldet; Gruppieren, Aufklappen und Summen sind drei Funktionen | https://tanstack.com/table/latest/docs/overview |
| 17 | TanStack Virtual | Feste Zeilenhöhe ist der einfache, beschriebene Fall; „schneller“ ist nicht belegt und bleibt Empfehlung | https://tanstack.com/virtual/latest |
| 18 | CodeMirror | Thema über `EditorView.theme`; Farben als `var(--…)` funktionieren, sicher dokumentiert ist der Weg über Klassen | https://codemirror.net/examples/styling/ |
| 19 | Schrift | Eigene `@font-face`-Regeln ohne `local()`, sonst gewinnt eine auf dem Rechner installierte Fassung. Die Dateien aus `fonts/complete/woff2/` der Pakete von IBM unverändert nehmen; die Pakete von Fontsource sind Zuschnitte und kommen nicht in Frage. Beim Installieren `IBM_TELEMETRY_DISABLED=true` setzen | Inhalt der Pakete |
| 20 | Symbole | Für 16 die Zeichnung aus `svg/16` nehmen, wo es sie gibt, sonst `svg/32`. Nur über die Bedeutung aus `symbole.json` ansprechen. Version 12 von Carbon ist in Vorbereitung; Namen können sich dort ändern | Inhalt des Pakets |
| 21 | Musterseiten | Die Musterseiten laden die Schrift zum Ansehen aus dem Netz und zeigen Zustände über die Klassen `.is-hover`, `.is-pressed`, `.is-focus`. Beides gehört nicht in die Anwendung | `docs/design/muster/seite.css` |

Die Seite der Musterseiten neu bauen: `docs/design/STAND.md`, Abschnitt „So entstehen die Musterseiten“.
- **22.12.2026, L-46 (Klarstellung zu 8.10, Kontextmenü eines Objekts):** 8.10 sagt zweierlei: Ein gefährlicher Eintrag „steht als letzter Eintrag, nach einer Trennlinie“, und eine Ansicht darf „darunter“ eigene Gruppen ergänzen. Es gilt: „Delete“ bleibt der letzte Eintrag. Die Gruppen einer Ansicht stehen zwischen den gemeinsamen Einträgen und „Delete“: Open, Link to, Show in graph – Rename, Copy key – Einträge der Ansicht – Delete. Grund: Der gefährliche Eintrag steht in jedem Menü an derselben Stelle, wie im Muster. Gefunden in der Prüfung von AP11 (Befund 8).
- **22.12.2026, L-47 (Klarstellung zu 2.7, Regel 4, und 8.18):** Ein Eintrag aus einem Untermenü steht in der Befehlspalette mit dem Namen des Untermenüs davor („Theme: Dark“, „Interface size: 110 %“); das gilt als derselbe Name. Grund: „Dark“ allein sagt in einer flachen Liste nichts. Abgeleitet in AP11.
