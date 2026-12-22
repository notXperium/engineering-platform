# Stand der Stufe v0.1a

Zuletzt geändert: 22.12.2026, 03:05 UTC. Zweig: `stufe-v0.1a`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`. Der Stand der Architektur-Sitzung (Stufe 0) steht in `docs/plan/stufe-0/abschluss.md`.

## Kurz

**3 von 13 Arbeitspaketen sind fertig.** Du hast dem Plan am 21.12.2026 zugestimmt. Fundament, Datenmodell und Befehle stehen. „Speicher“ ist in der Korrektur; „Module“ und „Protokoll“ werden gleichzeitig gebaut.

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| AP1 Fundament | Das leere Gerüst, die automatischen Tests, der Bau der Testversion | **fertig** (21.12.) |
| AP2 Kern: Modell | Das Datenmodell als Code | **fertig** (22.12.) |
| AP3 Kern: Befehle | Jede Änderung als Befehl, mit Rückgängig | **fertig** (22.12.) |
| AP5 Speicher | Das Projekt sicher auf der Platte | in Korrektur (Runde 1), wird zugleich geprüft |
| AP4 Module | Elemente, Schnittstellen, Anforderungen, Notizen als Befehle | gebaut, wird geprüft |
| AP6a Protokoll | Der Vertrag zwischen Fenster und Hintergrund | gebaut, wird geprüft |
| AP7 Fenster | Das Fenster mit seinen festen Zonen und die Liste der Projekte | wartet |
| AP6b Dienst | Die Anwendung läuft ohne Fenster | wartet |
| AP10 Systemgraph | Der Graph als Editor | wartet |
| AP9 Tabellen | Tabellen und Strukturbaum | wartet |
| AP8 Inspector | Angaben zum gewählten Objekt | wartet |
| AP11 Suche | Suche, Befehlspalette, Kontextmenü | wartet |
| AP12 Abnahme | Tests der ganzen Anwendung, Testversion, Prüfliste für dich | wartet |

**Skizzen:** Du hast am 21.12.2026 entschieden: Du bekommst eine Skizze nur noch, wenn etwas Neues darin steht, das du noch nicht freigegeben hast (Entscheidung Nr. 87). Für Fenster, Projektliste und Inspector gibt es nichts Neues zu entscheiden; drei Kleinigkeiten hat die Sitzung festgelegt und dir genannt.

**Wartet auf dich:** Die Testversion (noch leer, „Test version 3“) liegt bereit. Bitte einmal am Mac öffnen, wenn du magst auch am PC, und kurz Bescheid sagen. Das hält nichts auf.

**Geld bei GitHub im Dezember:** 0 US-Dollar. Das Repository ist öffentlich; dann kosten die automatischen Läufe nichts (deine Entscheidung Nr. 72). In einem privaten Repository hätten die bisherigen 84 Läufe 7,91 US-Dollar gekostet.

**Unterbrechungen:** keine. Das Gespräch wurde einmal zusammengefasst; der Stand stand danach wieder vor der Sitzung.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (3 von 13 Zeilen). Auswertung fällig vor der Abnahme.

<!-- ENDE KURZTEIL -->

## Nächster Schritt

1. **AP4, Stand 22.12., 03:05 UTC:** fertig gemeldet um 03:01 UTC (Commit `82cf1f0`, Code `f697ff7`; Bau-Agent 400.800 Tokens, 27,2 Minuten). Eingangskontrolle bestanden: `pnpm check` sauber (35,3 s), `pnpm test` sauber (1.210 Tests, dazu 24 und 52; 128,6 s, mit einem Bau-Agenten, einem Prüf-Agenten und der Kontrolle der Leitung für AP6a daneben); 49 Dateien im erlaubten Bereich; geschützte Dateien: `.dependency-cruiser.mjs` und `tools/checks/imports.test.ts` mit den zwei erlaubten, strengeren Regeln (von der Leitung gelesen: nur ergänzt, nichts gelockert; L-19); kein anderer bestehender Test geändert. Etikett `voll` gesetzt, Prüf-Agent gestartet. Offen im Paket: die Texte zu `error.store.*` (kommen nach AP5), drei Texte zu Schlüsseln aus `host.ts` (inzwischen von AP6a ersetzt durch vier neue Schlüssel), beides in der Korrekturrunde. Entscheidungen des Bau-Agenten: `links` bei `element.delete` zählt die Verknüpfungen der gelöschten Elemente (64 beim Mainboard, wie im freigegebenen Design; 71 verschwinden, sieben davon mit den Schnittstellen); `note.create` nimmt eine freiwillige `id`; beides in `02-befehle.md`, Abschnitt 7, nachgetragen. Neue Sätze für Befunde, die im Design keinen eigenen Satz haben, stehen im Bericht, Abschnitt 5 (gebildet nach `docs/design.md`, 17.1).
   **Besetzung zurückgefahren (22.12., 03:05 UTC):** `pnpm test` dauerte bei der Eingangskontrolle von AP4 128,6 s; der letzte Lauf mit einem Bau-Agenten daneben dauerte 52,5 s (weniger Tests, 913 statt 1.210). Das ist Zeichen 2 aus `docs/arbeitsweise/README.md`, Abschnitt 7.1. Ab jetzt höchstens drei Bau-Agenten zugleich statt vier; wieder vier nach einem vollen Durchlauf eines Pakets ohne dieses Zeichen.
   **AP6a, Stand 22.12., 03:01 UTC:** fertig gemeldet um 02:59 UTC (Commit `9418383`, Code `b0e8954`; Bau-Agent 353.962 Tokens, 24,6 Minuten). Eingangskontrolle bestanden: `pnpm check` sauber (25,8 s), `pnpm test` sauber (2.313 Tests, dazu 24 und 52; 68,9 s, mit zwei Bau-Agenten daneben), `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sauber (10 Tests); 22 Dateien im erlaubten Bereich, dazu `packages/ui/src/mount-app.tsx` (von der Leitung erlaubt) und vier Zeilen im Lockfile; die Tests der vorläufigen Formen aus AP1 sind ersetzt, wie der Auftrag es verlangt (`methods.test.ts` ist in `messages.test.ts` aufgegangen). Etikett `voll` gesetzt, Prüf-Agent gestartet. Von der Leitung zu erledigen: `02-befehle.md`, Abschnitt 8, um die festgelegten Formen ergänzen (Bericht, Abschnitt 6); vor dem Auftrag für AP6b vier Lücken im Protokoll entscheiden (`session.reloaded` nennt nicht übernommene Schritte nicht; `session.snapshot` nennt Undo und Redo nicht; `projects.open` kann eine fehlgeschlagene Tageskopie nicht melden; `projects.create` bekommt die Namen der neun Phasen nicht mit); AP4 braucht vier weitere Texte (`error.not-found.method`, `error.not-found.session`, `error.conflict.outdated`, `error.internal.connection-closed`).
   **AP4 „Module“ und AP6a „Protokoll“ liefen zugleich an** (zwei Bau-Agenten, Opus, `high`), auf der Basis des Stufen-Zweigs mit AP3. Aufträge: `ap04-auftrag.md`, `ap06a-auftrag.md`. Dateien in dieser Welle: AP4 gehören `packages/extension-api`, die Kern-Seiten der Module, `packages/texts` und in `packages/host/src/` die Liste der Module mit ihren Tests; AP6a gehören `packages/protocol`, der Ersatz-Dienst in `packages/testing` und der Aufruf-Teil in `packages/ui`. Pull Requests: Nr. 7 (AP4, Etikett `regeln`) und Nr. 8 (AP6a), angelegt am 22.12. um 02:40 UTC; `voll` bekommen beide erst vor dem Zusammenführen. Die Benachrichtigungen über Läufe sind seit 02:40 UTC für alle offenen Pull Requests ausgeschaltet: Jeder Zwischenstand der Bau-Agenten weckte die Sitzung und erzeugte eine Meldung an den Nutzer ohne Inhalt. Die Bau-Agenten lesen ihre Läufe selbst; die Leitung fragt den Stand bei jeder Eingangskontrolle und vor jedem Zusammenführen bei GitHub ab. Meldet einer fertig: Eingangskontrolle, je ein neuer Prüf-Agent, Prüfbericht ablegen, Stichprobe, Korrektur, voller Lauf, zusammenführen. Danach AP7 (Fenster): Auftrag schreiben, sobald AP6a zusammengeführt ist.
   **AP5, Prüfbericht da (22.12., 02:02 UTC):** `ap05-pruefung.md`, Urteil „nicht bestanden“ (4 „muss“, 5 „sollte“, kein Verstoß gegen die Architektur; der Ablauf des atomaren Schreibens ist richtig; Prüf-Agent 249.624 Tokens, 21,7 Minuten). „Muss“: Lauf unter Windows rot (schon in Arbeit); kein Test merkt, ob die echte Platte wirklich zwingt; eine Änderung von außen kurz nach dem Umbenennen bleibt unbemerkt; `list()` kann als Ganzes scheitern. „Sollte“: `create` prüft die Dateinamen nicht und kann außerhalb des Projektordners schreiben (für die Leitung wie ein „muss“); `describeOn` kann still nirgends anmelden; die Platte im Arbeitsspeicher ist nicht gegen die echte geprüft; die Sperre hängt unter Linux an der Uhr; jede gescheiterte Migration legt eine weitere Kopie an. Alle neun werden behoben (`ap05-auftrag.md`, „Korrektur, Runde 1“). Die Leitung hat die Stellen der Befunde 2 bis 5 selbst im Code gelesen (`node-disk.ts`, `session.ts`, `disk.ts`, `project-store.ts`): stimmen. Der Bau-Agent hat die Liste um 02:02 UTC bekommen. Danach: Eingangskontrolle, Prüf-Agent `aeeef29ee9cfb7df8` fortsetzen, voller Lauf, zusammenführen (nach AP3 oder davor, je nachdem, was zuerst fertig ist; das zweite holt den Stufen-Zweig vorher in seinen Zweig). Dann den endgültigen Port und die Ergänzungen in `06-speicher.md` und `01-datenschema.md` nachtragen.
   **AP5, Lauf rot (22.12., 01:41 UTC):** Der volle Lauf auf dem letzten Commit `13a6f91` ist auf Windows gescheitert (Lauf 50946198444), obwohl sich gegenüber dem grünen `ff7930e` nur der Bericht geändert hat: Der Test „makes a daily copy the first time on a day, and keeps the last 14“ lief in die Zeitgrenze von 5 s, und danach scheiterte „does not restore what it does not know, nor a project that is open“ (`unknown-backup` statt `project-in-use`). Das ist eine nicht bestandene Schranke: Runde 1 für AP5. Der Bau-Agent `abead08a72ca7ee5f` wurde fortgesetzt (Ursache finden, nicht nur die Zeitgrenze anheben; Tests dürfen nicht voneinander abhängen). Der Prüf-Agent prüft währenddessen `13a6f91` weiter.
   **AP5, Stand 22.12., 01:39 UTC:** fertig gemeldet um 01:36 UTC (Commit `13a6f91`, Code `ff7930e`; Bau-Agent 526.766 Tokens, 70,8 Minuten). Eingangskontrolle bestanden: `pnpm check` sauber (18,4 s), `pnpm test` sauber (832 Tests, dazu 24 und 52; 60,4 s, während der Prüf-Agent von AP3 auf demselben Rechner arbeitet); 52 Dateien unter `packages/store`, `packages/core/src/ports`, `packages/testing`, dazu das Lockfile und die drei erlaubten Änderungen unter `tools/checks/` (von der Leitung selbst gelesen: die Probe liegt an einem anderen Ort, der Test überschreibt nie mehr eine vorhandene Datei, nichts gelockert); Bericht vollständig. Voller Lauf auf `ff7930e` laut Bericht auf allen drei Systemen grün. Prüf-Agent gestartet. Aus dem Bericht nachzutragen (Leitung, nach der Prüfung): der endgültige Port in `06-speicher.md`, Abschnitt 7; Abschnitt 4 (die Ordner der `.next`-Dateien müssen vor der Schreibvormerkung auf die Platte; Form von `pending.json`), Abschnitte 1, 5 und 6; `01-datenschema.md`, Abschnitt 10 (Inhalt von `lock`). Zeit: Öffnen hält 1 s überall (Windows 474 ms); Schreiben zweier Dateien unter Windows 155 ms bei einer Grenze von 100 ms, gemessen unter Last: für AP12 vorgemerkt.
   Davor: AP3 „Kern: Befehle“ und AP5 „Speicher“ laufen zugleich (zwei Bau-Agenten, Opus, `xhigh`), beide auf der Basis des Stufen-Zweigs mit AP2. Aufträge: `ap03-auftrag.md`, `ap05-auftrag.md`. In dieser Welle gehören `packages/core/src/engine/**` AP3 und `packages/core/src/ports/**`, `packages/testing/**`, `packages/store/**` AP5. Sobald ein Zweig hochgeladen ist: Pull Request in `stufe-v0.1a` anlegen und die Benachrichtigung einschalten; AP5 bekommt gleich das Etikett `voll` (Speichertests auf allen drei Systemen), AP3 erst vor dem Zusammenführen. Meldet einer fertig: Eingangskontrolle, je ein neuer Prüf-Agent, Prüfbericht ablegen, Stichprobe, Korrektur, voller Lauf, zusammenführen. Die Pakete gehen einzeln durch den vollen Lauf und das Zusammenführen; das zweite holt vorher den Stufen-Zweig mit dem ersten in seinen Zweig (Konflikte löst sein Bau-Agent).
