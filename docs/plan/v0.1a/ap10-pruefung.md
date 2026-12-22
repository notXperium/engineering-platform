# Prüfbericht AP10 Systemgraph

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a731a39ab3c266da6`; 383.090 Tokens, 25,9 Minuten). Entscheidungen der Leitung zu den Befunden: `docs/plan/v0.1a/ap10-auftrag.md`, „Korrektur, Runde 1“.

Modell: Fable 5.2 (`claude-fable-5-2`). Geprüft: `af0dc69` gegen `818046a`, im eigenen Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a731a39ab3c266da6`. Eigene Protokolle: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap10/`. Das Arbeitsverzeichnis ist wieder sauber (`git status` leer).

## 1. Urteil

**Nicht bestanden.** Die Ableitung, die Befehle, die Importgrenzen und die Messung sind in Ordnung und gut getestet. Drei Befunde der Stufe „muss“ stehen dem Zusammenführen entgegen: Ein Undo kann von selbst einen neuen Befehl auslösen und damit Redo löschen, der Fokus geht nach Löschen und Umhängen verloren, und der Schutz der Meldung „Undo“ hat keinen Test.

Selbst ausgeführt auf `af0dc69`: `pnpm check` Ende 0; `pnpm test` 128 Dateien, 4.389 Tests, „passed: 52“; `pnpm app:build` Ende 0; `pnpm app:self-test` Ende 0; `pnpm test:app` 9 Dateien, 123 Tests, Ende 0 (Last dabei 0,9 bis 2). Das deckt sich mit dem Bericht.

## 2. Abnahmepunkte

| Nr. | Stand | Beleg |
| --- | --- | --- |
| 1 | erfüllt | `graph-build.test.ts`, bei mir bestanden; den Test habe ich nicht Zeile für Zeile gelesen |
| 2 | erfüllt für die Gesten; siehe Befund 1 | `isOneStep` an 36 Stellen (genau eine Fassung, Name, Undo, Redo). Mehrere Befehle gehen als `batch` (`editor.ts:360-380`) |
| 3 | erfüllt gegen den Ersatz-Dienst | `graph.test.ts:747` |
| 4 | erfüllt | `graph-speed.test.ts`; Grenzen ungelockert (33,4 / 50,5; 20; 1.500; 2.000). Werte unten |
| 5 | erfüllt | `structure.test.ts` (vier Eigenschaftstests), `graph.test.ts:571-625`; dazu eigene, strengere Probe ohne Fund |
| 6 | erfüllt, soweit ohne AP8 und AP9 prüfbar | `graph.test.ts:687` |
| 7 | erfüllt | `graph-speed.test.ts:184`, echter Arbeiter, Bilder im Median 15,6 bis 16,7 ms während des Rechnens |
| 8 | erfüllt | `graph-actions.test.ts:36-75`; Bild `delete-dialog.png` gleicht 15.3 |
| G9 | erfüllt, mit Befunden 6 und 7 | `graph-look.test.ts`; Bilder `graph*.png`, `delete-dialog*.png` angesehen, hell und dunkel |
| G10 | erfüllt | `structure`, `placement`, `routes`, `steps`, `arrange` je mit Tests |
| G11 | **nicht erfüllt** | Befund 2; dazu die gemeldete Lücke „nicht eingeordnet“ |
| G12 | erfüllt | `graph-actions.test.ts:27-106`: „10 child elements“, „64 links“, „11 interfaces …“ |
| G13 | erfüllt | `complaints` leer in allen Gruppen und in meinen Proben; Richtlinie des Fensters unverändert (kein Unterschied unter `apps/desktop/src`); Arbeiter liegt als eigene Datei im Bau (`out/renderer/assets/arrange-worker-*.js`) |

Messwerte aus dem Protokoll des Laufs 51036664606 (`af0dc69`), Median / 95 %: Linux 500: 16,7 / 33,4 (verschieben), 16,7 / 16,7 (zoomen), 16,7 / 33,4 (Kasten), 16,7 / 16,7 (Subsystem); erste Darstellung 283 ms; Anordnen 894 ms. Mac: 16,7 bis 16,9 / höchstens 34,0; 237 ms; 703 ms. Windows: 31,2 / 31,3 (verschieben), sonst 15,6 bis 15,7 / höchstens 31,3; 301 ms; 1.201 ms. 150 von 5.000: alle Mediane 15,6 bis 17,3. Die Tabelle im Bericht stimmt Zahl für Zahl mit dem Protokoll des Laufs 51033172129 überein (auch „172 ms“).

## 3. Gegenproben

| Was ich verändert habe | Ergebnis |
| --- | --- |
| `structure.ts`: Linien je Paar bündeln statt heben | bemerkt: 2 Tests in `structure.test.ts` |
| `structure.ts`: Linie endet am versteckten Element selbst | bemerkt: 9 Tests, darunter „no line ends at a box that is not there“ |
| `structure.ts`: Knotenpunkt im Kasten des ersten Endes statt im innersten gemeinsamen | bemerkt: 3 Tests |
| `steps.ts`: Umhängen schickt Größe und „zugeklappt“ nicht nach | bemerkt: `steps.test.ts` |
| `delete/plan.ts`: alle entfernten Verknüpfungen zählen; nie fragen | bemerkt: je 1 Test in `plan.test.ts` |
| `graph/layers.ts`: Ebenen ausgeblendeter Module bleiben | bemerkt: `graph.test.ts` „has no layer of a module that is hidden“ |
| `delete/delete-selection.tsx:130`: „Undo“ der Meldung nimmt immer den letzten Schritt zurück | **keiner bemerkt** (`graph.test.ts`, `graph-actions.test.ts` grün) → Befund 3 |

## 4. Befunde

**1. muss: Ein Undo löst von selbst einen neuen Befehl aus; Redo ist danach weg.**
`packages/ui/src/graph/editor.ts:350-355` und `407-411`, `steps.ts:353-393`, zusammen mit `packages/ui/src/state/app.ts:137-146`. Jede Auswahl, die nicht aus dem Graph kommt, schickt `revealStep` als Befehl (aufklappen, Ebene einschalten, Filter aufheben). Nach Undo wählt `app.ts` das betroffene Objekt aus, wenn die aktive Ansicht seinen Typ nicht zeigt; das ist für den Graph eine Auswahl von außen.
Beleg (eigene Probe am Schaufenster, Graph im Bild, Ebene „Requirements“ aus): `object.update` an REQ-001, dann Undo. Vorher Fassung 1 „Rename requirement“; nachher Fassung 3, oben auf dem Stapel „Edit view“, 11 Knoten der Ebene im Bild, „Redo“ deaktiviert. Ebenso ohne Undo: Auswahl von REQ-001 von außen ergibt Fassung +1 „Edit view“, `layers: ["requirements"]`, und ein vorher mögliches „Redo: Rename element“ ist weg.
Folge: Wer nur etwas anklickt (Inspector, Prüfleiste), ändert die gespeicherte Ansicht und verliert Redo. Vorschlag: Aufklappen und Einschalten nur bei ausdrücklichem „Show in graph“ und „Show“ (so steht es in `docs/design.md`, Zeile 912); eine bloße Auswahl rückt nur ins Bild, was schon zu sehen ist, oder den zugeklappten Kasten darum. Zuerst ein Test: Undo einer Änderung an einer Anforderung lässt Redo stehen. Kleiner Nebenfund an derselben Stelle: `steps.ts:365` hebt den Filter nach Beziehungen auch auf, wenn die Kennung unbekannt oder eine `contains`-Verknüpfung ist.

**2. muss: Der Fokus fällt nach Löschen und nach Umhängen per Tastatur auf die Seite (G11).**
`packages/ui/src/graph/surface.tsx:198-222` (`useFocusAfterwards`), `editor.ts:782-791`. Beleg (eigene Proben, je nach `settled()` gelesen):
- Kasten mit `⌫` gelöscht, ohne und mit Rückfrage: `document.activeElement` ist `BODY`; `⌘A` danach wählt 0 Kästen.
- Linie mit `⌫` gelöscht: ebenfalls `BODY`. Der Test `graph-actions.test.ts:112-122` besteht nur, weil `isOneStep` vor der Prüfung noch Undo und Redo ausführt. Damit stimmt die Aussage des Berichts „Nach dem Löschen einer Linie ging die nächste Taste ins Leere … mit einem Test“ nicht.
- „Part of“ per Tastatur (EL-016 nach Faceplate, auch EL-018): `BODY`; `⇥` landet danach bei „Hide navigation“. `graph.test.ts:505-517` prüft den Fokus nicht.
- Zuklappen und Aufklappen per Tastatur: Fokus bleibt am Kasten (in Ordnung).
Vermutete Ursache: Der Effekt läuft, wenn sich `nodes` und `edges` ändern; die Bibliothek entfernt das Element erst danach. Zuerst Tests, die den Fokus direkt nach der Geste lesen.

**3. muss: Der Schutz der Meldung „Undo“ hat keinen Test.**
`packages/ui/src/delete/delete-selection.tsx:130-135`. Am Code gelesen und in einer Probe gesehen: Liegt etwas Neueres darüber, bleibt die Fassung gleich, und die Meldung sagt „Can’t undo: there are newer changes. Undo them first.“ Ein falscher Schritt kann so nicht zurückgenommen werden. Die Gegenprobe (Schutz entfernt) blieb aber grün. Nötig: ein Test mit einem Befehl zwischen Löschen und Klick auf „Undo“. Die Lücke gegen 15.5, Regel 5 (kein gezieltes Undo) bleibt eine Entscheidung der Leitung.

**4. sollte: Eine Notiz mit Verknüpfungen wird mit Rückfrage gelöscht.** `delete/plan.ts:107` und `129`. Probe: Notiz über zwei Objekte, „Delete“ zeigt „Delete “Probe note”? This also affects: 2 links“. `docs/design.md`, 15.3, nennt „eine Notiz“ unter „Löschen ohne Folgen“. „Ohne Rückfrage, wenn nur die Lage in der Struktur mitgeht“ halte ich für richtig abgeleitet.

**5. sollte: Zwei Fassungen der Objektauswahl, mit denselben CSS-Klassen.** `packages/ui/src/components/picker.tsx` und `picker.css` (AP10) gegen `packages/ui/src/fields/object-picker.tsx` und `fields.css:81-125` (AP9, `200321c`). Beide sind der Baustein aus 8.9 und benutzen `.picker`, `.picker__search`, `.picker__list`, `.picker__item` mit verschiedenem Aufbau; nach dem zweiten Zusammenführen stören sich die Regeln. Kleinster Weg: eine Fassung behalten, die von AP9 (hat `onClear` für einen Eintrag ohne Objekt und zeichnet nur sichtbare Zeilen), um `recent` und die Sortierung aus AP10 ergänzen, nach `components/` legen; im Graph ändert sich eine Stelle (`graph/link-menu.tsx:129`). Tun sollte es das Paket, das als zweites zusammengeführt wird, vor AP8 und AP11.

**6. sollte: Beschriftungen und Linien im dichten Projekt (Entscheidung zum Design nötig).**
- `graph.css:454-464`, `flow.ts:25`: Die Beschriftung darf 140 breit sein, zwischen zwei Kästen einer Reihe sind nach dem Muster aber nur 124 frei, und Kästen liegen über Beschriftungen. In `graph.png` fehlt deshalb der Anfang („2S, MCLK GPIO0, BCL…“). Abschnitt 9.4 verlangt nur „mittig, höchstens 140, dann gekürzt“; das Muster zeigt nur kurze Texte. Vorschlag: auf die freie Strecke kürzen.
- Linien laufen hinter Kästen durch (im Bericht genannt). In `graph-merged-list.png` läuft die Doppellinie Mainboard zu SAMD21 firmware hinter „ESP32 firmware“ durch und verdeckt die gepunktete Linie zwischen den beiden Firmware-Kästen; es sieht aus wie eine Doppellinie zwischen ihnen. 9.4 verlangt kein Ausweichen, nur „nie unter der Fläche eines Subsystems“; das ist eingehalten.

**7. sollte: Unter 50 % fehlt der helle Kern der Doppellinie.** `graph.css:593`. Das Muster führt im Abschnitt `#zoom` beide Pfade (`g-edge--merged` und `g-edge--merged-core`); die Aussage „im Muster sieht sie ebenso aus“ ist am Muster nicht belegt (nicht gerendert). Die Linie sieht dann aus wie eine dicke durchgezogene, gegen 9.5 („nie zu verwechseln“); die Zahl bleibt. Das ist eine sichtbare Änderung und gehört unter „Änderungen seit der Design-Runde“ oder zurück. Gepunktete Linien mit Lücken: gleicher benannter Wert wie im Muster, kein Befund.

