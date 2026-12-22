# Prüfung AP9 Tabellen und Strukturbaum

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a282fef7f6459a26b`; 373.359 Tokens, 23,0 Minuten). Entscheidungen der Leitung zu den Befunden: `docs/plan/v0.1a/ap09-auftrag.md`, „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `1ff205b` im Zweig `ap/v0.1a/09-tabellen` (Code zuletzt in `8db3c75`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `8b65a1c` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kenne ich nicht |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a282fef7f6459a26b` (alle Pfade unten ab hier). Am Ende sauber (`git status` leer), nichts committet, nichts hochgeladen |

## 1. Urteil

**Nicht bestanden.** Das Paket ist gründlich gebaut, alle Prüfbefehle sind sauber, und alle acht Gegenproben wurden von Tests bemerkt. Zwei Fehler verhindern das Zusammenführen: Eine getippte Eingabe geht still verloren, wenn die Ansicht verschwindet (Befund 1), und Kennung und Titel ausgeblendeter Objekte erscheinen in Gruppen und in der Suche der Tabelle (Befund 2).

Selbst ausgeführt auf `1ff205b`: `pnpm check` 8 Schritte ok; `pnpm test` 106 Dateien, 4036 Tests, dazu „passed: 52, failed: 0“; `pnpm app:build` ok; `pnpm app:self-test` „SELF-TEST-OK“; `pnpm test:app` 5 Dateien, 69 Tests. Das deckt sich mit dem Bericht. Geschützte Dateien: Diff leer.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt gegen den Ersatz-Dienst; Neustart nicht prüfbar | `object-table.test.tsx`, „looks the same after the project was closed and opened again“ | Vergleicht Köpfe, Gruppen, Zeilen samt Reihenfolge, Namen der Ansicht, Marken, Breiten. Echter Neustart erst mit AP6b |
| 2 | erfüllt | `apps/desktop/e2e/table-speed.test.ts` | Echte Seite „Elements“, über 5.000 Zeilen, sieben Spalten, React der Auslieferung (Abschnitt 5). Grenze 20 ms und 50 ms wie in `05-teststrategie.md`, 6; nicht gelockert |
| 3 | Modell, Baum, Prüfleiste erfüllt; Graph nicht prüfbar | `e2e/table.test.ts`, „make a note, and an element that is not placed yet“ | Der Graph ist nicht in diesem Zweig. Offen, bis AP10 dazukommt |
| 4 | erfüllt | Gruppe „with the keyboard alone“; `e2e`, „a table with real keys“ und vier Tests zum Baum | Rollen und Zustände im Code und in einer eigenen Probe gesehen. Siehe Befund 1 |
| T5 | erfüllt | „can be a field that only the schema knows“; e2e „show the objects … (10.1)“ | Jeder Datentyp der Stufe hat eine Darstellung. Unbekannter Datentyp: Befund 6 |
| T6 | erfüllt | Gruppe „a cell“ | Eigene Probe: Ein fehlerhaftes und ein unbekanntes Feld bleiben stehen, wenn eine andere Zelle geändert wird |
| T7 | erfüllt | Gruppe „the saved view“; e2e „changes the width, fits it … and changes the order“ | |
| T8 | erfüllt | e2e, Gruppe „the structure tree (10.8)“ | Maus: Kreis wird vor dem Befehl verhindert. Tastatur: Der Dienst lehnt ab, die Meldung steht da |
| T9 | **nicht erfüllt** | „takes its objects out of cells and leaves their number“ prüft nur die Zelle | Befund 2 |
| T10 | erfüllt | e2e „in its sizes, light and dark, with groups and a filter“; „shows all elements, … light and dark“ | Bilder angesehen: Gruppen hell und dunkel, Elemente hell, abgelehnte Zelle, Baum hell und dunkel. Siehe Befund 9 |
| T11 | erfüllt | `field-input.test.tsx`, `value-text.test.ts`, `field.test.ts` | Auch mit `TZ=Asia/Kolkata` und `America/Los_Angeles` grün (202 Tests) |
| R2-1 | erfüllt | `window.test.tsx`, „mean the object as soon as its view is opened …“ | Nur zwei Zeilen in `workspace.tsx`; ohne `objectArea` bleibt es wie vorher, der Test prüft beide Fälle |
| R2-3 | erfüllt | `window.test.tsx`, „stay with a text field that is an object as well: …“ (fünf Rollen) | |