2. Der Auftrag für AP4 liegt als Entwurf vor (`ap04-auftrag.md`, 22.12., 00:36 UTC); nach dem Zusammenführen von AP3 Abschnitt 5 ergänzen, „Entwurf“ streichen, Basis nennen. AP4 bekommt das Etikett `regeln` (eine Regel zu `extension-api`).
3. Die Hochrechnung der Dauer hat der Nutzer am 22.12. mit der Meldung zu AP2 bekommen: bei diesem Tempo rund 14 bis 17 Stunden reine Arbeitszeit für die übrigen elf Pakete; mit Pausen durch die Nutzungsgrenze eher zwei bis vier Tage. Grundlage: AP1 brauchte 2 Stunden 2 Minuten, AP2 1 Stunde 19 Minuten, jeweils vom Start bis zum Zusammenführen.
4. Zod: `core/model` gibt den Baustein `z` heraus (L-17); der Bau-Agent von AP3 hat den Auftrag dazu am 22.12. um 01:06 UTC bekommen. Die Aufträge für AP4 und AP6a nennen ihn. Der Auftrag für AP6a liegt als Entwurf vor (`ap06a-auftrag.md`, 22.12., 01:50 UTC); nach dem Zusammenführen von AP3 Abschnitt 5 ergänzen, „Entwurf“ streichen, Basis nennen. AP4 und AP6a starten dann zugleich.
5. Skizzen: Es gilt Entscheidung Nr. 87. Die Skizzen 1 bis 3 liegen in `docs/skizzen/v0.1a/` und sind die Vorlage für AP7 und AP8. Beim Schreiben der Aufträge für AP9, AP10 und AP11 den Bildschirm gegen `docs/design.md` und die Musterseiten prüfen; nur wenn etwas fehlt, eine Skizze anfertigen lassen und dem Nutzer das Neue zeigen.

