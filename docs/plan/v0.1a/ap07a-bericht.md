# Bericht AP7a Rahmen des Fensters

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07a-rahmen` |
| Geprüfter Commit | `b36248b` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1a` bei `83072ce`; am 22.12.2026 `stufe-v0.1a` bei `4faa3a8` (mit AP5) hereingeholt, für Runde 1 bei `ae7a10d`, für Runde 2 bei `10238e6` |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## Runde 2

Anlass: drei Befunde der Nachprüfung und N4 vom Bau-Agenten von AP10. Alle vier sind behoben. Die Tests zu N1 bis N4 im Fenster und im Wächter sind am alten Stand gescheitert; die Tests am Schaufenster zu N1 habe ich dort nicht laufen lassen.

| Befund | Behoben durch | Test |
| --- | --- | --- |
| N1 | Eine Taste ohne Haupttaste gehört dem, was den Fokus hat. Sie meint nur dort ein Objekt, wo eine Ansicht es sagt (`objectArea` in `window/reach.ts`). Tasten, Menüleiste am Mac und Menü-Knopf fragen dieselbe Stelle | `window.test.tsx`, Gruppe „keys without a main key“: acht Lagen, je Mac und Windows, alle drei Wege. `showcase.test.ts`: „lets the menu of the system reach neither…“ (drei Systeme), „belong to a control that needs them itself“ (Mac, echte Tasten), „offers in its menu what the object with the focus allows…“ (Menü-Knopf) |
| N2 | Der Wächter prüft, was als Stil an ein Element geht, und lässt Faktoren, `0`, Sätze und Schlüsselwörter durch | `fixed-values.test.ts`, „the search leaves alone“ |
| N3 | `fontFamily` und Konstanten derselben Datei werden gefunden | ebenda, „the search finds“ |
| N4 | Die Auswahl behält Verknüpfungen, solange es sie gibt und beide Enden sichtbar sind (`isVisible` in `state/visibility.ts`) | `window.test.tsx`, Gruppe „a selected link“ |

**Entscheidung zu N1.** Gewählt ist der zweite Weg aus dem Auftrag, mit der Ansicht als Ort statt der ganzen Zone. Meldete ein Baustein seine Tasten selbst an, könnte ein späterer das vergessen, und dann löscht `⌫` ein Objekt. So ist es umgekehrt: Wer nichts sagt, behält seine Tasten. Vergisst eine Ansicht `objectArea`, wirkt dort `⌫` nicht; das fällt sofort auf und schadet nicht. Innerhalb der Ansicht zählen nur die Fläche selbst und Elemente mit der Rolle `group`, `row`, `rowheader`, `gridcell` oder `treeitem`. Folgen:

- Steht der Fokus in der Navigation, in der oberen Leiste, im Inspector oder nirgends, sind „Rename“, „Delete“ und „Zoom to fit“ in Menüleiste und Menü-Knopf grau, auch wenn ein Objekt ausgewählt ist. **Das sieht der Nutzer**, zum Beispiel bei „Zoom to fit“ gleich nach dem Klick auf „System graph“ in der Navigation. Am Mac geht es nicht anders, solange das Kürzel im Menü steht: Ein eingeschalteter Eintrag nimmt die Taste.
- Der Menü-Knopf richtet sich nach dem, was vor dem Öffnen den Fokus hatte.
- Kontextmenüs sind nicht betroffen: Sie gehören zu ihrem Objekt (`actionItem`).

**Geänderte Tests.** „leaves the keys of a text field alone…“ und „without Command work once as well“ erwarteten, dass `⌫` auch ohne Ansicht wirkt, im zweiten Fall mit Fokus in der Navigation. Beide prüfen dasselbe jetzt in einer Ansicht mit Objekten.

**Proben zu N2 und N3**, alter Wächter (Runde 1) gegen neuen:

