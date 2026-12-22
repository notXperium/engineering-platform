# Bericht AP10 Systemgraph

| | |
| --- | --- |
| Zweig | `ap/v0.1a/10-systemgraph` |
| Geprüfter Commit | `a79d41c`; danach nur noch dieser Bericht und die Messwerte |
| Basis | `stufe-v0.1a` bei `315f242`; zusammengeführt mit `818046a` (AP6b) und `7b52342` (AP9) |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag sehr hoch, von mir nicht nachprüfbar |

## Runde 1

Zusammengeführt mit `7b52342` (AP9). Jede Zeile nennt den Test, der vor der Änderung scheiterte. Tests ohne Ordner liegen in `apps/desktop/e2e/`.

| Befund | Test, der vorher scheiterte | Was geändert ist |
| --- | --- | --- |
| 1 | `graph.test.ts` „brings a selection from elsewhere into view, and changes nothing for it“, „leaves "Redo" alone when "Undo" took back something …“; `steps.test.ts` „clears a filter for relations only for a link that it hides“; `window.test.tsx` „tells the view on the screen when "Show" means it …“ | Eine Auswahl von außen rückt nur ins Bild, was zu sehen ist, oder den zugeklappten Kasten darum. Aufklappen, Einschalten und Filter aufheben tun nur „Show in graph“ und „Show“. Dafür sagt `app.show` der Ansicht jetzt Bescheid (`app.onShow`). Der Filter nach Beziehungen bleibt bei unbekannter Kennung und bei „contains“ |
| 2 | `graph-focus.test.ts`, neu, sieben Fälle; sechs scheiterten, auch nach dem Verknüpfen | `use-kept-focus.ts` ersetzt den alten Versuch. Der Fokus geht auf den Kasten selbst, sonst auf den nächsten sichtbaren darum, sonst auf die Fläche. Beobachtet wird die Seite, weil React Flow Elemente erst später entfernt. Der Satz in Abschnitt 5 ist berichtigt |
| 3 | `graph-actions.test.ts` „takes back nothing when something newer lies above it, and says so“. Er besteht mit dem Schutz; ohne ihn (Gegenprobe) scheitert er | nur der Test |
| 4 | `graph-actions.test.ts` „asks nothing, although it is linked with two objects“ | Verknüpfungen einer Notiz zählen nicht als Folge |
| 5 | kein Test nötig, eine Fassung entfällt | Der Graph nimmt `ObjectPicker`; `components/picker.tsx` und `picker.css` sind weg. Bis AP8 „zuletzt benutzt“ ergänzt, fehlt das im Graph |
| 6 | `graph-look.test.ts` „puts every label where no box covers it …“, „shows a shortened label as a whole in its tooltip“, „have none, and say in their tooltip what would stand there“ | `labels.ts`, neu: die freie Strecke um die Mitte, sonst die breiteste freie; unter 48 Breite entfällt die Beschriftung, außer der Text ist kürzer. Auch den Namen eines Knotenpunkts deckt sie nicht mehr zu. Die Zahl der Doppellinie weicht ebenso aus, fällt aber nie weg |
| 7 | `graph-look.test.ts` „looks like the pattern: below half the size“, misst jetzt beide Linien auf dem Bildschirm | Unter 50 % behalten beide Pfade ihre Breite auf dem Bildschirm (7 bis 9,9 und 5 bis 7,1). Meine Aussage, das Muster zeige die Linie dort ganz dunkel, war falsch |
| 8 | `graph-actions.test.ts` „can be kept although some of it was deleted or put elsewhere in the meantime“ | „Keep arrangement“ schickt nur, was es noch gibt und noch im selben Kasten liegt; Größe und „zugeklappt“ kommen vom jetzigen Stand |
| 9 | `graph.test.ts` „keeps size and "collapsed" when a box is put into another one …“ | `putStep` in `steps.ts`, ein `batch` wie mit der Maus |
| 10 | `structure-any.test.ts`, neu, fand keinen Fehler. Gegenproben (Knotenpunkt auf der Fläche, Ebenen ohne Auswahl der Beziehungen, doppelte Linien, `scope` übergangen) fallen auf | Ebenen, Filter, `scope`, Knotenpunkte und die Anzahl hinter jeder gehobenen Linie, gegen eine eigene Rechnung im Test. Ein Test prüft, dass der Erzeuger wirklich Ansichten jeder Art liefert |
| 11 | `graph-speed.test.ts` verlangt jetzt, dass sich die Fläche bewegt hat, während der Arbeiter noch rechnet; das galt schon | Messwerte aller Systeme in `ap10-messwerte.md` |
| 12 | kein Verhalten geändert | `routes.ts` und `arrange.ts` kennen keine Bibliothek mehr; Zugang nur über `step-path.ts` und `arranger.ts`. Das Modul gibt `remove` und `interfaces` hinein; „Delete“ findet beides über die Seite mit dem Graph |
| 13a | `graph.test.ts` „keeps the selection when "Undo" took back something in another view“. Er besteht; ohne `view` unter `shows` scheitert er | nur der Test. Ohne `view` wählte Undo die Tabellen-Ansicht selbst aus und die Auswahl war weg |
| 13b | `graph.test.ts` „selects what lies under the pointer with a right click …“ | Rechtsklick auf Kasten, Kopfzeile, Linie, Beschriftung und Zahl; Anschluss für AP11 in Abschnitt 9 |
| G11 | `graph.test.ts` „takes an element out of the structure with "None", which comes first“; `steps.test.ts` „is offered as long as there is somewhere to go“ | „None“ unter „Part of“, nicht bei `scope` und nicht, wenn das Element schon draußen liegt |
| 14.4 | `graph.test.ts` „creates an element that is not placed when no box is selected“ | `⌘N` ohne ausgewählten Kasten legt nicht eingeordnet an, bei `scope` in den Teil |

