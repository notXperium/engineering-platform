# Prüfung AP7b Projekte und Einstellungen

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a5008c3eb463bca92`; 268.069 Tokens, 25,6 Minuten). Entscheidungen der Leitung zu den Befunden: `docs/plan/v0.1a/ap07b-auftrag.md`, „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `1a5c668` im Zweig `ap/v0.1a/07b-projekte` (Code zuletzt in `812a239`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `7de0494` |
| Modell | Fable 5.2 (`claude-fable-5-2`); Denkstufe von mir nicht nachprüfbar |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a5008c3eb463bca92` (am Ende sauber, nichts committet) |
| Meine Rohdaten | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07b/` (`check.log`, `test.log`, `build.log`, `selftest.log`, `testapp.log`, `gp-*.log`, `zz1.log`, `zz2.log`, `ci-*.log`) |

## 1. Urteil

**Bestanden mit Auflagen.** Das Paket ist sorgfältig gebaut, hält die Importgrenzen und die Regeln der Schale ein, und fast jede Gegenprobe wurde bemerkt. Vor dem Zusammenführen müssen zwei Dinge behoben werden: Ein hängendes Fenster verhindert jetzt das Beenden der Anwendung (der Bericht behauptet das Gegenteil), und kein Test merkt, wenn die neun Phasen mit falschen Namen oder in falscher Reihenfolge mitgehen.

## 2. Prüfbefehle (selbst ausgeführt auf `1a5c668`)

| Befehl | Ergebnis | Bericht |
| --- | --- | --- |
| `pnpm check` | alle acht Schritte ok | stimmt |
| `pnpm test` | 128 Dateien, 4.588 Tests bestanden; `passed: 52, failed: 0`; Last 6,8 | stimmt |
| `pnpm app:build`, `pnpm app:self-test` | ohne Fehler; `SELF-TEST-OK` | stimmt |
| `pnpm test:app` | 10 Dateien, 94 Tests, im ersten Versuch; Last 4,1 | stimmt |
| Lauf 51061070203 (`gh api`, nur gelesen) | Linux und Windows grün, `projects-service.test.ts` je 5 Tests bestanden. Mac, zweiter Versuch: bei meiner Abfrage **`cancelled`** | Mac zuletzt grün auf `4818446` (Lauf 51052242143, selbst gelesen); danach nur `projects.test.tsx` und der Bericht geändert |

Geschützte Dateien: `git diff 7de0494 1a5c668 -- tools/ .dependency-cruiser.mjs eslint.config.mjs tsconfig/ .github/ package.json apps/desktop/scripts/` ist leer; auch kein `package.json`, keine Lock-Datei. Kein Test gelöscht, kein `.skip`, kein `eslint-disable`. `preload`, `window-options.ts`, `session-rules.ts` unverändert; „security of the window" in `app.test.ts` grün.

## 3. Abnahmepunkte

Kürzel: **UI** `packages/ui/src/projects/projects.test.tsx`, **SF** `apps/desktop/e2e/projects.test.ts`, **ECHT** `apps/desktop/e2e/projects-service.test.ts`.

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 (Skizzen 2a bis 2c) | erfüllt | SF, Bilder; selbst mit den Skizzen verglichen, hell und dunkel | eine Abweichung, Befund S4 |
| 2 anlegen und öffnen | erfüllt, Lücke im Test | UI „creating a project", ECHT erster Test | Namen der Phasen ungeprüft, Befund M2 |
| 5 echter Dienst | erfüllt | ECHT, 5 Tests, Linux hier, Linux und Windows im Lauf | |
| 6 Diagnosedatei | erfüllt | ECHT „the diagnostics file has no content…", UI | Gegenprobe bemerkt |
| 7 ausgeblendetes Modul | erfüllt, soweit prüfbar | UI, SF, ECHT | Graph, Suche und die Zahl „ausgeblendet" gibt es in diesem Stand noch nicht |
| 8 Sicherungskopie, entfernen | erfüllt | UI, ECHT zweiter Test | Papierkorb und Dateiverwalter im Test ersetzt |
| P9 Bilder, Maße | erfüllt | SF; 23 Bilder gezählt, 9 angesehen | S4 |
| P10 ganzer Weg | erfüllt | ECHT erster Test: eigener Datenordner, zwei Neustarts, alles über die Oberfläche | selbst gelesen und ausgeführt |
| P11 Wortlaut | erfüllt | `packages/texts/src/projects.test.ts` | Der Test hält den Wortlaut als Abschrift, wie `approved-names.test.ts`; er liest `docs/design.md` nicht. Zeichen für Zeichen mit 15.3 und 7.6 verglichen: stimmt. Windows: „Recycle Bin", „Show in File Explorer" (so steht es im Design, 2.5 und 7.7) |
| P12 „Close without saving?" | erfüllt | UI „leaving a project", ECHT „asks before changes are lost…" | vier Gegenproben bemerkt |
| P13 Tastatur, Fokus | erfüllt | SF „with the keyboard alone", UI | |
| Punkt 12 nichts Getipptes verloren | erfüllt für Schließen, Wechseln, Beenden | UI „nothing typed is lost", SF, ECHT „takes along…" | Mac, roter Knopf: S1 |
| Stelle in `host.ts` | erfüllt | `packages/host/src/external-changes.test.ts` | nur diese Stelle geändert; ohne sie scheitert der Test |

## 4. Gegenproben

Jede einzeln eingebaut, eine Testdatei ausgeführt, danach `git checkout`.

| Was verändert | Bemerkt von |
| --- | --- |
| „Cancel" in der Rückfrage wird übergangen (`leaving.ts`) | UI, 3 Tests |
| Rückfrage auch, wenn gespeichert ist | UI „that is saved asks nothing" |
| Beenden übernimmt Getipptes nicht | UI „by end, from a cell of a table" |
| Abgelehnte Eingabe hält das Projekt nicht mehr offen | UI, 2 Tests |
| Beim abgebrochenen Wechsel bleibt das neue Projekt offen | UI „asks when another project is opened…" |
| `reviewFindings` nach `projects.list` entfernt (`host.ts`) | `external-changes.test.ts` |
| Grund von `session.reloaded` nicht ausgewertet; Befunde nicht neu geholt | UI „loaded anew" |
| „Try again" tut nichts; Text zu `error.open-project.*` fehlt; Band beim Neuladen gelöscht | UI „writing fails", je 1 Test |
| Hauptprozess übergeht `isReady: false`; schreibt, ohne zu fragen | `shell.test.ts`, `end-of-work.test.ts` |
| Nachricht `end` nimmt weitere Felder an | `shell-messages.test.ts` |
| Wortlaut der Rückfrage geändert; „recycle bin" klein | `packages/texts/src/projects.test.ts` |
| Liste aufsteigend geordnet; Schalter der Module verdreht; Diagnosedatei immer mit Inhalt; neuere Version ohne Dialog | UI, je mindestens 1 Test |
| Keine Phasen mitgegeben | UI |
| **Phasen mit falschen Namen (`title: id`); ebenso umgekehrte Reihenfolge mit falschen Namen** | **keiner: UI 47 von 47 grün** (`gp-g9c-phase-names-wrong.log`, `gp-g9b-phases-reversed.log`) |

## 5. Befunde

**M1, muss. Ein hängendes Fenster verhindert das Beenden; der Bericht sagt das Gegenteil.**
`/home/user/engineering-platform/.claude/worktrees/agent-a5008c3eb463bca92/apps/desktop/src/main/shell.ts`, Zeilen 121 bis 123 und 140 bis 145; `apps/desktop/src/main/end-of-work.ts`, Zeilen 28 bis 33.
Beleg, an der gebauten Anwendung (Linux, Electron 45.8.2, `zz1.log`, `zz2.log`): Projekt offen, die Seite läuft in einer Endlosschleife, dann `app.quit()`: nach 20 Sekunden läuft sie noch, nach einem zweiten Versuch und weiteren 45 Sekunden auch. Mit `window.close()`: Ereignis `close` kommt, `unresponsive` in 40 Sekunden nicht, Anwendung läuft weiter. Ein abgestürztes Fenster dagegen ist kein Problem (zwei Versuche, beide Male Ende mit Code 0).
Der Bericht, Abschnitt 4: „… hängt sie, wartet der Hauptprozess nicht." Das stimmt nur im Test mit nachgestelltem Electron (`shell.test.ts`, „goes on if the page hangs"), der das Ereignis selbst auslöst. Das echte Electron meldet `unresponsive` nur nach Eingaben im Fenster. Kam das Ereignis schon vor der Frage, wird es außerdem vergessen (Zeile 122: nur `if (whenReady)`). Vor AP7b hing das Beenden nicht vom Fenster ab (`holdBack` rief `finish()` direkt).
Es gibt keine Zeitgrenze. Ein Fenster, das nie oder immer mit `false` antwortet, hält die Anwendung beliebig lange offen.
Kleinste Behebung: eine Zeitgrenze im Hauptprozess. Kommt keine Antwort, geht er mit `finish()` weiter. Das ist ungefährlich, weil `finish()` nur schreibt: Scheitert es, bleibt die Anwendung offen, auch wenn der Nutzer gerade die Rückfrage liest. Es bleibt bei einem Hinweis und einer Antwort. Dazu ein Test an der gebauten Anwendung mit einer hängenden Seite.

**M2, muss (Gegenprobe blieb grün). Kein Test prüft Namen und Reihenfolge der neun Phasen, die die Oberfläche mitgibt.**
`packages/ui/src/projects/projects.ts`, Zeile 160. UI prüft nur `toHaveLength(9)` (Zeile 401), ECHT nur die Kennungen (Zeile 111), und das läuft nicht in `pnpm test`.
Der Code selbst ist richtig und der Weg ist sicher: `approved-names.test.ts` (Zeile 199) bindet Reihenfolge und Namen von `phaseTexts` an das Beispielprojekt, `phases.test.ts` im Modul bindet `defaultPhaseIds` an dieselbe Datei. Sie können also nicht unbemerkt auseinanderlaufen. Ungeprüft ist nur, dass der Aufruf sie so weitergibt.
Behebung: in UI `calls('projects.create')[0].phases` mit den neun Paaren vergleichen; in ECHT auch `title`.

**M3, muss, an die Leitung (Dokument). `04-code-aufbau.md`, Abschnitt 4, „Kanal für die Schale", zählt die Nachrichten auf; `end` fehlt in beiden Richtungen.** Auch nachzutragen: Der Hauptprozess fragt das Fenster vor jedem Beenden.
Die Begründung des Bau-Agenten dafür stimmt: Mit `onStay` allein (erst schreiben, dann fragen) ginge Getipptes verloren, wenn das Schreiben gelingt; Punkt 12 verlangt die Frage davor.
Die Nachricht ist eng: `strictObject`, nur `isReady: boolean`, kein Text, kein Pfad; geprüft auf beiden Seiten (`readFromWindow`, `readToWindow`); Absender geprüft (`shell.ts`, Zeile 82). Ein `end` ohne Frage tut nichts. In `apps/desktop/src/renderer/shell.ts` ist nur das Nötige ergänzt (11 Zeilen).

**S1, sollte. Am Mac verwirft der rote Knopf gerade Getipptes.**
`apps/desktop/src/main/end-of-work.ts`, Zeilen 50 bis 54: Wo die Anwendung ohne Fenster weiterläuft, wird das Schließen des Fensters nicht aufgehalten. Der Mac ist der Rechner des Nutzers. Verloren geht nur der Text im offenen Feld; ausgeführte Befehle schreibt der Dienst weiter.
Kleinste Behebung: auch dort `close` aufhalten und das Fenster mit derselben Nachricht fragen; bei `true` das Fenster schließen, ohne zu beenden. Von mir nicht prüfbar (kein Mac).

**S2, sollte. Scheitert `finish()`, bleibt die Anwendung stumm offen.**
`apps/desktop/src/main/index.ts`, Zeilen 45 bis 51, gibt kein `onStay` mit; `end-of-work.ts`, Zeile 41. Betroffen: Mac ohne Fenster (vom Bau-Agenten genannt), und jeder Fall, in dem der Dienst ein Projekt offen hält, das die Oberfläche nicht kennt. Dann antwortet das Fenster „bereit", `finish()` scheitert, und nichts erscheint. So ein Fall entsteht am Mac nach Schließen und Wiederöffnen des Fensters, und beim abgebrochenen Wechsel: Dort wird das Ergebnis von `projects.close` für das neue Projekt nicht geprüft (`packages/ui/src/state/app.ts`, Zeilen 163 bis 167).
Eine richtige Behebung ist mehr als eine Zeile (Fenster zeigen, offenes Projekt wieder aufnehmen). Die Leitung entscheidet, ob hier oder als eigener Punkt. Dass die Rückfrage ein minimiertes Fenster nicht nach vorn holt, gehört dazu.

**S3, sollte, vor AP8 entscheiden. `aria-invalid` als Erkennungszeichen ist heute richtig, als Regel für die Nachbarn aber brüchig.**
`packages/ui/src/state/leaving.ts`, Zeilen 68 bis 70.
Heute stimmt es: In der Tabelle gibt es ein Eingabeelement nur während der Bearbeitung (`packages/ui/src/fields/field-input.tsx`, Zeilen 208 und 262). `TextField` trägt es nur nach einer abgelehnten Übergabe und verliert es mit `Esc`. Nur der aktive Reiter ist eingehängt (`packages/ui/src/window/workspace.tsx`, Zeilen 36 bis 57). Ein fehlerhafter Wert aus der Datei, den niemand bearbeitet, blockiert also nichts.
Das Risiko: Ein allgemeines Merkmal für Vorleseprogramme steuert, ob sich ein Projekt schließen und die Anwendung beenden lässt. Zeigt der Inspector (AP8) einen ungültigen gespeicherten Wert an einem dauerhaft sichtbaren Feld so an, lässt sich nichts mehr schließen. Vergisst ein Feld das Merkmal, geht Text still verloren.
Vorschlag: ein ausdrücklicher Weg des Rahmens, etwa ein eigenes Merkmal `data-refused-input`, das die Feld-Bausteine setzen, mit einem Test je Baustein.

**S4, sollte. Die Bilder `project-settings-light.png` und `project-settings-dark.png` zeigen einen Fokusring um die ganze Ansicht, obwohl mit dem Zeiger bedient wurde.**
`/home/user/engineering-platform/.claude/worktrees/agent-a5008c3eb463bca92/apps/desktop/dist/pictures/project-settings-light.png`. `docs/design.md`, 14.1: Der Ring erscheint nur bei Bedienung mit der Tastatur; Skizze 2c hat keinen. Der Kommentar in SF, Zeile 221, sagt, der Weg mit dem Zeiger vermeide ihn; das Bild zeigt ihn trotzdem. `projects-in-tab.png` (über die Navigation geöffnet) hat keinen. Der Ring entsteht also beim Weg über das Menü am Projektnamen, dem Hauptweg zu „Project settings". Die Ursache habe ich nicht eingegrenzt; sie liegt vermutlich in der Rückgabe des Fokus vom Menü (AP7a).

**S5, sollte. Zahlen im Bericht ohne Rohdaten im Zweig.**
Abschnitt 3: „je 60 Starts: 4 und 3 betroffen", „8 von 8", Last 10 und 18; Abschnitt 2: die Zahlen der Gegenproben. Der Zweig enthält dazu keine Datei.
Die Tabelle der Läufe nennt für `7a68064` beim Mac „–"; die Abfrage zeigt dort `failure`.
Zum Wettlauf in `service.test.ts` selbst geprüft: Sofortiges Neuladen beendet die Anwendung in 6 von 6 Starts mit Code 2 und `net::ERR_ABORTED` (`zz1.log`). Die Erklärung stimmt.
Es ist ein Fehler des Tests, kein Weg eines Nutzers: Es gibt keinen Eintrag zum Neuladen und keine Entwicklerwerkzeuge in `apps/desktop/src/main/`, und `will-navigate` ist gesperrt (`main-window.ts`, Zeilen 38 bis 41).
Kleinste Behebung: in `connect` (`apps/desktop/e2e/service.test.ts`, vor `page.reload()`) warten, bis der Hauptprozess fertig geladen hat. Das braucht einen kleinen eigenen Auftrag, weil AP7b die Datei nicht ändern durfte.
Nebenbei, nicht AP7b und ungeprüft: Derselbe Weg `catch(stop)` mit `app.exit(2)` hängt am Mac auch an `activate` (`index.ts`, Zeilen 58 bis 62). Bricht dort das Laden ab, endet die Anwendung ohne `finish()`.

**S6, Hinweise an die Leitung (der Nutzer sieht es).**
- Der abgeleitete Satz „A damaged line is valid again and part of the project. Earlier steps can't be undone." nennt kein Objekt und sagt nicht, was der Nutzer tun kann (17.1, Regel 7).
- „Before the update to format version N" nennt immer die neueste Version (`packages/ui/src/projects/dialogs.tsx`, Zeile 137); mit Formatversion 1 fällt das noch nicht auf.
- 2.5 nennt für den Mac „Trash", 15.3 schreibt „trash"; gebaut ist 15.3.
- Die Liste aus Abschnitt 5 des Berichts („was der Nutzer sieht und nirgends stand") ist plausibel; nichts davon widerspricht einem Muster.

## 6. Geänderte bestehende Tests

`window.test.tsx`: sechs Erwartungen hielten „aus bis AP7b" fest und sind umgedreht. Zwei wurden ersatzlos gestrichen („Try again" aus, „Save diagnostics file" im Fehlerdialog aus); das Gegenstück prüft jetzt UI. Begründet, nichts gelockert.
`shell.test.ts`, `end-of-work.test.ts`, `shell-messages.test.ts`, `renderer/shell.test.ts`, `external-changes.test.ts`: nur ergänzt. Das nachgestellte Fenster ist jetzt ein `EventEmitter`; die alten Fälle stehen unverändert da.

## 7. Antworten auf die übrigen Fragen

- **Architektur:** Die Oberfläche ändert Projekte nur über `project.update`, `project.setModules` und Aufrufe des Protokolls. Der Hauptprozess enthält keine Fachlogik. Kein Pfad des Rechners steht in einer Nachricht; Fehlertexte tragen höchstens einen Dateinamen im Projekt (`packages/host/src/problems.ts`, Zeile 52). ECHT prüft die Diagnosedatei gegen Datenordner und Heimatordner.
- **Ende ohne Schreiben:** Der Hauptprozess beendet nur nach `finish() === true`. Verwerfen gibt es nur nach „Close without saving". Gelingt das Schreiben zwischen Rückfrage und Antwort, geht nichts verloren.
- **Wechsel mit Abbruch:** Das alte Projekt bleibt, das neue wird geschlossen (Gegenprobe bemerkt).
- **Ungültige Namen** (Versuch an der gebauten Anwendung, `zz1.log`): Leer und nur Leerzeichen sperren die Schaltfläche; 201 Zeichen lehnt der Dienst am Feld ab. `a/b\c:*?"<>|`, `CON`, `..`, Tabulator und Steuerzeichen nimmt der Dienst an. Die Ordner heißen dann `a-b-c-YFKQJB`, `con-7HYDFZ`, `project-…`; nichts verlässt den Projektordner. Ob Steuerzeichen in Titeln erlaubt sein sollen, ist eine Frage an den Fachkern, nicht an AP7b.
- **Für die Nachbarn:** `closeProject(): Promise<boolean>` und `show` unverändert, am Code bestätigt.

## 8. Nicht geprüft

- Mac und Windows selbst: nur über die Protokolle der Läufe. Der Mac-Lauf auf `1a5c668` war bei meiner Abfrage abgebrochen.
- M1 nur unter Linux und nur mit `app.quit()` und `window.close()` aus dem Hauptprozess, nicht mit echtem Klick auf den Schließknopf. Den Stand vor AP7b habe ich dafür nicht gebaut; dass er nicht vom Fenster abhing, ist am Code gelesen.
- S1 und S2: am Code gelesen, nicht ausgeführt.
- Die Zahlen des Berichts zu 60 Starts unter Last habe ich nicht wiederholt.
- Papierkorb, Dateiverwalter und der Speichern-Dialog des Systems: in allen Tests ersetzt.
- Vorleseprogramme; Bilder von Mac und Windows.
- Von den 23 Bildern habe ich 9 angesehen, nicht `projects-empty`, `projects-newer`, `projects-diagnostics`, `projects-smallest` und die übrigen dunklen Fassungen.
