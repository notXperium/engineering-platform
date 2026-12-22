# Bericht AP8 Inspector

| | |
| --- | --- |
| Zweig | `ap/v0.1a/08-inspector` |
| Geprüfter Commit | `ff84634`; danach nur dieser Bericht |
| Basis | `stufe-v0.1a` bei `7de0494`; hereingeholt bei `422f581` (AP10) und `79caebd` (AP7b) |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## Runde 1

Anlass: `ap08-pruefung.md`. Jeder Test unten scheiterte vor der Änderung; wo nicht, steht es dabei. Dateien wie in Abschnitt 2.

| Befund | Was geändert ist | Test |
| --- | --- | --- |
| 1 | Bei mehreren Objekten wird zusätzlich der ganze Schritt geprüft: die letzte Verknüpfung mit allen anderen zusammen. Die Regeln bleiben die des Kerns | `link-choices.test.ts`: „is offered to two objects exactly if the service accepts the step“ (sieben Paare, alle gemeinsamen Beziehungen, gegen den Stapel beim Dienst; vorher zwei rot) |
| 2 | Hat eine Auswahl einen Wert, der kein Eintrag ist, ist keiner markiert; `↵` schließt ohne Änderung. Das gilt auch für einen fehlerhaften Wert. Die Stelle ist `components/select.tsx` | `inspector.test.tsx`: „are not changed by opening a field and closing it with Enter“ (alle elf Felder des Elements und der Fall des Prüf-Agenten) |
| 3 | nur Test; der Code stimmte | `inspector.test.tsx`: „are offered neither by the plus nor by "Link to"“. Die Gegenproben 3 und 4 des Prüf-Agenten scheitern jetzt |
| 4 | `extension-api`, Einstieg `ui`: drei freiwillige Beiträge `links`, `states`, `suggestions`. Reihenfolge, Gruppen ohne Verknüpfung, Rolle, „Not placed“ und „Incomplete“ stehen jetzt bei `architecture`, `requirements`, `kernel` | `boundaries.test.ts`: „names no module, none of its relations, rules, types and fields“ (vorher 20 Fundstellen) |
| 5 | Je Suche wird jede Abfrage nur einmal gestellt | `link-choices-speed.test.ts`; Werte unten |
| 6 | Der Fokus geht zur nächsten Zeile, sonst zum Kopf der Gruppe, sonst des Abschnitts | „leave the focus at the next row when one is deleted, then at the head“ |
| 7 | Trägt die Zeile etwas, das `link.create` nicht schreiben kann, wird nach späteren Schritten abgelehnt: „Can’t undo: there are newer changes. Undo them first.“ | „with something in the file that nobody could write again are not brought back halfway“ |
| 8 | Auch das Lesen von Markdown geht jetzt über `markdown-editor.tsx` | `boundaries.test.ts`: „is made in one place only, and only there CodeMirror is used“ |
| 9 | `types` eines Abschnitts ist freiwillig; `kernel` nennt keine, `NotesSection` fragt das Schema | „are there for a type that nobody has thought of yet“ |
| 11 | Der Text wird je Tastendruck einmal zur Zeichenkette. Einmal bleibt nötig, weil die Schnittstelle den Text weitergibt | kein eigener Test; Verhalten wie zuvor |
| 12 | `fields.css` steht in Abschnitt 6; der Test prüft wieder die Art `refusal` | `field-input.test.tsx`: „gives the reason along …“ |
| `⇥`, gefunden von AP11 | `⇥` und `⇧⇥` in einer Zelle mit unverändertem Wert verließen die Tabelle. `field-input.tsx` hält den Sprung des Browsers jetzt an; wohin es geht, sagt Tabelle, Baum oder Inspector. Ein abgelehnter Wert hält `⇥` damit auch in der Zelle im Feld (8.3), wie schon im Inspector | neu `e2e/field-keys.test.ts`: vier Fälle in der Tabelle (vorher rot), vier im Inspector (vorher schon grün: Er hielt den Sprung selbst an und braucht nichts anderes) |
| Frage 1 | „Part of“ hängt um, „None“ löst; der Befehl kommt von `architecture` | Gruppe „"Part of" (11.5)“; mit echtem Befehl `e2e/inspector.test.ts`: „puts elements somewhere else …“ |
| Frage 2 | Textfeld mit Vorschlägen (`fields/suggestion-list.tsx`) | `field-input.test.tsx`: Gruppe „a free text with suggestions“; `e2e/inspector.test.ts`: „suggests words for the label and the role, also in the table“ |
| Frage 3 | eine Bedingung in `state/app.ts` | `window.test.tsx`: „leave the selection alone if what is selected was changed as well“ |