**Vorgemerkt für spätere Aufträge (aus AP1):**

- AP5: Es gibt keine Ausnahme für übersprungene Tests. Ein Test, der nur auf einem System gilt (AP5, Punkt 7: Pfade über 260 Zeichen unter Windows), wird über eine benannte Hilfe in `packages/testing` nur dort angemeldet; der Prüf-Agent sieht im Protokoll des Laufs nach, dass er auf diesem System wirklich lief.
- AP6a: `ServiceError` und `TextRef` stehen vorläufig in `protocol`; sie gehören zu `CommandError` in `core`. Wirft eine Antwort im Dienst einen Fehler, gibt es noch keine Antwort `internal`.
- AP6b: `host` bleibt ohne `node:*`; Dateien, Zeitgeber, `console` und `process` kommen über `store` oder einen Zugang von `apps/desktop`. Was Hauptprozess und Dienst teilen und Node oder Electron braucht, kann nicht in `apps/desktop/src/shared` liegen (dort gilt die Fensterregel); ein neuer Ordner braucht einen Platz in `tsconfig/` und damit das Etikett `regeln`. Der Prüf-Agent prüft, dass `host` Zeit, Zufall und Netz nur über Zugänge nutzt (Befund C von AP1, nicht per Regel erzwungen).
- AP7: Die Inhaltsrichtlinie des Fensters erlaubt keine `<style>`-Blöcke zur Laufzeit und keine `data:`-Bilder; alle Rechte des Fensters sind gesperrt, auch das Schreiben in die Zwischenablage. Der Knopf „Navigation“ ist nach `docs/design.md`, 7.1, eingeschaltet dargestellt. `eslint-plugin-react-hooks` 7.1.1 (MIT, verträgt ESLint 10) vor dem Auftrag in `07-pakete.md` aufnehmen und AP7 erlauben; das braucht das Etikett `regeln`.
- AP8: Der Titel einer Anforderung wird im Abschnitt „Requirements“ gekürzt, weil rechts der Stand als Wort steht.
- Alle: Wer eine Datei der Schutzliste ändern muss, hält an und meldet es; die Leitung setzt dann das Etikett `regeln`. Die Liste steht in `tools/dev/protected-files.ts`.
- Vor AP12: Electron 46 prüfen (L-2); `appId` der Anwendung ist noch der Platzhalter `com.example.platform`.

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **zusammengeführt** am 21.12., 23:01 UTC (im Bau ab 20:59; zwei Korrekturrunden). Einzelheiten: `docs/plan/v0.1a/ap01-leitung.md` | `ap/v0.1a/01-fundament` | `05a38b1` (Code: `cac2822`) | Nr. 2, zusammengeführt | Bau: `a47ecdced74bc0803`; Prüfung: `a86ffd0c123d2a5fa` | Bau: Opus 5.6 (`claude-opus-5-6`), `high`; Prüfung: Fable 5.2, `high` | 2 | alle zehn erfüllt; 4, 6, 8 und 10 von der Leitung selbst gesehen | `1d348d3` |
| 2 | **zusammengeführt** am 22.12., 00:23 UTC (im Bau ab 21.12., 23:04; eine Korrekturrunde). Einzelheiten: `docs/plan/v0.1a/ap02-leitung.md` | `ap/v0.1a/02-kern-modell` | `c35ece3` | Nr. 4, zusammengeführt | Bau: `a98d4d1ad98af0847`; Prüfung: `a55ad96e3f62186b2` | Bau: Opus 5.6, `high`; Prüfung: Fable 5.2, `high` | 1 | alle sieben erfüllt | `eeb16eb` |
| 3 | **zusammengeführt** am 22.12., 02:30 UTC (im Bau ab 00:26; eine Korrekturrunde). Einzelheiten: `docs/plan/v0.1a/ap03-leitung.md` | `ap/v0.1a/03-kern-befehle` | `941ab82` | Nr. 5, zusammengeführt | Bau: `afd71253241b95152`; Prüfung: `ae14bfaa282705554` | Bau: Opus 5.6, `xhigh`; Prüfung: Fable 5.2, `high` | 1 | 1 bis 7 und 9 erfüllt (8 entfällt) | `766c753` |
| 4 | in Prüfung seit 22.12., 03:05 UTC (im Bau 02:34 bis 03:01 UTC) | `ap/v0.1a/04-module` (Basis `8d24360`) | `82cf1f0` (Code: `f697ff7`) | Nr. 7, Etiketten `regeln` und `voll` | Bau: `a95a628ef2f7c0bde`; Prüfung: `a12b4bbc36158ac59` | Bau: Opus 5.6, `high`; Prüfung: Fable, `high` | 0 | laut Bericht 1 bis 7 erfüllt; offen: Texte zu `error.store.*` (warten auf AP5) | – |
| 6a | in Prüfung seit 22.12., 03:01 UTC (im Bau 02:34 bis 02:59 UTC) | `ap/v0.1a/06a-protokoll` (Basis `8d24360`) | `9418383` (Code: `b0e8954`) | Nr. 8, Etikett `voll` seit 03:01 UTC | Bau: `ab20544cfbe8d7d70`; Prüfung: `a7378dbf1a0db1188` | Bau: Opus 5.6, `high`; Prüfung: Fable, `high` | 0 | laut Bericht A1 bis A3 erfüllt | – |
| 5 | in Korrektur (Runde 1) seit 22.12., 01:41 UTC; in Prüfung seit 01:39 UTC (im Bau 00:26 bis 01:36 UTC) | `ap/v0.1a/05-speicher` (Basis `bb56c22`) | `13a6f91` (Code: `ff7930e`) | Nr. 6, Etiketten `voll` und `regeln` | Bau: `abead08a72ca7ee5f`; Prüfung: `aeeef29ee9cfb7df8` | Bau: Opus 5.6, `xhigh`; Prüfung: Fable, `high` | 1 | Prüf-Agent: 2 bis 12 erfüllt, 1 nicht (Windows rot); 4 Befunde „muss“, 5 „sollte“ | – |
| 6b, 7 bis 12 | geplant | – | – | – | – | – | – | – | – |