| Proben | vorher | nachher |
| --- | --- | --- |
| 29 verbotene des Prüf-Agenten | 29 gefunden | 29 gefunden |
| seine 21 weiteren | 14 gefunden | 20 gefunden; die letzte (`margin: 4`) ist ungültiges CSS |
| seine 43 erlaubten | 13 zu Unrecht gemeldet | 0 gemeldet |
| meine 65 aus Runde 1 | 65 gefunden | 65 gefunden |
| meine neuen in Runde 2 (verboten und erlaubt) | 25 falsch | 0 falsch |

Bekannte Grenzen, sie stehen auch im Kopf des Tests: Werte aus einer anderen Datei oder als Zahl aus einer Funktion; was eine Variable nach ihrer Deklaration bekommt; eine Zahl als Faktor (`count * 24`), weil der Auftrag sie erlaubt; Zahlen in den Optionen einer Bibliothek (`fitView({ duration: 200 })`), weil sie kein Stil sind. Die letzte hatte der Wächter vorher gefunden; für die Dauer gilt `docs/design.md`, 16, also bitte `tokens['motion.duration.…']` nehmen. Von den vier Ausnahmen bleibt eine (`44ch`); `0s` und der berechnete Balken brauchen keine mehr.

## Runde 1

Anlass: der rote Mac-Lauf 50984611919 und elf Befunde der Prüfung. Alle elf sind behoben. Vorher scheitern gesehen habe ich die Tests zu 1 (roter Mac-Lauf), 2 (Aktion aus dem Menü im Feld), 3 und 7, zu 4 und 5 über die Gegenprobe. Die Tests zu 6, 9 und 10 und den zum Menü hinter einem Dialog habe ich nicht am alten Stand laufen lassen; bei 6 zeigt das Bild `window-smallest.png` den Fehler vorher.

| Befund | Behoben durch | Test |
| --- | --- | --- |
| 1 | `ContextMenu` löst `⇧F10` am Mac selbst aus | `components.test.ts` („menus, popovers and lists…“) auf drei Systemen; `overlays.test.tsx` |
| 2 | Eine Stelle, `window/reach.ts`, entscheidet für das Menü des Systems wie für die Taste. Die Einträge folgen dem Fokus und dem Dialog | `window.test.tsx`, Gruppe „the menu bar of a Mac…“; `showcase.test.ts`: „lets the menu of the system reach neither…“ (drei Systeme) und „real keys…“ (Mac) |
| 3 | Der Wächter liest Komponenten als Syntaxbaum und kennt, was neben einer Farbe erlaubt ist | `fixed-values.test.ts`, 65 Proben |
| 4 | Neuer Test; ohne die Prüfung scheitern 3 seiner 5 Fälle, ohne eine Hälfte 2 oder 1 | `src/main/shell.test.ts` |
| 5 | Neuer Test; mit direktem Schreiben scheitert er | `window-settings.test.ts`: „leaves the old file whole…“ |
| 6 | Der Objekt-Verweis gibt im schmalen Fenster Breite ab. **Der Bericht hatte das schon behauptet, die Änderung war aber nicht im Code; das war mein Fehler** | `showcase.test.ts`: „keeps to the limits…“ misst Satz und Rand |
| 7 | Die Antwort wird mit der Kopie verglichen | `model-copy.test.ts`: „notices from the answer…“ (drei Aufrufe); der Eigenschaftstest mit verlorenen Ereignissen prüft jetzt nach jedem Schritt |
| 8 | `data-folder.ts` ist nur noch eine Hülle um `dataFolder` aus `@platform/store` | `data-folder.test.ts` |
| 9 | `↵` auf der Zeile führt ihre Aktion aus; ist sie aus, zeigt es das Objekt | `window.test.tsx`: „offers the backup for a replaced root element…“ |
| 10 | Höhe der Zeile und des aktiven Reiters genau | `showcase.test.ts` |
| 11 | `react` in den drei Modulen, je Seite eine Datei (Abschnitt 9) | `module-uis.test.ts` |

Geänderter Test: „stays right if the answer came before the event“ in `model-copy.test.ts` erwartete, dass die Kopie bis zum Ereignis alt bleibt. Nach Befund 7 holt sie den Stand sofort; der Test prüft das und danach das verspätete Ereignis.

