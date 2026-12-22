# Bericht AP10 Systemgraph

| | |
| --- | --- |
| Zweig | `ap/v0.1a/10-systemgraph` |
| Geprüfter Commit | `c537fca`; danach nur noch dieser Bericht |
| Basis | `stufe-v0.1a` bei `315f242` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag sehr hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Der Systemgraph ist ein Editor: anlegen, benennen, verschieben, umhängen, verbinden, Größe ändern, zuklappen, löschen, dazu Ebenen, Filter, mehrere Ansichten, Suche und automatische Anordnung. Jede Geste ist ein Befehl und ein Undo-Schritt, und jede hat einen Weg mit der Tastatur. Alle Abnahmepunkte sind gegen den Ersatz-Dienst und am Schaufenster belegt; Punkt 3 bekommt seinen echten Neustart mit AP6b.

## 2. Abnahmepunkte

Tests ohne Ordner liegen in `apps/desktop/e2e/` und laufen mit `pnpm test:app`: echtes Fenster, echte Maus und Tastatur, die echten Befehle der Module.

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau des Beispielprojekts anlegen und verknüpfen | `graph-build.test.ts` „is all there afterwards, link by link“: 21 Elemente, 13 Schnittstellen und alle Verknüpfungen zwischen Elementen, Schnittstellen, Funktionen und Anforderungen, nur in der Graph-Ansicht angelegt, danach Satz für Satz verglichen. Funktionen und Anforderungen selbst sind vorher da; sie legt eine Tabelle an | erfüllt |
| 2 | Jede Geste ein Befehl und ein Undo-Schritt | `graph.test.ts`: `isOneStep` prüft bei jeder Geste genau eine neue Fassung des Modells, den Namen für „Undo“, denselben Stand nach „Undo“ und nach „Redo“ | erfüllt |
| 3 | Lage und „zugeklappt“ nach Neustart | `graph.test.ts` „has places and collapsed boxes as before after the project was closed and opened“, gegen den Ersatz-Dienst | erfüllt, echter Neustart mit AP6b |
| 4 | Zielwerte aus Versuch 1 | `graph-speed.test.ts`; Werte in Abschnitt 3 | erfüllt auf Linux, Mac und Windows |
| 5 | Keine Linie an einem unsichtbaren Kasten; gehobene Linie mit Anzahl und Liste | `packages/ui/src/graph/structure.test.ts` „for any model and whatever is collapsed“ (vier Eigenschaftstests); `graph.test.ts` „what lies behind a merged line“ | erfüllt |
| 6 | Änderungen von außen sofort im Graph und umgekehrt | `graph.test.ts` „shows in the graph at once what is changed elsewhere …“; umgekehrt liest `isOneStep` jede Geste aus der gemeinsamen Kopie, aus der auch Tabelle und Inspector lesen | erfüllt; mit den echten Tabellen erst nach AP9 |
| 7 | Fenster bedienbar während der Anordnung | `graph-speed.test.ts` „are arranged within 2 seconds, while the window stays usable“: verschiebt die Ansicht, während der Arbeiter rechnet | erfüllt |
| 8 | Vorschau beim Löschen, ein Undo holt alles zurück | `graph-actions.test.ts` „says what the mainboard would take along …“ | erfüllt |
| G9 | Bilder in Hell und Dunkel, Maße gegen die benannten Werte | `graph-look.test.ts`; Bilder `graph*.png` und `delete-dialog*.png` in `apps/desktop/dist/pictures/`. Kasten, Kopfzeile, Raster, Stricharten, Knotenpunkt und Zahl sind gemessen. Neben das Muster gelegt und angesehen | erfüllt |
| G10 | Ableitung als reine Funktion | `packages/ui/src/graph/{structure,placement,routes,steps,arrange}.test.ts` | erfüllt |
| G11 | Jede Geste per Tastatur, Fokus sichtbar | `graph.test.ts` „the keyboard“; `graph-build.test.ts` läuft ganz ohne Maus | erfüllt |
| G12 | „Delete“ ohne Graph im Bild | `graph-actions.test.ts` „"Delete" without a graph on the screen“: „10 child elements“, „64 links“, „11 interfaces that would have fewer than two ends“ | erfüllt |
| G13 | Kein Verstoß gegen die Inhaltsrichtlinie, kein Fehler, auch mit Arbeiter | `showcase.complaints` ist am Ende jeder Gruppe leer, auch nach dem Anordnen | erfüllt |

