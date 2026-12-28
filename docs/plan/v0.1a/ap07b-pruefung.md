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

---

# Nachtrag zur Prüfung AP7b, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 343.651 Tokens). Entscheidung der Leitung: zusammenführen, sobald der Mac auf `844dca4` grün ist (N5). N1, N2 und N3 behebt der Bau-Agent danach in einer kleinen Runde 2 auf demselben Zweig (wie bei AP7a); N4 ist hingenommen und in `docs/STATUS.md` festgehalten.

| | |
| --- | --- |
| Geprüfter Commit | `844dca4` im Zweig `ap/v0.1a/07b-projekte` (Code zuletzt `8a70f59`) |
| Verglichen mit | Runde 0 (`1a5c668`) und Stufen-Zweig `422f581` |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Rohdaten | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07b/` (`r1-zz1.log`, `r1-race.log`, `r1-sf.log`, `gp-r1-*.log`, `r1-gp-graph.log`, `r1-gp-ring.log`) |

## Urteil

**Bestanden mit einer Auflage.** Alle Befunde der Runde 0 sind behoben, und jede meiner Gegenproben wird jetzt bemerkt. Offen ist der Mac: Der Mac-Auftrag im Lauf 51081703607 ist in beiden Versuchen `cancelled`, und Runde 1 ändert gerade das Verhalten am Mac (roter Knopf, Fenster öffnen). Vor dem Zusammenführen braucht es einen grünen Mac-Lauf auf dem Stand, der zusammengeführt wird.

Die vollen Läufe habe ich nicht wiederholt. Ausgeführt habe ich die gebaute Anwendung (`pnpm app:build` auf `844dca4`), einzelne Testdateien und 14 Gegenproben. Das Arbeitsverzeichnis ist am Ende sauber.

## Je Befund

| Befund | Urteil | Beleg |
| --- | --- | --- |
| M1 hängendes Fenster | behoben | Proben an der gebauten Anwendung, siehe unten |
| M2 Phasen | behoben | Falsche Namen und umgekehrte Reihenfolge scheitern jetzt beide in `projects.test.tsx` („opens it, with the first view, the phases…"). `projects-service.test.ts` vergleicht auch `title` |
| S1 roter Knopf am Mac | am Code richtig, am Mac ungeprüft | `apps/desktop/src/main/end-of-work.ts`, Zeilen 90 bis 103. Der Zweig für Windows und Linux (Zeilen 93 bis 96) ist im Verhalten unverändert. Ohne `preventDefault` scheitern 2 Tests in `end-of-work.test.ts` |
| S2 stummes Offenbleiben | behoben, am Mac ungeprüft | `show-window.ts`, `index.ts` (`onStay: show`). Der abgebrochene Wechsel prüft `projects.close` (`packages/ui/src/state/app.ts`, Zeilen 181 bis 186). Gegenprobe an `show-window.ts` bemerkt |
| S3 `data-refused-input` | behoben | An allen fünf Stellen gesetzt und je einzeln gegengeprobt, siehe unten |
| S4 Fokusring | behoben | Ursache und Behebung in `packages/ui/src/window/workspace.tsx` (AP7a), kein Baustein in `components/`. Ohne die Zeile scheitert der Test am Schaufenster mit `[true, true]` statt `[true, false]`. Bild neu angesehen: kein Ring |
| S5 a Zahlen | behoben | „nicht belegt" in Abschnitt 2 und 3; Zeile zum Mac für `7a68064` berichtigt |
| S5 b Wettlauf | behoben | `service.test.ts` 16-mal hintereinander, jedes Mal 9 von 9 bestanden; 10 davon unter Last (bis 8,5, von mir erzeugt). Nur die eine Stelle geändert, keine Erwartung |
| S5 c `activate` | behoben am Code | `index.ts` ruft `show()` statt `catch(stop)`; `main-window.ts` entfernt das leere Fenster. Die Verdrahtung hat keinen Test (sagt der Bericht selbst) |
| S6 Satz | Begründung stimmt | siehe N3 |

**M1 im Einzelnen** (`r1-zz1.log`, Linux, echter Dienst):

- Seite in Endlosschleife, eine Umbenennung noch nicht auf der Platte, dann `app.quit()`: Ende mit Code 0 nach 5,6 Sekunden, die Datei trägt den neuen Namen.
- Dasselbe mit `window.close()`: Ende nach 5,6 Sekunden, geschrieben.
- Fenster sagt „nicht bereit" (abgelehnter Name steht da): Das erste Beenden bleibt offen, der Grund steht am Feld. Ein zweites nach 12 Sekunden bleibt ebenfalls offen. Ein drittes kurz danach beendet, mit allem gespeichert.
- Schreiben scheitert, niemand wählt „Close without saving": drei Beenden-Versuche, 16 Sekunden ohne Antwort auf die Rückfrage, zweimal „Cancel" kurz nacheinander, zweimal Beenden mit abgelehnter Eingabe. Die Anwendung läuft jedes Mal weiter, die Datei bleibt unberührt. Erst „Close without saving" beendet.
- Am Code bestätigt: `app.quit()` folgt nur auf `finish() === true` (`end-of-work.ts`, Zeilen 76 bis 81).
- Der neue Test „does not wait for a window that hangs, and has everything written" nutzt eine echte Endlosschleife an der gebauten Anwendung, kein nachgestelltes Ereignis.
- Gegenproben in `end-of-work.test.ts`: ohne Zeitgrenze scheitern 3 Tests; Beenden trotz gescheitertem Schreiben scheitert an 1 Test.

**S3 im Einzelnen:**

- Gesetzt in `components/field.tsx`, `fields/field-input.tsx` (zwei Eingaben und der Rahmen um den mehrzeiligen Text), `graph/name-field.tsx`, `graph/graph-header.tsx`. Jede Stelle einzeln entfernt: jedes Mal scheitert ein Test.
- Stelle ich `aria-invalid` in `leaving.ts` wieder dazu, scheitert „a value that is only marked as wrong for screen readers holds nothing back". `aria-invalid` selbst ist unverändert.
- `TextField` trägt das Merkmal nur, solange der abgelehnte Text dasteht und vom gespeicherten Wert abweicht; mit `Esc` und mit dem nächsten Buchstaben ist es weg. Die anderen Felder gibt es nur während der Bearbeitung. Ein Feld, das niemand bearbeitet, kann es also nicht behalten.
- Eine Lücke im Test, kein Fehler: Dass ein abgelehnter Name in „Project settings" das Projekt offen hält, zeigt kein automatischer Test im Ganzen, nur meine Probe an der gebauten Anwendung.

**Zu Punkt 8 und 9:**

- `app.ts` trägt `onShow` (AP10) und `closeProject(): Promise<boolean>`.
- Der Test zum ausgeblendeten Modul im Graph läuft grün (am Schaufenster ausgeführt, 16 von 16 in `projects.test.ts`).
- Geschützte Dateien gegen `422f581`: Unterschied leer.
- Geänderte Tests gegen den Stufen-Zweig: `service.test.ts`, `renderer/shell.test.ts`, `external-changes.test.ts`, `controls.test.tsx`, `field-input.test.tsx` nur ergänzt. In `end-of-work.test.ts` sind die vier alten Tests unverändert, nur die Hilfen sind an die nachgestellte Uhr angepasst. `window.test.tsx` hat gegenüber Runde 0 nur die Tests von AP10 dazu.
- In `shell.test.ts` hat Runde 1 zwei eigene Tests aus Runde 0 entfernt („hangs", „a page that hangs is no reason…"). Sie gehörten zu dem Verhalten, das M1 ersetzt. Kein Test der Stufe wurde entfernt oder gelockert.

## Neues

**N1, sollte, Mac, nur am Code gelesen.** Roter Knopf, während das Schreiben scheitert (`end-of-work.ts`, Zeilen 54 bis 58 und 97 bis 102):

- Das Fenster zeigt „Close without saving?". Antwortet der Nutzer 5 Sekunden nicht, schließt der Hauptprozess das Fenster unter der Rückfrage weg.
- Verloren geht dabei nichts: Der Dienst hält die Änderungen, und beim Beenden kommt das Fenster wieder.
- Die Rückfrage bietet am Mac aber das Verwerfen an, obwohl das bloße Schließen des Fensters nichts verlöre. Wer „Close without saving" wählt, verwirft wirklich.
- Das folgt aus „mit derselben Nachricht fragen". Die Leitung entscheidet, ob das so bleiben soll.

**N2, sollte, Mac, nur am Code gelesen.** Nach rotem Knopf und Wiederöffnen hält der Dienst das Projekt weiter offen, das neue Fenster zeigt aber die Liste. Solange das Schreiben gelingt, nimmt das Fenster es nicht wieder auf (`app.ts`, `takeUp` hört nur auf `session.saveFailed`). „Remove project" und „Restore backup" für dieses Projekt würden dann mit „the project is open" abgelehnt, ohne dass der Nutzer ein offenes Projekt sieht. Öffnen aus der Liste heilt es.

**N3, Hinweis an die Leitung (der Nutzer sieht es).** Der Satz nach `damaged-lines` hat jetzt drei Sätze; 17.1, Regel 7, sagt „ein oder zwei" (der Vorschlag der Leitung hatte auch drei). Die Begründung des Bau-Agenten stimmt: `packages/host/src/set-aside-lines.test.ts`, Zeilen 76 bis 97, zeigt, dass der Befund der Zeile verschwindet, sobald sie wieder gilt. „Review shows what changed" wäre also falsch. Bleibt keine beschädigte Zeile übrig, verweist der dritte Satz auf eine leere Liste.

**N4, Hinweis.** Zwei Dinge sieht der Nutzer jetzt, die nirgends im Design stehen; beide nennt der Bericht:

- Zweimal Beenden innerhalb von 10 Sekunden gibt einen abgelehnten Text auf. Wer langsamer wiederholt, bleibt bei „nicht bereit" jedes Mal stehen (so gemessen).
- Ein Fenster ohne Projekt öffnet von selbst ein Projekt, das der Dienst nicht schreiben kann.

**N5, Auflage.** Der Mac-Auftrag im Lauf 51081703607 auf `844dca4`: `cancelled` in Versuch 1 und 2. Linux und Windows sind in beiden Versuchen grün. Der letzte grüne Mac-Lauf ist `4818446`, also vor Runde 1.

## Nicht geprüft

- Alles am Mac: S1, S2, S5 c, N1 und N2 nur am Code und mit nachgestelltem Electron.
- `pnpm check`, `pnpm test` und der volle `pnpm test:app` auf `844dca4` nicht wiederholt (die Leitung hat sie).
- Ob das Fenster nach einem gescheiterten Beenden wirklich nach vorn kommt, wenn es minimiert ist: nur der Test mit nachgestelltem Fenster.
- Windows nur über das Protokoll des Laufs.

---

# Nachtrag zur Prüfung AP7b, Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 397.786 Tokens). Entscheidung der Leitung: Runde 3 mit M4 (beide Fälle) und der Schwäche im Test der Zuordnung (`ap07b-auftrag.md`, „Korrektur, Runde 3“). Die zwei Testfälle in `packages/protocol/src/message-cases.ts` sind bestätigt. Runde 3 ist die dritte und letzte Korrekturrunde an AP7b; besteht sie nicht, fragt die Leitung den Nutzer.

| | |
| --- | --- |
| Geprüfter Commit | `21c887e` im Zweig `ap/v0.1a/07b-projekte` |
| Verglichen mit | Stufen-Zweig bei `02439d0` (gemeinsamer Vorfahr; `3d466d0` ist es nicht, siehe Punkt 6) |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Rohdaten | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07b/` (`r2-mac-scratch.log`, `r2-ci-mac.log`, `r2-ci-linux.log`, `r2-zz-open.log`, `gp-r2-*.log`) |

