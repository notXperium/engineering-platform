# Prüfung AP2 Nacharbeit an der Oberfläche

| | |
| --- | --- |
| Geprüfter Commit | `3a2db04` im Zweig `ap/v0.1b/02-nacharbeit` (Code zuletzt in `2498362`, danach nur der Bericht; nachgesehen) |
| Verglichen mit | `stufe-v0.1b`, Abzweig bei `0126bb6` (80 Dateien, alle im erlaubten Bereich des Auftrags) |
| Modell | Fable 5.2, hoch |
| Geprüft | 31.12.2026, 18:52 bis 19:39 UTC, nur Linux |

## 1. Urteil

**Bestanden mit Auflagen.** Alle sieben Abnahmepunkte sind durch Tests belegt, alle 20 von mir eingebauten Fehler wurden bemerkt, die drei Prüfbefehle sind bei mir sauber, und die Architektur ist eingehalten. Kein Befund der Stufe „muss“; sechs der Stufe „sollte“, darunter ein kleiner Rückschritt (Befund 1).

Selbst ausgeführt auf `3a2db04`: `pnpm check` sauber (62 s); `pnpm test` 5.216 Tests in 157 Dateien, `handmodell-check` 52 bestanden, Ausgang 0 (220 s nach 888 s Warten); `pnpm app:build` und `pnpm app:self-test` (`SELF-TEST-OK`); `pnpm test:app` 411 Tests in 30 Dateien (992 s). Dieselben Zahlen wie im Bericht.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `e2e/graph-actions.test.ts`, „what is selected but not shown in the graph“ (3 Tests); `actions/registry.test.ts` | Taste, Kontextmenü und Inspector je einzeln geprüft |
| 2 | erfüllt | `e2e/closing-dialog.test.ts`, „… twenty times in a row“ | `acceptance.test.ts` besteht ohne sein Abwarten, hier aber auch mit dem alten Fehler; der Beleg ist der neue Test |
| 3 | erfüllt | `e2e/graph-actions.test.ts`, „"Link to" for a box outside of what can be seen“ (4 Tests) | Bild `graph-link-to-outside.png` angesehen |
| 4 | erfüllt | `table/view-config.test.ts`; `e2e/table.test.ts` (Breiten, kein Querrollen, schmale Zahl, Greiffläche) | Werte gleich `docs/design.md` 10.1 im Zweig der Stufe (Zahl 100, L-73). Bild `table-widths-elements.png`: Titel 240, kein Rollbalken, „150 g Total“ ganz |
| 5 | erfüllt | `e2e/table.test.ts`, drei Tests „takes an element out …“ | mit Undo; auch ohne Gruppe und im vollen Fenster |
| 6 | erfüllt | `inspector.test.tsx`, `object-table.test.tsx`, `value-text.test.ts`, `field-input.test.tsx` | alle acht Fälle des Auftrags, je im Inspector und in der Zelle |
| 7 | erfüllt | `e2e/palette.test.ts`, „shows the part of a long title …“ | 120 Zeichen; Fundstellen ab Zeichen 94 und ab Zeichen 100; Kennung sichtbar, Gewicht 600 |

Allgemein: Neue Texte stehen in `packages/texts` (nur `tables.ts`). Kein Test gelöscht oder übersprungen, keine Prüfregel geändert (`tools/`, `eslint.config.mjs` unberührt).

## 3. Gegenproben