## 3. Prüfbefehle

Alle auf `c537fca`, hier im Arbeitsverzeichnis, wenn nichts anderes dabeisteht.

    pnpm check
    @@A@@

    pnpm test
    @@B@@

- `pnpm app:build`: Ende 0. `pnpm app:self-test`: Ende 0.
- `pnpm test:app`: @@C@@

### Messwerte

Bildzeiten in ms, Median / 95 % der Bilder. 500 Kästen: 792 Linien, alles aufgeklappt, Gesamtansicht. 150: 141 sichtbare Kästen mit 609 Linien in einem Projekt mit 5.000 Elementen. Das Projekt dazu ist neu (`packages/testing/src/graph-project.ts`), weil `createLargeProject` von überall nach überall verknüpft; so entstünden Hunderte Knotenpunkte, wie sie kein Gerät hat. Dichte und Verteilung der Verknüpfungen sind die aus Versuch 1.

Lauf bei GitHub auf `c537fca` (Nr. 51021974013), alle drei Systeme bestanden:

| Messung | Grenze | Linux | Mac (Apple-Chip) | Windows |
| --- | --- | --- | --- | --- |
| 500: Ansicht verschieben | 33,4 / 50,5 | 16,7 / 33,3 | 16,7 / 17,7 | 15,6 / 31,3 |
| 500: zoomen | 33,4 / 50,5 | 16,7 / 16,7 | 17,2 / 33,2 | 15,6 / 15,7 |
| 500: Kasten ziehen | 33,4 / 50,5 | 16,7 / 33,3 | 16,7 / 19,9 | 15,6 / 31,3 |
| 500: Subsystem ziehen | 33,4 / 50,5 | 16,7 / 16,7 | 16,7 / 18,1 | 15,6 / 15,7 |
| 500: erste Darstellung | 1.500 | 252 | 242 | 300 |
| 500: Anordnen im Arbeiter | 2.000 | 844 | 632 | 986 |
| Bilder während des Anordnens | bedienbar | 16,7 / 16,8 | 16,7 / 17,7 | 15,6 / 15,7 |
| 150: Ansicht verschieben | 20 / – | 16,7 / 16,7 | 17,4 / 33,4 | 15,6 / 15,7 |
| 150: zoomen | 20 / – | 16,7 / 16,7 | 17,3 / 33,7 | 15,6 / 15,7 |
| 150: Kasten ziehen | 20 / – | 16,7 / 16,7 | 16,7 / 18,2 | 15,6 / 15,7 |
| 150: Subsystem ziehen | 20 / – | 16,7 / 49,9 | 16,8 / 33,4 | 15,7 / 31,3 |

Kommt das fertige Ergebnis der Anordnung ins Bild, dauert ein einzelnes Bild bis zu 141 ms.

**Der Messtest braucht einen Rechner für sich.** Auf dem Rechner der Sitzung ist er zweimal gescheitert, während ein anderer Agent arbeitete (Last 11 bis 16 auf 4 Kernen): Verschieben 50 / 83 ms, Anordnen 2,8 s. Bei geringer Last hielt er dort alle Grenzen. Die Grenzen habe ich nicht angefasst. Wer ihn dort laufen lässt, muss die Last kennen.

Von drei Läufen davor ist auf keinem System eine Zeitgrenze gerissen. Gescheitert sind sie an Fehlern, die sie gezeigt haben und die behoben sind: am Griff des Messtests (die Ansicht läuft am Rand mit, je schneller der Rechner, desto weiter) und an zwei echten Fehlern auf dem Mac (Abschnitt 5, „Fehler, die erst die Tests gezeigt haben“).

Was dafür nötig war:

