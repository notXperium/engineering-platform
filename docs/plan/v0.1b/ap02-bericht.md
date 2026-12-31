# Bericht AP2 Nacharbeit an der Oberfläche

| | |
| --- | --- |
| Zweig | `ap/v0.1b/02-nacharbeit` |
| Geprüfter Commit | `59d5555` (Runde 1: `c39414d`, Runde 0: `6f008b5`) |
| Basis | `stufe-v0.1b` bei `0126bb6` |
| Runde | 2 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Fertig: Alle elf Punkte des Auftrags sind gebaut und alle sieben Abnahmepunkte erfüllt. Die fünf Prüfbefehle sind auf Linux sauber. Auf Mac und Windows war der Stand der Runde 1 (`5193d26`) bei GitHub grün, sagt die Leitung; den Stand der Runde 2 habe ich dort nicht gesehen. Drei Entscheidungen der Leitung zu den Spaltenbreiten sind eingearbeitet (Abschnitt 5).

## 2. Abnahmepunkte

Maßgeblich ist `docs/plan/v0.1b.md`, AP2. Alle Tests unter `apps/desktop/e2e/` laufen an der gebauten Anwendung.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Leertaste im Graph; „Delete“ meint nur, was der Graph zeigt | `graph-actions.test.ts`: „what is selected but not shown in the graph“ (drei Tests, die Auswahl kommt aus der Tabelle „Requirements“); `packages/ui/src/actions/registry.test.ts`: „means only what the view shows, except for the panels beside it“ | erfüllt |
| 2 | `Esc` direkt nach einem beantworteten Dialog | `closing-dialog.test.ts`: „Escape means the graph right after "Create project", twenty times in a row“; `acceptance.test.ts` ohne sein Abwarten | erfüllt |
| 3 | „Link to“ immer im Fenster | `graph-actions.test.ts`: „"Link to" for a box outside of what can be seen“ (vier Tests) | erfüllt |
| 4 | Breiten je Spalte; „Elements“ ohne Querrollen | `packages/ui/src/table/view-config.test.ts`: „the width of a column (10.1)“; `table.test.ts`: „open with a width for each data type; "Elements" needs no scrolling (10.1)“, „need no scrolling to the side either while the rows scroll“, „a number in a narrow column (10.1)“ (zwei Tests), „keeps the grip of the last column inside of the table, where it still works“ | erfüllt |
| 5 | Im Baum mit der Maus lösen, mit Undo | `table.test.ts`: „takes an element out of its place with the pointer, as one step (Nr. 91, P2)“, „… where nothing is unplaced yet“, „takes an element out of a tree that leaves no free place below it“ | erfüllt |
| 6 | „5.000“ abgelehnt, „5.5“ und „5,5“ gelten | `packages/ui/src/inspector/inspector.test.tsx` und `packages/ui/src/table/object-table.test.tsx`: „… that looks like thousands (17.1, rule 10; Nr. 91)“; `packages/ui/src/fields/value-text.test.ts` und `field-input.test.tsx` | erfüllt |
| 7 | Fundstelle spät in einem langen Titel | `palette.test.ts`: „shows the part of a long title in which something was found (Nr. 91, P5)“ (120 Zeichen, Fundstelle bei 94 und bei 100); `packages/ui/src/palette/search.test.ts`: „stands closer to the beginning where there is less room“ | erfüllt |

### Die elf Punkte des Auftrags und der Test, der den Fehler zeigte

Jeder Test lief zuerst auf dem alten Verhalten und scheiterte dort.

| Punkt | Test, der vorher scheiterte | Was er vorher meldete |
| --- | --- | --- |
| 1 Breiten | `view-config.test.ts`, `table.test.ts` (siehe oben) | 160 statt 240; später 3 px Querrollen, Zahl links angeschnitten |
| 2 Baum | `table.test.ts`, drei Tests | „Not placed“ wurde nicht markiert; ohne Gruppe gab es kein Ziel |
| 3 „5.000“ | 20 Fälle in vier Dateien | „5.000“ wurde 5 |
| 4 Treffer | `palette.test.ts` | der Titel begann am Anfang, die Fundstelle war abgeschnitten |
| 5 Leertaste | `graph-actions.test.ts`, drei Tests | zwei Objekte gewählt; „Delete“ fragte nach der Anforderung, auch ohne Leertaste |
| 6 `Esc` | `closing-dialog.test.ts` | Runde 1: Auswahl blieb |
| 7 Bewegungen | `components.test.ts`: „what is closed while it still appears (16)“, vier Tests | Dialog, Menü und Tooltip sofort weg statt nach der vollen Dauer |
| 8 Erster Buchstabe | `graph.test.ts`: „loses no letter that is typed before the name of a new interface is there“ | „2S audio 2“ statt „I2S audio 2“ |
| 9 „Link to“ | `graph-actions.test.ts` | Menü links und oben außerhalb des Fensters |
| 10 Tooltip | `packages/ui/src/table/cursor-tooltip.test.tsx`: „comes at once in the next cell if one was open just before“ | nach dem ersten Tooltip wieder volle Wartezeit |
| 11 Aufräumen | `packages/ui/src/graph/use-kept-focus.test.tsx` | eine Änderung im Inspector löste das Zurückholen des Fokus aus |