Alle in einer eigenen Kopie des Standes, danach entfernt. „e2e“ heißt: gebaute Anwendung neu gebaut, Datei einzeln gefahren.

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 1 | `use-graph-keys.ts`: Leertaste nimmt wieder `toggleSelected` | „is not meant by the space bar …“ scheitert (2 gewählt) |
| 1 | `graph-actions.tsx`: Auswahl nicht mehr auf Gezeigtes gefiltert | „stays selected for the inspector …“ scheitert (Dialog nach Backspace) |
| 1 | `registry.ts`: `beside` gleich der Ansicht | `registry.test.ts` und vier e2e-Tests scheitern, auch die beiden auf `runBeside` umgestellten |
| 2 | `dialog.tsx`: `LetsEscapeThrough` entfernt | „twenty times in a row“ scheitert in Runde 1; `acceptance.test.ts` bleibt grün (siehe Tabelle 2) |
| 2, 7 des Auftrags | `dialog.tsx`, `popover.tsx`: eigene Behandlung von Esc entfernt | `components.test.ts` „a dialog darkens the window …“ und ein Test in `inspector.test.ts` scheitern |
| 3 | `graph-actions.tsx`: Kasten nicht herholen; getrennt: Ort nicht begrenzen | „opens at the box, which comes into sight“ scheitert; „opens at the edge …“ scheitert (106 statt mindestens 196) |
| 4 | `view-config.ts`: immer 160 | `view-config.test.ts` und sieben e2e-Tests scheitern |
| 4 (L-73) | `table.css`: Regel der letzten Greiffläche entfernt; getrennt: Regel der schmalen Zahl entfernt | „need no scrolling …“ und „keeps the grip …“ scheitern mit 3 px; „gives way with "Total" first“ scheitert |
| 5 | `structure-tree.tsx`: „Not placed“ ist kein Ziel | alle drei Tests scheitern |
| 6 | `value-text.ts`: Punkt zählt nicht als Tausenderzeichen | 19 Tests in vier Dateien und der e2e-Test scheitern |
| 7 | `command-palette.tsx`: Titel beginnt nie später | Test scheitert („Bracket for the long flat c“) |
| Bewegungen | `menu.css`: Namen, von denen einer den anderen enthält; `dialog.css`: ohne angehaltenes „fade-in“ | „fades away all the same“ (Aufblitzen 1 statt unter 0,1) und der Namenstest scheitern |
| Meldung, Menü | `toast.tsx`: sofort aus der Liste; `menu.tsx`: Klick auf den Knopf nicht ausgenommen | „and a toast“ und „can be opened again …“ scheitern |
| Erster Buchstabe | `editor.ts`: nichts wird gehalten | „loses no letter …“ scheitert in Runde 1 („dio 2“) |
| Tooltip, Fokus | `tooltip.tsx`: wartet immer; `use-kept-focus.ts`: beobachtet wieder die ganze Seite | `cursor-tooltip.test.tsx` und `use-kept-focus.test.tsx` scheitern |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | sollte | `packages/ui/src/components/dialog.tsx:118`, `popover.tsx:41` | Rückschritt: Ein Esc, das nur das Zusammensetzen eines Zeichens abbricht (Eingabemethode, auf dem Mac auch Akzenttasten), schließt jetzt Dialog und Popover. Die Bibliothek lässt dieses Esc absichtlich liegen; die neue eigene Behandlung fragt nur `defaultPrevented`. Abhilfe: dort `event.nativeEvent.isComposing` ausnehmen, mit Test | In jsdom nachgestellt (Esc mit `isComposing: true` in einem Feld): Stand des Pakets `onClose` 1-mal, Popover `onOpenChange(false)`; Stand `0126bb6` 0-mal. Am echten Mac nicht geprüft |
| 2 | sollte | `packages/ui/src/actions/registry.ts:143-146`, `window/app-window.tsx:116-122` | Das Menü des Systems (Mac) bekommt immer den Stand der Ansicht, auch wenn der Fokus im Inspector steht. Zeigt der Graph nichts von der Auswahl, ist dort „Link to“ aus, obwohl es vom Inspector aus gilt; das Menü unter Windows und die Palette fragen schon nach dem Ort des Fokus (`actionsAt`). `⌘L` wirkt weiter | Versuch: zwei Handler, der zweite `isPartial` und aus: `menuState()` meldet aus, `beside.state` an |
| 3 | sollte | `apps/desktop/e2e/components.test.ts:292`, `:328-330`; `closing-dialog.test.ts:95` | Neue Tests mit festen Zeitfenstern ohne `limitHere`: Die Fläche muss nach 1 s noch erscheinen, das Ausblenden zwischen 850 und 1.500 ms dauern, und im Test mit 20 Runden muss alles zwischen Antwort und Esc in 1 s liegen (die anderen Tests der Datei nehmen 3 s). Ein langsamer Rechner lässt sie scheitern, nie fälschlich bestehen | Fenster im 20-Runden-Test hier gemessen: 130 bis 187 ms von 1.000 (zwei Läufe, `ap02-pruefung-fenster-esc.txt`). Hier auch grün, während ein zweiter voller Lauf nebenher lief |
| 4 | sollte | `docs/plan/v0.1b/ap02-bericht.md:107-119`, `:151` | Zahlen ohne Rohdaten im Zweig: die Tabelle der Bewegungen (241, 240, „vorher 16“, 100, 97, 92, 146 ms) und „40 bis 140 ms“. Kein Test gibt sie aus | im Zweig gesucht; nur der Bericht nennt sie |
| 5 | sollte (Leitung) | `packages/ui/src/components/fading.tsx:1`; `docs/architecture/07-pakete.md:31` | Der Einstieg `radix-ui/internal` ist nirgends festgehalten. Vorschlag: Hinweis in `07-pakete.md` wie bei CodeMirror („bei jedem Wechsel der Version von `radix-ui` müssen `closing-dialog.test.ts` und `components.test.ts` laufen“). `useControllableState` lässt sich durch wenige eigene Zeilen ersetzen; dann bleibt nur `DismissableLayer` | siehe Antwort a |
| 6 | sollte | `packages/ui/src/graph/editor.ts:670-678`, `early-keys.ts:19-44` | Das Halten der Tasten endet nur durch das Feld, zwei Bilder nach der Antwort des Dienstes oder einen Klick. Es hat keine Zeitgrenze und kein `finally`: Bleibt die Antwort aus oder wirft `linkStep`, verschluckt das Fenster Buchstaben, Leertaste und Rücktaste außerhalb von Textfeldern bis zum nächsten Klick | Code gelesen; `call` im Dienst-Zugang lehnt nie ab, der Fall ist also selten |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 5.216 Tests in 157 Dateien; 411 Tests in 30 Dateien | ja | beide Läufe selbst gefahren |
| 171 s und 1.039 s, kein Warten auf die Sperre | ja | `/tmp/platform-full-runs.jsonl`: 170,1 s und 1.038,6 s, Warten 0,005 s |
| `build-doc.mjs --check` aktuell (11 Blöcke); 67 Paare | ja | beide ausgeführt |
| „Alle 240 Tests des Inspectors“ | ja | Ordner `inspector`: 87 + 98 + 38 + 16 + 1 |
| 3 px Querrollen ohne die Regel der Greiffläche | ja | Gegenprobe: „expected 3 to be 0“ |
| Tabelle mit 5.000 Zeilen: 16,7 und 16,7 ms | ja | mein Lauf: Rad 16,7 / 16,7; Rollbalken 16,7 / 16,8 |
| `radix-ui/internal` steht nur in `fading.tsx` | ja | Suche über `packages` und `apps` |
| `packages/extension-api` nicht geändert; keine neue Abhängigkeit | ja | Unterschied gelesen; `package.json` und `pnpm-lock.yaml` unberührt |
| Bewegungen: 241 ms, 100 ms und so weiter | nicht prüfbar | Befund 4 |