- **Feste Funktionen für React Flow.** Mit neuen Funktionen je Bild zeichnet die Bibliothek alle Kästen und Linien neu.
- **Gestrichelte Linien Strecke für Strecke** (`Route.stretches`). Der Browser strichelt eine Linie mit Ecken von Anfang bis Ende, und das für jede Kachel des Bildes; eine einzelne gerade Strecke nur dort, wo sie zu sehen ist. Rechenzeit für das Zeichnen beim Verschieben je Bild: vorher 52 ms, nachher 27 ms. Das Aussehen bleibt gleich, auch der Rhythmus der Striche.
- **Jeder Kasten wird für sich angeordnet,** von innen nach außen, statt alles in einem. Vorher rund 3,1 bis 4,2 s. Die Richtung wechselt je Ebene; sonst wird ein großes Projekt zwölfmal so breit wie hoch.
- **Das Schaufenster baut unter Vitest das React für Entwickler,** weil `NODE_ENV` dort `test` ist. Der Messtest stellt für sich auf `production`, wie in der ausgelieferten Anwendung.

Der Rückfall aus `docs/design.md`, 9.12, wurde nicht gebraucht.

## 4. Was gebaut wurde

- `packages/ui/src/graph/`: die Ableitung (`structure`, `placement`, `routes`, `flow`), die Gesten als Befehle (`steps`, `editor`), die Anordnung im Arbeiter (`arrange`, `arranger`, `arrange-worker`), Fläche, Kopfzeile, Tastatur und Menüs. Nach außen: `graphPage({ commands, title })`.
- `packages/ui/src/delete/`: die Aktion „Delete“ mit Rückfrage. `selection-actions.tsx` hängt sie und „Show in graph“ immer ein, sobald ein Projekt offen ist.
- `packages/ui/src/components/picker.tsx`: die Objektauswahl aus 8.9.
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

`packages/ui/src/window/app-window.tsx` (erlaubt am 22.12.2026): ein Import und die Zeile, die den immer vorhandenen Baustein `<SelectionActions />` neben `<ProjectActions />` einhängt.

### Geänderte Tests

`apps/desktop/e2e/showcase.test.ts`, eine Zeile, erlaubt am 22.12.2026, im Test „offers in its menu what the object with the focus allows, not what a control needs itself“: `page.locator('[data-object-actions]')` wurde zu `page.locator('[data-object-actions]').filter({ has: disciplines() })`. Der Test nahm an, dass es im Fenster nur ein solches Element gibt; seit der Graph `objectArea` trägt, stimmt das nicht mehr. Keine Erwartung ist geändert.

    vorher:  Error: locator.click: Error: strict mode violation: locator('[data-object-actions]') resolved to 2 elements
    nachher: der Test besteht

## 5. Entscheidungen

**Abgeleitet, weil Design oder Auftrag nichts Genaues sagen.** Der Nutzer sieht es:

- Ein neues Element entsteht erst mit seinem Titel. So bleibt es ein Befehl; `Esc` legt nichts an.
- „Part of“ und „Contains“ unter „Link to“ hängen ein Element per Tastatur um. Die Ecke eines ausgewählten Subsystems nimmt den Fokus; Pfeiltasten ändern die Größe.
- Mit `⇥` kommen nach den Kästen die Linien, danach die nächste Zone.
- Ein drittes Ende bekommt eine Schnittstelle, wenn man ein Element auf ihre Linie oder ihren Knotenpunkt zieht.
- Ohne gespeicherte Lage liegen Kästen in Reihen; gespeichert wird das nicht. Wird ein Kasten größer, weil er aufgeklappt wird, machen seine Nachbarn in der Anzeige Platz; ihre gespeicherte Lage bleibt.
- „New view“ beginnt als Kopie der gezeigten Ansicht. Die erste lässt sich nicht löschen.
- Eine Auswahl von außen klappt auf, schaltet die Ebene ein und hebt einen Filter auf, soweit nötig. Das ist ein eigener Undo-Schritt.
- Gelöscht wird ohne Rückfrage, wenn nur die Lage in der Struktur mitgeht. Die eigenen Enden einer Schnittstelle zählen nicht als Folge.
- Wird es in der Kopfzeile eng, wandern Zoom und „Arrange“, dann die Suche, dann die Ebenen in das Menü „More“.
- Unter 50 % ist die Doppellinie ganz dunkel; ihr heller Kern hätte sie sonst verschwinden lassen. Im Muster sieht sie dort ebenso aus.
- Während die neue Anordnung zur Ansicht da liegt, lässt sich nichts ändern.
- Texte ohne wörtliche Vorgabe, abgeleitet nach 17.1: `Clear filter` im Graph, `More`, `… that this link allows`, die Einzahlformen beim Löschen, `They are no longer placed in the structure.`, `They move up one level.`, `Deleted the link.`, `Deleted 3 objects.`, `There are newer changes. Undo them first.`