Bei Befund 10 war mein erster Erzeuger falsch: Er lieferte nie eine Ansicht mit `scope`. Aufgefallen ist es an einer Gegenprobe, die durchging.

Meine Tests vom ersten Mal, die etwas anderes verlangten und deshalb geändert sind: `graph.test.ts` „brings into view what is selected somewhere else, even inside of a collapsed box“ (verlangte das Aufklappen, Befund 1). Von den Tests anderer Pakete ist nur der Helfer in `table.test.ts` geändert (Abschnitt 4, „Geänderte Tests“); in `window.test.tsx` sind zwei dazugekommen.

## 1. Ergebnis

Der Systemgraph ist ein Editor: anlegen, benennen, verschieben, umhängen, verbinden, Größe ändern, zuklappen, löschen, dazu Ebenen, Filter, mehrere Ansichten, Suche und automatische Anordnung. Jede Geste ist ein Befehl und ein Undo-Schritt, und jede hat einen Weg mit der Tastatur. Belegt ist alles gegen den Ersatz-Dienst und am Schaufenster.

## 2. Abnahmepunkte

Tests ohne Ordner liegen in `apps/desktop/e2e/` und laufen mit `pnpm test:app`: echtes Fenster, echte Maus und Tastatur, die echten Befehle der Module.

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau des Beispielprojekts anlegen und verknüpfen | `graph-build.test.ts` „is all there afterwards, link by link“: 21 Elemente, 13 Schnittstellen und alle Verknüpfungen zwischen Elementen, Schnittstellen, Funktionen und Anforderungen, nur in der Graph-Ansicht angelegt, danach Satz für Satz verglichen. Funktionen und Anforderungen selbst sind vorher da; sie legt eine Tabelle an | erfüllt |
| 2 | Jede Geste ein Befehl und ein Undo-Schritt | `graph.test.ts`: `isOneStep` prüft bei jeder Geste genau eine neue Fassung des Modells, den Namen für „Undo“, denselben Stand nach „Undo“ und nach „Redo“ | erfüllt |
| 3 | Lage und „zugeklappt“ nach Neustart | `graph.test.ts` „has places and collapsed boxes as before after the project was closed and opened“, gegen den Ersatz-Dienst | erfüllt gegen den Ersatz-Dienst. Über den echten Dienst belegt `service.test.ts` (AP6b), dass Lage und „zugeklappt“ einen Neustart überstehen. Beides zusammen im Fenster geht erst mit AP7b: Das ausgelieferte Fenster kann noch kein Projekt öffnen |
| 4 | Zielwerte aus Versuch 1 | `graph-speed.test.ts`; Werte in Abschnitt 3 | erfüllt auf Linux, Mac und Windows |
| 5 | Keine Linie an einem unsichtbaren Kasten; gehobene Linie mit Anzahl und Liste | `packages/ui/src/graph/structure.test.ts` „for any model and whatever is collapsed“ (vier Eigenschaftstests); `graph.test.ts` „what lies behind a merged line“ | erfüllt |
| 6 | Änderungen von außen sofort im Graph und umgekehrt | `graph.test.ts` „shows in the graph at once what is changed elsewhere …“; umgekehrt liest `isOneStep` jede Geste aus der gemeinsamen Kopie, aus der auch Tabelle und Inspector lesen | erfüllt; mit den echten Tabellen erst nach AP9 |
| 7 | Fenster bedienbar während der Anordnung | `graph-speed.test.ts` „are arranged within 2 seconds, while the window stays usable“: verschiebt die Ansicht, während der Arbeiter rechnet | erfüllt |
| 8 | Vorschau beim Löschen, ein Undo holt alles zurück | `graph-actions.test.ts` „says what the mainboard would take along …“ | erfüllt |
| G9 | Bilder in Hell und Dunkel, Maße gegen die benannten Werte | `graph-look.test.ts`; Bilder `graph*.png` und `delete-dialog*.png` in `apps/desktop/dist/pictures/`. Kasten, Kopfzeile, Raster, Stricharten, Knotenpunkt und Zahl sind gemessen. Neben das Muster gelegt und angesehen | erfüllt |
| G10 | Ableitung als reine Funktion | `packages/ui/src/graph/{structure,structure-any,placement,routes,labels,steps,arrange}.test.ts` | erfüllt |
| G11 | Jede Geste per Tastatur, Fokus sichtbar | `graph.test.ts` „the keyboard“; `graph-build.test.ts` läuft ganz ohne Maus | erfüllt seit Runde 1; dazu `graph-focus.test.ts` |
| G12 | „Delete“ ohne Graph im Bild | `graph-actions.test.ts` „"Delete" without a graph on the screen“: „10 child elements“, „64 links“, „11 interfaces that would have fewer than two ends“ | erfüllt |
| G13 | Kein Verstoß gegen die Inhaltsrichtlinie, kein Fehler, auch mit Arbeiter | `showcase.complaints` ist am Ende jeder Gruppe leer, auch nach dem Anordnen | erfüllt |