## 6. Antworten auf a bis i

- **a.** `radix-ui` 1.9.1 steht fest in `packages/ui/package.json` und in der Sperrdatei. Der Einstieg ist über `exports` erlaubt (`"./*"` → `dist/internal.mjs`), aber kein benannter: Er gilt wie jede Datei unter `dist`. Eine Zusage zur Beständigkeit steht im Paket nicht; der Name sagt das Gegenteil. Risiko klein: eine Datei, feste Version, und ein Wechsel fiele an Typen, `closing-dialog.test.ts` und `components.test.ts` auf (Gegenprobe). Zu Abschnitt 7 passt es (eigene Schnittstelle `fading.tsx`); in `07-pakete.md` fehlt der Hinweis (Befund 5). Ohne den Einstieg geht es nicht sauber: Die öffentlichen Bausteine setzen bei Esc immer `preventDefault`, entweder selbst oder über den eigenen Handler, und genau daran erkennt die Ansicht darunter „schon vergeben“. Der andere Weg, `@radix-ui/react-dismissable-layer` direkt einzubinden, wäre eine neue Abhängigkeit und bräche still, sobald zwei Fassungen im Baum liegen. Der gewählte Weg ist der bessere.
- **b.** Alle gestrichenen Zeilen in Tests gelesen (7 Dateien; die anderen genannten haben nur neue Zeilen). Jede geänderte Erwartung folgt aus Nr. 91, L-73 oder Punkt 5 und 6 des Auftrags: Breiten aus benannten Werten statt 168 und 184; „Status“ 120; Tooltip an der Beschreibung statt am Titel, weil der Titel jetzt passt (gleiche Prüfung); „ElectronicsMechanical“ statt „Electronics+1“ (176 breit, im Bild zu sehen); „5.000“ abgelehnt; „12.3450“. `runBeside` ist echt: Mit kaputtem `beside` scheitern beide Tests. Nichts wurde schwächer. Neue Wartezeiten nur in `components.test.ts:379` und `:386` (1.300 und 100 ms); beide prüfen, dass etwas ausbleibt, und können nichts bestehen lassen, was sonst scheiterte.
- **c.** Keinen Weg gefunden, auf dem der Graph das Modell an einem nicht gezeigten Objekt ändert: Tasten (`⌫`, `Delete`, `⌘L`, `F2`, Leertaste, `↵`, `⌥←/→`, Pfeile), Kontextmenü, Menü, Palette gelesen; Taste, Kontextmenü und Inspector im Test. Übrig, ohne Änderung am Modell: „Copy key“ kopiert die Kennung eines einzeln gewählten, nicht gezeigten Objekts (im Bericht genannt), „Open“ im Kontextmenü meint die ganze Auswahl. Inspector, Prüfleiste und Maus sind wie vorher: Zeigt der Graph alles Gewählte, ist `beside` derselbe Handler wie bisher; Klick und `⇧`-Klick sind unverändert. Einzige Lücke: Befund 2. „Rename“ und Palette mitzuändern ist richtig; sonst wäre die Palette der Umweg.
- **d.** Keine festen Wartezeiten, aber feste Fenster (Befund 3). „loses no letter“ hängt für das Bestehen an keiner Zeit. Alle drei scheitern ohne das Verhalten (Tabelle 3).
- **e.** Kein doppeltes Ankommen: Der Halter hört als Einziger in der Einfangphase am Fenster und stoppt das Ereignis; alle anderen hören danach. Kein falsches Feld: Der Text endet mit dem Feld, dem Klick oder zwei Bilder nach einer Ablehnung, ein späteres Feld bekommt nichts. Steht der Fokus in einem Textfeld, bleibt die Taste dort. `⌘`/`Ctrl` gehen durch. Nicht gehalten und damit wie vor dem Paket: `↵`, `Tab`, `Esc` (ein sofortiges `↵` öffnet den Inspector am Kasten), Tasten beim Zusammensetzen und Akzenttasten. Das Halten endet nicht immer (Befund 6).
- **f.** Nichts dazugekommen. Der Grenztest liest weiter nur Inspector, Palette, Kontextmenü und zwei Dateien unter `actions`; Tabelle und Graph liest er nicht. Die neuen Zeilen dort habe ich durchsucht: nur `option.kind === 'interface'` (gab es schon) und `'title'` (Fachkern, `titleOf`). `structure-view.tsx` ändert nur den Typ von `parent` und importiert wie vorher.
- **g.** Ja. Der einzige neue Text ist der Satz zu „5.000“ in `packages/texts/src/tables.ts`.
- **h.** Stimmt, und war schon so: `delete-selection.tsx` nimmt den Dialog ohne Frage aus der Seite (`0126bb6`: `if (!question) return null`), `link-menu.tsx` ebenso (`if (!choice) return null`, unverändert).
- **i.** 10.2 und 16: kein Widerspruch. 10.8: Der Satz „wenn es welche gibt“ passt nicht mehr, sobald „Not placed 0“ beim Ziehen erscheint; er muss mit geändert werden. Zu Abschnitt 16 passt es (Zeilen im Baum erscheinen sofort). Der Nutzer sieht es am Bildschirm: Bild `tree-taking-out-first.png`.

