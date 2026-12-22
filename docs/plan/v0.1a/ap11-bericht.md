# Bericht AP11 Suche, Befehlspalette, Kontextmenü

| | |
| --- | --- |
| Zweig | `ap/v0.1a/11-suche` |
| Geprüfter Commit | `f26728a` |
| Basis | `stufe-v0.1a` bei `72fb963` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Palette, Suche, Kontextmenü, „Copy key“ und die Tabelle der Kürzel sind gebaut und auf Linux geprüft. Offen ist, was auf AP8 und AP7b wartet: „Link to“ außerhalb des Graphen, das Kontextmenü an einem Objekt-Verweis im Inspector, die Kürzel im Inspector, `⌘,` und `⌘O`.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Suche nach Kürzel, Titel, Beschreibung, Notiztext; führt zum Objekt | `packages/ui/src/palette/command-palette.test.tsx`: „finds an object by its key / title / description and opens it“, „finds a note by its text“; echter Dienst: siehe S8 | erfüllt |
| 2 | Jeder Bereich, das Anlegen jedes Typs, Undo und Redo ohne Maus | `apps/desktop/e2e/palette.test.ts`, Gruppe „without a mouse“ | erfüllt |
| 3 | Kontextmenü in Graph, Tabelle und Baum mit denselben Aktionen | `apps/desktop/e2e/context-menu.test.ts`, Gruppen „has the same entries everywhere“ und „does the same everywhere“ | erfüllt |
| S4 | Bilder und Maße | `palette.test.ts`: „looks like the pattern“ (Bilder, Maße, Farben); `context-menu.test.ts`: „looks like the pattern, in a table and in the graph, light and dark“. Zehn Bilder `palette*.png` und `context-menu-*.png` in `dist/pictures/`, von mir angesehen und mit dem Muster verglichen | erfüllt |
| S5 | Je Typ dieselben Einträge, Reihenfolge, Zustand | `context-menu.test.ts`: „for a element / function / interface / requirement“, „for a note…“, „for several objects…“ | teilweise: „Link to“ ist außerhalb des Graphen aus, bis AP8 da ist |
| S6 | Jeder Eintrag des Menüs in der Palette, tut dasselbe, keiner nur dort | `command-palette.test.tsx`, Gruppe „the menu of the application (S6)“ | erfüllt, sieben Einträge des Betriebssystems ausgenommen (siehe unten) |
| S7 | Inhaltsrichtlinie, Tokens, Kapselung | `palette.test.ts` und `context-menu.test.ts` prüfen nach jedem Test `complaints`; `tools/checks/fixed-values.test.ts`; nur `palette/command-list.tsx` bindet `cmdk` ein | erfüllt |
| S8 | Suche am echten Dienst | `apps/desktop/e2e/search-real.test.ts`: „finds by a key / a title / a description / the text of a note, and Enter leads to the object“, „leaves out the objects of a hidden module…“ | erfüllt |
| S9 | „Copy key“ | `search-real.test.ts`: „"Copy key" puts exactly the key into the clipboard, and nothing else gets there“; Gegenproben: `src/shared/shell-messages.test.ts` (16 abgewiesene Formen), `src/main/shell.test.ts` | erfüllt |
| S10 | Tabelle der Kürzel | `apps/desktop/e2e/shortcuts.test.ts`, Abschnitt 11 | teilweise: sechs Zeilen warten auf AP8 und AP7b |

**S6, ausgenommen am Mac** (mit der Leitung am 22.12.2026 geklärt): Services, Hide, Hide Others, Show All, Minimize, Zoom, Bring All to Front. Diese sieben Einträge führt nur das Betriebssystem aus (`docs/design.md`, 2.7); das Fenster hat keinen Weg dorthin, und der Kanal der Schale bekommt dafür keinen. Der Test zählt genau diese sieben auf. Unter Windows fehlt nichts.

## 3. Prüfbefehle