Zu 11: Der Teil „der Fokus steht woanders in derselben Zeile“ in `use-editing.ts` ist gestrichen. Es gibt keinen Fall, in dem er etwas ändert: Schließt das Feld, bleibt von der Zeile nur der Schalter „Total value“ stehen, und nur, wenn der Fokus ohnehin dorthin soll. Alle 240 Tests des Inspectors bestehen ohne ihn.

## 3. Prüfbefehle

Ausgeführt auf Commit `6f008b5`, nacheinander, am 31.12.2026 ab 18:23 UTC. Danach ist nur dieser Bericht geändert. Keiner der Läufe musste auf die Sperre warten.

| Befehl | Ergebnis | Dauer |
| --- | --- | --- |
| `pnpm check` | sauber | 55 s |
| `pnpm test` | 5.216 Tests in 157 Dateien, dazu die beiden Läufe von `handmodell-check` und der Test der Schutzvorrichtungen | 171 s |
| `pnpm app:build` | sauber | 5 s |
| `pnpm app:self-test` | `SELF-TEST-OK` | 1 s |
| `pnpm test:app` | 411 Tests in 30 Dateien, auch alle Messtests | 1.039 s |
| `node docs/design/tokens/build-doc.mjs --check` | aktuell (11 Blöcke) | |
| `node docs/design/tokens/kontrast.mjs` | alle 67 Paare erreichen ihr Ziel | |

    $ pnpm check
    ok     types (preload) (2.6 s)
    ok     imports (5.8 s)
    ok     types (pure) (7.8 s)
    ok     types (node) (12.2 s)
    ok     types (web) (15.4 s)
    ok     format (19.4 s)
    ok     types (test) (22.2 s)
    ok     lint (54.8 s)

    $ pnpm test
     Test Files  157 passed (157)
          Tests  5216 passed (5216)
    …
      variants: 2
      views: 2
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm test:app
     Test Files  30 passed (30)
          Tests  411 passed (411)
       Duration  1038.30s (tests 99%, import 1%)

Ein erster ganzer Lauf auf `deffc1f` hatte in `pnpm test:app` zwei Fehler: eine feste Breite in `table-restart.test.ts` (Abschnitt 5, geänderte Tests) und einen echten Fehler des neuen Standes in `projects-service.test.ts` (Abschnitt 5, Nr. 9). Beide sind behoben.

Tabelle mit 5.000 Zeilen in diesem Lauf: mit dem Rad Median 16,7 ms, 95 % 16,7 ms; mit dem Rollbalken 16,7 und 16,7 ms. Das sind die Werte aus `ap01-messwerte.md`.

## 4. Was gebaut wurde

| Wo | Was |
| --- | --- |
| `docs/design/tokens/base.tokens.json` | elf Werte `size.table.column.*`; daraus erzeugt: `tokens.css` (zweimal), `values.ts`, die Blöcke in `docs/design.md` |
| `packages/ui/src/table/view-config.ts` | `widthOf(column, field)`: gespeicherte Breite, sonst die des Datentyps |
| `packages/ui/src/table/table.css` | In einer zu schmalen Zahlenspalte weicht zuerst „Total“, dann das Ende der Zahl („1,23…“), nie ihr Anfang. Beim Bearbeiten in der Zelle nimmt die Einheit nur ihre eigene Breite. Die Greiffläche der letzten Spalte liegt innen |
| `packages/ui/src/table/structure-tree.tsx`, `tree-rows.ts` | `StructureTree.move(id, parent)` nimmt jetzt auch `null` |
| `packages/ui/src/fields/value-text.ts`, `packages/texts/src/tables.ts` | die Regel für Komma und Punkt; `readText(…, isStored)` für einen Text, den niemand getippt hat |
| `packages/ui/src/actions/registry.ts` | `actions.beside`: dieselben Aktionen für Inspector und Prüfleiste, also für alles, was gewählt ist. `isPartial` an einer Aktion sagt: meint nur, was die Ansicht zeigt. `actionsAt(actions, focus)` in `window/reach.ts` wählt nach dem Ort des Fokus |
| `packages/ui/src/graph/structure.ts`, `delete/delete-selection.tsx` | `shownIn(structure)`: alles, was der Graph zeigt; `DeleteShown`: „Delete“ für einen Teil der Auswahl |
| `packages/ui/src/components/fading.tsx` | `LetsEscapeThrough`: lässt `Esc` durch eine Fläche hindurch, die nur noch ausblendet. In Dialog, Menü, Kontextmenü, Popover, Listen und Tooltip |
| `packages/ui/src/graph/early-keys.ts` | hält fest, was getippt wird, bis das Feld für den Namen da ist |
| `packages/ui/src/graph/editor.ts` | `bringIntoView(id)`; `showRect` meldet, wann der Ausschnitt angekommen ist |
| `packages/ui/src/components/tooltip.tsx` | `open` öffnet den Tooltip von außen; `useTooltipDelay()` sagt, wie lange die Tasten ruhen müssen |