## 1. Ergebnis

Fertig. Das Fenster steht mit fünf Zonen, Menü, Kopie des Modells, Undo und Redo, Meldungen, Prüfleiste und allen Bausteinen aus dem Auftrag. Mac und Windows kenne ich nur aus den Läufen bei GitHub (Abschnitt 8).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| R1 | Fünf Zonen, Maße, Hell und Dunkel, Leisten | `apps/desktop/e2e/showcase.test.ts`: „has its five zones in the places and sizes of the design“, „looks like the sketch, light and dark…“, „gives a panel back the width it had…“, „changes the width of the inspector with the pointer…“, „changes both sizes with the arrow keys…“, „remembers the sizes…“, „keeps to the limits in the smallest window (2.1)“ | erfüllt |
| R2 | Undo und Redo auf allen Wegen, mit Namen | `packages/ui/src/window/window.test.tsx`: Gruppe „Undo and Redo“ (Knöpfe, Mac, `Ctrl+Y`, `Ctrl+Shift+Z`, Menü des Systems, Menü-Knopf); Schaufenster: „takes back and repeats a step with the keys…“ | erfüllt |
| R3 | Tokens gleich der Quelle, nichts fest eingetragen | `apps/desktop/design.config.test.ts`; `tools/checks/fixed-values.test.ts`, 65 Proben im selben Test, dazu Abschnitt 4 | erfüllt |
| R4 | Kopie des Modells, Nachführen, Neuholen; echter Dienst | `packages/ui/src/state/model-copy.test.ts`, zwei Eigenschaftstests („equals a fresh snapshot after any sequence…“, „…although events get lost“); `apps/desktop/e2e/app.test.ts` | erfüllt |
| R5 | Ausgeblendetes Modul | `packages/ui/src/state/visibility.test.ts`; `window.test.tsx`: Gruppe „a hidden module“ | erfüllt |
| R6 | Menü nach 2.7 | `apps/desktop/src/main/app-menu.test.ts` (Mac, Wort für Wort), `packages/ui/src/actions/app-menu.test.ts` (Windows), `actions/shortcuts.test.ts` (doppelte Kürzel, 14.5), `window.test.tsx`: „switches off everything in the menu that needs one“ | erfüllt |
| R7 | Theme, Interface size, Fenster gemerkt | `app.test.ts`: Gruppe „appearance of the window“ mit Neustart und beschädigter Datei; `src/main/window-settings.test.ts`, `window-options.test.ts` | erfüllt |
| R8 | Bausteine, Zustände, Tastatur, Fokus, `F6` | `packages/ui/src/components/*.test.tsx`; `apps/desktop/e2e/components.test.ts`; Schaufenster: „goes through its zones with F6, and the focus can always be seen“ | erfüllt |
| R9 | Fehler und Meldungen, kein Schlüssel roh | `messages/messages.test.ts`; `window.test.tsx`: Gruppe „errors“, darin „no key is ever shown, whichever error comes from whichever call“ | erfüllt |
| R10 | Navigation aus den Beiträgen, Reiter einmal | `apps/desktop/src/renderer/module-uis.test.ts`; `window.test.tsx`: „open a view once…“; `pnpm check` | erfüllt |
| R11 | Schrift und Symbole aus der Anwendung | `app.test.ts`: „come from the application and never from the network“; `icons/icons.test.tsx`. `IconName` entsteht aus `symbole.json`, eine andere Bedeutung übersetzt nicht | erfüllt |

## 3. Prüfbefehle

Ausgeführt auf Commit `b36248b`.

    $ pnpm check
    ok     types (preload) … ok     lint (40.4 s)      (alle acht Schritte ok)

    $ pnpm app:build                                   (ohne Fehler)

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"

    $ pnpm test:app
         Tests  50 passed (50)

    $ pnpm test
    Test Files  100 passed (100)
         Tests  3828 passed (3828)
    passed: 52, failed: 0