## Skizzen

Seit dem 21.12.2026 gilt Entscheidung Nr. 87: Der Nutzer sieht eine Skizze nur noch, wenn ein Bildschirm etwas enthält, das über die freigegebenen Muster hinausgeht. Skizzen-Agent der Runde 1: Kennung `af4eeac3ce2a7abbf`, Zweig `ap/v0.1a/00-skizzen` (zusammengeführt bis `a840e51`).

| Nr. | Bildschirm | Für | Zustand |
| --- | --- | --- | --- |
| 1 | Fenster mit seinen festen Zonen | AP7 | liegt vor (`docs/skizzen/v0.1a/01-fenster`), von der Leitung geprüft, dem Nutzer am 21.12. gezeigt. Neu war nur L-9 |
| 2 | Projektliste, Dialog „Projekt anlegen“, Projekteinstellungen | AP7 | liegt vor (`02a`, `02b`, `02c`), von der Leitung geprüft. Neu war nur L-10. Dem Nutzer nicht einzeln gezeigt |
| 3 | Inspector | AP8 | liegt vor (`03-inspector`, Element „Enclosure“); das geänderte Bild hat die Leitung am 21.12. um 21:33 UTC angesehen, es passt zum Design. Für den Auftrag von AP8 merken: Der Titel einer Anforderung wird im Abschnitt „Requirements“ gekürzt, weil rechts der Stand als Wort steht. Neu war nur L-8. Dem Nutzer nicht einzeln gezeigt |
| 4 | Tabelle und Strukturbaum | AP9 | nur, wenn beim Auftrag für AP9 etwas auffällt, das die Muster nicht abdecken |
| 5 | Systemgraph | AP10 | ebenso, beim Auftrag für AP10 |
| 6 | Suche, Befehlspalette, Kontextmenü | AP11 | ebenso, beim Auftrag für AP11 |