### Bewegungen, an der gebauten Anwendung gemessen

Rohdaten, Skript und Befehl: `ap02-messwerte.md` (Runde 1 neu gemessen, je fünf Runden). Zeit in Millisekunden, bis die geschlossene Fläche aus der Seite ist; bis zu zwei Bilder (33 ms) kommen zur Dauer der Bewegung dazu.

| Fläche | Dauer im Design | Ganz geöffnet, dann geschlossen | Sofort geschlossen | Sofort geschlossen, vorher (`0126bb6`) |
| --- | --- | --- | --- | --- |
| Dialog | 220 | 213 bis 236 | 236 bis 245 | 17 bis 24, zweimal rund 243 |
| Menü | 80 | 95 bis 101 | 94 bis 101 | 17, zweimal rund 117 |
| Kontextmenü | 80 | 87 bis 101 | 91 bis 101 | einmal 16, sonst 97 bis 108 |
| Popover | 80 | 98 bis 103 | 97 bis 101 | 99 bis 101 |
| Liste einer Auswahl | 80 | 97 bis 100 | 97 bis 100 | 97 bis 101 |
| Tooltip | 80 | 100 bis 101 | 99 bis 100 | 100 bis 101 |
| Befehlspalette | 80 | 78 bis 98 | 85 bis 99 | 8 bis 34 |

Die Einzelwerte aus Runde 0 (241, 240, „vorher 16“, 146 ms und so weiter) sind gestrichen; ihre Ausgabe ist nicht erhalten. Vorher verschwand eine Fläche nicht jedes Mal sofort, sondern nur, wenn die Bewegung im Browser schon begonnen hatte.

Die Meldung ist nur im Test mit verlängerter Dauer geprüft. Vorschlagsliste und Objektauswahl haben dieselbe Regel, sind aber nicht einzeln gemessen. Dass nichts aufblitzt, prüft der Test an Dialog, Menü, Popover, Liste und Tooltip.

### Bilder

Alle in `apps/desktop/dist/pictures/` (entstehen mit `pnpm test:app`), die wichtigsten zusätzlich in `/tmp/claude-0/s/217207265439/scratchpad/ap02-bilder/`.

| Punkt | Bild |
| --- | --- |
| Breiten, „Elements“ bei 1440 × 900 (für den Nutzer) | `table-widths-elements.png`; Kopie `breiten-elements-100.png` |
| Breiten der anderen Tabellen; viele Zeilen | `table-widths-functions.png`, `-interfaces`, `-requirements`, `-notes`, `table-widths-many-rows.png` |
| Zahl beim Bearbeiten, in schmaler und schmalster Spalte; letzte Spalte beim Ziehen | `table-cell-number-edited.png`, `table-number-narrow.png`, `table-number-narrowest.png`, `table-last-column-pulled.png` |
| Baum: auf „Not placed“; ohne Gruppe | `tree-taking-out.png`, `tree-taking-out-first.png` |
| „5.000“ in der Zelle und im Inspector | `table-cell-thousands.png`, `inspector-thousands.png` |
| Treffer | `palette-found-late-qwertzuiop.png` |
| „Link to“, Kasten war außerhalb | `graph-link-to-outside.png` |
| Vorher, zum Vergleich: Wert 84 und das Querrollen | nur Kopien: `breiten-elements-84.png`, `breiten-masse-bearbeiten-84.png`, `breiten-viele-zeilen-querrollen-3px.png` |

## 5. Entscheidungen

**Von der Leitung während des Baus entschieden:** `size.table.column.number` ist 100 statt 84 (bei 84 stand „l50 g“ in EL-001). Die Einheit nimmt beim Bearbeiten in der Zelle nur ihre eigene Breite. In schmaleren Spalten weicht zuerst „Total“. Die Greiffläche der letzten Spalte liegt innen: Mit 100 sind die Spalten genau so breit wie der Platz (912), und die Greiffläche ragte 2,5 px hinaus, so entstanden 3 px Querrollen (Bild oben). Weil die Kante des Inspectors darüber liegt, wären innen nur 2 px greifbar gewesen; die Fläche ist dort deshalb 7,5 statt 5 px breit, zu sehen ist nur die blaue Linie unter dem Zeiger.

**Selbst entschieden:**

