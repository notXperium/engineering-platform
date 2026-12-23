# Bericht AP12 Abnahme der Stufe (Teil des Bau-Agenten)

| | |
| --- | --- |
| Zweig | `ap/v0.1a/12-abnahme` |
| Geprüfter Commit | Runde 1: `e1620b8`, örtlich und bei GitHub (Lauf 51262222103). Runde 2: Abschnitt 11 |
| Basis | `stufe-v0.1a` bei `c56bf15` |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig. Die Anwendung lässt sich allein über ihr Fenster mit dem ganzen Beispielprojekt füllen, und nach einem Neustart ist alles unverändert da, geprüft auf Linux, Mac und Windows. Der Test hat dabei zwei Fehler aus früheren Paketen aufgedeckt, beide sind behoben (Abschnitt 5). Zwei Zeitgrenzen waren gerissen; die Leitung hat sie begründet geändert (L-49, L-50).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) oder Beleg | Stand |
| --- | --- | --- | --- |
| 1 | Der Abnahme-Test besteht auf Linux, macOS und Windows | `apps/desktop/e2e/acceptance.test.ts`: „the sample project is made in the window, and is the same after a new start“ | erfüllt (Lauf 51262222103, alle drei Systeme; vorher schon Lauf 51244709724) |
| 2 | Zeitgrenzen gemessen, jede Überschreitung begründet und gemeldet | `docs/plan/v0.1a/zeitgrenzen.md` | erfüllt; zwei Überschreitungen begründet und gemeldet, die Grenzen danach geändert (L-49, L-50) |
| 4 | `docs/architecture/` entspricht dem Code (hier: die Liste) | Abschnitt 6 | erfüllt; die Leitung hat alle Einträge nachgetragen |
| Z5 | T8 und T6 auf allen drei Systemen; die Meldung nennt den Schritt | T8 wie Punkt 1; T6: `packages/host/src/acceptance.test.ts`, „the sample project is made, linked, and the same after a new start“. Beim Bau scheiterte T8 mehrmals und sagte jedes Mal, wo: „The step "links" failed: …“ | erfüllt (Lauf 51262222103, alle drei Systeme; vorher schon Lauf 51244709724) |
| Z6 | Der Vergleich ist streng, mit Gegenproben | `packages/testing/src/compare-projects.test.ts`: 15 Gegenproben „tells …“, darunter „a link that is missing“, „a title“, „a property“; jede verlangt den Satz, der sagt, was abweicht | erfüllt |
| Z7 | `zeitgrenzen.md` mit einem Wert je Zeile und System aus einem genannten Lauf | die Datei | erfüllt; zwei Überschreitungen begründet und gemeldet, die Grenzen danach geändert (L-49, L-50) |
| Z8 | Die Prüfliste ist ohne Vorwissen abzuarbeiten | `docs/plan/v0.1a/pruefliste.md`. Die Schritte B bis N habe ich an der gebauten Anwendung mit einem Wegwerf-Skript der Reihe nach ausgeführt und die Texte vom Bildschirm gelesen; Ausnahmen in Abschnitt 8 | erfüllt, am echten Mac und PC nicht geprüft |
| Umfang 3 | Fehler im Fenster lassen jeden Test an der gebauten Anwendung scheitern | `apps/desktop/e2e/window-errors.test.ts`: „an uncaught error and a violation of the content policy are noticed“, „a component that throws while it is drawn is noticed, although the window goes on“ und „no test of the built application starts it past this“ | erfüllt |
| Umfang 7 | Kleine Reste (a) bis (f) | Abschnitt 4.4 | erfüllt; zu (f) eine Einschränkung |

## 3. Prüfbefehle

Örtlich auf dem Code von `e1620b8`:

| Befehl | Letzte Zeilen |
| --- | --- |
| `pnpm check` | alle acht Prüfungen „ok“ |
| `pnpm test` | „Test Files 153 passed (153)“, „Tests 5086 passed (5086)“; Prüfwerkzeug „24 bestanden, 0 fehlgeschlagen.“ und „Ergebnis: gueltig, in deterministischer Schreibweise.“ Danach änderte sich nur noch `apps/desktop/e2e/app.test.ts`, das hier nicht mitläuft |
| `pnpm app:build`, `pnpm app:self-test` | ohne Fehler beendet |
| `pnpm test:app` | „Test Files 28 passed (28)“, „Tests 372 passed (372)“ |

GitHub, Lauf 51262222103 auf `e1620b8`, alle drei Aufträge grün:

| System | Auftrag | `pnpm test` | `pnpm test:app` | Dauer des Auftrags |
| --- | --- | --- | --- | --- |
| Linux | 158370203905 | 5.086 bestanden | 372 bestanden | 23 Minuten |
| Mac | 158370200545 | 5.080 bestanden | 378 bestanden | 27 Minuten |
| Windows | 158370203309 | 5.080 bestanden | 372 bestanden | 27 Minuten |

„Bewegung reduzieren“ ist auf allen drei Rechnern ausgeschaltet, ein Dialog blendet überall 220 ms aus (Zeile `[motion]` im Protokoll).