## 7. Nicht geprüft

- Mac und Windows, die Läufe bei GitHub, Vorlesen, echte Eingabemethoden.
- Bewegungen mit dem Auge; ich habe nur die Tests und die Stilregeln gelesen.
- Die Abnahmepunkte von Hand in der gestarteten Anwendung: Ich habe `pnpm app:self-test` und `pnpm test:app` gefahren und die Bilder zu den Punkten 3 bis 7 angesehen (`table-widths-elements`, `table-number-narrowest`, `tree-taking-out`, `tree-taking-out-first`, `table-cell-thousands`, `inspector-thousands`, `palette-found-late-qwertzuiop`, `graph-link-to-outside`). Zu den Punkten 1 und 2 gibt es kein Bild.
- Ob jeder Test vor der Behebung scheiterte: Test und Behebung stehen je im selben Commit. Die Gegenproben zeigen nur, dass die Tests das Verhalten brauchen.

## 8. Zu meinem Vorgehen

- Der Zweig ist unberührt; mein Arbeitsverzeichnis steht wieder auf seinem Zweig und ist sauber, die Kopie für die Gegenproben ist entfernt.
- Ein Versehen: Zwischen 19:32:54 und 19:37:35 UTC lief rund eine Minute lang ein Aufruf aller Tests an der gebauten Anwendung ohne Dateifilter und damit ohne die Sperre. Ich habe ihn abgebrochen (nur meine Prozesse). Lief bei dir in dieser Zeit ein Messtest, kann er davon gestört sein.
- Im Notizordner liegen von mir: `ap02-pruefung.md`, `ap02-pruefung-check.log`, `-test.log`, `-testapp.log`, `-probeA.log`, `-probeB.log`, `-mutA.py`, `-mutB.py`, `-fenster-esc.txt`. Die Protokolle hießen zuerst `check.log`, `test.log`, `testapp.log`, `probeA.log`, `probeB.log`; lag dort schon eine Datei dieses Namens, habe ich sie überschrieben.

# Nachprüfung AP2, Runde 1