Bildzeiten aus dem Protokoll des Laufs 51019548891 (`1ff205b`, zweiter Versuch, alle drei Aufträge grün), je Median / 95 % / längstes Bild in ms:

| System | wheel | ends |
| --- | --- | --- |
| Linux | 16,7 / 16,8 / 16,8 | 16,7 / 16,8 / 16,8 |
| Windows | 15,6 / 15,7 / 15,8 | 15,6 / 15,7 / 15,8 |
| Mac (arm64) | 16,7 / 17,8 / 19,0 | 16,7 / 18,1 / 19,2 |

Auf dem Rechner der Sitzung, neben den Bau-Agenten: 16,7 / 16,8 / 16,8 und 16,7 / 16,8 / 33,4; in einem zweiten Lauf 16,7 / 16,8 / 50,0 und 16,7 / 33,3 / 66,6. Beide bestanden.

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `table-grid.tsx`: alle Zeilen zeichnen statt nur der sichtbaren | `table-speed.test.ts` scheitert („expected 5194 to be less than 80“). Die Zeiten allein waren knapp: Median 16,7, 95 % 50,0 |
| T7 | `table-grid.tsx`, `resize`: ein Befehl bei jedem Schritt des Zeigers | e2e „changes the width …“ scheitert (nach einem Undo 210 statt 160) |
| T6 | `table-grid.tsx`, `save`: Grund nicht mehr an das Feld gebunden | „says why a value was refused, and lets it be corrected“ scheitert |
| T8 | `tree-rows.ts`, `canMove`: Ziel im eigenen Unterbaum erlaubt | e2e „moves an element with the pointer … never into itself“ scheitert |
| T10 | `table.css`: Kopf einen Bildpunkt zu hoch | e2e „in its sizes …“ scheitert („expected 29 to be 28“) |
| 4, L-35 | `table-grid.tsx`: `objectArea('object.delete')` überall | „means no object in the head and in the last row …“ scheitert |
| R2-1 | `workspace.tsx`: Fokus wieder an die ganze Ansicht | „mean the object as soon as its view is opened …“ scheitert |
| R2-3 | `reach.ts`: Prüfung auf Textfeld entfernt | alle fünf „stay with a text field …“ scheitern |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | **muss** | `packages/ui/src/fields/field-input.tsx:412-440` (`Around`: Übernehmen erst nach einem Zeitgeber, Zeile 431; beim Abbau wird er gelöscht, Zeile 417) | Verschwindet die Ansicht, während eine Zelle bearbeitet wird, ist die getippte Eingabe ohne Meldung weg. `docs/design.md`, 8.3 und 11.3, verlangen: übernommen, sobald das Feld den Fokus verliert. Trifft auch die neue Zeile und später den Inspector (derselbe Baustein). Kein Test deckt es | Probe im echten Fenster (Schaufenster): Titel von EL-002 getippt, dann `⌘W`: Reiter zu, Titel weiter „Mainboard“. `⌘3`: ebenso. Klick auf „Functions“ ohne Pause zwischen Drücken und Loslassen (so tippt ein Trackpad): ebenso. Mit 150 ms Pause wird gespeichert |
| 2 | **muss** | `packages/ui/src/table/object-table.tsx:80` (`graph: whole`), `table-rows.ts:100`, `:108`, `:178` | Texte für Suche, Bedingung „contains“, Sortierung und Gruppentitel kommen aus dem ganzen Modell. Bei einem Feld der Art Verweis nennt die Tabelle ausgeblendete Objekte. Verstößt gegen `03-module.md`, 5 („fehlen“). In v0.1a hat kein Typ ein solches Feld; der Fehler tritt mit dem ersten auf | Probe mit dem Probe-Feld `source` des vorhandenen Tests, „requirements“ ausgeblendet: Zelle „1 hidden“, aber Gruppe „source: REQ-001 Playback time of at least 20 hours“, und „Find in view“ mit „Playback“ findet FN-001 |
| 3 | sollte | `packages/ui/src/fields/value-text.ts:154-157` | „5,000“ wird 5; Einzelheiten und kleinste Regel in Abschnitt 5 | Probe: Ganzzahl, Zahl und „5,000 g“ ergeben 5; „12,345“ ergibt 12.345; „1,299“ EUR ergibt 1.299. Im Fenster zeigt die Zelle „5“ |
| 4 | sollte | `value-text.ts:202` | Die Einheit wird ohne Rücksicht auf Groß und klein erkannt. „5 MW“ wird 5 mW, „5 Mg“ und „5 MG“ werden 5 mg. Vorschlag: nur genaue Schreibweise oder ganz klein Getipptes annehmen | Probe mit `readText`; der Test `value-text.test.ts` verlangt „1,5KG“ → kg ausdrücklich |
| 5 | sollte | `packages/ui/src/table/view-config.ts:127-142`, `use-table-view.ts:165` | Die Kennung der Vorgabe-Ansicht ist richtig gebaut, steht aber in keiner Architektur-Datei. `01-datenschema.md`, 4, sagt: zehn Zeichen Zeitpunkt des Anlegens, sechzehn Zufall. 7.6 nennt die Regel nicht, obwohl „erste Ansicht, nicht löschbar“ allein an dieser Kennung hängt. Folgen für die Leitung: Zwei Rechner mit verschiedener erster Änderung treffen dasselbe Objekt, also beim Abgleich ein Konflikt je Feld (`06-speicher.md`, `merge3`). Bekommt ein Projekt je eine neue Kennung, steht „All …“ doppelt da | Gelesen; Probe: sieben Typen, sieben gültige, verschiedene Kennungen; 20.000 Probe-Typen ohne Zusammenstoß |
| 6 | sollte | `packages/ui/src/fields/field.ts:144-191` | `describe` hat keinen Fall für einen unbekannten Datentyp. Das Feld hat dann keine Art, die Zelle bleibt leer, und die Suche bricht ab (`table-rows.ts:108-110`, `toLocaleLowerCase` auf `undefined`). Vorschlag: wie „other“ zeigen | Probe: `composeSchema` nimmt `{ type: 'color' }` an; `textOfValue` gibt `undefined`. In v0.1a kommt das Schema nur aus den eigenen Modulen |
| 7 | sollte | `packages/ui/src/table/index.ts`, `table-grid.tsx:89-91` | Für AP7b reicht es nicht. Herausgegeben sind nur `ObjectTable` und `StructureTree`; das Raster braucht ein offenes Projekt (`useSession` wirft sonst), Modellobjekte und die Auswahl. Der Bericht nennt AP7b nicht | Gelesen: `packages/ui/src/state/context.ts:31-35` |
| 8 | sollte | `docs/plan/v0.1a/ap09-bericht.md`, Abschnitt 4 | Die Bildzeiten stehen nur in den Protokollen der Läufe, in keiner Datei des Zweigs. Der Wert für den Mac „nachher“ fehlt im Bericht; er steht oben | Alle zwölf Zeilen des Berichts mit den Protokollen der Läufe 51009605535 und 51016494522 verglichen: stimmen |
| 9 | sollte | `packages/modules/architecture/src/ui/architecture-tables.tsx:20-34` | Jede Spalte ist 160 breit, wie 10.1 es sagt. Sieben Spalten brauchen 1.120, Platz sind 912. „Elements“ rollt im Fenster 1440 × 900 quer, „Manufacturer“ ist nicht zu sehen, „Total“ ist abgeschnitten. Das Muster zeigt 84, 180, 110 und alle Spalten zugleich. Leitung entscheidet, ob die Vorgabe Breiten bekommt | Bild `apps/desktop/dist/pictures/table-elements-light.png`; `docs/design/muster/04-tabelle.html`, Zeile 129 |
| 10 | sollte | `object-table.tsx:73` gegen `structure-tree.tsx:56` | Zugeklappte Gruppen vergisst die Tabelle bei jedem Wechsel des Reiters; der Baum merkt sich Zugeklapptes, solange das Projekt offen ist. Der Bericht sagt „merkt sich das Fenster“ | Gelesen |
| 11 | sollte | `value-text.ts:354`, `:227`; `packages/texts/src/tables.ts:77` | „is 2026-12-1“ trifft auch den 10. bis 19. Ein reines Datumsfeld lehnt eine Uhrzeit ab, mit einem Satz, der eine Uhrzeit vormacht. In v0.1a gibt es kein reines Datumsfeld | Probe mit `meets` und `readText` |
| 12 | sollte | `object-table.test.tsx:989-999` | Die Aussage „auf einer Gruppe gilt `⌫` nicht“ stimmt, ist aber nicht getestet; der Test prüft nur Kopf und letzte Zeile | Eigene Probe: Gruppe, Statusliste, Suchfeld, Titelfeld, Menü der Einheit: „Delete“ wird nie gerufen |
| 13 | sollte | Bericht, Abschnitt 8 | Zwei Abweichungen vom Design stehen unter „Nicht geprüft“: kein Tooltip bei Fokus per Tastatur (8.11), Objektauswahl ohne „zuletzt benutzt“ (8.9). Sie gehören zu den Entscheidungen der Leitung | `docs/design.md`, 8.11 und 8.9, gelesen |

