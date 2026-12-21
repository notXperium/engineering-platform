# Was die Design-Runde festlegen muss

Stand: 20.12.2026. Vorbereitung für die Design-Sitzung. Diese Liste legt kein Aussehen fest. Sie sagt, **was** festgelegt werden muss, **warum**, **in welcher Form** und **für welche Baustufe**.

Gelesen wurden dafür das Konzept-Dokument (Revision 401, samt Schaubild „Fensteraufbau“) und dieses Repository nach Stufe 0 und nach der Prüfung vom 20.12.2026. Abkürzungen in den Tabellen:

- „Entsch. 39“: Zeile 39 der Tabelle „Entscheidungen“ im Konzept-Dokument.
- „L36“: Punkt L36 in `docs/freigabe.md`, Teil 3.
- „AP7“: Arbeitspaket 7 in `docs/plan/v0.1a.md`.
- „Frage 7“: Frage 7 in `docs/design.md`, Abschnitt „Was die Architektur vom Design braucht“.

## Kurz für den Nutzer

In der Design-Runde legst du mit der Sitzung fest, wie die Anwendung aussieht und sich anfühlt. Es entsteht kein fertiger Bildschirm, sondern ein Satz fester Regeln. Nach diesen Regeln bauen später alle Sitzungen.

**Was du entscheidest.** Du entscheidest nur, was du sehen und beurteilen kannst:

1. Welche Richtung dir gefällt. Die Sitzung zeigt dir drei deutlich verschiedene Richtungen am selben Bildschirm, hell und dunkel.
2. Ob dir die einzelnen Bausteine gefallen: Tabelle, Kasten und Linie im Systemgraph, Eingabefelder, Schaltflächen, Meldungen und so weiter. Die Sitzung zeigt sie dir in kleinen Gruppen.
3. Ein paar Fragen zur Anordnung, die das Konzept offen gelassen hat. Zum Beispiel: Wo sitzen die Einstellungen? Können die Angaben zum gewählten Objekt und das KI-Fenster gleichzeitig offen sein? Wie sieht eine zusammengefasste Linie im Systemgraph aus?
4. Die englischen Namen in der Oberfläche, etwa für die Bereiche der Navigation.

**Was die Sitzung selbst festlegt.** Alle Zahlen: genaue Abstände, Größen, Farbwerte, Zeiten. Du siehst sie an den Mustern und musst sie nicht einzeln prüfen.

**Was schon feststeht** und nicht neu aufgemacht wird: der Aufbau des Fensters, die Bedienung des Systemgraphen, dass es Hell und Dunkel gibt, dass die Oberfläche englisch ist, dass jeder Zustand auch ohne Farbe erkennbar sein muss, und die technischen Bausteine. Die vollständige Liste steht in Teil 1.

**Wie viel jetzt, wie viel später.** Genau festgelegt wird alles, was die erste Baustufe (v0.1a) braucht: Fenster, Systemgraph, Tabellen, Angaben zum Objekt, Suche. Für spätere Stufen (Dateien, Abgleich mit GitHub, Planung, Dashboard, KI) legt die Runde nur die Farben und Zeichen der Zustände fest, damit später alles zusammenpasst. Die Bildschirme dieser Stufen skizziert später die leitende Sitzung nach den Regeln und zeigt sie dir vor dem Bau.

**Wie viel Arbeit das ist.** Die Liste unten hat rund 170 Zeilen. Die meisten davon beantwortet die Sitzung selbst aus der Richtung, die du wählst. Für dich bleiben geschätzt 25 bis 35 Entscheidungen, fast alle an einem Bild.

## So ist die Liste zu lesen

Die Spalte **„Für“** sagt, wie genau ein Punkt jetzt festgelegt werden muss:

| Eintrag | Bedeutung |
| --- | --- |
| **v0.1a** | Wird in der ersten Baustufe gebaut. Braucht einen genauen benannten Wert oder eine genaue Regel und, wo es etwas zu sehen gibt, ein freigegebenes Muster |
| **Wert jetzt (vX)** | Wird erst in Stufe vX gebaut, gehört aber zum Grundgerüst, meist Farbe und Zeichen eines Zustands. Braucht jetzt den benannten Wert und einen Satz als Regel. Ein Muster nur, wo die Zeile es verlangt |
| **später (vX)** | Wird in dieser Runde nicht festgelegt. Die Runde trägt den Punkt in die Liste „Verschoben“ ein. Die leitende Sitzung der Stufe vX leitet ihn aus den Regeln ab und zeigt ihn dem Nutzer in der Skizze |

Die Spalte **„Form“** nennt, wie das Ergebnis vorliegen muss. Die Formen selbst (benannter Wert, Steckbrief, Zustands-Tabelle und so weiter) beschreibt `docs/design/form-des-ergebnisses.md`.

Die Spalte **„Steht schon fest“** nennt, was dazu entschieden ist. „Nichts“ heißt: Die Runde ist frei.

---

## Teil 1: Was schon feststeht

Diese Punkte stellt die Design-Runde nicht neu zur Wahl. Fällt ihr daran ein Widerspruch auf, meldet sie ihn dem Nutzer und ändert nichts.

### Entscheidungen des Nutzers und Festlegungen des Konzepts