## 4. Was gebaut wurde

### 4.1 Vergleich und T6

- `packages/testing/src/compare-projects.ts`: `differencesBetween(found, wanted, { without })` gibt je Unterschied einen Satz, etwa „element EL-012: props.quantity is 3 instead of 2“. Verglichen wird alles, was in den Zeilen steht. Statt einer Kennung steht der Name des Objekts. Ausgenommen sind nur die Kennungen und die Zähler, auf Wunsch die Varianten und die Lagen.
- `packages/host/src/acceptance.test.ts` (T6, auf der echten Platte): Beispielprojekt mit Varianten, Vermerken und allen Lagen anlegen, loses Element und Schnittstelle mit einem Ende anlegen, beide Befunde prüfen, beides löschen, neu starten, streng vergleichen, Dateien lesen und bytegleich schreiben. Das Anlegen selbst (`buildSampleProject`) gab es seit AP6b.

### 4.2 T8

`acceptance.test.ts` mit dem Helfer `real-window.ts`: ein Start, ein Neustart, kein Zugang zum Modell am Fenster vorbei. Gelesen wird, was auf der Platte steht.

| Eingabeart | Wofür |
| --- | --- |
| Graph | elf Elemente, zwei Schnittstellen (eine durch Ziehen, eine mit Tasten), „Runs on“ und „Depends on“, drei Kästen verschoben |
| Tabelle | zehn Elemente, alle Funktionen, Anforderungen und übrigen Schnittstellen, Beschreibungen und Auswahlfelder |
| Inspector | Fachgebiet, Etikett und Phase für mehrere Elemente zugleich, Gewicht mit „Total value“, alle Enden mit „Port“ und „Role“, „Realized by“, „Satisfied by“, „Derived from“, zwei Notizen |
| Baum | ein Element durch Ziehen eingeordnet |
| Befehlspalette | „New note“, „New element“, „Link to“ |
| Tastatur | überall dazwischen |

Der Vergleich nach dem Neustart umfasst Kürzel, Titel, Status, Eigenschaften, Beschreibung und alle Verknüpfungen samt ihren Angaben, dazu den Zeitpunkt der Notizen und die Beschreibung des Projekts. Außerdem sind alle Dateien bytegleich mit denen vor dem Beenden, die drei Kästen stehen an derselben Stelle, und die Tabellen-Ansicht sieht gleich aus.

**Eine Abweichung vom Beispielprojekt:** Dessen Tabellen-Ansicht sortiert nach zwei Feldern (Priorität, dann Kürzel). Über die Oberfläche geht nur eines (`docs/design.md`, 10.3). Der Test klickt deshalb auf den Spaltenkopf „Priority“, sortiert also nur nach der Priorität, und vergleicht das nach dem Neustart auf der Platte und am Kopf der Spalte; alles andere an der Ansicht vergleicht er streng mit dem Beispielprojekt (Abschnitt 6, Nr. 8).

| Dauer von T8 | Linux | Mac | Windows |
| --- | --- | --- | --- |
| Lauf 51244709724 | 59,6 s | 74,2 s | 64,0 s |
| Lauf 51262222103 | 67,2 s | 72,5 s | 64,2 s |

Örtlich 67 Sekunden, bei sechs Läufen zugleich auf vier Kernen 97 bis 99 Sekunden, alle sechs grün (`ap12-messwerte.md`, Abschnitt 2).

### 4.3 Fehler im Fenster

`apps/desktop/e2e/launch.ts` startet die Anwendung für alle Tests und hört auf nicht gefangene Fehler, auf jede Fehlerzeile in der Konsole (dort meldet React einen Fehler beim Zeichnen, den die Anwendung selbst auffängt; seit Runde 1) und auf Verstöße gegen die Inhaltsrichtlinie, auch auf solche, die geschahen, bevor jemand zuhören konnte. Nach jedem Test muss die Liste leer sein. In sieben vorhandenen Dateien ist dafür nur der Aufruf zum Starten ausgetauscht. Der erste volle Lauf damit fand genau eine Stelle: `app.test.ts` löst die Verstöße selbst aus und nimmt sie jetzt ausdrücklich heraus (`takeMistakes`).

### 4.4 Kleine Reste

