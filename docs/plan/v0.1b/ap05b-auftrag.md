# Auftrag AP5b Speicherort und Schreiben

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/05b-speicherort` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap05b-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur; der Abschnitt „Korrektur, Runde 1“ steht am Ende und gilt) |

## 1. Ziel

Die Projekte liegen in einem versteckten Ordner im Datenverzeichnis der Anwendung. Kommt ein Programm des Nutzers damit nicht zurecht, soll er die Projekte in einen sichtbaren Ordner legen können. Dieses Paket baut das im Speicher (`store`): Der Ort der Projekte ist eine Einstellung, und der Speicher kann alle Projekte an einen neuen Ort bringen, ohne dass dabei etwas verloren gehen kann. Dazu kommt eine offene Stelle aus v0.1a: Das Schreiben unter Windows soll schneller werden, ohne einen Schritt wegzulassen, der gegen Stromausfall sichert.

Dieses Paket baut zur Probe zugleich mit AP3 (Entscheidung Nr. 90 des Nutzers). Es berührt keine Datei, die AP3 berührt.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt AP5b und Abschnitt 4 („Die Probe mit zweien“)
3. `docs/architecture/06-speicher.md`, Abschnitt 1 ganz (vor allem „Der Ort der Projekte ist ab v0.1b einstellbar“), Abschnitt 4 (atomar über mehrere Dateien), Abschnitt 7 und die „Nachträge aus AP5“
4. `docs/architecture/05-teststrategie.md`, Abschnitt 6: die Zeile „Betroffene Dateien nach einem Befehl schreiben“ und der Absatz „Schreiben unter Windows“
5. `docs/plan/v0.1a/zeitgrenzen.md` und `docs/plan/v0.1a/ap12-messwerte.md`: was beim Schreiben auf Linux, Mac und Windows gemessen wurde
6. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (Importgrenzen; `store` kennt weder Electron noch den Dienst)

Bei Bedarf:

- `docs/plan/v0.1a/ap05-bericht.md`: wie der Speicher gebaut wurde und warum jeder Schritt beim Schreiben da ist
- `docs/plan/v0.1a/status-am-ende.md`, Entscheidungen L-50 und L-51

## 3. Umfang

Enthalten: der Inhalt von AP5b im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Der Ort als Einstellung.** `settings.json` im Datenverzeichnis bekommt `projectsFolder` (ein Pfad des Rechners). Fehlt die Angabe, gilt wie bisher `<Datenverzeichnis>/projects`. Alles, was der Speicher über Projekte tut (auflisten, anlegen, öffnen, entfernen), geht von diesem Ort aus. Sicherungskopien, Protokoll und Einstellungen bleiben im Datenverzeichnis. Zeigt die Einstellung auf einen Ordner, den es nicht gibt (etwa ein abgezogenes Laufwerk), ist die Liste der Projekte leer, und der Speicher meldet das als eigenes Problem; er legt den Ordner nicht still neu an und fällt nicht still auf den alten Ort zurück.
2. **Verlegen.** Eine Funktion des Speichers bringt alles unter `projects/` an einen neuen Ort, nach `06-speicher.md`, Abschnitt 1:
   - Sie lehnt ab, wenn ein Projekt geöffnet ist, wenn das Ziel nicht leer ist, im alten Ort liegt oder ihn umschließt, oder wenn es sich nicht beschreiben lässt.
   - Sie kopiert jeden Ordner unter `projects/` vollständig, auch Projekte, die aus der Liste genommen oder nicht zu öffnen sind, mit den Änderungszeiten der Dateien. Sperrdateien (`local/lock`) und liegengebliebene Hilfsdateien (`*.next`, `pending.json` nur zusammen mit dem, was dazugehört) behandelt sie so, dass am neuen Ort derselbe Stand gilt wie am alten; begründe im Bericht, wie.
   - Sie prüft danach Zahl und Größe der Dateien je Projekt, und für die Datendateien unter `.platform/` den Inhalt.
   - Erst dann schreibt sie die Einstellung, atomar.
   - Sie meldet den Fortschritt (Dateien und Bytes, erledigt und gesamt) über eine Rückfrage, die der Aufrufer mitgibt, und fragt denselben Aufrufer, ob abgebrochen werden soll.
   - **Sie löscht nichts.** Ihr Ergebnis nennt die Ordner, die danach in den Papierkorb gehören: nach dem Gelingen die alten Projektordner, nach einem Scheitern oder Abbruch die begonnenen Kopien. In den Papierkorb legt sie der Dienst über die Schale (AP6a und AP6b); der Speicher kennt keinen Papierkorb. Gelingt der Papierkorb später nicht, bleibt der alte Ordner liegen; das schadet nicht, weil die Einstellung schon auf den neuen zeigt.
   - Bricht der Rechner mitten im Verlegen ab, gilt beim nächsten Start der alte Ort (die Einstellung ist noch die alte), und am Ziel liegen Reste. Ein erneutes Verlegen dorthin scheitert an „Ziel nicht leer“; das ist gewollt, die Anwendung räumt fremde Ordner nicht selbst auf.
3. **Am Port.** Der Port des Projektspeichers in `core/ports` bekommt, was der Dienst dafür braucht: den Ort erfragen (für `app.projectsFolder`) und das Verlegen. Der Speicher im Arbeitsspeicher (`testing`) kann beides; die Vertragstests des Ports (T5) laufen gegen beide.
4. **Schreiben unter Windows** (L-50). Heute zwingt der Speicher die neuen Dateien eines Schreibvorgangs nacheinander auf die Platte. Zwinge sie gleichzeitig, wo das System es erlaubt, ohne einen Schritt aus `06-speicher.md`, Abschnitt 4, wegzulassen oder umzustellen: Nach jedem Abbruch gilt weiter der alte oder der neue Stand aller Dateien. Miss vorher und nachher. Hält Windows danach 100 ms, ändert die leitende Sitzung die Grenze in `05-teststrategie.md`; hält es sie nicht, bleibt 200 ms, mit deinen Messwerten als Begründung. Du änderst die Grenze nicht selbst.

Nicht enthalten, auch wenn es naheliegt:

- **Die Aufrufe** `app.projectsFolder`, `app.moveProjects`, `app.cancelMove` und das Ereignis `app.moveProgress` in `protocol` und `host` (AP6a), der Dialog des Systems und der Papierkorb (AP6b), die Zeile in den Einstellungen (AP7).
- **Arbeitsdateien** unter `files/`: Für dieses Paket sind sie gewöhnliche Dateien eines Projektordners, die mitkopiert werden. Kein Hashen, kein Abgleich, kein Paket `artifacts`.
- Das Startargument `--user-data-dir` und `apps/desktop/src/main/data-folder.ts`: bleiben, wie sie sind.
- Die Zeitgrenzen in `05-teststrategie.md` und in `apps/desktop/e2e/time-limits.ts`.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/store/**` | alles andere | `packages/core/src/ports/project-store.ts` und `index.ts`: nur die Ergänzungen aus Abschnitt 3, Punkt 3 |
| `packages/testing/src/memory-store.ts`, `store-contract.ts`, `memory-disk.ts`, `failing-disk.ts`, `interrupted-disk.ts`, `measure-store.ts` und ihre Tests | | `packages/host/**`: nur, wenn der Dienst ohne eine Anpassung nicht mehr übersetzt (ein geänderter Port); dann die kleinste Anpassung, mit Grund im Bericht |
| `docs/plan/v0.1b/ap05b-bericht.md`, `docs/plan/v0.1b/ap05b-messwerte.md` (Rohdaten) | | |

