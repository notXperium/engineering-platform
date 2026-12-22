# Bericht AP9 Tabellen und Strukturbaum

| | |
| --- | --- |
| Zweig | `ap/v0.1a/09-tabellen` |
| Geprüfter Commit | `b603b5c`; danach nur `8db3c75` (eine Zeile im Messtest) und dieser Bericht |
| Basis | `stufe-v0.1a` bei `f9a9306`; am 22.12.2026 `stufe-v0.1a` bei `49c5886` (Runde 2 von AP7a) hereingeholt |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig. Die Felder je Datentyp, die gemeinsame Tabelle mit gespeicherten Ansichten, die fünf Tabellen der Stufe und der Strukturbaum stehen, dazu die zwei Punkte am Rahmen aus dem Nachtrag. Offen bleibt aus Punkt 1 nur der echte Neustart gegen den Dienst von AP6b.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Spalten, Sortierung, Filter, Gruppen nach dem Schließen und Öffnen | `object-table.test.tsx`: „looks the same after the project was closed and opened again (point 1)“ | erfüllt gegen den Ersatz-Dienst; Neustart mit AP6b |
| 2 | Blättern durch 5.000 Zeilen | `apps/desktop/e2e/table-speed.test.ts` | erfüllt, Werte in Abschnitt 4 |
| 3 | Angelegtes Element sofort „nicht eingeordnet“ | `e2e/table.test.ts`: „make a note, and an element that is not placed yet (point 3)“ | erfüllt im Modell, im Baum und in der Prüfleiste; im Graph siehe Abschnitt 9 |
| 4 | Vollständig per Tastatur | `object-table.test.tsx`: Gruppe „with the keyboard alone (point 4)“; `e2e/table.test.ts`: Gruppe „a table with real keys (point 4)“ | erfüllt |
| T5 | Fünf Tabellen, Spalten aus dem Schema, neues Feld ohne Code | `e2e/table.test.ts`: „show the objects of the project with the columns of the design (10.1)“; `object-table.test.tsx`: „can be a field that only the schema knows“; `fields/field.test.ts` | erfüllt |
| T6 | Zelle: ein Befehl, ein Undo-Schritt, Grund an der Zelle, fehlerhaftes Feld | `object-table.test.tsx`: Gruppe „a cell“ | erfüllt |
| T7 | Ansicht im Objekt `view`, je Änderung ein Befehl | `object-table.test.tsx`: Gruppe „the saved view“; Breite und Reihenfolge mit dem Zeiger in `e2e/table.test.ts`, „the head of a table with the pointer (10.3)“; `table/view-config.test.ts` | erfüllt |
| T8 | Strukturbaum, Umhängen mit Maus und Tastatur, kein Kreis, nicht eingeordnet | `e2e/table.test.ts`: Gruppe „the structure tree (10.8)“; `table/tree-rows.test.ts` | erfüllt |
| T9 | Ausgeblendetes Modul | `object-table.test.tsx`: „takes its objects out of cells and leaves their number“; `e2e/table.test.ts`: „leaves tables and tree without its objects“ | erfüllt, mit der Einschränkung in Abschnitt 8 |
| T10 | Bilder und Maße | `e2e/table.test.ts`: Gruppe „a table looks like the pattern“ und „shows all elements, … light and dark“ | erfüllt |
| T11 | Felder je Datentyp | `fields/field-input.test.tsx`, `fields/value-text.test.ts`, `fields/field.test.ts` | erfüllt |
| R2-1 | Fokus geht an die Fläche der Ansicht | `window.test.tsx`: „mean the object as soon as its view is opened, without a click into it“ (vorher gescheitert) | erfüllt |
| R2-3 | Textfeld mit einer der fünf Rollen behält seine Tasten | `window.test.tsx`: „stay with a text field that is an object as well: …“. Gegenprobe: ohne die Prüfung in `reach.ts` scheitern alle fünf | erfüllt |