**8. sollte: „Keep arrangement“ scheitert, wenn dazwischen gelöscht wurde.** `editor.ts:825-831`. Probe: Kasten auswählen, „Arrange“, dann „Delete“ aus dem Menü: gelöscht wird, danach meldet „Keep arrangement“ „The object does not exist.“, das Band bleibt. „Lässt sich nichts ändern“ gilt also nicht für Löschen, Undo und Änderungen von anderswo. Vorschlag: beim Übernehmen nur Einträge schicken, die es noch gibt.

**9. sollte: Umhängen per Tastatur verliert Größe und „zugeklappt“.** `steps.ts:321`. Mit der Maus bleiben sie (ein `batch`, in `steps.test.ts` belegt); per „Part of“ entfällt der ganze Eintrag (Probe: EL-018 `collapsed` vorher, danach kein Eintrag). Beides passt zu 01-datenschema.md, 7.6, ist aber uneinheitlich. In anderen Ansichten entfällt der Eintrag wie vorgesehen.

**10. sollte: Eigenschaftstests enger als die Vorgabe der Leitung.** `structure.test.ts:404-444`: beliebige Bäume, Zugeklapptes, Schnittstellen bis 5 Enden. Es fehlen Ebenen mit Funktionen und Anforderungen, Filter nach Fachgebiet, `scope`, und jede Eigenschaft zum Knotenpunkt. Meine Probe mit all dem (3.000 Fälle, 618 Knotenpunkte, 248 gehobene Linien: Enden vorhanden, nichts doppelt, Anzahl stimmt, Knotenpunkt im innersten gemeinsamen Kasten, je sichtbarem Ende eine Linie) fand keinen Fehler. Die Probe sollte als Test in den Zweig.