## Urteil

**Nicht bestanden.** N2, N3 und der Fehler mit den zwei Sitzungen sind sauber behoben, aber N1 hat am Mac einen neuen Fehler eingebaut: Ein hängendes Fenster verhindert dort wieder das Beenden, und auf einem zweiten Weg kann die Anwendung enden, ohne zu schreiben und ohne zu fragen. Der Mac-Auftrag im Lauf 51138688759 ist inzwischen fertig und **rot**, genau an dieser Stelle.

Volle Läufe und einen Neubau habe ich nicht gemacht (Last klein gehalten). Ausgeführt: einzelne Testdateien, 12 Gegenproben, 6 eigene Probetests. Das Arbeitsverzeichnis ist sauber.

## Befund M4, muss: `isAnswerOpen` hält am Mac das Fenster auch dann, wenn die Anwendung fertig geschrieben hat

`/home/user/engineering-platform/.claude/worktrees/agent-a5008c3eb463bca92/apps/desktop/src/main/end-of-work.ts`, Zeilen 115 bis 120: Die Prüfung `if (isAnswerOpen) preventDefault` steht vor `state !== 'working'`. Am Mac bricht ein aufgehaltenes Fenster das ganze Beenden ab.

- **A, am echten Mac belegt.** Die Seite hängt, der Nutzer beendet. Nach 5 Sekunden wird geschrieben, `app.quit()` folgt, das Fenster hält sich selbst fest, weil die Antwort nie kam. Die Anwendung endet nie, auch bei weiteren Versuchen nicht.
  - Mac-Protokoll (`r2-ci-mac.log`): „× does not wait for a window that hangs, and has everything written", `ended` läuft nach 30 Sekunden ab; 226 von 227 Tests bestanden.
  - Mein Probetest mit dem nachgestellten Electron aus `end-of-work.test.ts`: `hasEnded false`.
  - Linux und Windows sind nicht betroffen.