**Nach AP10** (Stufen-Zweig mit `422f581` hereingeholt, keine Konflikte):

| Punkt | Was geändert ist | Test |
| --- | --- | --- |
| a | `use-fallback-action.ts` ist weg; „Link to“ meldet sich mit `use-standing-action.ts` von AP10 an | „is there for the keys and the menu, but a view that has its own goes first“ |
| b | Neu `packages/ui/src/delete/delete-links.ts`: Das Kreuz und „Delete“ auf Verknüpfungen rufen dieselbe Funktion. Meldung: „Deleted the link to “Tangara”.“, ohne Blickrichtung „Deleted the link between “…” and “…”.“ Mehrere Verknüpfungen kommen nach späteren Schritten in einem Schritt zurück | `delete/delete-links.test.ts` (fünf Tests); `e2e/inspector.test.ts`: „delete a selected link and name what it linked“ |
| c, Befund 10 | `⌫` und `⌦` auf jedem Halt der Leiste, mit angemeldetem „Delete“: kein Dialog, keine Änderung. Gegenprobe: Meldet die Leiste `objectArea('object.delete')` an, scheitert der Test | „do not come with their plain keys: Backspace means no object in here“ |
| d | „Delete“ (mit Rückfrage) und „Show in graph“ unter „More actions“ gegen die echten Aktionen | derselbe Test und „show the object in the graph“ |
| 3 | Zuletzt Gewähltes aus dem Inspector steht im Graph oben, ohne Angabe von AP10. „None“ heißt und wirkt gleich. „Part of“ nutzt jetzt `graphCommands.move` von AP10 statt eines zweiten `element.move` | „share with the graph what was chosen last and what "None" means“ |

Dafür geänderte Tests von AP10:

| Datei | Alt | Neu | Grund |
| --- | --- | --- | --- |
| `e2e/graph-actions.test.ts`, „takes a single link with one key …“ | „Deleted the link.“ | „Deleted the link between “ESP32 firmware” and “SAMD21 firmware”.“ | Punkt b |
| dort, „takes back nothing when something newer …“ | eine Verknüpfung kommt nicht zurück | Verknüpfung: „brings a link back alone …“; die Ablehnung prüft jetzt ein gelöschtes Objekt („takes back nothing of an object …“) | Punkt b |
| `e2e/graph.test.ts`, „takes an element out of the structure with "None" …“ | nach dem Lösen steht EL-001 oben | zuletzt Gewähltes steht oben, „None“ fehlt | 8.9 |

**Nach AP7b** (Stufen-Zweig mit `79caebd` hereingeholt; Konflikte in `field-input.tsx` und `texts/src/index.ts`, beide Seiten behalten):

| Punkt | Stand | Test in `inspector.test.tsx`, Gruppe „leaving the project while something is edited“ |
| --- | --- | --- |
| Abgelehnter Wert hält das Projekt offen und bekommt den Fokus | galt schon, auch für „Label“ und „Role“ mit Vorschlägen: Der Inspector nutzt `FieldInput` | „stops at a value that was refused, until it is given up“, „stops at the end of an interface and at a long text as well“ |
| Editor für Markdown | Das Merkmal steht am Rahmen, den AP7b in `field-input.tsx` vorgesehen hat | derselbe Test |
| Abgelehnte Notiz | Das Feld trägt jetzt `data-refused-input` | „stops at a note that was refused“, vorher rot |
| Begonnene, nicht abgelehnte Notiz | Sie ging mit dem Projekt still verloren. Dieser Rechner merkt sie sich jetzt (`local.set`), beim Verlassen des Felds | „keeps a note that was only begun for the next time“, vorher rot |
| Gültige Eingabe in Wert, Titel, langem Text | wird übernommen | „takes over what was typed …“ |
| Fehlerhafter Wert aus der Datei | hält nichts auf, auch nicht geöffnet | „is not held up by a value that is faulty in the file …“ |