| | |
| --- | --- |
| Geprüfter Commit | `5193d26` im Zweig `ap/v0.1b/02-nacharbeit` (Code zuletzt in `c39414d`, danach nur der Bericht) |
| Verglichen mit | `3a2db04` (Stand der ersten Prüfung); 18 Dateien |
| Modell | Fable 5.2, hoch |
| Geprüft | 31.12.2026, 21:01 bis 21:17 UTC, nur Linux; nur der Unterschied |

## 1. Urteil

**Bestanden.** Alle sechs Befunde der ersten Prüfung sind behoben, jede Behebung hat einen Test, der ohne sie scheitert (9 Gegenproben, alle bemerkt), und der geänderte Tabellentest ist zu Recht geändert. Kein Befund der Stufe „muss“; drei der Stufe „sollte“, zwei davon klein, einer stammt nicht aus diesem Paket.

Selbst ausgeführt auf `5193d26`: `pnpm check` sauber; `pnpm test` 5.223 Tests in 158 Dateien, `handmodell-check` 52 bestanden, Ausgang 0 (231 s nach 125 s Warten). An der gebauten Anwendung einzeln, unverändert: die neuen und geänderten Tests aus `graph.test.ts`, `graph-actions.test.ts`, `components.test.ts` (Gruppe „what is closed …“), `closing-dialog.test.ts` ganz, der Tabellentest fünfmal: alle grün.

## 2. Je K-Nummer

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K1 | behoben | `fading.tsx`, `isLeftEscape` nimmt `isComposing` aus; Dialog und Popover fragen nur noch danach. Tests in `overlays.test.tsx` für beide. Sonst behandelt seit Runde 0 niemand `Esc` selbst (Unterschied von Runde 0 nachgelesen) |
| K2 | behoben | `app-window.tsx:116-121` nimmt `actionsAt(actions, document.activeElement)`, dasselbe wie `state/app.ts` beim Ausführen. `window.test.tsx` prüft Stand und Ausführen in vier Wechseln; `graph-actions.test.ts` liest am echten Graph, was dem Hauptprozess gemeldet wird |
| K3 | behoben | `editor.ts:678` `finally`; `early-keys.ts` Zeitgrenze aus `motion.delay.waiting` (1.000 ms), ein vorhandener benannter Wert. Nach der Grenze ist das Gehaltene vergessen; kommt die Antwort doch noch, steht im Feld „New interface“ (Test an der gebauten Anwendung und in `editor.test.ts`). Nichts kommt doppelt an: Gehaltenes wird nie nachgespielt. Rest: Befund 2 |
| K4 | behoben, nichts schwächer | 3 s statt 1 s, Grenzen im selben Verhältnis (85 % bis 150 %). Das Aufblitzen wird jetzt gegen den errechneten Wert des Erscheinens im Augenblick des Schließens gemessen; das ist genauer als das letzte Bild davor und fällt bei einem fehlenden „fade-in“ auf 0, also auf den strengsten Vergleich. Alle vier Gegenproben scheitern weiter (Tabelle 3). Der Test mit 20 Runden beendet den Rest des Ausblendens erst nach seinen Prüfungen |
| K5 | behoben | Jede Zahl, die in den Abschnitten 4, 5 und 10 des Berichts steht, mit `ap02-messwerte.md` verglichen: alle Spannen stimmen (auch „42 bis 84 ms“, „67 bis 117 ms“, „350 bis 617 ms“). Die Einzelwerte aus Runde 0 sind gestrichen. Skript und Befehl stehen dabei |
| K6 | behoben | Aus `radix-ui/internal` bleibt `DismissableLayer`, mit dem Satz zu den Tests darüber. `useOpen` nutzen nur Menü und Popover (Auswahl und Tooltip haben eigenen Zustand). Gesteuert verhält es sich wie die Bibliothek, ungesteuert bei einem Aufruf je Bild auch. Unterschied: Befund 1 |

## 3. Gegenproben

In einer eigenen Kopie, danach entfernt.

| Zu | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| K1 | `fading.tsx`: `isComposing` nicht mehr ausgenommen | beide neuen Tests in `overlays.test.tsx` scheitern |
| K2 | `app-window.tsx`: wieder der Stand der Ansicht | `window.test.tsx` („inspector: expected enabled false to equal true“) und der Test an der gebauten Anwendung scheitern |
| K3 | `editor.ts`: ohne `finally` | `editor.test.ts`, „… at once if the step cannot be made at all“ scheitert |
| K3 | `early-keys.ts`: Zeitgrenze ohne Wirkung | `early-keys.test.ts`, `editor.test.ts` („after a while …“) und `graph.test.ts` („gives the keys back …“) scheitern |
| K4 | `menu.css`: Namen, von denen einer den anderen enthält | „fades away all the same“ (Aufblitzen 1,000; 34 ms statt 3.000) und der Namenstest scheitern |
| K4 | `dialog.css`: ohne angehaltenes „fade-in“ | „fades away all the same“ scheitert (Aufblitzen 1,000) |
| K4 | `toast.tsx`: sofort aus der Liste | „and a toast“ scheitert |
| K4 | `menu.tsx`: Klick auf den Knopf nicht ausgenommen | „can be opened again …“ scheitert |
| Punkt 2 | `dialog.tsx`: `LetsEscapeThrough` entfernt | „twenty times in a row“ scheitert in Runde 1, auch mit dem Fenster von 3 s |