- **B, mit nachgestelltem Electron belegt (`r2-mac-scratch.log`).** Der Nutzer beendet, während das Schreiben scheitert, und liest „Close without saving?". Nach 5 Sekunden versucht der Hauptprozess zu schreiben; die Platte geht wieder, also `state = 'finished'`. Das Fenster hält das Beenden auf, der Zustand bleibt aber `finished`. Wählt der Nutzer „Cancel", arbeitet weiter und beendet später, endet die Anwendung sofort: Fenster nicht gefragt (0 Fragen), `finish()` nicht aufgerufen (0 Aufrufe). Getipptes und noch nicht Geschriebenes geht ohne Rückfrage verloren.
- **Kleinste Behebung:** im `close` des Mac-Fensters zuerst `if (state === 'finished') return;`. Dann endet A, und B verhält sich wie unter Windows und Linux (Ende mit allem gespeichert).
- **Tests dazu:** „but not for ever…" auch für den Mac (läuft bisher nur mit `beginAsking(false)`), und Fall B.

## Je Punkt

| Punkt | Urteil | Beleg |
| --- | --- | --- |
| 1 N1, roter Knopf | Verhalten wie verlangt, aber M4 | Siehe unten |
| 2 N2, `isOpen` | behoben | Siehe unten |
| 3 zwei Sitzungen | behoben, dicht | Siehe unten |
| 4 N3 | behoben | Zwei Sätze, kein „Review"; ein geänderter Wortlaut scheitert in `packages/texts/src/projects.test.ts` |
| 5 mit AP8 | erfüllt | Siehe unten |
| 6 Tests, geschützte Dateien | sauber | Siehe unten |

