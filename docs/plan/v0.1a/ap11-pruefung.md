# Prüfung AP11 Suche, Befehlspalette, Kontextmenü

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `aecda269e5d813a71`; 315.273 Tokens, 24,2 Minuten). Entscheidung der Leitung: Runde 1 mit den Befunden 1 bis 6, 8 und 9 (`ap11-auftrag.md`, „Korrektur, Runde 1“); Befund 7 trägt die Leitung in `03-module.md` nach; Befund 8 ist als L-46 entschieden („Delete“ bleibt der letzte Eintrag).

| | |
| --- | --- |
| Geprüfter Commit | `c870206` im Zweig `ap/v0.1a/11-suche` (Code zuletzt in `c54a592`) |
| Verglichen mit | `stufe-v0.1a` bei `3d466d0` |
| Modell | Fable 5.2 (`claude-fable-5-2`); Denkstufe mir nicht bekannt |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-aecda269e5d813a71` (am Ende `git status` leer, auf `c870206`) |
| Belege | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap11/` |

## 1. Urteil

**Nicht bestanden.** Alles läuft, die Bilder gleichen dem Muster, und 20 von 22 Gegenproben werden bemerkt; „Copy key" lässt nur die Kennung durch. Zwei „muss", beide klein: `ui` nennt bei „Create" und „New …" Typen einzelner Module beim Namen (Architektur, 04, Abschnitt 3), und der Grenztest dazu bemerkt weder das noch eine zweite Schreibweise des alten Fehlers aus Umfang 7b.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 Suche | erfüllt | `packages/ui/src/palette/command-palette.test.tsx`, Gruppe „the search"; `apps/desktop/e2e/search-real.test.ts` | Fundstellen unverändert genutzt. Eigene Probe am Fenster: Umlaute, Emoji, „e 😀 ü" stimmen. Befunde 4 und 5 |
| 2 Palette ohne Maus | erfüllt | `apps/desktop/e2e/palette.test.ts`, „without a mouse" | selbst ausgeführt, 13 von 13 |
| 3 Kontextmenü | erfüllt | `apps/desktop/e2e/context-menu.test.ts` (19 Tests) | Graph, Tabelle, Baum, Inspector, Prüfleiste, Treffer; Zeiger, `⇧F10`, Menü-Taste |
| S4 Bilder, Maße | erfüllt | `palette.test.ts` „looks like the pattern", „in its measures and colors" | 5 von 10 Bildern angesehen (hell und dunkel, Palette und Menü): gleichen dem Muster |
| S5 gleich je Typ | erfüllt | `context-menu.test.ts`, „has the same entries everywhere" | vergleicht Text, Reihenfolge und an/aus |
| S6 Menü in der Palette | erfüllt | `command-palette.test.tsx`, „the menu of the application (S6)" | aus `appMenus`; die sieben Einträge des Mac stehen wörtlich im Test; „nichts nur hier" geprüft |
| S7 Richtlinie, Tokens, Kapselung | erfüllt | `complaints` nach jedem Test leer (auch bei meinen Proben); `palette.css` nur Tokens | Dass nur `command-list.tsx` `cmdk` einbindet, stimmt (Suche), sichert aber kein Test: Befund 9 |
| S8 echter Dienst | erfüllt | `search-real.test.ts`, 9 von 9 selbst ausgeführt | |
| S9 „Copy key" | erfüllt | `search-real.test.ts`; `src/shared/shell-messages.test.ts`; `src/main/shell.test.ts` | Eigene Gegenproben: 27 Formen, siehe Befund 3 |
| S10 Kürzel | erfüllt | `apps/desktop/e2e/shortcuts.test.ts`, 77 von 77 selbst ausgeführt | Jede Zeile prüft eine Wirkung, kein festes Warten mehr. Befund 6 |
| Umfang 6 `scope` | erfüllt | `packages/ui/src/graph/steps.test.ts`, „leaves it in the part that the view shows" | |
| Umfang 7a „None" | erfüllt | `packages/ui/src/fields/object-picker.test.tsx`; `e2e/graph.test.ts` (50 von 50) | |
| Umfang 7b `date` | Code erfüllt, Test nicht | `packages/ui/src/inspector/boundaries.test.ts` | Befund 2 |

## 3. Gegenproben

Alle im Arbeitsverzeichnis, danach zurückgesetzt. Die vier unteren mit neu gebauter Anwendung.

| Abnahmepunkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| S9 | `shell-messages.ts`: jede Zeichenkette als Kennung | 12 Tests in `shell-messages.test.ts` und „puts nothing else into the clipboard" scheitern |
| S9 | `object-actions.tsx`: „Copy key" auch bei mehreren | „has no key to copy for a note, and none for several objects" scheitert |
| 1 | `search.ts`: ältere Antwort nicht verworfen | „keeps the newer answer when an older one comes late" scheitert |
| 1 | `command-palette.tsx`: `↵` wartet nicht | „opens what was typed, also if Enter comes before the answer" scheitert |
| 1 | `search.ts`: ohne `limit` | „groups by type …, five at most" scheitert |
| S6 | `palette-entries.ts`: Untermenüs weggelassen | 4 Tests scheitern |
| 2 | Fokus nicht zurückgegeben; Maßstab „Fokus davor" entfernt; „Undo" samt Zusatz durchsucht | je der passende Test in „the focus" und „does not mistake Undo…" scheitert |
| 3 | `object-menu.tsx`: Einträge der Ansicht auch in der Prüfleiste; „Open" wechselt immer die Ansicht; Menü auch über einem Eingabefeld | je ein Test in `object-menu.test.tsx` scheitert |
| 3 | `review.tsx`: Rechtsklick wählt nicht aus | „is the same at a finding…" scheitert |
| Umfang 6 | `link-options.ts`: Filter für `scope` entfernt | `steps.test.ts` scheitert |
| Umfang 7a | `object-picker.tsx`: erster Eintrag immer markiert | 3 Tests scheitern |
| Umfang 7b | `notes-section.tsx`: Datum ignoriert | „stand with date and first line…" scheitert |
| **Umfang 7b** | `notes-section.tsx`: wieder fest `const { date } = propsOf(other)`; ebenso über eine Typumwandlung | **kein Test scheitert** (beide Fassungen) |
| S10 | `app-actions.ts`: `⌘J` entfernt | „Prüfleiste auf und zu" scheitert in beiden Fassungen |
| S5 | `object-menu.tsx`: „Copy key" fehlt in der Tabelle | 6 Tests in „has the same entries everywhere" scheitern |
| 3 | `reference-menu.tsx`: Verweis wählt das Objekt nicht aus | 3 Tests in „at a reference to an object" scheitern |
| S4 | `palette.css`: andere Breite | „in its measures and colors" (280 statt 560) scheitert |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss (Architektur) | `packages/ui/src/palette/palette-entries.ts:129`; `packages/ui/src/actions/new-object.tsx:17-21` | `ui` nennt Typen einzelner Module: `canBeMade = ['element', 'function', 'requirement', 'note']` und die Zuordnung `element/requirement/note` zu den Aktionen „New …". 04, Abschnitt 3: „Das Paket `ui` kennt kein einzelnes Modul." Vor AP11 nannte nur das Modul seine Aktion (`newAction="object.new-requirement"` an `ObjectTable`). Der Bericht sagt „Abweichungen: Keine" und in Abschnitt 9 selbst: ein neuer Typ „kommt in `canBeMade` dazu". Bei AP8 war dieselbe Art Befund „sollte" und wurde behoben; `docs/STATUS.md` sagt seither „`ui` nennt kein Modul mehr beim Namen". Weg: Das Modul meldet an seiner Seite, was sich anlegen lässt und mit welcher Aktion (kleine Ergänzung an `PageDef` in `packages/extension-api`, Einstieg `ui`; braucht die Freigabe der Leitung); `createEntries` und `NewObjectActions` lesen es von dort | Dateien gelesen; `git grep` auf `3d466d0` und `c870206` |
| 2 | muss (grüne Gegenprobe) | `packages/ui/src/inspector/boundaries.test.ts:42-84` | Antwort auf die Frage der Leitung: „names no module…" prüft nur `inspector/` (Zeile 52). „reads no field…" prüft `inspector/` und `palette/` (Zeile 77), aber nur die eine Schreibweise `propsOf(x).name` oder `['name']`. `context-menu/` und `actions/` prüft keiner. Befund 1 fällt deshalb nicht auf, und der alte Fehler aus 7b lässt sich anders geschrieben wieder einbauen. Weg: beide Tests auf `palette/`, `context-menu/` und die neuen Dateien in `actions/` ausdehnen; auch Schlüssel ohne Anführungszeichen und das Zerlegen von `propsOf(…)` erfassen. Achtung: `app-actions.ts` und `app-menu.ts` enthalten Kennungen wie `view.navigation`, die ein einfacher Wortvergleich fälschlich meldet | Gegenprobe oben; eigener Durchlauf des Wortvergleichs über ganz `ui` (`names.test.ts` im Belegordner) |
| 3 | sollte | `apps/desktop/src/shared/shell-messages.ts:41-44` (`parseKey` in `packages/core/src/model/identifiers.ts:24`) | Die Form hat keine Obergrenze: `'EL-' + 1.000.000 Nullen` und `1.000.000 × 'A' + '-000'` gehen durch bis in die Zwischenablage. Der Zeichenvorrat bleibt Großbuchstaben, Bindestrich, Ziffern; Schaden gering. Eine Längengrenze in der Nachricht genügt. Abgewiesen wurden: Zeilenumbruch vorn und hinten, `\r\n`, Tabulator, NUL, U+2028, BOM, Breite null, volle Breite und arabische Ziffern, Kleinbuchstaben, „ÄL", kyrillisches „Е", andere Striche, Anhang, zwei Kennungen, `String`-Objekt, zusätzliches Feld | eigener Test, 27 Formen, 3 angenommen (die echte und die zwei langen) |
| 4 | sollte | `packages/ui/src/palette/command-palette.tsx:338-344` mit `.shortened` (`components/labels.css:67`) | Liegt die Fundstelle nur in der Beschreibung und ist der Titel lang, wird der Ausschnitt samt Hervorhebung abgeschnitten: Der Treffer zeigt nichts Hervorgehobenes (8.19). Probe: Titel mit 80 Zeichen, Marke bei x = 1022, die Palette endet bei 1000 | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap11/probe-a-long.png`, `probe-1.log` |
| 5 | sollte | `packages/ui/src/palette/search.ts:103` | `excerptOf` schneidet ohne Leerzeichen davor mitten in ein Zeichenpaar: Der Ausschnitt beginnt mit „…" und einem Ersatzzeichen. Probe: elf Emoji, dann `abcxyzzy` | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap11/probe-a-emoji.png`; Text im Fenster `…\ude00😀…` |
| 6 | sollte | `apps/desktop/e2e/shortcuts.test.ts:722-735` | Aus 14.4 werden nur die Namen der Zeilen gelesen; die Tasten stehen fest im Test. Kommt eine Zeile dazu oder fällt eine weg, scheitert er; ändert sich eine Taste in der Tabelle, merkt er nichts. „Beenden" und „Fenster schließen" werden nicht gedrückt (steht im Bericht) | Datei gelesen |
| 7 | sollte (Dokument, Leitung) | `docs/architecture/03-module.md`, Abschnitt 3; `packages/ui/src/context-menu/own-entries.ts` | `useObjectMenu` ist mit den Importgrenzen vereinbar (ein Modul meldet aus seiner Seite über `@platform/ui` an, ändert das Modell nur per Befehl) und kein zweiter Weg neben den Aktionen: Der Graph reicht darüber seine Aktionen `graph.collapse` und `graph.expand` durch; ein Modul kann keine eigene Aktion anmelden, weil die Liste der Aktionen in `ui` geschlossen ist. Das Dokument nennt aber weiter nur `ModuleUi.actions` „für Befehlspalette und Kontextmenü", das niemand nutzt. Ins Dokument gehört: Einträge einer Ansicht kommen über `useObjectMenu`, gelten nur im Menü dieser Ansicht, solange sie zu sehen ist, und stehen weder in der Palette noch im Menü der Anwendung; `actions` ist gestrichen oder ausdrücklich späteren Stufen vorbehalten | Dateien gelesen |
| 8 | sollte (Design, Leitung) | `packages/ui/src/context-menu/object-menu.tsx:42-47` | 8.10 sagt zweierlei: Ein gefährlicher Eintrag „steht als letzter Eintrag", und eine Ansicht ergänzt ihre Gruppen „darunter". Gebaut ist das Zweite: „Delete" steht vor „Derive requirement" und vor „Collapse", „Expand". Im Muster endet das Menü mit „Delete". Der Nutzer sieht den Unterschied | `apps/desktop/dist/pictures/context-menu-table.png`, `context-menu-graph-dark.png` |
| 9 | sollte | `packages/ui/src/inspector/boundaries.test.ts:27-38` | Für CodeMirror sichert ein Test „nur an einer Stelle"; für `cmdk` (S7, 07-pakete, Hinweis 4) nicht | Suche nach `cmdk` in Tests und Prüfregeln: nichts |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| „16 abgewiesene Formen" | ja | im Test gezählt |
| „`pnpm test:app shortcuts`: 77 passed" | ja | selbst ausgeführt: 77 von 77, 97 s bei Last 3 bis 4 |
| „Test Files 151" | ja | `vitest list --filesOnly`: 151. Die 4.958 Tests habe ich nicht neu laufen lassen |
| Laufzeiten der Läufe 51099991705, 51108048466, 51119021133 | ja, alle acht Zahlen | `gh api …/jobs`, Beginn und Ende je Auftrag |
| „statt 246 noch rund 85 Sekunden" | 246 nicht belegbar | keine Rohdaten im Zweig |
| „`cmdk` bringt dieselben Fassungen von Radix mit" | ja | `pnpm-lock.yaml`: nur der Eintrag `cmdk`, kein neues Radix-Paket |
| „Zehn Bilder" | ja | 6 `palette*.png`, 4 `context-menu-*.png` |
| „`ui` nennt dafür keinen Typ" (Suche) | für die Suche ja, für „Create" nein | Befund 1 |
| „Abweichungen von `docs/architecture/`: Keine" | nein | Befunde 1 und 7 |
| „`preload` brauchte keine Änderung"; Sicherheit des Fensters unverändert | ja | `git diff` über `apps/desktop/src`: nur sechs Dateien, nichts an Brücke, Fenster, Inhaltsrichtlinie |