## 5. Antworten auf die Fragen der Leitung

- **Architektur.** Alles Schreiben läuft über `session.execute`: `object.update`, `object.create`, `batch`, `object.delete`, `element.move`, `element.create`, `note.create`. Gespeichert wird nichts Abgeleitetes. Nur das Fenster kennt: die gewählte Ansicht (`local.set`, Schlüssel `table-<typ>`), zugeklappte Gruppen, die Suche, Zugeklapptes im Baum. TanStack steht nur in `table-rows.ts` und `visible-rows.ts`. Importe, Texte, Tokens: `pnpm check` und der Wächter-Test sind grün; keine Uhr, kein Zufall im neuen Code.
- **Vorgabe-Ansicht.** Deterministisch. Zwei Fenster: ein Objekt (Test). Schon da: `object.update`. Gelöscht oder nach Undo: Die Tabelle zeigt wieder die Vorgabe, die nächste Änderung legt mit derselben Kennung neu an (Test „And once more after that“). Rest: Befund 5.
- **„5,000“.** Das Design sagt wörtlich: 11.4 „Komma und Punkt gelten beide als Dezimalzeichen; angezeigt wird der Punkt“; 17.1, Regel 10 „Tausender mit Komma („5,000“). Bei der Eingabe gelten Komma und Punkt beide als Dezimalzeichen“; 8.3 „Nie: … ein Wert, der stillschweigend verändert wird“. Der Code ersetzt das erste Komma durch einen Punkt. Abgelehnt werden „1,000,000“, „1.234,5“, „1,234.5“, „1e3“, „5 000“; „007“ wird 7; „1.5“ in einer Ganzzahl wird abgelehnt. Eine leere Eingabe leert das Feld; beim Titel lehnt der Dienst ab, der Grund steht an der Zelle. Kleinste Regel: Was genau so aussieht, wie die Anzeige Tausender schreibt (ein bis drei Ziffern, dann ein- oder mehrmals Komma und genau drei Ziffern, kein Punkt), wird abgelehnt statt umgedeutet; in einem Ganzzahl-Feld wird jedes Dezimalzeichen abgelehnt. „1,5“, „0,25“, „5,00“ bleiben Dezimalzahlen, das Komma wird nie Tausenderzeichen, 11.4 bleibt wahr. Preis: Wer „1,500“ für anderthalb meint, tippt „1.5“. Dafür braucht es einen Satz am Feld.
- **Datum und Zeit.** Ohne Uhrzeit gilt 00:00 Ortszeit; gespeichert wird UTC. Der 30. Februar, 24:00, Sekunden, ein „Z“ und andere Formen werden abgelehnt. „Total“ bleibt beim Ändern einer Größe erhalten (Probe).
- **Datumssatz.** Es gilt `docs/design.md`, 8.3: „Enter a date like 2026-12-19 14:05.“ (`CLAUDE.md`, Abschnitt 2). Der Bau-Agent hat richtig gewählt. `packages/texts/src/errors.ts:43-44` sagt „such as“; das sollte die Leitung angleichen. Die übrigen abgeleiteten Texte passen zu 17.1 und 15.2.
- **Baum.** 10.8 nennt keinen Weg, ein Element aus der Einordnung zu lösen; das stimmt. Den Befehl gibt es: `element.move` mit `parent: null`.
- **Zahl „hidden“.** Stimmt mit 10.1: Kein Typ der Stufe hat ein Feld der Art Verweis, also zeigt keine Spalte eines.
- **Markdown-Baustein.** Die Schnittstelle reicht für CodeMirror. Tabelle und Inspector kennen nur `label`, `value`, `onEdit`, `onCommit`, `onCancel`, `errorId`; das Verlassen merkt der Rahmen darum.
- **Nachbarn.** AP8: ja. AP10 und AP11: nach dem Code ja (`objectArea`, `useSelection`, angemeldete Aktionen, Rechtsklick wählt zuerst aus). AP7b: nein, Befund 7.
- **Pakete.** Dazugekommen sind sieben Pakete, alle MIT, alle mit Text in `THIRD-PARTY-NOTICES.txt`. Keines hat ein Skript für die Installation. `pnpm install` meldet „skills“ von `react-table` als wartend; ich habe nicht zugestimmt. Der Ordner liegt nur im Paket, nichts davon in `.claude/` und nichts in der gebauten Anwendung.
- **Inhaltsrichtlinie.** Kein `<style>`-Block. Die Lage der Zeilen setzt React über `style` (`top`, zwei eigene Variablen). `showcase.complaints` war in allen Tests und in meinen Proben leer.
- **Geänderte Tests.** Nur `window.test.tsx`: zwei neue Tests und die Angabe `uis`; keine Erwartung gelockert.