Die Dateien ohne Pfad liegen in `packages/ui/src`.

## 3. Prüfbefehle

Ausgeführt auf Commit `b603b5c`.

    $ pnpm check
    ok     types (test) (28.3 s)
    ok     lint (66.2 s)      (alle acht Schritte ok)

    $ pnpm test
     Test Files  106 passed (106)
          Tests  4036 passed (4036)
       Duration  226.10s
    passed: 52, failed: 0

    $ pnpm app:build && pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"

    $ pnpm test:app
          Tests  69 passed (69)

Läufe bei GitHub:

| Lauf | Commit | Linux | Windows | Mac |
| --- | --- | --- | --- | --- |
| 51009605535 | `edb081f` | grün | grün | grün |
| 51013550430 | `79af503` | grün | grün | nicht gelaufen: „The job was not acquired by Runner“ |
| 51016494522 | `8db3c75` | grün | grün | nicht gelaufen, derselbe Grund |

Der Mac kennt also den Stand nach meiner Durchsicht noch nicht. Was der Lauf auf dem letzten Commit ergab, steht in der Abschlussmeldung.

**Gegenproben** (Code verändert, Test scheitert, Code zurück): zweiter Versuch nach vergebener Kennung entfernt; Reihenfolge der Änderungen an der Ansicht entfernt; „Delete“ überall erlaubt; leere Felder nicht am Ende; Schutz für Textfelder in `reach.ts` entfernt. Für die Reihenfolge fehlte zuerst ein Test, der sie wirklich braucht; er ist ergänzt.

## 4. Bildzeiten beim Blättern

Grenze: Median höchstens 20 ms, 95 % unter 50 ms. Gemessen im Fenster der gebauten Anwendung mit den Vorgabespalten der Elemente (sieben Spalten, mehr als 5.000 Zeilen), je 240 Bilder: „wheel“ bewegt acht Zeilen je Bild, „ends“ geht von oben bis ganz unten.

**Mit welchem React gemessen wird.** Hinweis von AP10, geprüft: Unter Vitest ist `NODE_ENV` gleich `test`, und das Schaufenster wurde mit dem langsameren React für Entwickler gebaut. Seit `8db3c75` setzt `table-speed.test.ts` es auf `production`, auf demselben Weg wie `graph-speed.test.ts`; `open-showcase.ts` ist unverändert. Nachgesehen am gebauten Paket: vorher 1.116 kB ohne „Minified React error“, danach 860 kB mit.

Vorher, mit dem React für Entwickler:

| System | Weg | Median | 95 % | längstes Bild | Lauf |
| --- | --- | --- | --- | --- | --- |
| Linux (GitHub) | wheel | 16,7 ms | 16,8 ms | 33,3 ms | 51009605535 |
| Linux (GitHub) | ends | 16,7 ms | 16,7 ms | 33,4 ms | 51009605535 |
| Mac (GitHub, macos-15) | wheel | 16,7 ms | 18,3 ms | 34,3 ms | 51009605535 |
| Mac (GitHub, macos-15) | ends | 16,7 ms | 17,9 ms | 32,2 ms | 51009605535 |
| Windows (GitHub) | wheel | 15,6 ms | 15,7 ms | 31,3 ms | 51009605535 |
| Windows (GitHub) | ends | 15,7 ms | 31,3 ms | 62,6 ms | 51009605535 |
| Linux (Rechner der Sitzung, AP10 daneben) | wheel | 16,7 ms | 33,3 ms | 50,0 ms | auf `b603b5c` |
| Linux (Rechner der Sitzung, AP10 daneben) | ends | 16,7 ms | 33,4 ms | 66,7 ms | auf `b603b5c` |

Nachher, wie in der ausgelieferten Anwendung:

| System | Weg | Median | 95 % | längstes Bild | Lauf |
| --- | --- | --- | --- | --- | --- |
| Linux (GitHub) | wheel | 16,7 ms | 16,7 ms | 16,8 ms | 51016494522 |
| Linux (GitHub) | ends | 16,7 ms | 16,8 ms | 16,8 ms | 51016494522 |
| Windows (GitHub) | wheel | 15,6 ms | 15,7 ms | 15,7 ms | 51016494522 |
| Windows (GitHub) | ends | 15,6 ms | 15,7 ms | 15,8 ms | 51016494522 |
| Linux (Rechner der Sitzung) | wheel | 16,7 ms | 16,7 ms | 16,8 ms | auf `8db3c75` |
| Linux (Rechner der Sitzung) | ends | 16,7 ms | 16,8 ms | 33,4 ms | auf `8db3c75` |

Für den Mac gibt es noch keinen Wert „nachher“: Der Auftrag bekam bei GitHub zweimal 15 Minuten lang keinen Rechner. Vorher, mit dem langsameren React, hielt der Mac die Grenze.

Alle gemessenen Werte halten die Grenze.

Gezeichnet sind dabei weniger als 80 Zeilen; der Test prüft das und dass die sichtbare Fläche am Ende ganz gefüllt ist.

## 5. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/fields/` | Felder aus dem Schema (`field.ts`), Schreiben, Lesen, Ordnen und Vergleichen von Werten (`value-text.ts`), Darstellung (`field-value.tsx`), Eingabe (`field-input.tsx`), Objektauswahl (`object-picker.tsx`), mehrzeiliges Feld (`markdown-editor.tsx`), sichtbare Zeilen (`visible-rows.ts`) |
| `packages/ui/src/table/` | Tabelle (`object-table.tsx`), Raster, Kopf, Zeilen, Kopfzeile, Filter, Spaltenwahl, gespeicherte Ansicht (`use-table-view.ts`, `view-config.ts`), Baum (`structure-tree.tsx`, `tree-rows.ts`) |
| `packages/ui/src/components/filter-chip.tsx` | Filter-Marke 8.24 |
| `packages/modules/*/src/ui/` | Inhalte der sechs Seiten und die Vorgabespalten (`tables`) |
| `packages/texts/src/tables.ts` | Texte |
| `apps/desktop/e2e/` | `table.test.ts`, `table-speed.test.ts`, 17 Bilder in `dist/pictures/` |

**Eine Tabelle für einen neuen Typ** braucht zwei Dinge: die Spalten unter `tables` des Moduls und `<ObjectTable type="…" />` als Inhalt der Seite. `sort`, `create` (Befehl zum Anlegen) und `newAction` sind freiwillig.

**Die Bibliotheken:** TanStack Table filtert, sortiert und gruppiert; was eine Bedingung und eine Ordnung je Datentyp bedeuten, steht in `value-text.ts`. TanStack Virtual rechnet aus, welche Zeilen zu sehen sind. Ich nutze seine Klasse `Virtualizer` und nicht den Hook `useVirtualizer`: Zu dem meldet die Regel `react-hooks/incompatible-library` eine Warnung, und `pnpm check` lässt keine zu.

## 6. Entscheidungen und Abgeleitetes

**Fünf Rückfragen, von der Leitung am 22.12.2026 beantwortet** (L-33, eingetragen in `docs/design.md`, „Änderungen seit der Design-Runde“):

1. Markdown ist ein gewöhnliches mehrzeiliges Feld hinter genau einem Baustein, siehe Abschnitt 9.
2. Umhängen im Baum mit `⌘X`, Pfeiltasten, `⌘V`, `Esc`. Nichts geht in die Zwischenablage. Ein unerlaubtes Ziel ist nicht markiert; `⌘V` darauf bringt die vorhandene Meldung.
3. Kopf der Tabelle mit `↑`; dort `↵`, `⇧←`, `⇧→` (Schritte von 8, langes Drücken ist eine Änderung); Reihenfolge am Ziehgriff mit `↑` und `↓`.
4. „Find in view“: Lupe, Suchfeld, `Esc` leert und schließt. `↵` und `↓` gehen in die Zeilen.
5. „All …“ wird erst mit der ersten Änderung angelegt, als Undo-Schritt „Edit view“. Damit nie zwei entstehen, folgt ihre Kennung aus Projekt und Typ (`firstViewId`). Zwei Fenster und auch zwei Rechner treffen so dasselbe Objekt. Test: „is made once, even if two windows change it at the same moment“.