**Suche nach Zielen**, 5.000 Objekte, 15.000 Verknüpfungen, Last 1,8, langsamste Beziehung je Zeile, Ausgabe des Tests:

    1 objects: slowest depends-on.in 13 ms, the menu of all relations 9 ms
    50 objects: slowest relates-to.out 158 ms, the menu of all relations 14 ms
    100 objects: slowest depends-on.in 318 ms, the menu of all relations 12 ms
    1000 objects: slowest relates-to.out 2805 ms, the menu of all relations 52 ms

Die Grenze steigt deshalb von 50 auf 100 Objekte. Die Zeile mit 1.000 habe ich einmal gemessen; im Test stehen 1, 50 und 100.

**Was sich dadurch mit ändert:** Ein Abschnitt, der seinen letzten Eintrag verliert, bleibt offen, solange der Nutzer das Objekt ansieht. Eine Änderung von „Part of“ an mehreren Objekten heißt im Undo „Edit 2 elements“. Für `docs/architecture/03-module.md`, Abschnitt 3: `ModuleUi` hat drei Einträge mehr, und `types` ist an `InspectorSection` freiwillig.

**Zur Kenntnis:** In der Objektauswahl ist beim Öffnen der erste Eintrag markiert, bei „Part of“ also „None“. `↵` ohne Tippen löst das Element aus der Einordnung. So ist der Baustein aus AP9 gebaut; ein Undo holt es zurück.

## 1. Ergebnis

Der Inspector zeigt und ändert jedes Objekt der Stufe, eine ausgewählte Verknüpfung und mehrere Objekte; der Editor für Markdown läuft unter der unveränderten Inhaltsrichtlinie. Punkt 1 ist auch mit dem echten Dienst und einem echten Neustart geprüft.

## 2. Abnahmepunkte