**Zu Punkt 1.**
- `target` ist ein `enum` in `strictObject`, in beide Richtungen und auf beiden Seiten geprüft (ein freier Wert scheitert an „takes nothing else").
- Die Oberfläche schreibt und fragt bei `window` nicht und schließt nicht unter einer offenen Rückfrage: drei Gegenproben bemerkt (`projects.test.tsx`, `end-of-work.test.ts`).
- Der Mac-Test „the red button asks nothing, and a new window has the project with everything" lief zum ersten Mal und ist grün (3,4 s).
- „Nicht bereit hält das Fenster jedes Mal" ist tragbar: Es kommt nur von einer abgelehnten Eingabe (`Esc` löst es), ein hängendes Fenster schließt nach 5 Sekunden, und Beenden bleibt möglich, sobald M4 behoben ist.
- Kleine Schwäche im Test „hands each answer on to the question it belongs to" (`shell.test.ts`): Die Antworten kommen in der Reihenfolge der Fragen. Eine falsche Zuordnung „die älteste offene Frage" bleibt grün, „die jüngste" scheitert. Sollte: die Antworten in umgekehrter Reihenfolge geben.

**Zu Punkt 2.**
- Dokument und Code stimmen überein: `z.literal(true).exactOptional()`, das Feld fehlt sonst.
- Geändert sind je eine Zeile in `host.ts` und `stand-in-projects.ts`, ein Fall in `service-contract.ts` und der eine Satz in `02-befehle.md`. Ohne die Zeile im Dienst scheitern der Fall und die Vergleiche mit dem Ersatz-Dienst.
- **Außerhalb der Liste aus L-42:** `packages/protocol/src/message-cases.ts`, zwei Zeilen Testfälle (`isOpen: true` angenommen, `isOpen: false` abgelehnt). Harmlos und sinnvoll, aber nicht genannt; bitte bestätigen.
- Das Fenster fragt den Dienst (`findOpen` in `packages/ui/src/state/app.ts`) und merkt sich nichts selbst. „Das zuletzt geöffnete" und das Aufnehmen sind gegengeprobt.

**Zu Punkt 3.**
- Ohne die Reihe scheitert „has one session, also if the user opens the project while the window takes it up".
- Eigene Proben am Ersatz-Dienst (`r2-zz-open.log`): zwei verschiedene Projekte zugleich; ein Öffnen, das scheitert, gefolgt von einem zweiten; Schließen und Öffnen zugleich in beiden Reihenfolgen. Am Ende ist jedes Mal genau ein Projekt offen, im Fenster und im Dienst.
- Am Code gelesen, nicht ausgeführt: `takeUp` prüft „kein Projekt offen" vor dem Einreihen. Öffnet der Nutzer in diesen Millisekunden ein anderes Projekt, wechselt das Fenster danach zu dem, das der Dienst hielt. Sehr selten, kein Verlust.

**Zu Punkt 5.**
- „a note that was only begun is there again in a new window" ist auf Linux grün (Protokoll des Laufs); auf dem Mac ist außer dem Hänge-Test alles grün.
- Die Felder des Inspectors nutzen `FieldInput` und tragen das Merkmal dadurch von selbst; `notes-section.tsx` setzt es eigens. `inspector.test.tsx`, „stops at the end of an interface and at a long text as well", prüft, dass Schließen aufgehalten wird (AP8, gelesen).

**Zu Punkt 6.**
- Geschützte Dateien gegen `02439d0`: Unterschied leer.
- In `docs/architecture/` stammt vom Bau-Agenten nur der Satz in `02-befehle.md`. `git diff 3d466d0 21c887e` zeigt zusätzlich den Absatz in `04-code-aufbau.md`, weil der erst mit `02439d0` (Leitung) in den Zweig kam.
- Geänderte Tests: nur eigene aus AP7b. Die Erwartungen folgen dem neuen `target` und dem kürzeren Satz. `expect.poll` wartet jetzt 20 statt 1 Sekunde; das ist eine längere Wartezeit, keine schwächere Erwartung. Nichts entfernt.

## Nicht geprüft

- Fall B am echten Mac (nur nachgestellt; A ist am Mac belegt).
- Die gebaute Anwendung auf `21c887e` habe ich hier nicht gebaut; für Linux und Windows stütze ich mich auf die Protokolle des Laufs.
- Den Wortlaut von `04-code-aufbau.md` (Leitung) habe ich nicht gegen den Code geprüft.

---

# Nachtrag zur Prüfung AP7b, Runde 3

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 439.106 Tokens). Entscheidung der Leitung: zusammenführen, sobald der Mac auf `a502858` grün ist (der Auftrag ist neu gestartet; gescheitert war dort nur der zeitabhängige Test von AP8, den AP11 in seiner Runde 2 berichtigt). Der kleine Rest (ein Test, dass während des Schreibens nicht neu gefragt wird) geht an AP12. In die Prüfliste: Steht „Close without saving?“ da und gelingt das Speichern doch, endet die Anwendung von selbst, mit allem gespeichert.