Die Nummer des Laufs auf dem letzten Commit steht in der Abschlussmeldung.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/tokens`, `icons`, `styles` | Werte, Symbole, Schrift, Grundregeln samt Kontrast und weniger Bewegung |
| `components` | die Bausteine, je Datei mit Stilregeln |
| `actions` | Liste der Aktionen, Kürzel, Beschreibung des Menüs (Einstieg `@platform/ui/menu`, ohne React) |
| `state` | `createApp`, Sitzung, Kopie des Modells, Ausblenden, was der Rechner sich merkt, Hooks |
| `messages` | Meldungen und der Weg vom Verweis zum Text |
| `window` | die Zonen, Fokus, Kürzel |
| `apps/desktop/src/main` | `shell.ts`, `app-menu.ts`, `window-settings.ts`, `window-options.ts`, `data-folder.ts` |
| `apps/desktop/src/shared/shell-messages.ts` | die feste Liste der Nachrichten der Schale, auf beiden Seiten geprüft |
| `apps/desktop/design.config.ts` | erzeugt Tokens und Symboltabelle: `pnpm --filter @platform/desktop design` |
| `apps/desktop/e2e/showcase` | das Schaufenster |

**Bausteine einbinden:** alles aus `@platform/ui`, Beispiele für jeden Zustand in `apps/desktop/e2e/showcase/pages/components.tsx`.

| Baustein | Einbinden |
| --- | --- |
| Schaltflächen 8.1, 8.2 | `<Button label kind icon pressed loading />`, `<IconButton icon label shortcut />`, `<LinkButton label />` |
| Feld 8.3 | `<TextField label value onCommit error kind />`. `onCommit` kommt bei `↵` und beim Verlassen; Abgelehntes bleibt stehen, solange `error` gesetzt ist |
| Auswahl 8.4 | `<Select … />`, `<MultiSelect … />`; Suche ab elf Einträgen von selbst |
| 8.5 | `<Checkbox />`, `<Switch />`, `<RadioGroup />` |
| 8.6 bis 8.8 | `<Status tone icon word />`, `<Tag />`, `<ObjectRef object />`, `<HiddenObjects count />` |
| Menü 8.10 | `<Menu items>`, `<ContextMenu items>`; ein Eintrag läuft, wenn das Menü zu und der Fokus zurück ist |
| 8.11, 8.12 | `<Tooltip>`, `<Shortened text />` (gekürzt mit Tooltip), `<Popover trigger>`, `<Dialog open onClose title action>` |
| 8.13 | `useApp().messages.toast({ kind, text, action })`, `<Banner kind text>` |
| 8.14 bis 8.17 | `<MiniTabs />`, `<Section />`, `<ScrollArea>` (übrige Angaben gehen an das rollende Element, `viewportRef` gibt es heraus), `<Kbd>` |
| 8.20, 8.21 | `<Waiting word />`, `<Progress />`, `<EmptyState />` |

### Geschützte Dateien und geänderte Tests

| Datei | Änderung |
| --- | --- |
| `eslint.config.mjs`, `package.json` | `eslint-plugin-react-hooks`, alle Regeln der Reihe `recommended-latest`, für `ui`, die Oberflächen-Seiten, das Fenster und `e2e` |
| `tools/checks/fixed-values.test.ts` | neu: findet Farben, Schrift, Längen, Dauer, Ebene, Deckkraft und Grundwerte der Palette, in Stilregeln und Komponenten |

Probe mit einem Hook hinter einer Bedingung: vorher keine Meldung (Ende 0), nachher `error React Hook "useState" is called conditionally … react-hooks/rules-of-hooks` (Ende 1). Probe mit `style={{ color: '#ff0000' }}` in einer Komponente: Der neue Test scheitert mit `packages/ui/src/window/probe.tsx: #ff0000`. Runde 1, dieselben 65 Proben am alten und am neuen Wächter: vorher `Tests  39 failed | 26 passed (65)` (nicht gefunden etwa `coral`, `borderTopColor: 'red'`, `width: 240`, `<svg width={24}>`, `4dvh`, `200ms`, `z-index: 7`), nachher alle gefunden. Die wörtliche Liste der 29 Proben des Prüf-Agenten lag mir nicht vor; ich habe jede in seinem Bericht genannte Art aufgenommen. Ausnahmen, einzeln im Test:

(Stand Runde 1; seit Runde 2 nur noch die erste.)

| Datei | Wert | Grund |
| --- | --- | --- |
| `components/notice.css` | `max-width: 44ch` | `docs/design.md`, 8.21: höchstens 44 Zeichen breit |
| `styles/base.css` | `--motion-duration-normal: 0s` und `--motion-duration-slow: 0s` | Abschnitt 16: mit weniger Bewegung wird die Dauer 0 |
| `components/waiting.tsx` | die berechnete Breite des Balkens | der erledigte Anteil |

Ein weiterer Test scheitert, sobald eine Ausnahme nicht mehr gebraucht wird. Damit Stilregeln und Schrift neben `.ts` liegen, war keine geschützte Änderung nötig.

Geänderte Tests: `app.test.ts` liest statt der alten Seite das Fenster, sammelt auch `pageerror` und nennt drei statt einer Funktion der Brücke. `window-options.test.ts` nutzt die neue Form des Aufrufs; alle alten Prüfungen sind noch da. `app-info-page.test.tsx` ist mit seiner Seite entfallen. `self-test.ts` blieb unverändert, weil das Fenster weiter `data-state="ready"` trägt.

## 5. Entscheidungen und Abgeleitetes

**Texte, die in keinem Muster stehen** (nach 17.1 gebildet):

- Sichtbar: „No results for “…”.“ in einer Auswahl mit Suche; „Can’t make the daily backup: ‹Grund›.“, wenn `projects.open` ein `backupProblem` meldet.
- Nur vorgelesen: „Top bar“, „Workspace“, „Open views“, „Resize the inspector“, „Resize the list“, „Notifications“, „Search“, „Remove ‹Wert›“, „Close tab: ‹Name›“.
- Ist der Dienst weg, steht der vorhandene Satz („The background service has stopped. …“) als Hinweisband der Art Problem.

**Verhalten:**

- Beim ersten Öffnen eines Projekts ist „System graph“ offen, sonst wäre das Fenster leer.
- Ein Bereich ohne sichtbare Ansicht fehlt in der Navigation, sein Kürzel ist aus.
- Ein Befund zu einem ausgeblendeten Objekt bleibt in der Liste (`03-module.md`: alle Befunde), nennt es aber nur „1 hidden“ und hat kein „Show“.
- „1 of your last 3 changes“: Die 3 ist die Zahl der Schritte seit dem letzten `session.saved`; das Ereignis selbst nennt sie nicht.
- Die kleinste Fenstergröße wächst mit „Interface size“, höchstens bis zur Größe des Bildschirms, weil 1024 × 640 Bildpunkte der Seite meint.
- Ein Klick neben einen Dialog schließt ihn nicht. Die mittlere Maustaste schließt einen Reiter.
- `F6` überspringt auch die zugeklappte Navigation (14.2, Regel 1, wörtlich).
- Im schmalen Fenster gibt der Objekt-Verweis der Prüfleiste Breite ab, damit vom Satz etwas bleibt.
- Der Eintrag „Enter full screen“ heißt auch im Vollbild so; ein zweiter Wortlaut steht nirgends.
- Klick auf „Settings“ und „Projects“ öffnet schon einen leeren Reiter; der Menüeintrag „Settings“ ist aus, bis AP7b ihn anmeldet.

**Aufbau:** `design.config.ts` liegt in `apps/desktop`, weil in `packages/ui` nach den Importregeln nichts Dateien lesen darf und `tools/dev` geschützt ist. `apps/desktop` nennt `react`, `react-dom`, ihre Typen und `@platform/testing` jetzt unter `devDependencies`, nur für das Schaufenster.

## 6. Abweichungen von docs/architecture/

Keine. Eine Lücke ist gemeldet und entschieden: „Try again“ bekommt den Aufruf `session.save` von AP6b.