1. **Leertaste (Punkt 5): beides.** Die Leertaste gibt auf, was der Graph nicht zeigt; dann sagt der Inspector dasselbe wie der Graph. Das allein reicht nicht: Schon ohne Leertaste fragte „Delete“ im Graph nach der Anforderung aus der Tabelle, und `⇧` plus Klick fügt weiter hinzu. Deshalb meinen auch die Aktionen des Graphen („Delete“, „Link to“, „Rename“, Taste, Kontextmenü, Menü, Palette) nur, was er zeigt. Klick und `⇧` plus Klick wählen wie bisher; Inspector und Prüfleiste meinen weiter die ganze Auswahl. Ein Element in einem zugeklappten Kasten zählt als nicht gezeigt, eine Verknüpfung hinter einer zusammengefassten Linie als gezeigt (die Linie ist dann markiert). „Copy key“ und „Show in graph“ sind unverändert.
2. **„Link to“ (Punkt 9): Der Graph holt den Kasten zuerst in den Ausschnitt**, weil man sehen muss, was man verknüpft, und weil der Graph das bei „Show“ genauso tut. Ragt der Kasten nur hinaus, bewegt sich nichts, und das Menü rückt an den Rand der Zeichenfläche: Bei einem großen Subsystem würde das Herholen sonst die Zoomstufe ändern.
3. **Baum (Punkt 2):** Gibt es „Not placed“ noch nicht, erscheint die Gruppe mit 0, solange ein eingeordnetes Element gezogen wird, und ist das markierte Ziel für die ganze freie Fläche. So ist das Ziel eine Zeile wie jedes andere, und es geht auch, wenn der Baum das Fenster füllt. Gibt es die Gruppe schon, zählt nur ihre Zeile, wie im Auftrag.
4. **Zahlen (Punkt 3):** Der Vorschlag im Satz darf nie selbst abgelehnt werden. Bei „12.345“ und „12,345“ steht deshalb „12.3450“. Für mehrere Punkte steht nur „Enter 1250000.“. Wer an „1.125 g“ nur die Einheit ändert, wird nicht gefragt. Bedingungen in gespeicherten Ansichten vergleichen weiter mit „1.125“; „5,000 g“ in einer von Hand geschriebenen Bedingung heißt dort jetzt 5 g (vorher traf sie nichts), wie es bei Zahlen ohne Einheit schon war.
5. **Bewegungen (Punkt 7):** Mit neuen Namen allein sprang eine sofort geschlossene Fläche erst auf volle Deckkraft und blendete dann aus, ein kurzes Aufblitzen (in AP12 von v0.1a beschrieben). Deshalb läuft „fade-out“ von dem aus, was gerade zu sehen ist. Dauer und Kurve sind unverändert.
6. **Meldung:** Sie blendete beim Schließen nie aus, weil sie sofort aus der Liste fiel. Jetzt tut sie es (`docs/design.md`, 16).
7. **`Esc` (Punkt 6) gilt für alle Flächen,** nicht nur den Dialog: Seit sie immer ausblenden, hätte sonst eine Liste im Dialog das nächste `Esc` geschluckt.
8. **Erster Buchstabe (Punkt 8), Ursache:** Das Feld für den Namen kann erst erscheinen, wenn der Dienst die Schnittstelle angelegt hat (hier 42 bis 84 ms nach dem Klick, 20 Runden, `ap02-messwerte.md`; die „40 bis 140“ aus Runde 0 sind gestrichen, der höhere Wert ist nicht belegt). Bis dahin gingen die Tasten an den Kasten mit dem Fokus. Sie werden jetzt gehalten und stehen dann im Feld. Ein Klick beendet das Warten.

9. **Menü beim Ausblenden wieder öffnen:** Seit ein Menü immer ausblendet, schloss ein Klick auf seinen Knopf in diesen 80 ms das gerade geöffnete Menü sofort wieder (der erste ganze Lauf von `pnpm test:app` hat es an „Remove project“ gezeigt). Behoben im Baustein; der gewählte Eintrag davor geht nicht verloren. Test: `components.test.ts`, „can be opened again while it still fades, and then stays“.
10. **Satz an einer abgelehnten Zelle:** In der Spalte „Mass“ lief der Satz zu „5.000“ rechts aus der Tabelle. In der rechten Hälfte der Tabelle hängt er jetzt an der rechten Kante der Zelle (Bild `table-cell-thousands.png`).

**Geänderte bestehende Tests und warum:**

| Test | Änderung | Grund |
| --- | --- | --- |
| `table.test.ts`: Breite „Status“, Text von EL-003 „Disciplines“; zwei Tooltip-Tests | 120 statt 160; beide Etiketten haben Platz; die Tooltips prüfen die Beschreibung statt des Titels | neue Breiten (Nr. 91): Der Titel passt jetzt und braucht keinen Tooltip |
| `table-restart.test.ts`, `object-table.test.tsx`: Breite des Titels nach Tastendrücken | aus dem benannten Wert plus 8 und plus 24 statt der festen Zahlen 168 und 184 | ebenso |
| `value-text.test.ts`: „5.000“ wird 5; „5.000“ bei ganzen Zahlen; Vorschlag bei „12,345“ | abgelehnt, mit dem neuen Satz; „12.3450“ | genau das hat Nr. 91 geändert |
| `graph-actions.test.ts`: Löschen einer Funktion und einer Notiz bei offenem Graph | die Aktion läuft wie aus dem Inspector (`runBeside`) | beide zeigt der Graph nicht; das ist Punkt 5 |
| `acceptance.test.ts` | Abwarten nach dem Dialog entfernt | Auftrag, Punkt 6 |