## Offene Fragen an den Nutzer

Offen seit 21.12., 21:54 UTC (hält kein Arbeitspaket auf): Der Nutzer öffnet die Testversion (seit 22:34 UTC ist es `testversion-3` mit den Dateien `Platform-0.1.0-test.3-mac-arm64.zip` und `Platform-0.1.0-test.3-win-x64.exe`; die Testversion 1 ist damit gelöscht, das wurde ihm um 22:31 UTC gesagt) am Mac und, wenn er mag, am PC, und sagt, ob es geklappt hat (`docs/testversionen.md`, Abschnitte 2, 3 und 5). Gesagt wurde ihm: Das Programm heißt in dieser Fassung noch „platform“ mit kleinem p; das Fenster zeigt nur den Namen und vier Zeilen mit Versionen.

Zurückgezogen am 22.12., 01:06 UTC (gestellt um 00:27 UTC, vom Nutzer nicht beantwortet): die Frage, ob `protocol` Zod einbinden darf. Sie hat sich erledigt, ohne dass eine Regel geändert wird: Der freigegebene Plan verlangt für `protocol` ausdrücklich „importiert nur `core`“ (AP6, Punkt A3), und die Module haben dieselbe Lage. Der Kern gibt den Baustein deshalb selbst heraus (L-17). Dem Nutzer um 01:06 UTC so gesagt.

Mit AP4 zu entscheiden (Leitung, macht die Regel strenger, nicht lockerer): Die Einstiege `model` und `ui` von `extension-api` dürfen nur `core/model` einbinden.

Antworten des Nutzers in dieser Stufe, im Wortlaut:

- 21.12., 20:56 UTC, zum Plan: „Plan freigeben“.
- 21.12., 21:20 UTC, auf die Frage „Wie soll es mit den Skizzen weitergehen: A, B oder C?“ (A alle sechs wie geplant; B nur Neues zeigen, den Rest direkt nach den freigegebenen Mustern bauen; C keine Skizzen): „b“. Vorausgegangen war seine Frage „hat die design sitzung die designs nicht schon bearbeiete?“. Eingetragen im Konzept-Dokument als Entscheidung Nr. 87 (Revision 470).

## Abgleich zwischen Design und Architektur (aus `docs/design/STAND.md`, „Auffälligkeiten“)

Erledigt die Leitung in `docs/architecture/`, bevor das betroffene Arbeitspaket seinen Auftrag bekommt. Jede Änderung wird dem Nutzer kurz gemeldet.

| Nr. | Punkt | Vor | Stand |
| --- | --- | --- | --- |
| D-1 | Der Aufruf `projects.list` liefert „zuletzt geöffnet“, die Zahl der Objekte und die Zahl der Objekte je Sicherungskopie noch nicht (`02-befehle.md`, Abschnitt 8; `docs/design.md`, 7.7) | AP5, AP6a | erledigt am 21.12.: `02-befehle.md`, Abschnitt 8 („Angaben in `projects.list`“); `06-speicher.md`, Abschnitte 1, 2 und 7; `01-datenschema.md`, Abschnitt 10 (neue Datei `local/state.json`) |
| D-2 | Lesarten der Beziehungen in `01-datenschema.md`, Abschnitt 8, an die freigegebenen Texte angleichen (`docs/design.md`, 17.5) | AP4 | erledigt am 21.12.: „connects / interfaces“, „about / notes“ |
| D-3 | Befunde der Stufe: `03-module.md`, Abschnitt 2, nennt vier; das Design zeigt sechs (dazu „fehlerhaftes Feld“ und „Wurzelelement ersetzt“, beide Stufe „Problem“; `docs/design.md`, 15.4) | AP2, AP3 | erledigt am 21.12.: Tabelle der sieben Befunde mit Stufe in `03-module.md`, Abschnitt 2; `Finding` bekommt die freiwillige Angabe `source` (Datei und Zeile); Zeile „Prüfleiste“ im Plan ergänzt |
| D-4 | Spalte für eine Beziehung in der Tabelle braucht einen Feldpfad. Bleibt verschoben (`docs/design.md`, 20); in v0.1a nicht gebaut | – | verschoben |

## Entscheidungen der leitenden Sitzung in dieser Stufe