**Texte, die in keinem Muster stehen** (nach 17.1): „Nothing found“ mit „No element contains “…” in the columns shown.“; „Created “…”.“ als Meldung, wenn der Filter ein neues Objekt sofort verbirgt; „Change filter“ (Knopf im Formular einer vorhandenen Marke); „Rename view“ (Titel und Knopf); „More“ (7.9, Regel 6); „Clear“ an der fehlerhaften Zelle steht in 17.6. Sätze zu fehlerhaften Werten nach dem Muster aus 11.3, etwa „This value is not a date.“. Nur vorgelesen: „Move ‹Spalte›“, „Resize ‹Spalte›“, „Unit: g“.

**Widerspruch zwischen Design und Texten:** Für eine Eingabe, die kein Datum ist, sagt `docs/design.md`, 8.3: „Enter a date like 2026-12-19 14:05.“ Die Texte aus AP4 sagen „Enter a date and time such as …“. An den Feldern steht der Satz aus dem Design; der andere erscheint nur zu einem Datum, das schon falsch in der Datei steht.

**Verhalten der Felder:**

- Die Einheit lässt sich hinter der Zahl mittippen („1.5 kg“); `↓` öffnet die Wahl der Einheit.
- Tausender werden mit Komma gezeigt (17.1). Wer „5,000“ tippt, bekommt 5, weil das Komma dort Dezimalzeichen ist. So steht es in 11.4 und 17.1; schön ist es nicht.
- Eine Mehrfachauswahl ist eine Änderung: Leertaste kreuzt an, `↵` oder `⇥` übernimmt. Bei mehr als zehn Einträgen hat die Liste ein Suchfeld, dort übernimmt `⇥`.
- Die Menge 1 eines Elements steht nicht in der Datei und bleibt in der Zelle leer, wie im Muster. Beim Sortieren und bei „is“ zählt sie als 1.

**Verhalten der Tabelle:**

- Leere Felder stehen beim Sortieren in beiden Richtungen am Ende. Auswahlwerte folgen der Reihenfolge des Schemas, Kennungen ihrer Nummer, Größen ihrem Wert über Einheiten hinweg.
- „is“ trifft bei mehreren Werten, wenn einer davon passt. Groß und klein ist egal. Ein Tag ohne Uhrzeit meint den ganzen Tag.
- Gruppiert wird nach allem außer Kennung, Titel, Zeitpunkt und langen Texten. Mehrere Werte sind zusammen eine Gruppe („Electronics, Mechanical“), damit jede Zeile einmal dasteht. Was keinen Wert hat, steht am Ende unter „None“. Welche Gruppen zu sind, merkt sich das Fenster, nicht die Ansicht.
- Ein langer Text wird in einer Fläche über der Zelle bearbeitet, mindestens fünf Zeilen hoch.
- Der Name eines Elements steht bei „Rename“ und „New view“ in einem Popover nach dem Muster 02.
- Ein Doppelklick auf den Rand misst die gezeichneten Zeilen, nicht alle 5.000; bei Etiketten zählen alle.
- `⇥` beim Anlegen legt an und geht im neuen Objekt weiter.
- Bei wenig Platz weichen zuerst die Marken, dann „Columns“, „Group“ und „Add filter“ in das Menü „More“.
- Im Kopf, auf einer Gruppe und in der letzten Zeile gilt `⌫` nicht.

