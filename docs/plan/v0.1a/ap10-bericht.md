# Bericht AP10 Systemgraph

| | |
| --- | --- |
| Zweig | `ap/v0.1a/10-systemgraph` |
| Geprüfter Commit | `4860a76` (mit AP6b); danach nur noch dieser Bericht |
| Basis | `stufe-v0.1a` bei `315f242`; zusammengeführt mit `818046a` (AP6b) |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag sehr hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Der Systemgraph ist ein Editor: anlegen, benennen, verschieben, umhängen, verbinden, Größe ändern, zuklappen, löschen, dazu Ebenen, Filter, mehrere Ansichten, Suche und automatische Anordnung. Jede Geste ist ein Befehl und ein Undo-Schritt, und jede hat einen Weg mit der Tastatur, mit einer Ausnahme: Ein Element ganz aus der Einordnung lösen geht nur mit der Maus (G11). Belegt ist alles gegen den Ersatz-Dienst und am Schaufenster.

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
| G10 | Ableitung als reine Funktion | `packages/ui/src/graph/{structure,placement,routes,steps,arrange}.test.ts` | erfüllt |
| G11 | Jede Geste per Tastatur, Fokus sichtbar | `graph.test.ts` „the keyboard“; `graph-build.test.ts` läuft ganz ohne Maus | erfüllt bis auf eine Lücke: „nicht eingeordnet“, siehe Abschnitt 8 |
| G12 | „Delete“ ohne Graph im Bild | `graph-actions.test.ts` „"Delete" without a graph on the screen“: „10 child elements“, „64 links“, „11 interfaces that would have fewer than two ends“ | erfüllt |
| G13 | Kein Verstoß gegen die Inhaltsrichtlinie, kein Fehler, auch mit Arbeiter | `showcase.complaints` ist am Ende jeder Gruppe leer, auch nach dem Anordnen | erfüllt |

## 3. Prüfbefehle

Auf `4860a76`, hier im Arbeitsverzeichnis:

    $ pnpm check                                  Ende 0
    ok     format (36.1 s)
    ok     types (test) (53.6 s)
    ok     lint (100.1 s)

    $ pnpm test                                   Ende 0
     Test Files  128 passed (128)
          Tests  4389 passed (4389)
    passed: 52, failed: 0

    $ pnpm app:build                              Ende 0

    $ pnpm test:app                               Ende 1
     Test Files  1 failed | 8 passed (9)
          Tests  1 failed | 122 passed (123)

Gescheitert ist eine Zeitgrenze: Anordnen in 2.128 statt 2.000 ms, bei Last 4 bis 5 durch andere Agenten auf demselben Rechner. **Ganz sauber war `pnpm test:app` hier zuletzt auf `c108c75`** mit einem Test mehr, der noch nicht eingecheckt war (119 Tests, geringe Last). `pnpm app:self-test`: Ende 0.

Bei GitHub auf `4860a76`, Lauf 51033172129: Linux, Mac und Windows bestanden, mit Bau und `pnpm test:app` (123 Tests, auf dem Mac 128).

### Messwerte

Bildzeiten in ms, Median / 95 % der Bilder. 500 Kästen: 792 Linien, alles aufgeklappt, Gesamtansicht. 150: 141 sichtbare Kästen mit 609 Linien in einem Projekt mit 5.000 Elementen. Das Projekt dazu ist neu (`packages/testing/src/graph-project.ts`), weil `createLargeProject` von überall nach überall verknüpft; so entstünden Hunderte Knotenpunkte, wie sie kein Gerät hat. Dichte und Verteilung der Verknüpfungen sind die aus Versuch 1.

Lauf 51033172129 bei GitHub auf `4860a76`:

| Messung | Grenze | Linux | Mac (Apple-Chip) | Windows |
| --- | --- | --- | --- | --- |
| 500: Ansicht verschieben | 33,4 / 50,5 | 16,7 / 16,8 | 16,7 / 34,0 | 31,2 / 31,3 |
| 500: zoomen | 33,4 / 50,5 | 16,7 / 16,8 | 16,9 / 32,8 | 15,6 / 15,7 |
| 500: Kasten ziehen | 33,4 / 50,5 | 16,7 / 16,8 | 17,6 / 35,7 | 15,7 / 46,8 |
| 500: Subsystem ziehen | 33,4 / 50,5 | 16,7 / 16,7 | 16,6 / 18,4 | 15,6 / 15,7 |
| 500: erste Darstellung | 1.500 | 240 | 262 | 309 |
| 500: Anordnen im Arbeiter | 2.000 | 881 | 1.063 | 1.261 |
| Bilder während des Anordnens | bedienbar | 16,7 / 16,7 | 16,7 / 17,7 | 15,6 / 15,7 |
| 150: Ansicht verschieben | 20 / – | 16,7 / 16,7 | 16,7 / 33,1 | 15,6 / 15,7 |
| 150: zoomen | 20 / – | 16,7 / 16,7 | 16,9 / 33,8 | 15,6 / 15,7 |
| 150: Kasten ziehen | 20 / – | 16,7 / 16,8 | 16,7 / 18,3 | 15,6 / 15,7 |
| 150: Subsystem ziehen | 20 / – | 16,7 / 33,3 | 16,8 / 48,9 | 15,7 / 46,8 |

Kommt das fertige Ergebnis der Anordnung ins Bild, dauert ein einzelnes Bild bis zu 172 ms.

**Wie knapp es ist.** Am knappsten ist Windows: Kasten ziehen 46,8 von 50,5, Verschieben 31,2 von 33,4. Bildzeiten springen dort in Schritten von 15,6 ms; ein Schritt mehr reißt die Grenze. In den Läufen bei GitHub, die alle Werte lieferten (einer auf `05300e3`, einer auf `c108c75`, drei auf `c537fca`, zwei auf `46907b1`, drei auf `4860a76`), ist keine Grenze gerissen. In den übrigen brach der Test für 500 Kästen vor der Ausgabe ab, weil er den Griff eines Subsystems nicht fand; dort fehlen diese Werte.

**Der Messtest braucht einen Rechner für sich.** Auf dem Rechner der Sitzung ist er auf den Ständen ab `c537fca` fünfmal gescheitert, davon viermal, während die Last durch andere Agenten zwischen 4 und 16 lag: Verschieben bis 50 / 83 ms, Anordnen bis 2,8 s. Einmal riss er bei gemeldeter Last 2 (Kasten ziehen 95 % 66,7 ms, Anordnen 2.090 ms); warum, weiß ich nicht sicher. Bei Last unter 2 hielt er sonst alle Grenzen, in acht Läufen hintereinander. Die Grenzen habe ich nicht angefasst.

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
- Ein Titel, der gerade getippt wurde, war weg, sobald eine andere Anwendung nach vorn kam. Ob das die Ursache des Abbruchs auf dem Mac war, ist eine Vermutung; seit der Änderung ist dieser Test dort in beiden Läufen bestanden.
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

- Der Graph am echten Dienst. Das Fenster kann vor AP7b kein Projekt öffnen. Ebenso das Zusammenspiel mit den echten Tabellen und dem Inspector (Punkt 6): AP8, AP9.
- Echte Grafikkarten und Bildschirme mit doppelter Auflösung. Die Messwerte kommen von Rechnern ohne Grafikkarte.
- Trackpad: Rollen und Zoom sind mit den Ereignissen eines Mausrads geprüft, nicht mit einer echten Geste.
- „Cancel“ und der Abbruch nach fünf Sekunden mit einem Graphen, der wirklich so lange braucht: Die Tests nehmen einen Arbeiter, der nie antwortet.
- Bildschirmleser. Rollen und Namen sind gesetzt, mit einem echten Programm hat es niemand gehört.
- Hoher Kontrast des Systems im Graph.

**Ein Element aus der Einordnung lösen** (`element.move` mit `parent: null`), Frage der Leitung: Im Graph geht das mit der Maus. Man zieht das Element aus dem äußersten Kasten auf die freie Fläche und lässt los; es heißt dann „Not placed“, und alles darin kommt mit (Test „pulls a whole subsystem out of the device …“). In einer Ansicht, die auf ein Teil beschränkt ist (`scope`), geht es nicht. **Mit der Tastatur gibt es keinen Weg:** „Part of“ bietet nur andere Elemente an. Damit ist G11 an dieser Stelle nicht erfüllt. Gebaut habe ich dafür nichts.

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
- 10:02 Weniger Layout je Bild (`46907b1`). Der Mac-Lauf dazu fand keinen Rechner bei GitHub.
- 10:23 Stufen-Zweig mit AP6b geholt (`4860a76`). 10:39 Lauf auf allen drei Systemen bestanden.
