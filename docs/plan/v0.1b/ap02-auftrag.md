# Auftrag AP2 Nacharbeit an der Oberfläche

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/02-nacharbeit` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap02-bericht.md` in deinem Zweig |
| Runde | 2 (Korrektur; die Abschnitte „Korrektur, Runde 1“ und „Korrektur, Runde 2“ stehen am Ende; es gilt der letzte) |

## 1. Ziel

Aus v0.1a sind an der Oberfläche Kleinigkeiten offen: fünf Stellen, die der Nutzer mit seiner Entscheidung Nr. 91 geändert haben will, und einige Fehler, die die Prüfung von v0.1a gefunden hat. Am Ende dieses Pakets sind sie behoben. Mit Dateien hat das Paket nichts zu tun; es räumt auf, bevor der Bereich „Files“ gebaut wird.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 2 („Aus v0.1a übernommen“) und Abschnitt AP2
3. `docs/design.md`: „Änderungen seit der Design-Runde“ (die vier Zeilen vom 28.12.2026), 10.1 (die Tabelle „Breite einer Spalte ohne gespeicherte Breite“), 10.3, 10.8, 11.4, 17.1 (Regel 10), 8.19, 8.11, 8.12, Abschnitt 16 (Bewegung), Abschnitt 14 (Tastatur) und „Hinweise für den Bau“ am Ende
4. `docs/plan/v0.1a/status-am-ende.md`, Abschnitt „Was offen bleibt“: die Zeilen zu Leertaste im Graph, „Link to“, `Esc` nach einem Dialog, Tooltip einer gekürzten Zelle, `use-editing.ts`, `use-kept-focus.ts`
5. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (Importgrenzen; `ui` nennt kein Modul beim Namen)

Bei Bedarf:

- `docs/plan/v0.1a/ap12-bericht.md`, Abschnitte 5.2 und 5.3: wie die Fehler gefunden wurden und wie man sie nachstellt
- `docs/plan/v0.1a/ap09-pruefung.md` und `ap10-pruefung.md`: die Nachprüfungen, aus denen einzelne Punkte stammen
- `docs/design/muster/04-tabelle.html`: das freigegebene Muster der Tabelle

## 3. Umfang

Jeder Punkt beginnt mit einem Test, der das alte Verhalten zeigt und scheitert (`CLAUDE.md`, Abschnitt 4). Nenne im Bericht je Punkt diesen Test.

**Aus der Entscheidung Nr. 91 des Nutzers:**

1. **Breite der Spalten (P1).** Eine Spalte ohne gespeicherte Breite öffnet mit der Breite ihres Datentyps aus `docs/design.md`, 10.1. Die elf neuen benannten Werte `size.table.column.*` trägst du in `docs/design/tokens/base.tokens.json` ein, mit deutscher Beschreibung wie die Nachbarn, und erzeugst daraus neu: `docs/design/tokens/tokens.css`, die Blöcke in `docs/design.md` (`node docs/design/tokens/build-doc.mjs`), `packages/ui/src/tokens/tokens.css` und `values.ts` (Skript `design` in `apps/desktop`). Eine gespeicherte Breite gilt wie bisher. `size.table.column-width` (160) bleibt der Wert für alles, was die Tabelle nicht nennt. Der Datentyp einer Spalte kommt aus dem Schema; `ui` nennt dabei kein Feld und keinen Typ eines Moduls beim Namen.
2. **Aus der Einordnung ziehen (P2).** Im Strukturbaum lässt sich ein Element mit der Maus aus seiner Einordnung lösen: Wer es auf die Gruppe „Not placed“ oder, wenn es die Gruppe noch nicht gibt, auf die freie Fläche unter dem Baum zieht, löst es (`element.move` mit `parent: null`), als ein Undo-Schritt. Das Ziel zeigt sich beim Ziehen wie jedes andere Ziel im Baum (`docs/design.md`, 10.8). Der Weg per Tastatur bleibt, wie er ist.
3. **„5.000“ (P3).** Die Regel steht in `docs/design.md`, 17.1, Regel 10, und 11.4: Eine Eingabe, die wie eine Tausenderzahl aussieht, wird abgelehnt, mit dem Satz am Feld; für das Komma gibt es das schon (`packages/ui/src/fields/value-text.ts`, Text `thousands` in `packages/texts`), für den Punkt kommt es dazu. „5.5“, „0.125“, „5.0000“, „5000“, „5,5“ gelten wie getippt. Gilt im Inspector und in der Zelle einer Tabelle, bei Zahl, Ganzzahl und Größe mit Einheit.
4. **Treffer bei langem Titel (P5).** `docs/design.md`, 8.19: Passt der Titel nicht in die Zeile und läge die Fundstelle im abgeschnittenen Teil, zeigt der Treffer den Teil mit der Fundstelle. Die Kennung bleibt sichtbar; die Hervorhebung bleibt, wie sie ist.