## 4. Der geänderte Tabellentest (deine Frage 3)

Die Änderung ist richtig: Der Test war falsch, nicht die Anwendung, und in v0.1a war es genauso. Gemessen mit demselben Skript auf `5193d26` und auf `0126bb6`, je acht Runden (`ap02-np-tasten-nach-enter.txt`):

- Während des Bearbeitens steht in der Zelle auf beiden Ständen „ElectronicsMechanical“. Danach stand in v0.1a „Electronics+1“, jetzt „ElectronicsMechanical“. Der alte Test wartete also mit seinem Text nebenbei auf das Ende des Bearbeitens; seit Runde 0 nicht mehr.
- Nach `↵` in der Liste wird die Zelle noch bearbeitet, bis die Liste ausgeblendet ist: jetzt 80 bis 163 ms, in v0.1a 81 bis 210 ms. Eine Pfeiltaste in dieser Zeit geht an die Liste und ist für die Tabelle verloren: jetzt in 7 von 8 Runden, in v0.1a in 7 von 8.
- Das Paket hat daran nichts geändert. Die Änderung verdeckt keinen neuen Fehler; sie macht einen alten unsichtbar für diesen Test (Befund 3).

## 5. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | sollte, klein | `packages/ui/src/components/fading.tsx:33-36` | `useOpen` vergleicht mit dem Wert des letzten Bildes. Ungesteuert und bei mehreren Aufrufen vor dem nächsten Bild meldet es anders als die Bibliothek: zweimal dasselbe ergibt zwei Meldungen; „auf“ und gleich „zu“ meldet „auf“, obwohl es zu bleibt. Einen Weg, auf dem Menü oder Popover das heute tun, habe ich nicht gefunden | Versuch gegen `useControllableState`, sieben Folgen: vier gleich, drei verschieden (nur ungesteuert, mehrere Aufrufe auf einmal) |
| 2 | sollte, klein | `packages/ui/src/graph/editor.ts:663-680` | `finally` beendet den Halter, der gerade gilt, nicht den eigenen. Laufen zwei „New interface“ zugleich (die erste ohne Antwort über die Zeitgrenze, die zweite inzwischen begonnen), landet das für die zweite Getippte im Feld der ersten. Braucht einen hängenden Dienst; in Runde 0 gab es dasselbe ohne Zeitgrenze | Versuch mit dem Aufbau aus `editor.test.ts`: nach der ersten Antwort ist der Text für ihr Feld „b“, getippt nach dem zweiten Aufruf |
| 3 | sollte (Leitung), nicht aus diesem Paket | `packages/ui/src/components/select.tsx:176-181`; `apps/desktop/e2e/table.test.ts:685` | Eine Taste in den ersten rund 0,1 bis 0,2 s nach `↵` in der Liste einer Zelle geht verloren, weil der Fokus erst nach dem Ausblenden zurückkommt. Seit v0.1a so. Ein schneller Mensch kann das treffen (`↵`, dann `↓`). Vorschlag: als offenen Punkt festhalten | Abschnitt 4 |

## 6. Außerhalb von K1 bis K6

Nichts. Alle 18 Dateien gehören zu einer K-Nummer oder sind der Tabellentest. `time-limits.ts`, `computer-speed.ts`, `tools/`, `package.json` und die Sperrdatei sind unberührt. In `components.test.ts` ist ein Klick durch Zeigen, Drücken und Loslassen ersetzt, um dazwischen zu messen; das prüft dasselbe.

## 7. Nicht geprüft

- `pnpm test:app` ganz (fährt die Leitung); die Zahl 413 habe ich nicht selbst gesehen, nur die zwei neuen Tests.
- Mac, Windows, der Lauf bei GitHub, eine echte Eingabemethode, das gezeichnete Menü eines Macs.
- Die Messung mit gebremstem Fenster (`ap02-messwerte.md`, Abschnitt 3) und „2 von 25 Runden rot“ habe ich nicht wiederholt; die Ursache des roten Tests habe ich bestätigt.
- Meine Zeiten in Abschnitt 4 entstanden, während bei dir Läufe liefen; ein erster Durchgang unter mehr Last (nicht aufbewahrt) ergab 149 bis 363 ms auf dem neuen Stand und 163 bis 270 ms in v0.1a.