| Rest | Ergebnis |
| --- | --- |
| (a) `object-table.test.tsx` | Alt: `expect(rows()).toHaveLength(objects(app, 'element').length);` Neu: dieselbe Zeile in `await waitFor(() => { … });`. Erwartung unverändert |
| (b) Warten ohne Zeitangabe | `apps/desktop/e2e/poll.ts` gibt 20 Sekunden. 253 Stellen in 13 vorhandenen Dateien rufen jetzt `poll(…)` statt `expect.poll(…)`; keine Erwartung geändert, keine feste Pause. `projects.test.ts` und `projects-service.test.ts` hatten ihre eigene Fassung und bleiben |
| (c) Tasten in Dokument und Anwendung | Kein Unterschied gefunden; `shortcuts.test.ts` prüft die Tabelle weiter Zeile für Zeile |
| (d) `end-of-work.test.ts` | „and not once more by another try while it is written“. Der Code stimmt. Gegenprobe: Fragt er auch während des Schreibens, scheitert der Test auf beiden Systemen |
| (e) `boundaries.test.ts` | Erkennt zerlegte Parameter gewöhnlicher Funktionen, auch an zweiter Stelle, umbenannt, verschachtelt und in Funktionsausdrücken; vier Proben, die ohne die Ergänzung scheitern, und zwei, die nicht gefunden werden dürfen. Was der Test nicht sehen kann, steht jetzt bei der Funktion |
| (f) `inspector.test.tsx` | Zwei Tests: Mit Enter geht der Fokus zurück auf den Wert, auch wenn er inzwischen auf dem Schalter „Total value“ derselben Zeile stand; mit Tab bleibt er auf dem Schalter. **Einschränkung:** Beide bestehen auch ohne den Teil der Bedingung. Ich habe keinen Fall gefunden, in dem er etwas ändert: Von einer Zeile überlebt nur der Schalter das Schließen des Felds, und dort führen beide Wege zum selben Ziel. Vorschlag für v0.1b: den Teil streichen |

### 4.5 Messungen

`apps/desktop/e2e/service-speed.test.ts` druckt die Zeilen, die an der gebauten Anwendung noch niemand maß: Öffnen, Befehle, Schreiben und Suchen (auch mit einer Ansicht mit allen Lagen und mit beschädigter Zeile) und den ganzen Abzug bis ins Fenster. Diese Tests laufen bei GitHub nacheinander, also ohne Nebenlast. Seit Runde 1 hält der Test den Median jeder Zeile gegen ihre Grenze.

## 5. Fehler aus früheren Arbeitspaketen

### 5.1 Beschriftung einer Linie (AP10)

**Beschriftung einer Linie bleibt stehen, wenn sich die Linie bewegt (AP10).** Von der Leitung ausdrücklich zur Behebung freigegeben, nur in `packages/ui/src/graph/labels.ts`.

- **Was:** Nach „Arrange“, „Revert“, „Undo“ und „Redo“ einer Anordnung und „Undo“ eines Ziehens stand die Beschriftung noch dort, wo die Linie vorher war, bis zu einer weiteren Änderung. Vorher: `ap12-beschriftung-vorher.png`, nachher: `ap12-beschriftung-nachher.png`.
- **Ursache:** `createLabels` merkte sich die Stelle nur je Linie. Gleich nach einer Änderung fragt eine Beschriftung noch einmal mit dem alten Verlauf der Linie, bevor sie neu gezeichnet wird. Diese Antwort blieb gespeichert und galt auch für den neuen Verlauf. Mit einer vorübergehenden Spur im Code gesehen: In jedem der betroffenen Fälle entsteht nur ein neuer Stand, und alle Antworten danach gehören zum alten Verlauf.
- **Behebung:** Eine Antwort gehört jetzt zum Verlauf und zum Platzbedarf des Textes. Sonst ist nichts geändert.
- **Warum es im ganzen Beispielprojekt nicht auffiel:** Der Fehler war dort genauso da, aber zum Einpassen zoomt der Graph so weit heraus, dass er keine Beschriftungen mehr zeichnet; wer danach heranzoomte, sah sie bis zu 1.374 Bildpunkte neben ihrer Linie.

| Fall | Vorher, Abstand in Bildpunkten | Nachher |
| --- | --- | --- |
| „Arrange“ | 186 | auf der Linie |
| „Revert“ | 191 | auf der Linie |
| „Keep arrangement“ | auf der Linie | auf der Linie |
| „Undo“, „Redo“ der Anordnung | 198, 186 | auf der Linie |
| Kasten ziehen | auf der Linie | auf der Linie |
| „Undo“ des Ziehens | 28 | auf der Linie |
| „Redo“ des Ziehens, Auf- und Zuklappen, Wechsel der Ansicht | auf der Linie | auf der Linie |
| Ganzes Beispielprojekt, „Arrange“, 100 % | 627 bis 1.374 bei acht Beschriftungen | auf der Linie |

„Auf der Linie“ heißt höchstens 8 Bildpunkte. Tests: `apps/desktop/e2e/arranged-label.test.ts` (alle Fälle der Tabelle) und `packages/ui/src/graph/labels.test.ts` („follow their line, also if somebody still asks for where the line was“, „look for another place when their text needs more room“). Alle vier scheiterten vor der Behebung.

Geschwindigkeit, `graph-speed.test.ts` allein auf dem ruhigen Rechner, je drei Läufe (`ap12-messwerte.md`, Abschnitt 1):

| 500 Kästen | Vorher | Nachher |
| --- | --- | --- |
| Verschieben, Median / 95 % | 16,7 / 33,3 ms | 16,7 / 16,8 ms |
| Zoomen, Median / 95 % | 16,7 / 16,7 bis 16,8 ms | 16,7 / 16,7 bis 16,8 ms |
| Kasten ziehen, Median / 95 % | 16,7 / 33,4 ms | 16,7 / 33,4 ms |
| Subsystem ziehen, Median / 95 % | 16,7 / 33,3 ms | 16,7 / 16,8 ms |
| Anordnen | 1.217 bis 1.249 ms | 982 bis 1.123 ms |

