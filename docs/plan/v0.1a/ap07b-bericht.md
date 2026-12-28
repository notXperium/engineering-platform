# Bericht AP7b Projekte und Einstellungen

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07b-projekte` |
| Geprüfter Commit | `c642800` (danach nur noch ein weiterer Test und dieser Bericht) |
| Basis | `stufe-v0.1a` bei `7de0494`; für Runde 1 `stufe-v0.1a` bei `0bc5884` (nur Dokumente) und bei `422f581` (mit AP10) hereingeholt, für Runde 2 bei `79caebd` und bei `3d466d0` (mit AP8), ohne Konflikt; für Runde 3 bei `e4e1f68` (mit AP11), zwei Konflikte |
| Runde | 3 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## Runde 3

Anlass: Befund M4 und der rote Mac im Lauf 51138688759. **Ausgelöst hat beide Fälle mein Code aus Runde 2:**

- **A:** „Unter einer offenen Rückfrage bleibt das Fenster stehen“ galt auch noch, nachdem alles geschrieben war und die Anwendung schon endete. Der Hauptprozess kann „keine Antwort“ nicht von „Rückfrage offen“ unterscheiden, also hielt sich das hängende Fenster selbst fest.
- **B:** Der Zustand `finished` blieb nach einem abgebrochenen Beenden stehen und galt beim nächsten Versuch weiter. Beim Durchgehen zeigte sich: Das betraf **auch Windows und Linux**, sobald irgendetwas das Beenden abbricht. Der stehen bleibende Zustand war schon vor diesem Paket im Code (AP6b); gefährlich wurde er am Mac durch meine Regel aus Runde 2.

**Warum nicht die kleinste Behebung.** `finish()` schreibt nicht nur, der Dienst schließt dabei auch alle Projekte. Danach gibt es keinen Weg zurück zur Arbeit; ein stehen gebliebenes Fenster hätte eine tote Sitzung. Deshalb sind die Zustände in `end-of-work.ts` neu geordnet: `working` → `writing` → `leaving`. Ab `leaving` hält nichts von hier das Fenster mehr auf. Und `leaving` gilt nur für das eigene `app.quit()`; jedes andere Beenden beginnt von vorn, fragt neu und schreibt neu.

Alle Fälle, einmal ganz durchgegangen. Die Tests stehen in `apps/desktop/src/main/end-of-work.test.ts`, mit nachgestelltem Electron; „beide“ heißt: für den Mac und für Windows und Linux.

| Fall | Was geschieht | Test |
| --- | --- | --- |
| Beenden, Fenster hängt | Nach 5 Sekunden wird geschrieben, dann endet die Anwendung. Weitere Versuche dazwischen verlängern nichts | „but not for ever: a window that hangs does not keep it from ending“ (beide; Mac vorher rot); an der gebauten Anwendung „does not wait for a window that hangs…“, unverändert |
| Beenden, Rückfrage offen, Schreiben scheitert weiter | Die Anwendung bleibt, das Fenster kommt nach vorn, die Rückfrage steht noch da | „ends when it could be written after all…“, erste Hälfte (beide) |
| Beenden, Rückfrage offen, Schreiben gelingt doch | Sie endet, mit allem gespeichert, auch unter der Rückfrage | derselbe Test, zweite Hälfte (beide; Mac vorher rot). Das ist Fall B: Zu „Cancel“ danach kommt es nicht mehr |
| Beenden, „Cancel“, später noch einmal | Das Fenster wird neu gefragt, es wird neu geschrieben | „after "Cancel", the next try asks and writes from the beginning“ (beide) |
| Beenden wird von etwas anderem abgebrochen, später noch einmal | wie oben, der alte Stand zählt nicht | „also after an end that something else has stopped“ (beide, vorher beide rot) |
| Beenden, „Close without saving“ erst nach den 5 Sekunden | Die späte Antwort zählt | „an answer that comes later still counts“ (beide) |
| Zweimal Beenden kurz nacheinander, zweimal „nicht bereit“ | Beim zweiten wird geschrieben; scheitert es, bleibt sie offen | „a second "no" shortly after the first…“ (beide) |
| Roter Knopf | Nur das Fenster schließt, ohne Rückfrage; bei „nicht bereit“ bleibt es; hängt es, schließt es nach 5 Sekunden | „on a Mac, when only the window is closed“, erste drei |
| Beenden, dann roter Knopf | Das Fenster wartet, bis das Beenden entschieden ist | „it is not closed under the question whether the application ends“ |
| Roter Knopf, dann Beenden | Das Beenden geht vor. Das Fenster bleibt, bis geschrieben ist, und geht mit der Anwendung | „and then the application is to end: that question comes first…“ |
| Roter Knopf, dann Beenden, Fenster hängt | endet nach 5 Sekunden | „and then the application is to end, but it hangs“ (vorher rot) |

**Der Test der Zuordnung** in `shell.test.ts` gibt die Antworten jetzt in umgekehrter Reihenfolge.

**Gegenproben:** acht, jede scheitert jetzt an mindestens einem Test: Fenster hält sich beim Enden fest; alter Zustand zählt; schließt unter der Rückfrage; schließt während des Schreibens; zweiter Versuch wartet länger; niemand erfährt vom gescheiterten Schreiben; späte Antwort geht verloren; Antwort geht an die älteste Frage. Die vierte blieb zuerst grün; der Test ist seither schärfer.

**Eine Grenze:** Hängt das Fenster **und** scheitert das Schreiben, lässt sich am Mac nur dieses Fenster mit dem roten Knopf nicht schließen, weil eine Rückfrage offen sein könnte. Ein weiteres Beenden versucht es neu.

**Zusammengeführt mit `stufe-v0.1a` bei `e4e1f68` (AP11),** Commit `c642800`. Zwei Konflikte: In `shell-messages.ts` bleiben `LONGEST_KEY` (AP11) und `endTarget` (AP7b) nebeneinander; in `shell-messages.test.ts` bleiben alle Fälle von `copy-key`, bei `end` gelten die Fälle mit `target`. Neu geprüft, ohne Änderung an der Anwendung: Eine offene Befehlspalette oder ein offenes Kontextmenü hält weder das Fenster noch die Anwendung auf, und die Rückfrage zu verlorenen Änderungen löst die Palette ab (`projects.test.tsx`, zwei Fälle „an open … holds neither the window nor the application back“; an der gebauten Anwendung mit dem echten Dienst „is not held back by an open palette, and takes along what was typed before“, nur Beenden und nur mit der Palette). Ein mit `⌘N` begonnenes Element steht im neu geladenen Fenster und nach dem Beenden in der Datei (gebaute Anwendung: „an element begun with its shortcut is kept by a new window and at the end“; die Frage des roten Knopfs ist darin nachgestellt). Alle vier Tests waren von Anfang an grün. Gegenprobe nur zu den zwei in `projects.test.tsx`: Zählt jeder offene Dialog und jedes offene Menü als Rückfrage, scheitern beide.

## Runde 2

Anlass: N1 bis N3 aus dem Nachtrag des Prüf-Agenten. Alle drei sind behoben; jeder Test scheiterte vorher, wo nichts anderes dabeisteht.

| Punkt | Was geändert ist | Test |
| --- | --- | --- |
| N1 | Der rote Knopf übernimmt nur, was getippt wird, und schließt das Fenster. Er schreibt nicht und fragt nicht. Ist eine Rückfrage offen, zum Projekt oder zum Beenden, bleibt das Fenster stehen, auch nach Ablauf der 5 Sekunden. Dafür sagt die Nachricht `end` jetzt in beide Richtungen, worum es geht: `target: 'application'` oder `'window'` | `end-of-work.test.ts`: „on a Mac, when only the window is closed“ (fünf Fälle); `shell.test.ts`: „hands each answer on to the question it belongs to“; `projects.test.tsx`: „closing only the window never asks…“, „the window does not go away under an open question“, „by "window", from a cell of a table“ |
| N2 | `projects.list` trägt `isOpen: true` für ein Projekt, das der Dienst offen hält. Beim Start nimmt das Fenster dieses Projekt auf, bei mehreren das zuletzt geöffnete. `projects.open` gibt dieselbe Sitzung zurück | gemeinsame Testreihe: „say in the list that they are open, for as long as they are“ (echter Dienst und Ersatz-Dienst); `projects.test.tsx`: „a window that is opened again“ (drei Fälle, der dritte war schon grün); `projects-service.test.ts`: „a new window goes on with the project that is still open“ |
| N3 | „A damaged line is valid again and part of the project. Earlier steps can’t be undone.“ | `packages/texts/src/projects.test.ts`, `projects.test.tsx` |

**Ein Fehler von mir in Runde 2, gefunden am roten Windows-Lauf.** `showcase.test.ts`, „has the menu of the application behind a button…“, war unter Windows zweimal rot (Läufe 51109003943 und 51123986807), auf keinem anderen Zweig. Ich hatte das zuerst als knappe Grenze eines fremden Tests abgetan; das war falsch.

- **Ursache:** Seit N2 nimmt das Fenster beim Start ein offenes Projekt selbst auf. Öffnete es im selben Augenblick noch jemand, entstanden zwei Sitzungen desselben Projekts, und die zweite ersetzte die erste mitten in der Bedienung. Der Test davor lädt die Seite neu; dort geschah das jedes Mal. Beim Nutzer wäre es am Mac beim Wiederöffnen des Fensters möglich gewesen.
- **Behebung:** `app.openProject` arbeitet nacheinander; die zweite Öffnung bekommt dieselbe Sitzung. Test: `projects.test.tsx`, „has one session, also if the user opens the project while the window takes it up“ (vorher zwei Sitzungen).
- **Der Weg vom Klick zum Farbschema selbst ist unverändert.** Gemessen mit derselben Probe, je 12 Mal neu geladen, Last um 4,5, Fenster künstlich gebremst (Linux):

| Stand | Sitzungen | Klick bis Dunkel, Median (höchstens), Bremse 1 / 4 / 8 | Fenster danach beschäftigt, Median, Bremse 1 / 4 / 8 |
| --- | --- | --- | --- |
| `3d466d0` (Stufen-Zweig) | 1 | 177 (195) / 465 (539) / 804 (968) ms | 105 / 672 / 1978 ms |
| `cbb8d0b` (rot) | 2 | 175 (206) / 450 (629) / 803 (884) ms | 119 / 1060 / 2242 ms |
| `0254e90` (behoben) | 1 | 97 (169) / 445 (502) / 782 (885) ms | 59 / 666 / 2057 ms |

- **Warum der Test trotzdem scheitert:** Fällt die zweite Öffnung mit dem Klick zusammen, zeichnet das Fenster den Graphen neu, bevor es dunkel wird. Gezielt darauf gelegt (`cbb8d0b`, je 8 Mal): bei Bremse 1 220 statt 169 ms, bei 3 632 statt 382 ms, bei 5 1039 statt 605 ms (höchstens 1424). Das liegt über der Grenze von einer Sekunde.
- **Was offen bleibt:** Unter Windows selbst habe ich es nicht beobachtet, nur auf Linux nachgestellt; ohne Bremse war der Test hier in 39 Runden nie rot. Die Proben liegen nicht im Zweig. An `showcase.test.ts` ist nichts geändert, auch nicht die Wartezeit.

**Was wo geprüft ist:**

- Am echten Mac, nur im Lauf bei GitHub: `projects-service.test.ts`, „the red button asks nothing, and a new window has the project with everything“. Er schließt das Fenster, während nichts geschrieben werden kann, öffnet es über `activate` und beendet. Diesen Test habe ich selbst nicht laufen sehen. Das Schließen löst er über `window.close()` aus, nicht mit einem Klick auf den Knopf, und `activate` löst er selbst aus.
- Auf allen Systemen an der gebauten Anwendung: die neu geladene Seite statt eines neuen Fensters. Für den Dienst ist das dasselbe.
- Nur mit nachgestelltem Electron: Das Fenster bleibt unter einer offenen Rückfrage stehen, ein hängendes Fenster schließt nach 5 Sekunden.

**Mit AP8 dazugekommen:** Eine begonnene, nicht hinzugefügte Notiz ist nach dem Schließen des Fensters im neuen Fenster wieder da: `projects-service.test.ts`, „a note that was only begun is there again in a new window“. Er schickt auf allen Systemen die Frage, die sonst der rote Knopf auslöst. Am Code war nichts zu ändern. Zu sehen ist die Notiz erst, wenn man „Notes“ aufklappt: Ein Abschnitt ohne Einträge beginnt immer zugeklappt (AP8).

**Entscheidungen:**

- Ein „nicht bereit“ hält das Fenster am Mac jedes Mal, auch beim zweiten Klick. Der Hauptprozess kann eine abgelehnte Eingabe nicht von einer offenen Rückfrage unterscheiden. Mit `Esc` ist die Eingabe verworfen. Beim Beenden der Anwendung gilt die Regel zum zweiten Versuch aus Runde 1 weiter.
- Hält der Dienst mehrere Projekte offen, stehen die anderen mit `isOpen` in der Antwort von `projects.list`. In der Liste auf dem Bildschirm ist das nicht zu sehen; dafür gibt es im Design kein Zeichen.
- `02-befehle.md`, Abschnitt 8, ist mit Erlaubnis der Leitung um dieses eine Feld ergänzt; `packages/protocol`, `packages/host` und `packages/testing` ebenso nur an den genannten Stellen. **Bitte nachtragen:** In `04-code-aufbau.md`, Abschnitt 4, trägt `end` jetzt zusätzlich `target`.

## Runde 1

(Stand nach Runde 1. N1 bis N3 oben ersetzen, was hier zu S1 und S6 steht.)

Anlass: der Prüfbericht `ap07b-pruefung.md`. Alle verlangten Befunde sind behoben. Jeder genannte Test scheiterte vorher; Ausnahmen stehen dabei.

**Mein Fehler bei M1:** Der Bericht sagte, der Hauptprozess warte nicht auf ein hängendes Fenster. Das belegte nur ein Test, der das Ereignis `unresponsive` selbst auslöste. Das echte Electron meldet es so nicht. Diese Prüfung und ihr Test sind weg, an ihrer Stelle steht eine Zeitgrenze.

| Befund | Was geändert ist | Test |
| --- | --- | --- |
| M1 | Der Hauptprozess wartet höchstens 5 Sekunden auf die Antwort, dann lässt er schreiben. Scheitert das, bleibt die Anwendung offen, und eine spätere Antwort zählt noch. Regel zum zweiten Versuch unten | `projects-service.test.ts`: „does not wait for a window that hangs, and has everything written“ (gebaute Anwendung, Seite in einer Endlosschleife); `end-of-work.test.ts`, Gruppe „the window is asked first“ |
| M2 | nur Tests; der Code stimmte. Beide Gegenproben des Prüf-Agenten scheitern jetzt | `projects.test.tsx`: „opens it, with the first view, the phases…“ mit den neun Paaren; `projects-service.test.ts`: erster Test, auch die Namen |
| S1 | Auch am Mac wird das Schließen des Fensters aufgehalten und das Fenster gefragt. Bei „bereit“ oder nach 5 Sekunden schließt es, die Anwendung läuft weiter | `end-of-work.test.ts`: „on a Mac, when only the window is closed“ (drei Fälle, nachgestelltes Electron) |
| S2 | Scheitert das Schreiben beim Beenden, kommt das Fenster nach vorn oder wird geöffnet (`show-window.ts`). Ein Fenster ohne Projekt nimmt ein Projekt wieder auf, das der Dienst noch hält und nicht schreiben kann; Band und Rückfrage sind dann da. Beim abgebrochenen Wechsel wird die Antwort geprüft: „Can’t close “…”: ‹Grund›.“ | `show-window.test.ts`; `projects.test.tsx`: „a window without a project takes up…“, „tells if the other project could not be closed again…“ |
| S3 | `leaving.ts` fragt nach `data-refused-input`. `TextField` (`components/field.tsx`) und `FieldInput` setzen es, solange der abgelehnte Text dasteht. Regel in Abschnitt 9 | `controls.test.tsx`: „shows why a value does not fit…“; `field-input.test.tsx`: „… is refused at the field…“, „marks a long text…“; `projects.test.tsx`: „a value that is only marked as wrong for screen readers holds nothing back“ |
| S4 | Ursache: Das Menü von Radix öffnet, bevor der Knopf den Fokus vom Zeiger bekommt. War vorher noch nichts angeklickt, hält Chromium jeden Fokus aus dem Code für Bedienung mit der Tastatur. Behoben, wo die Ansicht den Fokus bekommt (`window/workspace.tsx`, AP7a), nicht im Menü: Dort wirkt es nicht weiter. Bilder neu | `e2e/projects.test.ts`: „of the project look like the sketch…“ |
| S5 a | Zahlen in Abschnitt 2 und 3 als „nicht belegt“ gekennzeichnet, Zeile zum Mac berichtigt | – |
| S5 b | `connect` wartet, bis der Hauptprozess fertig geladen hat. Keine Erwartung geändert | ohne eigenen Test: Der Wettlauf trifft nur wenige Starts. `service.test.ts` läuft damit grün |
| S5 c | Stimmte: `activate` rief bei einem Fehler `stop`, also `app.exit(2)` ohne Schreiben. Jetzt wird der Fehler nur protokolliert, das leere Fenster entfernt, und der nächste Klick öffnet neu | `show-window.test.ts`: „or it is opened, and the application goes on even if that fails“. Die Verdrahtung in `index.ts` hat keinen Test |
| S6 | „A damaged line is valid again and part of the project. Earlier steps can’t be undone. Review lists the lines that are still damaged.“ | `packages/texts/src/projects.test.ts`, `projects.test.tsx` |

**Mit AP10 dazugekommen** (Nachricht der Leitung):

- Punkt 7 im Graph: `e2e/projects.test.ts`, „has neither the layer nor the objects of a hidden module, until it is back“. War ohne Änderung grün.
- Der Titel eines Kastens oder einer Linie (`graph/name-field.tsx`) und der Name einer Graph-Ansicht (`graph/graph-header.tsx`) tragen jetzt `data-refused-input`, je eine Zeile. Tests ebenda: „keeps the project open if the title of a box is refused…“, „does the same for the name of a view“; beide scheiterten vorher. Wer einen abgelehnten Titel im Kasten stehen lässt und das Feld noch einmal verlässt, gibt ihn auf; so hat AP10 es gebaut.

**Regel zum zweiten Versuch (M1).** Sagt das Fenster „nicht bereit“, bleibt die Anwendung offen, und der Nutzer sieht den Grund. Sagt es innerhalb von 10 Sekunden noch einmal „nicht bereit“, lässt der Hauptprozess trotzdem schreiben:

- Gelingt es, endet die Anwendung. Verloren geht höchstens ein abgelehnter Text.
- Scheitert es, bleibt sie offen. Ungespeicherte Änderungen gehen also nie ohne die Rückfrage verloren.
- Nach mehr als 10 Sekunden zählt ein „nicht bereit“ wieder als erstes, weil es dann um eine neue Eingabe gehen kann.
- Zwei Ränder: Wer innerhalb der 10 Sekunden etwas anderes Unzulässiges tippt und wieder beendet, verliert diesen Text ohne eigenen Hinweis. Und wer zweimal kurz nacheinander „Cancel“ wählt, während die Platte gerade wieder geht, dessen Anwendung endet, mit allem gespeichert.

**S6 weicht vom Vorschlag ab.** „Review shows what changed“ wäre falsch: Gilt die Zeile wieder, verschwindet ihr Befund (`packages/host/src/set-aside-lines.test.ts`, „shows a second parent as soon as the first one is gone“). Abgeleitet, bitte ansehen.

**S3 weicht in einem Punkt ab.** Beim mehrzeiligen Text steht das Merkmal am Rahmen um das Feld, nicht am Feld selbst: Den Editor ersetzt AP8, so bleibt dessen Datei unberührt. `leaving.ts` kennt beides.

## 1. Ergebnis

Fertig. Projekte lassen sich über die Oberfläche anlegen, öffnen, wechseln, schließen, aus der Liste nehmen und aus einer Sicherungskopie zurückholen, auch in der gebauten Anwendung mit dem echten Dienst und nach einem Neustart. Beim Schließen, Wechseln und Beenden geht nichts Getipptes verloren, und ungespeicherte Änderungen gehen nur nach der Rückfrage verloren.

## 2. Abnahmepunkte

Kürzel der Testdateien: **UI** `packages/ui/src/projects/projects.test.tsx` (jsdom, Ersatz-Dienst); **SF** `apps/desktop/e2e/projects.test.ts` (Schaufenster, Ersatz-Dienst); **ECHT** `apps/desktop/e2e/projects-service.test.ts` (gebaute Anwendung, echter Dienst, echte Dateien).

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau wie die Skizzen 2a bis 2c | SF: „looks like the sketch, and keeps to the sizes…“, „look like the sketch 2b and the pattern“, „of the project look like the sketch…“ | erfüllt, Bilder selbst verglichen |
| 2 | Anlegen und öffnen aus der Oberfläche | UI: Gruppe „creating a project“; ECHT: „a project is created, closed, found again…“ | erfüllt |
| 5 | Gegen den echten Dienst | ECHT, alle fünf Tests | erfüllt |
| 6 | Diagnosedatei ohne Inhalt, außer angekreuzt | ECHT: „the diagnostics file has no content of the project unless the box is ticked“; UI: Gruppe „the diagnostics file“ | erfüllt |
| 7 | Ausgeblendetes Modul fehlt und kommt wieder | UI: „hide a module and bring everything back“; SF: „hide a module everywhere and bring it back“; ECHT: erster Test | erfüllt für Navigation, Reiter, Tabellen und Graph (Runde 1). Die Suche kommt mit AP11 |
| 8 | Sicherungskopie anbieten, Projekt entfernen | UI: Gruppen „a backup“, „removing a project“; ECHT: „a project that does not open gets its backup back, and can go to the trash“ | erfüllt |
| P9 | Bilder hell und dunkel, Maße | SF: 23 Bilder in `apps/desktop/dist/pictures/` (`projects-…`, `project-settings-…`, `settings-…`) | erfüllt |
| P10 | Der ganze Weg an der gebauten Anwendung | ECHT: erster Test, mit eigenem Datenordner und zwei Neustarts | erfüllt |
| P11 | Texte wörtlich nach 15.3 | `packages/texts/src/projects.test.ts` | erfüllt |
| P12 | „Close without saving?“ | UI: Gruppe „leaving a project“; ECHT: „asks before changes are lost that cannot be written“; `apps/desktop/src/main/end-of-work.test.ts`, `shell.test.ts` | erfüllt, Beenden auch mit dem echten Dienst |
| P13 | Tastatur und Fokus | SF: „a project is created, left, found and opened again“; UI: „works with the keyboard alone“ | erfüllt |
| Punkt 12 | Nichts Getipptes geht verloren | UI: Gruppe „nothing typed is lost…“; SF: Gruppe „what is typed in a table while the project is closed“; ECHT: „takes along what is still being typed“ (Beenden, und Schließen des letzten Fensters unter Windows und Linux) | erfüllt |
| Host | Befunde nach `projects.list` | `packages/host/src/external-changes.test.ts`: „tell that the findings are others, also if the list of projects had them written“ (vorher gescheitert) | erfüllt |

**Gegenproben in Runde 0** (die Zahlen sind nicht belegt: Ausgaben habe ich nicht im Zweig abgelegt; der Prüf-Agent hat die meisten wiederholt; Code verändert, Test scheitert, Code zurück): ohne das Übernehmen vor dem Schließen scheitern 6 Tests; mit bloßem `blur` statt eines neuen Fokus 1 (Liste mit mehreren Werten); ohne Rückfrage 4; Band beim Neuladen gelöscht 1; Befunde nicht neu geholt 2.

## 3. Prüfbefehle

**Runde 3, mit AP11,** alles auf `c642800`, im ersten Versuch, Last 2 bis 13 bei 4 Kernen.

    $ pnpm check                    (alle acht Schritte ok)

    $ pnpm test
     Test Files  151 passed (151)
          Tests  5050 passed (5050)
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)
    $ pnpm app:self-test            SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  23 passed (23)
          Tests  357 passed (357)

**Runde 3, vor AP11,** alles auf `17d0ec2`, im ersten Versuch, Last 2 bis 6 bei 4 Kernen.

    $ pnpm check                    (alle acht Schritte ok)

    $ pnpm test
     Test Files  146 passed (146)
          Tests  4918 passed (4918)
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)
    $ pnpm app:self-test            SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  19 passed (19)
          Tests  221 passed (221)

**Runde 2, letzter Stand,** auf `0254e90`: `pnpm check`, `pnpm app:build` und `pnpm app:self-test` sauber; `pnpm test` 146 Dateien, 4907 Tests bestanden. `pnpm test:app`: 220 von 221 bestanden; rot war der Messtest des Graphen („box, 95 of 100“: 66,7 statt höchstens 50,5 ms, Last um 5). Allein wiederholt bei Last 1,1 ist er grün.

**Runde 2, mit AP8,** auf `8f18d96`: `pnpm check` und `pnpm app:self-test` sauber, `pnpm test:app` 19 Dateien, 221 Tests bestanden. `pnpm test`: 4904 von 4906 bestanden; die zwei Fälle von `tools/checks/check.test.ts` liefen bei Last 14 über ihre Grenze von 180 Sekunden. Allein wiederholt bei Last 5 sind beide grün (72 und 67 Sekunden).

**Runde 2, vor AP8,** alles auf `bfd0170`, im ersten Versuch. Last zwischen 4 und 17 bei 4 Kernen.

    $ pnpm check                    (alle acht Schritte ok)

    $ pnpm test
     Test Files  140 passed (140)
          Tests  4763 passed (4763)
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)
    $ pnpm app:self-test            SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  16 passed (16)
          Tests  191 passed (191)

**Runde 1,** `pnpm test:app` und `pnpm check` auf `8a70f59`, die übrigen auf `ae8d774` (dazwischen nur eine Zeile in `projects-service.test.ts`). Last um 9 bei 4 Kernen.

    $ pnpm check                    (alle acht Schritte ok)

    $ pnpm test
     Test Files  140 passed (140)
          Tests  4744 passed (4744)
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)
    $ pnpm app:self-test            SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  16 passed (16)
          Tests  190 passed (190)

`pnpm test:app` war auf `ae8d774` einmal rot, mit einem Fehler in meinem Test zur Diagnosedatei: Er drückte `F10`, während der Dialog davor noch ausblendete; solange erreicht keine Taste das Fenster. Er wartet jetzt darauf; danach fünfmal grün mit acht rechnenden Prozessen daneben.

**Runde 0,** ausgeführt auf Commit `812a239`. Auf dem Rechner arbeiteten andere Agenten mit (Last um 10 bei 4 Kernen).

    $ pnpm check
    ok     types (test) (33.0 s)
    ok     lint (73.5 s)      (alle acht Schritte ok)

    $ pnpm test
     Test Files  128 passed (128)
          Tests  4588 passed (4588)
       Duration  239.21s
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="… Projects Projects No projects yet …"

    $ pnpm test:app                 (dritter Versuch, siehe unten)
     Test Files  10 passed (10)
          Tests  94 passed (94)

**`pnpm test:app` war auf demselben Commit vorher zweimal rot,** beide Male nur `service.test.ts` („page.reload: net::ERR_ABORTED“ und „page.reload: Timeout“, danach ist die Anwendung weg). Das ist ein älterer Wettlauf, nicht dieses Paket: `connect` in dem Test lädt die Seite neu, während der Hauptprozess noch auf `loadURL` wartet; das bricht ab, und `start().catch(stop)` in `src/main/index.ts` beendet die Anwendung mit Code 2. Gemessen mit denselben Schritten, je 60 Starts unter Last: Basis `7de0494` 4 betroffen, `812a239` 3 betroffen; bei sofortigem Neuladen auf der Basis 8 von 8 (**nicht belegt**, Ausgaben nicht im Zweig; das sofortige Neuladen hat der Prüf-Agent mit 6 von 6 bestätigt). Der Test startet die Anwendung mehrmals, ein Lauf unter Last wird also öfter rot. Behoben in Runde 1 (S5 b).

Ein voller `pnpm test` auf `4818446` war bei Last 18 rot, fünf Tests an ihrer Zeitgrenze oder als deren Folge. Zwei davon waren meine: Einer tippte 201 Zeichen einzeln und lief in den nächsten hinein. `812a239` behebt das; Zeitgrenzen vorhandener Tests habe ich nicht geändert.

| Lauf bei GitHub | Commit | Linux | Windows | Mac |
| --- | --- | --- | --- | --- |
| 51050248674 | `7a68064` | rot | rot | rot |
| 51052242143 | `4818446` | grün | grün | grün |
| 51061070203 | `1a5c668` | grün | grün | kein Rechner |

Rot war nur `app-name.test.ts`: Meine Tests schrieben den Namen der Anwendung aus. Der Lauf auf dem letzten Commit steht in der Abschlussmeldung.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/projects/projects.ts` | `app.projects`: Liste, Öffnen, Anlegen, Einspielen, Entfernen, Diagnosedatei, und welcher Dialog offen ist (immer höchstens einer) |
| `projects-page.tsx`, `project-settings-page.tsx`, `settings-page.tsx`, `start-page.tsx`, `dialogs.tsx`, `projects-root.tsx` | die Seiten, die Reiter ohne Projekt, die Dialoge, die Aktionen |
| `packages/ui/src/state/leaving.ts` | der eine Weg aus einem Projekt: Eingabe übernehmen, auf Befehle warten, schreiben, wenn nötig fragen |
| `packages/ui/src/state/session.ts` | `save`, `unanswered`, Grund von `session.reloaded`, Text beim gescheiterten Neuladen |
| `packages/texts/src/projects.ts` | Texte der Liste, der Dialoge und der Einstellungen |
| `apps/desktop/src/main/shell.ts`, `end-of-work.ts`, `src/shared/shell-messages.ts`, `src/renderer/shell.ts` | die Nachricht `end` |
| `packages/host/src/host.ts` | die eine Stelle |