| Nr. | Feststehend | Quelle |
| --- | --- | --- |
| V1 | Ein Fenster mit einer oberen Leiste und vier festen Zonen: Navigation links, Arbeitsfläche in der Mitte, rechte Leiste (Inspector), Prüfleiste. Navigation und Inspector sind einklappbar. Die Arbeitsfläche hält mehrere Ansichten als Reiter | Konzept, „UI-Konzept“, erster Absatz und Schaubild „Fensteraufbau“ |
| V2 | Im Schaubild steht in der oberen Leiste links der Projektname, in der Mitte ein Feld „Suche und Befehle“, rechts der Stand der Synchronisation. Die Prüfleiste liegt unter der Arbeitsfläche, zwischen Navigation und rechter Leiste | Schaubild „Fensteraufbau“. Das Schaubild zeigt die Zonen; die genaue Anordnung innerhalb einer Zone ist nicht als Entscheidung eingetragen |
| V3 | Sieben Bereiche der Navigation: Portfolio, Dashboard, System, Engineering, Planning, Files, History. Ein Bereich erscheint erst mit der Stufe, die ihn bringt. In v0.1a gibt es vier: eine Liste der Projekte auf dem Rechner, System, Engineering, History | Konzept, „Navigation“ und „Entwicklungsroadmap“; `docs/plan/v0.1a.md`, Abschnitt 2; L9, L10 |
| V4 | Das KI-Fenster teilt sich die rechte Leiste mit dem Inspector, als zwei Reiter, und ist in jedem Bereich erreichbar | Konzept, „KI-Fenster und Notizen“ |
| V5 | Einstellungen gibt es an zwei Orten: App-Einstellungen (Konto, Verbindungen) und Projekteinstellungen (Module, Phasen, Varianten, Software-Repositorys). Offen ist nur, wo sie im Fenster sitzen | Entsch. 37 |
| V6 | Jedes Objekt existiert genau einmal, sieht überall gleich aus und öffnet denselben Inspector | Entsch. 26; Konzept, „UI-Konzept“; `docs/architecture/03-module.md`, Abschnitt 3, Regel 3 |
| V7 | Jede Liste ist dieselbe Tabelle mit wählbaren Spalten, Filter, Gruppierung und speicherbarer Ansicht | Konzept, „Bedienregeln“; `03-module.md`, Abschnitt 3, Regel 3 |
| V8 | Das Kontextmenü bietet überall dieselben Aktionen: Öffnen, Verknüpfen, Im Graph zeigen, Aufgabe anlegen, Verlauf. In v0.1a die ersten drei | Konzept, „Bedienregeln“; AP11 |
| V9 | Alles ist per Tastatur erreichbar: Befehlspalette, Schnell-Anlegen, Wechsel zwischen den Bereichen | Konzept, „Bedienregeln“; AP11 |
| V10 | Der Titel ist das einzige Pflichtfeld. Unvollständiges ist kein Fehler, sondern ein Befund in der Prüfleiste | Konzept, „Bedienregeln“; `docs/architecture/02-befehle.md`, Abschnitt 4 |
| V11 | Systemgraph: Jedes Element ist ein Kasten. Ein Subsystem enthält Kästen und lässt sich auf- und zuklappen. Doppelklick auf die freie Fläche legt ein Element an. Hineinziehen macht ein Element zum Unterelement. Ziehen von Knoten zu Knoten verbindet, zur Wahl stehen nur erlaubte Beziehungen. Knoten sind frei verschiebbar, eine automatische Anordnung gibt es auf Knopfdruck, mehrere Ansichten lassen sich speichern. Ebenen sind einzeln einblendbar. Beziehungen lassen sich nach Typ filtern, der Graph ist durchsuchbar | Konzept, „Systemgraph“ (vom Nutzer bestätigt) |
| V12 | Systemgraph: Farben zeigen den Zustand eines Elements, genau drei: in Ordnung, zu prüfen, Problem. Ein zugeklapptes Subsystem zeigt den schlechtesten Zustand seiner Unterelemente | Konzept, „Systemgraph“; Entsch. 39 |
| V13 | Systemgraph: Liegt ein Ende einer Linie in einem zugeklappten Subsystem, zeichnet der Graph eine Linie zwischen den zwei Kästen, die nebeneinander im selben übergeordneten Kasten sitzen. Die Linie trägt eine Zahl. Welche Verknüpfungen dahinter liegen, zeigt ein Klick oder das Aufklappen | L36; Entsch. 58; `docs/architecture/01-datenschema.md`, Abschnitt 7.6; AP10, Vorgabe 4 |
| V14 | Systemgraph: Die Ansicht wird mit mittlerer Maustaste, Leertaste plus Ziehen oder Scrollen verschoben. Ein Subsystem wird an seiner Kopfzeile gezogen | L37; AP10, Vorgabe 6; Konzept, „Systemgraph“ |
| V15 | Systemgraph: Die automatische Anordnung ordnet nur, was sichtbar ist, und bricht nach einigen Sekunden mit einer Meldung ab | L38; AP10, Vorgabe 3; Konzept, „Systemgraph“ und „Technische Einschränkungen“, Zeile „Graph-Darstellung“ |
| V16 | Eine Schnittstelle mit zwei Enden ist eine Linie, mit mehr als zwei Enden ein Knotenpunkt | Entsch. 46 |
| V17 | Kleinteile einer Stückliste erscheinen nie als Kästen | Entsch. 24 |
| V18 | Ein Element, das außerhalb des Graphen entsteht, steht sofort im Graph, automatisch angeordnet und als „noch nicht eingeordnet“ markiert | Konzept, „Systemgraph“, letzter Absatz; AP9, Abnahmepunkt 3 |
| V19 | Die Zustände aus der Tabelle „Zustände, die sichtbar sein müssen“ müssen unterscheidbar sein, **auch ohne Farbe** | Konzept, „Zustände, die sichtbar sein müssen“ |
| V20 | Die Oberfläche ist englisch. Alle Texte liegen gesammelt an einer Stelle, damit eine Übersetzung später möglich ist | Entsch. 8; Konzept, „Festlegungen aus dem Gespräch“, Zeile „Sprache“ |
| V21 | Es gibt Hell und Dunkel | Konzept, Anhang, Zeile „Gestaltung“ |
| V22 | Professionelle technische Desktop-Oberfläche mit hoher Informationsdichte. Keine großen Karten, kein Marketing-Look, nichts Verspieltes | Konzept, Anhang, Zeile „Gestaltung“; Startanweisung der Design-Sitzung |
| V23 | Leisten lassen sich einklappen und in der Breite ändern, Ansichten als Reiter anordnen | Konzept, „Bedienregeln“ |
| V24 | macOS und Windows von Anfang an | Entsch. 6 |
| V25 | Der Name der Anwendung ist ein Platzhalter („Platform“). Es wird kein Logo entworfen | Konzept, „Was verbindlich ist“; Startanweisung der Design-Sitzung |
| V26 | Die Design-Runde liefert ein Designkonzept mit festen Vorgaben, kein fertiges UI: drei Richtungen an je einem Beispielbild, danach Muster der Bausteine und Regeln. Die Skizze eines einzelnen Bildschirms zeigt später die leitende Sitzung | Entsch. 42 |
| V27 | Löschen: Die Anwendung zeigt vorher, was betroffen ist, und fragt bei Unterelementen, ob sie mitgelöscht oder eine Ebene höher geschoben werden. Die Vorschau nennt auch die Schnittstellen, die mitgelöscht werden, weil sie danach weniger als zwei Enden hätten | Entsch. 36 und 68 |
| V28 | Das Dashboard besteht aus Bausteinen. Leere Bausteine blenden sich aus. Die Kopfzeile trägt ab v0.4 den Umschalter für die Variante | Konzept, „Dashboard“ |
| V29 | Planung hat drei Ansichten: Liste, Board mit Karten in Spalten, Zeitachse | Entsch. 19 |
| V30 | Ein Menüpunkt „Diagnosedatei speichern“ ist immer erreichbar | L17; `docs/architecture/04-code-aufbau.md`, Abschnitt 8 |

### Vorgaben der Architektur

| Nr. | Feststehend | Quelle |
| --- | --- | --- |
| V31 | Aussehen kommt ausschließlich aus benannten Werten (Design-Tokens). Kein Paket und kein Modul bringt eigene Farben, Schriftgrößen oder Abstände mit. Ein Test in AP7 sucht nach fest eingetragenen Farben, Schriftgrößen und Zeichenketten in den Komponenten | `04-code-aufbau.md`, Abschnitt 7; `03-module.md`, Abschnitt 3, Regel 5; AP7, Abnahmepunkt 4; `CLAUDE.md`, Abschnitt 6 |
| V32 | Hell und Dunkel nutzen dieselben Namen der Werte | AP7, Abnahmepunkt 4 |
| V33 | Die benannten Werte liegen im Code im Paket `packages/ui`. Gemeinsame Bausteine der Oberfläche entstehen dort „nach den Vorgaben in `docs/design.md`“ | `04-code-aufbau.md`, Abschnitte 2 und 6 |
| V34 | Jeder Text der Oberfläche steht im Paket `packages/texts`, nie in einer Komponente. Der Dienst liefert nur Verweise auf Texte | `CLAUDE.md`, Abschnitt 6; `02-befehle.md`, Abschnitt 8 |
| V35 | Die Bezeichner in den Dateien sind englisch und stehen fest, zum Beispiel `element`, `requirement`, `must`, `approved`, `electrical`. Die Runde legt den **angezeigten** Text fest, nicht den Bezeichner | Entsch. 44; `01-datenschema.md`, Abschnitte 7, 8 und 13 |
| V36 | Die Kürzel haben feste Präfixe: `EL`, `FN`, `IF`, `REQ` | `01-datenschema.md`, Abschnitt 7 |
| V37 | Eine gespeicherte Graph-Ansicht hält nur: Lage und Größe der Knoten, „zugeklappt“, eingeblendete Ebenen, Filter nach Beziehung und Fachgebiet. Ausschnitt und Zoomstufe gehören zum Rechner, nicht zur Ansicht. Aussehen (Farbe, Form) wird nirgends im Projekt gespeichert | `01-datenschema.md`, Abschnitte 7.6 und 10 |
| V38 | Eine gespeicherte Tabellen-Ansicht hält: Spalten mit Reihenfolge und Breite, Sortierung, Filter, Gruppierung | `01-datenschema.md`, Abschnitt 7.6 |
| V39 | Befunde in der Prüfleiste haben drei Stufen: `info`, `warning`, `problem`. Sie blockieren nie. In v0.1a gibt es vier Befunde: beschädigte Zeile, unbekanntes Feld, Element nicht eingeordnet, Interface mit weniger als zwei Enden | `03-module.md`, Abschnitt 2; AP7 |
| V40 | Das Fenster lädt keine fremden Inhalte. Schrift und Symbole müssen deshalb mit der Anwendung ausgeliefert werden; aus dem Netz laden geht nicht | `04-code-aufbau.md`, Abschnitt 4 |
| V41 | Ein neues Paket, also auch eine Schrift oder ein Symbolsatz, kommt nur dazu, wenn Lizenz und Pflege geprüft sind. Das Ergebnis steht in `docs/architecture/07-pakete.md` | `CLAUDE.md`, Abschnitt 7 |
| V42 | v0.1a baut ein Fenster mit einem Projekt | L15 |

### Grenzen der gewählten Bausteine