Vorgehen: Zweig und Hauptverzeichnis unberührt; meine drei Kopien im Notizordner sind entfernt. Kein Aufruf aller Tests an der gebauten Anwendung. Von mir im Notizordner: `ap02-nachpruefung.md`, `ap02-np-check-test.log`, `ap02-np-mutX.py`, `ap02-np-mutY.py`, `ap02-np-probe-table.tail.ts`, `ap02-np-tasten-nach-enter.txt`.

# Nachprüfung AP2, Runde 2

| | |
| --- | --- |
| Geprüfter Commit | `a665d78` im Zweig `ap/v0.1b/02-nacharbeit` (Code zuletzt in `59d5555`, danach nur der Bericht) |
| Verglichen mit | `5193d26` (Stand der letzten Nachprüfung); sieben Dateien |
| Modell | Fable 5.2, hoch |
| Geprüft | 31.12.2026, 22:39 bis 22:52 UTC, nur Linux; nur der Unterschied |

## 1. Urteil

**Bestanden.** K7, K8 und K9 sind behoben; der Test P12 hängt nicht mehr davon ab, wer zuerst kommt, und ist strenger als vorher. Alle vier Gegenproben wurden bemerkt. Kein Befund der Stufe „muss“, einer der Stufe „sollte“ (klein). Außerhalb von K7 bis K9 ist nichts geändert: sieben Dateien, nämlich der Test P12, `fading.tsx` und `editor.ts` mit ihren Tests, Bericht und Messwerte.

Selbst ausgeführt auf `a665d78`: `pnpm check` sauber; `pnpm test` 5.232 Tests in 159 Dateien, `handmodell-check` 52 bestanden, Ausgang 0 (242 s nach 122 s Warten). An der gebauten Anwendung einzeln, unverändert: P12 viermal grün (13,2 bis 13,6 s); `components.test.ts` und `context-menu.test.ts` ganz; aus `graph.test.ts` „makes a new interface …“, „loses no letter …“ und „gives the keys back …“: alle grün.

## 2. Je K-Nummer

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K7 | behoben, Test strenger | Abschnitt 3. `packages/host` ist unberührt |
| K8 | behoben | Meine sieben Folgen gegen `useControllableState` wiederholt: alle sieben gleich, gesteuert und ungesteuert; dazu ein gesteuerter Fall mit einem Besitzer, der folgt: gleich. Ungesteuert meldet es jetzt wie die Bibliothek erst nach dem nächsten Bild. Menü und Popover an der gebauten Anwendung unverändert: `components.test.ts` (auch „can be opened again while it still fades“) und `context-menu.test.ts` grün |
| K9 | behoben | Jeder Aufruf nimmt seinen Halter mit (`takePicked`) und beendet im `finally` nur ihn; ein Feld bekommt nur den Text, der zu seiner Kennung gehört (`keysOfName`). Zwei zugleich: Das für die zweite Getippte steht im Feld der zweiten, im Feld der ersten steht nichts davon (`editor.test.ts`, zwei neue Tests). Der gewöhnliche Weg an der gebauten Anwendung ist unverändert (zehn Runden „loses no letter“). Neue Wege: Das Halten endet weiter immer (jeder Halter hat seine Zeitgrenze; ein neuer beendet den alten). Verloren geht nur, was der Bericht nennt: Beginnt eine zweite Schnittstelle, solange die erste noch hält, ist das für die erste Getippte vergessen; das ist gewollt. Ein alter Text kann nicht wiederkehren: Er ist mit dem Ende des Halters gelöscht, auch wenn `early` stehen bleibt |

## 3. K7 nachgerechnet

Der Dienst wartet nach dem n-ten Fehlschlag in Folge 1, 2, 5, 10, dann immer 30 s; ein früherer Termin bleibt stehen, ein späterer wird vorgezogen (`project-session.ts:216-230`, `:308-315`).