**11. sollte: Messwerte ohne Rohdaten im Zweig; Windows knapp.** Die Tabelle im Bericht stützt sich nur auf Protokolle bei GitHub. Die Zeilen `[speed]` sollten als Datei unter `docs/plan/v0.1a/` liegen. Windows, 500 Kästen, verschieben: 31,2 von 33,4; ein Takt mehr reißt die Grenze. Das neue Projekt (`packages/testing/src/graph-project.ts`) ist eine faire Probe: 1,5 Verbindungen je Element, 55 / 25 / 20 wie in Versuch 1, vier Ebenen tief, 792 Linien bei 500 und 609 Linien bei 141 Kästen (Versuch: 750 und 391). Etwas leichter ist nur das gezogene Subsystem (10 statt rund 20 Unterelemente). `graph-speed.test.ts:202-207` prüft nicht, dass sich die Ansicht während des Rechnens wirklich bewegt hat; gemessen sind die Bildzeiten.

**12. sollte: Namen eines Moduls fest in `ui`; kein einzelner Zugang zu React Flow.** `delete/plan.ts:73` nennt `element.delete`, `plan.ts:107` und `graph/structure.ts:22-24` nennen `connects` und `interface`, während der Graph `element.create`, `element.move`, `interface.connect` über `StructureCommands` bekommt. Der Auftrag hat `element.delete` dort verlangt; die Importgrenzen halten (`pnpm check`). React Flow steckt in zehn Dateien von `graph/`, auch in der reinen Funktion `routes.ts`; Typen von ELK stehen in `arranger.ts`. Außerhalb von `graph/` bindet es niemand ein.