| Nr. | Feststehend | Quelle |
| --- | --- | --- |
| V43 | Die Bausteine der Oberfläche stehen fest: Radix für Bedienelemente, React Flow für den Graph, TanStack Table mit Virtualisierung für Tabellen, cmdk für die Befehlspalette, react-resizable-panels für die Leisten, CodeMirror 6 als Texteditor. Das Design muss damit baubar sein | Konzept, „Technology Stack“; L28; `07-pakete.md` |
| V44 | Radix, TanStack Table und cmdk bringen kein eigenes Aussehen mit. Das Aussehen ist vollständig frei, muss aber vollständig festgelegt werden | Konzept, „Technology Stack“ („unsichtbar gestaltet“, „ohne vorgegebenes Aussehen“); für Radix belegt in der Dokumentation, siehe `form-des-ergebnisses.md`, Quellen |
| V45 | Im Graph sind Knoten gewöhnliche Komponenten und frei gestaltbar. Linien, Anschlusspunkte, Auswahlrahmen und Hintergrund steuert React Flow über eigene Stellgrößen | Belegt in der Dokumentation von React Flow, siehe `form-des-ergebnisses.md`, Quellen |
| V46 | Die Anwendung läuft auf Mac und Windows mit derselben Browser-Technik (Electron). Was die Seite selbst zeichnet, sieht auf beiden gleich aus. Fensterknöpfe, Menüleiste und die Glättung der Schrift kommen vom Betriebssystem und unterscheiden sich | Entsch. 4; Electron-Dokumentation, siehe `form-des-ergebnisses.md`, Quellen. Der Punkt „Glättung der Schrift“ ist nicht nachgelesen, sondern Erfahrungswissen; an beiden Rechnern ansehen |

### Ergebnisse der Messung am Systemgraph (Versuch 1)

| Nr. | Feststehend | Quelle |
| --- | --- | --- |
| V47 | Zielwerte, die als Grenzen in den automatischen Tests gelten: 500 sichtbare Kästen bei mindestens 30 Bildern je Sekunde, 150 sichtbare Kästen bei mindestens 50 | Entsch. 57; `docs/architecture/05-teststrategie.md`, Abschnitt 6 |
| V48 | Gemessen wurde mit einem einfachen Kasten: Titel, Kürzel in Festbreitenschrift, ein Statuspunkt, eine Zusatzzeile, zwei Anschlusspunkte. Ein Subsystem hatte eine Kopfzeile mit Ziehgriff, Zuklapp-Knopf und Anzahl. Ein deutlich aufwendigerer Kasten ist durch die Messung nicht gedeckt und muss die Grenzen in AP10 neu bestehen | `docs/spikes/01-graph-editor.md`, Bericht des Agenten, Abschnitt 2 |
| V49 | Bei kleiner Zoomstufe zeigt ein Kasten nur Rahmen und Titel. Ohne diese Vereinfachung liegt die Grenze bei 250 statt 500 Kästen. Im Versuch galt sie unterhalb der Zoomstufe 0,45 | `docs/spikes/01-graph-editor.md`, Einordnung; AP10, Vorgabe 2 |
| V50 | Anschlusspunkte werden bei kleiner Zoomstufe unsichtbar, bleiben aber vorhanden | AP10, Vorgabe 2 |
| V51 | Im Versuch waren ein Kasten 180 × 64 Bildpunkte, ein zugeklapptes Subsystem 200 × 72 und eine Kopfzeile 32 hoch. Das sind Werte des Versuchs, keine Vorgabe. Sie zeigen aber die Größenordnung, mit der gemessen wurde | `docs/spikes/code/graph/src/style.css` und `main.tsx` |

---

## Teil 2: Vorschläge, die die Runde mit Begründung ändern darf

Diese Punkte stehen im Konzept im Abschnitt „Gestaltung“ als „vorläufige Vorschläge“. Sie sind ein Ausgangspunkt, keine Vorgabe.

| Nr. | Vorschlag | Einordnung |
| --- | --- | --- |
| W1 | Grundschrift 13 Bildpunkte | Passt zu dem, was Apple für den Mac als Standardgröße nennt, und zur Entwicklungsumgebung von JetBrains. Windows nennt 14 als Standard und 12 als Minimum. Quellen in `form-des-ergebnisses.md` |
| W2 | Tabellenzeilen 28 Bildpunkte hoch | Liegt zwischen den zwei dichtesten Stufen eines verbreiteten Regelwerks für Fachanwendungen (24 und 32). Quelle in `form-des-ergebnisses.md` |
| W3 | Kennungen in Festbreitenschrift | Auch der Versuch 1 hat das Kürzel so gezeichnet |
| W4 | Farbe trägt nur Bedeutung: Status, Prüfmarkierung, Auswahl | Verträgt sich mit V12 und V19 |

Ebenfalls nur Vorschlag der Architektur, nicht entschieden:

| Nr. | Vorschlag | Quelle |
| --- | --- | --- |
| W5 | Eine Schnittstelle mit mehr als zwei Enden als kleiner Knotenpunkt mit einer Linie je Ende | `docs/design.md`, Frage 3. Fest steht nur „Knotenpunkt“ (V16) |
| W6 | Die vier englischen Namen der Bereiche in v0.1a (Projects, System, Engineering, History). Der Plan nennt sie ausdrücklich Arbeitsnamen, bis die Design-Sitzung sie festlegt | `docs/plan/v0.1a.md`, Abschnitt 2 |
| W7 | Englische Lesarten der Beziehungen, etwa „contains / part of“ | `01-datenschema.md`, Abschnitt 8 („Die Lesarten sind Texte der Oberfläche“) |

---

## Teil 3: Was die Design-Runde festlegt

### A. Grundlagen

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| A1 | Die Leitlinie der gewählten Richtung in drei bis fünf Sätzen, dazu was sie ausschließt | Jede spätere Skizze und jeder neue Baustein muss dazu passen. Ohne den Satz streiten spätere Sitzungen über Geschmack | Text | v0.1a | V22, V26 |
| A2 | Kleinste unterstützte Fenstergröße, Größe beim ersten Start, und was bei wenig Platz zuerst weicht | AP1 legt das Fenster an, AP7 den Aufbau | Benannte Werte und eine Regel | v0.1a | Nichts. Die Bildschirme des Nutzers fragt die Runde ab. Der Versuch 1 hat bei 1600 × 1000 gemessen |
| A3 | Dichte: eine feste Dichte oder umschaltbar (kompakt, normal) | AP7, AP9. Eine umschaltbare Dichte verdoppelt die Maße und die Prüfarbeit | Regel, dazu die Maße aus D | v0.1a | W1, W2 als Vorschlag |
| A4 | Verhalten bei vergrößerter Anzeige des Betriebssystems (Windows 125 % und 150 %, hochauflösender Mac-Bildschirm) und ob die Anwendung eine eigene Vergrößerung anbietet | AP7. Betrifft feine Linien, Symbole und die kleinste Schrift | Regel | v0.1a | Nichts |
| A5 | Hell und Dunkel: Folgt die Anwendung dem Betriebssystem, gibt es eine eigene Wahl, oder beides (System, Hell, Dunkel)? Wo sitzt der Schalter? | AP7 („Hell und Dunkel nach `docs/design.md`“) | Regel | v0.1a | V21, V32. Apple rät von einer eigenen Wahl ab, Electron empfiehlt die Dreier-Wahl; beides in `form-des-ergebnisses.md` |
| A6 | Mac und Windows: was gleich ist und was bewusst abweicht. Mindestens: Fensterknöpfe und Titelleiste, Menüleiste, Taste für Kürzel, Rollbalken, Reihenfolge der Knöpfe in Dialogen | AP1 (Fenster, Menü), AP7, AP11. Ohne Regel entscheidet jeder Agent anders | Tabelle „Punkt, Mac, Windows“ | v0.1a | V24, V46. Die Startanweisung verlangt „auf Mac und Windows gleich aussehen“ |
| A7 | Titelleiste: die des Betriebssystems über der oberen Leiste, oder eine eigene, die mit der oberen Leiste verschmilzt | AP1 und AP7. Bei einer eigenen Titelleiste sitzen die Fensterknöpfe in der oberen Leiste, am Mac links, unter Windows rechts | Regel und Maße | v0.1a | V1, V2 |
| A8 | Menü der Anwendung: Aufbau der Menüleiste am Mac, und wie dasselbe unter Windows erreichbar ist | AP7 (Undo und Redo „über Tastatur und Menü“), V30 | Liste der Menüs und Einträge | v0.1a | V30. Die übliche Reihenfolge am Mac steht in `form-des-ergebnisses.md` |

