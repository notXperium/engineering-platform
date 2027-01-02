# Prüfung AP6a Dienst und Protokoll für Dateien

Bericht des Prüf-Agenten (`ae33fa0f9c7ebba79`, Fable 5.2, `high`; erste Prüfung 40 min, 440.732 Tokens, 112 Aufrufe; Nachprüfung des Berichts 6 min, Zählerstand 506.271 Tokens) vom 02.01.2027, von der leitenden Sitzung unverändert abgelegt. Was die Leitung daraus gemacht hat, steht am Ende unter „Entscheidung der Leitung“.


| | |
| --- | --- |
| Geprüfter Commit | `a24f92a` im Zweig `ap/v0.1b/06a-dienst` (Pull Request Nr. 30) |
| Verglichen mit | `stufe-v0.1b`, gemeinsamer Stand `5f4ffac` (98 Dateien, +8.717 / −224) |
| Modell | Fable 5.2, Denkstufe hoch |
| Stand | 02.01.2027, 04:22 UTC. **Bericht und Messwerte des Bau-Agenten noch nicht geprüft** (im Zweig steht nur der Anfang von 01:27 UTC) |

## 1. Urteil

**Bestanden mit Auflagen.** Kein Befund der Stufe „muss“: Die Architektur ist eingehalten, alle sieben Abnahmepunkte sind durch Tests belegt, 13 von 16 Gegenproben wurden bemerkt, und der Lauf bei GitHub auf `a24f92a` ist auf Linux, Mac und Windows grün. Auflagen: vier Befunde „sollte“ (vor allem der Ersatz-Dienst bei Rückfragen und zwei Sätze des Auftrags ohne Test), und der Bericht des Bau-Agenten ist noch nachzuprüfen.

Selbst ausgeführt: `pnpm check` sauber (83 s); 29 Testdateien einzeln, 3.948 Tests bestanden; `pnpm --filter handmodell-check check` und `test` (57 bestanden); `build` ergibt dieselben Bytes (`git status` leer). Keine vollen Läufe (so bestellt). GitHub auf `a24f92a`: Linux 7.799, Mac 7.788, Windows 7.769 Tests, dazu 34 Dateien an der gebauten Anwendung; „Protected files“ grün.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `protocol/src/messages.test.ts` mit `message-cases.ts` (nur ergänzt); `testing/src/protocol-document.test.ts`; `host/src/internal-commands.test.ts` | Der Tabellen-Test liest wirklich `02-befehle.md`, vergleicht aber nur die Namen. Eingaben und Ergebnisse habe ich von Hand verglichen: stimmen, bis auf H6 |
| 2 | erfüllt | `service-files-contract.ts`, Gruppe „what happens outside“, mit `client.compare()`; `host/src/files-random.test.ts` (Startwerte 20270102 und 20270103, je 60 Folgen aus 19 Arten von Schritten) | Gegenproben 2 und 9 |
| 3 | erfüllt | `host/src/files-restart.test.ts` und die Testreihe „on the disk of this computer“; `e2e/files-service-speed.test.ts` | Median bis der Dateizustand feststeht: Linux 437 ms, Mac 563 ms, Windows 720 ms (Grenze 1.000; aus den Protokollen des Laufs gelesen) |
| 4 | erfüllt | „deletes into the trash …“, „replaces a file …“, `project-files.test.ts` „if the system refuses the trash“; `testing/src/service-code.test.ts` | Der Ersatz-Papierkorb hält den Inhalt fest |
| 5 | erfüllt | `host/src/no-computer-paths.test.ts` (echte Platte, 22 Aufrufe `files.*` und `app.*`, über 150 Nachrichten, Protokoll, Diagnosedatei) | Gegenprobe 14; eigener Versuch mit Pfaden aus dem Projekt hinaus: alles abgelehnt |
| 6 | erfüllt | „builds the sample project with its files and web links, down to the byte“ (vier Dienste); `host/src/acceptance.test.ts`; Prüfwerkzeug | 70 Objekte, 121 Verknüpfungen, neun Dateien, ein Verweis |
| 7 | erfüllt | `project-files.test.ts` „no comparison sees a part of them, although a hint comes in the middle“ | Gegenprobe 6 |