Nicht schlechter; die besseren Werte halte ich für Streuung. Die Tests aus AP10 sind grün: `graph.test.ts`, `graph-look.test.ts` und `graph-focus.test.ts` unverändert, `graph-actions.test.ts` und `graph-build.test.ts` nur mit den Wartezeiten aus (b).

### 5.2 Tasten und Fokus nach einem Dialog (AP7a, Baustein Dialog)

T8 scheiterte am Mac dreimal von drei an derselben Stelle. Ursache ist die Anwendung, nicht der Mac. Von der Leitung ausdrücklich zur Behebung freigegeben, nur in `packages/ui/src/components/dialog.tsx`.

- **Was der Nutzer gemerkt hätte:** Wer einen Dialog beantwortet und in der nächsten knappen Viertelsekunde weitertippt, dessen Taste ging verloren, auf jedem System: Leertaste im Graph gleich nach „Create project“, `⌘K` gleich nach „Cancel“. Nach „Delete …?“ konnte der Fokus außerdem einen Augenblick zu spät zurückkommen und ihn dem Ort wegnehmen, an den der Nutzer schon gegangen war.
- **Ursache 1, Tasten:** Ein beantworteter Dialog blendet 220 ms lang aus und zählte so lange als offen. Solange einer offen ist, beachten Graph, Kürzel und Menüs keine Taste.
- **Ursache 2, Fokus:** Die Bibliothek Radix gibt den Fokus erst nach dem Verschwinden zurück, aus einem Zeitgeber. Gemessen 1 bis 19 ms danach (`ap12-messwerte.md`, Abschnitt 4, dort auch die übrigen Zahlen dieses Abschnitts).
- **Warum nur am Mac:** Wird ein Dialog geschlossen, während er noch erscheint, ist er sofort weg. Der Test füllte das Formular auf Linux in weniger als 220 ms aus, am Mac dauerte es 224 ms. War das Formular auf Linux länger offen, ging die Taste dort genauso verloren (6 von 6; kürzer offen: 0 von 4). Mit „Bewegung reduzieren“ hat es nichts zu tun: Auf Linux ist das ausgeschaltet.
- **Behebung:** Der Dialog zählt nicht mehr, sobald er beantwortet ist, und im selben Augenblick geht der Fokus zurück. Er geht nur zurück, wenn er noch im Dialog oder nirgends steht.
- **Tests:** `apps/desktop/e2e/closing-dialog.test.ts`, drei Tests: Leertaste nach „Create project“, `⌫` (Windows, Linux: `Delete`) nach `Esc` in „Delete …?“, `⌘K` nach „Cancel“ und nicht davor. Alle drei scheitern ohne die Behebung. Dazu sechs in `overlays.test.tsx`, darunter „keeps the keys away as long as another one is open“; fünf davon scheiterten vorher, „asks to be closed only once“ bestand schon.
- **T8** wartet jetzt, bis der Dialog ganz erschienen ist. Ohne die Behebung scheitert er damit auch auf Linux, mit derselben Meldung wie am Mac.
- **Der zweite Fehler am Mac** (`inspector.test.ts`, „do not come with their plain keys: Backspace means no object in here (14.4)“, einmal von drei Läufen) passt zu Ursache 2: Kommt der Fokus im falschen Augenblick zurück, bleibt `⌫` auf Linux genauso ohne Wirkung (2 von 2). Dass es am Mac so war, ist wahrscheinlich, nicht bewiesen. Der Test ist unverändert.

**Offene Punkte dazu, nicht behoben:**

1. **`Esc` in den 220 ms nach einem Dialog** fängt der ausblendende Dialog noch ab: Im Graph bleibt die Auswahl bestehen. Danach wirkt es wieder. So war es vorher auch. Wird sofort nach ihm die Palette geöffnet und im selben Augenblick wieder mit `Esc` geschlossen, gilt dasselbe (16 von 20 bei Tasten aus dem Testwerkzeug, 0 von 20 ohne Dialog davor). Das steckt in Radix und lässt sich im Baustein nicht sauber abstellen.
2. **Sofort geschlossene Dialoge blenden nicht aus.** Radix prüft, ob der Name der laufenden Bewegung den der beendeten enthält, und „disappear“ enthält „appear“. Mit anderen Namen blendet der Dialog aus (234 statt 16 ms), springt dabei aber erst von rund 80 % auf volle Deckkraft. Das wäre eine sichtbare Änderung, deshalb unverändert. Dieselben Namen benutzen Menü, Popover, Palette, Meldung, Tooltip und die Listen der Felder (`menu.css`, `popover.css`, `palette.css`, `notice.css`, `tooltip.css`, `field.css`, `fields.css`); dort habe ich nur die Stelle im Code gesehen, nichts gemessen.
3. **Mausklicks** hält die Abdunklung weiter ab, bis sie ausgeblendet ist. So war es, und so verhindert sie, dass ein Doppelklick auf „Cancel“ etwas dahinter trifft.

### 5.3 Beobachtet, nicht behoben (kein Halt für die Stufe)