### Abweichungen von den Hinweisen für den Bau

| Baustein von Radix | Warum nicht | Was an seiner Stelle steht |
| --- | --- | --- |
| `ScrollArea` | setzt immer einen `<style>`-Block; der einzige vorgesehene Weg (`nonce`) verlangt eine lockerere Inhaltsrichtlinie | `components/scroll-area.tsx`: ein gewöhnliches rollendes Element, darüber der eigene Griff |
| `Select` | ebenso, dazu die Sperre des Rollens | `components/select.tsx` aus `Popover` und eigener Liste |
| `Dialog.Overlay` | bringt die Sperre des Rollens mit, die einen `<style>`-Block setzt | eigene Abdunklung in `components/dialog.tsx`; Fokus und Sperre dahinter sind getestet |
| `DropdownMenu`, `ContextMenu`, `Popover` mit `modal` | ebenso | dieselben Bausteine ohne `modal` |

Was in einem Dialog aufgeht (Liste, Menü, Popover), hängt im Dialog selbst und nicht am Ende der Seite; sonst läge es nach `z.*` darunter.

## 7. Neue Abhängigkeiten

Nur die aus Abschnitt 8 des Auftrags, in den Versionen aus `07-pakete.md`: `zustand` 5.1.0, `radix-ui` 1.9.1, `react-resizable-panels` 4.27.5, `eslint-plugin-react-hooks` 7.1.1, `@testing-library/react` 16.3.3, `-dom` 10.4.2, `-user-event` 14.6.15, `jsdom` 31.3.0. Die Liste der Lizenzen entsteht beim Bau weiter ohne Fehler.

## 8. Nicht geprüft

- **Mac und Windows mit eigenen Augen.** Die Tests laufen dort, Bilder habe ich keine gesehen. Offen ist, ob die Fensterknöpfe am Mac senkrecht mittig sitzen (die Höhe 14 ist angenommen) und wie sie unter Windows neben der Leiste aussehen.
- Ob am Mac die Menüleiste `⌫` ohne die Behebung wirklich abgefangen hätte: Geprüft ist nur, dass es jetzt nicht geschieht.
- „About“, Vollbild und Ausschneiden, Kopieren, Einfügen aus dem Menü-Knopf: geprüft ist nur, dass der Auftrag beim Hauptprozess ankommt, nicht seine Wirkung.
- Ziehen des Fensters an der oberen Leiste und Doppelklick darauf.
- Ein Projekt gegen den echten Dienst: Den gibt es erst mit AP6b.
- Vorleseprogramme mit eigenen Ohren; geprüft sind Rollen und Namen.
- Der Kontrastmodus nur nachgestellt (`forced-colors`, `prefers-contrast` im Test).

## 9. Für die Nachbarn

**Ordner in `packages/ui/src`.** Je mit eigener, schon eingebundener Stildatei; `index.ts` gibt `inspector`, `table` und `graph` schon weiter.

| Paket | Ordner | Einstieg, der schon hängt |
| --- | --- | --- |
| AP7b | `projects/` | `start-page.tsx` (ohne Projekt), `projects-root.tsx` (immer da: Aktionen, Dialoge), `frame-pages.ts` (`content` für Projects, Settings, Project settings) |
| AP8 | `inspector/` | `inspector-content.tsx`, gezeigt, sobald etwas ausgewählt ist |
| AP9 | `table/` | `content` in den Dateien der Seiten, siehe unten |
| AP10 | `graph/` | ebenso |
| AP11 | `palette/` | `command-palette.tsx`, immer da |

**Dateien der Seiten.** Jede Seite steht in ihrer eigenen Datei; dort kommt `content` dazu. `react` steht schon in der `package.json` der Module.

| Seite | Datei in `packages/modules/` | Paket |
| --- | --- | --- |
| System graph | `architecture/src/ui/system-graph-page.ts` | AP10 |
| Structure | `architecture/src/ui/structure-page.ts` | AP9 |
| Elements, Functions, Interfaces | `architecture/src/ui/elements-page.ts`, `functions-page.ts`, `interfaces-page.ts` | AP9 |
| Requirements | `requirements/src/ui/requirements-page.ts` | AP9 |
| Notes | `kernel/src/ui/notes-page.ts` | AP9 |