**So endet die Anwendung.** Der Hauptprozess schickt `{ kind: 'end', target }`; `target` sagt seit Runde 2, ob die Anwendung endet oder am Mac nur das Fenster schließt. Das Fenster übernimmt, was getippt ist, lässt mit `session.save` schreiben und fragt, wenn das scheitert. Dann antwortet es `{ kind: 'end', target, isReady }`. Erst nach `true` lässt der Hauptprozess den Dienst schreiben und schließen wie bisher. Ein Hinweis, eine Antwort, kein Inhalt. Gibt es kein Fenster, hört die Seite noch nicht zu oder ist sie abgestürzt, fragt der Hauptprozess nicht. Hängt sie, wartet er höchstens 5 Sekunden (Runde 1, M1).

## 5. Entscheidungen und Abgeleitetes

**Anders als im Auftrag beschrieben:** Der Auftrag nennt `onStay`: erst schreiben, dann bei einem Fehler das Fenster fragen. Punkt 12 verlangt aber, dass das Fenster vor dem Schreiben gefragt wird. Deshalb fragt der Hauptprozess jetzt immer zuerst; `onStay` holt seit Runde 1 das Fenster nach vorn. Es bleibt bei einem Hinweis und einer Antwort.

**Außerhalb der Dateiliste:** `apps/desktop/src/renderer/shell.ts` mit seinem Test. Abschnitt 4 nennt `main`, `shared` und `preload`; geprüft und weitergegeben wird die Nachricht auf der Seite des Fensters aber dort. Geändert ist nur das. `preload` blieb unverändert.