## 3. Prüfbefehle

Auf `a79d41c`, hier im Arbeitsverzeichnis:

    $ pnpm check                                  Ende 0
    $ pnpm test                                   Ende 0
     Test Files  137 passed (137)
          Tests  4660 passed (4660)
    passed: 52, failed: 0

    $ pnpm app:build                              Ende 0
    $ pnpm test:app                               Ende 0
     Test Files  14 passed (14)
          Tests  168 passed (168)

`pnpm app:self-test`: SELF-TEST-OK, zuletzt auf `866c5a3`.

Bei GitHub auf `a79d41c`, Lauf 51062126939: Linux, Mac und Windows bestanden, mit Bau und `pnpm test:app` (168 Tests, auf dem Mac 173).

### Messwerte

Bildzeiten in ms, Median / 95 % der Bilder. 500 Kästen: 792 Linien, alles aufgeklappt, Gesamtansicht. 150: 141 sichtbare Kästen mit 609 Linien in einem Projekt mit 5.000 Elementen. Das Projekt dazu ist neu (`packages/testing/src/graph-project.ts`), weil `createLargeProject` von überall nach überall verknüpft; so entstünden Hunderte Knotenpunkte, wie sie kein Gerät hat. Dichte und Verteilung der Verknüpfungen sind die aus Versuch 1.

Lauf 51062126939 bei GitHub auf `a79d41c`; die Zeilen dazu stehen in `ap10-messwerte.md`:

| Messung | Grenze | Linux | Mac (Apple-Chip) | Windows |
| --- | --- | --- | --- | --- |
| 500: Ansicht verschieben | 33,4 / 50,5 | 16,7 / 33,3 | 16,6 / 17,9 | 15,6 / 15,7 |
| 500: zoomen | 33,4 / 50,5 | 16,7 / 16,8 | 16,7 / 33,3 | 15,6 / 15,7 |
| 500: Kasten ziehen | 33,4 / 50,5 | 16,7 / 33,4 | 16,7 / 34,3 | 15,6 / 31,2 |
| 500: Subsystem ziehen | 33,4 / 50,5 | 16,7 / 16,7 | 16,6 / 18,5 | 15,6 / 15,7 |
| 500: erste Darstellung | 1.500 | 287 | 296 | 224 |
| 500: Anordnen im Arbeiter | 2.000 | 974 | 1.118 | 752 |
| Bilder während des Anordnens | bedienbar | 16,7 / 16,7 | 16,6 / 19,9 | 15,6 / 15,7 |
| 150: Ansicht verschieben | 20 / – | 16,7 / 16,7 | 16,8 / 33,4 | 15,6 / 15,7 |
| 150: zoomen | 20 / – | 16,7 / 16,7 | 17,7 / 34,4 | 15,6 / 15,7 |
| 150: Kasten ziehen | 20 / – | 16,7 / 16,8 | 16,7 / 28,1 | 15,6 / 15,7 |
| 150: Subsystem ziehen | 20 / – | 16,7 / 33,4 | 16,9 / 49,5 | 15,6 / 31,3 |

Kommt das fertige Ergebnis der Anordnung ins Bild, dauert ein einzelnes Bild bis zu 150 ms.

**Wie knapp es ist.** In diesem Lauf liegt der größte 95-%-Wert bei 34,3 von 50,5. Über alle Läufe waren am knappsten der Mac auf `866c5a3` (Zoomen 50,1, siehe unten) und Windows (Kasten ziehen bis 46,9, Verschieben im Median bis 31,2 von 33,4). Bildzeiten springen in Schritten von rund 16 ms; ein Schritt mehr reißt die Grenze. In keinem Lauf bei GitHub, der die Werte ausgab, ist eine Grenze gerissen. In einigen Läufen vor `c537fca` brach der Test für 500 Kästen vor der Ausgabe ab; dort fehlen sie.

**In Runde 1 kurz schlechter geworden:** Meine erste Lösung für Befund 7 gab der ganzen Fläche einen Wert mit, den alles darin erbt. Jede Änderung beim Zoomen kostete rund 50 ms. Die Grenze hielt, aber nur knapp. Jetzt steht der Wert nur an den Doppellinien (`a79d41c`).

**Der Messtest braucht einen Rechner für sich.** Auf dem Rechner der Sitzung scheitert er, sobald andere Agenten arbeiten (Last 4 bis 16). Bei Last unter 2 hielt er alle Grenzen, in acht Läufen hintereinander, mit einer Ausnahme davor, die ich nicht sicher erklären kann. Die Grenzen habe ich nicht angefasst.

Was dafür nötig war:

- **Feste Funktionen für React Flow.** Mit neuen Funktionen je Bild zeichnet die Bibliothek alle Kästen und Linien neu.
- **Gestrichelte Linien Strecke für Strecke** (`Route.stretches`). Der Browser strichelt eine Linie mit Ecken von Anfang bis Ende, und das für jede Kachel des Bildes; eine einzelne gerade Strecke nur dort, wo sie zu sehen ist. Rechenzeit für das Zeichnen beim Verschieben je Bild: vorher 52 ms, nachher 27 ms. Das Aussehen bleibt gleich, auch der Rhythmus der Striche.
- **Layout je Kasten** (`contain`), und die Zählung paralleler Linien nur einmal je Bestand an Linien.
- **Jeder Kasten wird für sich angeordnet,** von innen nach außen, statt alles in einem. Vorher rund 3,1 bis 4,2 s. Die Richtung wechselt je Ebene; sonst wird ein großes Projekt zwölfmal so breit wie hoch.
- **Das Schaufenster baut unter Vitest das React für Entwickler,** weil `NODE_ENV` dort `test` ist. Der Messtest stellt für sich auf `production`, wie in der ausgelieferten Anwendung.