## 6. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 106 Dateien, 4036 Tests, 69 Tests an der Anwendung | ja | selbst ausgeführt |
| Gemessen mit dem React der Auslieferung: 860 kB mit „Minified React error“, sonst 1.116 kB ohne | ja | Messtest allein gefahren: `src-*.js` 860.497 Bytes, Text enthalten; nach `table.test.ts` 1.116.477 Bytes, Text fehlt |
| Bildzeiten „vorher“ und „nachher“ | ja | Protokolle über `gh api` gelesen, Befund 8 |
| 17 Bilder | ja | 14 `table-*.png`, 3 `tree-*.png` |
| Kein vorhandener Test geändert, `open-showcase.ts` unverändert | ja | Diff gegen `8b65a1c` |
| „Im Kopf, auf einer Gruppe und in der letzten Zeile gilt `⌫` nicht“ | ja | Code und Probe; Befund 12 |
| „Welche Gruppen zu sind, merkt sich das Fenster“ | nur bis zum Wechsel des Reiters | Befund 10 |
| T9 „erfüllt, mit der Einschränkung in Abschnitt 8“ | nein | Befund 2 |

## 7. Nicht geprüft

- Den Neustart mit echten Dateien (AP6b) und das Element im Graph (AP10): nicht in diesem Zweig.
- Mac und Windows mit eigenen Augen: nur die Protokolle des Laufs; Bilder von dort habe ich nicht gesehen.
- Das Muster habe ich nicht selbst gezeichnet. Verglichen habe ich mit dem Quelltext von `04-tabelle.html` und mit dem Bild der Leitung `/tmp/claude-0/s/369326977726/scratchpad/muster-bilder/04-tabelle-top.png`.
- Die übrigen Bilder (Formulare, Spaltenwahl, kleinstes Fenster, leerer Zustand) und den Kontrastmodus habe ich nicht angesehen.
- Vorleseprogramme: nur Rollen, Namen und Zustände im Code und im DOM.
- Felder für Ja oder Nein, Zahl, Datum und Verweis im echten Fenster: Die Stufe hat keine; nur in jsdom.
- `column-list.tsx`, `filter-form.tsx`, `table.css` und `fields.css` habe ich gelesen, aber nicht mit Gegenproben belegt. `field-input.test.tsx` habe ich nur in Namen und Auszügen gelesen.
- AltGr-Zeichen und zusammengesetzte Zeichen beim Losschreiben auf einer Zelle: nicht probiert.

**Was ich außerhalb des Arbeitsverzeichnisses hinterlassen habe.** Im gemeinsamen Ordner `/tmp/claude-0/s/369326977726/scratchpad` habe ich anfangs `check.log`, `test.log`, `build.log`, `selftest.log`, `testapp.log` geschrieben und `table-*.png` und `tree-*.png` dorthin kopiert. Gab es dort schon Dateien dieser Namen, sind sie überschrieben; ich kann das nicht mehr feststellen. Alles Weitere liegt in `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap09/` (Protokolle der Gegenproben, der Proben und der drei Aufträge des Laufs).