Umfang des Auftrags, Abschnitt 3: Punkte 1 bis 11 gebaut und belegt (Punkt 1 mit den Lücken S2 und S3, Punkt 4 mit S1, Punkt 11 an der Maschine gemessen: Linux 4,1, Mac 3,7, Windows 6,1 ms bei Grenze 10). **Punkt 12:** fünf neue Fälle in `files-contract.ts` (Zeilen 436, 590, 780, 936 und 952), gegen Ersatz und Adapter, keiner gestrichen; der Pfad kommt aus dem Lesen (`file-actions.ts:177-193`, Test „a folder that is there with other capitals gives its name to the path“); Laufwerksvergleich (Gegenprobe 1); `remember` im Protokoll (Gegenprobe 7, Ausnahme H2); ein `WorkFolder` je Projekt (Gegenprobe 5).

## 3. Gegenproben

| Worum es geht | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 1. L-95 | `node-disk.ts`: Vergleich von `dev` entfernt | `node-disk.test.ts` scheitert |
| 2. Punkt 2, Grenze der Überwachung | `host.ts:544`: kein Lesen, wenn das Fenster nach vorn kommt | vier Tests scheitern, darunter „finds a file that came and went at once …“ |
| 3. Herkunft | `project-session.ts`: Nachtragung mit `user` | zwölf Tests scheitern, auch der Zufallstest |
| 4. Grenze des Protokolls | `methods.ts:180`: `session.execute` nimmt unbekannte Felder | „cannot say where a command comes from“ scheitert |
| 5. Ein `WorkFolder` | `project-files.ts`: `await isFree` entfernt | „does not wait for a watch that has not begun …“ scheitert |
| 6. Punkt 7 | `act` ohne die Reihe | „no comparison sees a part of them …“ scheitert |
| 7. `remember` scheitert | Zeile ins Protokoll entfernt | „writes into the log that nothing could be remembered …“ scheitert |
| 8. Antwort auf veraltete Rückfrage | Vergleich des Hashs entfernt | „is asked again if the chosen file has changed …“ scheitert |
| 9. Zweites Lesen nach Beginn der Überwachung | `#askToRun('everything')` entfernt | viele Tests scheitern |
| 10. Hinweis liest nur betroffene Ordner | bei jedem Hinweis alles lesen | **kein Test scheitert** (S3) |
| 11. Gedächtnis nach abgelehntem Befehl | Gedächtnis trotzdem speichern | **kein Test scheitert** (S2) |
| 12. Zehnmal je Sekunde | Drossel entfernt | zwei Tests scheitern |
| 13. Während des Verlegens | Ablehnung bei `projects.create` entfernt | „meanwhile nobody changes the projects …“ scheitert |
| 14. Punkt 5 | Fehlertext ins Protokoll | `no-computer-paths.test.ts` scheitert |
| 15. Aufgenommene Kandidatin gilt als abgelehnt | `afterRegistering` entfernt | „a file that is added for itself is out of the question“ scheitert |
| 16. `files.read` ohne Protokollzeile | Zeile je Aufruf schreiben | **kein Test scheitert** (H1) |

Nach jeder Probe zurückgesetzt; das Arbeitsverzeichnis ist sauber auf `a24f92a`.

## 4. Befunde

Keiner der Stufe **muss**.

**S1 (sollte): Der Ersatz-Dienst ist bei Rückfragen ungetestet und weicht vom echten ab.** `packages/testing/src/stand-in-files.ts:269` (`ask`), `:601-620` (`resolve`). Die gemeinsame Testreihe (`service-files-contract.ts`, 22 Fälle, alle vier Dienste bestehen dieselben Erwartungen) enthält keinen Fall mit `files.resolve` oder `unclear`; die Rückfragen prüft nur `host/src/project-files.test.ts:621-753`, also nur den echten Dienst. Eigener Versuch: Rückfrage der Art `replaced` mit der Datei am Platz, Antwort `none`. Der Ersatz meldet danach `missing: []`, und die Datei steht nicht unter `unregistered`; nach `06-speicher.md`, „Die Rückfrage“, fehlt das Artefakt dann und die Datei steht als nicht aufgenommen da. AP7a baut die Rückfrage gegen diesen Ersatz. Vorschlag: zwei bis vier Fälle in die gemeinsame Reihe (Datei wählen, „None of these“ mit Datei am Platz, Zwilling, veraltete Antwort) und den Ersatz angleichen.