| Nr. | Datum | Entscheidung | Grund | Dem Nutzer gemeldet |
| --- | --- | --- | --- | --- |
| L-1 | 21.12. | Zweige der Arbeitspakete heißen `ap/v0.1a/NN-name`, die Skizzen liegen auf `ap/v0.1a/00-skizzen` | `docs/arbeitsweise/README.md`, Abschnitt 7.4 | ja, am 21.12. mit der Meldung zu AP1 |
| L-2 | 21.12. | Electron bleibt für AP1 bei 45.8.2. Version 46 ist noch Beta (geplant für den 05.01.2027); nachgezogen wird, sobald sie stabil ist, spätestens vor AP12 | `07-pakete.md`, Hinweis 2; npm-Registry am 21.12. | ja, am 21.12. mit der Meldung zu AP1 |
| L-3 | 21.12. | Das Repository ist öffentlich (bei GitHub abgefragt am 21.12.). Die Läufe kosten deshalb nichts. Der Verbrauch wird trotzdem aus den Laufzeiten gerechnet, zu den Preisen eines privaten Repositorys, und hier genannt. Die Meldung bei 9 US-Dollar gilt, sobald das Repository privat ist | Entscheidung Nr. 72; `05-teststrategie.md`, Abschnitt 7, Regel 6 | ja, mit dem Plan |
| L-4 | 21.12. | AP10 läuft auf dem Ausweichweg aus `docs/arbeitsweise/README.md`, Abschnitt 6, weil ein Manager-Agent hier keine Agenten starten kann (Probe K7). Welcher der Wege dort es wird, legt die Leitung kurz vor AP10 fest und meldet es; die Auswertung vermerkt es | Probe K7 | ja, mit dem Plan |
| L-5 | 21.12. | Die Agenten laufen mit den Modellen, die ihre Dateien nennen (`opus`, `fable`, `sonnet`). Die Sitzung nimmt dafür die neueste Fassung der Familie; beim Mess-Agenten ist das Sonnet 5.6 statt 5.5. Welche Fassung „opus“ ist, steht im Bericht von AP1. Die Agenten-Dateien bleiben unverändert (`.claude/` nur nach Rückfrage) | Probe K1; eine bestimmte Fassung lässt sich beim Start nicht wählen | ja, mit dem Plan |
| L-6 | 21.12. | Architektur an drei Stellen an das freigegebene Design angeglichen (D-1 bis D-3 oben). Dazu neu festgelegt: Ein doppeltes Kürzel ist ein Befund der Stufe „Warning“; der Zeitpunkt des letzten Öffnens liegt in `local/state.json`; die Zahl der Objekte in der Projektliste wird beim Auflisten gezählt, nie gespeichert | `docs/design/STAND.md`, Auffälligkeiten 4, 5 und 9. Leicht umkehrbar, nichts Verbindliches betroffen | ja, am 21.12. |
| L-7 | 21.12. | Testhilfen für Bausteine der Oberfläche in `07-pakete.md` aufgenommen: `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom` (alle MIT, 2026 veröffentlicht) | `04-code-aufbau.md`, Abschnitt 3, nennt Testing Library; in `07-pakete.md` fehlte der Eintrag | ja, am 21.12. |
| L-8 | 21.12. | Der Kopf des Inspectors (Symbol, Kennung, Titel) bleibt beim Rollen stehen | In `docs/design.md`, Abschnitt 11, nicht festgelegt; so bleibt immer sichtbar, welches Objekt gezeigt wird | ja, am 21.12. |
| L-9 | 21.12. | Die Prüfleiste ist zugeklappt, wenn ein Projekt zum ersten Mal geöffnet wird; danach gilt, was der Rechner sich gemerkt hat | `docs/design.md`, Abschnitte 7.5 und 7.8, nennen den Anfangszustand nicht. Zugeklappt nimmt sie keinen Platz weg und zeigt trotzdem die Zähler | ja, mit Skizze 1 und am 21.12. noch einmal |
| L-10 | 21.12. | Die Liste der Projekte ist nach „Last opened“ sortiert, das zuletzt geöffnete oben | `docs/design.md`, Abschnitt 7.7, nennt keine Sortierung | ja, am 21.12. |
| L-11 | 21.12. | Die Tabelle der Importgrenzen (`04-code-aufbau.md`, Abschnitt 3) wird streng gelesen: Was nicht unter „Darf importieren“ steht, ist verboten. Dazu festgehalten, was die Tabelle nicht nennt, der Aufbau aber braucht: `ui` und die Oberflächen-Seiten der Module dürfen die Bibliotheken der Oberfläche aus `07-pakete.md` einbinden; `testing` darf `node:*` und das Testwerkzeug; `host` bleibt ohne `node:*`, Schreiben auf die Platte geht über `store` oder einen Zugang von `apps/desktop`. Nichts wurde gelockert | Bericht AP1, Abschnitt 6. Die Regeln in `pnpm check` sind genau so gebaut | ja, am 21.12. mit der Meldung zu AP1 |
| L-12 | 21.12. | TypeScript 6.0.3 statt 7.1.2, weil das Stil-Werkzeug (`typescript-eslint`) mit Version 7 abbricht. Node 22.23.5 für Entwicklung und Läufe. Beides in `07-pakete.md` und `04-code-aufbau.md` eingetragen. Neue Befehle in `CLAUDE.md`, Abschnitt 5 | Bericht AP1, Abschnitt 5; in `07-pakete.md`, Hinweis 1, so vorgesehen | ja, am 21.12. mit der Meldung zu AP1 |
| L-13 | 21.12. | Die Importregeln werden an drei Stellen strenger, nach der Prüfung von AP1: Der Code des Fensters in `apps/desktop/src/renderer` darf nur einbinden, was im Fenster laufen soll (eigene Zeile in der Tabelle); ein relativer Import über Paketgrenzen ist verboten; `testing` darf keine beliebigen npm-Bibliotheken, dafür das Vergleichsschema aus `tools/handmodell-check` (Plan, AP2). Die Schutzliste wächst um `tools/handmodell-check/`, `apps/desktop/scripts/`, jede `CLAUDE.md` und `.mcp.json` | Prüfbericht AP1, Befunde 7, 8 und 15. Hält nur fest, was `04-code-aufbau.md`, Abschnitte 3 und 4, schon meint; nichts wird gelockert | ja, am 21.12. mit der Meldung zu AP1 |
| L-14 | 21.12. | Regel beim Lesen genauer gefasst: Trägt außer dem Wurzelelement noch etwas anderes dessen `id`, gilt die erste Elementzeile in `elements.jsonl`; alles andere mit dieser `id` wird beiseitegelegt. Dazu werden beiseitegelegt: Zeilen mit doppeltem Schlüssel, mit Zahlen, die sich nicht unverändert halten lassen, Verknüpfungen mit sich selbst. Neu als Befund: eine Datendatei, die das Schema nicht kennt. Eingetragen in `01-datenschema.md` (Abschnitte 3 und 12), `03-module.md` (Abschnitt 2), `05-teststrategie.md` (Abschnitt 4). Das Dateiformat ändert sich nicht | Bericht und Prüfbericht von AP2. Ohne die Regel zum Wurzelelement kam mit jedem Öffnen und Speichern eine Ersatzzeile dazu; ohne die anderen ging ein Wert still verloren | ja, am 22.12. mit der Meldung zu AP2 |
| L-15 | 22.12. | Der Port `ProjectStore` wird erweitert (Vorschlag des Bau-Agenten von AP5, angenommen): Fehler als Wert, `open` gibt Graph und Ersatz des Wurzelelements mit, feste Anlässe für Sicherungskopien, sieben neue Funktionen für das, was der Dienst später braucht (Änderungen von außen prüfen, neu laden, Sicherungskopie einspielen, aus der Liste nehmen, Ordner für den Papierkorb, Einstellungen des Rechners). Eingetragen in `06-speicher.md`, Abschnitt 7; die endgültige Form folgt nach AP5 | Rückfrage von AP5 am 22.12., 00:31 UTC: Der Port aus Stufe 0 reichte nicht für die Aufrufe aus `02-befehle.md`, Abschnitt 8. Leicht umkehrbar, nichts Verbindliches | noch nicht; mit der Meldung zu AP5 |
| L-16 | 22.12. | AP5 darf den Wächter-Test `tools/checks/check.test.ts` ändern (geschützte Datei, Etikett `regeln` am Pull Request Nr. 6): Eine Probe überschrieb in der Kopie des Repositorys die echte Datei `packages/store/src/index.ts`. Erlaubt: die Probe an einen anderen Ort legen, eine zweite Probe an einen echten Export anpassen, und der Test überschreibt nie mehr eine vorhandene Datei, sondern scheitert mit klarer Meldung. Nichts wird gelockert. Der Prüf-Agent von AP5 liest diese Änderung gezielt | Rückfrage von AP5 am 22.12., 00:47 UTC. Dieselbe Falle traf schon AP2 (`reference-schema.ts`) | noch nicht; mit der Meldung zu AP5 |
| L-17 | 22.12. | Zod bindet weiter nur `core` ein. `core/model` gibt den Baustein zum Beschreiben und Prüfen von Werten unter dem Namen `z` heraus; `protocol`, `extension-api` und die Module nutzen ihn darüber. Die Tabelle der Importgrenzen bleibt unverändert. Die Frage an den Nutzer dazu ist zurückgezogen | Der Plan verlangt „`protocol` importiert nur `core`“ (AP6, A3), und `CommandDef.input` in AP3 ist ein Schema von Zod, das auch Module erfüllen müssen. Eine Regeländerung ist dafür nicht nötig; die Leitung hatte das beim Stellen der Frage übersehen | ja, am 22.12. |
| L-18 | 22.12. | `02-befehle.md` nach AP3 genauer gefasst: Form eines Befehls (`patchObject`, `patchLink`, `label` mit dem Stand davor, Ablehnen über `refuse`); kein Änderungssatz, wenn sich nichts ändert; kein Befehl legt ein unbekanntes Feld an; Undo eines Anlegens löscht nur Unverändertes; Undo und Redo lehnen jeden neuen Verweis ins Leere ab, alte Fehler einer Zeile nicht; ein abgelehntes Undo bleibt auf dem Stapel; eine gelöschte Kennung gilt für den Kern als frei. In v0.1a gibt es keinen Befehl, der ein fehlerhaftes Kürzel repariert; der Befund dafür bekommt einen eigenen Satz | Bericht und Prüfbericht von AP3. Alles Genauere, nichts widerspricht dem bisherigen Text; leicht umkehrbar | ja, am 22.12. mit der Meldung zu AP3 |
| L-19 | 22.12. | Zwei Importregeln werden strenger (AP4 baut sie, Etikett `regeln`): Die Einstiege `model` und `ui` von `extension-api` binden aus `core` nur `core/model` ein; die Einstiege `model` und `ui` der Module, das Paket `ui` und der Code des Fensters binden von `extension-api` nie `engine` und nie `host` ein. Eingetragen in `04-code-aufbau.md`, Abschnitt 3 | Die Oberfläche lädt `core/engine` nie, auch nicht mittelbar. Die zweite Regel hat der Bau-Agent von AP4 vorgeschlagen (Rückfrage am 22.12., 02:37 UTC). Nur strenger, nichts gelockert | noch nicht; mit der Meldung zu AP4 |