**Fehler aus der Prüfung von v0.1a:**

5. **Leertaste im Graph.** Im Graph fügt die Leertaste den Kasten zur Auswahl hinzu. War vorher in einer Tabelle etwas gewählt, das der Graph nicht zeigt, sind danach zwei Objekte gewählt, und „Delete“ und „Link to“ meinen beide. Richtig ist: Eine Aktion im Graph meint nie ein Objekt, das der Graph nicht zeigt. Wie du das herstellst (die Leertaste ersetzt eine Auswahl, die der Graph nicht zeigt; oder die Aktionen des Graphen sehen nur, was er zeigt), entscheidest du und begründest es im Bericht; der Inspector und die Auswahl mit der Maus dürfen sich dabei nicht anders verhalten als heute.
6. **`Esc` nach einem beantworteten Dialog.** In den 220 ms, in denen ein beantworteter Dialog ausblendet, fängt er `Esc` noch ab. Richtig ist: Sobald der Dialog beantwortet ist, gehört die Tastatur der Ansicht darunter. Danach nimmst du im Abnahme-Test von v0.1a das Abwarten an dieser Stelle heraus (`apps/desktop/e2e/`; die Stelle ist dort kommentiert); er muss ohne es bestehen.
7. **Bewegungen.** Eine Fläche, die beim Erscheinen sofort wieder geschlossen wird, verschwindet ohne Ausblenden: Die Bibliothek vergleicht die Namen der Bewegungen, und „disappear“ enthält „appear“. Gib den Bewegungen Namen, bei denen keiner den anderen enthält, in allen Bausteinen (Dialog, Menü, Popover, Palette, Meldung, Tooltip, Listen der Felder). Sieh dir danach jede Fläche an der gebauten Anwendung an: Dauer und Kurve bleiben die aus `docs/design.md`, Abschnitt 16.
8. **Erster Buchstabe nach „New interface“.** Tippt ein Skript sofort nach dem Menüpunkt, geht der erste Buchstabe verloren. Finde die Ursache; nimmt das Feld den Fokus zu spät, behebe es dort.
9. **„Link to“ außerhalb des Fensters.** Liegt der gewählte Kasten nicht im sichtbaren Ausschnitt, öffnet „Link to“ sein Menü dort, wo der Kasten liegt (`placeOnScreen` in `packages/ui/src/graph/graph-actions.tsx`). Richtig ist: Das Menü öffnet immer im Fenster; liegt der Kasten außerhalb, holt der Graph ihn zuerst in den Ausschnitt oder das Menü öffnet am Rand der Zeichenfläche. Entscheide dich für eines und begründe es.
10. **Tooltip einer gekürzten Zelle per Tastatur.** Er wartet nach jedem Schritt die volle Zeit und wiederholt rund 15 Zeilen des Tooltip-Bausteins (`packages/ui/src/table/cursor-tooltip.tsx`), weil der Baustein sich von außen nicht öffnen lässt. Gib dem Baustein diesen Weg und nimm die Wiederholung heraus; das Verhalten folgt `docs/design.md`, 8.11.
11. **Aufräumen.** In `packages/ui/src/inspector/use-editing.ts` ändert der Teil „der Fokus steht woanders in derselben Zeile“ in keinem gefundenen Fall etwas: Belege ihn mit einem Fall und einem Test, oder streiche ihn. `packages/ui/src/graph/use-kept-focus.ts` beobachtet jede Änderung an der Seite, solange der Graph offen ist: Beschränke es auf das, was es braucht.