**S2 (sollte): Kein Test für „scheitert der Befehl, wird das neue Gedächtnis nicht gespeichert“** (Auftrag, Punkt 1). `packages/host/src/project-files.ts:202-207`. Der Code ist richtig; Gegenprobe 11 bleibt in allen 22 Testdateien von `host` grün. Vorschlag: ein Test, der das Eintragen scheitern lässt und zeigt, dass der Index bleibt und der nächste Lauf dasselbe findet.

**S3 (sollte): Kein Test für „ein Hinweis führt zu einem Lesen nur der betroffenen Ordner“** (Auftrag, Punkt 1). `packages/host/src/project-files.ts:287-289` und `:313`. Gegenprobe 10 bleibt grün, auch der Messtest merkte es nicht. Vorschlag: im Test mitzählen, mit welchen Ordnern `read` gerufen wird.

**S4 (sollte): Die Erklärung für den Mac-Test ist gestützt, aber nicht bewiesen.**
- Belegt: Im Lauf auf `3b5a586` erfuhr der Dienst 32 s lang nichts vom Löschen (Job 164855363485: „It never came so … missing: []“). Die Bibliothek lässt weg, was in einem Bündel angelegt und gelöscht wird (`@parcel/watcher`, `src/Event.hh:64`; ein Bündel dauert 50 bis 500 ms, `src/Debounce.hh:9-10`).
- Nicht belegt: der genaue Hergang am Mac. Auf Linux ließ es sich nicht nachstellen: zehn Versuche auf echter Platte (über `files.add` aufgenommen, nach 0 bis 2.500 ms außerhalb gelöscht), jedes Mal nach 63 bis 95 ms bemerkt. Offen bleibt, warum am Mac auch der neu angelegte Ordner keinen Hinweis gab.
- Die Änderung (`d11befd`, `service-files-contract.ts:177-191`, `:419-439`, `:467-474`, `:714-718`): Die Erwartungen sind dieselben, kein Fall entfiel; drei Tests legen die Datei jetzt vor dem Öffnen hin und nehmen sie mit `files.register` auf. Damit prüft auf echter Platte kein Test mehr „allein im Ordner aufgenommen, sofort außerhalb gelöscht“. „Aufgenommen, später außerhalb umbenannt“ bleibt belegt (`no-computer-paths.test.ts:66-67`, auf allen drei Systemen grün). Einen Fehler des Dienstes verdeckt die Änderung nach dem, was Linux zeigt, nicht.
- Der neue Test (`project-files.test.ts:158-180`) stellt die Grenze mit einer Überwachung nach, die nichts meldet, und scheitert ohne das Lesen bei der Rückkehr ins Fenster (Gegenprobe 2). Andere Tests auf echter Platte mit derselben Folge („moves files …“ Zeile 615, „deletes into the trash …“ Zeile 662) bekommen ihren Hinweis über eine zweite Datei im selben Ordner; auf `a24f92a` am Mac grün.
- Vorschlag: den Satz in die Architektur (L-99); dazu ein Test auf echter Platte, der die Breite der Grenze festhält (nach einer Sekunde Pause wird das Löschen ohne Rückkehr ins Fenster bemerkt), spätestens mit AP9 am Mac.

**Hinweise** (die Leitung entscheidet, ob etwas davon in ein Folgepaket geht):

- **H1:** `files.read` schreibt keine Zeile ins Protokoll (`host.ts:467`), aber kein Test hält es fest (Gegenprobe 16).
- **H2:** Scheitert `remember` beim Schließen, steht es nicht im Protokoll (`project-files.ts:335`, Ergebnis ungeprüft). In jedem Lauf davor steht es.
- **H3:** Die Drossel lässt auch den letzten Stand weg (`throttle.ts:9-14`; `file-adding.ts:201`, `projects-place.ts:122`): Ein Balken kann unter 100 % enden, bis die Antwort kommt. Für AP7b.
- **H4:** `files.add` prüft `placement.folder` nicht vorab gegen die Pfadregeln (`adding.ts:14`; `files.move` tut es, `file-actions.ts:160`). Abgelehnt wird trotzdem, vom Adapter oder vom Befehl, teils erst nach dem Kopieren und mit dem Namen der Datei im Satz. Nichts entsteht außerhalb des Projekts (Versuch mit sieben Ordnern).
- **H5:** `no-computer-paths.test.ts:123` lässt unter Windows den Teil „Projektordner weg“ aus. Das ist die einzige Bedingung je System in den neuen Tests; kein `.skip`.
- **H6, für das Nachtragen der Architektur:** `FileStatus.problem.message` ist ein Verweis auf einen Text, `06-speicher.md:336` sagt `string`; `files.add` kennt den Grund `already-there` (`protocol/src/files.ts:97`), und `replaced` nennt auch Artefakte, die ihre Datei zurückbekommen haben (`:90`).
- **H7:** Die Messzeile „200 Schritte“ misst die Maschine, nicht den Weg durch den Dienst (`e2e/files-service-speed.test.ts:191-251`).

