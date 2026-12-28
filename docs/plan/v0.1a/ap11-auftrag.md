# Auftrag AP11 Suche, Befehlspalette, Kontextmenü

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/11-suche` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP7a, AP6b, AP9 und AP10 (Merge-Commit `422f581`). AP8 (Inspector) und AP7b (Projekte) sind in ihrer Korrekturrunde und kommen während deiner Arbeit dazu; die Leitung meldet sich dann. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap11-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Alles ist per Tastatur erreichbar. Am Ende öffnet `⌘K` die Befehlspalette: Sie führt zu jeder Ansicht, legt jeden Typ an, führt jeden Befehl des Menüs aus und sucht zugleich in den Objekten des Projekts. Ein Rechtsklick oder `⇧F10` auf einem Objekt zeigt in Graph, Tabelle und Baum dasselbe Kontextmenü mit denselben Aktionen.

Gebaut und geprüft wird gegen den Ersatz-Dienst und am Schaufenster; die Suche läuft zusätzlich gegen den echten Dienst der gebauten Anwendung.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP11
3. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; 2.7 (Menü der Anwendung); 8.9 (Objektauswahl), 8.10 (Menü und Kontextmenü), 8.17, 8.18 (Befehlspalette), 8.19 (Suche); Abschnitt 14 ganz, vor allem 14.2 und 14.4; 15.2; 17.1 bis 17.7
4. `docs/design/muster/06-meldungen.html` (Abschnitt `#befehlspalette`: Befehlspalette und Kontextmenü) mit `bausteine.css`
5. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5 und 9 (Aktionen, `objectArea`, Fokus der Zonen); `ap09-bericht.md`, Abschnitt 9 (Teil AP11); `ap10-bericht.md`: „Für die Nachbarn“; `ap06b-bericht.md`, Abschnitt 9 (Teil AP11: die Suche des Dienstes)
6. `docs/architecture/02-befehle.md`, Abschnitt 8 (`session.search`); `03-module.md`, Abschnitte 3 und 5; `04-code-aufbau.md`, Abschnitte 3, 4 (auch „Kanal für die Schale“ mit der Nachricht für „Copy key“), 5 und 7
7. `docs/architecture/07-pakete.md`, Zeile „Befehlspalette“ mit Hinweis 4

## 3. Umfang

Enthalten: der Inhalt von AP11 im Plan, wörtlich. Dazu:

1. **Befehlspalette** (8.18): die drei Gruppen ohne Eingabe („Go to“, „Create“, „Commands“ mit Undo und Redo samt dem Namen der Aktion zuerst), die Fußzeile mit den Tasten, `⌘K` öffnet und schließt. Sie liest die Liste der Aktionen aus AP7a; ein deaktivierter Eintrag bleibt stehen. **Fokus davor:** Die Palette nimmt den Fokus weg. Sie fragt deshalb wie der Menü-Knopf nach dem Fokus, der davor galt, damit „Rename“, „Delete“ und „Zoom to fit“ nicht immer deaktiviert sind (`ap07a-pruefung.md`, letzter Nachtrag), und gibt den Fokus beim Schließen dorthin zurück.
2. **Suche** (8.19): sobald getippt wird, Treffer in Gruppen je Typ mit Objekt-Verweis, Ort oder Zustand rechts, der gefundene Teil hervorgehoben; je Gruppe höchstens fünf; `↵` führt „Open“ aus, `⌘↵` „Show in graph“; der Satz ohne Treffer. Gesucht wird über `session.search` im Dienst; Objekte ausgeblendeter Module fehlen. Die Fundstellen des Dienstes zählen im Text, wie er dasteht: Die Hervorhebung nutzt sie unverändert. Läuft eine ältere Antwort nach einer neueren ein, gilt die neuere.
3. **Kontextmenü eines Objekts** (8.10): überall dieselben Einträge in derselben Reihenfolge (Open, Link to, Show in graph – Rename, Copy key – Delete), in Graph, Tabelle, Baum, an einem Objekt-Verweis und in der Prüfleiste; mit Rechtsklick, `⇧F10` und der Menü-Taste. Ein Rechtsklick wählt das Objekt unter dem Zeiger zuerst aus. Für mehrere ausgewählte Objekte stehen nur die Einträge, die für alle gehen. Eine Ansicht kann darunter eigene Gruppen ergänzen (im Graph „Collapse“ und „Expand“, in der Tabelle der Anforderungen „Derive requirement“); dafür gibt es eine Stelle, an der eine Ansicht ihre Einträge anmeldet.
4. **Die Aktionen dahinter,** soweit sie noch fehlen: „Open“ (auswählen, im Inspector zeigen, Fokus dorthin; zeigt die aktive Ansicht das Objekt nicht, vorher die Tabelle seines Typs öffnen), „Link to“ (`⌘L`: wenn mehrere Beziehungen möglich sind, zuerst das Menü der erlaubten Beziehungen, dann die Objektauswahl), „Copy key“ (siehe Abschnitt 7). „Show in graph“ und „Delete“ gibt es seit AP10, „Rename“ seit AP9 und AP10; du schließt sie nur an.
5. **Kürzel** (14.4): Jede Zeile der Tabelle „Kürzel der Stufe v0.1a“ gilt. Ein Test geht die Tabelle durch und zeigt für jede Zeile, dass das Kürzel wirkt oder wer es baut; was fehlt und in deinen Bereich fällt, baust du.
6. **Ein kleiner Rest aus der Nachprüfung von AP10:** In einer Graph-Ansicht, die auf ein Teil beschränkt ist (`scope`), bietet „Link to“, „Part of“ auch Elemente außerhalb des Teils an; wer so umhängt, sieht das Element aus dem Bild fallen. Dort werden nur Ziele innerhalb des Teils angeboten (`packages/ui/src/graph/link-options.ts`), mit Test.
7. **Zwei kleine Reste aus der Nachprüfung von AP8** (`ap08-pruefung.md`, letzter Nachtrag, „Neu“ 1 und 2; ergänzt am 22.12.2026): (a) Bietet die Objektauswahl „None“ an (bei „Part of“, in Graph und Inspector), ist beim Öffnen nichts markiert; `↵` ohne Wahl schließt, ohne etwas zu ändern; `↓` geht zum ersten Eintrag. Die Stelle ist `packages/ui/src/fields/object-picker.tsx`; ohne „None“ bleibt es wie bisher. (b) `packages/ui/src/inspector/notes-section.tsx` nennt das Feld `date` der Notiz nicht mehr fest; es kommt über den Beitrag des Moduls, wie die anderen Namen. Beides mit Test.