AP3 baut zur selben Zeit in `packages/ui/src/graph/`, `packages/modules/architecture/src/ui/` und `docs/design/tokens/`. Du fasst dort nichts an. `pnpm-lock.yaml` ändert sich in diesem Paket nicht.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `packages/store/src/data-folder.ts` | Wo das Datenverzeichnis je System liegt | AP5 von v0.1a |
| `packages/store/src/settings.ts` | `settings.json` lesen und atomar schreiben; bisher nur die Liste der aus der Liste genommenen Projekte | AP5 |
| `packages/store/src/projects.ts`, `project-store.ts` | Projekte auflisten, anlegen, öffnen, entfernen; nennt dem Dienst den Ordner für den Papierkorb (`projects.remove`) | AP5, AP6a |
| `packages/store/src/atomic-write.ts`, `model-files.ts`, `disk.ts`, `node-disk.ts` | Das Schreiben in vier Schritten mit Vormerkung; die Platte hinter einer eigenen Schnittstelle (`Disk`), auf der `syncFile` und das Zwingen der Ordner liegen | AP5 |
| `packages/store/src/lock.ts` | Die Sperre je Projekt (`local/lock`) | AP5 |
| `packages/testing/src/memory-disk.ts`, `failing-disk.ts`, `interrupted-disk.ts` | Eine Platte im Arbeitsspeicher; eine, die an gewählter Stelle scheitert; eine, die an jeder Stelle abbricht (Stromausfall) | AP5 |
| `packages/testing/src/store-contract.ts`, `memory-store.ts` | Die Vertragstests des Ports und der Speicher im Arbeitsspeicher | AP5 |
| `packages/store/src/interruption.test.ts`, `pending-write.test.ts`, `write-failures.test.ts` | Belegen, dass nach jedem Abbruch der alte oder der neue Stand gilt; sie müssen unverändert bestehen | AP5 |
| `packages/testing/src/measure-store.ts`, `packages/store/src/measure.test.ts` | Die Messung „Schreiben nach einem Befehl“ | AP12 |