**13. sollte: Hinweise für die Nachbarn.** (a) `system-graph-page.ts:10` nennt jetzt `view` unter `shows`; das gilt auch für Tabellen-Ansichten von AP9 und steuert in `app.ts:140-144`, ob nach Undo ausgewählt wird. Beim Zusammenführen mit AP9 prüfen. (b) Ein Rechtsklick wählt im Graph nichts aus, und Abschnitt 9 des Berichts nennt für das Kontextmenü um die Fläche keinen Anschluss; AP11 braucht ihn. „Collapse“ und „Expand“ sind als eigene Aktionen angemeldet (`graph-actions.tsx`), das reicht.

**Zu den Fragen der Leitung, ohne Befund:**
- Geschützte Dateien: nur `third-party-notices.ts` und sein Test, wie erlaubt; die Liste greift nur ohne eigenen Text, „ohne Text bricht der Bau ab“ bleibt und ist getestet. Der beigelegte Text hat dieselbe Prüfsumme wie `LICENSE` in `react` 19.3.1 (`da6d3703…`). `elkjs` steht in der Lizenzliste der gebauten Anwendung mit EPL-Text und Bezugsquelle.
- Geänderte Tests: `showcase.test.ts` nur ein engerer Zugriff, keine Erwartung gelockert. Sonst von AP7a, AP6b, AP9 nichts geändert außer den zwei Zeilen in `app-window.tsx`.
- Vorgaben aus Versuch 1: Knoten und Kanten von außen mit erhaltener Identität (`flow.ts`, `reuse.ts`), `memo`, kleine Zoomstufe nur per Klasse, Anschlusspunkte per `visibility`, Arbeiter mit 5 s Grenze und Meldung aus 15.3, nur sichtbare Kästen an ELK, kein `extent`, `onlyRenderVisibleElements={false}`, Verschieben mit mittlerer Taste, Leertaste und Rollen: eingehalten. `dragging` setzt die Ableitung nicht selbst; die Klasse erscheint trotzdem (im Messtest geprüft).
- Tasten ohne Haupttaste: Probe mit offener Liste hinter einer Linie, offener Objektauswahl und beim Tippen eines Titels: `⌫`, `⇧1`, `F2` ändern nichts am Modell. `objectArea` ist richtig gesetzt, ein Klick neben die Kästen gibt der Fläche den Fokus (`surface.tsx:261-265`).
- Ausgeblendete Module: Suche, Liste hinter der Linie und Objektauswahl lesen aus `visible.graph`; die Löschvorschau nennt nur Zahlen. Die Zahl „ausgeblendet“ nennt nach `docs/design.md`, Zeile 1353, der Inspector, nicht der Graph.
- „None“ unter „Part of“: Nichts spricht dagegen; AP9 hat den Eintrag schon (`onClear`). Bedingungen: nicht anbieten, wenn das Element schon nicht eingeordnet ist; in einer Ansicht mit `scope` entweder weglassen wie bei der Maus oder hinnehmen, dass das Element aus dem Bild fällt; „Part of“ muss auch erscheinen, wenn es sonst kein Ziel gibt. Weitere Geste ohne Tastaturweg: ein Element gleich „nicht eingeordnet“ anlegen (Maus: Doppelklick neben das Gerät; `⌘N` legt immer in das Gerät). Ein drittes Ende geht per Tastatur von der Schnittstelle aus (`⌘L`, „Connects“).
- Übrige Ableitungen (Element erst mit Titel, `⇥` zu den Linien, drittes Ende durch Ziehen, „New view“ als Kopie): passen zu 9.x und 14.x. Die Lage des Knotenpunkts verwirft der Kern selbst (`packages/core/src/engine/positions.ts`); das gehört nicht zu AP10.