1. **Auswahl, die man nicht sieht.** Im Graph fügt die Leertaste den Kasten der Auswahl hinzu. War vorher in einer Tabelle etwas gewählt, das der Graph nicht zeigt (etwa eine Anforderung), sind danach zwei Objekte gewählt, und „Link to“ und „Delete“ meinen beide. Der Inspector sagt „2 objects selected“. Ein Klick mit der Maus ist nicht betroffen.
2. **Menü außerhalb des Fensters.** Liegt der gewählte Kasten nicht im sichtbaren Ausschnitt, öffnet „Link to“ sein Menü dort, wo der Kasten liegt (`placeOnScreen` in `graph/graph-actions.tsx`). Mit der Maus ist es dann nicht erreichbar.

## 6. Abweichungen von docs/architecture/

Geprüft: `02` bis `07` und die Abschnitte 5 bis 13 von `01`. Maschinell verglichen sind alle 19 Aufrufe und 5 Ereignisse des Protokolls und alle fremden Pakete mit ihren Versionen; dort stimmt alles überein. „Dokument“ heißt: Das Dokument sollte angepasst werden.

| Nr. | Stelle im Dokument | Dort steht | Im Code gilt | Vorschlag |
| --- | --- | --- | --- | --- |
| 1 | `01-datenschema.md`, 10; `02-befehle.md`, 3, Punkt 6 | Eine Datei `local/ui.json` für Reiter, Leisten, Ausschnitt, Zoom und das zuletzt gewählte Objekt | Je Thema eine Einstellung: `frame`, `graph`, `table-<Typ>`, `inspector-sections`, `inspector-drafts` (`packages/ui/src/state/session.ts`, `graph/graph-page.tsx`, `table/use-table-view.ts`, `inspector/memory.ts`). Das zuletzt gewählte Objekt merkt sich niemand | Dokument |
| 2 | `02-befehle.md`, 5, Tabelle „Wer zuhört“ | Die Suche führt einen Suchindex nach | Es gibt keinen; jede Suche geht alle Objekte durch (`packages/core/src/model/search.ts`). Das hält die Grenze ein | Dokument; auch `minisearch` in `07-pakete.md` als „nicht benutzt“ kennzeichnen |
| 3 | `03-module.md`, 4, Zeile `kernel` | Suche und Befehlspalette liegen im Modul `kernel` | Beide liegen im Paket `ui` (`packages/ui/src/palette`) | Dokument |
| 4 | `03-module.md`, 3, Skizze `ModuleUi` | `dashboard` als Eintrag | Fehlt im Code, kommt laut Kommentar ab v0.3; `links`, `states` und `suggestions` stehen nur im Text darunter, nicht in der Skizze | Dokument: Skizze an `packages/extension-api/src/ui/index.ts` angleichen |
| 5 | `06-speicher.md`, 1, „Pfadlänge unter Windows“ | Die Anwendung warnt bei Pfaden über 150 Zeichen | Nicht gebaut. In v0.1a legt der Nutzer keine Dateien ins Projekt, es kann also nicht vorkommen | Dokument: „ab v0.1b“ dazuschreiben, dann bauen |
| 6 | `06-speicher.md`, 1, „Der Ort ist eine Einstellung“ | Der Ort des Datenverzeichnisses lässt sich ohne Änderung am Code verlegen | Er steht fest (`packages/store/src/data-folder.ts`); nur Tests geben einen anderen an | Leitung entscheidet: Einstellung bauen oder Satz streichen |
| 7 | `06-speicher.md`, 1, Aufbau des Datenverzeichnisses | Kein Ordner `logs/` | `logs/service.log` und bis zu vier ältere, wie `04-code-aufbau.md`, 8, es verlangt | Dokument |
| 8 | `05-teststrategie.md`, 5, Tabelle, Zeile „Tabellen-Ansicht“ | Sortierung wird über die Oberfläche angelegt und verglichen | Die Oberfläche sortiert nach einem Feld, das Datenformat und das Beispielprojekt kennen mehrere | Dokument: Ausnahme nennen. Ob die Oberfläche mehrere Felder können soll, ist eine Frage für später |
| 9 | `05-teststrategie.md`, 2 und 7 | T10 läuft „vor jeder Testversion“, auf allen drei Systemen, zusammen mit deren Bau; T8 läuft auf Linux | T8 und T10 laufen in jedem Lauf mit; mit dem Etikett `voll` auf allen drei Systemen. `test-build.yml` baut nur für Mac und Windows und misst nichts | Dokument |
| 10 | `05-teststrategie.md`, 4, Zeile „Migrationen“ | `packages/testing/fixtures/migrations/` | Den Ordner gibt es nicht, weil es noch keine Migration gibt; die Probe steht in `packages/testing/src/sample-migration.ts` | Dokument: „ab der ersten Migration“ |
| 11 | `07-pakete.md`, 2 und 5 | Kennungen über das Paket `ulid` | Eigene kleine Fassung (`apps/desktop/src/service/ids.ts`), hinter demselben Port. Das Paket ist nicht eingebunden | Dokument |
| 12 | `04-code-aufbau.md`, 7, und `CLAUDE.md`, 6 | Tests liegen neben dem Code | Die Tests der gebauten Anwendung liegen in `apps/desktop/e2e/` | Dokument: Ausnahme nennen |