## Fähigkeiten der Sitzung (Schritt 0)

| Nr. | Ergebnis |
| --- | --- |
| K1 Agenten-Dateien | ja. Ein Agent vom Typ `measurer` lief. Er meldet als Modell Sonnet 5.6 (`claude-sonnet-5-6`); die Arbeitsweise nennt Sonnet 5.5. Die Denkstufe ließ sich nicht ablesen. Siehe L-5 |
| K2 Arbeitsverzeichnis auf Stand der Stufe | ja. Eigenes Verzeichnis unter `.claude/worktrees/`, auf `ec0929d`, dem Stand des Stufen-Zweigs beim Start |
| K3 Pull Request | ja. Pull Request Nr. 1 (`ap/v0.1a/00-start`) angelegt, mit `git merge --no-ff` und Hochladen zusammengeführt (`4de72e7`); GitHub zeigt ihn als zusammengeführt |
| K4 Ereignisse der Läufe | ja. Das Ergebnis des ersten Laufs am Pull Request Nr. 2 kam am 21.12. um 21:23 UTC als Ereignis in die Sitzung |
| K5 Schutzvorrichtungen | ja: `git push --dry-run origin main` wurde blockiert. Das Einblenden des Stands hat beim Start der Sitzung funktioniert und nach der ersten Zusammenfassung am 21.12. um 21:30 UTC wieder |
| K6 Repository vollständig | ja (`git rev-parse --is-shallow-repository` ergibt `false`) |
| K7 Manager startet Agenten | nein. Ein Agent vom Typ `manager` (Fable 5.2) hat kein Werkzeug, um Agenten zu starten. Ausweichweg für AP10: siehe L-4 |