## 5. Nicht geprüft

- Mac und Windows selbst: nur über die Protokolle der Läufe 51036664606 und 51033172129 gelesen.
- Der Graph am echten Dienst und in der ausgelieferten Anwendung (kann vor AP7b kein Projekt öffnen).
- Das Muster `03-systemgraph.html` nicht gerendert; verglichen habe ich Bilder des Baus mit dem Quelltext des Musters und `docs/design.md`.
- `graph-header.tsx`, `box-views.tsx`, `line-views.tsx`, `merged-links.tsx`, `resize-edges.tsx`, `stage.ts`, `geometry.ts` und `graph-build.test.ts` nur in Ausschnitten gelesen; `placement.test.ts`, `routes.test.ts`, `arrange.test.ts` nur ausgeführt.
- Ob jeder der sechs „Fehler aus den Tests“ vorher wirklich scheiterte: nicht nachgestellt. Fünf Tests gibt es und sie passen; der sechste (Fokus nach dem Löschen) belegt es nicht, siehe Befund 2.
- Trackpad, Bildschirmleser, hoher Kontrast, echte Grafikkarte.
- `hideAttribution`: Sache der Leitung.

---

# Nachtrag zum Prüfbericht AP10, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: zusammenführen. „Neu“ 1 (in einer Ansicht mit `scope` bietet „Part of“ auch Elemente außerhalb des Teils an) geht als kleiner Rest an AP11; 2 und 3 sind vorgemerkt.

