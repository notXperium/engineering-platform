# Auftrag AP6a Dienst und Protokoll für Dateien

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/06a-dienst` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP4b, AP5a und AP5b sind dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap06a-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Geschrieben von der leitenden Sitzung am 01.01.2027 und abgeglichen mit dem, was AP4b und AP5a gebaut haben (Stand 02.01.2027). Bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Der Dienst führt den Abgleich, hält den Dateizustand und spricht mit dem Fenster über Dateien, ohne dass das Fenster mehr darf als bisher. Danach kann alles, was die Oberfläche für Dateien braucht (AP7, AP8), über das Protokoll geschehen; die Oberfläche selbst baust du nicht. `apps/desktop` bleibt in diesem Arbeitspaket unverändert und grün: Der Port für Arbeitsdateien und die neuen Aufgaben der Schale sind freiwillige Angaben beim Start des Dienstes, und ohne sie läuft kein Dateidienst.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP6a
3. `docs/architecture/README.md`, „Was v0.1b genau gefasst hat“
4. `docs/architecture/02-befehle.md`: Abschnitt 2 („Interne Befehle“), 5 und 6 (Nachtragung; seit dem 01.01.2027 genauer gefasst), 7 („Resources“), 8 ganz, vor allem „Aufrufe für Dateien (v0.1b)“, „Ereignisse für Dateien (v0.1b)“ und „Regeln“
5. `docs/architecture/06-speicher.md`, Abschnitt 8 ganz (die Regeln des Abgleichs sind am 01.01.2027 aus AP4b genauer gefasst, L-85), dazu Abschnitt 1 mit „Nachträge aus AP5b von v0.1b“ und Abschnitt 5 (Änderung der Datendateien von außen)
6. `docs/architecture/04-code-aufbau.md`: Abschnitt 3 (was `host` einbinden darf), Abschnitt 4 mit „Dateien und die Schale“, Abschnitt 8 (Fehler und Diagnose)
7. `docs/architecture/01-datenschema.md`, Abschnitt 10 (`local/files-index.json`, das Gedächtnis)
8. `docs/architecture/05-teststrategie.md`: Abschnitt 2 (T5, T6), 3 (die Gesetze mit „v0.1b“), 4 („Arbeitsdateien des Beispielprojekts“), 5 (was über die Oberfläche und was über das Protokoll nachgebaut wird), 6 (Grenzen)
9. `docs/handmodell/README.md`: die zehn Dateien und Verweise des Beispielprojekts
10. Die Berichte der Pakete, auf denen du aufbaust, je der Abschnitt „Für die Nachbarn“: `ap04a-bericht.md`, `ap04b-bericht.md`, `ap05a-bericht.md`, `ap05b-bericht.md`

## 3. Umfang

Enthalten: der Inhalt von AP6a im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Der Dateidienst in `host`** mit einer eigenen Reihe je Projekt: lesen lassen (Port), vergleichen (`reconcile` aus dem Einstieg `model` von `resources`), eintragen (Befehle), melden (Ereignisse). Alles, was er an einem Projekt tut, läuft nacheinander; `projects.open` antwortet sofort und wartet nie auf den Abgleich. Ein Hinweis der Dateiüberwachung führt zu einem Lesen nur der betroffenen Ordner. **Ein Lauf** geht so (`ap04b-bericht.md`, „Für die Nachbarn“): `remembered`, `read`, `reconcile(knownFiles(graph), files, memory)`, die Nachtragung ausführen, und erst **danach** `remember(result.memory)`; scheitert der Befehl, wird das neue Gedächtnis nicht gespeichert. Mehrere Befehle eines Laufs gehen als ein `batch`, ein einzelner allein, damit sein Text stimmt. Beim Schließen des Projekts `forgetDeleted`, nach dem Aufnehmen `afterRegistering`. Was der Adapter je Datei liefert (`fileId`, `first`, `from`, `twin`), reichst du unverändert an `reconcile` weiter. Beim Öffnen eines Projekts liest der Dienst sofort, startet die Überwachung und liest, sobald sie begonnen hat, noch einmal: Was zwischen dem ersten Lesen und dem Beginn der Überwachung geschieht, bemerkte sonst niemand, und auf ihren Start darf der erste Abgleich nicht warten (aus AP5a: Unter Windows ist die Überwachung erst scharf, wenn ihr Start zurückgekehrt ist; der Adapter wartet darauf, am Mac rund 70 ms, auf einem Laufwerk, das nichts meldet, bis zu 10 s, dann gilt sie als nicht möglich).
2. **Herkunft und Erlaubnis.** `artifact.relink` und `artifact.updateFromDisk` führt der Dienst nur als Nachtragung aus (Herkunft `external`, mit der Erlaubnis für interne Befehle), nie mit der Herkunft `user`; ein Test hält das fest (L-84). `artifact.register` läuft mit `user` und ist ein Undo-Schritt, zusammen mit den Verknüpfungen desselben `batch`. Das Fenster kann weiterhin weder einen internen Befehl noch eine Herkunft mitgeben.
3. **Die Aufrufe und Ereignisse** aus `02-befehle.md`, Abschnitt 8, in `protocol` und `host`, mit den Tabellen und dem Test, der Tabellen und Code vergleicht. Der Ersatz-Dienst der Oberflächen-Tests (`testing`) kann sie ebenfalls, damit AP7 und AP8 dagegen bauen können.
4. **Rückfragen.** Eine Rückfrage führt höchstens fünf Kandidatinnen. „None of these“ lehnt alle möglichen Kandidatinnen ab, auch nicht gezeigte; abgelehnt ist die Datei, nicht ihr Pfad (L-87), das Gedächtnis führt sie in jedem Lauf nach. Eine offene Rückfrage bleibt nach den Regeln vom 01.01.2027 (L-85, L-87, L-89). Eine Antwort gilt für den Stand des letzten Laufs: Vor dem Eintragen vergleichst du noch einmal und prüfst, dass die gewählte Datei noch denselben Hash hat; sonst lehnt der Aufruf ab, und das Fenster bekommt den neuen Dateizustand. Ein Pfad aus dem Fenster meint die Datei in `result.files[].path`. Gleicher Name am Ziel: Der Aufruf sagt es, und das Fenster wählt ersetzen, abbrechen oder beide behalten (Entscheidung Nr. 95).
5. **Die Befunde zu Dateien** stehen in `session.findings`, aus der reinen Funktion des Moduls über den Dateizustand.
6. **Die Schnittstelle `Shell`** des Dienstes bekommt die neuen Aufgaben (eine Datei in den Papierkorb, öffnen, Adresse öffnen, Pfad kopieren, Dateien wählen, gezogene Dateien abholen), in den Tests als Ersatz. Gebaut werden sie in AP6b.
7. **Das Beispielprojekt** bekommt seine zehn Dateien und Verweise (`docs/handmodell/README.md`: selbst erzeugt, klein, keine Datei der Vorlage). Der Ablauf über das Protokoll (T6) legt sie an und vergleicht; das Prüfwerkzeug rechnet Größe und Hash nach. Dabei gleichst du das Prüfwerkzeug an den Befehl an: `https://` allein, ohne etwas dahinter, ist keine Adresse (L-84).
8. **Kein Pfad des Rechners** in einer Nachricht an das Fenster (außer `app.projectsFolder`), im Protokoll des Dienstes oder in der Diagnosedatei.
9. **Übernommen aus AP5b** (`06-speicher.md`, „Nachträge aus AP5b“; `docs/STATUS.md`, „Was offen bleibt“): Während des Verlegens der Projekte lehnt der Dienst Anlegen, das Ändern der Liste und das Einspielen einer Sicherung ab oder reiht sie ein; das Ergebnis des Verlegens sagt dem Fenster, ob die alten Ordner geblieben sind und warum; es gibt einen Aufruf, mit dem wieder der übliche Ordner gilt, wenn der gewählte für immer weg ist. Die Sätze dazu (je Grund aus `MoveProblem` einer) kommen nach `packages/texts`, gebildet nach `docs/design.md`, 15.3 und 17.1; du listest sie im Bericht zum Ansehen auf.
10. **Übernommen aus AP2:** Der Test „asks before changes are lost … (P12)“ in `apps/desktop/e2e/projects-service.test.ts` trägt zwei Annahmen über `RETRY_AFTER_MS` als eigene Zahlen. Er nimmt sie aus `packages/host`, oder ein Test in `host` hält die Annahmen fest.
11. **Übernommen aus AP4a (L-84):** eine Messzeile für eine Nachtragung bei vollen Stapeln (200 Schritte, die alle die Datei halten), gehalten gegen die Grenze eines Befehls (10 ms; `05-teststrategie.md`, Abschnitt 6).
12. **Übernommen aus AP5a** (`ap05a-bericht.md`, Abschnitt 6 und 8; `ap05a-pruefung.md`, Befunde 7 und 8), als Erstes:
    - **Der Ersatz im Arbeitsspeicher wird an den Adapter angeglichen,** an den fünf Stellen, an denen er sich anders verhält (ein neuer Name aus der Ausnahmeliste ist nicht möglich; `inTheWay` nennt den Namen, wie er dort liegt; ein Ordner in anderer Großschreibung wird benutzt und gibt dem Pfad seinen Namen; ein Ordner mit Zwilling in anderer Normalform; eine Überwachung, die nach dem Lesen beginnt, meldet auch, was davor unfertig war). Der Adapter hat an allen fünf Stellen recht. Je Stelle kommt ein Fall in die Testreihe des Ports (`files-contract.ts`), der gegen beide läuft; das ist die eine erlaubte Ergänzung an ihren Erwartungen.
    - **Der Pfad nach einer eigenen Dateiaktion:** `move` nennt den entstandenen Pfad nicht, und der Adapter benutzt einen vorhandenen Ordner in anderer Großschreibung. Der Dienst trägt deshalb nie den verlangten Pfad ein, sondern liest nach jeder eigenen Dateiaktion und nimmt den Pfad, den das Lesen zeigt. Reicht das nicht, hältst du an und meldest es (dann gäbe der Port die Pfade zurück).
    - **Eine bestellte Änderung im Paket `artifacts`** (letzte Nachprüfung von AP5a, 02.01.2027), in einem eigenen Commit: In `packages/artifacts/src/node-disk.ts` vergleicht das Lesen die Nummer der geöffneten Datei mit der am Platz, damit es keiner Verknüpfung folgt. Dazu kommt der Vergleich des Laufwerks (`dev`): Zeigt eine Verknüpfung auf ein anderes Laufwerk und trägt das Ziel zufällig dieselbe Nummer, würde es sonst gelesen. Mit einem Test, der ohne den Vergleich scheitert. Sonst änderst du an `packages/artifacts` nichts.
    - **Scheitert `remember`,** schreibt der Dienst es ins Protokoll (ohne Pfad des Rechners): Der Adapter liest und schreibt den Index nicht, wenn `.platform` oder `local` kein echter Ordner ist, und sonst erführe niemand davon.
    - **Je Projekt ist nur ein `WorkFolder` geöffnet:** Das erste Lesen eines zweiten löschte die laufenden Hilfsdateien des ersten. Der Dienst stellt das sicher; ein Test hält es fest.