**Verhalten des Baums:** Kopfzeile nur mit „New element“ (7.9, Regeln 2 und 4). Anfangs ist alles aufgeklappt. `⌘N` öffnet eine neue Zeile unter „Not placed“. Umgehängt wird ein Element, auch wenn mehrere ausgewählt sind. Aus der Einordnung lösen kann man ein Element im Baum nicht; 10.8 nennt keinen Weg.

## 7. Geänderte Tests und Dateien außerhalb der Tabelle

| Datei | Änderung |
| --- | --- |
| `packages/ui/src/window/workspace.tsx` | R2-1 aus dem Nachtrag |
| `packages/ui/src/window/window.test.tsx` | zwei neue Tests (R2-1, R2-3) und dafür die Angabe `uis` in `start`; kein vorhandener Test geändert |

Den Test „offers in its menu what the object with the focus allows …“ in `showcase.test.ts`, den die Leitung nannte, traf ich nicht; die Datei ist unverändert. An `packages/ui/src/styles.css` war nichts nötig: `table.css` bindet `fields.css` ein. `packages/ui/src/index.ts` gibt zusätzlich `fields/index.ts` weiter.

**Wächter-Test für feste Werte:** Er schlug vor Runde 2 bei `attributeFilter: ['aria-expanded']` an, der Angabe eines `MutationObserver` und keiner Farbe. Die neue Fassung lässt die Stelle durch; sie steht wieder so im Code.

Abweichungen von `docs/architecture/`: keine. Neue Abhängigkeiten: `@tanstack/react-table` 9.3.1 und `@tanstack/react-virtual` 3.15.4, wie im Auftrag. `pnpm install` meldet zu `react-table`, dass es Anleitungen für KI-Werkzeuge („skills“) mitbringt und auf Zustimmung wartet; ich habe sie nicht erteilt, die Installation läuft ohne.

## 8. Nicht geprüft

- Der Neustart mit echten Dateien (AP6b).
- Der Mac auf dem letzten Stand des Codes (Abschnitt 3).
- Mac und Windows sonst nur über die Läufe bei GitHub; Bilder von dort habe ich nicht gesehen.
- **Die Zahl „hidden“ in echten Tabellen.** Keine Spalte der Stufe zeigt eine Verknüpfung oder einen Verweis (`docs/design.md`, 10.1), deshalb kommt die Zahl heute in keiner Tabelle vor. Geprüft ist sie mit einem Probe-Feld. Auch im Baum hat sie nach 10.8 keinen Platz. Zu sehen ist sie im Inspector.
- Die Eingaben für „Ja oder Nein“, „Zahl“, „Datum“ und „Verweis“ mit eigenen Augen: In der Stufe gibt es kein solches Feld; sie sind nur in jsdom geprüft.
- Vorleseprogramme mit eigenen Ohren; geprüft sind Rollen, Namen und Zustände.
- Der Tooltip gekürzter Zellen erscheint nur unter dem Zeiger, nicht bei Fokus per Tastatur (8.11 verlangt beides). Mit `↵` sieht man den ganzen Wert.
- Die Objektauswahl ordnet nicht nach „zuletzt benutzt“ (8.9); das merkt sich noch niemand.
- Der Kontrastmodus: Regeln sind da, ein Bild davon habe ich nicht gemacht.

## 9. Für die Nachbarn

**AP8 (Inspector): Felder einbinden.** Alles aus `@platform/ui`.

    const fields = fieldsOf(graph, object.type);           // Reihenfolge nach 17.4, Beschreibung zuletzt
    const whole = useSessionState((state) => state.graph); // mit ausgeblendeten Modulen
    const fault = faultOf(whole, object, field);
    const value = valueAt(object, field.path);

    <FieldValue field={field} value={value} fault={fault} />

    <FieldInput
      field={field} value={value} fault={fault}
      errorId={sentence === undefined ? undefined : id}
      onProblem={setSentence}
      onCancel={close}
      onFinish={(by, next) => { … }}
    />