Modell: Fable 5.2 (`claude-fable-5-2`). Geprüft: `f5507da` gegen `af0dc69` (Runde 1) und gegen `a285819` (Stufe mit AP9), im Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a731a39ab3c266da6`; es ist wieder sauber. Protokolle: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap10/` (`r1-probe1.log`, `r1-probe2.log`, `r1-graph.log`, `ci3/`).

## Urteil

**Bestanden.** Alle drei „muss“ und G11 sind behoben und durch eigene Proben am Schaufenster belegt; die Gegenprobe zu Befund 3 scheitert jetzt. Offen bleiben nur drei kleine Hinweise (unten, „Neu“), keiner hindert das Zusammenführen.

Selbst ausgeführt (keine vollen Läufe): die Tests unter `packages/ui/src/graph`, `packages/ui/src/delete` und `window.test.tsx` (10 Dateien, 194 Tests, grün); am Schaufenster `graph.test.ts` (50 Tests), `graph-actions.test.ts`, `graph-look.test.ts`, `graph-focus.test.ts` und drei eigene Probedateien. Lauf 51066066115 auf `f5507da` im Protokoll gelesen: 4.654 bis 4.660 und 168 bis 173 Tests je System, alles bestanden.

## Je Befund

| Befund | Stand | Beleg |
| --- | --- | --- |
| 1 (muss) | behoben | Probe: Undo und Redo einer Änderung an REQ-001 und FN-001 bei Graph im Bild: Fassung nur +1, „Redo“ bleibt, die Ansicht ist Byte für Byte gleich lang, keine Ebene erscheint. Auswahl von außen (Element im zugeklappten Kasten, Anforderung, Funktion mit Element, Verknüpfung, Schnittstelle, unbekannte Kennung): Fassung und „Redo“ unverändert, nichts klappt auf. `revealStep` hat nur noch zwei Wege: „Show in graph“ und `app.onShow` (`editor.ts:435`, `graph-page.tsx:174`). Nach `session.reloaded` gibt es damit keinen Weg zu einem Befehl; nicht eigens nachgestellt |
| 1, `onShow` | richtig | `app.ts`: ein Zusatz und der eine Aufruf in `show`, nur wenn die aktive Seite den Typ zeigt. Es hört nur der Graph zu, und nur solange er die aktive Seite ist (`workspace.tsx:36` zeichnet nur diese). Probe: `app.show` auf EL-012 im zugeklappten Mainboard klappt auf, ein Schritt „Expand subsystem“. Tabellen und Baum sind nicht berührt |
| 1, Nebenfund | behoben | `steps.ts:397-404`, Test „clears a filter for relations only for a link that it hides“ |
| 2 (muss) | behoben | Probe direkt nach der Geste, ohne Undo und Redo: Kasten ohne Rückfrage gelöscht, Fokus am Kasten darum (Faceplate), `⌘A` wählt 19; mit Rückfrage, Fokus am Gerät, `⇥` geht weiter zu Mainboard; Linie gelöscht, Fokus auf der Fläche, `⌘A` wählt 19; „Part of“ per Tastatur, Fokus am Kasten selbst, Pfeiltaste verschiebt ihn. Dazu `graph-focus.test.ts` (7 Fälle) |
| 3 (muss) | behoben | Gegenprobe (Schutz in `delete-selection.tsx` entfernt): „takes back nothing when something newer lies above it, and says so“ scheitert |
| G11 | behoben | Probe: „None“ steht als Erstes und löst aus der Einordnung, ein Schritt „Move element“, Fokus bleibt am Kasten. Ist das Element schon draußen, fehlt „None“, „Part of“ bleibt mit den Zielen. Mit `scope` fehlt „None“. Eine Geste ohne Tastaturweg habe ich nicht mehr gefunden |
| 14.4 | behoben | Probe: `⌘N` ohne ausgewählten Kasten legt „Loose part“ ohne übergeordnetes Element an; mit `scope` liegt das neue Element im Teil |
| 4 | behoben | Test „asks nothing, although it is linked with two objects“ (bei mir grün) |
| 5 | behoben | `components/picker.tsx` und `picker.css` sind weg; `git diff a285819 f5507da -- packages/ui/src/fields packages/ui/src/table packages/ui/src/components` ist leer, also nichts an `object-picker.tsx` geändert. „Zuletzt benutzt“ (8.9) fehlt im Graph, bis AP8 es ergänzt |
| 6 | behoben | `graph.png` angesehen: „I2S, MCLK GPIO0,…“ und „VBUS 5 V from US…“ sind auf die freie Strecke gekürzt, „15-pin FFC, 0.…“ steht auf einer freien Strecke; keine Beschriftung einer Linie liegt unter einem Kasten. Tests in `graph-look.test.ts` und `labels.test.ts` |
| 7 | behoben | `graph-far.png` (33 %), vergrößert angesehen: beide Doppellinien zeigen zwei dunkle Ränder mit hellem Kern, die Zahl bleibt. Auf dem Bildschirm misst der Bau 7 bis 9,9 außen und 5 bis 7,1 innen; das ist bis zu 3 breiter als im Muster (7 und 5), aber klar als Doppellinie zu lesen |
| 7, Messung | Grenzen mit Abstand | Lauf 51066066115 auf `f5507da`, Median / 95 %: Linux 500: alle 16,7 / höchstens 33,3; Windows 500: alle 15,6 / höchstens 31,4 (verschieben jetzt 15,6 statt 31,2); Mac 500: 16,7 bis 17,2 / höchstens 35,0. 150 von 5.000: 15,6 bis 17,1 (Grenze 20). Erste Darstellung 245 bis 376 ms; Anordnen 868 bis 1.037 ms |
| 8 | behoben | Test „can be kept although some of it was deleted or put elsewhere in the meantime“; `editor.ts` schickt nur, was es noch gibt und im selben Kasten liegt |
| 9 | behoben | `putStep` in `steps.ts`, ein `batch`; Test „keeps size and "collapsed" when a box is put into another one …“ |
| 10 | behoben | `structure-any.test.ts` (Ebenen, Filter, `scope`, Knotenpunkt, Anzahl). Zwei eigene Gegenproben fallen auf: Knotenpunkt im Kasten des ersten Endes; Bündeln je Paar statt Heben |
| 11 | behoben | `docs/plan/v0.1a/ap10-messwerte.md` mit den Zeilen `[speed]` je System. Sie stammen aus Lauf 51062126939 auf `a79d41c`; danach kamen nur der Bericht und diese Datei (`git diff --stat a79d41c f5507da`). Der Messtest verlangt jetzt, dass sich die Fläche während des Rechnens bewegt hat |
| 12 | behoben | `routes.ts` und `arrange.ts` binden keine Bibliothek mehr ein; React Flow kommt für die Rechnung nur über `step-path.ts`, ELK nur über `arranger.ts` und den Arbeiter. `element.delete`, `connects` und der Typ `interface` stehen nicht mehr in `packages/ui`; das Modul gibt `remove` und `interfaces` hinein (`graph-commands.ts`). Die übrigen Treffer für `'interface'` sind eigene Kennzeichen (Art einer Wahl, Name eines Symbols). Neu steht `'note'` fest in `delete/plan.ts`; das ist ein Typ des Kerns |
| 13 a | geprüft | Test „keeps the selection when "Undo" took back something in another view“ |
| 13 b | behoben | Test „selects what lies under the pointer with a right click, before a menu opens“. Für AP11 steht im Bericht, Abschnitt 9: Das Kontextmenü gehört um `<div className="g-canvas">` in `graph/surface.tsx`; „Collapse“ und „Expand“ sind als `graph.collapse` und `graph.expand` angemeldet |