Der Rückfall aus `docs/design.md`, 9.12, wurde nicht gebraucht.

## 4. Was gebaut wurde

- `packages/ui/src/graph/`: die Ableitung (`structure`, `placement`, `routes`, `flow`), die Gesten als Befehle (`steps`, `editor`), die Anordnung im Arbeiter (`arrange`, `arranger`, `arrange-worker`), Fläche, Kopfzeile, Tastatur und Menüs. Nach außen: `graphPage({ commands, title })`.
- `packages/ui/src/delete/`: die Aktion „Delete“ mit Rückfrage. `selection-actions.tsx` hängt sie und „Show in graph“ immer ein, sobald ein Projekt offen ist.
- Module: `architecture` sagt, mit welchen Befehlen der Graph die Struktur ändert, und bringt die Ebene „Functions“; `requirements` bringt die Ebene „Requirements“.
- `packages/texts/src/graph.ts`, `packages/testing/src/graph-project.ts`.

Dazu geändert: `packages/texts/src/commands.ts` (der Name von `view.setNodes` für „Undo“ je Geste), `packages/modules/architecture/src/ui/system-graph-page.ts` (Inhalt; `shows` nennt jetzt auch `view`, damit „Undo“ einer Verschiebung im Graph bleibt).

### Geschützte Dateien

Erlaubt von der leitenden Sitzung am 22.12.2026 (Etikett `regeln` am Pull Request Nr. 11).

| Datei | Änderung |
| --- | --- |
| `apps/desktop/scripts/third-party-notices.ts` | `textsFromElsewhere`, eine Liste mit einem Eintrag, die nur greift, wenn ein Paket selbst keinen Text mitbringt; die Bezugsquelle für `elkjs`. Ohne Text bricht der Bau weiter ab |
| `apps/desktop/scripts/third-party-notices.test.ts` | drei Tests: die Texte stehen in der Liste; ohne den Eintrag bricht der Bau ab; ein nicht mehr gebrauchter Eintrag lässt den Test scheitern |

    vorher:  Error: react-compiler-runtime has no licence text in …/react-compiler-runtime
    nachher: 101 packages listed in …/dist/THIRD-PARTY-NOTICES.txt

Herkunft von `apps/desktop/resources/licences/react-compiler-runtime.txt`: https://raw.githubusercontent.com/facebook/react/5c15c1cd3442f28044217703b5625f98c40042ee/LICENSE, abgerufen am 22.12.2026. Das ist der Commit, den die npm-Registry für das Paket nennt (`gitHead`). SHA-256 `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93`; Byte für Byte gleich mit derselben Datei an der Marke `v19.3.1` und mit `LICENSE` aus dem Paket `react` 19.3.1.

Zuerst hatte ich gemeldet, `elkjs` fehle der Text. Das war falsch: Ich hatte nur in seine `package.json` gesehen, nicht in den Ordner. `LICENSE.md` liegt bei.

### Dateien außerhalb der Tabelle

`packages/ui/src/state/app.ts` (erlaubt am 22.12.2026, Runde 1): `onShow` und der Aufruf der Zuhörer in `show`, wenn die aktive Seite den Typ zeigt. Dazu zwei Tests in `packages/ui/src/window/window.test.tsx`.

`packages/ui/src/window/app-window.tsx` (erlaubt am 22.12.2026): ein Import und die Zeile, die den immer vorhandenen Baustein `<SelectionActions />` neben `<ProjectActions />` einhängt.

### Geänderte Tests

`apps/desktop/e2e/showcase.test.ts`, eine Zeile, erlaubt am 22.12.2026, im Test „offers in its menu what the object with the focus allows, not what a control needs itself“: `page.locator('[data-object-actions]')` wurde zu `page.locator('[data-object-actions]').filter({ has: disciplines() })`. Der Test nahm an, dass es im Fenster nur ein solches Element gibt; seit der Graph `objectArea` trägt, stimmt das nicht mehr. Keine Erwartung ist geändert.

    vorher:  Error: locator.click: Error: strict mode violation: locator('[data-object-actions]') resolved to 2 elements
    nachher: der Test besteht