**Texte, die in keinem Muster stehen** (nach 17.1):

- „A damaged line is valid again and part of the project. Earlier steps can’t be undone.“ (Band nach `damaged-lines`)
- „Can’t close “…”: ‹Grund›.“ (das neue Projekt ließ sich nach „Cancel“ beim Wechseln nicht wieder schließen; Runde 1)
- „Can’t save the project: ‹Grund›.“ (nach „Try again“, wenn es wieder scheitert; das Band allein ändert sich ja nicht)
- „Diagnostics file saved.“, „Loading…“, „Can’t restore the backup: there is no backup of this project yet.“
- Nur vorgelesen: „Backups“, „What happens to the files“.

**Was der Nutzer sieht und nirgends stand:**

- In der Zeile eines Projekts, das nicht aufgeht, steht der Menü-Knopf links von „Restore backup“ und nur unter dem Zeiger oder in der gewählten Zeile. So sieht die Zeile in Ruhe aus wie die Skizze, und nichts verrutscht.
- Ist die Liste leer, steht „Create project“ nur im leeren Zustand, nicht zusätzlich oben.
- Doppelklick und `↵` versuchen auch ein Projekt noch einmal, das nicht aufging. Bei einem Projekt aus einer neueren Version erscheint dann der Dialog.
- Das Kontextmenü einer Zeile hat dieselben Einträge wie der Menü-Knopf, darüber „Open“. „Restore backup“ ist aus, wenn es keine Sicherungskopie gibt.
- „Open“ beim schon offenen Projekt führt in dessen Ansicht.
- „Restore backup“ am Befund zum Wurzelelement schließt das Projekt, spielt ein und öffnet es wieder. In der Liste bleibt es bei der Ablehnung „the project is open“, wie 15.3 es sagt.
- Leerzeichen vor und nach einem Projektnamen fallen weg, wie bei den Titeln in der Tabelle.
- Steht irgendwo noch eine abgelehnte Eingabe, lässt sich das Projekt nicht schließen und die Anwendung nicht beenden, bis sie berichtigt oder mit `Esc` verworfen ist, oder bis er zweimal kurz nacheinander beendet (Runde 1). Das Feld bekommt den Fokus.
- Bricht der Nutzer beim Wechseln ab, bleibt das alte Projekt offen, und das neue wird wieder geschlossen.

