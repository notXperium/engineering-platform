# Bericht AP7a Rahmen des Fensters

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07a-rahmen` |
| Geprüfter Commit | `6d84757` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1a` bei `83072ce`; am 22.12.2026 `stufe-v0.1a` bei `4faa3a8` (mit AP5) hereingeholt |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig, geprüft auf Linux. Das Fenster steht mit fünf Zonen, Menü, Kopie des Modells, Undo und Redo, Meldungen, Prüfleiste und allen Bausteinen aus dem Auftrag. Mac und Windows habe ich nicht gesehen (Abschnitt 8).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| R1 | Fünf Zonen, Maße, Hell und Dunkel, Leisten | `apps/desktop/e2e/showcase.test.ts`: „has its five zones in the places and sizes of the design“, „looks like the sketch, light and dark…“, „gives a panel back the width it had…“, „changes the width of the inspector with the pointer…“, „changes both sizes with the arrow keys…“, „remembers the sizes…“, „keeps to the limits in the smallest window (2.1)“ | erfüllt |
| R2 | Undo und Redo auf allen Wegen, mit Namen | `packages/ui/src/window/window.test.tsx`: Gruppe „Undo and Redo“ (Knöpfe, Mac, `Ctrl+Y`, `Ctrl+Shift+Z`, Menü des Systems, Menü-Knopf); Schaufenster: „takes back and repeats a step with the keys…“ | erfüllt |
| R3 | Tokens gleich der Quelle, nichts fest eingetragen | `apps/desktop/design.config.test.ts`; `tools/checks/fixed-values.test.ts`, Gegenprobe im selben Test (15 Fälle) und unten in Abschnitt 4 | erfüllt |
| R4 | Kopie des Modells, Nachführen, Neuholen; echter Dienst | `packages/ui/src/state/model-copy.test.ts`, zwei Eigenschaftstests („equals a fresh snapshot after any sequence…“, „…although events get lost“); `apps/desktop/e2e/app.test.ts` | erfüllt |
| R5 | Ausgeblendetes Modul | `packages/ui/src/state/visibility.test.ts`; `window.test.tsx`: Gruppe „a hidden module“ | erfüllt |
| R6 | Menü nach 2.7 | `apps/desktop/src/main/app-menu.test.ts` (Mac, Wort für Wort), `packages/ui/src/actions/app-menu.test.ts` (Windows), `actions/shortcuts.test.ts` (doppelte Kürzel, 14.5), `window.test.tsx`: „switches off everything in the menu that needs one“ | erfüllt |
| R7 | Theme, Interface size, Fenster gemerkt | `app.test.ts`: Gruppe „appearance of the window“ mit Neustart und beschädigter Datei; `src/main/window-settings.test.ts`, `window-options.test.ts` | erfüllt |
| R8 | Bausteine, Zustände, Tastatur, Fokus, `F6` | `packages/ui/src/components/*.test.tsx`; `apps/desktop/e2e/components.test.ts`; Schaufenster: „goes through its zones with F6, and the focus can always be seen“ | erfüllt |
| R9 | Fehler und Meldungen, kein Schlüssel roh | `messages/messages.test.ts`; `window.test.tsx`: Gruppe „errors“, darin „no key is ever shown, whichever error comes from whichever call“ | erfüllt |
| R10 | Navigation aus den Beiträgen, Reiter einmal | `apps/desktop/src/renderer/module-uis.test.ts`; `window.test.tsx`: „open a view once…“; `pnpm check` | erfüllt |
| R11 | Schrift und Symbole aus der Anwendung | `app.test.ts`: „come from the application and never from the network“; `icons/icons.test.tsx`. `IconName` entsteht aus `symbole.json`, eine andere Bedeutung übersetzt nicht | erfüllt |

## 3. Prüfbefehle

Ausgeführt auf dem Stand von Commit `6d84757`:

    $ pnpm check
    ok     types (preload) … ok     lint (61.3 s)      (alle acht Schritte ok)

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"

    $ pnpm test:app
    Test Files  3 passed (3)
         Tests  47 passed (47)

    $ pnpm test
    Test Files  99 passed (99)
         Tests  3689 passed (3689)
      Duration  210.44s
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

Der Lauf bei GitHub auf Linux zu `6d84757` ist bestanden (Lauf 50983545731).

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
| `tools/checks/fixed-values.test.ts` | neu: findet Farben, Schriftgrößen, Längen und Grundwerte der Palette |

Probe mit einem Hook hinter einer Bedingung: vorher keine Meldung (Ende 0), nachher `error React Hook "useState" is called conditionally … react-hooks/rules-of-hooks` (Ende 1). Probe mit `style={{ color: '#ff0000' }}` in einer Komponente: Der neue Test scheitert mit `packages/ui/src/window/probe.tsx: #ff0000`. Damit Stilregeln und Schrift neben `.ts` liegen, war keine geschützte Änderung nötig.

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