| | |
| --- | --- |
| Geprüfter Commit | `a502858` im Zweig `ap/v0.1a/07b-projekte` |
| Verglichen mit | Runde 2 (`21c887e`): nur `end-of-work.ts`, `end-of-work.test.ts`, `shell.test.ts` in `apps/desktop/src/main/` |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Rohdaten | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap07b/` (`r3-mac-scratch.log`, `r3-newtests-oldcode.log`, `r3-ci-mac.log`, `gp-r3-*.log`) |

## Urteil

**Bestanden.** M4 ist in beiden Fällen behoben, Fall A auch am echten Mac belegt. Die neue Ordnung der Zustände hat in meinen Proben keine Lücke gezeigt. Aus meiner Sicht kann zusammengeführt werden, sobald die Regel „Mac grün" erfüllt ist; dazu der nächste Absatz.

**Der Mac-Auftrag im Lauf 51151489967 ist fertig und rot, aber nicht wegen AP7b** (`r3-ci-mac.log`):
- `projects-service.test.ts`: 9 von 9 bestanden, darunter „does not wait for a window that hangs, and has everything written" (7,0 s) und „the red button asks nothing, and a new window has the project with everything" (2,2 s).
- Gescheitert ist allein `inspector-restart.test.ts`, „every field of every type is the same after a new start" (AP8), mit „**Text** of it- one" statt „Text of itone". Das ist der zeitabhängige Test, den `docs/plan/v0.1a/ap12-auftrag.md`, Zeile 43, schon für AP12 vormerkt. Die Erwartung scheitert vor dem Neustart (Zeile 224), berührt also das Beenden nicht.
- Insgesamt 226 von 227 Tests. Für einen grünen Mac braucht es einen neuen Versuch.

Keine vollen Läufe, kein Neubau. Ausgeführt: zwei Testdateien, 8 Gegenproben, 13 eigene Probetests am nachgestellten Electron. Das Arbeitsverzeichnis ist sauber.

## Je Punkt

| Punkt | Urteil | Beleg |
| --- | --- | --- |
| 1 Fall A und B | behoben | Meine Probetests aus Runde 2 gegen den neuen Stand: A endet, B endet mit allem gespeichert. Die neuen Tests gegen den alten Code: 6 scheitern, darunter beide Fälle am Mac und „also after an end that something else has stopped" auf beiden Systemen |
| 2 Zustandsmaschine | keine Lücke gefunden | Siehe unten |
| 3 Ende unter offener Rückfrage | Begründung stimmt | Siehe unten |
| 4 Grenze am Mac | tragbar | Siehe unten |
| 5 `shell.test.ts` | behoben | Die Zuordnung „älteste offene Frage" scheitert jetzt an „hands each answer on to the question it belongs to" |
| 6 Tests, geschützte Dateien | sauber | Die vier alten Fälle ohne Mac laufen jetzt für beide Systeme. Ein Fall („…if that question comes just after the click") ist durch zwei schärfere ersetzt. Nichts gelockert. Geschützte Dateien gegen `21c887e`: Unterschied leer |

**Zu Punkt 2.**
- Am Code gelesen (`apps/desktop/src/main/end-of-work.ts`, Zeilen 79 bis 115): `app.quit()` folgt nur auf `finish() === true`. Jedes `before-quit`, das nicht das eigene ist, wird aufgehalten und beginnt von vorn. Die Anwendung kann also nicht enden, ohne dass geschrieben wurde.
- Kein Zustand bleibt über einen Versuch hinaus stehen: `leaving` wird beim nächsten fremden `before-quit` zurückgesetzt, `isOwnQuit` gilt für genau ein Ereignis.
- Ein Fenster, das nie antwortet, hält 5 Sekunden auf. Eines, das immer „nicht bereit" sagt, hält bis zum zweiten Versuch innerhalb von 10 Sekunden.
- Durchgespielt (`r3-mac-scratch.log`), je für Mac und für Windows und Linux, wo es beide betrifft:
  - zwei weitere Beenden-Versuche während des Schreibens: keine zweite Frage, kein zweites Schreiben; nach gescheitertem Schreiben fragt der nächste Versuch neu;
  - „Cancel" und viel später wieder Beenden: neu gefragt, neu geschrieben;
  - Mac ohne Fenster, Schreiben scheitert, dann ein Fenster und Beenden: das Fenster wird gefragt;
  - roter Knopf, neues Fenster, dessen „nicht bereit", dann Beenden: endet;
  - doppelte und späte Antworten: genau ein Schreiben, kein hängender Rest.
- Gegenproben: sechs von acht bemerkt (Zustand nicht zurückgesetzt, eigenes Beenden bleibt gemerkt, Fenster hält sich in `leaving` fest auf beiden Systemen, Fenster geht während des Schreibens, älteste Frage).
- Zwei blieben grün, beide ohne Folgen für Daten:
  - `isOwnClose` wird nicht zurückgesetzt: gleichwertig, das Fenster ist danach zerstört.
  - Ein Beenden während `writing` fragt das Fenster noch einmal (Zeile 103 ohne `phase === 'working'`): Das führt zu einer überzähligen Frage und höchstens einem weiteren Schreibversuch. Sollte, klein: ein Test, der festhält, dass währenddessen nicht neu gefragt wird.
- Ein Rest, harmlos: Bricht etwas anderes das eigene Beenden ab, schließt danach das Fenster, ohne gefragt zu werden (Probe S7). Der Dienst hat die Projekte dann schon geschlossen, es gibt nichts mehr zu verlieren, und in der Anwendung bricht nichts ein Beenden ab.

**Zu Punkt 3.**
- `packages/host/src/host.ts`, Zeilen 442 bis 451: `closeProjects` schreibt erst alle Projekte und schließt sie dann; scheitert eines, bleibt alles offen. Nach gelungenem `finish()` hätte ein stehen gebliebenes Fenster also eine tote Sitzung.
- Getipptes geht dabei nicht verloren: Das Fenster übernimmt die Eingabe, bevor es schreiben lässt und fragt, und unter der Rückfrage lässt sich nicht tippen.
- Der Nutzer sieht die Rückfrage verschwinden und die Anwendung enden, mit allem gespeichert. Das steht in keinem Muster; bitte in die Liste für den Nutzer.

**Zu Punkt 4.**
- Probe S3: Hängt das Fenster und scheitert das Schreiben, bleibt das Fenster beim roten Knopf stehen, auch nach langer Zeit. Geht die Platte wieder, endet die Anwendung beim nächsten Beenden nach 5 Sekunden.
- Ohne vorheriges Beenden schließt ein hängendes Fenster nach 5 Sekunden.
- In dem Grenzfall ließe sich ohnehin nichts mehr schreiben; es bleibt nur das erzwungene Beenden.

## Nicht geprüft

- Fall B am echten Mac: nur mit nachgestelltem Electron. A ist am Mac belegt.
- Die gebaute Anwendung auf `a502858` habe ich nicht gebaut; für Linux und Windows stütze ich mich auf die Angabe der Leitung (grün), für den Mac auf das Protokoll.
- Ob Electron ein eigenes `app.quit()` je ohne `before-quit` lässt, habe ich nur durchdacht, nicht ausgeführt. Im Test ist es synchron, und der Mac-Lauf zeigt den Hauptweg.
- Den Text des Berichts zu Runde 3 habe ich gelesen, die elf Fälle aber an Code und Tests geprüft, nicht an der Tabelle.