Weitere Antworten auf die Fragen der Leitung:

- **Geschützte Dateien:** nur die eine Zeile in `.github/workflows/checks.yml`. `cmdk 1.1.1 (MIT)` steht in `apps/desktop/dist/THIRD-PARTY-NOTICES.txt`. Lauf 51125710479 auf `c870206`: alle drei grün, Linux 18:55, Windows 24:05, Mac 27:26. Ohne die neue Grenze von 40 Minuten wären Windows und Mac abgebrochen.
- **Geänderte Tests:** nur ergänzt (`copyKey` in der nachgebauten Schale, `go.search` ohne Projekt, Feld `date`). In `e2e/graph.test.ts` geht der Helfer mit `↓` zu „None", und der Test prüft zusätzlich `↵` ohne Wahl. Nichts gelockert, nichts gelöscht.
- **„Copy key":** Die Oberfläche prüft mit `parseKey` (`object-actions.tsx:95`), der Hauptprozess prüft Absender, Herkunft und Form (`main/shell.ts:83-85`). In `renderer/shell.ts` und `state/shell.ts` steht je nur der eine Eintrag.
- **Aufrufe je Tastendruck:** fünf, je Typ mit Tabelle einer, mit `limit: 5`, ohne Verzögerung; ein Leerzeichen am Ende löst keinen aus (am Fenster gezählt). Überholte Antworten werden verworfen, nicht abgebrochen. Großes Projekt: `packages/host/src/measure.test.ts` bei mir 5 bis 10 ms für die erste, 2 ms für jede weitere Frage, ohne Typ und Grenze.
- **Suche und Modell:** Wird ein gefundenes Objekt gelöscht, während die Palette offen ist, verschwindet der Treffer; `↵` tut dann nichts. Die Suche läuft nach einer Änderung am Modell nicht neu.
- **Palette über einem Dialog:** `⌘K` bei offenem Lösch-Dialog tut nichts (Probe).
- **`⌘N` von überall:** In einer Zelle der Anforderungen getippt, dann `⌘N`: Die Eingabe wird übernommen, dann öffnet „Elements"; ebenso bei `⌘2`. Die Regel mit `data-refused-input` gilt nur für Schließen und Beenden (`state/leaving.ts`); `startNewObject` wechselt die Ansicht wie die Navigation.
- **„Link to" bei zugeklapptem Inspector:** Die Aktion ist an, wenn nur Objekte ausgewählt sind, wie die des Inspectors; am Baum getestet („Create link" ist ein Schritt). Ins Leere geht sie nicht.
- **Was der Nutzer sieht und nirgends stand,** über die Liste im Bericht hinaus: „Delete" nicht zuletzt (Befund 8); der Ausschnitt zeigt die Beschreibung als rohen Text samt Markdown-Zeichen; `⌘N` aus einer Ansicht ohne Elemente wechselt die Ansicht; ein Rechtsklick auf einen Treffer ändert die Auswahl, auch wenn man danach abbricht; in Untermenüs heißt es „Theme: Dark" (2.7, Regel 4, verlangt „denselben Namen"); `⌘↵` auf einer Notiz tut nichts, die Fußzeile nennt es trotzdem.

## 6. Nicht geprüft

- `pnpm check`, `pnpm test`, `pnpm app:self-test` und `pnpm test:app` als Ganzes: auf Anweisung nicht wiederholt. Ausgeführt habe ich zehn Testdateien der berührten Stellen (141 Tests, alle grün), `pnpm app:build` und fünf Dateien an der gebauten Anwendung (`palette`, `context-menu`, `search-real`, `shortcuts`, `graph`: 168 Tests, alle grün).
- Mac und Windows mit eigenen Augen; nur die Ergebnisse der Läufe.
- Fünf der zehn Bilder; Kontrastmodus; Vorleseprogramm (nur Rollen und Namen im Code und in den Tests gelesen).
- Tippen im großen Projekt am Bildschirm; nur die Zeiten des Dienstes.
- „Cut", „Copy", „Paste", „About", „Exit" aus der Palette bis ins System; die echte Menüleiste des Mac.
- Das Kontextmenü mit der Menü-Taste in Prüfleiste und Inspector habe ich nur gelesen, nicht gedrückt.

---

# Nachtrag zur Prüfung AP11: Nachprüfung Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: Runde 2, klein (`ap11-auftrag.md`, „Korrektur, Runde 2“): der Rest am Grenztest, der Textschlüssel am Datentyp statt `props.metrics.basis`, ein Test für die zwei Werte `LONGEST_KEY`. `creates` steht seit 19:42 UTC in `03-module.md`, Abschnitt 3. Die Fundstelle spät in einem langen Titel kommt in „Was offen bleibt“.

Geprüft: `bc0da28` im Zweig `ap/v0.1a/11-suche` (Code zuletzt `8c766a5`), gegen `c870206`. Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aecda269e5d813a71`, am Ende `git status` leer. Belege: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap11/` (Dateien `r1-*`).

## Urteil

**Nicht bestanden, wegen eines kleinen Rests an Befund 2.** Befund 1 und die Befunde 3 bis 9 sind behoben und durch Tests gesichert; der Produktcode ist in Ordnung. Offen ist nur der Grenztest: Meine Gegenprobe mit Typumwandlung und drei naheliegende Schreibweisen bleiben grün, obwohl der Auftrag verlangt, dass beide Gegenproben scheitern.

## Je Befund

| Nr. | Stand | Beleg |
| --- | --- | --- |
| 1 (muss) | **behoben** | `canBeMade` und die feste Zuordnung sind weg. `PageDef.creates?: { action?: string }` ist nur ergänzt und freiwillig; gesetzt an Elements, Functions (ohne `action`), Requirements, Notes. `newObjectsIn` (`packages/ui/src/actions/new-object.tsx:25-35`) liest Reihenfolge und Typ aus Navigation und Seiten, das Symbol folgt aus dem Typnamen. Am Fenster: New element, New function, New requirement, New note mit ihren Symbolen. Gegenproben: `creates` an Functions entfernt, dann scheitert `module-uis.test.ts`; `creates` in `ui` ignoriert, dann scheitern zwei Tests in `command-palette.test.tsx`. Keine neuen Importe über Grenzen |
| 2 (muss) | **teilweise** | Der Namens-Test gilt jetzt für alle fünf Orte und ist dicht: `canBeMade` wieder eingebaut, die Zuordnung mit Schlüsseln ohne Anführungszeichen, `"requirement"` in `context-menu/`, `'function'` in `palette/search.ts` scheitern alle. Abgrenzung zur Schale sauber: ausgenommen ist nur, was genau eine Aktion der Schale ist (`isAppAction`), keine Liste. Der Feld-Test bemerkt meine Gegenprobe mit `const { date } = propsOf(other)`. **Grün bleiben:** meine zweite Gegenprobe `(other as unknown as { props: … }).props['date']`, dazu `graph.object(other.id)?.props['date']`, `other!.props['date']`, `[other][0]?.props['date']` und `const { props } = other; props['date']`. Grund: Zeile 134 von `packages/ui/src/inspector/boundaries.test.ts` verlangt einen Namen direkt vor `.props`; nach `)`, `]` oder `!` greift sie nicht, und zerlegtes `props` wird nicht verfolgt. Der Satz im Bericht, beide Gegenproben scheiterten, stimmt für meine Fassung nicht (mein Wortlaut stand nicht im Prüfbericht) |
| 2, Ausnahme | eng, Einordnung halb richtig | Der Test verlangt genau die eine Stelle `./property-row.tsx: props.metrics.basis`; fällt sie weg oder kommt eine dazu, scheitert er. `basis` gehört zum Datentyp des Kerns (`01-datenschema.md`, 7.8). `metrics` aber ist ein Feld des Typs `element` aus dem Modul `architecture` (`packages/modules/architecture/src/model/schema.ts:32`); der Schlüssel steht so in `packages/texts/src/fields.ts:34` und `:109`. `ui` nennt dort also den Pfad eines Modul-Felds, um den Text eines Kern-Datentyps zu holen. Das stammt aus AP8. Sauber wäre ein Textschlüssel am Datentyp; mindestens sollte der Kommentar im Test das so sagen. „Sollte", Entscheidung der Leitung |
| 3 | **behoben** | `LONGEST_KEY = 32` in `apps/desktop/src/shared/shell-messages.ts:30`; beide langen Formen abgewiesen, 32 geht, 33 nicht. Gegenproben: Grenze im Hauptprozess auf 33, dann scheitert `shell-messages.test.ts`; Grenze der Oberfläche auf 64, dann scheitert „has no key to copy that the main process would not take" |
| 4 | **behoben** | Meine Probe (Titel 80 Zeichen, Fundstelle in der Beschreibung): Marke zu sehen, Titel gekürzt; Bild `r1-quirkw.png` und `apps/desktop/dist/pictures/palette-found-long.png` angesehen. Der bewusst gelassene Fall stimmt: Fundstelle spät im langen Titel (Probe „zzlate") liegt bei 540 bis 576, der Titel endet bei 481, nichts Hervorgehobenes zu sehen. Für v0.1a tragbar: 8.8 sagt selbst „der Titel wird gekürzt", die Suche in der Tabelle verhält sich gleich, und es braucht einen Titel über rund 55 Zeichen. Es ist aber dasselbe Bild für den Nutzer wie Befund 4 und gehört in „Was offen bleibt" oder die Prüfliste |
| 5 | **behoben** | Probe mit elf Emoji am Fenster: `…😀😀…abcxyzzy`, kein Ersatzzeichen, Marke „xyzzy" richtig. Gegenprobe (wieder an fester Stelle geschnitten): `search.test.ts` scheitert |
| 6 | **behoben** | Eigene Gegenprobe in `docs/design.md`, 14.4, im Arbeitsverzeichnis: `⌘J` zu `⌘U`, `Ctrl+W` zu `Ctrl+E`, `⌘Q` zu `⌘E`, `F2` zu `F3` bei „Zelle bearbeiten". Alle vier Zeilen scheitern, jede in der richtigen Fassung (Mac oder Windows); die unveränderte Zeile besteht. Verglichen wird in einer Richtung: Was in der Tabelle steht, muss gedrückt sein |
| 8 (L-46) | **behoben** | „Delete" zuletzt nach Trennlinie, Einträge der Ansicht davor. `context-menu.test.ts` 19 von 19; Bild `context-menu-graph.png` angesehen. Gegenprobe (alte Reihenfolge): `object-menu.test.tsx` scheitert. S5 vergleicht weiter die gemeinsamen Einträge samt „Delete" |
| 9 | **behoben** | Gegenprobe (`cmdk` in `command-palette.tsx` eingebunden): „is the only one who knows the library cmdk" scheitert |

## Geänderte Tests, geschützte Dateien

- Neun Testdateien geändert, keine gelöscht. Angepasst an L-46 (`object-menu.test.tsx`, `context-menu.test.ts`: Lage von „Delete") und an `creates` (die Probe-Seiten in `command-palette.test.tsx`). In `search.test.ts` ist eine eigene Erwartung aus Runde 0 geändert („…were exported" zu „…exported"); sie folgt der neuen Regel „höchstens 24 Stellen davor". Sonst nur ergänzt, nichts gelockert.
- Geschützte Dateien gegen `3d466d0`: weiter nur die eine Zeile in `.github/workflows/checks.yml`, dazu `pnpm-lock.yaml` durch `cmdk`.

## Neu

1. **Sollte, klein:** `LONGEST_KEY` steht zweimal (`packages/ui/src/state/shell.ts:19` und `apps/desktop/src/shared/shell-messages.ts:30`), und kein Test bindet die Werte aneinander. Der Test der Oberfläche nimmt eine Kennung mit 43 Zeichen; läuft der Wert der Oberfläche auf 33 bis 42, merkt es niemand, und sie sagt „Key copied.", obwohl der Hauptprozess abweist.
2. **Hinweis:** Bei sehr langem Suchtext (Probe: 87 Zeichen) und langem Titel schrumpft der Titel auf 12 Pixel, und das Ende der Marke ist abgeschnitten; der Anfang bleibt sichtbar. Der Test „always shows what was found…" deckt bis 35 Zeichen ab. Randfall, kein Befund.
3. **Für die Leitung:** `creates` steht noch nicht in `docs/architecture/03-module.md`, Abschnitt 3; der Nachtrag zu `useObjectMenu` ist da.

## Wie geprüft, und was nicht

- Ausgeführt: 15 Testdateien der berührten Stellen (263 Tests, grün); `pnpm app:build`; an der gebauten Anwendung `palette` (14) und `context-menu` (19), grün; eigene Proben am Fenster (`r1-probe.log`, Bilder `r1-*.png`); 13 Gegenproben an einzelnen Testdateien, 11 Schreibweisen am Grenztest, 4 Tasten in 14.4. Keine Beschwerde zur Inhaltsrichtlinie bei den Proben.
- Nicht ausgeführt, auf Anweisung: `pnpm check`, `pnpm test`, `pnpm app:self-test`, `pnpm test:app` als Ganzes. Von `shortcuts` liefen bei mir nur fünf Zeilen je Fassung. Mac und Windows nur über die Läufe; den Mac-Auftrag auf `bc0da28` habe ich nicht gesehen. Die Bilder `palette-found-long.png` und `context-menu-graph.png` angesehen, die übrigen neun dieser Runde nicht.

## Was für Befund 2 noch fehlt

In `packages/ui/src/inspector/boundaries.test.ts`: Der Zugriff `.props` und `['props']` wird auch nach `)`, `]` und `!` erkannt, und `const { props } = x` wird wie eine Variable aus `propsOf(…)` verfolgt. Dazu die fünf Schreibweisen oben als Proben in „is found as a field in".

---

# Nachtrag zur Prüfung AP11: Nachprüfung Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: zusammenführen, sobald die Eingangskontrolle bestanden und der Mac auf `ddf11fc` grün ist. „Neu“ 1 (zerlegte Parameter in gewöhnlichen Funktionen) und 2 (ein Test für „der Fokus steht woanders in derselben Zeile“) gehen als kleine Reste an AP12; die Grenze des Grenztests (Feldname als Konstante, `Object.entries`) steht in „Was offen bleibt“. Die 180 s gelten für die ganze Reihe „on the disk“; das bleibt so (L-48).

Geprüft: `ddf11fc` im Zweig `ap/v0.1a/11-suche`, gegen `bc0da28` (zwölf Dateien in `packages` und `apps`). Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aecda269e5d813a71`, am Ende `git status` leer. Belege: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap11/` (Dateien `r2-*`).

## Urteil

**Bestanden mit Auflagen.** Der Rest an Befund 2 ist behoben: Alle fünf Schreibweisen scheitern jetzt. Die Ausnahme ist weg, `LONGEST_KEY` ist gebunden, und die drei Zusätze der Leitung halten. Offen ist kein „muss"; es bleiben drei weitere Schreibweisen, die der Grenztest nicht sieht (Neu 1, „sollte").

## Je Punkt

| Punkt | Stand | Beleg |
| --- | --- | --- |
| 1 Rest an Befund 2 | **behoben** | Jede der fünf Schreibweisen, einzeln in `packages/ui/src/inspector/notes-section.tsx` eingebaut, lässt „read no field of a module by its name" scheitern: Typumwandlung, `graph.object(other.id)?.props['date']`, `other!.props['date']`, `[other][0]?.props['date']`, `const { props } = other; props['date']`. Ebenso `const all = other.props; all['date']`. Weitere, die durchrutschen: Neu 1 |
| 2 Ausnahme | **behoben** | `property-row.tsx` liest `quantityTexts.basis`; der Grenztest verlangt eine leere Liste. Gegenprobe (alter Aufruf zurück): Der Namens-Test scheitert. Wortlaut „Total value" unverändert: Mit „Total" statt „Total value" scheitern `approved-names.test.ts` (zwei Tests) und ein Test in `inspector.test.tsx` |
| 3 `LONGEST_KEY` | **behoben** | Oberfläche auf 33 oder 31: „offers exactly the keys for the clipboard that the main process takes" in `apps/desktop/src/renderer/shell.test.ts` und der passende Test in `object-menu.test.tsx` scheitern. Hauptprozess auf 40: zwei Tests scheitern |
| 4a `inspector-restart.test.ts` | in Ordnung | Zwei Zeilen dazu, die auf geschlossene Editoren warten; keine Erwartung geändert. Bei mir 1 von 1 an der gebauten Anwendung |
| 4b `use-editing.ts` | **in Ordnung** | Die zwei neuen Tests scheitern am alten Stand (alte Bedingung zurück; ebenso, wenn der Fokus immer zurückgeholt wird). „Die eigene Liste verschwindet mit ihrer Eingabe" stimmt für jede Art: Vorschlagsliste, einfache Auswahl, Mehrfachauswahl und Objektauswahl liegen alle innerhalb von `FieldInput` (`packages/ui/src/fields/field-input.tsx`) und verschwinden im selben Schritt; der Markdown-Editor hat keine Liste. Eigene Probe am Fenster mit 500 ms verspäteter Antwort, siehe unten |
| 4c L-48 | in Ordnung | Nur die Zeitgrenze und die weggefallene Einfuhr. `ON_REAL_DISK` war und ist `{ timeout: 60_000 }` (`packages/testing/src/temporary-folder.ts:12`, unverändert); `packages/store` behält 60 s. Die 180 s gelten für die ganze Reihe „on the disk" in dieser Datei, also für mehr Tests als den einen langsamen. Folge: Ein hängender Test dieser Reihe fällt nach drei Minuten auf statt nach einer. Enger ginge es mit einer Grenze nur am Test „for any sequence of commands" |
| 5 Tests, geschützte Dateien | in Ordnung | Sieben Testdateien geändert, keine gelöscht, nichts gelockert. `object-menu.test.tsx`: Der Test mit der Kennung von 43 Zeichen ist, wie angeordnet, durch zwei schärfere ersetzt (32 geht, 33 nicht). Geschützte Dateien gegen `3d466d0`: nur die eine Zeile in `.github/workflows/checks.yml`, dazu `pnpm-lock.yaml` durch `cmdk` |

**Zu 4b, Probe am Fenster** (`r2-probe.log`):
- Einfache Auswahl, Nutzer bleibt: Der Fokus kommt nach der Antwort zum Feld zurück.
- Text gespeichert, sofort die Liste von „Phase" geöffnet: Sie bleibt offen, der Fokus bleibt darin. Dasselbe nach dem Markdown-Feld mit der Liste von „Disciplines".
- Mehrfachauswahl: Die Liste bleibt über zwei Umschaltungen offen. Gespeichert wird erst mit `⇥`; nach der Antwort geht der Fokus zum nächsten Feld.
- Vorschlagsliste: Wert übernommen, Fokus am Feld.
- Die Fälle von AP8 gelten: Verlassen übernimmt („Acme"), `Esc` verwirft („Add model"). Der abgelehnte Wert ist durch die unveränderten Tests in `inspector.test.tsx` gedeckt (73 von 73).

## Neu

1. **Sollte:** Drei weitere Schreibweisen bleiben im Grenztest grün (einzeln in `notes-section.tsx` eingebaut):
   - `function momentOf({ props }: ModelObject) { return props['date']; }`. Zerlegte Parameter erkennt der Test nur an Pfeilfunktionen; das ist billig zu ergänzen.
   - Der Feldname als Konstante: `const DATE = 'date'; propsOf(other)[DATE]`, ebenso `other.props[DATE]`.
   - `Object.entries(other.props).find(([name]) => name === 'date')`.
   Die letzten beiden sind eine Grenze der Art des Tests: Ein bloßes `'date'` zu melden gäbe bei Namen wie `kind`, `label`, `model` zu viele falsche Treffer. Der Abschnitt „Was der Grenztest nicht kann" im Bericht nennt nur Zusammensetzen und Hilfsfunktionen in anderen Dateien; die Konstante in derselben Datei gehört dazu. Wer es dicht will, braucht eine Regel am Syntaxbaum in `pnpm check`; das ist eine geschützte Stelle und eine Entscheidung der Leitung.
2. **Hinweis (AP8, nicht diese Runde):** Der Teil der Bedingung „der Fokus steht woanders in derselben Zeile" in `packages/ui/src/inspector/use-editing.ts:84-85` hat keinen Test. Mit `isElsewhere = activeElement !== document.body` bestehen alle 73 Tests in `inspector.test.tsx`.
3. Keine Beschwerde zur Inhaltsrichtlinie bei den Proben.

## Wie geprüft, und was nicht

- Ausgeführt: 17 Testdateien der berührten Stellen (542 Tests, grün); 10 Schreibweisen am Grenztest; 8 Gegenproben an einzelnen Testdateien; `pnpm app:build`; an der gebauten Anwendung `inspector` (19), `inspector-restart` (1), `field-keys` (8), alle grün; die Probe mit verspäteten Antworten.
- Nicht ausgeführt, auf Anweisung: `pnpm check`, `pnpm test`, `pnpm app:self-test`, `pnpm test:app` als Ganzes; `packages/host/src/service-contract.test.ts` habe ich nur gelesen. Mac und Windows nur über die Läufe; den Mac-Auftrag auf `ddf11fc` habe ich nicht gesehen.