Meine eigene Änderung weicht nirgends ab. Kein Eintrag betrifft eine der verbindlichen Regeln.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows mit eigenen Augen.** Dort laufen die Tests; Bilder von dort habe ich nicht gesehen. Die Wörter und Tasten für den Mac in der Prüfliste stammen aus den Textdateien, dem Menü im Code und den Bildern am Schaufenster in der Darstellung des Mac.
- **In der Prüfliste nicht durchgegangen:** A1 und O1 (Testversion öffnen), das Einfügen in ein anderes Programm (H2), der Papierkorb selbst (M5), die Wahl des Orts der Diagnosedatei (N2), das Ziehen in L1 von Hand. H2, M5 und N2 prüfen andere Tests mit ersetztem System. „Dark“ habe ich über die Befehlspalette geschaltet, nicht über das Menü. P13 lässt sich nicht einfach auslösen.
- **Die Zeitangabe in der Prüfliste** (eine Stunde, zwanzig Minuten) ist geschätzt.
- **`01-datenschema.md`, Abschnitte 1 bis 4** (Schreibweise, Kennungen) habe ich nicht mit dem Code verglichen; dafür gibt es die Tests aus AP2.
- **Zeiten auf einem Rechner mit Grafikkarte** und auf den Rechnern des Nutzers.

## 9. Für die Nachbarn

- **Ein neuer Test an der gebauten Anwendung** startet sie mit `launchApp` aus `apps/desktop/e2e/launch.ts`. Wer selbst einen Fehler auslöst, nimmt ihn mit `takeMistakes()` heraus.
- **Warten:** `poll(…)` aus `poll.ts`, nicht `expect.poll(…)`.
- **T8 erweitern:** Kommt in einer Stufe ein Typ dazu, kommt ein Schritt in `acceptance.test.ts` dazu. Der Graph wählt eine neue Verknüpfung aus, sobald der Dienst geantwortet hat; ein Test muss das abwarten.
- **Tooltips fangen `Esc` ab:** Steht der Zeiger noch auf einem Knopf, schließt das erste `Esc` nur dessen Tooltip.
- **Für die Leitung:** Prüfliste, P4, verspricht dem Nutzer ein Bild des vollen Beispielprojekts. Geeignet ist `apps/desktop/dist/pictures/graph-links.png` oder `acceptance-graph-*.png` nach `pnpm test:app`.
- **Zwei Bilder** liegen zusätzlich in `docs/plan/v0.1a/` (`ap12-beschriftung-*.png`), weil die Leitung das Bild zum Fehler verlangt hat.

## 10. Runde 1

Prüfbericht: `ap12-pruefung.md`, Urteil „bestanden mit Auflagen“.

| Befund | Was geändert ist | Beleg |
| --- | --- | --- |
| M1 | T8 klickt auf „Priority“ und erwartet `props.priority`, aufsteigend: gleich danach auf der Platte und als `aria-sort`, nach dem Neustart noch einmal beides. Satz in 4.2 berichtigt | Gegenprobe: Ohne den Klick scheitert T8 in „a view of a table“, mit „props.priority“ erwartet und „key“ gefunden |
| M2 | `launch.ts` nimmt jede Fehlerzeile der Konsole. Dort schreibt React einen Fehler beim Zeichnen hin, auch wenn die Anwendung ihn selbst auffängt. Der volle Lauf fand damit eine Stelle: `app.test.ts` („never leaves its page and opens no second window“) fragt absichtlich nach einer Datei des Rechners und nimmt die Meldung über die Sperre jetzt ausdrücklich heraus; seine Erwartungen sind unverändert. Der Dialog „Something went wrong“ allein ist kein Zeichen: Drei Stellen in `showcase.test.ts` öffnen ihn absichtlich | Dritter Fall in `window-errors.test.ts`; ohne die Änderung scheitert er. Gegenprobe des Prüf-Agenten wiederholt: Mit `throw` in `StartPage` scheitern alle zehn Tests in `projects-service.test.ts` und der erste in `window-errors.test.ts` |
| S1 | `service-speed.test.ts` hält den Median jeder Zeile gegen die Grenze aus dem Dokument und misst zusätzlich bei genau 1.000 gespeicherten Lagen. Befehle an einem Projekt mit beschädigter Zeile haben nach der Ausnahme des Dokuments keine Grenze und werden nur gedruckt | Werte in `zeitgrenzen.md`, Abschnitt 4 |
| S2 | `ap12-messwerte.md` angelegt, mit allen Zahlen, die der Prüfbericht nennt. „rund 7“ war gerechnet und ist durch eine Messung ersetzt. Berichtigt: Der Fokus kam 1 bis 19 ms nach dem Dialog zurück, nicht 5 bis 19 | die Datei |
| S3 | Vorbehalt zu Zeile 4 im Ergebnis; geänderte Grenzen mit Verweis auf L-49 und L-50 | `zeitgrenzen.md`, Abschnitte 1 und 2 |
| S4 | C11 nennt „EL-002 Main…“; J1 und J3 nennen die Wahl; neu D11 (Funktion anlegen) und G4 (Befehl aus der Palette). E1 führt deshalb zuerst zu „Elements“, L5 sieht auch in „Functions“ nach | Die neuen und geänderten Schritte habe ich an der gebauten Anwendung auf Linux nachgestellt und die Texte abgelesen. In D11 habe ich dabei auf die Schaltfläche „New function“ geklickt, nicht auf die letzte Zeile |