- `FieldInput` hat keinen Rahmen und keine Meldung; beides zeichnet die Zeile. Es nimmt den Fokus, sobald es erscheint, und öffnet eine Auswahl sofort.
- `onFinish(by)` ohne Wert heißt: nichts ändern. Sonst `session.execute('object.update', { id, patch: patchOf(object, field.path, next) }, [field.path])`; lehnt der Dienst ab, steht der Grund in `atFields[field.path]`, und das Feld bleibt stehen.
- `faultOf` immer mit dem ganzen Modell aufrufen. Mit `useGraph()` sähe ein Verweis auf ein ausgeblendetes Objekt falsch aus.
- „Total value“: `FieldInput` lässt `basis` stehen, wie es ist. Der Schalter schickt `{ …value, basis: 'total' }` oder den Wert ohne `basis` durch `patchOf`.
- Unbekannte Felder gibt `unknownFieldsOf(graph, object)`, nur zum Ansehen.
- Für Verknüpfungen: `<ObjectPicker open onOpenChange placeholder objects onPick>` um den Knopf, an dem die Auswahl hängt.
- Felder, die ein Modul einem fremden Typ hinzufügt (`extendTypes`), stehen im wirksamen Schema vor den eigenen. In dieser Stufe gibt es keine; ab v0.5 wäre das im Inspector die falsche Reihenfolge.

**Der Editor für Markdown** ersetzt nur `fields/markdown-editor.tsx`. Schnittstelle: `label`, `value`, `onEdit(value)`, `onCommit()` bei `⌘↵`, `onCancel()` bei `Esc`, `errorId`, `readOnly`. Er nimmt den Fokus selbst. Das Verlassen des Felds merkt, wer ihn einbindet.

**AP10 (Graph):** Die Auswahl ist `useSelection()`; wird im Graph etwas ausgewählt, wandern Tabelle und Baum mit und öffnen, was es verbirgt. „Delete“ mit der gemeinsamen Auswahl genügt: Tabelle und Baum tragen `objectArea('object.delete')`. Nach dem Löschen geht der Cursor in der Zeile weiter, die nachgerückt ist. Ein in der Tabelle angelegtes Element kommt über `element.create` ohne `parent`; dass der Graph es zeigt, prüft am besten der Test, der beide Zweige zusammen hat.

**AP11 (Kontextmenü, Palette):** Ein Rechtsklick wählt die Zeile unter dem Zeiger zuerst aus. Das Menü legt sich also um `ObjectTable` und `StructureTree` und liest `useSelection()`. Aktionen, solange die Ansicht aktiv ist: `object.new-element` (Elements, Structure), `object.new-requirement`, `object.new-note`, `edit.find` (Tabellen), `object.rename` (genau ein Objekt der Ansicht ausgewählt). In der Tabelle öffnet „Rename“ die Zelle des Titels. Steht der Fokus in der Tabelle, ist „Rename“ im Menü der Anwendung aus, weil `F2` dort die Zelle bearbeitet; im Kontextmenü ist es an.

**Tests in jsdom:** Ohne Layout zeichnet die Tabelle keine Zeile und jeder Klick trifft eine Grenze der Leisten. `object-table.test.tsx` zeigt in `beforeAll`, wie man beides behebt.

## 10. Stand

- 07:36 `6852883` Zweig, Bericht begonnen, Pakete. Fünf Rückfragen zum Design an die Leitung, beantwortet.
- 07:49 `2c2577b` Felder je Datentyp mit ihren Tests. Danach Runde 2 von AP7a geholt.
- 08:03 `5e61111` R2-1 und R2-3; Tabelle, Ansichten, fünf Seiten.
- 08:11 `d6a6e77` Tests der Tabelle, Strukturbaum.
- 08:20 `edb081f` Schaufenster und Messtest; erster voller Lauf auf drei Systemen.
- 08:35 `5fd78fd`, `b603b5c` eigene Durchsicht, volle Läufe, Bericht.
- `8db3c75` Messung mit dem ausgelieferten React. Als Nächstes: Prüfung durch einen anderen Agenten.