**Geprüft und in Ordnung:**

- **Architektur.** Der Dienst trägt nur über Befehle ein (`project-session.ts:148-164`). Der Dienst setzt keinen Pfad des Rechners zusammen; der Windows-Fehler des ersten Laufs lag in `imaginary-disk.ts`. `apps/desktop/src` ist unverändert; keine Regel gelockert, kein `eslint-disable`, keine neue Abhängigkeit.
- **Geschützte Dateien.** `build.ts`: nur umgestellt und ergänzt, die Kennungen davor bleiben. `check.ts`: eine Regel strenger (`https://` allein), `checkFiles` neu, nichts entfernt. `selftest.ts`: sechs Regeln dazu, keine weg. `tangara.ts` und `README.md`: nur ergänzt. `files.ts`: erzeugt alle neun Dateien selbst, keine fremde.
- **Bestellte Änderungen.** L-95 bis L-97, L-99 (alle vier Stellen aus zwei Listen, wie in `host/src/modules.ts`) und L-100 (nur Zeile 49) wie freigegeben.
- **Geänderte bestehende Tests.** Die sechs bekannten wie beschrieben. Dazu nur Zahlen des Beispielprojekts (60 → 70, 110 → 121, 10 → 11 Dateien) in `core/src/model/sample-projects.test.ts`, `store/src/files-on-disk.test.ts`, `testing/src/service-contract.ts`, `store-contract.ts`, `host/src/sample-project.test.ts`. `host/src/acceptance.test.ts` baut jetzt mit Dateien auf echter Platte, `e2e/acceptance.test.ts` und `testing/src/stand-in-service.test.ts` vergleichen ohne Dateien (Plan), `e2e/projects-service.test.ts` nimmt `RETRY_AFTER_MS` aus `host`. `testing/src/memory-files.test.ts`: eine Hilfe ausgelagert, drei Fälle dazu. In keiner Datei entfiel ein Fall (Namen vorher und nachher verglichen).

## 5. Nicht geprüft

- **Bericht und Messwerte des Bau-Agenten:** lagen nicht vor. Die Zahlen oben stammen aus den Protokollen des Laufs, nicht aus einer Datei im Zweig.
- **Volle Läufe** (`pnpm test`, `pnpm test:app`, `app:build`, `app:self-test`): nicht gefahren, so bestellt. Die Tests unter `apps/desktop/e2e/` kenne ich nur aus dem Lauf bei GitHub.
- **Mac und Windows:** nur über den Lauf bei GitHub und am Code; der Hergang am Mac (S4) ist nicht nachgestellt.
- **Nicht Zeile für Zeile gelesen:** `testing/src/stand-in-files.ts` (667 Zeilen; die Rückfrage darin gelesen und ausprobiert), die Änderungen in `testing/src/memory-files.ts` (über die Vertragsfälle gedeckt), `store/src/usual-folder.test.ts`.
- **Wortlaut der neuen Sätze** gegen `docs/design.md`: nicht verglichen. Sie stehen alle in `packages/texts` (`errors.ts`, `projects-place.ts`), je Grund aus `MoveProblem` einer.
- Meine Läufe liefen mit Node 22.24.0; `.node-version` nennt 22.23.5.