**Dabei beobachtet, nicht behoben:** Kommt `⌘K` im selben Augenblick wie das `Esc` davor, noch während die Palette ausblendet, steht der alte Suchtext noch da und der neue wird angehängt (aus „structure“ und „zoom“ wurde „structurezoom“). Gesehen mit Tasten aus dem Testwerkzeug, für einen Menschen kaum zu treffen.

## 11. Runde 2

Anlass: Auf dem Rechner der Sitzung, der nach einem Neustart langsamer geworden ist, scheiterte `service-speed.test.ts` nach dem Zusammenführen dreimal an knappen Grenzen. Bei GitHub hielten alle.

| Punkt | Was geändert ist | Beleg |
| --- | --- | --- |
| Grenze an einer Ansicht (L-53) | 10 bis 500 Lagen, darüber 15 je 1.000 Lagen. Gemessen wird bei genau 500 Lagen und an der großen Ansicht; deren Grenze rechnet der Test aus der Zahl ihrer Lagen (3.398, also 51). Die Messung bei 1.000 Lagen entfällt | `time-limits.test.ts`, „a command at a view may take longer with each place it has stored“; `service-speed.test.ts` |
| Wo eine gerissene Grenze scheitert (L-52, L-53) | Neue Datei `apps/desktop/e2e/time-limits.ts`: Bei GitHub (`GITHUB_ACTIONS` ist `true`, das setzt GitHub in jedem Lauf selbst) scheitert der Test an der Grenze und nennt die Zeile. Überall sonst druckt er sie mit `!!! OVER THE LIMIT` und scheitert erst über dem Doppelten | `time-limits.test.ts`: „fails in a run at GitHub, and says which“, „is only named on any other computer, but so that nobody misses it“, „fails everywhere when it is more than twice as long“; der letzte scheitert, wenn das grobe Netz fehlt. Gegenprobe am echten Test auf dem langsamen Rechner: Ohne die Umgebung von GitHub bestand er und nannte das Schreiben (101 bis 131 ms) viermal; mit ihr scheiterte er an „write: median 104.6 ms … limit 100 ms“ |
| T8 hing vom Tempo des Rechners ab | Siehe unten | Siehe unten |
| `zeitgrenzen.md` | Endgültige Fassung und die drei Fassungen des Tages, wo geprüft wird, Abschnitt 5 für 500 Lagen | die Datei |

`table-speed.test.ts` und `graph-speed.test.ts` sind unverändert.

**T8 und das abgefangene `Esc`.** Der offene Punkt 1 aus 5.2 (ein beantworteter Dialog fängt `Esc` ab, solange er ausblendet) hat einen Lauf rot gemacht: 51302703728 auf `bb02fce`, Linux, Auftrag 158481521753. Dort geschah alles binnen 150 ms nach „Create project“. Das neue Teil war ausgewählt, zwei `Esc` gingen verloren, und die Leertaste wählte den Kasten ab statt aus. Ich hatte den Punkt gekannt und nicht gesehen, dass T8 selbst davon abhängt.

- **Geändert ist nur der Test, nicht die Anwendung.** `selectBox` tut nichts, wenn genau dieser Kasten schon ausgewählt ist. Sonst drückt es `Esc`, bis nichts mehr ausgewählt ist, dann einmal die Leertaste, und wartet, bis genau dieser Kasten ausgewählt ist. Keine feste Pause.
- **Dieselbe Annahme an anderen Stellen:** Nach dem Benennen eines Kastens oder einer Linie wartet T8, bis der Inspector sie zeigt; der Graph wählt sie erst nach der Antwort des Dienstes aus. Das Ende einer neuen Tabellenzeile und das Schließen von „Columns“ werden abgewartet. `Enter` in einer Auswahlliste kommt nur noch, wenn mehrere Werte wählbar sind.
- **Nach „Create project“** wartet T8, wie verlangt, bis der Dialog aus der Seite ist. Damit sieht T8 den Fehler aus 5.2 (Tasten gehen verloren) nicht mehr; ihn prüft weiter `closing-dialog.test.ts`.
- **Beleg:** Wegwerf-Test, der ohne dieses Warten sofort zwei Teile ineinander anlegt, während der Dialog ausblendet (auf 1,5 Sekunden verlängert, damit es nicht vom Tempo abhängt): alter Helfer 0 von 12, neuer Helfer 60 von 60. Die Meldung des alten ist die aus dem roten Lauf: „Once more, the space bar selects it.“