**Technik:** Die Oberfläche darf `kernel` nicht einbinden (Importgrenzen). Die neun Phasen kommen deshalb aus der Reihenfolge von `phaseTexts`; ECHT vergleicht das Ergebnis mit `defaultPhaseIds`. `Shell.end` ist freiwillig, damit vorhandene Tests mit einer kleinen Schale weiter übersetzen.

**Geänderte vorhandene Tests.** Sie hielten fest, dass etwas „bis AP7b“ fehlt oder aus ist:

| Datei | Änderung |
| --- | --- |
| `packages/ui/src/window/window.test.tsx` | Sechs Tests: unter der oberen Leiste steht jetzt ein Reiter; fünf Aktionen gehen auch ohne Projekt; „Restore backup“, „Try again“, „Save diagnostics file“ und die drei Einträge am Projektnamen sind an. Dass `↵` bei ausgeschalteter Aktion das Objekt zeigt, wird weiter geprüft |
| `apps/desktop/src/main/shell.test.ts`, `end-of-work.test.ts`, `src/shared/shell-messages.test.ts`, `src/renderer/shell.test.ts` | nur ergänzt; das nachgestellte Fenster kann jetzt Ereignisse auslösen |

## 6. Abweichungen von docs/architecture/

Keine. Die Nachricht `end` hat die Leitung in `04-code-aufbau.md`, Abschnitt 4, nachgetragen.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Der Mac selbst.** Siehe „Was wo geprüft ist“ unter Runde 2. Das Öffnen des Fensters nach einem gescheiterten Beenden ist nur mit nachgestelltem Electron geprüft.
- Das Hervorholen eines minimierten Fensters ebenfalls nur nachgestellt.
- **Der Anlass „Before the update to format version …“** nennt die neueste Version, weil `projects.list` die Version nicht liefert. Ab Formatversion 3 stimmt das für ältere Kopien nicht mehr; dann braucht der Aufruf die Angabe.
- Papierkorb, Dateiverwalter und der Dialog für den Ort der Diagnosedatei sind in den Tests ersetzt; ihre Wirkung auf dem Rechner habe ich nicht gesehen.
- „Already open in another window“ und der gescheiterte Papierkorb nur mit dem Ersatz-Dienst.
- „Restore backup“ am Befund nur mit dem Ersatz-Dienst, über die Aktion.
- Ein abgestürztes Fenster beim Beenden nur mit nachgestelltem Electron; der Prüf-Agent hat es an der gebauten Anwendung gesehen.
- Mac und Windows nur über die Läufe bei GitHub; Bilder von dort habe ich nicht gesehen.
- Vorleseprogramme mit eigenen Ohren.