`apps/desktop/e2e/table.test.ts`, der Helfer `go`, erlaubt am 22.12.2026 (Runde 1): Er sucht die Einträge jetzt in der Navigation statt im ganzen Fenster. Er nahm an, dass es nur eine Schaltfläche „Functions“ gibt; der Graph hat seit AP10 auch eine, die Ebene (9.11). Es gibt genau eine Navigation mit dieser Rolle (`navigation.tsx`). Keine Erwartung ist geändert. In `table-restart`, `list-table`, `service` und `showcase` habe ich dieselbe Annahme nicht gefunden.

    vorher:  Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Functions', exact: true }) resolved to 2 elements (vier Tests)
    nachher: alle vier bestehen

## 5. Entscheidungen

**Abgeleitet, weil Design oder Auftrag nichts Genaues sagen.** Der Nutzer sieht es:

- Ein neues Element entsteht erst mit seinem Titel. So bleibt es ein Befehl; `Esc` legt nichts an.
- „Part of“ und „Contains“ unter „Link to“ hängen ein Element per Tastatur um. Die Ecke eines ausgewählten Subsystems nimmt den Fokus; Pfeiltasten ändern die Größe.
- Mit `⇥` kommen nach den Kästen die Linien, danach die nächste Zone.
- Ein drittes Ende bekommt eine Schnittstelle, wenn man ein Element auf ihre Linie oder ihren Knotenpunkt zieht.
- Ohne gespeicherte Lage liegen Kästen in Reihen; gespeichert wird das nicht. Wird ein Kasten größer, weil er aufgeklappt wird, machen seine Nachbarn in der Anzeige Platz; ihre gespeicherte Lage bleibt.
- „New view“ beginnt als Kopie der gezeigten Ansicht. Die erste lässt sich nicht löschen.
- „Show in graph“ und „Show“ klappen auf, schalten die Ebene ein und heben einen Filter auf, soweit nötig. Das ist ein eigener Undo-Schritt.
- Gelöscht wird ohne Rückfrage, wenn nur die Lage in der Struktur mitgeht. Die eigenen Enden einer Schnittstelle zählen nicht als Folge.
- Wird es in der Kopfzeile eng, wandern Zoom und „Arrange“, dann die Suche, dann die Ebenen in das Menü „More“.
- Unter 50 % behält die Doppellinie ihre Breite auf dem Bildschirm; sonst wären ihre zwei Linien nicht mehr zu trennen.
- Eine Beschriftung ohne Platz in der Mitte steht auf dem breitesten freien Stück der Linie.
- Der Name einer neuen Schnittstelle wird über den Kästen getippt, nicht darunter.
- Während die neue Anordnung zur Ansicht da liegt, lässt sich nichts ändern.
- Texte ohne wörtliche Vorgabe, abgeleitet nach 17.1: `Clear filter` im Graph, `More`, `… that this link allows`, die Einzahlformen beim Löschen, `They are no longer placed in the structure.`, `They move up one level.`, `Deleted the link.`, `Deleted 3 objects.`, `There are newer changes. Undo them first.`

**Technik:**

- Der Graph kennt keinen Befehl von `architecture`; das Modul gibt sie hinein (`StructureCommands`).
- `element.move` verwirft Größe und „zugeklappt“. Der Graph schickt sie im selben Schritt mit `view.setNodes` nach.
- React Flow blendet seinen Hinweis auf den Hersteller aus. Die Lizenz (MIT) erlaubt das; der Hersteller bittet zahlende Nutzer, ihn stehen zu lassen oder ein Abo zu nehmen. Das kann die Leitung anders entscheiden.

**Fehler, die erst die Tests gezeigt haben,** jeder mit einem Test, der vorher scheiterte:

- Die Leertaste zog über einem Kasten den Kasten statt der Ansicht.
- Die Objektauswahl nach „Link to“ schloss sich sofort wieder, wenn ein Bild spät kam: Der Kasten bekam den Fokus erst danach zurück.
- Ein Titel, der gerade getippt wurde, war weg, sobald eine andere Anwendung nach vorn kam. Ob das die Ursache des Abbruchs auf dem Mac war, ist eine Vermutung; seit der Änderung ist dieser Test dort in beiden Läufen bestanden.
- „Redo“ fragte nach dem Namen einer neuen Ansicht ein zweites Mal.
- Ein ausgewählter Kasten verlor unter dem Zeiger die Farbe der Auswahl.