**Prüfbefehle.** Örtlich auf dem hochgeladenen Code: `pnpm check` alle acht Prüfungen „ok“; `pnpm test` „Tests 5086 passed (5086)“; `pnpm app:build` und `pnpm app:self-test` ohne Fehler; `pnpm test:app` „Test Files 29 passed (29)“, „Tests 378 passed (378)“, 1.024 Sekunden; T8 danach noch dreimal grün. Keine Zeile lag über ihrer Grenze (500 Lagen: 4,7 ms; große Ansicht: 32,2 ms). Den Lauf bei GitHub auf diesem Commit und die Werte bei 500 Lagen je System nennt die Abschlussmeldung.

## 12. Stand

Die Reihenfolge der Startnachricht: (1) Bericht, (2) T6, (3) T8, (4) Fehler im Fenster, (5) Reste, (6) Zeitgrenzen, (7) Prüfliste, (8) Abweichungen, (9) Bericht.

- 23:24 UTC, 22.12.2026: gelesen, Zweig angelegt, `pnpm install`, dieser Bericht angelegt. (1) fertig.
- 23:29 UTC: T6, strenger Vergleich `packages/testing/src/compare-projects.ts` mit 15 Gegenproben, Abnahme-Ablauf ohne Fenster `packages/host/src/acceptance.test.ts`. (2) fertig.
- 23:48 UTC: T8 besteht lokal in 67 Sekunden (`apps/desktop/e2e/acceptance.test.ts`, Helfer `real-window.ts`). Fehler im Fenster lassen jeden Test an der gebauten Anwendung scheitern (`launch.ts`, Gegenprobe `window-errors.test.ts`); der volle Lauf fand damit nur die Verstöße, die `app.test.ts` selbst auslöst. (3) und (4) fertig, Lauf bei GitHub steht aus. Als Nächstes (5).
- 00:07 UTC, 23.12.2026: die kleinen Reste (a) bis (f) erledigt, T8 unter sechsfacher Last grün. (5) fertig. Als Nächstes (6), Messungen.
- 00:31 UTC: Fehler aus AP10 behoben (Beschriftung neben der Linie), mit Test; Prüfliste geschrieben und jeden Schritt außer dem Öffnen der Testversion an der gebauten Anwendung durchgegangen. (7) fertig. Lauf 51204147514 auf `8da0704`: Linux und Windows grün, Mac ohne Rechner. Als Nächstes: Werte der Zeitgrenzen aus dem nächsten Lauf (6), Liste der Abweichungen (8), Bericht (9).
- 23.12.2026: Lauf 51209776616 auf `9e31310`: Linux und Windows grün, Mac (zweiter Versuch, Auftrag 158188824990) rot an zwei Tests: T8 im Schritt „elements in the graph, with the keys“ und `components.test.ts`, „every component is there, light and dark“. Ursache beider offen. Auf Linux nicht nachzustellen: die Stelle aus T8 160-mal, bis zu zwanzigfach gebremst, dazu mit minimiertem Fenster; `components.test.ts` je 80-mal mit altem und neuem Start, kein Fehlschlag. T8 sagt beim Scheitern jetzt, was im Fenster zu sehen ist. Messwerte aller drei Systeme liegen vor. Als Nächstes: Ursache am Mac mit dem nächsten Lauf, dann `zeitgrenzen.md` und Schluss des Berichts.
- 04:10 UTC: Ursache am Mac gefunden (Lauf 51232049140 auf `f12b69b`, dritter roter Mac-Lauf an derselben Stelle): der Baustein Dialog, Abschnitt 5.2. Behoben, mit Tests; T8 zeigt den Fehler ohne die Behebung jetzt auch auf Linux. Örtlich sauber: `pnpm check`, `pnpm test`, `app:self-test`, `test:app` (370 Tests). Als Nächstes: der Lauf bei GitHub, dann Schluss des Berichts.
- 04:46 UTC: Lauf 51244709724 auf `51a7a15` auf Linux, Mac und Windows grün. Bericht und `zeitgrenzen.md` abgeschlossen. (9) fertig.
- 06:06 UTC: Runde 1 (M1, M2, S1 bis S4) erledigt, Stufen-Zweig bei `d47da8c` geholt. Örtlich sauber: `pnpm check`, `pnpm test` (5.086 Tests), `app:build`, `app:self-test`, `test:app` (28 Dateien, 372 Tests). Als Nächstes: der Lauf bei GitHub, dann die Werte in `zeitgrenzen.md`, Abschnitt 4.
- 07:16 UTC: Lauf 51262222103 auf `e1620b8` auf Linux, Mac und Windows grün, alle Grenzen gehalten. Nachprüfung der Runde 1: bestanden. Stufen-Zweig bei `b603bb8` geholt, Werte nachgetragen. Runde 1 fertig.
- 09:52 UTC: Runde 2 (L-52) erledigt, Stufen-Zweig bei `31faff7` geholt, örtlich alles sauber. Lauf 51302703728: Mac und Windows grün, Linux rot an T8.
- 10:56 UTC: Helfer von T8 berichtigt, Grenze nach L-53, grobes Netz; Stufen-Zweig bei `52a09f3` geholt, örtlich alles sauber. Als Nächstes: der Lauf bei GitHub.