Nur am Schaufenster und in jsdom geprüft: alle Bilder und Maße, die Einstellungen der Anwendung, das Band nach `session.reloaded`, der Dialog zur neueren Version, das Wechseln mit Rückfrage. Alles andere aus Abschnitt 2 auch mit dem echten Dienst.

## 9. Für die Nachbarn

- **AP8, AP10: Regel für abgelehnte Eingaben (neu in Runde 1).** Solange ein abgelehnter Text dasteht und mit dem Feld verloren ginge, trägt das Eingabeelement oder ein Element darum `data-refused-input`. Nur daran erkennt der Rahmen beim Schließen und Beenden, dass er anhalten muss. `TextField` und `FieldInput` tun es von selbst, auch um einen anderen Editor für Markdown. Ein eigener Baustein, der ablehnt, setzt es selbst. `aria-invalid` hat damit nichts zu tun und darf auch an einem fehlerhaften gespeicherten Wert stehen. In Dialogen und Popovers wirkt das Merkmal nicht.
- **Tests am Schaufenster:** `showcase.close()` beendet die Anwendung. Steht dann noch eine abgelehnte Eingabe oder die Rückfrage da, endet sie erst beim zweiten Mal; `close()` wartet dann bis zur Zeitgrenze. Vorher `Esc` oder „Cancel“.
- **AP10:** `app.closeProject()` gibt jetzt `boolean` zurück. An `show` in `app.ts` ist nichts geändert.
- **AP11:** Alle Aktionen des Menüs zu Projekten sind angemeldet, auch ohne Projekt: `project.new`, `project.switch`, `app.settings`, `help.save-diagnostics`, `go.projects`. Ein Dialog über Projekte öffnet mit `app.projects.show(…)`.
- `session.save()` und `session.unanswered()` stehen allen Ansichten offen.
- `apps/desktop/e2e/showcase/pages/real-window.ts` gibt es, „because no list to open a project from exists yet“. Die Liste gibt es jetzt; wer den Test zum Neustart der Tabelle anfasst, kann die Seite sparen.