Dateien ohne Pfad liegen in `packages/ui/src/inspector/`, `e2e/` ist `apps/desktop/e2e/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jedes Feld jedes Typs ändern, steht nach einem Neustart so da | `inspector.test.tsx`: „can each be changed in one step, and are the same after the project was closed“ (Element, Funktion, Schnittstelle, Anforderung, Notiz), „are emptied, each with its data type“; mit echtem Dienst und Neustart `e2e/inspector-restart.test.ts` | erfüllt |
| 2 | Eine Änderung ist ein Undo-Schritt | derselbe Test (Revision steigt um 1, ein Undo stellt den alten Wert her); für mehrere Objekte „take a change all at once, as one step“ | erfüllt |
| 3 | Unerlaubtes nicht angeboten; Ablehnung am Feld | `link-choices.test.ts`; `inspector.test.tsx`: „are made with the plus, which offers only what is allowed“, „show at the field why a value was refused, by the window or by the service“, „says at the title why it was refused …“ | erfüllt |
| 4 | Neues Feld im Schema ohne Code | `inspector.test.tsx`: „that only the schema knows appear and can be changed“ (vier Probe-Felder) | erfüllt |
| 5 | Fehlerhaftes Feld mit Wortlaut, ersetzen, leeren | `inspector.test.tsx`: Gruppe „a value that does not fit in the file“, auch am Titel, an `variants` und am Ende einer Schnittstelle | erfüllt |
| I6 | Bilder hell und dunkel, Maße | `e2e/inspector.test.ts`: Gruppe „the inspector looks like the pattern“; Bilder `inspector-*-light.png` und `-dark.png` in `apps/desktop/dist/pictures/` | erfüllt, Bilder selbst angesehen |
| I7 | Auswahl bietet genau die erlaubten Ziele | `link-choices.test.ts`: „has the types of the table“ (jede Beziehung gegen die Tabelle aus `01-datenschema.md`, 8), „is offered exactly if the service accepts it“ (sieben Objekte, alle Beziehungen, jedes Objekt des Beispielprojekts per Vorschau beim Dienst) | erfüllt |
| I8 | Tastatur; keine verlorene Eingabe | `inspector.test.tsx`: Gruppen „the keyboard alone“ und „what was typed is not lost“; `e2e/inspector.test.ts`: Gruppe „the inspector with real keys“ | erfüllt |
| I9 | Änderung von anderswo; Feld in Arbeit bleibt | `inspector.test.tsx`: Gruppe „a change from elsewhere“ (Befehl, Undo, `session.reloaded`, nur geöffnetes Feld) | erfüllt |
| I10 | Editor hält die Inhaltsrichtlinie ein, Aussehen aus Tokens | `e2e/inspector.test.ts`: „brings no style block along, and takes its looks from the tokens“; nach jedem Test der Datei `complaints` leer; Wächter-Test grün | erfüllt |
| N3 | „0,500“ ist 0,5 | `value-text.test.ts`: „is read from …: thousands never begin with a zero“ | erfüllt |
| N4 | Meldung nennt das Objekt | `field-input.test.tsx`: „gives the reason along if the text does not fit“; `object-table.test.tsx`: „and what does not fit is told“; `inspector.test.tsx`: „and if it does not fit, a message names the field and the object“ | erfüllt |

## 3. Prüfbefehle

**Runde 1,** auf Commit `ff84634`:

| Befehl | Ergebnis |
| --- | --- |
| `pnpm check` | alle acht Schritte ok |
| `pnpm test` | 4.886 von 4.887 Tests bestanden, Last 12 bis 17. Rot: „fails for every single broken rule“ in `tools/checks/check.test.ts`, Zeitgrenze von 180 s. Danach allein: beide Tests der Datei grün (78 s) |
| Prüfwerkzeug für das Beispielprojekt, Schutzvorrichtungen | in diesem Lauf nicht gelaufen, weil `pnpm test` vorher endete; auf `3d6710e` sauber (4.796 Tests, dazu 52), auf `ff84634` über den Lauf bei GitHub |
| `pnpm app:build`, `pnpm app:self-test` | SELF-TEST-OK |
| `pnpm test:app` | 217 von 219 bestanden, Last bis 17. Rot: zwei Messungen in `graph-speed.test.ts`. Danach allein, bei Last 6: alle vier grün |
| GitHub, Lauf 51098065199 | Linux und Windows grün; der Mac-Auftrag wurde ohne Rechner abgebrochen. Der Lauf auf dem letzten Commit steht in der Abschlussmeldung |

**Runde 0:**

Ausgeführt auf Commit `d3d5d4a`. `pnpm test:app` lief kurz vor dem Commit auf demselben Stand des Programms; danach änderte sich nur noch ein Suchausdruck in `object-table.test.tsx`.

    $ pnpm check
    ok     types (test) (46.6 s)
    ok     lint (80.0 s)      (alle acht Schritte ok)

    $ pnpm test
     Test Files  129 passed (129)
          Tests  4621 passed (4621)
    passed: 52, failed: 0

    $ pnpm app:build && pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"

    $ pnpm test:app
     Test Files  10 passed (10)
          Tests  90 passed (90)

Ein voller Testlauf davor (`1888093`, Last bis 30) endete rot: „shows a faulty value …“ war ein echter Fehler im Test (Abschnitt 6), `tools/checks/check.test.ts` lief in seine Zeitgrenze. Im zweiten Lauf, bei Last um 13, war beides grün. Der Messtest der Tabelle war in jedem Lauf grün.

Bei GitHub: Linux auf `d3d5d4a` grün (Lauf 51055729481). Die Läufe zu `9553282` und `1888093` waren wegen desselben Tests rot. Mac und Windows stehen in der Abschlussmeldung.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/inspector/` | `object-inspector.tsx`, `link-inspector.tsx`, `many-inspector.tsx` (die drei Fälle), `property-row.tsx` und `use-editing.ts` (Zeile eines Felds), `link-choices.ts` (welche Verknüpfungen, welche Ziele), `links-section.tsx`, `link-rows.tsx`, `add-link.tsx`, `link-to.tsx`, `notes-section.tsx`, `markdown-text.tsx` (Markdown gelesen), `memory.ts` (offene Abschnitte, begonnene Notizen) |
| `packages/ui/src/fields/markdown-editor.tsx` | Editor mit CodeMirror hinter der Schnittstelle von AP9 |
| `packages/ui/src/fields/object-picker.tsx` | zuletzt Gewähltes zuerst; das führt der Baustein selbst, seine Angaben sind unverändert |
| `packages/modules/kernel/src/ui/notes-section.tsx`, `requirements/src/ui/satisfied-requirements.tsx` | die zwei Abschnitte der Module |
| `packages/texts/src/inspector.ts` | Texte |