Eigene Skripte und Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap06a-review/` (`probe.sh`, `zz-review*.test.ts`, `g*.log`, `e*.log`, die Protokolle der Läufe).

## Nachprüfung des Berichts

Stand 02.01.2027, 04:32 UTC. Geprüft: `ap06a-bericht.md` und `ap06a-messwerte.md` in `b21956c` (gegenüber `a24f92a` nur diese zwei Dateien).

**Urteil: Der Bericht stimmt.** Jede Zahl, die ich nachrechnen konnte, ist richtig; kein Befund der Stufe „muss“. Vier Befunde „sollte“ betreffen den Satz zur Grenze der Überwachung, den Beleg zum Mac, die Sätze zum Nachtragen und die Form der neuen Texte.

**Nachgerechnet und richtig:**
- Alle 21 Rohzeilen der Messwerte stehen wörtlich in den Protokollen des Laufs 53243522847 (Linux, Windows, Mac); die Tabellen nennen deren Mediane.
- Testzahlen: 7.799, 7.769 und 7.788 sowie 426, 426 und 432; am Rechner der Sitzung 203 Dateien mit 7.799 Tests und 34 mit 426.
- Schlussläufe: 295 s, 1.269 s und 1.262 s ab 03:36:38, 03:41:41 und 04:02:50 (aus `/tmp/platform-full-runs.jsonl`). `a24f92a` ist von 03:35:24, die Läufe liefen also auf diesem Stand.
- Frühere Läufe: Windows auf `328eaaa` mit 42 von 7.704 rot; Mac auf `3b5a586` mit einem von 7.784; auf `d11befd` alle drei nur an `graph-actions.test.ts` rot, der Mac-Test bestand dort. Die Windows-Werte von `3b5a586` (321,9, 403,0 und 3,4 ms) stehen so im Protokoll.
- Am Code: 17 Aufrufe `files.*` und vier `app.*`; 17 und 5 Tests zum Verlegen; drei von vier Fällen mit Vergleich gegen einen frischen Abzug; „36 bis 114 ms“ für ein Lesen mehr. Die 13 und 22 aufgelisteten Sätze sind die aus `packages/texts`.
- Seine Gegenproben M06, M11, M13 und M16 habe ich unabhängig mit derselben Zahl gescheiterter Tests gesehen; bei M02 sind es bei mir 12 statt 9, weil bei ihm die echte Platte nicht mitlief.

**N1 (sollte): Satz 3 für `06-speicher.md` (Grenze der Überwachung) nennt die Breite zu eng.**
- Der Hergang und die drei Wege, auf denen es auffällt, stimmen mit dem Code überein: nächster Hinweis (`artifacts/src/project-watch.ts`, `findChanged`), nächste Dateiaktion, Fenster nach vorn.
- „(50 ms Ruhe)“ stimmt für die Bibliothek (`Debounce.hh:9`), erklärt den roten Lauf aber nicht: Nach der eigenen Tabelle des Berichts (Bündel von 200 ms, Löschen nach 200 ms: 0 von 40) wäre der alte Test so nie gescheitert; die Zeitspur braucht 1 s. Der Satz sollte sagen, dass die Breite davon abhängt, wie spät das System meldet.
- Der Halbsatz zu Linux stimmt für einen neuen Ordner (`project-watch.ts:145-158`), ist aber nicht der einzige Grund: In einem vorhandenen Ordner wurde das Löschen bei mir ebenfalls 14 von 14 Mal bemerkt. Die Bibliothek meldet die erste Änderung eines Bündels sofort und allein (`Debounce.cc:75-83`).

**N2 (sollte): Der Beleg zum Mac zeigt einen möglichen Hergang, keinen Beweis; seine Rohdaten liegen nicht im Zweig.**
- Die Zeitspur zeigt dieselbe Meldung und denselben Zustand wie der rote Lauf und passt zu meinen Versuchen: mit der echten Bibliothek unter Linux 24 von 24 bemerkt, im Bericht 0 von 40 nicht gemeldet.
- Die erste Annahme der Nachstellung (ein neuer Ordner wird allein und sofort gemeldet) deckt die Bibliothek (`Debounce.cc:75-83`); damit ist meine offene Frage aus S4 beantwortet. Die zweite (ein Bündel von 1 s oder 200 ms) ist gesetzt und am Mac nicht gemessen; der Bericht sagt das in Abschnitt 8 selbst.
- Das Skript der Nachstellung und die Ausgaben der viermal 40 Versuche fehlen im Zweig, ebenso die Protokolle der 32 Gegenproben und der langen Zufallsläufe (595 s). Der Auftrag verlangt sie als Dateien im Zweig.

**N3 (sollte): Die Sätze zum Nachtragen sind unvollständig (mein H6).**
- Satz 1 (`problem.message` als Verweis auf einen Text) und Satz 2 (`files.cancel` neben der Reihe, `host/src/file-calls.ts:82-85`) stimmen mit dem Code überein.
- `replaced` und `already-there` stehen nur unter „Entscheidungen“, nicht bei den Sätzen für `02-befehle.md`. Es fehlen außerdem: `app.moveProjects` antwortet nach dem Abbruch mit `conflict`, und `files.register` lehnt eine Datei, die noch geschrieben wird, mit `conflict` ab (`host/src/file-actions.ts:86-89`).

**N4 (sollte): Die Sätze zum Verlegen folgen `docs/design.md` nur zum Teil.**
- Eingehalten: Sprache, Anführungszeichen, Apostroph, Name der Anwendung, kein „please“; je Grund aus `MoveProblem` ein Satz (zehn von zehn).
- Abschnitt 15.3 verlangt für eine Ablehnung ohne eigenen Text die Form „Can’t ‹Aktion›: ‹Grund›.“ Keiner der elf Ablehnungssätze zum Verlegen hat sie; es sind Gründe ohne die Aktion („A project is open. Close it first.“). Ob sie so unter der Zeile „Projects folder“ stehen sollen, entscheidet die Leitung mit AP7b.
- Abschnitt 17.1, Regel 7, verlangt ein oder zwei Sätze; fünf haben drei (`projects-changed`, `copy-incomplete`, `disk-failed`, beide `old-folders-kept`). Regel 9: „drive“ und „disk“ stehen nebeneinander.

**Hinweise:**
- **Geänderte bestehende Dateien (Abschnitt 10):** Gegen meine Liste fehlen `packages/protocol/src/message-cases.ts` (Hilfe von `messages.test.ts`, 227 Zeilen dazu, keine geändert) und `packages/testing/package.json` (zwei Einstiege). Sonst vollständig.
- **Freigaben:** L-95, L-96, L-97, L-99 und L-100 stehen richtig dabei. Fünf Zeilen berufen sich auf Nachrichten der Leitung („3a“, „3b“, „Antwort zu `3b5a586`“), die ich nicht einsehen kann; es sind die Dateien, die mein erster Auftrag als freigegeben nannte.
- **Für die Nachbarn:** Es fehlt für AP7a, dass der Ersatz-Dienst eine Rückfrage nur über `filesOf(…).ask(…)` bekommt und dabei vom echten abweicht (S1), und für AP7b, dass der letzte Stand des Fortschritts entfallen kann (H3). Nachgesehen und richtig: `ServiceClient.on` (`packages/ui/src/service-client.ts:19`), der veraltete Kommentar in `module-models.ts`, `checkForChanges` am Fenster (`apps/desktop/src/service/index.ts:30`).
- **„Bei allen 32 scheiterte mindestens einer“** gilt für diese 32. Meine drei unbemerkten Stellen (S2, S3, H1) stehen weder in seiner Liste noch unter „Nicht geprüft“.
- **Sechste Stelle des Ersatzes** (Zeit einer Kopie): mit Test, aber nur am Ersatz, nicht als Fall gegen beide.
- **Nicht nachprüfbar:** die Zeiten von `pnpm check`, die Uhrzeiten der Gegenproben, die „zwölf Befunde“ der Musterseite (sie passen zu den Daten: elf Verknüpfungen `has-file` und `artifacts.jsonl`).

## Entscheidung der Leitung (02.01.2027, L-101 und L-102)

**Zur ersten Prüfung (L-101):** Korrekturrunde 1, klein: S1 bis S4 und die Hinweise H1 bis H5 werden behoben (`ap06a-auftrag.md`, „Korrektur, Runde 1“, K1 bis K9). S1 wiegt am schwersten: AP7a baut die Rückfrage gegen den Ersatz-Dienst, und der muss sich dabei verhalten wie der echte. H6 trägt die Leitung beim Nachtragen der Architektur ein. H7 bleibt: Die Grenze von 10 ms gilt für einen Befehl der Maschine (`05-teststrategie.md`, Abschnitt 6), dort ist sie gemessen.

**Zur Nachprüfung des Berichts (L-102):** dieselbe Runde, drei Punkte dazu (K10 bis K12). N1: Den Satz zur Grenze der Überwachung schreibt die Leitung selbst in die Architektur, ohne feste Breite („hängt davon ab, wie spät das System meldet“); K4 zeigt auf drei Systemen, dass eine Sekunde reicht. N2: Die Rohdaten kommen in den Zweig (K10); der Hergang am Mac bleibt als „gestützt, nicht bewiesen“ stehen. N3 und die Hinweise: Der Bericht wird ergänzt (K11). N4: Die neuen Sätze werden an `docs/design.md`, 15.3 und 17.1, angeglichen (K12); das ist Anwenden der Regel, kein neuer Wert.