Seit AP1 dieser Stufe laufen `pnpm test` und `pnpm test:app` über eine Sperre: Auf dem Rechner läuft nur ein voller Lauf zugleich. Während dieses Pakets baut AP3 daneben; dein voller Lauf wartet, wenn seiner läuft. Nenne im Bericht je vollem Lauf: Beginn, Wartezeit an der Sperre, Dauer. Starte volle Läufe im Hintergrund und mit genug Zeit: Das Warten zählt mit (bis zu 60 Minuten), und ein Aufruf im Vordergrund endet nach höchstens 10 Minuten. Endet ein Lauf mit „NOT RUN“ (Ausgang 75), ist er nicht gelaufen: wiederholen, nicht als bestanden melden. Wie lange du gewartet hast, steht in `/tmp/platform-full-runs.jsonl`.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Schreibst du einen neuen Test mit Zeitgrenze, nimmt er `limitHere` und `speedOf` (`apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`) und vergleicht mit `startComparison()` (Rechnen, Schreiben) oder `compareDrawing(app)` (Zeichnen), nie im Prozess oder Fenster der Anwendung; beide schließt er vor der Anwendung. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert (`usual`) wird geändert; scheitert eine Messung, die du nicht verursacht hast, meldest du sie mit ihren Werten.

Aus AP2 dieser Stufe (31.12.2026), für die Probe mit zweien: `pnpm check` und ein Bau laufen ohne Sperre. Fährt der andere Bau-Agent sie gerade, kann ein einzelner Test in `pnpm test` in die allgemeine Grenze von 5 s laufen (einmal gesehen: 5,3 s statt 0,5 bis 0,8 s). Das ist Überlast, kein Fehler im Code: Wiederhole den Lauf und nenne im Bericht Uhrzeit, Test und Dauer; keine Grenze wird deshalb geändert. Fahre `pnpm test:app` am Ende zweimal ganz: Ein Test, der vom Zeitpunkt abhängt, zeigt sich nicht in jedem Lauf. Scheitert ein Test nur manchmal, wiederhole ihn allein, auf deinem Stand und auf der Basis, bevor du etwas änderst, und nenne die Zahlen.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP5b, Punkte 1 bis 4. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 (Verlegen):** auf echter Platte, auf allen drei Systemen (T4), mit einem Projekt, das Arbeitsdateien unter `files/` hat, darunter eine mit Umlaut im Namen und eine in einem tiefen Ordner. Danach: Die Liste der Projekte ist dieselbe; jedes Projekt öffnet; die Änderungszeiten der Dateien sind gleich; das Ergebnis nennt genau die alten Ordner.
- **Punkt 2 (Scheitern und Abbruch):** mit der Platte, die an gewählter Stelle scheitert, für jede Stelle des Kopierens und des Prüfens: Die Einstellung ist unverändert, am alten Ort fehlt nichts, das Ergebnis nennt die begonnenen Kopien. Dasselbe für den Abbruch durch den Aufrufer. Mit der Platte, die abbricht (Stromausfall), an jeder Stelle: Beim nächsten Start gilt genau ein Ort, und alle Projekte sind dort vollständig.
- **Punkt 3 (Ablehnen):** je Grund ein Test, auch: Ziel ist der alte Ort selbst; Ziel unterscheidet sich vom alten Ort nur in der Schreibweise (Mac, Windows).
- **Punkt 4 (Windows):** Rohdaten in `ap05b-messwerte.md`: die Messung vor und nach deiner Änderung, mindestens zehn Läufe je Stand. Auf dem Rechner der Sitzung (Linux) zeigst du, dass sich dort nichts verschlechtert; die Werte von Windows kommen aus dem Lauf bei GitHub mit dem Etikett `voll`, den die leitende Sitzung anstößt. Die Tests zum Abbruch (`interruption.test.ts`, `pending-write.test.ts`) bestehen unverändert; du änderst sie nicht.
- **Der Ordner, den es nicht gibt:** ein Test für die leere Liste mit dem eigenen Problem.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Der Speicher löscht beim Verlegen nichts und kennt keinen Papierkorb; er nennt, was in den Papierkorb gehört (Abschnitt 3, Punkt 2).
- Kein Pfad des Rechners steht in einem Protokoll oder in einer Fehlermeldung, die den Dienst verlässt (`CLAUDE.md`, Abschnitt 9; `04-code-aufbau.md`, Abschnitt 3). Ein Problem beim Verlegen nennt seine Art, nicht den Ordner.
- Eine Zeitgrenze wird nie nach einem roten Lauf angehoben, ohne dass ein Prüf-Agent die neue Grenze gegen Messwerte gelesen hat (`docs/arbeitsweise/README.md`, Abschnitt 16).

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Das gleichzeitige Zwingen lässt sich nicht bauen, ohne die Reihenfolge der Schritte aus `06-speicher.md`, Abschnitt 4, zu ändern. Dann lässt du das Schreiben, wie es ist, und meldest mit Messwerten, was möglich wäre.
- Ein voller Testlauf scheitert an einer Zeitgrenze, während AP3 daneben baut. Dann meldest du es sofort mit Uhrzeit (`date -u`) und der Ausgabe; das ist ein Zeichen für die Probe mit zweien, kein Fehler deines Pakets.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (01.01.2027)