- **Vor dem Warten** liegen mindestens die fünf Fehlschläge der fünf Klicks, im gemessenen Lauf neun (erster eigener Versuch, Beenden, Schließen, eigener Versuch nach 1 s, fünf Klicks; Protokoll des Dienstes ausgegeben). Der eigene Versuch, auf den der Test wartet, ist also mindestens der sechste Fehlschlag: Nach ihm ist die Pause immer 30 s, gleich wie viele vorher lagen.
- **Fällt ein eigener Versuch in die fünf Klicks,** zählt er vor dem Lesen des Standes mit, und der nächste kommt 30 s später (der Weg mit 33 s). Fällt er zwischen den fünften Klick und das Lesen, ebenso. Fällt er kurz danach, wird er als der abgewartete erkannt; auch nach ihm sind es 30 s.
- **Das Warten** dauert höchstens 30 s, weil immer ein Termin steht, der höchstens 30 s nach einem Fehlschlag liegt. 40 s lassen 10 s Luft; zu kurz wäre das nur, wenn der Zeitgeber des Dienstes mehr als 10 s zu spät käme.
- **Das ruhige Fenster** danach ist 30 s. Gebraucht wird hier unter 1 s (eigener Versuch und „ok“ der Anfrage stehen in derselben Sekunde im Protokoll). Das lässt reichlich Luft für einen langsamen Rechner.
- **120 s** sind begründet: Die Grenze sonst ist 60 s, der Test braucht hier 13 s, auf dem seltenen Weg 33 s, und ein langsamer Rechner käme mit dem Warten von bis zu 40 s an die 60.
- **Strenger als vorher:** Der alte Test bestand auch, wenn der Dienst kurz nach dem Klick selbst schrieb. Der neue verlangt fünf abgelehnte Anfragen bei beschädigter Datei, dann genau eine weitere mit „ok“, und das in einer Zeit, in der der Dienst nichts von selbst tut.

## 4. Gegenproben (in einer eigenen Kopie, danach entfernt)

| Zu | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| K7 | `projects-root.tsx`: „Try again“ tut nichts | P12 scheitert beim ersten Klick (Zeile 493, keine Anfrage im Protokoll) |
| K7 | `projects-root.tsx`: „Try again“ tut vom sechsten Mal an nichts, also wenn die Datei heil ist | P12 scheitert (Zeile 504): Die Leiste ist nach 20 s noch da, weil der Dienst erst nach 30 s selbst schreibt. Der alte Test hätte das nicht sicher bemerkt |
| K8 | `fading.tsx` auf den Stand `5193d26` | vier Tests in `fading.test.tsx` scheitern |
| K9 | `editor.ts` auf den Stand `5193d26` | beide neuen Tests in `editor.test.ts` scheitern („b“ und „ab“ statt nichts) |

## 5. Andere Tests mit derselben Annahme (deine Frage 2)

Die Aussage stimmt. Durchgesehen: alle Stellen unter `apps/desktop/e2e/`, die eine Datei schreiben, und alle mit „Try again“, „damaged“ oder der Leiste zu JSON. „Given up“: Die Datei bleibt beschädigt, jeder Versuch scheitert. „Typed at the end“ (nur Mac): Nach dem Reparieren endet die Anwendung; wer schreibt, ist gleich. „a project that does not open …“: Die Anwendung ist zu, während die Datei beschädigt wird. `service.test.ts`, „From outside“: keine ungeschriebene Änderung, kein neuer Versuch. `projects.test.ts`: nachgestellter Dienst ohne eigene Versuche.

## 6. Neuer Befund

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | sollte, klein | `apps/desktop/e2e/projects-service.test.ts:109-110`, `:499-504` | Der Test trägt zwei Annahmen über `RETRY_AFTER_MS` als eigene Zahlen: fünf Fehlschläge bis zur längsten Pause, und diese Pause ist länger als die 20 s, die er auf das Verschwinden der Leiste wartet. Ändert jemand die Liste in `packages/host`, merkt es niemand; wird die längste Pause kürzer als 20 s, besteht der Test wieder auch dann, wenn die Schaltfläche nichts tut. Abhilfe: die Zahl aus der exportierten Liste nehmen und die Pause gegen das Warten prüfen, oder die Annahme in einem Test in `host` festhalten | Code gelesen; zweite Gegenprobe zu K7 zeigt, dass genau diese 30 s den Test tragen |

## 7. Nicht geprüft

- `pnpm test:app` ganz und P12 25-mal (fährt die Leitung); Mac, Windows, die Läufe bei GitHub.
- Die Zahlen in `ap02-messwerte.md`, Abschnitt 5, habe ich gelesen, nicht nachgerechnet.
- Rest bei P12: Bekäme das Fenster in der Zeit zwischen Reparieren und Klick den Fokus neu, schriebe der Dienst von selbst (`browser-window-focus`). Im Protokoll meines Laufs kam das nicht vor; das Fenster ist hier unter 1 s.
- Vorgehen: Zweig und Hauptverzeichnis unberührt, meine zwei Kopien im Notizordner entfernt, kein Aufruf aller Tests an der gebauten Anwendung. Von mir im Notizordner: `ap02-nachpruefung-2.md`, `ap02-n2-check-test.log`.