**Editor und Inhaltsrichtlinie.** CodeMirror bringt Grundregeln mit. In eine Seite mit `<head>` schreibt es sie als `<style>`-Block; wo es kein `<head>` gibt (vorgesehen für ein Shadow DOM), übergibt es sie als Stylesheet-Objekt (`adoptedStyleSheets`), das die Richtlinie erlaubt. Es entscheidet das einmal je Seite, beim ersten Editor. `withoutStyleBlock` in `markdown-editor.tsx` verbirgt `document.head` genau für diesen einen Aufruf. Die Richtlinie ist unverändert. Ergebnis am Schaufenster: `showcase.complaints` leer, kein `<style>` im Dokument. Ein echtes Shadow DOM ginge auch; dann fänden aber `isTextField`, „Undo“ im Menü und `aria-describedby` den Editor nicht. Der Weg hängt an einer Eigenheit von `style-mod`; ändert sie sich, scheitert der Test zu I10.

**Undo im Editor:** Solange er den Fokus hat, meldet er `edit.undo` und `edit.redo` selbst an, weil der Browser seine Schritte nicht kennt.

**So trägt ein Modul einen Abschnitt bei:** ein Eintrag unter `inspector` in seiner Oberflächen-Seite, mit `id`, `title`, `order`, `types` und `content`. Zwei fertige Inhalte gibt `@platform/ui` heraus:

    <LinkedObjectsSection object={object} relation="satisfies" direction="out" detail="status" />
    <NotesSection object={object} relation="concerns" create={(text, about) => ({ name, input })} />

Titel, Zahl, Auf- und Zuklappen kommen von selbst. Die Verknüpfungen, die ein solcher Abschnitt zeigt, verschwinden aus „Links“, weil er sie dort abmeldet; ist das Modul ausgeblendet, fehlt der Abschnitt, und „Links“ zeigt „2 hidden“.

**So nutzt das Kontextmenü (AP11) „Link to“:** `<LinkTo objects open onOpenChange items isMenuOpen onMenuOpenChange>` aus `@platform/ui` um einen Knopf. Mit `open` fragt es zuerst nach der Beziehung, dann nach dem Objekt, und verknüpft (mehrere Objekte in einem Schritt). `items` ist das gewöhnliche Menü desselben Knopfs. Ohne eigenen Knopf genügt `app.actions.run('object.link-to')`: Der Inspector meldet die Aktion als Letzter in der Reihe an, eine Ansicht mit eigenem „Link to“ (AP10) geht immer vor. Ist die rechte Leiste zugeklappt, gibt es die Aktion aus dem Inspector nicht.

## 5. Entscheidungen und Abgeleitetes

**Texte, die in keinem Muster stehen** (nach 17.1 und 17.6):

- „Deleted the link to “Tangara”.“ mit „Undo“ nach dem Kreuz (15.3: „eine Verknüpfung: kein Dialog; danach eine Meldung“). „Undo“ nimmt den Schritt zurück; geschah danach anderes, legt es dieselbe Verknüpfung wieder an (15.5, Regel 5).
- Platzhalter der Objektauswahl je Beziehung und Richtung: „Elements and functions that can satisfy this requirement“, „Elements that this interface can connect“ und so weiter. Das Beispiel in 8.9 nennt nur Elemente; erlaubt sind auch Funktionen.
- Undo-Texte: „Edit 3 elements“ (steht in 17.6 als Beispiel), „Create 3 links“ (wie „Delete 3 links“). „3 links selected“, wenn im Graph mehrere Linien ausgewählt sind.
- Nur vorgelesen: „ESP32 module: Port, Role“ am Aufklappen einer Zeile.