Sitzung: Modell Fable 5.2 (`claude-fable-5-2`), Denkstufe `xhigh`, Modus „Auto“. Zusatz-Guthaben wird nicht benutzt (Abfrage der Sitzung am 21.12.).

## Bausteine nachgelesen (Schritt 0, Punkt 8)

- Electron: neueste stabile Version 45.8.2, Beta 46.0.0-beta.6 (npm-Registry, 21.12.). Siehe L-2.
- TypeScript: neueste Version 7.1.2. `typescript-eslint` 8.77.0 nennt als verträglich weiter nur `typescript` ab 4.8.4 und unter 6.1.0. AP1 probiert TypeScript 7 aus und bleibt sonst bei der letzten verträglichen Version (`07-pakete.md`, Hinweis 1).
- Prüfwerkzeug für das Beispielprojekt auf dem Rechner der Sitzung: „gültig, in deterministischer Schreibweise“; Selbsttest 24 von 24.
- Designwerte: 16 Werte aus dem Konzept-Dokument mit `docs/design/tokens/` verglichen, alle gleich. `docs/design.md` gegen den Abschnitt „Designkonzept“ Zeile für Zeile verglichen: gleich bis auf Überschriftenstufen, die Marken für erzeugte Tabellen und die Teile, die nur im Repository stehen.
- Werkzeuge von Claude Code: Die fünf Agenten sind als Typen vorhanden. Ein Aufruf kann Modell (`sonnet`, `opus`, `haiku`, `fable`) und Denkstufe mitgeben. Eine bestimmte Fassung wie „Opus 5.5“ lässt sich nicht wählen; welche Fassung „opus“ meint, zeigt Probe K1 und der Bericht von AP1.

## Verbrauch

| Was | Wert | Woher |
| --- | --- | --- |
| GitHub, Dezember | 0 US-Dollar berechnet (Repository öffentlich). 84 Läufe: Linux 121, Windows 74, macOS 104 Minuten; zu den Preisen eines privaten Repositorys 7,91 US-Dollar. Der Mac macht davon den größten Teil; AP5 läuft bei jedem Hochladen auf allen drei Systemen | `tools/dev/ci-cost 2026-12` am 22.12., 02:33 UTC |
| Nutzungsgrenze | nicht erreicht; kein Zusatz-Guthaben in Gebrauch (Abfrage der Sitzung am 22.12., 00:25 UTC) | Sitzung |

## Unterbrechungen und Zusammenfassungen

- Keine Unterbrechung.
- Gespräch zusammengefasst: 1-mal seit Beginn dieser Sitzung (21.12., gegen 21:30 UTC). Nach dem dritten Mal schlägt die Leitung dem Nutzer einen Wechsel der Sitzung vor.

## Was offen bleibt

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Öffnen einer unsignierten Testversion am echten Mac und PC | Geht nur an den Rechnern des Nutzers | Mit der ersten Testversion nach AP1 |
| Welches Windows der PC des Nutzers hat | Nicht genannt. Annahme: üblicher PC mit 64 Bit | Spätestens mit der ersten Testversion |
| Geschwindigkeit des Graphen auf dem Mac des Nutzers | Die Rechner von GitHub haben keine Grafikkarte | Bei der Abnahme |
| Designvorgaben am Windows-PC | Der Nutzer wollte eine Musterseite dort noch öffnen | Mit der ersten Testversion |
| Startnachricht der nächsten Stufe an Entscheidung Nr. 87 anpassen (Satz zur Skizze in `PROMPT-leitende-sitzung-v0.1b.txt`) | Die Datei ist die Vorlage für alle späteren Stufen | Bei der Übergabe am Ende der Stufe |
| Zeitgrenzen: ein Befehl an einer Ansicht mit über 3.000 gespeicherten Lagen braucht 10 bis 24 ms (Grenze 10 ms); Schreiben zweier Dateien unter Windows 155 ms unter Last (Grenze 100 ms) | Frühe Messwerte aus AP3 und AP5 | AP12 misst ohne Nebenlast; dann nachbessern oder die Grenze begründet ändern (`05-teststrategie.md`, Abschnitt 6) |
| `project.setModules`: `enabled` nimmt jedes bekannte Modul an, auch ein Kernmodul; dasselbe Modul darf zugleich in `hidden` und `enabled` stehen (Prüfbericht AP3, Nachtrag, N1) | Der Kern kennt die Art eines Moduls nicht | Bevor es Fachmodule gibt (v0.5) |
| Trägt ein neues Objekt die Kennung eines gelöschten, hält Undo einen zurückkehrenden Verweis darauf für einen alten Fehler (Prüfbericht AP3, N2; Folge davon, dass eine gelöschte Kennung als frei gilt) | Der Kern führt keine Liste gelöschter Kennungen | v0.1c, mit dem Zusammenführen |
| Kürzel reparieren: kein Befehl gibt einem Objekt mit fehlendem, fehlerhaftem oder doppeltem Kürzel ein neues | Die Architektur sieht Umnummerieren erst beim Zusammenführen vor | v0.1c; bis dahin eigener Satz im Befund (AP4) |
| Punkte späterer Stufen | Stehen in `docs/plan/stufe-0/abschluss.md`, „Offen geblieben“ | v0.1b, v0.1c |
