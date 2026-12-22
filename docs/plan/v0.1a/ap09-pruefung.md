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

---

# Nachtrag zur Prüfung AP9: Nachprüfung der Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 465.089 Tokens). Entscheidung der Leitung: zusammenführen. N1 (Eingabe beim Schließen des Projekts oder Beenden) geht an AP7b; N3 (Vorschlag mit führender Null) und N4 (die Meldung nennt das Objekt) an AP8; N2 („5.000“ wird 5) bleibt, weil der Punkt nach dem Design Dezimalzeichen ist und die Anzeige nie Tausender mit Punkt schreibt; N5 und N6 sind vorgemerkt (`docs/STATUS.md`, „Was offen bleibt“).

| | |
| --- | --- |
| Geprüfter Commit | `200321c` im Zweig `ap/v0.1a/09-tabellen` (Code zuletzt `a0fb6b3`) |
| Verglichen mit | `stufe-v0.1a` bei `818046a`; Runde 1 gegen `1ff205b` |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a282fef7f6459a26b`; am Ende sauber, nichts committet, nichts hochgeladen |

## Urteil

**Bestanden mit Auflagen.** Beide „muss“-Befunde sind behoben und getestet; es bleibt kein „muss“. Offen sind nur Punkte für die Leitung, vor allem N1: Schließt das Projekt oder das Programm, während jemand tippt, ist die Eingabe weiter weg.

Selbst ausgeführt: die Tests zu Feldern, Tabellen und Texten (10 Dateien, 463 Tests), `pnpm app:build`, an der Anwendung `table-restart.test.ts`, `list-table.test.ts` und drei Tests aus `table.test.ts`; alles grün. Die vollen Läufe habe ich nicht wiederholt.

## Je Befund

| Nr. | Stand | Wie geprüft |
| --- | --- | --- |
| 1 | behoben | Im echten Fenster (Schaufenster): `⌘W`, `⌘3`, Klick ohne Pause, neue Zeile, Baum (Test des Bau-Agenten); eigene Proben: langer Text, Größe mit Einheit, schneller Klick auf Spaltenkopf und auf „Group“: alles gespeichert. `Esc` verwirft weiter, nichts wird doppelt gespeichert. Gegenprobe (Feld meldet sich beim Verschwinden nicht): acht Tests scheitern |
| 1, abgelehnt beim Verschwinden | behoben | „5,000“ in „Qty“, dann `⌘W`: Meldung „Can’t change “Quantity”: enter 5000. A comma counts as a decimal point.“, nichts gespeichert. Ebenso, wenn erst der Dienst ablehnt, auch wenn die Antwort nach dem Schließen kommt. Stand der Grund schon an der Zelle, kommt keine zweite Meldung |
| 2 | behoben | Gruppe „source: 1 hidden“, Suche nach Titel oder Kennung findet nichts, „contains“ und Sortierung zählen wie die Zelle. Eigene Probe über die ganze Seite, auch mit offener Spaltenwahl und offenem Filterformular: keine Kennung, kein Titel. Der Tooltip liest nur, was die Zelle zeigt. Gegenprobe (Namen wieder aus dem ganzen Modell): der neue Test scheitert |
| 3 | behoben | „5,000“, „12,345“, „1,000,000“, „5,000 g“ abgelehnt; in der ganzen Zahl jedes Dezimalzeichen; „1,5“, „0,25“, „5,00“ bleiben. Gilt in Zelle und Filter (Test); die neue Zeile nimmt nur den Titel. Sätze: „Enter 5000 or 5.0. A comma counts as a decimal point.“, ganze Zahl „Enter 5000. …“; passen zu 17.1 und 8.3. Gegenprobe: fünf Tests scheitern |
| 4 | behoben | „5 MW“, „5 MG“, „5 Mg“, „5 KG“ abgelehnt; „5 mw“ wird mW, „5 eur“ wird EUR. Der Test mit „1,5KG“ ist wie entschieden angepasst |
| 6 | behoben, getestet | `field.ts`: unbekannter Datentyp wie „other“; `field.test.ts`, „a data type that nobody knows …“ |
| 7 | behoben, reicht für 7.7 | siehe unten |
| 8 | teilweise | Mac „nachher“ aus Lauf 51019548891 steht im Bericht. Die Werte des neuen Laufs fehlen dort (Bericht vor dem Lauf geschrieben); sie stehen unten |
| 10 | behoben, getestet | Je Ansicht und Feld, solange das Projekt offen ist; „remembers closed groups …“ |
| 11 | behoben, getestet | „2026-12-1“ ist der 1. Dezember; ein reines Datum bekommt „Enter a date like 2026-12-19.“ |
| 12 | getestet | „means no object in the row of a group either“ |
| 13 | behoben | Tooltip per Tastatur am Schaufenster gesehen; Farbe, Schrift, Innenrand, Rundung, Ebene gleich dem Tooltip unter dem Zeiger (gemessen). „Zuletzt benutzt“ steht jetzt unter „Für die Nachbarn“. Siehe N5 |
| Text | behoben | `packages/texts/src/errors.ts`: „Enter a date like …“ |
| Punkt 1 | erfüllt mit echtem Dienst | `table-restart.test.ts` startet die gebaute Anwendung zweimal mit demselben eigenen Datenordner; Köpfe, Breite 168, Reihenfolge, Marke, Gruppen und Zeilen gleich. Auf Linux, Mac und Windows gelaufen. Die zwei Zeilen aus `a0fb6b3` setzen nur eine feste Seitengröße: berichtigt, nicht gelockert |

**`ListTable`** (`packages/ui/src/table/list-table.tsx`): braucht kein offenes Projekt und keine Sitzung. Sortieren am Kopf (dritter Klick: Ausgangsreihenfolge), Pfeiltasten, `Home`, `End`, `↵` und Doppelklick, Kontextmenü mit Zeiger und Tastatur, leerer Zustand, Aktionen nur unter dem Zeiger und in der gewählten Zeile; „Can’t open“ mit Grund und „Restore backup“ steht im Beispiel und im Bild `apps/desktop/dist/pictures/list-table-light.png`. Stilregeln und Maße sind dieselben: dieselben Klassen aus `table.css`, dazu `nextSort` und `compareSortValues`. Doppelt vorhanden sind das Gerüst aus Kopf und Zeilen und die Tastenlogik (256 Zeilen, einfacher als das Raster). Grenzen für AP7b: Die Auswahl hält der Baustein selbst (kein Vorwählen von außen), kein `Page Up`/`Page Down`, alle Zeilen werden gezeichnet. `ObjectTable` ist dafür nicht umgebaut.

**Geänderte Tests und fremde Dateien.** Gegen den Stufen-Zweig: geschützte Dateien leer. In `packages/ui` außerhalb von `table/` und `fields/` nur `window/workspace.tsx`, `window/window.test.tsx`, `components/filter-chip.tsx` und die eine Zeile in `index.ts`. In den eigenen Tests sind vier Erwartungen geändert, alle wie entschieden: „1,5KG“, zwei Datumssätze, Datum mit Uhrzeit. Kein Test entfernt, sonst nichts gelockert. Zusätzlich berührt: `packages/texts/src/notices.ts` (`refused` wird jetzt herausgegeben, ein Wort) und neue Seiten unter `apps/desktop/e2e/showcase/pages/`.

**Lauf 51038199662** (`200321c`, zweiter Versuch): alle drei Aufträge grün. Median / 95 % / längstes Bild in ms: Mac wheel 16,7 / 17,7 / 19,7, ends 16,7 / 17,7 / 20,2; Linux 16,7 / 16,8 / 16,8 und 16,7 / 16,7 / 16,8; Windows 15,6 / 15,7 / 15,7 und 15,6 / 15,7 / 31,2.

## Neues (alles „sollte“, die Leitung entscheidet)

| Nr. | Ort | Befund | Beleg |
| --- | --- | --- | --- |
| N1 | `packages/ui/src/fields/field-input.tsx` (Übernehmen beim Abbau), Rahmen | Wird das Projekt geschlossen, während eine Zelle bearbeitet wird, ist die Sitzung schon weg, wenn das Feld speichern will. Es erscheint „The project is no longer open. Open it again.“; dass die Eingabe fehlt, sagt die Meldung nicht. Beim Beenden des Programms gibt es gar keine Meldung (vom Bau-Agenten genannt, von mir nicht probiert). Gewicht: gering bis mittel. Betroffen ist das eine Feld, in dem gerade getippt wird; in der Tabelle kommt der Projektwechsel über den Reiter „Projects“, und der Wechsel des Reiters speichert schon. Für den Inspector und das Beenden bleibt es. Vorschlag: Wer Projekt oder Fenster schließt, nimmt zuerst dem Feld den Fokus und wartet auf laufende Befehle. Gehört zum Rahmen, nicht zur Tabelle | Probe in jsdom: Titel getippt, `app.closeProject()`: Meldung wie oben, nach dem Öffnen weiter „Mainboard“ |
| N2 | `packages/ui/src/fields/value-text.ts`, `readNumber` | „5.000“ in Zahl und Größe wird 5 („5.000 g“ ergibt 5 g). Das folgt dem Design (Punkt ist Dezimalzeichen) und L-37 nennt es nicht; wer deutsche Tausender tippt, tappt in dieselbe Falle wie vorher mit dem Komma. In der ganzen Zahl wird es abgelehnt | Probe in der Zelle „Mass“ |
| N3 | `packages/texts/src/tables.ts`, `thousands` | „0,500“ wird abgelehnt mit „Enter 0500 or 0.5.“; die führende Null im Vorschlag ist unschön | Probe in der Zelle |
| N4 | `tables.ts`, `notChanged`, `notCreated` | Die Meldung beim Verschwinden nennt das Feld, nicht das Objekt (17.1, Regel 7: „Das betroffene Objekt wird genannt“) | Text oben |
| N5 | `packages/ui/src/table/cursor-tooltip.tsx` | Sieht aus wie 8.11 und verschwindet bei Taste, Zeiger, Rollen. Zwei Abstriche: Er wartet nach jedem Schritt die volle Zeit (8.11: „sofort, wenn schon einer offen war“), und er wiederholt rund 15 Zeilen des Bausteins aus AP7a, weil der sich von außen nicht öffnen lässt. Sauberer wäre später eine Angabe „offen“ am Baustein selbst | Code gelesen, Bild und Maße am Schaufenster |
| N6 | `view-bar.tsx`, Marke | Eine von außen geschriebene Ansicht mit „is“ auf einem Verweis zeigt in Marke und Formular die rohe Kennung (ULID) des Objekts, auch eines ausgeblendeten. Kein Kürzel, kein Titel; in der Oberfläche lässt sich das nicht anlegen | Probe mit einer solchen Ansicht |

## Nicht geprüft

- Das Beenden des ganzen Programms während des Tippens (N1): nur am Code beurteilt.
- `session.reloaded`, während getippt wird: Bei gleichem Modell bleiben Feld und Text stehen (Probe). Den Fall, dass das bearbeitete Objekt dabei verschwindet, konnte ich nicht sicher nachstellen; `table-grid.tsx`, `save`, gibt dann ohne Meldung auf.
- Formulare (Filter, Name der Ansicht) übernehmen beim Schließen nichts. Das habe ich nicht als Fehler gewertet: Sie haben „Cancel“ und eine eigene Schaltfläche.
- Mac und Windows nur über das Protokoll des Laufs. `pnpm check`, `pnpm test` und `pnpm test:app` als Ganzes nicht wiederholt.

Protokolle und Bilder meiner Proben: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap09/` (Dateien `r1-*`, `zz-*.png`).