## 6. Abweichungen von docs/architecture/

Keine. `packages/extension-api` ist nicht geändert.

## 7. Neue Abhängigkeiten

Keine. `fading.tsx` nutzt aus dem Einstieg `radix-ui/internal` des vorhandenen Pakets `radix-ui` nur noch `DismissableLayer` (seit Runde 1); der Name sagt, dass er sich mit einer neuen Fassung ändern kann. Er steht nur in dieser Datei, mit den Tests, die dann laufen müssen.

## 8. Nicht geprüft

- **Mac und Windows.** Alles lief nur auf Linux. Besonders ansehen: `components.test.ts`, `closing-dialog.test.ts` und „loses no letter …“ hängen an Tasten in kurzer Folge.
- **Bewegungen mit dem Auge.** Ich habe Dauer, Kurve und Deckkraft im Fenster gemessen, nicht als Film angesehen.
- **Vorlesen (Screenreader)** nirgends.
- **`Esc` während des Ausblendens** ist nur für den Dialog über dem Graph und für eine Liste im Dialog getestet. Bei Menüs steht der Fokus in diesen 80 ms noch im Menü; `Esc` tut dort dann nichts, wie bisher.
- **Untermenüs** beim schnellen Schließen.
- **Vergleich der Geschwindigkeit vorher und nachher** im selben Zug. Die Messtests bestehen mit den Werten unten.

## 9. Für die Nachbarn

- **Neue Ansichten, die nur einen Teil der Auswahl zeigen** (etwa „Files“): „Delete“ mit `DeleteShown` und andere Aktionen mit `isPartial` melden. Menüs und Knöpfe neben der Ansicht nehmen `actions.beside`.
- **Neue Datentypen einer Spalte** (Größe einer Datei): Die Breite steht in `view-config.ts`, `widths`; der Typ erzwingt einen Eintrag.
- **Neue Flächen, die ausblenden:** im geschlossenen Zustand beide Bewegungen nennen („fade-in … paused, fade-out …“) und `LetsEscapeThrough` hineinlegen. Ein Test prüft, dass kein Name einer Bewegung einen anderen enthält.
- **Während die Tasten für einen Namen gehalten werden,** gehen `↵`, `Tab` und `Esc` weiter an den Kasten mit dem Fokus, wie vor dem Paket: Ein sofortiges `↵` nach „New interface“ öffnet den Inspector (Prüfung, Antwort e).
- **Beobachtet, nicht geändert:** (a) Der Dialog „Delete …?“ und das Menü nach dem Verbinden zweier Kästen werden beim Beantworten sofort aus der Seite genommen und blenden nie aus, anders als `docs/design.md`, Abschnitt 16, es sagt. Das war schon so und hat eine andere Ursache als Punkt 7; `closing-dialog.test.ts` verlässt sich beim Löschen darauf. (b) Ein offener Tooltip nimmt das erste `Esc` für sich. (c) Eine Zahl, die in der schmalsten Spalte gekürzt ist, hat keinen Tooltip; den ganzen Wert zeigt der Inspector.
- **Nachtrag in `docs/design.md`** (10.2, 10.8, 16) und der Hinweis in `docs/architecture/07-pakete.md`: trägt die Leitung ein.

## 10. Runde 1

Auftrag: `ap02-auftrag.md`, „Korrektur, Runde 1“; Anlass: `ap02-pruefung.md`. Alle sechs Punkte sind erledigt. Sonst ist nur ein Test berichtigt, der vom Zeitpunkt abhing (unten).

| Nr. | Test, der vorher scheiterte | Was geändert ist |
| --- | --- | --- |
| K1 | `packages/ui/src/components/overlays.test.tsx`: „Popover stays when Escape only gives up a sign that is being put together“ und, unter „Dialog (8.12)“, „stays when Escape only gives up a sign …“ | `isLeftEscape` in `fading.tsx` nimmt das Zusammensetzen aus; Dialog und Popover fragen nur noch danach. An anderer Stelle gibt es die Lücke nicht: Menü, Listen, Palette und Tooltip behandeln `Esc` nicht selbst, das Halten der Tasten nahm das Zusammensetzen schon aus |
| K2 | `packages/ui/src/window/window.test.tsx`: „has what the panel with the focus means: there all that is selected“; `graph-actions.test.ts`: „is in the menu of the system as soon as the focus is in the inspector“ (echter Graph, gelesen wird, was das Fenster dem Hauptprozess meldet) | `menuState` nimmt den Stand für den Ort des Fokus (`actionsAt`), denselben, nach dem beim Wählen ausgeführt wird. Der erste Test wählt auch aus dem Menü und prüft, dass die richtige Aktion läuft |
| K3 | `packages/ui/src/graph/editor.test.ts` (neu): „means the graph again at once if the step cannot be made at all“, „… after a while if no answer comes, and is in no later name“; `early-keys.test.ts`: „is kept for a while only …“; `graph.test.ts`: „gives the keys back to the graph if no answer comes for a new interface“ | `finally` in `pickOption`; eine Zeitgrenze in `early-keys.ts`, `motion.delay.waiting` (1.000 ms). Was gehalten wurde, ist mit dem Ende vergessen |
| K4 | keiner; die Fenster waren hier grün | siehe unten |
| K5 | – | `ap02-messwerte.md` mit Ausgabe, Skript und Befehl; die Zahlen im Bericht sind daraus, nicht belegte sind gestrichen (Abschnitt 4 und 5) |
| K6 | keiner; das Verhalten bleibt gleich | `useOpen` in `fading.tsx` sind jetzt sechs eigene Zeilen. Aus `radix-ui/internal` bleibt `DismissableLayer`; darüber steht, welche Tests bei einer anderen Version laufen müssen |