Folgt mit dem letzten Stand.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/palette/command-palette.tsx` | die Palette: Öffnen, Schließen, Gruppen, was `↵` und `⌘↵` tun |
| `palette/command-list.tsx` | die Liste; einzige Stelle mit `cmdk`. Eine andere Liste ersetzt nur diese Datei |
| `palette/palette-entries.ts` | „Go to“, „Create“, „Commands“ und die Suche darin. „Commands“ entsteht aus derselben Beschreibung wie das Menü (`appMenus`) |
| `palette/search.ts` | Suche über `session.search`, die jüngste Antwort gilt; Angabe rechts; Ausschnitt aus der Beschreibung |
| `palette/focus-memory.ts` | der Fokus davor: Maßstab für die Einträge, und wohin er zurückgeht |
| `context-menu/object-menu.tsx` | `ObjectMenu`: legt sich um eine Ansicht und fragt sie nur, wo ein Objekt liegt |
| `context-menu/own-entries.ts` | `useObjectMenu`: hier meldet eine Ansicht ihre Einträge an |
| `actions/object-actions.tsx`, `actions/new-object.tsx` | „Open“, „Show in graph“ für einen Treffer, „Copy key“; „New …“ von überall |
| `packages/texts/src/palette.ts` | die Texte |
| `apps/desktop` | die Nachricht `copy-key`: geprüft mit `parseKey` aus dem Kern, also mit derselben Form wie überall |

Öffentlich aus `@platform/ui` neu: `useObjectMenu`, `OwnEntries`. Die Schnittstelle `Shell` hat neu `copyKey(key)`.

### Dateien außerhalb der Tabelle

| Datei | Änderung |
| --- | --- |
| `packages/ui/src/table/object-table.tsx` | erlaubt am 22.12.2026: die Zeile `useNewObjectWanted(…)`, mit der die Tabelle die Bitte „New …“ annimmt. Test: `palette.test.ts`, „makes an object of every type, from a view that shows none of them“; `⌘N`: `shortcuts.test.ts`, „Neues Element“ |
| `packages/modules/requirements/src/ui/requirements-table.tsx` | erlaubt am 22.12.2026: „Derive requirement“. Test: `context-menu.test.ts`, „"Derive requirement" stands below…“ |
| `packages/ui/src/state/shell.ts`, `apps/desktop/src/renderer/shell.ts` | je ein Eintrag für „Copy key“. Die Tabelle nennt nur `main`, `shared` und `preload`; ohne diese zwei Stellen erreicht die Nachricht den Kanal nicht. `preload` brauchte keine Änderung |
| `packages/ui/src/styles.css`, `index.ts`, `packages/texts/src/index.ts` | je eine Zeile zum Einbinden |

### Geänderte Tests

- `packages/ui/src/window/window.test.tsx`, „switches off everything in the menu that needs one“: Die Liste der ohne Projekt eingeschalteten Einträge nennt jetzt auch `go.search`. Bis AP11 hatte es niemand angemeldet; nach 14.4 gilt `⌘K` überall.
- `window.test.tsx`, `object-table.test.tsx`, `field-input.test.tsx`: Die nachgebaute Schale hat `copyKey`. Keine Erwartung geändert.

## 5. Entscheidungen

**Abgeleitet, weil Design oder Auftrag nichts Genaues sagen.** Der Nutzer sieht es:

- **Ausschnitt aus der Beschreibung.** 8.19 verlangt, dass der gefundene Teil hervorgehoben ist. Liegt er nur in der Beschreibung, stünde im Treffer nichts davon. Deshalb folgt dem Titel dann zurückgenommen die Zeile der Beschreibung mit der hervorgehobenen Stelle.
- **Passende Befehle stehen über den Objekten** (8.19 wörtlich: „darüber“), auch die Ansichten und „New …“, unter „Commands“, höchstens fünf wie in jeder Gruppe. Zuerst, was genau so heißt, dann was so beginnt.
- Bei „Undo: Rename element“ wird nur „Undo“ durchsucht. Sonst nähme `rename`, `↵` einen Schritt zurück, wenn „Rename“ gerade aus ist.
- Einträge aus Untermenüs heißen „Theme: Dark“ und „Interface size: 110 %“; „Dark“ allein sagte nichts. Am Mac heißt „Beenden“ hier „Quit Platform“.
- Was an ist („Navigation“, „Theme: Dark“), trägt statt seines Symbols den Haken. Befehle ohne eigenes Symbol tragen `enter`, laut 6.2 „Ausführen in der Befehlspalette“.
- Das Kürzel eines Bereichs steht an der Ansicht, die es gerade öffnet (der zuletzt benutzten), im Muster an „System graph“.
- Ohne offenes Projekt stehen nur die „Commands“ da: Ansichten und etwas zum Anlegen gibt es dann nicht.
- Ein nicht eingeordnetes Element zeigt rechts „Not placed“. Bei Funktionen und Schnittstellen steht rechts nichts, wie im Muster.
- `⌘↵` auf einer Notiz tut nichts, weil der Graph keine Notizen zeigt.
- `↵` vor der Antwort des Dienstes wartet auf sie und öffnet dann den ersten Treffer, nie einen aus der Liste davor.
- Die Palette liegt `space.8` unter der oberen Leiste. Ohne Treffer hat sie keine Fußzeile, wie im Muster.
- Im Kontextmenü: Auf einer freien Fläche, im Kopf der Tabelle und in einem Eingabefeld geht keines auf. „Open“ aus dem Kontextmenü einer Ansicht wechselt die Ansicht nie, denn das Objekt ist dort zu sehen. „Show in graph“ ist bei mehreren nur an, wenn der Graph alle zeigen kann; die Aktion im Menü nimmt weiter, was geht. Auch eine Linie im Graph hat dieses Menü.
- In Prüfleiste und Inspector geht „Rename“ nur, wenn die aktive Ansicht das Objekt zeigt: Dort wird der Titel zum Eingabefeld.
- „Collapse“ und „Expand“ tragen die Symbole `collapse` und `expand`.
- „Derive requirement“ legt die neue Anforderung mit dem Titel „New requirement“ an und öffnet ihn zum Überschreiben. Der Titel ist abgeleitet aus „New view“ und „New interface“ (17.2). Das Ableiten ist ein Undo-Schritt, das Überschreiben danach ein zweiter, wie bei einer neuen Ansicht. Der Eintrag fehlt bei mehreren.
- `⌘N`, „New requirement“ und „New note“ gelten jetzt überall: Zeigt die aktive Ansicht den Typ nicht, öffnet sich seine Tabelle mit der Schreibmarke in der Zeile „New …“.
- Texte ohne wörtliche Vorgabe: „Quit Platform“ (so heißt es im Menü des Mac), „New requirement“ als Titel. Alle anderen stehen im Design.

**Technik:**

- Je Typ eine eigene Frage an den Dienst, mit `limit: 5`. So ist keine Antwort länger als das, was zu sehen ist, auch bei 5.000 Objekten und einem Buchstaben.
- Durchsucht werden die Typen, die eine Tabelle haben, in der Reihenfolge der Navigation. `ui` nennt dafür keinen Typ; Ansichten (`view`) fehlen.
- `ModuleUi.actions` (`03-module.md`, Abschnitt 3) nutzt weiter niemand. Eine Ansicht meldet ihre Einträge mit `useObjectMenu` an, weil sie nach dem Befehl noch etwas tun muss (auswählen, umbenennen); das kann `ActionContext.execute` nicht, es gibt kein Ergebnis zurück. Vorschlag für die Leitung: den Eintrag `actions` in `03-module.md` bei der Abnahme streichen oder auf spätere Stufen verweisen.

## 6. Abweichungen von docs/architecture/

Keine. Eine Lücke steht oben: `ModuleUi.actions` ist beschrieben, aber von niemandem benutzt.

## 7. Neue Abhängigkeiten

`cmdk` 1.1.1, MIT, wie im Auftrag. Es kommt ohne `<style>`-Block aus, solange man seinen eigenen Dialog nicht nimmt; dafür steht hier der von Radix ohne Abdunklung. Seine Pakete von Radix sind dieselben Fassungen, die schon da waren.

## 8. Nicht geprüft

- Mac und Windows mit eigenen Augen. Die Tests laufen dort bei GitHub; Bilder von dort habe ich nicht gesehen.
- Dass „Cut“, „Copy“, „Paste“, „Select all“, „About“ und „Exit“ aus der Palette im System das Richtige tun: Geprüft ist, dass derselbe Auftrag wie aus dem Menü beim Hauptprozess ankommt.
- Ein Vorleseprogramm mit eigenen Ohren; geprüft sind Rollen, Namen und Zustände.
- Die Suche beim Tippen im großen Projekt (5.000 Objekte) am Bildschirm. Der Dienst braucht dort nach `measure.test.ts` wenige Millisekunden je Frage.
- Der Kontrastmodus: Die Regel für den markierten Eintrag ist da, ein Bild habe ich nicht gemacht.
- Beenden und Fenster schließen (14.4) habe ich nicht gedrückt; die Kürzel stellt das Betriebssystem (`app-menu.test.ts`). Vollbild ist bis zum Aufruf im Hauptprozess geprüft.

## 9. Für die Nachbarn

- **Eigene Einträge im Kontextmenü:** `useObjectMenu((ids) => [...])` in der Komponente der Seite, solange sie gezeigt wird; eine leere Liste ergänzt nichts. Beispiel: `requirements-table.tsx`. Die Einträge stehen nur im Menü dieser Ansicht, nicht in Prüfleiste und Inspector.
- **Eine neue Ansicht mit Objekten** bekommt das Menü mit `<ObjectMenu isObject={…}>` um sich herum. Bis es aufgeht, muss sie ausgewählt haben, was unter dem Zeiger liegt. Tabelle und Baum aus `@platform/ui` haben es schon.
- **Ein neuer Eintrag im Menü der Anwendung** steht von selbst in der Palette. Ein Symbol bekommt er in `icons` in `palette-entries.ts`.
- **Ein neuer Typ mit Tabelle** wird von selbst durchsucht. Soll er unter „Create“ stehen, kommt er in `canBeMade` dazu.
- **Fehler außerhalb meiner Dateien, gemeldet:** `⇥` in einer Zelle mit unverändertem Wert verließ die Tabelle (`fields/field-input.tsx`); AP8 behebt ihn.

## 10. Stand

- 22.12., 14:02 Zweig angelegt, Bericht begonnen, Pflichtstellen gelesen. Zwei Freigaben erbeten und bekommen.
- 14:22 Palette mit Suche (`cmdk` kommt ohne `<style>`-Block aus), Kontextmenü, „Copy key“, „New …“ von überall, „Derive requirement“, der Rest zu „Part of“; Tests in jsdom, am Schaufenster und am echten Dienst (`6cbded7`).
- 14:49 Alle Prüfungen auf Linux sauber (`6cbded7` und die Tabelle der Kürzel).
- Als Nächstes: AP8 und AP7b holen.

## 11. Kürzel der Stufe, Zeile für Zeile (S10)

`apps/desktop/e2e/shortcuts.test.ts` liest die Zeilen aus `docs/design.md`, 14.4: Kommt eine dazu oder fällt eine weg, scheitert er. Jede Taste wird im echten Fenster gedrückt, einmal in der Fassung für den Mac und einmal in der für Windows; der Name des Tests ist der Name der Zeile.

| Zeile in 14.4 | gebaut von | Beleg |
| --- | --- | --- |
| Suche und Befehle öffnen | AP11 | gedrückt, Mac und Windows |
| Rückgängig | AP7a | gedrückt, Mac und Windows |
| Wiederholen | AP7a | gedrückt, Mac und Windows |
| Neues Element (Schnell-Anlegen) | AP9, AP10; von überall AP11 | gedrückt, Mac und Windows |
| Bereich an Stelle 1 bis 9 der Navigation (v0.1a: Projects, System, Engineering, History) | AP7a | gedrückt, Mac und Windows |
| Navigation ein und aus | AP7a | gedrückt, Mac und Windows |
| Rechte Leiste ein und aus | AP7a | gedrückt, Mac und Windows |
| Prüfleiste auf und zu | AP7a | gedrückt, Mac und Windows |
| Nächste, vorige Zone | AP7a | gedrückt, Mac und Windows |
| Nächster, voriger Reiter | AP7a | gedrückt, Mac und Windows |
| Reiter schließen | AP7a | gedrückt, Mac und Windows |
| Einstellungen | AP7b | offen: AP7b |
| Projekt wechseln (öffnet „Projects“) | AP7b | offen: AP7b |
| Öffnen (im Inspector zeigen) | AP9, AP10, AP11 (Suche) | gedrückt, Mac und Windows |
| Umbenennen | AP9, AP10 | gedrückt, Mac und Windows |
| Löschen | AP10 | gedrückt, Mac und Windows |
| Verknüpfen | AP10, AP8 | gedrückt, Mac und Windows |
| Im Graph zeigen | AP10, AP11 (Suche) | gedrückt, Mac und Windows |
| Kontextmenü | AP11 | gedrückt, Mac und Windows |
| Alles auswählen | AP9, AP10 | gedrückt, Mac und Windows |
| In der Ansicht suchen („Find in view“) | AP9, AP10 | gedrückt, Mac und Windows |
| Abbrechen, Schließen | AP7a, AP9, AP10, AP11 | gedrückt, Mac und Windows |
| Vergrößern, Verkleinern | AP10 | gedrückt, Mac und Windows |
| Zoom 100 % | AP10 | gedrückt, Mac und Windows |
| Alles zeigen | AP10 | gedrückt, Mac und Windows |
| Auswahl zeigen | AP10 | gedrückt, Mac und Windows |
| Automatisch anordnen | AP10 | gedrückt, Mac und Windows |
| Subsystem aufklappen, zuklappen | AP10 | gedrückt, Mac und Windows |
| Nächster, voriger Kasten | AP10 | gedrückt, Mac und Windows |
| Ausgewählte Kästen verschieben | AP10 | gedrückt, Mac und Windows |
| Ansicht verschieben | AP10 | gedrückt, Mac und Windows |
| Mehrere auswählen | AP10 | gedrückt, Mac und Windows |
| Zelle wechseln | AP9 | gedrückt, Mac und Windows |
| Erste, letzte Zelle der Zeile | AP9 | gedrückt, Mac und Windows |
| Erste, letzte Zeile | AP9 | gedrückt, Mac und Windows |
| Seite hoch, runter | AP9 | gedrückt, Mac und Windows |
| Auswahl erweitern | AP9 | gedrückt, Mac und Windows |
| Zelle bearbeiten | AP9 | gedrückt, Mac und Windows |
| Eingabe übernehmen | AP9 | gedrückt, Mac und Windows |
| Eingabe verwerfen | AP9 | gedrückt, Mac und Windows |
| Gruppe auf, zu | AP9 | gedrückt, Mac und Windows |
| Zeile wechseln | AP9 | gedrückt, Mac und Windows |
| Aufklappen oder zum ersten Unterelement; zuklappen oder zum übergeordneten | AP9 | gedrückt, Mac und Windows |
| Feld wechseln | AP8 | offen: AP8 |
| Wert bearbeiten | AP8 | offen: AP8 |
| Übernehmen | AP8 | offen: AP8 |
| Verwerfen | AP8 | offen: AP8 |
| Bewegen, ausführen, schließen | AP11 | gedrückt, Mac und Windows |
| Ausführende Schaltfläche des Dialogs | AP7a | gedrückt, Mac und Windows |
| Beenden; Fenster schließen; Vollbild | AP7a | gedrückt, Mac und Windows |
| Menü öffnen | AP7a | gedrückt, Mac und Windows |

