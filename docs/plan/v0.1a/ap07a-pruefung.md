# Prüfung AP7a Rahmen des Fensters

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `aae54a66aebeda628`). Was die Leitung zu jedem Befund entschieden hat, steht in `ap07a-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `21254ec` im Zweig `ap/v0.1a/07a-rahmen` (Code zuletzt in `6d84757`) |
| Verglichen mit | `stufe-v0.1a` bei `4faa3a8` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kann ich nicht nachprüfen |

## 1. Urteil

**Nicht bestanden.** Der Lauf bei GitHub auf `21254ec` ist am Mac rot, weil das Kontextmenü dort nicht mit `⇧F10` aufgeht, und am Mac führt das Menü des Systems Aktionen auch hinter einem offenen Dialog und beim Tippen in einem Feld aus. Dazu bleiben drei Gegenproben grün (Wächter-Test für feste Werte, Prüfung des Absenders im Hauptprozess, atomares Schreiben von `window.json`); Architektur, Importgrenzen und Sicherheit des Fensters sind sonst eingehalten.

Eigene Läufe auf Linux: `pnpm check` sauber (8 Schritte), `pnpm test` 99 Dateien / 3689 Tests und Prüfwerkzeug 52/0, `pnpm app:build` und `pnpm app:self-test` sauber, `pnpm test:app` 47/47. GitHub, Lauf 50984611919 auf `21254ec`: Linux grün, Windows grün, **Mac rot**.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| R1 | erfüllt | `apps/desktop/e2e/showcase.test.ts`: „has its five zones…“, Leisten, „keeps to the limits in the smallest window“ | Misst wirklich gegen die Tokens, mit Gleichheit. Bilder Hell und Dunkel decken sich mit Skizze 1. Siehe Befunde 6 und 10 |
| R2 | erfüllt, am Mac offen | `window.test.tsx`, Gruppe „Undo and Redo“; Schaufenster „takes back and repeats…“ | Weg über das Menü des Systems: Befund 2 |
| R3 | nicht erfüllt | `design.config.test.ts` (Gleichheit, erfüllt); `tools/checks/fixed-values.test.ts` | Der Wächter hat Lücken: Befund 3 |
| R4 | erfüllt | `state/model-copy.test.ts` mit zwei Eigenschaftstests; `e2e/app.test.ts` auf drei Systemen | Befund 7 (letztes verlorenes Ereignis) |
| R5 | erfüllt | `state/visibility.test.ts`; `window.test.tsx` „a hidden module“ | Eine Stelle: `state/visibility.ts` |
| R6 | erfüllt | `main/app-menu.test.ts` (2.7 Wort für Wort gelesen und verglichen), `actions/shortcuts.test.ts` | Am Mac prüft der Lauf nur die sieben Menütitel |
| R7 | erfüllt | `app.test.ts` „appearance of the window“ (Neustart, beschädigte Datei), auf drei Systemen grün | „atomar“ ist ungetestet: Befund 5 |
| R8 | nicht erfüllt (Mac) | `components/*.test.tsx`, `e2e/components.test.ts`, Schaufenster „F6“ | Befund 1; Befund 9 |
| R9 | erfüllt | `messages.test.ts`; `window.test.tsx` „errors“ | „Try again“ aus, bis `session.save` angemeldet ist, wie entschieden |
| R10 | erfüllt | `module-uis.test.ts`; `frame-state.test.ts`; `pnpm check` | Navigation entspricht 7.2 und 17.2 |
| R11 | erfüllt | `app.test.ts` „come from the application…“; `icons.test.tsx` (102 Fälle) | Lizenztexte für Plex und Carbon liegen in `THIRD-PARTY-NOTICES.txt` |

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| R4 | `model-copy.ts`: Lücke in `rev` nicht mehr erkannt; Ereignisse während des Neuholens verworfen; `session.ts`: Unlesbares ignoriert; `session.reloaded` nicht übernommen | je `model-copy.test.ts` scheitert |
| R5 | `visibility.ts`: alle Verknüpfungen gezählt; Beiträge bleiben; Objekte bleiben | `visibility.test.ts` und `window.test.tsx` scheitern |
| R6 | Undo und Redo im Menü vertauscht; `Mod+B` doppelt vergeben; `Mod+H` belegt | `app-menu.test.ts`, `shortcuts.test.ts` scheitern |
| R2 | Zusatz bei Undo entfernt; Undo immer an | `window.test.tsx` scheitert |
| R9 | roher Schlüssel statt Satz; `saveFailed` ignoriert; Fehler eines Zuhörers nicht gezeigt | `messages.test.ts`, `window.test.tsx` scheitern |
| R10 | Seite öffnet doppelt | `frame-state.test.ts`, `window.test.tsx` scheitern |
| R7 | beschädigte `window.json` wirft | `window-settings.test.ts` scheitert |
| R7 | `window-settings.ts`: direkt schreiben statt Hilfsdatei und Umbenennen; Anwendung neu gebaut | **kein Test scheitert** (79 Tests in `apps/desktop/src`, 47 an der Anwendung) |
| Schale | `shell.ts:68`: Prüfung von Absender und Herkunft entfernt; Anwendung neu gebaut | **kein Test scheitert** |
| Schale | `shell-messages.ts`: beliebige Aufgabe bei `run` erlaubt | `shell-messages.test.ts` scheitert |
| R1 | `panels.css`: Navigation mit anderer Breite | Schaufenster, 9 Tests scheitern |
| Auftrag 7 | nicht gefangener Fehler aus einem Zeitgeber beim Umschalten einer Leiste | Schaufenster scheitert, `complaints` nennt ihn. Mein erster Versuch traf eine Stelle, die kein Test auslöst |
| Auftrag 7 | `<style>`-Block zur Laufzeit in `mount-app.tsx` | Schaufenster scheitert in allen drei Gruppen |
| R3 | 29 Proben mit festen Werten in `packages/ui`, einer Oberflächen-Seite und `src/renderer` | 17 gefunden, **12 nicht gefunden** (Befund 3) |
| Hooks | Hook hinter einer Bedingung, in `ui` und in `modules/architecture/src/ui` | `react-hooks/rules-of-hooks` meldet beide |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/ui/src/components/menu.tsx:168-187`; `apps/desktop/e2e/components.test.ts:167-169` | Am Mac öffnet `⇧F10` das Kontextmenü nicht. Der Baustein wartet auf das Ereignis `contextmenu` des Browsers; das entsteht am Mac bei dieser Taste nicht. `docs/design.md`, 2.5 und 14.4, verlangen `⇧F10` am Mac. Der Kommentar in Zeile 168 stimmt nur für Windows und Linux. Nötig ist eine eigene Behandlung der Taste | Lauf 50984611919, Job `macos-15` (157400661717): `TimeoutError … waiting for getByRole('menuitem', { name: /Open/ })` nach `Shift+F10`; 46 von 47 Tests grün |
| 2 | muss | `packages/ui/src/state/app.ts:198-200`; `window/use-shortcuts.ts:13` und `:31-32`; `apps/desktop/src/main/app-menu.ts:59-65` | Was aus dem Menü des Systems kommt, läuft ohne die Prüfungen des Tastenwegs. Bei offenem Dialog und im Feld (Kürzel ohne Haupttaste) lässt das Fenster die Taste ohne `preventDefault` durch; am Mac hat jeder Eintrag ein Kürzel in der Menüleiste, also führt sie die Aktion aus. Folgen: Der Dialog sperrt am Mac nicht (8.12), auch nicht gegen Klicks in die Menüleiste, deren Einträge an bleiben; 14.3, Regel 4, ist verletzt, sicher bei `F2`, bei `⇧1` und `⌫` am Mac auszuprobieren (schlimmster Fall: `⌫` im Feld löscht das ausgewählte Objekt). Ein doppeltes Wirken außerhalb von Dialog und Feld sehe ich im Code nicht: Nach dem Ausführen ruft Zeile 41 `preventDefault` | Zwei eigene Proben in `window.test.tsx` (nicht im Zweig): Dialog offen, `⌘Z` nicht verhindert, `pick('edit.undo')` setzt den Titel zurück („SAMD21 co-processor“ statt „New name“). Im Feld: `F2` und `Backspace` nicht verhindert, `pick('object.rename')` und `pick('object.delete')` laufen (`ran: 2`). Der vorhandene Test in Zeile 845 drückt nur die Taste im Fenster |
| 3 | muss | `tools/checks/fixed-values.test.ts:19-20`, `:23`, `:47-62` | Der Wächter findet nicht: Farbnamen außerhalb seiner Liste (`fuchsia`, `coral`, `turquoise`, `darkcyan`, `rebeccapurple`; die Liste hat rund 35 von 148 Namen); Farbe an anderen Eigenschaften in Komponenten (`borderTopColor: 'red'`); Längen als Zahl (`style={{ width: 240 }}`, `padding: 7`, `<svg width={24}>`); die Einheiten `ch`, `vmin`, `dvh`; Dauer, Ebene und Deckkraft (`200ms`, `z-index: 7`). Er findet: hex, `rgb()`, `hsl()`, gängige Farbnamen, Schriftgrößen in px, als Zahl und in Prozent, Längen in px, Grundwerte der Palette, auch in einer Oberflächen-Seite und in `src/renderer`. Der Code selbst ist heute sauber | Ausgabe meiner 29 Proben; im Code nur `44ch` (aus `bausteine.css:590`) und berechnete Werte in `scroll-area.tsx` und `waiting.tsx` |
| 4 | muss | `apps/desktop/src/main/shell.ts:68` | Die Prüfung, dass eine Nachricht der Schale vom eigenen Fenster und von der eigenen Seite kommt, hat keinen Test; `shell.ts` hat gar keine Testdatei. Getestet ist nur die Liste (`readFromWindow`) | Gegenprobe oben |
| 5 | muss | `apps/desktop/src/main/window-settings.ts:71-76` | `06-speicher.md`, Abschnitt 1, verlangt atomares Schreiben. Der Code tut es, aber kein Test hält es fest; „leaves no half-written file behind“ sucht nur nach einer übrig gebliebenen Datei | Gegenprobe oben |
| 6 | sollte | `packages/ui/src/window/panels.css:332-334` | Bei der kleinsten Breite der Arbeitsfläche verschwindet der Satz eines Befunds mit „Show in Finder“ ganz, und die Aktion stößt an den Rand (2.1, Regel 4: kürzen mit Auslassungspunkten). Fest sind 104 + 240 + 36 + 20 = 400 von 480. Der Bericht sagt in Abschnitt 5, der Objekt-Verweis gebe Breite ab; im Code ist die Spalte fest | `apps/desktop/dist/pictures/window-smallest.png` und `tabs-more.png`, je erste Zeile der Prüfleiste |
| 7 | sollte | `packages/ui/src/state/session.ts:195-199`, `:220-224`; `state/model-copy.ts:47-48` | Ein verlorenes Ereignis fällt erst beim nächsten Ereignis auf. Die Revision in der Antwort von `session.execute`, `undo` und `redo` wird nicht verglichen; nach Regel 7 in `02-befehle.md` hieße „Antwort neuer als Kopie“ sicher: neu holen | `model-copy.test.ts:291`, Kommentar „The next change that arrives shows that something is missing“ |
| 8 | sollte | `apps/desktop/src/main/data-folder.ts:16` | Zweite Funktion für das Datenverzeichnis neben `dataFolder` aus `@platform/store` (`packages/store/src/data-folder.ts:11`, seit AP5 im Stufen-Zweig). Der Bericht bittet AP6b, die neue zu nehmen; dann gibt es eine Regel an zwei Stellen | `packages/store/src/index.ts:3` |
| 9 | sollte | `packages/ui/src/window/review.tsx:181`, `:201` | „Restore backup“ am Befund zum ersetzten Wurzelelement ist per Tastatur nicht erreichbar: Der Knopf hat `tabIndex={-1}`, und `↵` auf der Zeile führt „Show“ aus | Code gelesen |
| 10 | sollte | `apps/desktop/e2e/showcase.test.ts:103` | Die Höhe der Reiter wird nur auf ±5 geprüft (`toBeCloseTo(tabs, -1)`), alle anderen Maße genau | Code gelesen |
| 11 | sollte | `packages/modules/architecture/src/ui/index.ts`; `packages/modules/architecture/package.json` | Für die Nachbarn: AP9 und AP10 müssen beide diese eine Datei ändern, um ihren Seiten `content` zu geben, und beide `react` in die `package.json` des Moduls eintragen (fehlt dort). Alle fünf Pakete hängen außerdem an `packages/texts/src/index.ts` an. Besser jetzt: `react` eintragen und je Seite eine eigene Datei vorsehen | Lint-Probe im Modul: „type could not be resolved“ für `react` |

Zu den übrigen Fragen der Leitung, ohne Befund:

- **Sicherheit:** `page-address.ts`, `session-rules.ts`, `app-pages.ts`, `self-test.ts` und die Bau-Einstellungen sind unverändert. `window-options.ts` hat dieselben Sicherheitseinstellungen wie zuvor. Die Brücke gibt genau drei Funktionen (`requestServicePort`, `sendToShell`, `onShellMessage`); der Test an der Anwendung prüft das.
- **Nachrichten der Schale:** feste Liste mit strengen Regeln, auf beiden Seiten geprüft. Eine Nachricht außerhalb der Liste, die der Hauptprozess annimmt, habe ich nicht gefunden. Der Zusatz bei Undo ist nur der Name des Befehls (`packages/texts/src/commands.ts`: Typnamen und Zahlen), kein Inhalt des Modells. Der Hauptprozess enthält keine Fachlogik.
- **Bündel:** In `apps/desktop/out` und in `app.asar` kein Treffer für 16 Kennzeichen von Ersatz-Dienst, Schaufenster und Testwerkzeug; die Kontrolle mit einem Text der Anwendung trifft. Im Code des Fensters kein `node:` und kein Electron.
- **Geschützte Dateien:** nur die Regeln für React Hooks, eine Zeile in `package.json` und der neue Test. Nichts gelockert.
- **AP6b:** `packages/host`, `src/service/**` und `service-process.ts` sind nicht angefasst.
- **Texte:** Die Tooltips der Leisten und „Menu“ stehen in 17.6. Die abgeleiteten Texte des Berichts passen zu 17.1.

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| `pnpm test`: 99 Dateien, 3689 Tests; `pnpm test:app`: 47 | ja | selbst ausgeführt, gleiche Zahlen |
| Lauf 50983545731 auf Linux zu `6d84757` bestanden | ja | `gh api`, lesend |
| Gegenprobe im Wächter-Test mit 15 Fällen | ja | abgezählt |
| Regeln für Hooks greifen | ja | eigene Probe |
| Kein Testcode in der gebauten Anwendung | ja | Suche im Bündel |
| „Im schmalen Fenster gibt der Objekt-Verweis der Prüfleiste Breite ab“ | **nein** | `panels.css:332-334` und zwei Bilder (Befund 6) |
| `window-options.test.ts`: alle alten Prüfungen noch da | ja | Diff gelesen |
| `app.test.ts` liest statt der alten Seite das Fenster | ja, mit Einschränkung | Die Werte aus `app.info` (Version, Format, Protokoll, System) vergleicht der Test nicht mehr, nur noch „bereit“. Der Auftrag, Abschnitt 5, erlaubt das |
| Abhängigkeiten nur aus Abschnitt 8, Versionen aus `07-pakete.md` | ja | Zeile für Zeile verglichen |
| Abweichungen von der Architektur: keine | ja, bis auf Befund 8 | Importgrenzen über `pnpm check`, öffentliche Einstiege gelesen |

## 6. Nicht geprüft

- **Mac und Windows von Hand.** Der Lauf legt keine Bilder ab, also habe ich weder den Sitz der Fensterknöpfe am Mac (die Höhe 14 in `window-options.ts:15` ist angenommen) noch die Menüleiste gesehen. Ob ein Kürzel am Mac wirklich an die Menüleiste geht, wenn das Fenster es durchlässt, folgt aus dem Code und der Beschreibung von Electron, nicht aus einem Versuch. Das Protokoll des Windows-Jobs habe ich nicht gelesen, nur sein Ergebnis.
- **Bausteine im Einzelnen.** `select.tsx`, `field.tsx`, `toggles.tsx`, `tooltip.tsx` und `popover.tsx` habe ich nicht Zeile für Zeile gelesen; ich stütze mich auf ihre Tests und auf das Bild `components-light.png`. Dialog, Rollbalken, Menü und Meldung habe ich gelesen. Die Bilder der Bausteine in Dunkel und im Kontrastmodus habe ich nicht angesehen.
- **Stilregeln gegen `bausteine.css`** nicht Zeile für Zeile; verglichen habe ich die Bilder des Fensters in Hell und Dunkel mit Skizze 1. Die Musterseite `01-fenster.html` habe ich nicht im Browser geöffnet.
- „About“, Vollbild, Ausschneiden, Kopieren, Einfügen in ihrer Wirkung; Ziehen des Fensters; Vorleseprogramme.
- Ein Projekt gegen den echten Dienst (kommt mit AP6b).

Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07a/` (`check.log`, `test.log`, `app.log`, `mutate.out`, `gpA-app.log`, `gpB.log`, `gpC2.log`, `gpD.log`, `fv.log`, `ci-mac.log`). Hinweis: Anfangs habe ich `check.log` und `test.log` direkt in den gemeinsamen Ordner `/tmp/claude-0/s/369326977726/scratchpad/` geschrieben; gleichnamige Dateien anderer Sitzungen dort sind überschrieben. Mein Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aae54a66aebeda628` steht sauber auf `21254ec`; nichts ist committet oder hochgeladen.

---

# Nachtrag: Nachprüfung AP7a Rahmen, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: Das Paket wird mit diesem Stand zusammengeführt; N1 bis N3 behebt der Bau-Agent gleich danach in Runde 2 (`ap07a-auftrag.md`, „Korrektur, Runde 2“), bevor ein anderes Paket `object.delete` oder `object.rename` anmeldet.

Geprüft: `d43a7b3` im Zweig `ap/v0.1a/07a-rahmen` (Code zuletzt in `77f0a04`), gegen meinen Stand `21254ec`. Modell: Fable 5.2 (`claude-fable-5-2`).

## 1. Urteil

**Bestanden mit Auflagen.** Alle elf Befunde sind geschlossen, und jede Gegenprobe scheitert jetzt. Es gibt einen neuen Fall am Mac (N1), der heute noch nicht wirkt, aber mit dem Inspector zum Fehler wird, und der Wächter-Test ist an einigen Stellen strenger, als die nächsten Pakete es vertragen (N2).

Eigene Läufe auf Linux: `pnpm check` sauber, `pnpm test` 100 Dateien / 3761 Tests und Prüfwerkzeug 52/0, `pnpm app:build` sauber, `pnpm test:app` 49/49. Lauf 50992826470 auf `d43a7b3`, lesend abgefragt: Linux, Mac und Windows grün (Mac 53 Tests an der Anwendung, Windows 49).

## 2. Befunde aus dem Prüfbericht

| Nr. | Stand | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | geschlossen | `e2e/components.test.ts` „menus, popovers and lists…“, am Mac grün; `overlays.test.tsx` (Mac, Windows, Linux) | `menu.tsx` löst am Mac bei `⇧F10` selbst das Ereignis aus. Dazu am Mac ein Test für den Klick mit `⌃` |
| 2 | geschlossen, siehe N1 | `window.test.tsx`, Gruppe „the menu bar of a Mac…“; `showcase.test.ts` „lets the menu of the system reach neither…“ (drei Systeme) und „real keys…“ (Mac) | Lösung unten |
| 3 | geschlossen, siehe N2 und N3 | `tools/checks/fixed-values.test.ts` | Alle meine 29 Proben werden gefunden |
| 4 | geschlossen | `src/main/shell.test.ts` (5 Fälle) | Gegenprobe scheitert |
| 5 | geschlossen | `window-settings.test.ts` „leaves the old file whole…“ | Gegenprobe scheitert |
| 6 | geschlossen | `showcase.test.ts` „keeps to the limits…“ | Bild `window-smallest.png` angesehen: Satz gekürzt, Aktion mit Rand. Der Bericht ist berichtigt |
| 7 | geschlossen | `model-copy.test.ts` „notices from the answer…“ (drei Aufrufe), „notices from a gap…“ | Antwort unten |
| 8 | geschlossen | `data-folder.test.ts` | Eine Stelle: `dataFolder` aus `@platform/store`; `currentDataFolder` ist nur die Hülle für Tests und Selbsttest |
| 9 | geschlossen | `window.test.tsx` „offers the backup for a replaced root element…“ | `↵` führt die Aktion der Zeile aus; ist sie aus, zeigt es das Objekt |
| 10 | geschlossen | `showcase.test.ts`, Zeile der Reiter und aktiver Reiter genau | |
| 11 | geschlossen | `module-uis.test.ts` | Sieben Seiten, je eine Datei; `react` steht in den drei `package.json`. AP9 und AP10 ändern keine gemeinsame Datei mehr |

**Zu 1 und 2 am Mac.** Im Protokoll des Mac-Auftrags laufen die vier Tests der Gruppe „real keys, which pass the menu bar of the system“ wirklich (Zeile „only on darwin, ran on darwin“), und alle sind grün. Sie tippen über `osascript` und System Events, also auf dem Weg der Tastatur:
- `⌘J` wirkt einmal, nicht zweimal.
- `⌫` außerhalb eines Felds führt `object.delete` genau einmal aus.
- Im Feld kommt „ab!“ an, `⌫` löscht ein Zeichen, `F2` und `⇧1` lösen nichts aus.
- Hinter dem Dialog wirken `⌘J` und `⌫` nicht.

**Wie es gelöst ist:** beides. `window/reach.ts` entscheidet an einer Stelle. Der gemeldete Zustand des Menüs folgt Fokus und Dialog (`app-window.tsx:113`): Ein Eintrag außer Reichweite ist deaktiviert, und dann lässt der Mac die Taste der Seite. Zusätzlich verwirft das Fenster die Aktion (`state/app.ts:200`), falls das Menü dem Fokus noch nicht gefolgt ist; in dieser kurzen Spanne geht höchstens ein Tastendruck verloren, es wird nichts gelöscht.

**Unter Windows** gilt das für den Menü-Knopf nicht: Seine Einträge laufen ohne diese Prüfung (`window/app-menu-items.ts:60`). Bei offenem Dialog ist er nicht erreichbar. Steht der Fokus in einem Feld, bleiben „Rename“ und „Delete“ dort an und laufen beim Klick; am Mac sind sie dann aus. Das ist ein Unterschied, aber kein Fehler.

**Zu 7.** Die Änderung am Test „stays right if the answer came before the event“ ist begründet: Früher blieb die Kopie bis zum Ereignis alt, jetzt holt sie den Stand bei der Antwort. Der Test prüft das und danach, dass das verspätete Ereignis nichts verdirbt. Eine Schleife sehe ich nicht: Nach dem Neuholen ist die Kopie mindestens so neu wie die Antwort. Ohne Verlust fragt niemand neu; der Test hält fest, dass nur `session.execute` gerufen wird. Kommt eine Antwort an, während schon neu geholt wird, gibt es einen zusätzlichen Abruf, mehr nicht. Kommt die Antwort vor dem Ereignis, fehlt in diesem Fall die Meldung „Undid: …“, weil das Ereignis dann nichts mehr ändert.

**Geschützte Dateien.** `git diff 21254ec d43a7b3` über `tools/`, `eslint.config.mjs`, `.dependency-cruiser.mjs`, `tsconfig/`, `.github/` und `package.json` zeigt nur `tools/checks/fixed-values.test.ts`. Die vier Ausnahmen stehen einzeln mit Datei, genauem Wert und Grund da, keine nach Muster; ein eigener Test scheitert, wenn eine nicht mehr gebraucht wird.

**Tests der Runde.** Kein Test ist gelockert. Ersetzt sind „fetches the whole state after an event was lost“ (durch zwei schärfere) und die Fälle in `data-folder.test.ts` (die Pfade je System prüft `packages/store`).

## 3. Gegenproben

| Zu | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| 4 | `shell.ts`: beide Prüfungen entfernt; nur Herkunft; nur Absender | `shell.test.ts` scheitert mit 3, 2 und 1 Fall |
| 5 | `window-settings.ts`: direkt schreiben | „leaves the old file whole…“ scheitert |
| 3 | meine 29 Proben gegen die neue Suche | 29 von 29 gefunden |
| 7 | Vergleich mit der Antwort abgeschaltet; Lücke zwischen Ereignissen nicht erkannt | `model-copy.test.ts` scheitert (5 Tests; 1 Test) |
| 2 | `reach.ts` ohne Dialog; ohne Feld; `app.ts` ohne Prüfung; Menü folgt nicht; Zähler der Dialoge steigt nie | `window.test.tsx` scheitert in jedem der fünf Fälle |
| 2 | `reach.ts` ohne Dialog, am Schaufenster | „lets the menu of the system reach neither…“ scheitert |
| 1 | `menu.tsx` ohne die eigene Behandlung | `overlays.test.tsx`, Fall „MacIntel“, scheitert |
| 6 | `panels.css`: Spalten wie in Runde 0 | „keeps to the limits…“ scheitert |
| 9 | `review.tsx`: `↵` wie in Runde 0 | „offers the backup…“ scheitert |
| 10 | Zeile der Reiter 2 niedriger | „has its five zones…“ scheitert; die alte Prüfung mit ±5 hätte es durchgelassen |

Damit prüfen auch die Tests zu 6, 9, 10 und zum Menü hinter einem Dialog, die der Bau-Agent am alten Stand nicht scheitern sah, das Richtige.

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | muss, spätestens bevor ein Paket `object.delete` oder `object.rename` anmeldet (AP8, AP9, AP11) | `packages/ui/src/window/reach.ts:17`; `components/select.tsx:141-143` | `reach.ts` kennt nur Textfelder und Dialoge. Ein Baustein, der `⌫` selbst braucht und kein Textfeld ist, verliert die Taste am Mac an die Menüleiste. Das betrifft die Mehrfachauswahl (8.4: `⌫` entfernt den letzten Wert) und Einträge einer offenen Liste. Im Inspector hieße das: Objekt ausgewählt, Fokus in „Disciplines“, `⌫` löscht das Objekt statt des Etiketts. Heute wirkt es nicht, weil niemand `object.delete` anmeldet. Dieselbe Lücke gilt bei offenem Menü oder Popover ohne Feld, dort auf beiden Wegen. Vorschlag: Der Baustein meldet die Tasten an, die er selbst braucht, oder Einträge mit Kürzel ohne Haupttaste gelten nur in Zonen, die Objekte zeigen | Eigene Probe in `window.test.tsx` (nicht im Zweig): Fokus auf einem Element wie in `select.tsx`, das `⌫` selbst behandelt; gemeldeter Zustand `object.delete` ist an, `pick('object.delete')` läuft (`objectDeleted: 1`). Dass die Menüleiste Tasten ohne `⌘` vor der Seite bekommt, sagt der Kommentar in `reach.ts` und zeigt der Mac-Test im Feld. Am Mac selbst habe ich es nicht ausprobiert |
| N2 | sollte | `tools/checks/fixed-values.test.ts:96`, `:149`, `:178`, `:185-187`, `:221` | Der Wächter lässt `var(--…)`, `0`, `100%`, `1fr`, `calc()` mit Tokens und berechnete Werte ohne Zahl durch. Er schlägt aber an bei: berechneten Werten mit einer Zahl (`left: x - width / 2`, `cx={w / 2}`, `Math.round(h * 0.5)`); `z-index: 0`; Objekten außerhalb von Stilen, deren Schlüssel wie Stileigenschaften heißen (`{ left: 1, right: -1 }`, `{ width: z.int().min(1) }`, `fitView({ padding: 0.1 })`); Texten wie `'5s timeout'`; `list-style: disc`, `image-rendering: pixelated`, `--align: start`. Jede Ausnahme steht in einer geschützten Datei, also braucht jedes spätere Paket dafür das Etikett `regeln`. Am meisten trifft es AP10. Zu entscheiden: ob Teilen und Malnehmen als „berechnet“ gilt, und wo Ausnahmen stehen dürfen | 43 eigene Proben mit Erlaubtem; 13 davon gemeldet |
| N3 | sollte | `tools/checks/fixed-values.test.ts:149`, `:185-187` | Lücken, eine davon neu gegenüber Runde 0: `fontFamily: 'Arial'` in einer Komponente wird nicht mehr gefunden (der alte Test fand es). Außerdem nicht gefunden: `const width = 240; style={{ width }}` (Kurzschreibweise), `const c = 'red'; style={{ color: c }}`, `const W = 120 * 2` | 21 weitere Proben; 7 nicht gefunden, davon 2 ohne Belang (`canvas`, ungültiges CSS) und eine, die die Inhaltsrichtlinie ohnehin sperrt |

## 5. Nicht geprüft

- Mac und Windows von Hand; ich stütze mich auf die Protokolle des Laufs. Aus dem Windows-Protokoll habe ich nur die Namen und Ergebnisse der neuen Tests gelesen.
- Eine echte Eingabemethode (IME): Der Fokus steht dabei in einem Textfeld, also greift die Prüfung; ausprobiert habe ich es nicht.
- Die 65 Proben des Bau-Agenten einzeln; sie liefen im Test mit.
- Bausteine, die die Runde nicht angefasst hat, habe ich nicht erneut gelesen.

Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07a/r1/` (`check.log`, `test.log`, `app.log`, `mutate.out`, `fv-probe.ts`, `fv-probe.out`, `G6.log`, `G10.log`, `G2a-e2e.log`, `ci-mac.log`, `ci-win.log`). Mein Arbeitsverzeichnis steht sauber auf `d43a7b3`; nichts ist committet oder hochgeladen.

---

# Nachtrag: Nachprüfung AP7a Rahmen, Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (482.447 Tokens insgesamt, drei Durchgänge). Entscheidung der Leitung: Runde 2 wird zusammengeführt. R2-1 und R2-3 baut der Bau-Agent von AP9 mit ein (`ap09-auftrag.md`, „Nachtrag vom 22.12.“), damit kein dritter Bau-Agent läuft; R2-2 hat die Leitung in `docs/design.md` eingetragen.

Geprüft: `512351b` im Zweig `ap/v0.1a/07a-rahmen` (Code zuletzt in `b36248b`), gegen meinen Stand `d43a7b3`. Modell: Fable 5.2 (`claude-fable-5-2`).

## 1. Urteil

**Bestanden mit Auflagen.** N1 bis N4 sind geschlossen, und die Gegenproben scheitern. Neu ist eine Lücke, die erst mit AP9 und AP10 sichtbar wird: Nach dem Wechsel des Reiters steht der Fokus außerhalb der Ansicht mit Objekten, und dann wirken `⇧1`, `F2` und `⌫` nicht (R2-1).

Ausgeführt habe ich nur das Nötige: `fixed-values.test.ts`, `window.test.tsx` und `packages/ui/src/state` (5 Dateien, 251 Tests, grün), dazu meine Proben. Lauf 51000633871 auf `512351b`, lesend abgefragt: Linux, Mac und Windows grün.

## 2. Je Punkt

| Punkt | Stand | Beleg |
| --- | --- | --- |
| N1 | geschlossen | `window.test.tsx`, Gruppe „keys without a main key“: acht Lagen, Mac und Windows, alle drei Wege. Am Mac lief „belong to a control that needs them itself“ mit echten Tasten und ist grün (Protokoll, Zeile „only on darwin, ran on darwin“): `⌫` in der Mehrfachauswahl entfernt das Etikett, auch bei offener Liste, die Aktion läuft nicht. „offers in its menu what the object with the focus allows…“ (Menü-Knopf) ist auf dem Mac-Auftrag ebenfalls grün |
| N2 | geschlossen | Meine 43 erlaubten Proben: 0 gemeldet (vorher 13). Die Zahl des Berichts stimmt |
| N3 | geschlossen | Meine 29 verbotenen: 29 gefunden. Die 21 weiteren: 20 gefunden, die letzte ist ungültiges CSS (`margin: 4`). `fontFamily` wird wieder gefunden. Stimmt mit dem Bericht |
| N4 | geschlossen | `window.test.tsx`, Gruppe „a selected link“: bleibt bei einer Änderung, fällt beim Löschen und beim Ausblenden eines Endes heraus |

**Zu N1, wie es wirkt.** `window/reach.ts` ist die eine Stelle für Tasten, Menüleiste und Menü-Knopf. Eine Taste ohne Haupttaste meint nur dann ein Objekt, wenn der Fokus auf der Fläche einer Ansicht mit `objectArea(…)` steht oder dort auf einem Element mit der Rolle `group`, `row`, `rowheader`, `gridcell` oder `treeitem`. Innerhalb einer solchen Ansicht:
- Eine Zelle im Bearbeiten ist ein Textfeld und behält die Taste.
- Eine Auswahl in einer Zeile hat die Rolle `combobox` und behält sie.
- Ein offenes Menü oder Popover hängt am Ende der Seite, also außerhalb der Ansicht, und behält sie.

Vergisst ein Paket `objectArea`, wirkt die Taste nicht; das schadet nicht und fällt auf. Falsch machen kann es ein Paket nur so: Es gibt einem Bedienelement, das `⌫` selbst braucht, eine der fünf Rollen. Das merkt kein Test; der Bericht nennt die Rollen den Nachbarn.

**Zu Punkt 2, Vereinbarkeit mit dem Design.** Einen versprochenen Weg verliert der Nutzer nicht: Mit Fokus im Inspector bleibt „Delete“ über „More actions“ im Kopf (11.1, das Kontextmenü des Objekts läuft nicht über diese Prüfung), dazu das Kontextmenü am Objekt. Es weicht aber von 14.4 ab: Dort gilt „Löschen“ für „ausgewählte Objekte und Verknüpfungen“, jetzt nur mit Fokus in der Ansicht. Der Nutzer sieht das an grauen Einträgen. Das gehört nach `CLAUDE.md`, Abschnitt 3, in `docs/design.md` unter „Änderungen seit der Design-Runde“ und dem Nutzer gesagt. Für AP11: Die Befehlspalette nimmt den Fokus weg; sie muss wie der Menü-Knopf nach dem Fokus davor fragen, sonst sind diese Einträge dort immer grau (2.7, Regel 4).

**Zu Punkt 3.** `git diff d43a7b3 512351b` über die geschützten Orte zeigt nur `tools/checks/fixed-values.test.ts`. Es bleibt eine Ausnahme (`44ch`). Durchgerutscht ist nichts Verbotenes: Von 41 neuen Proben (feste Länge als Summand, in `Math.max`, hinter `??`, über eine Konstante oder ein Objekt derselben Datei, feste Farbe, feste Schriftgröße, `1 * 240`) werden 38 gefunden. Die drei übrigen sind genau die Grenzen, die im Kopf des Tests stehen: Zahl als Faktor (`n * 24`), spätere Zuweisung, Wert aus einer Funktion.

**Zu Punkt 5.** Die zwei angepassten Tests sind begründet: Beide erwarteten `⌫` ohne Ansicht und prüfen dasselbe jetzt in einer Ansicht mit Objekten. Sonst ist kein Test gelockert; im Wächter ist keine frühere Probe entfallen.

## 3. Gegenproben

| Zu | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| N1 | jedes Element in der Ansicht zählt als Objekt; Rolle zählt auch außerhalb; Menü-Knopf fragt nicht; Tasten fragen nicht | `window.test.tsx` scheitert in allen vier Fällen |
| N1 | `reach.ts:31` ohne die Prüfung auf ein Textfeld | **kein Test scheitert** (R2-3) |
| N4 | Verknüpfung zählt nie als sichtbar; bleibt trotz ausgeblendetem Ende | „a selected link“ scheitert (3 Tests; 1 Test) |

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| R2-1 | sollte, bevor AP9 und AP10 zusammengeführt werden | `packages/ui/src/window/workspace.tsx:30` | Wird ein Reiter aktiv, setzt der Rahmen den Fokus auf die Hülle `.workspace__view`. Sie liegt über der Fläche mit `objectArea`, nicht darin. Bis der Nutzer in die Ansicht klickt oder `⇥` drückt, wirken `⇧1`, `F2` und `⌫` nicht, und ihre Einträge im Menü sind grau. Das widerspricht 14.2, Regel 7, zusammen mit 14.4 („Alles zeigen `⇧1`, Graph“). Vorschlag: Der Rahmen gibt den Fokus an die Fläche der Ansicht weiter, wenn sie eine hat. Der Bericht sagt den Nachbarn dazu nichts | Eigene Probe in `window.test.tsx` (nicht im Zweig): Seite mit `objectArea('graph.zoom-to-fit')`, Reiter über die Navigation geöffnet; Fokus auf `workspace__view`, Eintrag im Menü aus, `⇧1` läuft nicht (`ran: 0`) |
| R2-2 | sollte, für die Leitung | `docs/design.md`, 14.4 | Die Abweichung „Löschen nur mit Fokus in der Ansicht“ steht nur im Bericht, nicht im Design (siehe oben) | Bericht, „Entscheidung zu N1“ |
| R2-3 | sollte, klein | `packages/ui/src/window/reach.ts:31` | Die Prüfung auf ein Textfeld in der Ansicht hat keinen eigenen Test. Sie zählt nur, wenn ein Textfeld selbst eine der fünf Rollen trägt, etwa eine Zelle, die als Ganzes bearbeitbar ist | Gegenprobe oben |

## 5. Nicht geprüft

- `pnpm check`, `pnpm test` und `pnpm test:app` als Ganzes (fährt die Leitung); die Tests am Schaufenster habe ich nicht selbst laufen lassen, sondern im Mac-Protokoll gelesen. Das Windows-Protokoll habe ich nicht gelesen, nur das Ergebnis.
- Mac von Hand. Ob React Flow den Klick neben die Objekte zur Fläche durchlässt, klärt AP10.

Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07a/r2/` (`unit.log`, `fv-probe.ts`, `fv-probe.out`, `mutate.out`, `ci-mac.log`). Mein Arbeitsverzeichnis steht sauber auf `512351b`; nichts ist committet oder hochgeladen.