**Zur Zeitgrenze (K3):** Der Dienst braucht hier 42 bis 84 ms bis zum Feld, ein viermal langsamerer Rechner rund 340. 1.000 ms ist die Zeit, ab der die Anwendung selbst ein Warten anzeigt; wer dann noch tippt, meint kaum noch den Namen. Kommt die Antwort später, erscheint das Feld wie sonst mit „New interface“, markiert.

**Zeitfenster (K4).** Jede Bewegung dauert in diesen Tests jetzt 3 s statt 1 s; die Grenzen im Verhältnis dazu sind dieselben (85 % bis 150 %). Der Test mit 20 Runden hat dasselbe Fenster wie die anderen seiner Datei; den Rest des Ausblendens überspringt er danach. Jeder Test gibt seinen Bedarf aus:

| Fenster | Erlaubt | Hier gebraucht | Mit auf ein Viertel gebremstem Fenster |
| --- | --- | --- | --- |
| Die Fläche erscheint noch, wenn sie geschlossen wird | 3.000 ms | 0 bis 100 ms; Tooltip 317 | 33 bis 233 ms; Tooltip 333 |
| Dauer des Ausblendens | 2.550 bis 4.500 ms | 3.019 bis 3.034 ms | 3.010 bis 3.043 ms |
| Aufblitzen | unter 0,1 | 0,000 | 0,000 |
| Meldung nach dem Schließen noch da | 3.000 ms | unter 17 ms | 33 ms |
| Menü und Popover beim Ausblenden wieder geöffnet | 3.000 ms | rund 50 ms | rund 217 und 150 ms |
| `Esc` nach der Antwort, 20 Runden | 3.000 ms | 67 bis 117 ms | 350 bis 617 ms |

Das Aufblitzen misst der Test jetzt gegen den Wert, den das Erscheinen beim Schließen hatte, nicht gegen das letzte Bild davor: Auf einem Rechner mit seltenen Bildern hätte sonst das Erscheinen selbst als Aufblitzen gezählt. `limitHere` war nicht nötig.

**Gegenproben der Prüfung, wiederholt** (`components.test.ts`, danach zurückgesetzt); alle scheitern weiter:

| Verändert | Ergebnis |
| --- | --- |
| `menu.css`: Namen, von denen einer den anderen enthält | „fades away all the same“ (Aufblitzen 1) und der Namenstest scheitern |
| `dialog.css`: ohne angehaltenes „fade-in“ | „fades away all the same“ scheitert (Aufblitzen 1) |
| `toast.tsx`: sofort aus der Liste | „and a toast“ scheitert |
| `menu.tsx`: Klick auf den Knopf nicht ausgenommen | „can be opened again …“ scheitert |

**Dabei gefunden: ein Test, der vom Zeitpunkt abhing.** Der erste ganze Lauf dieser Runde (`1ebdf08`) scheiterte in `pnpm test:app` an „is worked with from the first row to the last without the pointer“ (`table.test.ts`). Ursache war meine Änderung aus Runde 0: Seit beide Etiketten in die Spalte passen, wartete der Test auf „ElectronicsMechanical“. Das zeigt aber schon das Feld in der Zelle, bevor der Wert gespeichert und der Fokus zurück in der Tabelle ist; die nächste Taste traf dann noch die Liste (nachgestellt in 2 von 25 Runden, mit Protokoll der Tasten). Der Test wartet jetzt, bis die Zelle nicht mehr bearbeitet wird: 75 von 75 Runden. An der Anwendung ist dafür nichts geändert.

**Prüfbefehle auf `c39414d`:**

Nacheinander am 31.12.2026 ab 20:35 UTC, ohne Warten auf die Sperre. Danach ist nur dieser Bericht geändert.