Berichtigt: Hier stand auch der Fokus nach dem Löschen einer Linie. Der Test dazu belegte es nicht, weil er vor der Prüfung Undo und Redo ausführte, und der Fokus ging wirklich verloren. Behoben in Runde 1, Befund 2.

## 6. Abweichungen von docs/architecture/

Keine. Eine Lücke: „Undo“ in der Meldung nach dem Löschen (15.5, Regel 5) kann nur den letzten Schritt zurücknehmen, weil das Protokoll kein gezieltes Undo kennt. Liegt etwas Neueres darüber, sagt die Meldung das und tut nichts.

## 7. Neue Abhängigkeiten

Aus Abschnitt 8 des Auftrags: `@xyflow/react` und `elkjs`, beide in `packages/ui`. Alles, was damit in die ausgelieferte Anwendung kommt (gelesen mit `shippedPackages()`):

| Paket | Version | Lizenz |
| --- | --- | --- |
| `@types/d3-color` | 3.1.3 | MIT |
| `@types/d3-drag` | 3.0.7 | MIT |
| `@types/d3-interpolate` | 3.0.4 | MIT |
| `@types/d3-selection` | 3.0.14 | MIT |
| `@types/d3-transition` | 3.0.9 | MIT |
| `@types/d3-zoom` | 3.0.9 | MIT |
| `@xyflow/react` | 13.1.0 | MIT |
| `@xyflow/system` | 1.0.2 | MIT |
| `classcat` | 5.0.5 | MIT |
| `d3-color` | 3.1.1 | ISC |
| `d3-dispatch` | 3.0.2 | ISC |
| `d3-drag` | 3.0.1 | ISC |
| `d3-ease` | 3.0.2 | BSD-3-Clause |
| `d3-interpolate` | 3.0.2 | ISC |
| `d3-selection` | 3.0.1 | ISC |
| `d3-timer` | 3.0.2 | ISC |
| `d3-transition` | 3.0.2 | ISC |
| `d3-zoom` | 3.0.1 | ISC |
| `elkjs` | 0.12.2 | EPL-2.0 OR GPL-3.0-or-later |
| `react-compiler-runtime` | 1.0.0 | MIT |

Die Pakete `@types/…` sind nur Typen; `@xyflow/system` führt sie unter `dependencies`, deshalb stehen sie in der Liste der Lizenzen. Im Programm sind sie nicht enthalten.

## 8. Nicht geprüft

- Der Graph am echten Dienst. Das Fenster kann vor AP7b kein Projekt öffnen. Ebenso das Zusammenspiel mit den echten Tabellen und dem Inspector (Punkt 6): AP8, AP9.
- Echte Grafikkarten und Bildschirme mit doppelter Auflösung. Die Messwerte kommen von Rechnern ohne Grafikkarte.
- Trackpad: Rollen und Zoom sind mit den Ereignissen eines Mausrads geprüft, nicht mit einer echten Geste.
- „Cancel“ und der Abbruch nach fünf Sekunden mit einem Graphen, der wirklich so lange braucht: Die Tests nehmen einen Arbeiter, der nie antwortet.
- Bildschirmleser. Rollen und Namen sind gesetzt, mit einem echten Programm hat es niemand gehört.
- Hoher Kontrast des Systems im Graph.

**Bekannte Grenzen:**

- Linien weichen Kästen nicht aus und laufen dahinter durch. Zwei Beschriftungen können sich treffen; unter einem Kasten liegt keine.
- Gepunktete Linien zeigen in kleinen Zoomstufen Lücken, weil die Striche dann schmaler sind als ein Bildpunkt. Im Muster ist es ebenso. Vorschlag: ein eigener benannter Wert mit längeren Strichen unter 50 %. Das wäre eine Änderung am Design; ich habe es nicht getan.
- Eine Beziehung zu einer Schnittstelle, die als Linie gezeichnet ist, sieht man nicht. Anlegen lässt sie sich.
- Eine Schnittstelle ohne jedes Ende wird nicht gezeichnet.