Nicht enthalten:

- **Die Schale in `apps/desktop`** (Papierkorb, Öffnen, Token für gezogene Dateien, das Verpacken der Dateiüberwachung): AP6b.
- **Oberfläche:** AP7 und AP8. Der Vergleich des Abnahme-Tests an der Oberfläche lässt Dateien, Verweise und `has-file` aus, bis sie dort angelegt werden.
- **Alles mit GitHub:** v0.1c.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/host/**`, `packages/protocol/**` | `packages/core/**`, `packages/modules/**`, `packages/artifacts/**` (außer der einen bestellten Änderung aus Punkt 12), `packages/store/**` und `packages/core/src/ports/project-store.ts` (außer `useUsualFolder` für Punkt 9, in einem eigenen Commit; L-96) | `packages/texts/**`: nur die Sätze aus Punkt 9 und Texte zu Ablehnungen der neuen Aufrufe |
| `packages/testing/**` (der Ersatz-Dienst, der Ersatz für die Schale, Hilfen für T6) | `packages/ui/**`, `apps/desktop/src/**` | `tools/handmodell-check/**`: die Daten des Beispielprojekts und Punkt 7. Der Ordner ist geschützt; die Leitung setzt am Pull Request das Etikett `regeln` |
| `docs/handmodell/**` (die zehn Dateien unter `projekt/files/`, die Datendateien, die Beschreibung) | `docs/architecture/**`, `docs/design.md`, `tools/checks/**`, `tools/dev/**`, `.github/**` | `apps/desktop/e2e/`: der Vergleich mit dem Beispielprojekt, der Test aus Punkt 10, neue Messtests; sonst nichts |
| `docs/plan/v0.1b/ap06a-bericht.md`, `ap06a-messwerte.md` | | `pnpm-lock.yaml`, `package.json` der berührten Pakete: nur Verweise im Arbeitsbereich |

Verlangt etwas eine Änderung an einer anderen geschützten Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/modules/resources/src/model/` | `reconcile`, der Dateizustand und die Befunde daraus, die Antworten auf Rückfragen, Pfadregeln, Standardordner je Dateiname | AP4a, AP4b |
| `packages/modules/resources/src/engine/` | Die fünf Befehle, drei davon intern | AP4a |
| `packages/core/src/ports/work-files.ts`, `packages/testing/src/memory-files.ts`, `imaginary-disk.ts`, `files-contract.ts`, `computer-paths.ts` | Der Port für Arbeitsdateien, sein Ersatz im Arbeitsspeicher mit einer gedachten Platte, die Testreihe, die Suche nach Pfaden des Rechners in allem, was zurückkommt (für deinen Abnahmepunkt 5 brauchbar) | AP4b |
| `packages/artifacts/` | Der echte Adapter auf der Platte, mit Index und Dateiüberwachung: `createWorkFiles()` gibt den Port; für Tests nimmt es eine andere Platte, eine andere Uhr und eine andere Überwachung. Die gebaute Anwendung lädt das Paket erst mit AP6b; du bindest es in Tests des Dienstes und in Messtests ein | AP5a |
| `packages/store/` | Der Ort der Projekte und das Verlegen (`projectsFolder()`, `moveProjects`, `MoveProblem`) | AP5b |
| `packages/host/src/project-session.ts`, `modules.ts` | Die Sitzung eines Projekts mit ihrer Reihe; das Modul `resources` ist angemeldet; `session.execute` gibt weder Herkunft noch Erlaubnis | v0.1a, AP4a |
| `apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`, `service-speed.test.ts` | Messtests des Dienstes mit Eichung | v0.1a, AP1 |

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6): `limitHere`, `speedOf`, `startComparison()`. Keine Grenze und kein üblicher Wert wird geändert.

Aus den Paketen davor (Stand 01.01.2027):

- **Der Adapter, wie er ist** (`ap05a-bericht.md`, Abschnitte 6, 8 und 10): `remember` immer nach `read`, sonst wird jedes Mal neu gehasht. Nach `move` und `createFile` kann der Pfad die Großschreibung eines vorhandenen Ordners tragen. `isRunning` nach jedem Hinweis neu fragen; meldet ein Laufwerk nichts, dauert der Start der Überwachung bis zu 10 s, und dann läuft keine. Beim Schließen `close()`; ein laufendes Kopieren und ein laufendes Hashen enden dann mit `not-open`. Fehlt der ganze Projektordner (Laufwerk weg), scheitert das Lesen, statt „alles fehlt“ zu melden: Der Dienst trägt dann nichts ein und sagt es dem Fenster. Unter Windows verhält sich manches anders als unter Linux (ein Ordner ersetzt beim Umbenennen eine Datei; Lesen folgt einer Verknüpfung; die Überwachung ist beim Start noch nicht scharf): Der Adapter fängt das ab, aber deine Tests auf echter Platte müssen auf allen drei Systemen laufen, nicht nur auf Linux.
- **Vor jedem Upload `pnpm check`.** Läuft bei GitHub gerade ein Lauf, dessen Ergebnis du brauchst, wartest du sein Ende ab: Ein neuer Upload bricht ihn ab.
- **Drei Systeme.** Abnahmepunkt 3 verlangt die echte Platte auf Linux, macOS und Windows. Melde der Leitung deinen ersten hochgeladenen Zwischenstand, sobald der Ablauf über das Protokoll mit dem Ersatz besteht; sie legt den Pull Request dann an, und jeder weitere Upload läuft auf allen drei Systemen (rund 35 Minuten). Plane zwei bis drei Uploads ein.
- **Tests, die auf ein Ereignis warten,** warten nie eine feste Zeit, sondern mit großzügiger Obergrenze, bis das Erwartete da ist. Ein Test, der davon abhängt, wer zuerst kommt (der Dienst oder der Test), ist falsch gebaut; AP2 und AP3 haben je einen solchen gefunden.
- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner; ein einzelner Test kann dann in die allgemeine Grenze von 5 s laufen. Das ist Überlast: Lauf wiederholen, im Bericht nennen, keine Grenze ändern. Ein eigener Test, der im vollen Lauf nahe an 5 s kommt, ist zu groß gebaut.
- Starte volle Läufe im Hintergrund und mit genug Zeit; an der Sperre wird gewartet. Fahre `pnpm test:app` am Ende zweimal ganz.
- Bei langen eigenen Läufen (Zufallstests mit vielen Folgen, Messreihen) höchstens zwei Prozesse zugleich; sie laufen außerhalb der Sperre und haben am 01.01. zwei volle Läufe eines anderen scheitern lassen. Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.
- Tests des Dienstes hängen nicht an der echten Zeit: Der Ersatz für die Arbeitsdateien hat eine Uhr, die im Test stillsteht (`stopTime()`, `settle()`); die Wartezeiten des Dienstes (150 ms, 1 s) bekommt er von außen.
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap06a/`. Alles, worauf sich eine Zahl des Berichts stützt, liegt am Ende als Datei im Zweig. Jede Uhrzeit aus `date -u`.
- Der Bericht nennt jede geänderte bestehende Datei unter den Tests und ihren Hilfen, auch in `packages/testing`, und jede Datei außerhalb von Abschnitt 4.
- Bestehende Tests änderst du nur, wo der Plan es erlaubt (der Vergleich mit dem Beispielprojekt; Tests, die die Zahl seiner Objekte fest nennen) oder nach einer Freigabe der Leitung. Rückfragen: kurz, mit Vorschlag; bau inzwischen weiter, was nicht davon abhängt.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP6a, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 2 (Ereignis):** nach jedem Ereignis stimmt das Modell im Fenster mit einem frischen Abzug überein; dazu ein Zufallstest über Folgen aus Änderungen außerhalb, Aufrufen und Undo, der nie einen Unterschied findet.
- **Punkt 3 (echte Platte):** auf allen drei Systemen bei GitHub; nenne die Messwerte je System.
- **Punkt 4 (Papierkorb):** Der Ersatz für den Papierkorb zählt; nach jedem Löschen liegt die Datei dort, und kein Weg im Dienst löscht endgültig (ein Test sucht im Code des Dienstes nach den Aufrufen, die das könnten).
- **Punkt 5 (keine Pfade):** Der Test geht alle Nachrichten, das Protokoll des Dienstes und die Diagnosedatei eines ganzen Ablaufs durch und sucht den Ordner des Projekts und den Ordner des Nutzers als Text.
- **Punkt 7 (nacheinander):** ein Test, in dem ein Hinweis der Überwachung mitten in `files.add` eintrifft; der Abgleich danach sieht entweder die ganze Datei oder keine.
- **Undo und Dateien** (`06-speicher.md`, „Undo und Dateien“): Undo ändert nie eine Datei auf der Platte; nach Undo des Aufnehmens steht die Datei als „Not added“ da, nach Undo des Löschens als „Missing“, bis sie zurückgelegt ist. Je ein Test über das Protokoll.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Die Architektur für Dateien ist am 28.12.2026 genau gefasst und zweimal gegengelesen, und am 01.01.2027 aus dem Bau von AP4a und AP4b an mehreren Stellen genauer gefasst (`docs/STATUS.md`, L-81, L-84, L-85, L-87, L-89, L-90). Weicht dein Code davon ab, weil etwas nicht geht, hältst du an und meldest es; du baust nicht daran vorbei.
- Eine neue Datei unter `files/` wird nicht von selbst aufgenommen (Entscheidung Nr. 94). Undo fasst Dateien nicht an (L-63). Ausführbare Dateien öffnet die Anwendung nie (L-65); die Prüfung dafür sitzt im Hauptprozess (AP6b), der Dienst reicht nur weiter.
- Nur eine laufende Anwendung je Rechner prüft AP6b (L-76); du setzt sie nicht voraus.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst, oder zwei Stellen der Dokumente widersprechen sich.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei außer dem genannten Ordner oder irgendeine neue Abhängigkeit.
- Der Port, `reconcile` oder ein Befehl aus den Paketen davor muss sich ändern, damit der Dienst gebaut werden kann.
- Ein Abnahmepunkt ist so nicht erfüllbar, auf einem der drei Systeme.
- Dir fehlt ein Text der Oberfläche, der weder in `docs/design.md` noch in diesem Auftrag steht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (02.01.2027, Entscheidung L-101)

Aus der Prüfung (`docs/plan/v0.1b/ap06a-pruefung.md` auf dem Zweig der Stufe; lies sie ganz): bestanden mit Auflagen, kein Befund „muss“. Die Leitung lässt diese neun Punkte beheben. Jeder beginnt mit einem Test, der heute scheitert (bei K2, K3, K5: der die Gegenprobe des Prüf-Agenten bemerkt). Sonst ändert sich nichts am Code.

| Nr. | Aus | Was |
| --- | --- | --- |
| K1 | S1 | **Rückfragen in der gemeinsamen Testreihe.** `service-files-contract.ts` bekommt Fälle mit `files.resolve`, die alle vier Dienste mit denselben Erwartungen bestehen: eine Datei wählen; „None of these“, während eine Datei am Platz liegt (danach fehlt das Artefakt, und die Datei steht als nicht aufgenommen da; `06-speicher.md`, „Die Rückfrage“); ein Zwilling; eine veraltete Antwort (die gewählte Datei hat sich geändert: abgelehnt, neuer Dateizustand). Der Ersatz-Dienst (`packages/testing/src/stand-in-files.ts`, `ask` und `resolve`) wird angeglichen; der echte Dienst hat recht. |
| K2 | S2 | Ein Test für „scheitert der Befehl, wird das neue Gedächtnis nicht gespeichert“ (`project-files.ts:202-207`): Der Index bleibt, der nächste Lauf findet dasselbe. |
| K3 | S3 | Ein Test für „ein Hinweis führt zu einem Lesen nur der betroffenen Ordner“ (`project-files.ts:287-289`, `:313`): Der Test zählt mit, mit welchen Ordnern gelesen wird. |
| K4 | S4 | **Die Breite der Grenze der Überwachung, auf echter Platte:** ein Fall in der Testreihe „on the disk of this computer“: eine Datei über `files.add` aufnehmen, eine Sekunde warten, sie außerhalb löschen; der Dienst meldet sie als fehlend, ohne dass das Fenster nach vorn kommt. Er läuft auf Linux, Mac und Windows bei GitHub. Scheitert er auf einem System, hältst du an und meldest es mit dem Protokoll; die Pause wird nicht ohne Rückfrage verlängert. |
| K5 | H1 | Ein Test hält fest, dass `files.read` keine Zeile je Aufruf ins Protokoll schreibt. |
| K6 | H2 | Scheitert `remember` beim Schließen, steht es im Protokoll wie in jedem Lauf davor (`project-files.ts:335`); mit Test. |
| K7 | H3 | Die Drossel liefert immer auch den letzten Stand (`throttle.ts`; `file-adding.ts:201`, `projects-place.ts:122`): Ein Fortschritt endet nie unter seinem Endwert; mit Test ohne Uhr. |
| K8 | H4 | `files.add` prüft `placement.folder` gegen die Pfadregeln, bevor etwas kopiert wird (wie `files.move`); die Ablehnung nennt den Ordner, nicht eine Datei; ein Test zeigt, dass nichts kopiert wurde. |
| K9 | H5 | `no-computer-paths.test.ts:123` lässt unter Windows den Teil „Projektordner weg“ aus: Er läuft dort auch, oder der Grund steht als Kommentar am Test und im Bericht (was Windows daran hindert), und ein anderer Test deckt den Teil unter Windows. |

Nicht zu tun: H6 (trägt die Leitung in die Architektur ein), H7 (bleibt).

Ablauf: Den Bericht und die Messwerte lädst du zuerst so hoch, wie sie sind (der Prüf-Agent prüft sie nach). Dann die Runde, je Punkt ein Commit; vor jedem Upload `pnpm check`; am Ende `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app`. Der Bericht bekommt einen Abschnitt „Korrektur, Runde 1“ mit einer Zeile je Punkt (Test, Commit, was sich am Code geändert hat). Rückfragen kurz, mit Vorschlag.

### Nachtrag zur Runde 1 (02.01.2027, Entscheidung L-102)

Aus der Nachprüfung deines Berichts (`ap06a-pruefung.md`, Abschnitt „Nachprüfung des Berichts“: Der Bericht stimmt; vier Befunde „sollte“). Drei Punkte kommen zur selben Runde dazu:

| Nr. | Aus | Was |
| --- | --- | --- |
| K10 | N2 | **Rohdaten in den Zweig:** das Skript der Nachstellung mit der verspäteten Überwachung und die Ausgaben der viermal 40 Versuche, die Protokolle der 32 Gegenproben und der langen Zufallsläufe, als Dateien neben `ap06a-messwerte.md` (ein Ordner `docs/plan/v0.1b/ap06a-messwerte/`). Jede Zahl des Berichts stützt sich auf eine Datei im Zweig. Was nicht mehr da ist, fährst du neu oder nennst es als „nicht mehr belegbar“. |
| K11 | N3, Hinweise | **Der Bericht wird vollständig:** unter den Sätzen zum Nachtragen auch `replaced` (nennt auch Artefakte, die ihre Datei zurückbekommen), `already-there`, `conflict` bei `app.moveProjects` nach dem Abbruch und bei `files.register` für eine unfertige Datei; in der Liste der geänderten Dateien auch `packages/protocol/src/message-cases.ts` und `packages/testing/package.json`; unter „Für die Nachbarn“ für AP7a, wie ein Test dem Ersatz-Dienst eine Rückfrage gibt, und für AP7b der letzte Stand des Fortschritts (nach K7); unter „Nicht geprüft“ die drei Stellen, die erst der Prüf-Agent fand. Die sechste Stelle des Ersatzes (Zeit einer Kopie) bekommt einen Fall in `files-contract.ts`, der gegen Ersatz und Adapter läuft. Satz 3 für die Architektur streichst du auf den Hergang zusammen; die Breite („50 ms“) nennst du nicht, die Leitung schreibt den Satz. |
| K12 | N4 | **Die 35 neuen Sätze** (`packages/texts/src/projects-place.ts`, `errors.ts`) gegen `docs/design.md`, 15.3 und 17.1: Eine Ablehnung hat die Form „Can’t ‹Aktion›: ‹Grund›.“, der Grund nennt, was der Nutzer tun kann (etwa „Can’t move the projects: a project is open. Close it first.“); ein oder zwei Sätze, nie drei (Regel 7); ein Wort je Sache (Regel 9: die bestehenden Texte sagen „disk“, also nicht daneben „drive“). Du gehst alle 35 durch und listest sie im Bericht neu auf, alt und neu nebeneinander. Die Tests, die Texte nennen, ziehst du nach. Passt eine Regel an einer Stelle nicht, meldest du es mit Vorschlag. |