**Verhalten:**

- Kennung und Titel stehen nur im Kopf, wie in Skizze 3, und als Zeile nur, wenn etwas mit ihnen nicht stimmt. Unbekannte Felder und fehlerhafte Teile ohne Feld (etwa `variants`) stehen am Ende, damit „Show“ an ihrem Befund etwas zeigt.
- Lange einzeilige Werte brechen um, wie `.prop__value` im Muster. Das Zeichen „Bearbeiten“ liegt über dem Zeilenende, damit der Wert die ganze Breite hat.
- Der Wortlaut eines fehlerhaften Werts steht mit seinen Anführungszeichen da (`"two"`), wie im Muster. Die Zelle der Tabelle zeigt ihn ohne.
- „Clear“ fehlt bei Pflichtfeldern: Der Dienst würde es ablehnen.
- „Total value“ wirkt sofort und lässt eine getippte Zahl stehen; ohne Wert geht der Schalter mit der ersten Zahl mit. `⇥` führt von der Zahl auf den Schalter.
- `⇥` mit einem Wert, der nicht passt, bleibt im Feld.
- „Not placed“ und „Incomplete“ kommen aus den Befunden der Module; die Regel steht nicht noch einmal in `ui`.
- Die Zahl im Kopf von „Links“ zählt ausgeblendete Verknüpfungen mit. An der Gruppe eines ausgeblendeten Moduls fehlt das Pluszeichen, wie im Muster.
- Ein geöffneter leerer Abschnitt ist beim nächsten leeren Objekt wieder zu.
- Port und Role klappen auch per Tastatur auf: Die Zeile ist ein eigener Halt für `⇥`.
- Eine begonnene Notiz bleibt am Objekt, bis der Nutzer sie anlegt oder verwirft, auch über das Schließen des Projekts hinweg; das Feld zeigt dann ihre erste Zeile. Angelegt wird sie nie von selbst, weil es dafür „Add note“ gibt.
- Verweise in Markdown öffnen im Browser, nur `http` und `https`. HTML wird als Text gezeigt.
- „Link to“ lässt Beziehungen ausgeblendeter Module weg; was gerade kein Ziel hat, ist aus.
- „Link to“ für mehr als 100 Objekte zugleich ist aus; Messwerte unter „Runde 1“.
- „Open“ fehlt unter „More actions“, weil das Objekt schon offen ist.
- Das Menü zeigt bei „Rename“ `F2`. Im Inspector wirkt die Taste nach L-35 nicht.

## 6. Geänderte Tests und Dateien außerhalb des Inspectors

| Datei | Änderung |
| --- | --- |
| `fields/field-input.tsx`, `table/table-grid.tsx`, `table-row.tsx`, `structure-tree.tsx` | N4, von der Leitung am 22.12.2026 freigegeben: der Name des Objekts wird mitgegeben |
| `fields/field-input.test.tsx` | N4: alt „Can’t change “Sample”: enter a whole number.“, neu „Can’t change “Sample” of “Mainboard”: enter a whole number.“; ohne Namen gilt der alte Satz, auch geprüft. Der Test zum Markdown-Feld verlangte ein `TEXTAREA`; jetzt fragt er nach einem mehrzeiligen Textfeld (`aria-multiline`), weil der Baustein nach Auftrag ein Editor ist |
| `table/object-table.test.tsx` | N4: alt „Can’t change “Quantity”: enter a whole number of 1 or more.“, neu „Can’t change “Quantity” of “Mainboard”: …“ (zwei Stellen). „shows a faulty value …“ sucht Satz und „Clear“ jetzt in der Tabelle: Der Test nahm an, dass der Inspector leer ist; jetzt steht beides auch dort |
| `fields/fields.css` | die Regeln des Editors; `field-sizing` entfiel mit dem alten Feld |
| `texts/src/commands.ts` | zwei vorhandene Texte kennen zusätzlich eine Anzahl |
| `packages/ui/package.json`, `pnpm-lock.yaml` | die fünf erlaubten Pakete |