Nicht enthalten: die Suche in einer Ansicht (AP9, AP10), Inspector (AP8), Projektliste (AP7b).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/palette/**` | Befehlspalette und Suche (`command-palette.tsx` hat AP7a angelegt) |
| `packages/ui/src/context-menu/**` (neu) | das Kontextmenü eines Objekts und die Stelle, an der Ansichten Einträge anmelden |
| `packages/ui/src/actions/**` | nur neue Dateien für die Aktionen aus Punkt 4; in vorhandenen Dateien nur die Zeile, die sie anmeldet |
| `packages/ui/src/table/**`, `graph/**`, `inspector/**`, `window/**` | nur die Stelle, an der das Kontextmenü um die Ansicht gelegt wird, und die Einträge der Ansicht; sonst nichts. Steckt dort ein Fehler, meldest du ihn |
| `packages/modules/kernel/src/ui/**` | was die Oberflächen-Seite des Kerns zu Suche und Palette beiträgt |
| `apps/desktop/src/main/**`, `src/shared/**`, `src/preload/**` | nur die eine Nachricht der Schale für „Copy key“ (Abschnitt 7), mit Prüfregel und Tests |
| `packages/texts/src/**` | eine neue Datei für die Texte; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien; vorhandene Dateien nicht ändern |
| `packages/ui/package.json`, `pnpm-lock.yaml` | durch das Paket aus Abschnitt 8 |

Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Alles aus `@platform/ui`, wenn nichts anderes dasteht. Einzelheiten: `ap07a-bericht.md`, Abschnitt 9; `ap09-bericht.md`, Abschnitt 9; `ap10-bericht.md`, Abschnitt 9; `ap06b-bericht.md`, Abschnitt 9.

| Was | Wo | Hinweis |
| --- | --- | --- |
| Feld in der oberen Leiste, Einstieg der Palette | `packages/ui/src/palette/command-palette.tsx`, `palette.css` (AP7a) | immer da; das Feld zeigt „Search or run a command“ und `⌘K` |
| Aktionen | `packages/ui/src/actions/app-actions.ts` (die Liste des Menüs), `useAction(id, { run, enabled })`, `app.actions.registerOwn`, `app.actions.run(id)` | Was eine Ansicht kann, meldet sie an, solange sie aktiv ist. Ein Eintrag ohne angemeldete Aktion ist deaktiviert |
| Tasten ohne Haupttaste | `objectArea(…)` und `packages/ui/src/window/reach.ts` | `⌫`, `F2`, `⇧1` meinen nur in einer Ansicht mit Objekten ein Objekt (L-35). Der Menü-Knopf fragt nach dem Fokus, der davor galt; die Palette braucht dasselbe |
| Auswahl | `useSelection()` (Objekte und Verknüpfungen) | Tabelle, Baum und Graph wählen bei einem Rechtsklick zuerst aus, was unter dem Zeiger liegt |
| Tabelle und Baum | `ObjectTable`, `StructureTree` (AP9) | das Kontextmenü legt sich um sie; in der Tabelle öffnet „Rename“ die Zelle des Titels |
| Graph | `packages/ui/src/graph/surface.tsx`, um `<div className="g-canvas">` (AP10) | eigene Einträge der Ansicht sind als Aktionen angemeldet: `graph.collapse`, `graph.expand` |
| „Delete“, „Show in graph“ | `packages/ui/src/delete/`, Aktion `object.delete`; „Show in graph“ aus AP10 | „Delete“ wirkt auf die gemeinsame Auswahl und zeigt die Vorschau |
| „Show“, Fokus in den Inspector | `app.show(ids)`, `app.onShow`, `app.zones.focus('inspector')` | „Open“ wählt aus, zeigt im Inspector und setzt den Fokus dorthin |
| Objektauswahl | `ObjectPicker` (`packages/ui/src/fields/object-picker.tsx`) | der Graph nutzt sie für „Link to“ (`graph/link-menu.tsx`) |
| „Link to“ im Inspector | `LinkTo` und die Aktion `object.link-to` (AP8, kommt mit dessen Zusammenführen) | bis dahin baust du „Link to“ im Kontextmenü gegen die Aktion; fehlt sie, ist der Eintrag deaktiviert |
| Suche des Dienstes | `session.search { sessionId, text, types?, limit? }` (`02-befehle.md`, Abschnitt 8) | sucht in Kürzel, Titel, Beschreibung und Notiztext; Reihenfolge und Fundstellen stehen in `ap06b-bericht.md`, Abschnitt 9; im Ersatz-Dienst gleich |
| Aktionen zu Projekten | `project.new`, `project.switch`, `app.settings`, `help.save-diagnostics`, `go.projects` (AP7b, kommt mit dessen Zusammenführen) | stehen unter „Commands“, sobald sie angemeldet sind |
| Schaufenster | `openShowcase({ theme })`, `showcase.picture(name)`, `showcase.service`, `showcase.complaints` | in Tests am Schaufenster Schaltflächen der Navigation nur in der Navigation suchen (die Kopfzeile des Graphen trägt gleiche Namen) |

## 6. Abnahmepunkte

Die Punkte 1 bis 3 aus `docs/plan/v0.1a.md`, AP11, wörtlich. Dazu:

- **S4.** Bilder am Schaufenster in Hell und Dunkel: die Palette ohne Eingabe, mit Treffern, ohne Treffer, und das Kontextmenü an einem Objekt in Tabelle und Graph. Sie gleichen dem Muster `06-meldungen.html#befehlspalette`. Ein Test misst Breite, Eingabezeile und Zeilenhöhe gegen die benannten Werte.
- **S5.** Ein Test zeigt für jeden Typ der Stufe, dass das Kontextmenü in Graph, Tabelle und Baum dieselben Einträge in derselben Reihenfolge und mit demselben Zustand hat.
- **S6.** Jeder Eintrag des Menüs der Anwendung steht in der Palette unter „Commands“ und tut dort dasselbe; kein Befehl steht nur in der Palette (8.18, „Nie“).
- **S7.** Die Palette hält die Inhaltsrichtlinie ein (kein Eintrag in `showcase.complaints`), nimmt Farben und Maße aus den Tokens und ist so gekapselt, dass `cmdk` austauschbar bleibt (`07-pakete.md`, Hinweis 4).
- **S8.** An der gebauten Anwendung mit dem echten Dienst: Die Suche findet im Beispielprojekt nach Kennung, Titel, Beschreibung und Notiztext, lässt Objekte eines ausgeblendeten Moduls weg und führt mit `↵` zum Objekt.
- **S9.** „Copy key“ legt genau die Kennung in die Zwischenablage (Test an der gebauten Anwendung); die Nachricht der Schale lässt nichts anderes durch als eine Kennung in ihrer festen Form (Test mit Gegenproben).
- **S10.** Die Tabelle der Kürzel (14.4) ist Zeile für Zeile belegt (Punkt 5 des Umfangs).

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für Palette, Suche und Kontextmenü gibt es ein freigegebenes Muster. Fehlt im Design etwas, das der Nutzer sehen würde, hältst du an und meldest es. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- **„Copy key“ (L-36):** Das Fenster darf nicht in die Zwischenablage schreiben, und das bleibt so. Die Kennung geht über den Kanal für die Schale an den Hauptprozess: eine Nachricht mit genau einer Kennung in der Form aus `01-datenschema.md`, Abschnitt 4 (Präfix in Großbuchstaben, Bindestrich, mindestens drei Ziffern); der Hauptprozess prüft die Form und legt die Kennung als Text in die Zwischenablage (`04-code-aufbau.md`, Abschnitt 4). Sind mehrere Objekte ausgewählt, ist „Copy key“ deaktiviert.
- Kürzel ohne Haupttaste meinen nur in einer Ansicht mit Objekten ein Objekt (L-35).
- Kürzel mit Buchstaben gelten nach der Aufschrift der Taste, Ziffern nach der Lage (L-25).
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert.

## 8. Erlaubte neue Abhängigkeiten

`cmdk` in der Version aus `docs/architecture/07-pakete.md`, hinter einer eigenen Schnittstelle. Legt es zur Laufzeit einen `<style>`-Block an oder lässt es sich sonst nicht mit der Inhaltsrichtlinie vereinbaren, baust du die Liste mit den vorhandenen eigenen Bausteinen und meldest es; die Richtlinie wird nicht gelockert. Sonst keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Eine Ansicht aus AP9 oder AP10 lässt sich nicht ohne Eingriff in ihren Code mit dem Kontextmenü versehen.
- `session.search` verhält sich anders, als `02-befehle.md` und `ap06b-bericht.md` sagen.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Zusätzlich im Bericht: die Tabelle der Kürzel mit Beleg je Zeile; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.

---

## Korrektur, Runde 1 (22.12.2026)

Prüfbericht: `docs/plan/v0.1a/ap11-pruefung.md` (Urteil „nicht bestanden“: zwei „muss“, sieben „sollte“). Lies ihn ganz, auch Abschnitt 5 („Weitere Antworten“). Du behebst die Befunde 1 bis 6, 8 und 9; jede Behebung beginnt mit einem Test, der den Fehler zeigt. Befund 7 trägt die Leitung nach.

| Befund | Entscheidung der Leitung |
| --- | --- |
| 1 (muss) | `packages/ui` nennt keinen Typ eines Moduls. Was sich anlegen lässt, meldet das Modul an seiner Oberflächen-Seite: eine kleine, freiwillige Ergänzung am Einstieg `ui` von `packages/extension-api` (an `PageDef` oder daneben; du wählst die kleinste Form), die je Typ die Aktion „New …“ und die Tabelle nennt, in der er angelegt wird. `palette/palette-entries.ts` („Create“) und `actions/new-object.tsx` lesen es von dort; `canBeMade` und die feste Zuordnung fallen weg. Die Reihenfolge unter „Create“ bleibt die des Designs (8.18): Sie folgt aus der Reihenfolge der Module und ihrer Seiten, nicht aus einer Liste in `ui`. Erlaubt dafür: `packages/extension-api/src/ui/index.ts` (nur ergänzen), die Oberflächen-Seiten von `architecture`, `requirements`, `kernel`. Nenne die Ergänzung im Bericht wörtlich; die Leitung trägt sie in `03-module.md`, Abschnitt 3, nach |
| 2 (muss) | Der Grenztest gilt für `inspector/`, `palette/`, `context-menu/` und die neuen Dateien in `actions/`: kein Typ, keine Beziehung, keine Regel und kein Feld eines Moduls beim Namen, in jeder Schreibweise, die der Prüf-Agent nennt (Schlüssel ohne Anführungszeichen, Zerlegen von `propsOf(…)`, Typumwandlung). Seine zwei Gegenproben zu 7b und Befund 1 am alten Stand müssen scheitern. Kennungen von Aktionen und Ansichten der Schale (`view.navigation` und Ähnliches) sind keine Namen eines Moduls; grenze sie sauber ab, nicht mit einer Ausnahmeliste, die alles durchlässt |
| 3 | Die Nachricht `copy-key` nimmt höchstens 32 Zeichen an (in `apps/desktop/src/shared/shell-messages.ts`, nicht im Kern). Test mit den zwei langen Formen des Prüf-Agenten und mit der längsten Kennung, die noch geht |
| 4 | Liegt die Fundstelle nur in der Beschreibung, ist die hervorgehobene Stelle immer zu sehen: Der Titel wird gekürzt, bevor der Ausschnitt seine Hervorhebung verliert. Test an der Probe des Prüf-Agenten (Titel mit 80 Zeichen) |
| 5 | Der Ausschnitt schneidet nie durch ein Zeichen (Zeichenpaar, zusammengesetztes Zeichen); die Fundstellen des Dienstes bleiben richtig. Test mit Emoji vor der Fundstelle |
| 6 | Der Test der Kürzel liest aus 14.4 auch die Tasten (Spalten für Mac und Windows) und vergleicht sie mit dem, was er drückt: Ändert sich eine Taste in der Tabelle, scheitert er. „Beenden“ und „Fenster schließen“ bleiben ohne Tastendruck, aber ihre Tasten werden mit dem verglichen, was im Menü angemeldet ist |
| 7 | Leitung: `03-module.md`, Abschnitt 3 (`useObjectMenu`; `ModuleUi.actions` späteren Stufen vorbehalten) |
| 8 | **L-46:** „Delete“ bleibt der letzte Eintrag des Kontextmenüs, nach einer Trennlinie (8.10, Tabelle der Zustände). Die Gruppen einer Ansicht stehen zwischen den gemeinsamen Einträgen und „Delete“: Open, Link to, Show in graph – Rename, Copy key – Einträge der Ansicht („Derive requirement“; „Collapse“, „Expand“) – Delete. Passe die Tests (S5) und die Bilder an |
| 9 | Ein Test sichert, dass nur `palette/command-list.tsx` `cmdk` einbindet, wie der für CodeMirror |

Keine Änderung: der Ausschnitt zeigt die Beschreibung als rohen Text (die Fundstellen zählen darin); „Theme: Dark“ für Einträge aus Untermenüs (L-47: gilt als derselbe Name); die Fußzeile nennt `⌘↵` auch an einer Notiz (8.19).

Danach wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sauber; der volle Lauf bei GitHub auf deinem letzten Commit auf Linux, Mac und Windows grün. Du arbeitest gerade mit einem weiteren Bau-Agenten auf dem Rechner; scheitern lokal nur Zeitgrenzen (`tools/checks/check.test.ts`, die Messtests), fahre diese Dateien allein nach. Ergänze im Bericht einen Abschnitt „Runde 1“ mit einer Zeile je Befund (Test, der vorher scheiterte). Abschlussmeldung: höchstens 12 Zeilen.

---

## Korrektur, Runde 2 (22.12.2026)

Anlass: der Nachtrag „Nachprüfung Runde 1“ in `docs/plan/v0.1a/ap11-pruefung.md` (Urteil „nicht bestanden, wegen eines kleinen Rests an Befund 2“). Der Produktcode ist in Ordnung; Befund 1 und 3 bis 9 sind behoben. Drei kleine Punkte:

| Punkt | Was zu tun ist |
| --- | --- |
| Rest an Befund 2 (muss) | `packages/ui/src/inspector/boundaries.test.ts`: Der Zugriff `.props` und `['props']` wird auch nach `)`, `]` und `!` erkannt, und `const { props } = x` wird wie eine Variable aus `propsOf(…)` verfolgt. Die fünf Schreibweisen aus dem Nachtrag stehen als Proben im Test („is found as a field in“): `(other as unknown as { props: … }).props['date']`, `graph.object(other.id)?.props['date']`, `other!.props['date']`, `[other][0]?.props['date']`, `const { props } = other; props['date']`. Jede scheitert, wenn man sie in `notes-section.tsx` einbaut |
| Ausnahme im Grenztest (sollte) | `inspector/property-row.tsx` (AP8) holt den Text des Schalters „Total value“ über `props.metrics.basis`, also über den Pfad eines Felds von `architecture`. Der Text gehört zum Datentyp „Größe“ des Kerns (`01-datenschema.md`, 7.8): Lege den Textschlüssel an den Datentyp (in `packages/texts/src/fields.ts`, ohne den Wortlaut zu ändern) und lies ihn dort; die Ausnahme im Grenztest fällt weg. Erlaubt dafür: `inspector/property-row.tsx`, `packages/texts/src/fields.ts` und deren Tests, nur diese Stelle |
| `LONGEST_KEY` zweimal (sollte) | Der Wert steht in `packages/ui/src/state/shell.ts` und in `apps/desktop/src/shared/shell-messages.ts`. Ein Test in `apps/desktop` bindet beide aneinander (gleich, oder die Oberfläche nie größer als der Hauptprozess); der Test der Oberfläche nimmt die Grenze selbst (32 geht, 33 nicht), keine Kennung mit 43 Zeichen |

Nicht zu ändern: Eine Fundstelle spät in einem langen Titel kann abgeschnitten sein (kommt in die offenen Punkte der Stufe).

Danach wie immer der volle Durchlauf lokal und der volle Lauf bei GitHub auf deinem letzten Commit auf Linux, Mac und Windows. Im Bericht ein Abschnitt „Runde 2“. Abschlussmeldung: höchstens 8 Zeilen.