### B. Farben

Alle Farben als benannte Werte für Hell und Dunkel, in zwei Stufen: eine Grundpalette und darüber Rollen mit Bedeutung. Komponenten nutzen nur Rollen.

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| B1 | Grundpalette: die neutralen Stufen und die bunten Farben, die überhaupt vorkommen | Grundlage aller Rollen | Benannte Werte | v0.1a | V31 |
| B2 | Flächen: Fenster, Leisten, Arbeitsfläche, Zeichenfläche des Graphen, erhöhte Flächen (Menü, Dialog), Abdunklung hinter einem Dialog | AP7 bis AP11 | Benannte Werte | v0.1a | Nichts |
| B3 | Text: normal, zurückgenommen, deaktiviert, Platzhalter, auf farbiger Fläche, Verweis | Alle Arbeitspakete der Oberfläche | Benannte Werte | v0.1a | Nichts |
| B4 | Linien und Rahmen: schwach, normal, stark | Alle Arbeitspakete der Oberfläche | Benannte Werte | v0.1a | Nichts |
| B5 | Bedienzustände: Zeiger darüber, gedrückt, ausgewählt (im aktiven und im nicht aktiven Bereich), Fokus, Ziel beim Ziehen | AP7 bis AP11. Der Graph, die Tabelle und der Baum brauchen dieselbe Auswahlfarbe (V6) | Benannte Werte | v0.1a | W4 |
| B6 | Akzent: die eine Farbe für Hauptaktion und Auswahl, falls es sie gibt | AP7 | Benannte Werte | v0.1a | W4 |
| B7 | Zustand eines Elements: in Ordnung, zu prüfen, Problem. Je Zustand Vordergrund, Fläche, Rahmen | Gebaut in v0.2. Es ist die wichtigste Farbaussage der Anwendung und prägt die Palette; sie steht auch im Beispielbild der Richtungen | Benannte Werte, dazu Zeile in der Zustands-Tabelle (L) | Wert jetzt (v0.2), mit Muster | V12, V19 |
| B8 | Stufen eines Befunds: `info`, `warning`, `problem`, und ihr Verhältnis zu B7 (dieselben Farben oder eigene) | AP7 baut die Prüfleiste mit der Liste der Befunde | Benannte Werte | v0.1a | V39 |
| B9 | Anforderung: Entwurf, freigegeben | In v0.1a hat die Anforderung diese Statusliste; Tabelle und Inspector zeigen sie (AP8, AP9) | Benannte Werte, Zustands-Tabelle | v0.1a | V19 |
| B10 | Art einer Schnittstelle: mechanisch, elektrisch, Daten, Energie | In v0.1a zeichnet der Graph Schnittstellen als Linien (AP10); die Art ist eine Eigenschaft der Stufe | Benannte Werte, Zustands-Tabelle | v0.1a | V19 (auch ohne Farbe unterscheidbar) |
| B11 | Fachgebiete: Elektronik, Mechanik, Software. Mit oder ohne eigene Farbe | In v0.1a Eigenschaft des Elements und Filter im Graph (AP8, AP10) | Regel, bei Farbe benannte Werte | v0.1a | L3 (die Liste ist erweiterbar; eine Farbe je Fachgebiet muss das aushalten) |
| B12 | Erfüllung einer Anforderung: erfüllt, nicht erfüllt, zu prüfen. Testfall: bestanden, nicht bestanden, veraltet | Gebaut in v0.2 (Traceability-Matrix: „Stand als Farbe“) | Benannte Werte, Zustands-Tabelle | Wert jetzt (v0.2) | V19 |
| B13 | Problem: Schwere (blockierend, hoch, niedrig) und Stand (offen, in Arbeit, gelöst) | Gebaut in v0.3 | Benannte Werte, Zustands-Tabelle | Wert jetzt (v0.3) | V19 |
| B14 | Herkunft: von KI vorgeschlagen, importiert und schreibgeschützt, nicht reproduzierbar | Gebaut in v0.5, v0.6 und v0.1b. Frage 4 | Benannte Werte oder Zeichen, Zustands-Tabelle | Wert jetzt (v0.1b bis v0.6) | V19 |
| B15 | Datei und Projekt: geändert, auf dem Rechner oder nur bei GitHub, Stand der Synchronisation, Konflikt | Gebaut in v0.1b und v0.1c | Benannte Werte, Zustands-Tabelle | Wert jetzt (v0.1b, v0.1c) | V19 |
| B16 | Variante: gilt für alle, gilt nur für bestimmte Varianten | Bedienung ab v0.4. Frage 4 | Zeichen, Zustands-Tabelle | Wert jetzt (v0.4) | V19 |
| B17 | Änderung: hinzugefügt, geändert, entfernt | Änderungsübersicht beim Sichern (v0.1c), Konflikt (v0.1c, v0.4), Vorschau der KI (v0.6) | Benannte Werte | Wert jetzt (v0.1c) | Nichts |
| B18 | Farben für Zeitachse und Kennzahlen im Dashboard | Gebaut in v0.3 | – | später (v0.3) | V28, V29 |
| B19 | Kontrastmodus von Windows und „Kontrast erhöhen“ am Mac: Was mindestens gilt | Im Kontrastmodus ersetzt Windows die Farben der Seite; Flächen ohne Rahmen verschwinden dann | Regel in einem Satz | v0.1a (nur die Regel) | Nichts. Belegt in `form-des-ergebnisses.md` |

### C. Schrift

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| C1 | Schrift der Oberfläche, mit Ersatzschriften | AP7 | Benannter Wert, Eintrag in R | v0.1a | V40, V41 |
| C2 | Festbreitenschrift für Kennungen und Code | AP7 bis AP10 | Benannter Wert, Eintrag in R | v0.1a | W3 |
| C3 | Textstile: je Stil Größe, Zeilenhöhe, Gewicht. Mindestens: Grundtext, kleiner Text, Beschriftung eines Felds, Kopf einer Tabelle, Überschrift eines Abschnitts, Titel eines Objekts, Kennung | Alle Arbeitspakete der Oberfläche | Benannte Werte (zusammengesetzt) | v0.1a | W1 |
| C4 | Kleinste erlaubte Schriftgröße | Dichte Oberflächen rutschen sonst unter die Lesbarkeit | Benannter Wert | v0.1a | Richtwerte von Apple und Microsoft in `form-des-ergebnisses.md` |
| C5 | Zahlen: gleich breite Ziffern in Tabellen, Ausrichtung, Schreibweise von Größe mit Einheit, Datum und Uhrzeit | AP8, AP9 (Kenngrößen mit Einheit, Datum der Notiz) | Regel | v0.1a | In den Dateien steht das Datum als `JJJJ-MM-TT`; die Anzeige ist frei |
| C6 | Zu langer Text: abschneiden mit Auslassung, umbrechen, Tooltip | AP8 bis AP10 | Regel | v0.1a | Nichts |
| C7 | Darstellung von Markdown: Überschriften, Listen, Code, Verweise | AP8 zeigt und ändert Felder vom Typ Markdown (Beschreibung, Begründung, Notiz) | Steckbrief | v0.1a | Nichts |
| C8 | Aussehen des Texteditors (CodeMirror) für Markdown-Felder | AP8 | Zuordnung der benannten Werte | v0.1a | V43 |