| Befehl | Ergebnis | Dauer |
| --- | --- | --- |
| `pnpm check` | sauber | 60 s |
| `pnpm test` | 5.223 Tests in 158 Dateien, dazu `handmodell-check` und die Schutzvorrichtungen | 186 s |
| `pnpm app:build` | sauber | 6 s |
| `pnpm app:self-test` | `SELF-TEST-OK` | 1 s |
| `pnpm test:app` | 413 Tests in 30 Dateien, auch alle Messtests | 1.118 s |

    $ pnpm test
     Test Files  158 passed (158)
          Tests  5223 passed (5223)

    $ pnpm test:app
     Test Files  30 passed (30)
          Tests  413 passed (413)

**Nicht geprüft in dieser Runde:** Mac und Windows (der Lauf bei GitHub startet mit dem Hochladen); eine echte Eingabemethode (nur das Ereignis mit `isComposing` nachgestellt); das gezeichnete Menü eines Macs (nur, was ihm gemeldet wird). Gebremst wurde nur das Fenster, nicht der ganze Rechner.

## 11. Runde 2

Auftrag: `ap02-auftrag.md`, „Korrektur, Runde 2“; Anlass: ein roter Test im Lauf der Leitung und die Nachprüfung in `ap02-pruefung.md`. K7 bis K9 sind erledigt, sonst ist nichts angefasst. `packages/host` ist nicht geändert.

| Nr. | Test, der vorher scheiterte | Was geändert ist |
| --- | --- | --- |
| K7 | `projects-service.test.ts`: „asks before changes are lost that cannot be written (P12)“, bei der Leitung 7 von 10 rot | Nur der Test, siehe unten |
| K8 | `packages/ui/src/components/fading.test.tsx` (neu), vier von sieben Folgen: „open twice“, „open and closed at once“, „open, closed, open“ und „tells every change after the next picture“ | `useOpen` meldet ungesteuert erst, was aus mehreren Schritten vor dem nächsten Bild geworden ist, wie die Bibliothek. Gesteuert fragt es wie sie bei jedem abweichenden Aufruf |
| K9 | `packages/ui/src/graph/editor.test.ts`: „is for its own name if a second one is made before the first is answered“ und „is for the one that was picked last, also while the first is still waited for“ | Jede neue Schnittstelle hat ihren eigenen Halter; das `finally` beendet nur ihn, und ein Feld bekommt nur, was für seinen Namen getippt wurde. Beginnt eine zweite, solange die erste noch hält, ist das für die erste Getippte vergessen |

**K7, die Ursache.** Die Lesart der Leitung stimmt. Im Protokoll des Dienstes steht bei einem Klick, der nicht ankam, keine Anfrage des Fensters zum Speichern: Der Dienst hat von selbst neu versucht und geschrieben, die Leiste war weg (2 von 12 Läufen bei mir; `ap02-messwerte.md`, Abschnitt 5.1). In den übrigen Läufen war sein Versuch in derselben Sekunde gerade noch gescheitert, bevor der Test die Datei heil machte. Die Anwendung ist richtig.

**K7, der Test jetzt.** Er drückt „Try again“ zuerst fünfmal, solange die Datei beschädigt ist, und prüft im Protokoll des Dienstes, dass jedes Mal versucht wurde und nicht gelang. Nach so vielen Fehlern wartet der Dienst vor seinem nächsten eigenen Versuch 30 s (`RETRY_AFTER_MS`). Der Test wartet einen eigenen Versuch ab und macht erst dann die Datei heil: Jetzt kommt 30 s lang keiner. „Try again“ muss die Leiste in höchstens 20 s verschwinden lassen, die Anfrage muss im Protokoll mit „ok“ enden, und es darf genau diese eine dazugekommen sein. Er ist damit strenger als vorher. Preis: rund 13 statt 3 s, selten 33 s.

- 26 von 26 Läufen hintereinander grün, jeder mit neuem Start (`ap02-messwerte.md`, Abschnitt 5.2).
- Gegenprobe 1, „Try again“ tut nichts: scheitert beim ersten Klick.
- Gegenprobe 2, „Try again“ tut vom sechsten Mal an nichts, also genau dann, wenn die Datei heil ist: scheitert, die Leiste ist nach 20 s noch da.

**K7, was ich sonst durchgesehen habe** (alle Dateien unter `apps/desktop/e2e/`):