Zur Kürzung langer Namen in Meldungen (Freigabe zu N4): Im Code gibt es sie nirgends, Meldungen brechen um (4.3, Regel 6). Ich habe sie deshalb nicht eingeführt.

Abweichungen von `docs/architecture/`: keine. Für `07-pakete.md`, von der Leitung einzutragen: Mit den fünf Paketen kommen mittelbar auch `@codemirror/autocomplete`, `lang-css`, `lang-html`, `lang-javascript`, `lint`, `streamparser` und `@lezer/lr`, `css`, `html`, `javascript` sowie `@marijn/find-cluster-break`. Alle MIT, alle mit Lizenztext. Die Parser für HTML, CSS und JavaScript landen nicht im gebauten Fenster.

## 7. Gegenproben

Code verändert, Test scheitert, Code zurück:

| Verändert | Scheitert |
| --- | --- |
| Auswahl bietet auch Unerlaubtes an | 9 Tests, darunter „is offered exactly if the service accepts it“ |
| Das Feld folgt dem neuen Wert, statt den Stand beim Öffnen zu behalten | „is not undone by a field that was only opened“ |
| Beim Wechsel des Objekts wird nicht gespeichert | alle fünf Tests der Gruppe „what was typed is not lost“, die das prüfen |
| „Links“ zeigt auch, was ein Abschnitt eines Moduls zeigt | 4 Tests |
| Der Fokus kommt nach der Objektauswahl nicht zurück | „are made with the plus …“ |
| CodeMirror darf seinen `<style>`-Block anlegen | „brings no style block along …“ |
| Der zweite Klick eines Doppelklicks trifft, was darunter liegt | „opens the other object with a double click …“ |

## 8. Offen und Fragen an die Leitung

Die Fragen 1 bis 3 der Runde 0 („Part of“, Vorschläge, Undo) sind entschieden und gebaut, siehe „Runde 1“.

1. Ein abgelehnter Wert, dessen Grund schon am Feld steht, ist nach dem Wechsel des Objekts ohne weitere Meldung weg. So hat es AP9 festgelegt; der Inspector hält es ebenso.

## 9. Nicht geprüft

- Mac und Windows nur über die Läufe bei GitHub; Bilder von dort habe ich nicht gesehen.
- Vorleseprogramme mit eigenen Ohren; geprüft sind Rollen, Namen und Zustände.
- Eingaben für Zeichen, die aus mehreren Tasten entstehen (etwa Japanisch), im Editor.
- Der Kontrastmodus. Die kleinste Breite der Leiste (280) habe ich angesehen, ohne eigenen Test.
- Ein Verweis in Markdown bis in den Browser des Systems; geprüft sind Adresse und Ziel.
- Das Beenden der Anwendung aus einem Feld des Inspectors; geprüft ist das Schließen des Projekts, das denselben Weg nimmt (`state/leaving.ts`).

## 10. Stand

- 11:28 Zweig angelegt, Unterlagen gelesen, Bericht begonnen (`a5f93bf`).
- 11:33 Probe am Schaufenster: CodeMirror ohne `<style>`-Block, keine Beschwerde.
- 11:45 `9553282` alle Teile des Inspectors, Editor, N3 und N4.
- 12:02 `1888093` Tests in jsdom, am Schaufenster und mit echtem Neustart.
- 12:19 `d3d5d4a` voller Lauf am Schaufenster sauber (90 Tests), Bilder angesehen.
- 12:26 voller Testlauf sauber, Gegenproben, Bericht vollständig.
- 13:30 `39d643b` Runde 1, alles ohne AP10 und AP7b.
- 14:04 `6ebedc4`, 14:25 `3d6710e` AP10 hereingeholt, Punkte „Nach AP10“.
- 14:37 `6db14c1` Befund von AP11 zu `⇥`; 14:52 `1e8b901` Höhe eines Felds mit Etiketten hing am Zeiger, aufgefallen im Lauf bei GitHub.
- 15:37 `ff84634` AP7b hereingeholt, Punkte „Nach AP7b“; danach der volle Durchlauf.