### D. Abstände, Raster und Maße

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| D1 | Grundeinheit und Stufen der Abstände | Alle Arbeitspakete der Oberfläche | Benannte Werte | v0.1a | Nichts |
| D2 | Höhen: Bedienelement (klein, normal), Zeile der Tabelle, Zeile des Baums, Reiter, obere Leiste, Prüfleiste (zu und auf), Kopf eines Abschnitts im Inspector | AP7, AP8, AP9 | Benannte Werte | v0.1a | W2 |
| D3 | Breiten: Navigation (auf und zu), Inspector (Vorgabe, kleinste, größte), Spalte einer Tabelle (Vorgabe, kleinste) | AP7, AP9. Die Breiten der Leisten merkt sich der Rechner (`ui.json`) | Benannte Werte | v0.1a | V23 |
| D4 | Rundungen und Rahmenstärken | Alle Arbeitspakete der Oberfläche | Benannte Werte | v0.1a | Nichts |
| D5 | Stufen der Erhöhung (Schatten) für Menü, Popover, Dialog | AP7, AP11 | Benannte Werte | v0.1a | Im Kontrastmodus von Windows entfallen Schatten (B19) |
| D6 | Größen der Symbole | AP7 bis AP11 | Benannte Werte | v0.1a | Nichts |
| D7 | Kleinste Klickfläche | Dichte darf nicht unbedienbar werden | Benannter Wert und Regel | v0.1a | Richtwert 24 × 24 Bildpunkte oder genug Abstand, siehe `form-des-ergebnisses.md` |
| D8 | Reihenfolge der Ebenen: was über was liegt (Tooltip, Menü, Dialog, Meldung) | AP7, AP11 | Benannte Werte | v0.1a | Nichts |
| D9 | Graph: Fangraster ja oder nein und seine Schrittweite | AP10. Die Lage eines Knotens wird als ganze Bildpunkte gespeichert | Benannter Wert, Regel | v0.1a | V37 |
| D10 | Graph: Vorgabegröße eines Kastens, Größe eines zugeklappten Subsystems, Höhe der Kopfzeile, Innenabstand eines Subsystems | AP10. Die automatische Anordnung braucht feste Größen | Benannte Werte | v0.1a | V48, V51 |

### E. Symbole

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| E1 | Der Symbolsatz | AP7 | Name, Version, Eintrag in R | v0.1a | V40, V41 |
| E2 | Größe, Strichstärke, und wann ein Symbol allein stehen darf (nur mit Tooltip) | Alle Arbeitspakete der Oberfläche | Regel | v0.1a | V19 (nie nur Farbe) |
| E3 | Zuordnung für v0.1a: je ein Symbol für die Objekttypen Element, Funktion, Interface, Anforderung, Notiz, Ansicht; für die vier Bereiche der Navigation; für die Aktionen der Stufe; für die drei Stufen eines Befunds | AP7 bis AP11 | Tabelle „Bedeutung, Name im Satz“ | v0.1a | V6 |
| E4 | Zuordnung für spätere Typen und Bereiche: Testfall, Testlauf, Artefakt, Aufgabe, Meilenstein, Review, Issue, Risiko, Entscheidung, Logeintrag, Baseline, Variante, Teil; Portfolio, Dashboard, Planning, Files | Spätere Stufen | Tabelle | Wert jetzt (v0.1b bis v0.4), ohne Muster | Nichts |
| E5 | Regel für eigene Symbole, falls der Satz etwas nicht hat | Spätere Stufen | Regel | v0.1a | Nichts |

### F. Fenster, Navigation und Aufbau eines Bildschirms

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| F1 | Obere Leiste: Inhalt und Reihenfolge. In v0.1a mindestens Projektname, Suche und Befehle, Undo und Redo. Platz für den Stand der Synchronisation (v0.1c) und den Umschalter der Variante (v0.4) | AP7 | Steckbrief | v0.1a | V1, V2 |
| F2 | Navigation: Darstellung eines Bereichs (Symbol, Text), Markierung des aktiven Bereichs, zugeklappter Zustand. Und: Wie erreicht man die Ansichten innerhalb eines Bereichs, etwa Systemgraph, Strukturbaum und Tabellen in „System“? | AP7 | Steckbrief und Regel | v0.1a | V3 |
| F3 | Arbeitsfläche: Reiter (aktiv, nicht aktiv, schließen, viele Reiter), und was einen neuen Reiter öffnet | AP7 | Steckbrief und Regel | v0.1a | V1, V23 |
| F4 | Rechte Leiste: Reiter „Inspector“ und „KI“. Können beide zugleich sichtbar sein? | AP7 baut die Leiste. Frage 2 | Regel | v0.1a (Regel), KI ab v0.6 | V4 |
| F5 | Prüfleiste: Lage, zugeklappter und aufgeklappter Zustand, Zähler | AP7 | Steckbrief | v0.1a | V1, V2 |
| F6 | Wo App-Einstellungen und Projekteinstellungen sitzen | AP7 baut die Projekteinstellungen für Module. Frage 1 | Regel | v0.1a | V5 |
| F7 | Liste der Projekte (Startseite bis v0.1c): Zeile eines Projekts, Zustand „nicht zu öffnen“ mit Grund, leere Liste. Dialog „Projekt anlegen“ mit Name, Beschreibung und Wahl der Module | AP7; AP5, Abnahmepunkt 9 | Steckbrief | v0.1a | L10 |
| F8 | Leisten: Griff zum Ändern der Breite, Knopf zum Einklappen | AP7 | Steckbrief | v0.1a | V23 |
| F9 | Regeln für den Aufbau eines neuen Bildschirms: Was steht in der Kopfzeile einer Ansicht, wo sitzen Filter, wo die Hauptaktion, welche Abstände gelten | Jede Skizze der leitenden Sitzung (AP7, AP9, AP10 und alle späteren Stufen) richtet sich danach | Regeln, nummeriert | v0.1a | V26 |
| F10 | Portfolio, Dashboard, Planung, Dateien, Verlauf als Bildschirme | Spätere Stufen | – | später (v0.1b bis v0.3) | V28, V29 |

### G. Bausteine

Je Baustein ein Steckbrief: Aufbau, Maße, benutzte benannte Werte, und jeder Zustand, der vorkommt (normal, Zeiger darüber, Fokus, gedrückt, ausgewählt, deaktiviert, schreibgeschützt, Fehler, lädt).

| Nr. | Baustein | Warum (wer es braucht) | Für | Steht schon fest |
| --- | --- | --- | --- | --- |
| G1 | Schaltfläche: Arten (Hauptaktion, normal, unauffällig, gefährlich) und Größen | AP7 bis AP11 | v0.1a | Muster in der Startanweisung genannt |
| G2 | Schaltfläche nur mit Symbol | AP7 bis AP11 | v0.1a | Nichts |
| G3 | Eingabefeld: einzeilig, mehrzeilig, Zahl, Größe mit Einheit | AP8 (Datentypen Text, Ganzzahl, Größe mit Einheit) | v0.1a | Muster in der Startanweisung genannt |
| G4 | Auswahl und Mehrfachauswahl | AP8 (Datentypen Auswahl, Mehrfachauswahl, Phase, Status) | v0.1a | Nichts |
| G5 | Kontrollkästchen und Schalter | AP7 (Module wählen und ausblenden) | v0.1a | Nichts |
| G6 | Statusanzeige: die eine Form, in der ein Zustand als kleines Zeichen mit Text erscheint | AP8, AP9; alle späteren Stufen | v0.1a | Muster in der Startanweisung genannt; V19 |
| G7 | Etikett für Fachgebiet und für das frei wählbare Etikett eines Elements | AP8, AP9, AP10 | v0.1a | Nichts |
| G8 | Objekt-Verweis: wie ein Objekt in einer Zeile erscheint (Symbol des Typs, Kürzel, Titel) | AP8 (Verknüpfungen), AP9, AP11 (Treffer der Suche). Folgt aus V6 | v0.1a | V6, V36 |
| G9 | Objektauswahl zum Verknüpfen, die nur erlaubte Ziele anbietet | AP8, Abnahmepunkt 3 | v0.1a | Nichts |
| G10 | Menü und Kontextmenü | AP11 | v0.1a | V8 |
| G11 | Tooltip und Popover | AP7 bis AP11 | v0.1a | Nichts |
| G12 | Dialog: Bestätigung, „Projekt anlegen“, Löschen mit Vorschau, Projekt aus der Liste entfernen (nur aus der Liste oder samt Dateien in den Papierkorb), Sicherungskopie einspielen (Auswahl der Kopie und Rückfrage) | AP7, AP10 | v0.1a | V27; `docs/architecture/02-befehle.md`, Abschnitt 8 |
| G13 | Meldung, die von selbst verschwindet, und Hinweisband, das bleibt | AP7 („Anzeige von Fehlern“) | v0.1a | Nichts |
| G14 | Kleine Reiter innerhalb einer Leiste | AP7 (rechte Leiste) | v0.1a | V4 |
| G15 | Kopf eines Abschnitts, auf- und zuklappbar | AP8 | v0.1a | Muster in der Startanweisung genannt („Abschnitt im Inspector“) |
| G16 | Rollbalken: eigener oder der des Betriebssystems | AP7. Hängt an A6 | v0.1a | Nichts |
| G17 | Hinweis auf eine Taste oder ein Kürzel | AP11 | v0.1a | Nichts |
| G18 | Befehlspalette: Eingabe, Gruppen, Eintrag mit Kürzel, kein Treffer | AP11 | v0.1a | V9, V43 |
| G19 | Suchfeld und Liste der Treffer | AP11 | v0.1a | Entsch. 22 |
| G20 | Warten: kurze und lange Wartezeit | AP7, AP10 (automatische Anordnung) | v0.1a | Nichts |
| G21 | Leerer Zustand als Baustein | AP7 bis AP11, siehe N2 | v0.1a | Nichts |
| G22 | Karte im Board | Gebaut in v0.3. Muster in der Startanweisung genannt | Wert jetzt (v0.3), mit Muster | V29 |
| G23 | Balken der Zeitachse | Gebaut in v0.3. Muster in der Startanweisung genannt | Wert jetzt (v0.3), mit Muster | V29 |
| G24 | Baustein des Dashboards, Zeile einer Datei mit Vorschau, Änderungsübersicht, Wahl bei einem Konflikt, Zelle der Traceability-Matrix, Nachricht und Vorschau im KI-Fenster | Spätere Stufen | später (v0.1b bis v0.6) | – |