## 9. Für die Nachbarn

- **„Delete“ (AP9, AP11):** nur die gemeinsame Auswahl setzen und `app.actions.run('object.delete')` aufrufen, oder die Taste wirken lassen (`objectArea('object.delete', …)`). Rückfrage, Befehl und Meldung kommen von selbst.
- **„Show in graph“ (AP9, AP11):** ebenso `app.actions.run('object.show-in-graph')`. Es ist aus, wenn der Graph das ausgewählte Objekt nicht zeigen kann.
- **Eigene Aktion einer Ansicht unter demselben Namen:** geht vor, egal wer sich zuerst anmeldet (`use-standing-action.ts`).
- **Kontextmenü (AP11):** Es gehört um `<div className="g-canvas">` in `graph/surface.tsx`. Bis es aufgeht, ist ausgewählt, was unter dem Zeiger liegt; auf der freien Fläche bleibt die Auswahl, wie sie ist. „Collapse“ und „Expand“ sind als eigene Aktionen `graph.collapse` und `graph.expand` angemeldet.
- **„Show“ an einem Befund:** `app.show(ids)`. Eine Ansicht, die mehr tun muss als auswählen, meldet sich mit `app.onShow`.
- **Objektauswahl (AP8):** Der Graph nutzt `ObjectPicker` und gibt die Objekte nach Typ und Kennung sortiert hinein (`targetsOf` in `link-options.ts`).
- **Ein anderes Modul, dem die Struktur gehört:** gibt `graphPage` seine Befehle (`StructureCommands`, auch das Löschen) und wie es Schnittstellen speichert (`Interfaces`).
- **Weitere Ebenen:** ein Modul gibt `graphLayers` an; der Graph braucht dafür keine Änderung.
- **Messtests:** vor `openShowcase` `vi.stubEnv('NODE_ENV', 'production')`.

## 10. Stand

- 22.12., 07:20 Zweig angelegt, Bericht begonnen, Pflichtstellen gelesen. Als Nächstes: die Ableitung der Knoten und Linien.
- 07:40 Ableitung als reine Funktionen mit Tests (`structure.ts`, `placement.ts`, `routes.ts`), Texte, Lizenztext. Als Nächstes: der Editor (Gesten als Befehle) und die Fläche.
- 07:55 Fläche, Kopfzeile, Gesten, „Delete“ im echten Fenster (`4817eae` hochgeladen um 08:11).
- 08:30 Anordnen, Suche, Bilder, Maße gegen die benannten Werte.
- 08:47 Messtest, dazu die drei Änderungen für die Geschwindigkeit (`94015db`). Lauf auf drei Systemen: alles bestanden bis auf den Messtest für 500 Kästen, der den Griff eines Subsystems verfehlte.
- 08:58 Griff im Messtest berichtigt; Leertaste zieht die Ansicht jetzt auch über einem Kasten (der neue Test hat den Fehler gezeigt); das Beispielprojekt entsteht ganz im Graph (`05300e3`).
- 09:26 Fehler aus den Läufen auf Mac und Linux behoben (`c537fca`). 09:39 Lauf auf allen drei Systemen bestanden.
- 10:02 Weniger Layout je Bild (`46907b1`). Der Mac-Lauf dazu fand keinen Rechner bei GitHub.
- 10:23 Stufen-Zweig mit AP6b geholt (`4860a76`). 10:39 Lauf auf allen drei Systemen bestanden.
- 11:32 Runde 1: Stufen-Zweig mit AP9 geholt. 12:01 alle Befunde gebaut (`3b648f8`). Der Lauf darauf scheiterte an vier Tests der Tabellen und einem eigenen, die mehr annahmen, als stimmt.
- 12:30 Beides berichtigt (`866c5a3`), Lauf auf allen drei Systemen bestanden.
- 12:55 Zoomen wieder schnell (`a79d41c`). 13:07 Lauf auf allen drei Systemen bestanden, `pnpm test:app` auch hier ganz sauber.