## 10. Stand

- 11:30 `9d7eb89` Zweig angelegt, Bericht begonnen.
- 11:43 `5ff2053` Liste, Dialoge, Einstellungen, Weg aus dem Projekt, Nachricht der Schale, Stelle im Dienst, mit Tests.
- 11:51 `7a68064` Tests am Schaufenster und mit dem echten Dienst.
- 12:01 `4818446` Name der Anwendung aus den Tests; Tests am Schaufenster zu Punkt 12. Lauf auf allen drei Systemen grün.
- 12:13 `812a239` eigene Tests unabhängig von der Last.
- 12:45 alle Prüfungen auf `812a239` sauber, Wettlauf in `service.test.ts` eingegrenzt. Als Nächstes: Prüfung durch einen anderen Agenten.
- 13:50 `b265809` Runde 1: alle Befunde, jeder zuerst mit seinem Test; alle Prüfungen sauber (4599 und 95 Tests).
- 13:58 `a3ec58d` Stufen-Zweig mit AP10 geholt.
- 14:00 `ae8d774` Graph: Punkt 7 und abgelehnte Titel.
- 14:16 `8a70f59` Test zur Diagnosedatei berichtigt; alle Prüfungen sauber. Als Nächstes: Nachprüfung.
- 15:43 `bfd0170` Runde 2: N1 bis N3, jeder zuerst mit seinem Test. Als Nächstes: Nachprüfung.
- 16:40 Lauf 51103841244 auf `9bd1f40`: Windows grün, Mac ohne Rechner, Linux rot an einem Wettlauf in meinem Test („a project that does not open gets its backup back…“). Er öffnete das Menü einer Zeile noch im Reiter „Projects“ des Projekts, das gerade zuging. Am Schaufenster nachgestellt, indem `projects.close` aufgehalten wird; der Test wartet jetzt, bis das Projekt zu ist. An der Anwendung ist nichts geändert.
- 16:50 Beim Wiederholen unter Last war einmal von sechs Runden „a project is created, closed, found again…“ rot. Die Ausgabe habe ich dabei nicht aufgehoben, und in 36 weiteren Runden kam es nicht wieder; **die Ursache ist also nicht belegt.** Meine Vermutung ist `expect.poll`, das von Haus aus nur eine Sekunde wartet. In meinen zwei Dateien wartet es jetzt 20 Sekunden wie die übrigen Schritte; danach acht Runden unter Last grün.
- Lauf 51109003943 auf `4bdea63`: Linux grün, Mac ohne Rechner, Windows rot an `e2e/showcase.test.ts`. Ursache war mein Code, siehe oben unter Runde 2.
- Lauf 51114734362 auf `a0fc48f`: Linux und Windows grün, Mac ohne Rechner.
- 17:35 `8f18d96` Stufen-Zweig mit AP8 geholt, Test zur begonnenen Notiz. Als Nächstes: der volle Lauf darauf.
- Lauf 51123986807 auf `cbb8d0b`: Linux grün, Mac ohne Rechner, Windows wieder rot an `showcase.test.ts`.
- 18:45 `0254e90` nie mehr zwei Sitzungen desselben Projekts in einem Fenster.
- Lauf 51138688759 auf `21c887e`: Linux und Windows grün, Mac rot („does not wait for a window that hangs…“); der Test, der nur am Mac läuft, ist dort zum ersten Mal gelaufen und grün.
- `17d0ec2` Runde 3: Zustände des Beendens neu geordnet.
- Lauf 51151489967 auf `a502858`: Linux und Windows grün; Mac laut Leitung nach dem Neustart nur an `inspector-restart.test.ts` (AP8) rot.
- 22:05 `c642800` Stufen-Zweig mit AP11 geholt, voller Lauf darauf grün. Als Nächstes: der Lauf bei GitHub.
- 22:30 Danach nur noch ein Test in `projects-service.test.ts` (`⌘N`) dazu; diese Datei allein lief danach sechsmal grün, `pnpm check` und `pnpm test` noch einmal ganz. Der Lauf 51185572824 auf `de1f7d5` wird dadurch abgelöst.