### H. Systemgraph

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| H1 | Kasten eines Elements: was darin steht (Titel, Kürzel, Etikett, Fachgebiete, Phase, Menge) und in welcher Anordnung; alle Zustände (normal, Zeiger darüber, ausgewählt, Ziel beim Hineinziehen) | AP10 | Steckbrief | v0.1a | V11, V48 |
| H2 | Subsystem: Kopfzeile, Lage des Knopfs zum Zuklappen, Anzahl der Unterelemente, Ziehgriff. Aussehen im zugeklappten Zustand | AP10. Frage 9 | Steckbrief | v0.1a | V11, V14, V48 |
| H3 | Kasten bei kleiner Zoomstufe: ab welcher Stufe, und was genau stehen bleibt | AP10, Vorgabe 2. Frage 8 | Steckbrief und benannter Wert für die Schwelle | v0.1a | V49, V50 |
| H4 | Linien: Schnittstelle je Art (B10), Beschriftung mit der Kurzangabe, Linien der übrigen Beziehungen (realisiert, läuft auf, erfüllt, abgeleitet von, hängt ab von, bezieht sich auf, betrifft), Pfeilrichtung, Führung der Linie | AP10 | Steckbrief | v0.1a | V11, V19, V45 |
| H5 | Gehobene Linie an einem zugeklappten Subsystem: wie die Zahl aussieht, woran man sie von einer einzelnen Verknüpfung unterscheidet, wie die Liste der Verknüpfungen dahinter erscheint | AP10, Abnahmepunkt 5. Frage 7. Die Skizze zu AP10 muss diese Regel dem Nutzer ohnehin zeigen; lehnt er sie dort ab, kostet das Zeit | Steckbrief | v0.1a | V13 |
| H6 | Knotenpunkt einer Schnittstelle mit mehr als zwei Enden | AP10. Frage 3 | Steckbrief | v0.1a | V16, W5 |
| H7 | Verbinden: wann Anschlusspunkte sichtbar sind, die Linie während des Ziehens, die Auswahl der Beziehung nach dem Loslassen | AP10 | Steckbrief | v0.1a | V11, V50 |
| H8 | Auswahl eines Knotens, mehrerer Knoten und mit Rahmen; Auswahl einer Linie | AP10 | Steckbrief | v0.1a | B5 |
| H9 | Ebenen „Funktionen“ und „Anforderungen“: wie diese Objekte im Graph aussehen, damit man sie nicht mit Elementen verwechselt, und wo sie stehen | AP10 | Steckbrief | v0.1a | V11 |
| H10 | Markierung „noch nicht eingeordnet“, ohne Farbe erkennbar | AP10; AP9, Abnahmepunkt 3. Frage 4 | Zeile in der Zustands-Tabelle, Steckbrief | v0.1a | V18, V19 |
| H11 | Zustand am Kasten: in Ordnung, zu prüfen, Problem, auch am zugeklappten Subsystem | Gebaut in v0.2 | Steckbrief | Wert jetzt (v0.2), mit Muster | V12 |
| H12 | Markierungen „von KI vorgeschlagen“, „importiert und schreibgeschützt“, „gilt nur für bestimmte Varianten“ am Kasten | Spätere Stufen. Frage 4 | Zeile in der Zustands-Tabelle | Wert jetzt (v0.4 bis v0.6) | V19 |
| H13 | Kopfzeile der Graph-Ansicht: Ebenen, Filter nach Beziehung und Fachgebiet, Anordnen, Wechsel und Speichern der Ansicht, Suche im Graph, Zoom. Übersichtskarte ja oder nein | AP10 | Steckbrief | v0.1a | V11, F9 |
| H14 | Zeichenfläche: Hintergrund, das Wurzelelement als äußerster Kasten, der Platz für nicht eingeordnete Elemente daneben | AP10 | Steckbrief | v0.1a | `01-datenschema.md`, Abschnitt 7.6 |
| H15 | Suche im Graph: wie Treffer hervortreten | AP10 | Regel | v0.1a | V11 |
| H16 | Automatische Anordnung: Anzeige während des Rechnens, Meldung beim Abbruch, und wie der Nutzer das Ergebnis übernimmt | AP10, Abnahmepunkt 7 | Steckbrief | v0.1a | V15; gespeichert wird die Lage erst, wenn der Nutzer die Anordnung ausdrücklich übernimmt (`01-datenschema.md`, Abschnitt 7.6) |
| H17 | Bewegung im Graph: Übergang beim Auf- und Zuklappen ja oder nein, keine dauerhaft bewegten Linien | AP10. Bewegung kostet Bildzeit | Regel | v0.1a | V47 |
| H18 | Auswirkungsmodus: Hervorheben der betroffenen Nachbarn | Gebaut in v0.2 | – | später (v0.2) | Konzept, „Systemgraph“ |
| H19 | Rückfall, falls der Kasten die Grenzen aus V47 nicht hält: was zuerst wegfällt | AP10, Abnahmepunkt 4 | Regel in einem Satz | v0.1a | V47, V48 |

### I. Tabellen und Strukturbaum

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| I1 | Zeile, Kopf und Zelle: Höhe, Innenabstand, Trennlinien | AP9 | Steckbrief | v0.1a | V7, W2. Empfohlen: feste Zeilenhöhe, weil die Tabelle 5.000 Zeilen flüssig blättern muss (AP9, Abnahmepunkt 2); das ist eine Ableitung, nicht gemessen |
| I2 | Anzeige von Sortierung und Filter; Bedienung des Filters | AP9 | Steckbrief | v0.1a | V38 |
| I3 | Gruppierung: Zeile einer Gruppe mit Anzahl, auf und zu | AP9 | Steckbrief | v0.1a | V38 |
| I4 | Spalten wählen, Breite ändern, Reihenfolge ändern | AP9 | Steckbrief | v0.1a | V38 |
| I5 | Zustände: Zeiger darüber, ausgewählt, mehrere ausgewählt, Zelle mit Fokus, Zelle wird bearbeitet, Fehler in der Zelle | AP9, Abnahmepunkt 4 (vollständig per Tastatur) | Steckbrief | v0.1a | B5 |
| I6 | Anlegen in der Tabelle: die Zeile für ein neues Objekt | AP9 | Steckbrief | v0.1a | V7 |
| I7 | Darstellung je Datentyp in der Zelle: Text, Auswahl, Mehrfachauswahl, Zahl, Größe mit Einheit, Phase, Status, Verweis, Markdown gekürzt, leer | AP9 | Tabelle „Datentyp, Darstellung“ | v0.1a | `01-datenschema.md`, Abschnitt 12 |
| I8 | Gespeicherte Ansicht wählen und speichern | AP9 | Steckbrief | v0.1a | V38 |
| I9 | Strukturbaum: Einzug, Pfeil zum Auf- und Zuklappen, Zeile, Anzeige beim Umhängen durch Ziehen | AP9 | Steckbrief | v0.1a | G8 |