## Geänderte Tests und geschützte Dateien

- `table.test.ts`: nur der Helfer `go` sucht jetzt in der Navigation; `showcase.test.ts`: die eine Zeile mit dem engeren Zugriff; `window.test.tsx`: 58 Zeilen dazu, keine entfernt. Keine Erwartung gelockert, kein Test entfernt.
- Gegen `a285819` geschützt geändert: weiter nur `apps/desktop/scripts/third-party-notices.ts`, sein Test und der Lizenztext.
- Von den eigenen Tests aus Runde 0 ist einer umgekehrt worden (verlangte das Aufklappen bei bloßer Auswahl); das folgt aus Befund 1 und steht im Bericht.

## Zusammenspiel mit AP9 (eigene Probe, ein Fenster)

- In der Tabelle „Elements“ mit „New element“ angelegt („Antenna“, ein Schritt „Create element“): Im Graph steht der Kasten sofort mit „Not placed“.
- Zeile EL-012 in der Tabelle gewählt, dann zum Graph gewechselt: Fassung unverändert, das zugeklappte Mainboard bleibt zu. Kasten im Graph gewählt, dann zum Baum: dieselbe Zeile ist dort gewählt, Fassung unverändert.
- „Delete“ aus Baum (`⌫`) und Tabelle (Aktion) zeigt dieselbe Rückfrage: „Delete “Mainboard”?“, „10 child elements“, „64 links“, „11 interfaces that would have fewer than two ends“.
- `complaints` blieb in allen Proben leer.