**Eine Aktion anmelden.** Steht sie im Menü (`actions/app-actions.ts`), genügt in einer Komponente:

    useAction('edit.find', { run: openSearch, enabled: hasRows });

Sie gilt, solange die Komponente da ist; die zuletzt angemeldete gewinnt. Menü, Kürzel und Knöpfe folgen von selbst. Eine Aktion außerhalb des Menüs bringt Namen und Kürzel mit: `useApp().actions.registerOwn(id, { title, shortcuts, run })`. Ein neuer Menüeintrag braucht drei Stellen: `actionTexts` in `packages/texts`, `appActions`, `appMenus`.

**Tasten ohne Haupttaste** (`F2`, `⌫`, `⇧1`, `⇧2`, `⌥→`). Eine Ansicht mit Objekten sagt auf ihrem Element, welche Aktionen dort ihre Taste bekommen:

    <div className="graph" {...objectArea('object.delete', 'object.rename', 'graph.zoom-to-fit')}>

- Auch eigene Aktionen aus `registerOwn` mit solchen Kürzeln gehören in die Liste. Ohne sie wirken weder Taste noch Menüeintrag.
- Die Fläche bekommt `tabIndex: -1`, damit ein Klick neben die Objekte ihr den Fokus gibt. AP10: bitte prüfen, ob React Flow diesen Klick durchlässt.
- Den Fokus tragen Objekte mit der Rolle `group` (so setzt sie nach meiner Kenntnis React Flow), `row`, `rowheader`, `gridcell` oder `treeitem`.
- AP9: In der Tabelle bearbeitet `F2` die Zelle. Dort `object.rename` weglassen; dann bleibt `F2` auch am Mac bei der Tabelle.
- Verschwindet das Element mit Fokus, etwa nach dem Löschen, den Fokus auf die Fläche setzen. Sonst wirkt die nächste Taste nicht.

**Eine Verknüpfung auswählen.** Die Auswahl enthält Kennungen von Objekten und Verknüpfungen:

    useSession().select([link.id]);
    const [id] = useSelection();
    const graph = useGraph();
    const link = id === undefined ? undefined : graph.link(id);   // ein Objekt: graph.object(id)

Sie fällt heraus, wenn sie gelöscht wird oder ein Ende ausgeblendet ist. `useVisibleModel().isVisible(id)` gilt für beides. AP8: `inspector-content.tsx` erscheint auch, wenn nur eine Verknüpfung ausgewählt ist (11.7).

**AP7b**

- `session.save` ist angelegt und noch nicht angemeldet: „Try again“ ist so lange aus. Der Test „the banner about a failed write…“ zeigt, dass der Knopf danach geht.
- Ebenso `help.save-diagnostics` und `project.restore-backup` (Befund zum ersetzten Wurzelelement). Für den Dialog „Something went wrong“ zusätzlich `app.store.setState({ saveDiagnostics })`.
- `app.openProject(id)` liefert den Fehler zurück, statt ihn zu zeigen: Er gehört in die Zeile der Projektliste.
- `go.projects` und die Reiter sind nur mit offenem Projekt angemeldet.

**AP8 bis AP11**

- Lesen: `useGraph()` (ohne ausgeblendete Module), `useVisibleModel().hiddenLinks(id, filter)`, `useSelection()`.
- Schreiben: `useSession().execute(name, input, ['title'])`. Gründe zu den genannten Feldern kommen in `atFields` zurück, alles andere steht schon als Meldung da.
- „Show“ an einem Befund wählt aus und öffnet nötigenfalls die Tabelle (`tableOf`). Den Fokus setzt es noch nicht in den Inspector; dafür gibt es `app.zones.focus('inspector')`.
- Tests mit Layout gehören ans Schaufenster: jsdom hat keine Größen, und jeder Klick trifft dort scheinbar eine Grenze der Leisten. Fehlendes ergänzt `completeBrowser()`.
- Ein `<style>`-Block einer Bibliothek (CodeMirror, React Flow, cmdk) scheitert an der Inhaltsrichtlinie; `showcase.complaints` zeigt es sofort.