### J. Inspector

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| J1 | Kopf: Symbol des Typs, Kürzel, Titel, Aktionen | AP8 | Steckbrief | v0.1a | V6 |
| J2 | Abschnitte und ihre Reihenfolge: Eigenschaften, Verknüpfungen, Notizen, dazu Abschnitte der Module (in v0.1a „Anforderungen“ am Element) | AP8 | Regel | v0.1a | `03-module.md`, Abschnitt 4. Das Schaubild nennt für später: Dateien und Vorschau, Prüfmarkierungen, Verlauf |
| J3 | Zeile eines Felds: Beschriftung und Wert, Bearbeiten, Meldung am Feld bei Ablehnung, ein fehlerhaftes Feld mit seinem Wortlaut, schreibgeschützt | AP8, Abnahmepunkte 3 und 5 | Steckbrief | v0.1a | Jede Änderung wird sofort und ohne Zutun gespeichert (Konzept, „Versionierung in Fachbegriffen“; `docs/plan/v0.1a.md`, Abschnitt 2, Zeile „Speicher“) |
| J4 | Feld je Datentyp: Text, Markdown, Auswahl, Mehrfachauswahl, Ganzzahl, Größe mit Einheit, Phase, Status | AP8 | Tabelle „Datentyp, Baustein“ | v0.1a | AP8, Inhalt |
| J5 | Verknüpfungen: Gruppe nach Beziehung und Richtung, Zeile mit Objekt-Verweis und Entfernen, Hinzufügen, Angaben am Ende einer Schnittstelle, die Zahl ausgeblendeter Verknüpfungen | AP8 | Steckbrief | v0.1a | `03-module.md`, Abschnitt 5 |
| J6 | Notizen am Objekt: Liste und neue Notiz | AP8 | Steckbrief | v0.1a | Konzept, „KI-Fenster und Notizen“ |
| J7 | Nichts ausgewählt; mehrere Objekte ausgewählt | AP7 (leere Leiste), AP8 | Steckbrief | v0.1a | Nichts |

### K. Prüfleiste

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| K1 | Zeile eines Befunds: Zeichen der Stufe, Text, Objekt-Verweis, Sprung zum Objekt | AP7. Frage 6 | Steckbrief | v0.1a | V39 |
| K2 | Zugeklappt mit Zähler je Stufe, aufgeklappt als Liste, leer („nichts zu prüfen“) | AP7 | Steckbrief | v0.1a | V1 |
| K3 | Prüfmarkierungen bestätigen, auch gesammelt; Probleme; Synchronisation | Gebaut in v0.2 und v0.1c | – | später (v0.1c, v0.2) | Schaubild „Fensteraufbau“ |

### L. Zustände

Eine Tabelle, die Zustands-Tabelle. Sie enthält jeden Zustand aus dem Abschnitt „Zustände, die sichtbar sein müssen“ des Konzepts und dazu vier Zustände, die v0.1a braucht und die dort fehlen (L4, L5, L5a, L5b). Je Zustand eine Zeile mit: Farbe (benannter Wert), Symbol, zweites Merkmal ohne Farbe (Form, Muster oder Text), englischer Text, und wo der Zustand erscheint.

| Nr. | Zustände | Für | Steht schon fest |
| --- | --- | --- | --- |
| L1 | Befund: `info`, `warning`, `problem` | v0.1a | V39 |
| L2 | Anforderung: Entwurf, freigegeben | v0.1a | Konzept, Tabelle der Zustände |
| L3 | Interface: mechanisch, elektrisch, Daten, Energie | v0.1a | Konzept, Tabelle der Zustände |
| L4 | Element: noch nicht eingeordnet | v0.1a | V18. Fehlt in der Tabelle der Zustände im Konzept |
| L5 | Feld: fehlerhaft; Zeile: beschädigt; Projekt: nicht zu öffnen | v0.1a | AP5, AP8. Fehlt in der Tabelle der Zustände im Konzept |
| L5a | Schnittstelle mit weniger als zwei Enden, in Graph, Tabelle und Prüfleiste | v0.1a | V39. Fehlt in der Tabelle der Zustände im Konzept |
| L5b | Linie im Graph: einzelne Verknüpfung oder zusammengefasste Linie mit Zahl | v0.1a | V13. Fehlt in der Tabelle der Zustände im Konzept. Siehe H5 |
| L6 | Element im Systemgraph: in Ordnung, zu prüfen, Problem | Wert jetzt (v0.2), mit Muster | V12 |
| L7 | Anforderung: erfüllt, nicht erfüllt, zu prüfen. Testfall: bestanden, nicht bestanden, veraltet | Wert jetzt (v0.2) | Konzept, Tabelle der Zustände |
| L8 | Problem: Schwere und Stand | Wert jetzt (v0.3) | Konzept, Tabelle der Zustände |
| L9 | Herkunft: von KI vorgeschlagen, importiert und schreibgeschützt, nicht reproduzierbar | Wert jetzt (v0.1b bis v0.6) | Konzept, Tabelle der Zustände |
| L10 | Datei und Projekt: geändert, geladen oder nur auf GitHub, Stand der Synchronisation, Konflikt | Wert jetzt (v0.1b, v0.1c) | Konzept, Tabelle der Zustände |
| L11 | Variante: gilt für alle, gilt nur für bestimmte Varianten | Wert jetzt (v0.4) | Konzept, Tabelle der Zustände |

Probe für jede Zeile: Zeigt man das Muster ohne Farbe (in Graustufen), bleiben die Zustände einer Gruppe unterscheidbar.

### M. Tastatur und Fokus

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| M1 | Fokus: Aussehen des Rings, an allen Bausteinen gleich | AP7 bis AP11 | Benannte Werte, Regel | v0.1a | V9 |
| M2 | Wechsel des Fokus zwischen den Zonen des Fensters | AP11, Abnahmepunkt 2 | Regel | v0.1a | V9 |
| M3 | Regel für Mac und Windows: welche Taste am Mac, welche unter Windows, und wie ein Kürzel angezeigt wird | AP7 („Grundgerüst für Tastenkürzel“), AP11 | Regel | v0.1a | A6 |
| M4 | Kürzel der Stufe v0.1a: Undo, Redo, Befehlspalette, Suche, Schnell-Anlegen, Wechsel zwischen den vier Bereichen, Leisten ein und aus, Löschen, Umbenennen; im Graph: anordnen, alles zeigen, zoomen, auf- und zuklappen; in der Tabelle: bewegen, bearbeiten, abbrechen | AP7, AP9, AP10, AP11 | Tabelle „Aktion, Mac, Windows“ | v0.1a | V14. Übliche Kürzel beider Systeme in `form-des-ergebnisses.md` |
| M5 | Welche Kürzel nie umbelegt werden | AP11 | Regel | v0.1a | Übliche Kürzel beider Systeme |

### N. Leere Zustände, Warten, Fehler und Meldungen

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| N1 | Welche Nachricht auf welchem Weg erscheint: am Feld, als Meldung, als Dialog, in der Prüfleiste | AP7 („Anzeige von Fehlern“), AP8 | Regel als Tabelle | v0.1a | V10 |
| N2 | Leere Zustände der Stufe: noch kein Projekt, Graph nur mit dem Wurzelelement, leere Tabelle, kein Treffer, nichts ausgewählt, keine Befunde | AP7 bis AP11 | Steckbrief, Texte | v0.1a | Nichts |
| N3 | Fehlerbilder der Stufe: Befehl abgelehnt, Undo oder Redo abgelehnt mit Grund, Projekt nicht zu öffnen (mit dem Angebot, die letzte Sicherungskopie einzuspielen), Wurzelelement beschädigt und ersetzt (Befund „Problem“ mit demselben Angebot), Projekt aus einer neueren Version, Änderung von außen erkannt, ein Schritt wurde nach einer Änderung von außen nicht übernommen, unerwarteter Fehler mit „Diagnosedatei speichern“, automatische Anordnung abgebrochen | AP5, AP6, AP7, AP8, AP10 | Steckbrief, Texte | v0.1a | V30; `04-code-aufbau.md`, Abschnitt 8 |
| N4 | Rückmeldung nach Undo und Redo: Sie zeigen, was sie zurücknehmen | AP7, Abnahmepunkt 3 | Regel | v0.1a | AP7 |
| N5 | Ton der Texte: knapp, sachlich, was ist passiert, was kann ich tun | Alle Texte | Regeln, siehe Q1 | v0.1a | V22 |