## Neu

1. **sollte, klein:** In einer Ansicht mit `scope` bietet „Part of“ auch Elemente außerhalb des Teils an (Probe mit `scope` EL-002: erster Eintrag „EL-001 Tangara“). Wer so umhängt, sieht das Element aus dem Bild fallen. Aus demselben Grund fehlt dort „None“, und mit der Maus geht es nicht. `link-options.ts`, `targetsOf` für `part-of`.
2. **Hinweis:** Der Name eines Knotenpunkts kann weiter an einen Kasten stoßen (`graph.png`: „IF-011 3.3 V rail“ am linken Rand von „Enclosure“). L-39 regelt nur die Beschriftung von Linien; die Lage kommt hier aus der gespeicherten Stelle des Punkts.
3. **Hinweis:** `use-kept-focus.ts:69-70` beobachtet jede Änderung an der ganzen Seite, solange der Graph offen ist. Die Messung zeigt keinen Nachteil; wer später viel in die Seite schreibt (lange Listen im Inspector), sollte es im Blick behalten.

Wie entschieden unverändert: Linien laufen hinter Kästen durch (`graph-merged-list.png` zeigt weiter die Doppellinie hinter „ESP32 firmware“), kein gezieltes Undo, `hideAttribution`.

## Nicht geprüft

- Volle Läufe (`pnpm check`, `pnpm test`, `pnpm test:app`, Bau) nicht wiederholt, wie vorgegeben; Mac und Windows nur im Protokoll.
- `session.reloaded` nicht nachgestellt, nur am Code gelesen.
- `labels.ts` und `line-views.tsx` nur über Tests und Bilder geprüft, nicht Zeile für Zeile gelesen.
- Die neuen Tests zu den Befunden 4, 8, 9, 13 habe ich laufen sehen, aber nicht einzeln mit Gegenproben belegt.