| Was | Ergebnis |
| --- | --- |
| Dieselbe Datei, „Given up“ | Die Datei wird nicht mehr heil; jeder Versuch des Dienstes scheitert. Kein Zeitpunkt |
| Dieselbe Datei, „Typed at the end“ (nur Mac) | Die Datei wird heil, dann endet die Anwendung. Ob der Dienst vorher selbst schreibt oder das Beenden es tut: erwartet wird dasselbe Ergebnis. Gelesen, nicht ausgeführt (kein Mac) |
| Dieselbe Datei, „a project that does not open …“ | Das Projekt ist nicht offen, es gibt keinen eigenen Versuch |
| `service.test.ts`, „From outside“; `app.test.ts`, „falls back to the defaults …“ | Die Datei bleibt lesbar, oder die Anwendung ist zu. Keine Leiste |
| Andere Stellen mit `.banner` (`graph-actions`, `graph-speed`, `projects`) | Hinweise zum Anordnen und die verlorene Verbindung; sie verschwinden nicht von selbst |
| Feste Wartezeiten (`waitForTimeout`, `setTimeout`) in allen Dateien | Sie prüfen, dass etwas ausbleibt, oder stehen neben einer Bedingung, auf die der Test ohnehin wartet. Keine wird durch das Ausblenden knapp |
| Zeiten der Anwendung, auf die ein Test treffen kann: neuer Versuch (ab 1 s), Meldung (6 s), Anordnen (5 s), Halten der Tasten (1 s), Tooltip (0,5 s), Speichern (0,25 s) | Nur der neue Versuch hängt an einem Weg mit Dialogen. Auf eine Meldung warten die Tests gleich nach der Aktion, die sie auslöst |

**Prüfbefehle auf `59d5555`:**

Nacheinander am 31.12.2026 ab 21:57 UTC, ohne Warten auf die Sperre. Danach ist nur dieser Bericht geändert.

| Befehl | Ergebnis | Dauer |
| --- | --- | --- |
| `pnpm check` | sauber | 57 s |
| `pnpm test` | 5.232 Tests in 159 Dateien, dazu `handmodell-check` und die Schutzvorrichtungen | 172 s |
| `pnpm app:build` | sauber | 5 s |
| `pnpm app:self-test` | `SELF-TEST-OK` | 1 s |
| `pnpm test:app`, erster Lauf | 413 Tests in 30 Dateien, auch alle Messtests | 1.100 s |
| `pnpm test:app`, zweiter Lauf | 413 Tests in 30 Dateien, auch alle Messtests | 1.110 s |

Der Test aus K7 brauchte darin 32,9 und 12,9 s.

**Nicht geprüft in dieser Runde:** Mac und Windows (der Lauf bei GitHub startet mit dem Hochladen); der seltene Weg mit 33 s auf einem langsamen Rechner. Der Test hat dafür 120 s.

## 12. Stand

- 16:49 `5c9d8a0`: Punkt 1 (Breiten, Zahl in schmaler Zelle, Greiffläche der letzten Spalte) gebaut. Als Nächstes Punkt 2 (Baum)
- 16:53 `6e12d06`: Punkt 2 (Baum) fertig
- 16:53 `2e766ee`: Punkt 3 („5.000“) fertig. Als Nächstes Punkt 4 (Treffer)
- 16:55 `76ea5c5`: Punkt 4 (Treffer) fertig. Als Nächstes Punkt 5 (Leertaste)
- 17:07 `c1741ef`: Punkt 5 (Leertaste, „Delete“, „Link to“ im Graph) fertig. Als Nächstes Punkt 6 (Esc)
- 17:27 `a78a378`: Punkte 6 (Esc) und 7 (Bewegungen) fertig, Abnahme-Test ohne Abwarten bestanden. Als Nächstes Punkt 8
- 17:37 `2974d20`: Punkt 8 (erster Buchstabe) fertig. Als Nächstes Punkt 9 („Link to“)
- 17:39 `27eaac0`: Punkt 9 („Link to“) fertig. Als Nächstes Punkt 10 (Tooltip)
- 17:42 `bfdd891`: Punkt 10 (Tooltip) fertig. Als Nächstes Punkt 11 (Aufräumen)
- 17:44 `4dfc07b`: Punkt 11 (Aufräumen) fertig. Als Nächstes alle fünf Prüfbefehle
- 17:50 `ea3326a`: Satz an der Zelle bleibt im Fenster; Bilder zu „5.000“. Als Nächstes alle fünf Prüfbefehle ganz
- 18:23 `2498362`: Erster ganzer Lauf: check, test, build, self-test sauber; test:app zwei Fehler, beide behoben (Menü beim erneuten Öffnen während des Ausblendens; Breite in table-restart). Als Nächstes alle fünf noch einmal
- 18:45 `6f008b5`: Zweiter ganzer Lauf: alle fünf Prüfbefehle sauber. Bericht fertig; als Nächstes die Prüfung
- 20:05 `1ebdf08`: Runde 1, K1 bis K6 gebaut, Messwerte abgelegt (um 20:29 als Zwischenstand hochgeladen)
- 20:35 `c39414d`: Test der Tasten in der Tabelle berichtigt; danach alle fünf Prüfbefehle
- 20:59 `c39414d`: alle fünf Prüfbefehle sauber, Bericht um Runde 1 ergänzt; als Nächstes die Nachprüfung
- 21:57 `59d5555`: Runde 2, K7 bis K9 erledigt (um 22:27 als Zwischenstand hochgeladen); danach alle Prüfbefehle, `pnpm test:app` zweimal
- 22:38 `59d5555`: alle Prüfbefehle sauber, Bericht um Runde 2 ergänzt; als Nächstes die Prüfung der Leitung