Die Prüfung auf `4f58e89` hat ergeben: **nicht bestanden** (`docs/plan/v0.1b/ap05b-pruefung.md` im Zweig `stufe-v0.1b`; lies den Bericht ganz, auch die Antworten a bis h). Die Architektur ist eingehalten, 21 von 22 Gegenproben wurden bemerkt, kein Schritt des atomaren Schreibens entfällt. Zwei Befunde der Stufe „muss“, vier der Stufe „sollte“. Die Eingangskontrolle der Leitung ist bestanden (alle fünf Prüfbefehle sauber); bei GitHub sind Linux und Mac auf `4f58e89` grün, Windows lief beim Schreiben dieses Auftrags noch.

Du arbeitest im selben Zweig `ap/v0.1b/05b-speicherort` weiter, ab `4f58e89`. Jede Behebung beginnt mit einem Test, der den Fehler zeigt und vorher scheitert.

### Was zu tun ist

| Nr. | Befund der Prüfung | Was verlangt ist |
| --- | --- | --- |
| K1 | 1 (muss): `move.ts:342-347`, `:116-119` | Lässt sich der Ordner direkt über dem Ziel nicht auf die Platte zwingen, nennt das Ergebnis **nichts** für den Papierkorb, wie beim Datenverzeichnis. Mit Test: Zwingen scheitert, danach Stromausfall an jeder Stelle; in keinem Zustand liegen die Projekte nur noch in `forTrash`. Sieh nach, ob es ein zweites Zwingen gibt, dessen Scheitern heute hingenommen wird und nach dem trotzdem etwas für den Papierkorb genannt wird |
| K2 | 2 (muss): `move.test.ts:284-286` | Der Test hält die letzte Abbruch-Frage vor dem Umstellen fest: Ohne sie scheitert er (Gegenprobe des Prüfberichts, Zeile 7 der Tabelle) |
| K3 | 3: `move.ts:307`, `move.test.ts:518-525`, `testing/memory-disk.ts:70` | Der letzte Blick auf den alten Ort vergleicht Zeiten nur für Dateien und Verknüpfungen, nicht für Ordner: Legt das System während des Verlegens `.DS_Store`, `desktop.ini`, `Thumbs.db` oder `._…` ab, scheitert das Verlegen nicht. Mit einem Test auf echter Platte. Die Platte im Arbeitsspeicher meldet für Ordner eine Zeit, die sich ändert, wenn ein Eintrag dazukommt oder verschwindet, damit der Test dort etwas zeigt. Was sich wirklich geändert hat (eine Datei des Nutzers, ein neuer Ordner mit Inhalt), lässt das Verlegen weiter scheitern |
| K4 | 4: `move.ts:205-207`, `project-store.ts:311-333`, `:354-356` | `restoreBackup` und `locate` laufen in derselben Reihe wie `create` und `setListed`; keines kann zwischen den letzten Blick und das Umstellen fallen. Mit Test (der Prüf-Agent hat es nachgestellt: „old place restored: true, new place restored: false, old place in forTrash: true“) |
| K5 | 5 und Antwort b: `node-disk.ts:71` | **Entscheidung der Leitung (L-76): `touch` entfällt.** Die Zeit einer Kopie setzt nur Node (`fs.utimes`); kein fremdes Programm im Weg des Kopierens. Grund: Nach der Messung des Prüf-Agenten kostet der Aufruf gut 2 ms je Datei (1.000 kleine Dateien: 2,58 s statt 0,47 s), einmal neu hashen dagegen 0,17 s für dieselben Dateien; ein Programm aus dem `PATH` kann fehlen oder hängen; den Weg „Zeit passt nicht, neu hashen“ braucht AP5a ohnehin. Die Leitung ändert dafür `06-speicher.md`, Abschnitt 1 (die Zeiten bleiben so genau, wie Node sie setzt; nach dem Verlegen wird einmal neu gehasht). Dein Test zu den Zeiten prüft dann, was das hält: gleich bis auf das, was Node nicht setzen kann; nenne im Bericht die größte Abweichung, die du auf Linux siehst, und nimm eine Schranke, die auf Mac und Windows ebenso gilt (unter Windows kopiert das System die Zeit mit) |
| K6 | Antwort g (2): `move.ts:84` | Die Namen der begonnenen Kopien werden in NFC verglichen, damit sie auch auf einem Laufwerk genannt werden, das Umlaute zerlegt. Mit Test (nachgestellt) |
| K7 | Abschnitt 5 des Prüfberichts | Im Bericht: Rohdaten zu „Median 43,2, größter Wert 45,0“ (`service-speed`) und die Liste deiner zwölf Gegenproben in `ap05b-messwerte.md`, oder die Aussage streichen. Abschnitt 6 des Berichts nennt alles, was in `06-speicher.md` nachzutragen ist (es fehlen: das Sperren aller Projekte, `projects-changed`, Verknüpfungen, das Anlegen bei fehlendem Ordner) |