Nicht enthalten, auch wenn es naheliegt:

- **Linien im Graph** (P4): eigenes Paket AP3. Auch der Name eines Knotenpunkts, der an einen Kasten stößt, gehört dorthin.
- **„Undo“ in der Meldung nach dem Löschen:** bleibt, wie es ist; es bräuchte einen neuen Aufruf im Protokoll.
- **Alles zu Dateien:** der Bereich „Files“, neue Typen, das Protokoll.
- Electron, `tools/`, `.github/`, `packages/core`, `packages/host`, `packages/store`, `packages/protocol`.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/ui/**` | alles andere | `docs/design/tokens/base.tokens.json`: nur die elf neuen Werte |
| `packages/modules/*/src/ui/**` | | `docs/design/tokens/tokens.css`, `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/values.ts`: nur neu erzeugt, nie von Hand |
| `packages/texts/**` | | `docs/design.md`: nur die erzeugten Blöcke (zwischen `ERZEUGT:… START` und `ENDE`), über `build-doc.mjs` |
| `apps/desktop/e2e/**` | | |
| `docs/plan/v0.1b/ap02-bericht.md` | | |

Brauchst du eine Änderung an `packages/extension-api` (etwa damit die Tabelle den Datentyp einer Spalte kennt), halte an und melde es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `packages/ui/src/table/view-config.ts` (um Zeile 117), `list-table.tsx` | Die Breite einer Spalte: gespeichert oder `size.table.column-width` | AP9 von v0.1a |
| `packages/ui/src/table/structure-tree.tsx`, `tree-rows.ts` | Der Strukturbaum mit Ziehen und dem Weg per Tastatur | AP9 |
| `packages/ui/src/fields/value-text.ts` und sein Test; `packages/texts/src/tables.ts` (`thousands`) | Zahlen lesen und ablehnen, mit dem Satz für „5,000“ | AP9, Nachprüfung |
| `packages/ui/src/palette/` (`search.ts`, `command-list.tsx`) | Treffer mit Hervorhebung | AP11 |
| `packages/ui/src/graph/use-graph-keys.ts`, `graph-actions.tsx` | Tasten im Graph; „Link to“ und `placeOnScreen` | AP10, AP11 |
| `packages/ui/src/components/*.css` (`dialog.css`, `popover.css`, `menu.css`, `tooltip.css`, `notice.css`), `palette/palette.css`, `fields/fields.css` | Die Bewegungen `appear` und `disappear` | AP7a |
| `packages/ui/src/components/tooltip.tsx`, `table/cursor-tooltip.tsx` | Der Tooltip und seine Wiederholung in der Tabelle | AP7a, AP9 |
| `apps/desktop/e2e/` | Der Abnahme-Test von v0.1a und die übrigen Tests an der gebauten Anwendung; `apps/desktop/e2e/time-limits.ts` und die Messtests nach AP1 | AP12, AP1 von v0.1b |
| `docs/design/tokens/build-css.mjs`, `build-doc.mjs`, `apps/desktop/design.config.ts` | Aus den Token-Dateien entstehen die CSS-Datei, die Tabellen in `docs/design.md` und die Dateien in `packages/ui/src/tokens/` | Design-Runde, AP7a |

Seit AP1 dieser Stufe laufen `pnpm test` und `pnpm test:app` über eine Sperre: Auf dem Rechner läuft nur ein voller Lauf zugleich; deiner wartet, wenn ein anderer läuft. Starte volle Läufe im Hintergrund und mit genug Zeit: Das Warten zählt mit (bis zu 60 Minuten), und ein Aufruf im Vordergrund endet nach höchstens 10 Minuten. Endet ein Lauf mit „NOT RUN“ (Ausgang 75), ist er nicht gelaufen: wiederholen, nicht als bestanden melden. Wie lange du gewartet hast, steht in `/tmp/platform-full-runs.jsonl`.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Schreibst du einen neuen Test mit Zeitgrenze, nimmt er `limitHere` und `speedOf` (`apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`) und vergleicht mit `startComparison()` (Rechnen, Schreiben) oder `compareDrawing(app)` (Zeichnen), nie im Prozess oder Fenster der Anwendung; beide schließt er vor der Anwendung. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert (`usual`) wird geändert; scheitert eine Messung, die du nicht verursacht hast, meldest du sie mit ihren Werten.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP2, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 2 (`Esc`):** Der Test, der den Fehler zeigt, drückt `Esc` sofort nach der Antwort auf den Dialog, ohne zu warten. Er scheitert vor deiner Änderung und besteht danach, auch zwanzigmal hintereinander.
- **Punkt 4 (Breiten):** Ein Test an der gebauten Anwendung öffnet „Elements“ im Beispielprojekt bei 1440 × 900 mit beiden Leisten offen und prüft: kein Querrollen, die Spalte „Title“ ist 240 breit. Lege ein Bild davon in `apps/desktop/dist/pictures/` und nenne es im Bericht; die leitende Sitzung zeigt es dem Nutzer. Prüfe außerdem `node docs/design/tokens/build-doc.mjs --check` und `node docs/design/tokens/kontrast.mjs`.
- **Punkt 5 (Baum):** Ein Test zieht ein Element aus einem Subsystem auf „Not placed“ und prüft: Es ist gelöst, ein Undo holt es zurück. Dazu der Fall, dass es die Gruppe noch nicht gibt.
- **Punkt 6 („5.000“):** Der Test deckt mindestens ab: „5.000“, „1.250.000“, „-5.000“ (abgelehnt, mit dem Satz), „5.5“, „0.125“, „5.0000“, „5000“, „5,5“ (angenommen), je im Inspector und in der Zelle.
- **Punkt 7 (Treffer):** Titel mit 120 Zeichen, Fundstelle bei Zeichen 100.
- **Bewegungen (Festlegung 7):** Ein Test belegt für mindestens Dialog und Menü: Öffnen und sofort Schließen läuft die Ausblendung durch (die Fläche ist für die Dauer der Bewegung noch im Baum der Seite). Im Bericht steht, welche Flächen du an der gebauten Anwendung angesehen hast.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Die Werte und Regeln zu Nr. 91 stehen in `docs/design.md` (Zeilen vom 28.12.2026). Weichst du davon ab, weil ein Wert am Bildschirm nicht trägt, änderst du ihn nicht still: Du meldest es mit einem Bild und einem Vorschlag.
- Die Zeitgrenzen gelten unverändert; die Tabelle mit 5.000 Zeilen blättert nach deiner Änderung so flüssig wie vorher (`05-teststrategie.md`, Abschnitt 6).
- `ui` nennt kein Modul, keinen Typ und kein Feld beim Namen; der Grenztest dafür ist seit AP1 strenger.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur oder das Design passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Ein Punkt aus Abschnitt 3 lässt sich nicht nachstellen. Dann beschreibst du, was du versucht hast, und lässt den Code, wie er ist.
- Eine Behebung ändert sichtbar mehr als den Fehler (etwa wie die Auswahl im Graph aussieht). Dann meldest du es mit einem Bild, bevor du weiterbaust.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (31.12.2026)

Die Prüfung auf `3a2db04` hat ergeben: **bestanden mit Auflagen** (`docs/plan/v0.1b/ap02-pruefung.md` im Zweig `stufe-v0.1b`; lies den Bericht ganz). Alle sieben Abnahmepunkte sind belegt, alle 20 Gegenproben wurden bemerkt, kein Befund der Stufe „muss“. Der volle Lauf bei GitHub auf `3a2db04` ist auf Linux, Windows und Mac grün (Lauf 53020220043). Die Leitung lässt die sechs Befunde der Stufe „sollte“ jetzt beheben, weil zwei davon kleine Rückschritte sind und einer Tasten verschlucken kann. Diese Runde ist klein. Sonst wird nichts angefasst.

Du arbeitest im selben Zweig `ap/v0.1b/02-nacharbeit` weiter, ab `3a2db04`.

### Was zu tun ist

Jede Behebung beginnt mit einem Test, der den Fehler zeigt und vorher scheitert.

| Nr. | Befund der Prüfung | Was verlangt ist |
| --- | --- | --- |
| K1 | 1: `components/dialog.tsx:118`, `popover.tsx:41` | Ein `Esc`, das nur das Zusammensetzen eines Zeichens abbricht (Eingabemethode, auf dem Mac auch Akzenttasten), schließt Dialog und Popover nicht. So war es vor dem Paket. Mit Test für beide Bausteine (der Prüf-Agent hat es mit `isComposing: true` in einem Feld nachgestellt). Sieh nach, ob dieselbe Lücke an einer anderen Stelle entstanden ist, an der du `Esc` jetzt selbst behandelst (Menü, Listen, Palette, Tooltip) |
| K2 | 2: `actions/registry.ts:143-146`, `window/app-window.tsx:116-122` | Das Menü des Systems (Mac) richtet sich wie das Menü unter Windows und die Palette nach dem Ort des Fokus (`actionsAt`): Steht der Fokus im Inspector oder in der Prüfleiste, gilt deren Stand, also die ganze Auswahl. Mit Test: Der Graph zeigt nichts von der Auswahl, der Fokus steht im Inspector, „Link to“ ist im Menü des Systems an; steht der Fokus im Graph, ist es aus. Was das Menü beim Wählen ausführt, muss zum gezeigten Stand passen |
| K3 | 6: `graph/editor.ts:670-678`, `graph/early-keys.ts` | Das Halten der Tasten endet immer: auch wenn `linkStep` wirft (`finally`) und auch, wenn die Antwort des Dienstes ausbleibt (eine Zeitgrenze; nimm einen benannten Wert aus dem Code, keinen neuen Design-Wert, und begründe die Zahl im Bericht). Nach dem Ende gehen die Tasten wieder dorthin, wo der Fokus steht. Mit Tests für beide Fälle. Was bis dahin gehalten wurde, darf nicht in einem späteren, anderen Feld landen |
| K4 | 3: `e2e/components.test.ts:292`, `:328-330`; `e2e/closing-dialog.test.ts:95` | Die festen Zeitfenster sollen auf einem langsamen Rechner nicht scheitern. Im Test mit 20 Runden gilt dasselbe Fenster wie in den anderen Tests der Datei (3 s). In `components.test.ts` wählst du die verlängerte Dauer und die Fenster so, dass ein Rechner, der viermal langsamer ist als dieser, noch besteht; nichts darf dadurch bestehen, was heute scheitert (die Gegenproben des Prüfberichts, Zeilen „Bewegungen“ und „Meldung, Menü“, müssen weiter scheitern; führe sie aus). Nenne im Bericht je Fenster, wie viel hier gebraucht wird. Brauchst du dafür `limitHere`, nimm es; eine Grenze aus `05-teststrategie.md`, Abschnitt 6, ist keines dieser Fenster |
| K5 | 4: Bericht, Zeilen 107 bis 119 und 151 | Die Zahlen der Tabelle „Bewegungen“ (241, 240, „vorher 16“, 100, 97, 92, 146 ms) und „40 bis 140 ms“ brauchen Rohdaten im Zweig: Lege `docs/plan/v0.1b/ap02-messwerte.md` an, mit der Ausgabe der Messung und dem Befehl oder Test, der sie erzeugt hat. Lässt sich eine Zahl nicht mehr erzeugen, streichst du sie im Bericht und sagst das |
| K6 | 5: `components/fading.tsx:1` | `useControllableState` ersetzt du durch wenige eigene Zeilen; aus `radix-ui/internal` bleibt nur `DismissableLayer`. Über der Zeile steht in einem Satz, welche Tests bei einem Wechsel der Version von `radix-ui` laufen müssen. Den Hinweis in `docs/architecture/07-pakete.md` trägt die Leitung ein |

### Nicht in dieser Runde

- `↵`, `Tab` und `Esc` während des Haltens (Antwort e des Prüfberichts): bleibt, wie es ist; es war vor dem Paket nicht anders. Nenne es im Bericht unter „Für die Nachbarn“.
- Der Dialog „Delete …?“ und das Menü nach dem Verbinden blenden nicht aus: bleibt offen, die Leitung hält es fest.
- `docs/design.md`, 10.2, 10.8 und 16: Die Leitung trägt deine drei Vorschläge selbst ein. In 10.8 fällt dabei „wenn es welche gibt“ für die Zeit des Ziehens.

### Dateien

Wie in Abschnitt 4, dazu `docs/plan/v0.1b/ap02-messwerte.md`. `apps/desktop/e2e/time-limits.ts` und `computer-speed.ts` änderst du nicht.

### Am Ende

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` einmal ganz, volle Läufe im Hintergrund; Dauern in den Bericht.
- Der Bericht bekommt einen Abschnitt „Runde 1“: je K-Nummer der Test, der vorher scheiterte, und was geändert ist. Die Zeile „Runde“ im Kopf wird 1, „Geprüfter Commit“ der neue.
- Lade alles in einem Zug hoch, wenn du fertig bist (jeder Upload startet einen vollen Lauf auf drei Systemen); dauert es länger als 45 Minuten, lade nach 45 Minuten den Zwischenstand hoch.
- Abschlussmeldung: höchstens 12 Zeilen.

## Korrektur, Runde 2 (31.12.2026)

Runde 1 ist geprüft: **bestanden** (`docs/plan/v0.1b/ap02-pruefung.md` im Zweig `stufe-v0.1b`, Abschnitt „Nachprüfung AP2, Runde 1“; lies ihn ganz). Der Lauf bei GitHub auf `5193d26` ist auf Linux, Windows und Mac grün (Lauf 53037357708). Trotzdem kann das Paket so nicht zusammengeführt werden: Im Lauf der Leitung ist ein Test an der gebauten Anwendung rot, und das liegt am Paket.

Du arbeitest im selben Zweig `ap/v0.1b/02-nacharbeit` weiter, ab `5193d26`.

### K7 (muss): ein Test, der seit dem Paket vom Zeitpunkt abhängt

`apps/desktop/e2e/projects-service.test.ts`, „the end of the application > asks before changes are lost that cannot be written (P12)“.

Was die Leitung gemessen hat (Prüfstand `/home/user/pruefstand`, ruhiger Rechner, der Test allein, mit `-t "asks before changes are lost"`):

| Stand | Ergebnis | Dauer eines grünen Laufs |
| --- | --- | --- |
| `stufe-v0.1b` (Code wie vor dem Paket) | 10 von 10 grün | 1,9 bis 2,0 s |
| `5193d26` | 3 von 10 grün, 7 rot; dazu rot im ganzen `pnpm test:app` der Leitung (21:05 bis 21:27 UTC) | 2,8 bis 3,0 s |

Die Fehlermeldung, jedes Mal dieselbe: Zeile 462, `banner.getByRole('button', { name: 'Try again' }).click()`: „element was detached from the DOM, retrying“, danach 20 s Warten und Abbruch. Rohdaten: `/tmp/claude-0/s/217207265439/scratchpad/p12-new.txt`, `p12-base.txt`, das Skript `p12-probe.sh` und je Lauf eine Datei `p12-new.txt.runN.log`.

So liest es die Leitung; prüfe es nach, bevor du etwas änderst: Seit dem Paket blenden beantwortete Dialoge und Menüs aus, statt sofort zu verschwinden. Der Weg des Tests bis zu „Try again“ dauert dadurch rund 0,9 s länger und trifft jetzt den eigenen neuen Versuch des Dienstes (`RETRY_AFTER_MS` in `packages/host/src/project-session.ts`, der erste nach 1 s). Läuft dieser Versuch, kurz nachdem der Test die Datei wieder heil gemacht hat, schreibt der Dienst von selbst, die Leiste verschwindet, und der Klick wartet auf eine Schaltfläche, die nicht wiederkommt. Die Anwendung verhält sich richtig; der Test hängt davon ab, wer zuerst kommt. Dass dein ganzer Lauf auf `c39414d` und die Läufe bei GitHub grün waren, ist dann Zufall des Zeitpunkts.

Verlangt:

- Der Test hängt nicht mehr davon ab, ob der Dienst gerade selbst neu versucht. Er zeigt weiter, was er zeigen soll: „Try again“ schreibt sofort, sobald die Datei heil ist, und nicht erst beim nächsten Versuch des Dienstes. Ein Test, der nur noch prüft, dass die Leiste irgendwann verschwindet, wäre schwächer und ist nicht erlaubt.
- `packages/host` änderst du nicht. Brauchst du dort etwas, hältst du an und meldest es.
- Beleg: der Test allein mindestens 25-mal hintereinander grün auf diesem Rechner (das Skript der Leitung darfst du nehmen), dazu eine Gegenprobe, dass er scheitert, wenn „Try again“ nichts tut.
- Sieh nach, ob andere Tests an der gebauten Anwendung dieselbe Annahme machen (eine Datei reparieren oder beschädigen und dann auf die Leiste oder auf „Try again“ warten; im selben Test weiter unten „Given up“, im Test davor „Typed at the end“) und ob sich durch das Ausblenden an anderer Stelle ein Weg um so viel verlängert hat, dass er eine Zeitannahme trifft. Nenne im Bericht, was du durchgesehen hast.

### K8 und K9 (aus der Nachprüfung, klein)

Weil ohnehin eine Runde läuft, werden die beiden kleinen Punkte der Nachprüfung mit behoben (das ändert L-75 der Leitung):

| Nr. | Befund der Nachprüfung | Was verlangt ist |
| --- | --- | --- |
| K8 | 1: `components/fading.tsx:33-36` | `useOpen` meldet wie die Bibliothek, auch bei mehreren Aufrufen vor dem nächsten Bild: zweimal dasselbe meldet einmal; „auf“ und gleich „zu“ meldet nichts Falsches. Mit Test für die Folgen, die der Prüf-Agent nennt |
| K9 | 2: `graph/editor.ts:663-680` | Das `finally` beendet den Halter, den dieser Aufruf selbst begonnen hat, nicht den, der gerade gilt. Mit Test: zwei „New interface“ zugleich, die erste bleibt ohne Antwort; was für die zweite getippt wird, landet nicht im Feld der ersten |

Nicht in dieser Runde: Befund 3 der Nachprüfung (eine Taste kurz nach `↵` in der Liste einer Zelle geht verloren). Er ist seit v0.1a so und kommt in den Auftrag von AP7.

### Am Ende

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` einmal ganz, volle Läufe im Hintergrund; Dauern in den Bericht. Fahre `pnpm test:app` in dieser Runde zweimal ganz: Ein Test, der vom Zeitpunkt abhängt, zeigt sich nicht in jedem Lauf.
- Der Bericht bekommt einen Abschnitt „Runde 2“ wie für Runde 1; die Zeile „Runde“ im Kopf wird 2.
- Lade alles in einem Zug hoch, wenn du fertig bist; nach 45 Minuten spätestens den Zwischenstand.
- Abschlussmeldung: höchstens 12 Zeilen.