**Technik:**

- Der Graph kennt keinen Befehl von `architecture`; das Modul gibt sie hinein (`StructureCommands`).
- `element.move` verwirft Größe und „zugeklappt“. Der Graph schickt sie im selben Schritt mit `view.setNodes` nach.
- React Flow blendet seinen Hinweis auf den Hersteller aus. Die Lizenz (MIT) erlaubt das; der Hersteller bittet zahlende Nutzer, ihn stehen zu lassen oder ein Abo zu nehmen. Das kann die Leitung anders entscheiden.

**Fehler, die erst die Tests gezeigt haben,** jeder mit einem Test, der vorher scheiterte:

- Die Leertaste zog über einem Kasten den Kasten statt der Ansicht.
- Die Objektauswahl nach „Link to“ schloss sich sofort wieder, wenn ein Bild spät kam: Der Kasten bekam den Fokus erst danach zurück.
- Ein Titel, der gerade getippt wurde, war weg, sobald eine andere Anwendung nach vorn kam. Ob das die Ursache des Abbruchs auf dem Mac war, ist eine Vermutung; seit der Änderung ist der Lauf dort einmal bestanden.
- „Redo“ fragte nach dem Namen einer neuen Ansicht ein zweites Mal.
- Nach dem Löschen einer Linie ging die nächste Taste ins Leere.
- Ein ausgewählter Kasten verlor unter dem Zeiger die Farbe der Auswahl.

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

- Der echte Neustart (Punkt 3) und das Zusammenspiel mit den echten Tabellen und dem Inspector (Punkt 6): AP6b, AP8, AP9.
- Echte Grafikkarten und Bildschirme mit doppelter Auflösung. Die Messwerte kommen von Rechnern ohne Grafikkarte.
- Trackpad: Rollen und Zoom sind mit den Ereignissen eines Mausrads geprüft, nicht mit einer echten Geste.
- „Cancel“ und der Abbruch nach fünf Sekunden mit einem Graphen, der wirklich so lange braucht: Die Tests nehmen einen Arbeiter, der nie antwortet.
- Bildschirmleser. Rollen und Namen sind gesetzt, mit einem echten Programm hat es niemand gehört.
- Hoher Kontrast des Systems im Graph.

**Bekannte Grenzen:**

- Linien weichen Kästen nicht aus. Sie laufen dahinter durch, und Beschriftungen können sich treffen.
- Gepunktete Linien zeigen in kleinen Zoomstufen Lücken, weil die Striche dann schmaler sind als ein Bildpunkt. Im Muster ist es ebenso. Vorschlag: ein eigener benannter Wert mit längeren Strichen unter 50 %. Das wäre eine Änderung am Design; ich habe es nicht getan.
- Eine Beziehung zu einer Schnittstelle, die als Linie gezeichnet ist, sieht man nicht. Anlegen lässt sie sich.
- Eine Schnittstelle ohne jedes Ende wird nicht gezeichnet.

## 9. Für die Nachbarn

- **„Delete“ (AP9, AP11):** nur die gemeinsame Auswahl setzen und `app.actions.run('object.delete')` aufrufen, oder die Taste wirken lassen (`objectArea('object.delete', …)`). Rückfrage, Befehl und Meldung kommen von selbst.
- **„Show in graph“ (AP9, AP11):** ebenso `app.actions.run('object.show-in-graph')`. Es ist aus, wenn der Graph das ausgewählte Objekt nicht zeigen kann.
- **Eigene Aktion einer Ansicht unter demselben Namen:** geht vor, egal wer sich zuerst anmeldet (`use-standing-action.ts`).
- **Objektauswahl (AP8):** `components/picker.tsx`. Ihr CSS hängt an `graph.css`; wer sie ohne den Graph braucht, bindet `picker.css` selbst ein.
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