### Nicht in dieser Runde (die Leitung trägt es in die Aufträge von AP6a und AP6b)

- Befund 6 (zwei laufende Anwendungen schreiben `settings.json`; eine unlesbare `settings.json`): AP6b prüft, nur eine laufende Anwendung zuzulassen; bis dahin steht es unter „Was offen bleibt“.
- Der Dienst lehnt Anlegen, Aus-der-Liste-Nehmen und das Einspielen einer Sicherung ab, solange verlegt wird (AP6a).
- Ist der gewählte Ordner für immer weg: eine eigene Handlung „wieder den üblichen Ordner nehmen“ (AP6a, AP7).
- Unter Windows braucht eine Verknüpfung auf eine Datei ein Sonderrecht; fehlt es, scheitert das Verlegen mit `disk-failed`: nenne es im Bericht unter „Für die Nachbarn“.

### Dateien

Wie in Abschnitt 4. `packages/core/src/ports/**` änderst du in dieser Runde nur, wenn K1 bis K6 es verlangen; dann sagst du es im Bericht.

### Am Ende

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` einmal ganz, volle Läufe im Hintergrund (AP3 baut noch daneben); Dauern und Wartezeiten in den Bericht.
- Der Bericht bekommt einen Abschnitt „Runde 1“: je K-Nummer der Test, der vorher scheiterte, und was geändert ist. Die Zeile „Runde“ im Kopf wird 1, „Geprüfter Commit“ der neue.
- Lade in einem Zug hoch, wenn du fertig bist (am Pull Request Nr. 23 startet jeder Upload einen vollen Lauf auf drei Systemen); nach 45 Minuten spätestens den Zwischenstand.
- Abschlussmeldung: höchstens 12 Zeilen.