- **Mac und Windows, ganz.** Nur auf Linux gelaufen. Offen ist vor allem: ob die Fensterknöpfe am Mac senkrecht mittig sitzen (die Höhe 14 ist angenommen); wie die Fensterknöpfe unter Windows neben der Leiste aussehen.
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
| AP9 | `table/` | Ansichten hängt es als `content` an die Seiten in `packages/modules/*/src/ui` |
| AP10 | `graph/` | ebenso, Seite `architecture.graph` |
| AP11 | `palette/` | `command-palette.tsx`, immer da |

**Eine Aktion anmelden.** Steht sie im Menü (`actions/app-actions.ts`), genügt in einer Komponente:

    useAction('edit.find', { run: openSearch, enabled: hasRows });

Sie gilt, solange die Komponente da ist; die zuletzt angemeldete gewinnt. Menü, Kürzel und Knöpfe folgen von selbst. Eine Aktion außerhalb des Menüs bringt Namen und Kürzel mit: `useApp().actions.registerOwn(id, { title, shortcuts, run })`. Ein neuer Menüeintrag braucht drei Stellen: `actionTexts` in `packages/texts`, `appActions`, `appMenus`.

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

**AP6b:** `apps/desktop/src/main/data-folder.ts` gibt das Datenverzeichnis nach `06-speicher.md`, Abschnitt 1, und in Tests (`--user-data-dir`, Selbsttest) einen eigenen Ordner. Bitte dieselbe Funktion nehmen.

**Aufräumen:** `appInfoTexts` in `packages/texts` benutzt niemand mehr. Ich habe sie stehen lassen, weil vorhandene Dateien nur zu ergänzen waren.

### Tasten am Mac (Runde 1)

- **Kontextmenü.** Das Design nennt für den Mac `⇧F10` und den Klick mit gedrückter `⌃`-Taste (2.5, 14.4). Chromium macht auf dem Mac aus `⇧F10` kein Kontextmenü, unter Windows und Linux schon. `ContextMenu` löst es am Mac jetzt selbst aus. Alle späteren Listen bekommen das mit dem Baustein. Tests: `overlays.test.tsx` („opens a context menu with Shift+F10 where the browser does not“), `components.test.ts` (`⇧F10` auf allen drei Systemen, `⌃`-Klick nur am Mac, Menü-Taste nur unter Windows und Linux).
- **Die Menüleiste bekommt manche Tasten vor dem Fenster.** Nach meiner Kenntnis von Chromium gehen Kürzel mit `⌘` zuerst an das Fenster, Kürzel ohne `⌘` (`⌫`, `⇧1`, `F2`, `F6`, `⌃⇥`) zuerst an die Menüleiste. Sobald ein Paket „Delete“ anmeldet, hätte `⌫` in einem Textfeld das Objekt gelöscht statt den Buchstaben. Behoben: Steht der Fokus in einem Textfeld, meldet das Fenster diese Einträge als deaktiviert. Ebenso sind alle Einträge der Anwendung aus, solange ein Dialog offen ist; vorher ging über die Menüleiste hinter dem Dialog noch alles.
- **Doppelt wirken** kann ein Kürzel danach nicht. Ob das stimmt, prüfen am Mac drei Tests mit echten Tastendrücken („real keys, which pass the menu bar of the system“). Sie laufen nur dort (`describeOn`) und brauchen, dass der Rechner der Läufe `osascript` Tasten senden lässt; hier konnte ich sie nicht ausführen.
- **Sonst nachgesehen:** `F10` öffnet nur den Menü-Knopf, den es am Mac nicht gibt; `Alt` kommt nur als Text „Alt+F4“ vor; `⌃⇥` ist auch am Mac die Taste `Ctrl` (14.4); `⌘↵` und `Ctrl+Enter` gelten in Feld und Dialog beide.

## 10. Stand

- 04:33 `03edc26` Zweig, Bericht begonnen. Rückfrage zum Rollbalken, beantwortet.
- 05:05 `4575f9b` Tokens, Bausteine, Fenster, Kopie des Modells, Schale, Schaufenster im ersten Durchgang.
- 05:33 `67aced4` Tests der Bausteine und des Fensters, Fehler daraus behoben.
- 05:43 `6d84757` Ordner für die Nachbarn, Stufe hereingeholt, alle Prüfungen sauber. Als Nächstes: Prüfung durch einen anderen Agenten.
- Runde 1: Kontextmenü am Mac, Tasten der Menüleiste, Einträge hinter einem Dialog.