### O. Bewegung

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| O1 | Dauern und Verläufe | AP7 | Benannte Werte | v0.1a | Nichts |
| O2 | Wo sich etwas bewegt und wo nie | AP7, AP10 | Regel | v0.1a | V22, H17 |
| O3 | Verhalten, wenn der Nutzer im Betriebssystem „Bewegung reduzieren“ gewählt hat | AP7 | Regel | v0.1a | Belegt in `form-des-ergebnisses.md` |

### P. Lesbarkeit und Kontrast

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| P1 | Das Ziel als Zahl: Mindestkontrast für Text und für Bedienelemente, Zeichen und Linien | Ohne Zahl lässt sich „gut lesbar“ nicht prüfen | Benannte Regel | v0.1a | Verbreiteter Maßstab: 4,5 zu 1 für Text, 3 zu 1 für Bedienelemente und Grafik, siehe `form-des-ergebnisses.md` |
| P2 | Nachweis: jede Paarung aus Vordergrund und Fläche, die vorkommt, mit gemessenem Kontrast, hell und dunkel | Prüfbar für den Prüf-Agenten | Tabelle | v0.1a | Nichts |
| P3 | Probe der Zustandsfarben für Menschen mit Rot-Grün-Schwäche | V19 verlangt „auch ohne Farbe“; die drei Zustände aus V12 sind sonst die klassische Falle | Vermerk am Nachweis | v0.1a | V19 |

### Q. Englische Bezeichnungen

Die Runde legt die **Begriffe** fest und die Regeln für Texte. Einzelne Sätze, etwa Fehlermeldungen, schreiben die bauenden Agenten nach diesen Regeln.

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| Q1 | Schreibregeln: Groß- und Kleinschreibung, Satzzeichen, Auslassungspunkte, Anrede, Zahlen, Datum, Einheiten | Alle Texte, `packages/texts` | Regeln, nummeriert | v0.1a | V20 |
| Q2 | Namen der Bereiche der Navigation: die vier der Stufe v0.1a und die übrigen | AP7. Frage 5 | Tabelle „deutsch, englisch“ | v0.1a | V3, W6 |
| Q3 | Namen der Objekttypen, Einzahl und Mehrzahl: Element, Funktion, Interface, Anforderung, Notiz, Ansicht, Variante, Projekt | AP4, Abnahmepunkt 6 („Jeder Typ … hat einen Text“). AP4 läuft **vor** dem Rahmen der Oberfläche | Tabelle | v0.1a | V35 |
| Q4 | Namen der Felder und Auswahlwerte der Stufe, nach `01-datenschema.md`, Abschnitt 7 | AP4, Abnahmepunkt 6 | Tabelle „Bezeichner, englischer Text“ | v0.1a | V35 |
| Q5 | Namen der neun Beziehungen der Stufe, in beiden Leserichtungen | AP4, Abnahmepunkt 6; AP8 (Verknüpfungen gruppiert nach Beziehung und Richtung) | Tabelle | v0.1a | W7 |
| Q6 | Namen der Aktionen der Stufe: Einträge in Menü, Kontextmenü und Befehlspalette, dazu der Text je Befehl für „Rückgängig: …“ | AP4, AP11 | Tabelle | v0.1a | V8; die Befehle stehen in `02-befehle.md`, Abschnitt 7 |
| Q7 | Texte der Zustände und der vier Befunde der Stufe | AP4, AP7 | Spalte in der Zustands-Tabelle | v0.1a | V39 |
| Q8 | Die Begriffe aus der Tabelle „Begriffe in diesem Dokument“ des Konzepts: Sichern und Checkpoint, Baseline und Version, Fassung, Prüfmarkierung, Prüfliste, Prüfleiste, Issue, Kleinteil, Artefakt, Inspector, Fachmodul | Spätere Stufen. Jetzt festlegen, damit nicht jede Stufe ein anderes Wort wählt | Tabelle | Wert jetzt (v0.1b bis v0.5) | Konzept, „Begriffe in diesem Dokument“ |
| Q9 | Namen der übrigen Objekttypen, Beziehungen und Zustände späterer Stufen | Spätere Stufen | Tabelle | Wert jetzt (v0.1b bis v0.4) | V35 |

### R. Lizenzen

| Nr. | Was festzulegen ist | Warum (wer es braucht) | Form | Für | Steht schon fest |
| --- | --- | --- | --- | --- | --- |
| R1 | Je Schrift: Name, Version, Lizenz, Bezugsquelle, Datum der letzten Veröffentlichung, welche Schnitte gebraucht werden | AP1 (Liste der Lizenzen aus dem Bau), AP7 | Eintrag in `docs/architecture/07-pakete.md` | v0.1a | V40, V41. Die Lizenz muss das Mitliefern in einer Anwendung erlauben, auch bei späterer Weitergabe (Entsch. 7) |
| R2 | Für den Symbolsatz dasselbe | AP1, AP7 | Eintrag in `07-pakete.md` | v0.1a | V40, V41 |
| R3 | Was beim Mitliefern beiliegen muss (Lizenztext, Urheberhinweis) | AP1 | Ein Satz je Paket | v0.1a | `07-pakete.md`, Abschnitt 6 |

### S. Übergabe

| Nr. | Was vorliegen muss | Warum | Für |
| --- | --- | --- | --- |
| S1 | Der Abschnitt „Designkonzept“ im Konzept-Dokument, im Aufbau nach `form-des-ergebnisses.md` | Voraussetzung der leitenden Sitzung | v0.1a |
| S2 | `docs/design.md` mit demselben Inhalt, ohne den Vermerk „Noch leer“ | `CLAUDE.md` nennt diese Datei als maßgeblich für das Aussehen | v0.1a |
| S3 | Die benannten Werte als Dateien in `docs/design/tokens/` | Sie bleiben die Quelle; AP7 erzeugt daraus die Dateien für `packages/ui` | v0.1a |
| S4 | Die freigegebenen Musterseiten in `docs/design/muster/` | Genaueste Vorlage für die bauenden Agenten | v0.1a |
| S5 | Die Antworten auf die neun Fragen aus `docs/design.md` | Die Architektur hat sie offen gelassen | v0.1a |
| S6 | Die Liste „Verschoben“: jeder Punkt mit „später“, dazu alles, was die Runde bewusst offen lässt | Damit die leitende Sitzung weiß, was sie in der Skizze klären muss | v0.1a |
| S7 | `docs/design/STAND.md`: jede Zeile dieser Liste mit „v0.1a“ oder „Wert jetzt“ als erledigt, mit Fundstelle | Daran erkennt die leitende Sitzung, dass das Design vollständig ist | v0.1a |

---

## Teil 4: Die neun Fragen der Architektur

| Frage in `docs/design.md` | Beantwortet durch |
| --- | --- |
| 1. Wo App-Einstellungen und Projekteinstellungen sitzen | F6 |
| 2. Ob Inspector und KI-Fenster zugleich sichtbar sein können | F4 |
| 3. Schnittstelle mit mehr als zwei Enden | H6 |
| 4. „Noch nicht eingeordnet“, „von KI vorgeschlagen“, „importiert und schreibgeschützt“, „gilt nur für bestimmte Varianten“ ohne Farbe | H10, H12, L4, L9, L11 |
| 5. Englische Namen der Bereiche in v0.1a | Q2 |
| 6. Befunde in der Prüfleiste | K1, K2, L1 |
| 7. Gehobene Linie | H5 |
| 8. Kasten bei kleiner Zoomstufe | H3 |
| 9. Kopfzeile eines Subsystems | H2 |

## Teil 5: Was nicht Aufgabe der Runde ist

| Punkt | Wer es tut |
| --- | --- |
| Die Skizze einzelner Bildschirme (Fenster und Projektliste, Tabelle und Strukturbaum, Systemgraph) | Die leitende Sitzung vor AP7, AP9 und AP10, nach den Regeln aus F9 |
| Ein Logo und das Symbol der Anwendung im Dock und in der Taskleiste | Niemand, solange der Name ein Platzhalter ist. AP1 nimmt ein neutrales Platzhalter-Symbol |
| Funktionen ändern | Niemand in dieser Runde. Auffälligkeiten notiert die Runde für den Nutzer |
| Code der Anwendung, das Paket `packages/ui` | AP1 und AP7 |
| Die einzelnen Sätze aller Meldungen | Die bauenden Agenten nach Q1 und N5 |