**Schaufenster.** Nach `pnpm app:build`:

    const showcase = await openShowcase({ theme: 'dark' });
    await showcase.page.getByRole('tab', { name: 'Structure' }).click();
    await showcase.picture('structure');   // apps/desktop/dist/pictures/structure.png
    await showcase.close();

Starten mit `pnpm test:app` oder nur eine Datei mit `pnpm test:app showcase`. `showcase.service` ist der Ersatz-Dienst (`hold`, `failNext`, `send`). Es läuft die gebaute Anwendung; nur die Seiten werden ausgetauscht, deshalb lädt der Lauf nichts herunter. Nach einer Änderung an der Oberfläche ist kein neuer Bau der Anwendung nötig, nach einer am Hauptprozess schon.

**AP6b:** Das Datenverzeichnis kommt aus `currentDataFolder` in `apps/desktop/src/main/data-folder.ts`; in Tests und im Selbsttest ist es ein eigener Ordner. Bitte dieselbe Stelle nehmen.

**Aufräumen:** `appInfoTexts` in `packages/texts` benutzt niemand mehr. Ich habe sie stehen lassen, weil vorhandene Dateien nur zu ergänzen waren.

### Tasten am Mac

- **Die Menüleiste bekommt manche Tasten vor dem Fenster.** Nach meiner Kenntnis von Chromium gehen Kürzel mit `⌘` zuerst an das Fenster, Kürzel ohne `⌘` (`⌫`, `⇧1`, `F2`, `F6`, `⌃⇥`) zuerst an die Menüleiste. Ein Kürzel nur anzeigen, ohne die Taste zu nehmen (`registerAccelerator`), kann Electron laut seiner Beschreibung nur unter Windows und Linux. Deshalb folgt der Zustand der Einträge dem Fokus: Wo die Taste nicht dem Objekt gilt (Runde 2, N1), sind sie deaktiviert, dann bleibt die Taste im Fenster.
- **Sonst nachgesehen:** `F10` öffnet nur den Menü-Knopf, den es am Mac nicht gibt; `Alt` kommt nur als Text „Alt+F4“ vor; `⌃⇥` ist auch am Mac die Taste `Ctrl` (14.4); `⌘↵` und `Ctrl+Enter` gelten in Feld und Dialog beide.
- Tests, die es nur auf einem System gibt (`describeOn`): „on a Mac“ (Klick mit `⌃`), „elsewhere“ (Menü-Taste), „real keys, which pass the menu bar of the system“ (Mac). Zeile im Lauf auf Linux: `only on linux and win32, ran on linux: elsewhere`.

## 10. Stand

- 04:33 `03edc26` Zweig, Bericht begonnen. Rückfrage zum Rollbalken, beantwortet.
- 05:05 `4575f9b` Tokens, Bausteine, Fenster, Kopie des Modells, Schale, Schaufenster im ersten Durchgang.
- 05:33 `67aced4` Tests der Bausteine und des Fensters, Fehler daraus behoben.
- 05:43 `6d84757` Ordner für die Nachbarn, Stufe hereingeholt, alle Prüfungen sauber. Als Nächstes: Prüfung durch einen anderen Agenten.
- 06:12 Runde 1, erster Teil: Kontextmenü am Mac, Tasten der Menüleiste, Einträge hinter einem Dialog.
- 06:29 `09f57d1` Runde 1, zweiter Teil: die Befunde 2 bis 11.
- 06:37 `77f0a04` Test mit echten Tasten am Mac berichtigt, Mac grün. Als Nächstes: Nachprüfung.
- 07:19 `c9c8eb4` Runde 2: N1 und N4, früh hochgeladen.
- 07:24 `b36248b` Runde 2: N2 und N3. Als Nächstes: Nachprüfung.
