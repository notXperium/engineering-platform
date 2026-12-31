# Stand der Stufe v0.1b

Zuletzt geändert: 31.12.2026, 12:51 UTC. Zweig: `stufe-v0.1b`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`. Der Stand am Ende von v0.1a steht unverändert in `docs/plan/v0.1a/status-am-ende.md` (dort auch die Entscheidungen L-1 bis L-54). Der Ablauf dieser Stufe steht in `docs/plan/v0.1b/verlauf.md`, je Paket später in `docs/plan/v0.1b/apNN-leitung.md`.

## Kurz

**Die Stufe v0.1b „Dateien“ wird gebaut.** Du hast am 31.12. Ja zum Plan gesagt (zwölf Arbeitspakete) und Ja zu allen drei Skizzen. Das erste Paket ist gebaut; die Prüfung hat drei Pflichtpunkte gefunden, es wird nachgebessert (Runde 1).

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| Schritt 0 der Sitzung | Genau festlegen, wie Dateien gespeichert und gezeigt werden; dir die neuen Bildschirme als Skizze zeigen | Festlegungen geschrieben und zweimal gegengelesen; fertig: alle drei Skizzen von dir bestätigt (31.12.), das Design für „Files“ ist eingetragen |
| AP1 Werkzeuge | Testläufe stören einander nicht mehr; Messungen hängen nicht mehr am Tempo des Rechners | gebaut am 31.12.; geprüft: drei Pflichtpunkte an den Prüfwerkzeugen, dazu eine gescheiterte Messung auf dem Mac; **wird nachgebessert** (Runde 1 von höchstens 3) |
| AP2 Nacharbeit | Was aus v0.1a an der Oberfläche offen ist, wird behoben | wartet |
| AP3 Linien | Linien im Systemgraph weichen Kästen aus (zur Probe zugleich mit AP5b) | wartet |
| AP4a Kern und Format | Das Modell kennt Dateien; alte Projekte werden beim Öffnen umgestellt | wartet |
| AP4b Abgleich | Umbenannte Dateien werden sicher wiedererkannt; im Zweifel fragt die Anwendung | wartet |
| AP5a Platte | Dateien lesen, kopieren, überwachen | wartet |
| AP5b Speicherort | Der Ordner der Projekte lässt sich verlegen | wartet |
| AP6a Dienst | Fenster und Hintergrund sprechen über Dateien | wartet |
| AP6b Schale | Öffnen im Programm, Papierkorb, Dateien hineinziehen | wartet |
| AP7 Dateiansicht | Der neue Bereich „Files“ | wartet |
| AP8 Vorschau | Bilder, PDF und Text ansehen; Dateien an Objekte hängen | wartet |
| AP9 Abnahme | Test der ganzen Anwendung, Testversion, Prüfliste für dich | wartet |

**Wartet auf dich:** nichts. Alle drei Skizzen sind bestätigt.

**Vorbehalt aus v0.1a (deine Entscheidung Nr. 92):** Deine eigene Prüfung von „Test version 4“ steht noch aus (deine Antwort vom 31.12.: noch nicht geöffnet). Was du dabei findest, wird in dieser Stufe behoben. Lässt sich die Testversion an deinem Mac nicht öffnen, geht das allem anderen vor.

**Geld bei GitHub im Dezember:** 0 US-Dollar. Das Repository ist öffentlich, die Läufe kosten nichts (Nr. 72). Zu den Preisen eines privaten Repositorys wären es bisher 137,43 US-Dollar (359 Läufe, Stand 28.12.).

**Unterbrechungen:** keine.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (0 von 12 Zeilen). Auswertung fällig vor der Abnahme. Messwerte laufen für zwölf Pakete. Es baut ein Bau-Agent zugleich; einmal bauen zur Probe zwei zugleich (geplant: AP3 und AP5b; deine Entscheidung Nr. 90).

<!-- ENDE KURZTEIL -->

## Nächster Schritt

**Jetzt: AP1 durch die Prüfung bringen** (`docs/arbeitsweise/README.md`, Abschnitt 6, Schritte 5 bis 12). Der Ablauf steht in `docs/plan/v0.1b/ap01-leitung.md`.

| Nr. | Schritt | Stand |
| --- | --- | --- |
| A | Eingangskontrolle auf dem gemeldeten Commit `32d96f0` (Code zuletzt geändert in `d76f218`) | **bestanden am 31.12., 11:11 UTC:** `pnpm check` sauber, `pnpm test` sauber (5.122 Tests, 197 s), alle 13 Dateien im erlaubten Bereich, Bericht vollständig |
| B | Pull Request in `stufe-v0.1b` anlegen, Etiketten `regeln` und `voll` (von Anfang an, weil Mac und Windows noch nie liefen), Benachrichtigung einschalten, Warteschlange abholen (K4) | **erledigt am 31.12., 11:13 UTC:** Pull Request Nr. 21, beide Etiketten gesetzt, Benachrichtigung eingeschaltet |
| C | Prüf-Agent (`reviewer`) starten; Prüfbericht als `docs/plan/v0.1b/ap01-pruefung.md` ablegen | **Prüfbericht da um 11:57 UTC: nicht bestanden**, 3 „muss“, 5 „sollte“ (`docs/plan/v0.1b/ap01-pruefung.md`). Die Leitung hat die drei Pflichtpunkte am Code nachgelesen: Sie stimmen. Korrekturauftrag: `ap01-auftrag.md`, „Korrektur, Runde 1“ (Befunde 1 bis 5 beheben, `TOO_BUSY` wird 3, `usual` bleibt, dazu der rote Mac). Der Bau-Agent wird mit seiner Kennung fortgesetzt; danach wieder A (Eingangskontrolle), dann Nachprüfung durch denselben Prüf-Agenten (fortsetzen) |
| D | Eigene Stichprobe; `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `32d96f0` im Prüfstand (`/home/user/pruefstand`) | die drei Befehle sauber um 11:26 UTC (383 Tests, 888 s); die Stichprobe folgt nach dem Prüfbericht |
| E | Voller Lauf grün auf Linux, Mac und Windows auf dem Stand, der zusammengeführt wird; im Linux-Auftrag die Zeilen `[computer]` ansehen (erwartet rund das 1,0-Fache) | Lauf 52954311750 auf `32d96f0`: Linux und Windows grün, **Mac rot** (11:46 UTC; eine Messung in `graph-speed.test.ts`, Kasten ziehen bei 500 Kästen: 95 % der Bilder 63,7 statt höchstens 50,5 ms). Zeilen `[computer]` auf Linux: 0,87- bis 1,08-fach, wie erwartet. Der zweite Versuch (11:47 UTC) wurde von GitHub abgebrochen, ohne zu laufen (kein Mac frei); der dritte (12:20 UTC) lief und ist **wieder rot am selben Test** (12:50 UTC; diesmal beim Zoomen: 65,9 ms). In v0.1a lagen diese Werte auf dem Mac bei 33 bis 35 ms: Es liegt am Paket (das zweite Fenster für den Vergleich), nicht am Zufall. Beide Messreihen sind beim Bau-Agenten (Runde 1, Punkt 4). Keine Grenze wird angehoben. Der nächste volle Lauf startet von selbst, sobald der Bau-Agent hochlädt; die Leitung liest dann die Mac-Zeilen `[speed]` aus dem Protokoll |
| F | Zusammenführen (`git merge --no-ff`), Verbrauch rechnen, Messwerte, `CLAUDE.md` Abschnitt 5 und `docs/arbeitsweise/README.md` Abschnitt 7.1 um die Sperre ergänzen (Abnahmepunkt 4; Text im Bericht, Abschnitt 9), `05-teststrategie.md` Abschnitt 6 um die Eichung; kurze Nachricht an den Nutzer | offen |
| G | AP2 starten (`builder`, Auftrag `ap02-auftrag.md`, Basis ist der dann aktuelle Commit von `stufe-v0.1b`). In den Auftrag gehört der Hinweis aus dem Bericht von AP1: volle Läufe im Hintergrund und mit genug Zeit starten; neue Messtests nehmen `limitHere` und `speedOf` | offen |

Davor, erledigt: Schritt 0 nach `docs/arbeitsweise/README.md`, Abschnitt 5, und `docs/plan/v0.1b.md`, „Schritt 0 der Leitung“:

| Nr. | Schritt | Stand |
| --- | --- | --- |
| 1 | Konzept-Dokument (Revision 477) samt den drei Schaubildern und das Repository gelesen; erste Antwort gegeben; Voraussetzungen erfüllt | erledigt am 28.12., 18:08 UTC |
| 2 | Zweig `stufe-v0.1b` vom Hauptzweig (`30ddc26`) angelegt und hochgeladen | erledigt am 28.12., 18:08 UTC |
| 3 | Diese Datei neu gefasst; `messwerte.md` und `verlauf.md` angelegt; die alte Fassung liegt als `docs/plan/v0.1a/status-am-ende.md` | erledigt mit diesem Commit |
| 4 | Proben K1 bis K7 (Abschnitt „Fähigkeiten der Sitzung“) | erledigt am 28.12., 18:13 UTC, K4 zum Teil (Ereignisse kommen an, müssen aber abgeholt werden; das Ergebnis eines Laufs zeigt sich an AP1) |
| 5 | `docs/design.md` und `docs/design/` lesen; zehn Werte selbst mit dem Konzept-Dokument vergleichen | erledigt am 28.12., 18:16 UTC (Abschnitt „Bausteine nachgelesen“) |
| 6 | Bausteine nachlesen: Electron 46, TypeScript 7 mit `typescript-eslint`, Werkzeuge von Claude Code | erledigt am 28.12., 18:17 UTC (L-58) |
| 7 | Den Plan `docs/plan/v0.1b.md` gegen `docs/architecture/` und das Konzept prüfen; dem Nutzer als kurze Liste zeigen; auf sein Ja warten. In eigener Nachricht fragen, ob er „Test version 4“ geprüft hat | Plan geprüft (L-56, L-57) und dem Nutzer am 28.12. gezeigt; **Ja des Nutzers am 31.12.** (zur Fassung mit zwölf Paketen). Testversion: noch nicht geöffnet |
| 8 | Schritt 0 des Plans: Architektur für Dateien genau fassen (`01`, `02`, `03`, `04`, `05`, `06`, `07`), Beispielprojekt um Dateien ergänzen, Design für „Files“ mit Skizzen, die Werte zu Nr. 91 in `docs/design.md`; danach liest ein Prüf-Agent die geänderten Dateien gegen das Konzept | **Architektur geschrieben am 28.12., 18:58 UTC** (L-61 bis L-67; Übersicht in `docs/architecture/README.md`, „Was v0.1b genau gefasst hat“; Plan ergänzt um Abschnitt 0; Beispielprojekt beschrieben in `docs/handmodell/README.md`). `pnpm check` sauber. **Die Werte zu Nr. 91 stehen seit 19:04 UTC in `docs/design.md`** (10.1 Spaltenbreiten je Datentyp, 11.4 und 17.1 die Eingabe „5.000“, 9.4 „Ausweichen“, 8.19 Treffer bei langem Titel; Zeilen vom 28.12. unter „Änderungen seit der Design-Runde“) **und im Abschnitt „Designkonzept“ des Konzept-Dokuments** (jetzt Revision 482; zwei der fünf Stellen nachgelesen). Die neuen benannten Werte (`size.table.column.*`, `graph.edge.clearance`) stehen noch nicht in den Token-Dateien: Das tun AP2 und AP3, weil ein Test die erzeugten Dateien in `packages/ui` gegen die Quelle hält und die Leitung dort nichts ändert. **Prüf-Agent fertig am 28.12., 19:21 UTC:** bestanden mit Auflagen, 25 Befunde (4 „muss“, 14 „soll“, 7 Hinweise); Bericht und Erledigung je Befund in `docs/plan/v0.1b/architektur-pruefung.md`. Eingearbeitet bis 19:30 UTC (L-68 bis L-70): Abgleich neu gefasst, Gedächtnis im Index, Plan auf zwölf Pakete. **Nachprüfung fertig am 28.12., 19:40 UTC:** alle vier Pflichtpunkte behoben; ein neuer Pflichtpunkt (N1, zwei Artefakte am selben Pfad) und neun kleinere, eingearbeitet bis 19:43 UTC (L-71). Kein Befund der Stufe „muss“ ist offen. **Offen:** nach dem Ja zu den Skizzen der Bereich „Files“ in `docs/design.md` und im Konzept-Dokument (drei neue Zustände, Symbole, Texte, `⌘4` für „Files“), dabei auch die zwei Zeilen zu 10.7 und 17.6, die seit dem 28.12. nur in `docs/design.md` stehen. AP1 hängt nicht daran |
| 9 | Auftrag für AP1 schreiben (`docs/plan/v0.1b/ap01-auftrag.md`) | erledigt am 28.12. (`9bcbff5`); gestartet wird erst nach dem Ja des Nutzers |
| 10 | Auftrag für AP2 vorab schreiben (`docs/plan/v0.1b/ap02-auftrag.md`) | erledigt am 28.12.; die Basis nennt die Startnachricht, sobald AP1 zusammengeführt ist |
| 11 | Aufträge vorab schreiben: AP4a (`ap04a-auftrag.md`), AP3 (`ap03-auftrag.md`), AP5b (`ap05b-auftrag.md`), alle in `docs/plan/v0.1b/` | erledigt am 28.12., 19:48 UTC. Noch zu schreiben, wenn es so weit ist: AP4b, AP5a, AP6a, AP6b; AP7 und AP8 nach dem Ja zu den Skizzen |
| 12 | Sobald der Nutzer Ja zum Plan sagt: Stand hochladen, AP1 starten (`builder`, Auftrag `ap01-auftrag.md`, Basis ist der dann aktuelle Commit von `stufe-v0.1b`), Kennung hier eintragen. Am Pull Request von AP1: Etikett `regeln`, Benachrichtigung einschalten, Warteschlange regelmäßig abholen (K4) | Ja am 31.12.; Stand hochgeladen um 07:30 UTC, AP1 danach gestartet (Kennung unten) |

Der Skizzen-Agent (`sketcher`, Kennung `a934fcf09f171edd7`, Zweig `ap/v0.1b/00-skizzen`, Basis `aeb77b2`) lief am 28.12. von 18:28 bis 18:33 UTC und hat die Skizzen 1 bis 3 geliefert (`98d3703`). Eine Korrekturrunde an den Skizzen 2 und 3 (L-60) lief von 18:37 bis 18:38 UTC (`a30cdfb`). Die Skizzen liegen seit 18:40 UTC im Zweig der Stufe unter `docs/skizzen/v0.1b/`. Der Prüf-Agent für die Architektur (`reviewer`, Kennung `aaa6ad88580cb16d9`) lief am 28.12. von kurz vor 18:59 bis 19:21 UTC auf dem Stand `14a9829`. Die Nachprüfung (fortgesetzt, Stand `c71a72e`) lief von 19:32 bis 19:40 UTC. Dem Nutzer ist am 28.12., 19:31 UTC, gemeldet: zwölf statt neun Pakete, und dass Frage 3 zur Skizze 1 einen von ihm bestätigten Satz des Konzepts berührt. Kein Pull Request ist offen (Nr. 20, die Probe K3, ist zusammengeführt: `548341e`).

**Laufende Agenten (Stand 31.12., 12:00 UTC):** Bau-Agent von AP1 (`builder`, Kennung `a681c63ad135f1e9f`), fortgesetzt am 31.12. um 12:00 UTC für die Korrektur, Runde 1 (Auftrag `docs/plan/v0.1b/ap01-auftrag.md`, Abschnitt „Korrektur, Runde 1“; Zweig `ap/v0.1b/01-werkzeuge`, ab `32d96f0`; Arbeitsverzeichnis `.claude/worktrees/agent-a681c63ad135f1e9f`). Der Prüf-Agent von AP1 (`reviewer`, Kennung `ad40559d614ce74d7`) lief von 11:14 bis 11:57 UTC und wird für die Nachprüfung mit seiner Kennung fortgesetzt. Sonst keiner.

**Nach einer Unterbrechung:** bei der Tabelle oben (A bis G) weitermachen. Den Zustand des Pull Requests und seiner Läufe bei GitHub abfragen (`gh api`), die Warteschlange der Ereignisse abholen, den Prüfbericht suchen (`docs/plan/v0.1b/ap01-pruefung.md`; fehlt er, den Prüf-Agenten mit seiner Kennung fortsetzen oder neu starten). Der Prüfstand der Leitung liegt in `/home/user/pruefstand` (ohne Zweig); fehlt er nach einem Neustart des Rechners, mit `git worktree add --detach ../pruefstand <Commit>` neu anlegen. Das Protokoll der vollen Läufe liegt in `/tmp/platform-full-runs.jsonl`. Stand am 31.12.: Electron `latest` ist 45.8.3, Version 46 noch Beta (`46.0.0-beta.8`); es bleibt bei 45.8.2 (L-58). Nutzungsgrenze am 31.12., 07:30 UTC: Fenster von fünf Stunden „allowed“, kein Zusatz-Guthaben. Der Gesprächsverlauf der leitenden Sitzung wurde am 31.12. gegen 11:05 UTC zum ersten Mal zusammengefasst.

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | in Korrektur (Runde 1) seit 31.12., 12:00 UTC | `ap/v0.1b/01-werkzeuge` | `32d96f0` | Nr. 21, Etiketten `regeln` und `voll` | Bau `a681c63ad135f1e9f`; Prüfung `ad40559d614ce74d7` | Opus, hoch (Bau); Fable, hoch (Prüfung) | 1 | Prüf-Agent: 1 und 3 erfüllt, 2 nicht erfüllt (Befund 2), Festlegung 3 erfüllt, Festlegung 4 nicht erfüllt (Befund 1); Punkt 4 trägt die Leitung beim Zusammenführen nach | – |
| 2, 3, 4a, 4b, 5a, 5b, 6a, 6b, 7, 8, 9 | geplant | – | – | – | – | – | – | – | – |

## Skizzen

Entscheidung Nr. 87: Der Nutzer sieht eine Skizze nur, wenn ein Bildschirm etwas enthält, das über die freigegebenen Muster hinausgeht. Neu sind in dieser Stufe nach `docs/design.md`, Abschnitt 20, und dem Plan: der Bereich „Files“ mit der Zeile einer Datei und der Vorschau, die Vorschau beim Aufnehmen eines Ordners, die Rückfrage bei unklarer Zuordnung. Zweig der Skizzen: `ap/v0.1b/00-skizzen`.

| Nr. | Bildschirm | Für | Zustand |
| --- | --- | --- | --- |
| 1 | Bereich „Files“, Ansicht „Folders“, mit dem Inspector einer Datei und der Vorschau | AP7, AP8 | gezeichnet (`98d3703`), von der Leitung hell und dunkel angesehen und gegen `docs/design.md` gehalten: in Ordnung. Dem Nutzer gezeigt am 28.12., 19:06 UTC; **bestätigt am 31.12.** (Antwort im Wortlaut unter „Offene Fragen“). Folgt: der Bereich „Files“ in `docs/design.md` und im Konzept-Dokument |
| 2 | Drei Dialoge: Ordner aufnehmen, unklare Zuordnung, Datei löschen | AP7 | gezeichnet und korrigiert (`a30cdfb`), von der Leitung angesehen: in Ordnung. Dem Nutzer gezeigt am 31.12.; **bestätigt am 31.12.**, mit einer Änderung: Bei gleichem Namen fragt die Anwendung (ersetzen, abbrechen, beide behalten). Der Dialog dafür folgt dem freigegebenen Muster 8.12 und braucht keine eigene Skizze |
| 3 | Dateien am Element (Abschnitt „Files“ im Inspector) und die Ebene „Files“ im Systemgraph | AP8 | gezeichnet und korrigiert (`a30cdfb`), von der Leitung angesehen: in Ordnung. Dem Nutzer gezeigt am 31.12.; **bestätigt am 31.12.**; im Graph stehen nur verknüpfte Dateien (Nr. 96) |

## Offene Fragen an den Nutzer

Gestellt am 28.12., je in einer eigenen Nachricht (Nr. 1 und 2 gegen 18:20 UTC); **alle beantwortet am 31.12.** (Wortlaut darunter); zurzeit ist keine Frage offen:

1. **Der Plan:** eine Zeile je Arbeitspaket (Schritt 0, AP1 bis AP9 in der Reihenfolge des Plans), was er wann sieht, und die Frage „Passt der Plan so?“. Bis zum Ja wird nichts gebaut.
2. **Die Testversion:** ob er „Test version 4“ inzwischen an Mac oder PC geöffnet hat, und wenn ja, an welchem Rechner und was anders war als erwartet. Ohne Knopf, der wie ein Prüfergebnis aussieht (`docs/arbeitsweise/README.md`, Abschnitt 16, Nr. 12). Hält nichts auf.

3. **Skizze 1** (Bereich „Files“), gezeigt am 28.12., 19:06 UTC, mit dem, was daran neu ist (der Bereich mit drei Ansichten und `⌘4`; die drei Zustände „Missing“, „Unclear“, „Not added“; die Vorschau im Inspector; Felder mit Schloss), mit zwei Festlegungen der Leitung (L-61: neue Dateien im Projektordner erst nach einem Klick; L-62: ein Name je Datei) und drei Fragen: Passt der Aufbau? Sind die drei Wörter verständlich? Sollen neue Dateien im Projektordner erst nach einem Klick dazugehören oder sofort von selbst? Die Skizzen 2 und 3 folgen einzeln nach seiner Antwort.
4. **Skizze 2** (drei Dialoge), gezeigt am 31.12.: was neu ist (Vorschau beim Aufnehmen eines Ordners; die Rückfrage „Which file is …?“; Löschen über den Papierkorb), zwei Festlegungen (L-63: Undo fasst Dateien nicht an; L-66: gleicher Name bekommt eine Zahl) und die Fragen dazu.

Antworten des Nutzers in dieser Stufe, im Wortlaut:

- **31.12.2026, gegen 07:50 UTC,** auf die drei Fragen zur Skizze 3 („1. Ist der Platz rechts neben dem Gerät richtig für die Dateien? 2. Sollen im Graph nur Dateien stehen, die an einem Element hängen (so gezeichnet, meine Empfehlung), oder alle Dateien des Projekts? 3. Passt der Abschnitt ‚Files‘ am Element so?“): „1,2,3 ja“.
  - So gelesen: Die Skizze 3 ist bestätigt; bei Frage 2 (Entweder-oder) gilt die gezeichnete Fassung, nur verknüpfte Dateien. Eingetragen als Nr. 96 im Konzept-Dokument. **Damit sind alle drei Skizzen bestätigt.** Das Design für „Files“ steht seit dem 31.12., 07:45 UTC, in `docs/design.md` (neuer Abschnitt 10.9, dazu 2.7, 6.2, 9.9, 13, 20 und die Zeile vom 31.12. unter „Änderungen seit der Design-Runde“) und gleichlautend im Abschnitt „Designkonzept“ des Konzept-Dokuments (Revision 496, seit 07:46 UTC auch mit den Zeilen zu 10.7 und 17.6). **Offen:** ein Vergleich beider Fassungen per Programm nach einem neuen Export des Konzept-Dokuments, spätestens vor der Übergabe der Stufe (der Export ist groß; nicht nötig, solange niemand sonst am Abschnitt „Designkonzept“ arbeitet).
- **31.12.2026, gegen 07:40 UTC,** auf die drei Fragen zur Skizze 2 („1. Soll bei einem Ordner ‚Ordner behalten‘ vorgewählt sein (so gezeichnet)? 2. Reichen Ordner, Größe und Datum, um die richtige Datei zu erkennen? 3. Gleicher Name: beide behalten, wie festgelegt (meine Empfehlung für diese Stufe), oder soll die Anwendung fragen ‚ersetzen oder beide behalten‘?“): „1. ja 2. ja 3. optionen ersetzen, stoppen und beide behalten“.
  - So gelesen und umgesetzt: Die Skizze 2 ist bestätigt. Bei gleichem Namen fragt die Anwendung mit drei Möglichkeiten: ersetzen, abbrechen, beide behalten (ändert L-66; `06-speicher.md`, Abschnitt 8, „Gleicher Name am Ziel“; `02-befehle.md`, `files.add`). Zur Auslegung der Frage 3 der Skizze 1 (erst nach einem Klick) hat er nichts eingewendet; sie gilt. Eingetragen als Nr. 95 im Konzept-Dokument.
- **31.12.2026, gegen 07:28 UTC,** auf die Liste „Offen bei dir: 1. Dein Ja zum Plan (zwölf Pakete, Inhalt wie gezeigt). 2. Die Frage, ob du ‚Test version 4‘ schon geöffnet hast. 3. Die drei Fragen zur Skizze 1 (Bereich ‚Files‘)“ und die Frage „Soll ich mit Arbeitspaket 1 ‚Werkzeuge‘ beginnen?“: „1. ja 2. nein 3. ja weiter“.
  - In der Tabelle „Entscheidungen“ des Konzept-Dokuments eingetragen am 31.12., 07:32 UTC, als Nr. 93 (Plan mit zwölf Paketen) und Nr. 94 (Dateiansicht „Files“, ein Name je Datei, drei Zustände, neue Dateien erst nach einem Klick); das Dokument steht bei Revision 483.
  - So gelesen: (1) Der Plan mit zwölf Paketen ist bestätigt; AP1 startet. (2) Er hat „Test version 4“ noch nicht geöffnet; der Vorbehalt bleibt. (3) Die Skizze 1 ist bestätigt: Der Aufbau passt, die drei Wörter sind verständlich. Die dritte Frage war ein Entweder-oder (neue Dateien im Projektordner erst nach einem Klick, wie gezeichnet und empfohlen, oder sofort von selbst); sein „ja“ gilt als Ja zur gezeichneten Fassung. Das ist ihm am 31.12. ausdrücklich so gesagt, mit dem Hinweis, dass es sich leicht umstellen lässt (L-61 gilt damit).

## Entscheidungen der leitenden Sitzung in dieser Stufe

Die Entscheidungen L-1 bis L-54 aus v0.1a gelten weiter (`docs/plan/v0.1a/status-am-ende.md`). Für diese Stufe besonders: L-45 (Electron bleibt bei 45.8.2, bis Version 46 stabil ist; die Kennung der Anwendung bleibt ein Platzhalter), L-49 bis L-53 (Zeitgrenzen: ein Befehl 10 ms, an einer großen Ansicht 15 ms je 1.000 Lagen und mindestens 10 ms; Schreiben 100 ms, unter Windows 200 ms; die Zeilen des Dienstes scheitern bei GitHub an der Grenze, anderswo über dem Doppelten), L-51 (der Ort des Datenverzeichnisses wird in v0.1b einstellbar).

| Nr. | Datum | Entscheidung | Grund | Dem Nutzer gemeldet |
| --- | --- | --- | --- | --- |
| L-55 | 28.12. | Die Zweige dieser Stufe heißen `ap/v0.1b/NN-name`, die Skizzen liegen auf `ap/v0.1b/00-skizzen`. Die Entscheidungen der Leitung zählen weiter ab L-55 | `docs/arbeitsweise/README.md`, Abschnitt 7.4; eine Zählung über die Stufen hinweg vermeidet doppelte Nummern | nein (reine Ordnung) |
| L-56 | 28.12. | Der neue Typ `artifact` und die Beziehung `has-file` bringen die Formatversion 2, mit einer Umrechnung von 1 nach 2 und Probedateien vorher und nachher (AP4). Ein Projekt aus v0.1a wird beim ersten Öffnen umgerechnet, nach einer Sicherungskopie; eine Anwendung aus v0.1a öffnet ein Projekt aus v0.1b nicht mehr und sagt, dass eine neuere Fassung nötig ist | Der Plan ließ das offen. `01-datenschema.md`, Abschnitt 9.2, zählt „neue Typen“ ausdrücklich zu den Änderungen, die die Version erhöhen; `04-code-aufbau.md`, Abschnitt 6; `CLAUDE.md`, Abschnitt 3, Regel 4. Das ist Anwenden der Regel, keine Änderung der Architektur | mit dem Plan, kurz |
| L-57 | 28.12. | Der Plan wird an einer Stelle ergänzt: AP7 bekommt „eine neue, leere Datei in der Anwendung anlegen“ | Das Konzept, „Dateiverwaltung“, Zeile „Aufnehmen“: „Neue Dateien und Ordner lassen sich direkt in der Anwendung anlegen.“ Der Plan nannte nur Ordner | mit dem Plan, kurz |
| L-58 | 28.12. | Electron bleibt bei 45.8.2, TypeScript bei 6.0.3. AP1 zieht Electron nur nach, wenn Version 46 bei seinem Start stabil ist; sonst prüft die Leitung vor AP9 noch einmal | npm-Registry am 28.12.: Electron `latest` 45.8.2, `beta` 46.0.0-beta.7 (stabil geplant für den 05.01.2027); `typescript-eslint` 8.78.0 verlangt weiter `typescript` unter 6.1.0 | nein (reine Technik) |
| L-59 | 28.12. | Kein Manager-Agent in dieser Stufe | Probe K7: Ein Agent vom Typ `manager` hat kein Werkzeug, um Agenten zu starten. So hat es der Nutzer für diesen Fall entschieden (Nr. 90) | mit dem Plan, kurz |
| L-60 | 28.12. | Aus der Durchsicht der Skizzen: (a) Die Rückfrage „Which file is …?“ erscheint nur, wenn der Inhalt die Datei nicht eindeutig bestimmt; jede Kandidatin zeigt Ordner, Größe und Datum der letzten Änderung. Bei „None of these“ heißt die Hauptschaltfläche „Mark as missing“. (b) Eine fehlende Datei trägt ihr Warnzeichen überall, auch am Knoten im Systemgraph. (c) Eine STEP-Datei hat in v0.1b keine Vorschau („No preview for this file type“) | (a) Konzept, „Dateiverwaltung“: gleicher Inhalt wird von selbst erkannt; `docs/design.md`, 8.12: Die Schaltfläche nennt die Aktion. (b) `docs/design.md`, Abschnitt 13, Regel 1. (c) Roadmap: v0.1b „Vorschau für Bilder, PDF und Text“, die drehbare 3D-Vorschau kommt mit v0.5 | mit den Skizzen |
| L-61 | 28.12. | **Vom Nutzer am 31.12. mit der Skizze 1 bestätigt (so gelesen, siehe „Offene Fragen“):** Eine Datei, die ein anderes Programm in den Projektordner legt, wird nicht von selbst aufgenommen. Sie steht als „Not added“ da, bis der Nutzer sie mit einem Klick aufnimmt. Das Konzept sagt dazu, von ihm bestätigt: Eine neue Datei „speichert er … direkt in den Ordner“; das bleibt möglich, kostet aber einen Klick mehr (Befund 11 der Prüfung) | Programme legen Hilfsdateien ab, die keine Liste vollständig kennt; jede bekäme ein Kürzel und stünde in jeder Liste. Der Versuch 3 hat neue Dateien ebenso als Zustand geführt. `06-speicher.md`, Abschnitt 8 | mit Skizze 1 |
| L-62 | 28.12. | Eine Datei hat einen Namen, nicht zwei: Ihr Titel ist immer ihr Dateiname. Umbenennen in der Anwendung benennt die Datei um | Derselbe Name in der Dateiansicht, im Inspector und im Dateiverwalter. `01-datenschema.md`, 7.9 | mit Skizze 1 |
| L-63 | 28.12. | Undo ändert nie eine Datei auf der Platte. Aufnehmen und Löschen sind Undo-Schritte am Modell (nach Undo des Aufnehmens steht die Datei als „Not added“ da; nach Undo des Löschens liegt sie im Papierkorb und steht als „Missing“ da, bis sie zurückgelegt ist). Umbenennen und Verschieben sind keine Undo-Schritte | Konzept: „Undo betrifft nur das Modell.“ Ein Undo, das Dateien bewegt, müsste scheitern können und stünde dann allen älteren Schritten im Weg. `06-speicher.md`, Abschnitt 8, „Undo und Dateien“ | mit Skizze 2 |
| L-64 | 28.12. | Im Kern neu: verwaltete Felder (nur das Modul setzt sie), interne Befehle (nur der Dienst führt sie aus), und was die Anwendung zu Dateien nachträgt, wird in Undo und Redo eingearbeitet. Einen Undo-Schritt überspringen bietet die Oberfläche nicht an (in v0.1a offen gelassen) | Niemand soll einen Pfad eintragen können, zu dem es keine Datei gibt; „Aufnehmen“ soll sich auch dann zurücknehmen lassen, wenn die Datei inzwischen gespeichert wurde. `02-befehle.md`, 2 und 6 | nein (reine Technik) |
| L-65 | 28.12. | Aufteilung: Das Paket `artifacts` fasst nur die Platte an; der Abgleich ist eine reine Funktion im Modul `resources`; die Vorschau ist ein Baustein der Oberfläche. Gezogene Dateien: Die Brücke tauscht sie gegen ein Token, die Pfade gehen vom Hauptprozess zum Dienst und nie durch das Fenster. Ausführbare Dateien öffnet die Anwendung nie, sie zeigt sie im Dateiverwalter | Importgrenzen; das Fenster darf nicht mehr als in v0.1a (L-27, L-36, L-23). `04-code-aufbau.md`, 2 und 4 | nein (reine Technik) |
| L-66 | 28.12. | **Zweiter Teil vom Nutzer am 31.12. geändert: Bei gleichem Namen fragt die Anwendung (ersetzen, abbrechen, beide behalten).** Der Ort der Projekte wird in den Einstellungen verlegbar; die Anwendung kopiert die Projekte selbst, prüft und legt die alten in den Papierkorb (führt L-51 aus). Liegt beim Aufnehmen schon eine Datei gleichen Namens mit anderem Inhalt da, bekommt die neue eine Zahl am Namen; nichts wird ersetzt | `06-speicher.md`, 1 und 8. Zum zweiten Punkt wird der Nutzer mit Skizze 2 gefragt, ob er lieber ersetzen will | mit Skizze 2 |
| L-67 | 28.12. | Das Beispielprojekt bekommt zehn selbst erzeugte, kleine Dateien und Verweise (seit L-68: mit AP6a); es liegen weiter keine Dateien der Vorlage im Repository | Öffentliches Repository; echte Dateien brächten die Pflichten der CERN-OHL-S und rund 15 MB; die Tests brauchen die Art der Datei, nicht ihren Inhalt. `docs/handmodell/README.md` | nein |
| L-68 | 28.12. | Der Plan hat zwölf statt neun Pakete: AP4 wird AP4a (Kern und Format) und AP4b (Abgleich und Port), AP5 wird AP5a (Platte) und AP5b (Speicherort und Schreiben), AP6 wird AP6a (Dienst und Protokoll) und AP6b (Schale). Die Probe mit zweien läuft mit AP3 und AP5b, direkt nach AP2. Das Beispielprojekt bekommt seine Dateien mit AP6a | Die genaue Architektur zeigt, wie viel in jedem Paket steckt; der Prüf-Agent hat AP4 als zu groß befunden (Befund 4). Kleinere Pakete lassen sich besser prüfen (Auswertung von v0.1a). AP5b hängt an nichts und ist deshalb der passende Partner für die Probe | mit dem Ergebnis der Prüfung |
| L-69 | 28.12. | Der Abgleich ist neu gefasst: acht Regeln in fester Reihenfolge und ein Gedächtnis im Index (was „neu“ ist, was ein Artefakt zuletzt hatte, was abgelehnt wurde). Zwei Artefakte dürfen denselben Pfad tragen; ein fehlendes hält seinen Platz nicht frei. Der Sonderfall des Versuchs fragt auch, wenn die Datei in einen anderen Ordner gewandert ist | Befunde 1, 2, 5 und 6 der Prüfung; am Code des Versuchs nachgelesen. `06-speicher.md`, Abschnitt 8; `01-datenschema.md`, Abschnitt 10 | nein (reine Technik) |
| L-70 | 28.12. | Kleinere Festlegungen aus der Prüfung: Die Sperre für interne Befehle sitzt im Kern. Der Ort der Projekte steht nie im Protokoll (eigener Aufruf). Die Liste ausführbarer Dateien steht fest im Dokument. Ein Bild im Markdown-Text nennt die Kennung der Datei, nicht ihr Kürzel. Ein Verweis auf eine Netzadresse heißt in der Oberfläche „web link“ | Befunde 9, 10, 13, 14, 17. `02-befehle.md`, `06-speicher.md`, `01-datenschema.md`, `docs/design.md` (17.6) | „web link“ mit den Skizzen |
| L-71 | 28.12. | Aus der Nachprüfung: Tragen zwei Artefakte denselben Pfad, bestimmt eine feste Regel, wem die Datei gehört (der Halter). Zieht der Nutzer eine Datei hinein, die genau einer fehlenden entspricht (gleicher Platz, gleicher Inhalt), bekommt der fehlende Eintrag sie zurück, mit seinen Verknüpfungen. Ein Ordner nimmt beim Umbenennen, Verschieben und Löschen auch seine fehlenden Einträge mit. Eine Datei, zu der gerade eine Rückfrage offen ist, lässt sich trotzdem aufnehmen | Befunde N1, N6, N7 der Nachprüfung. `06-speicher.md`, Abschnitt 8 | nein (reine Technik) |

## Fähigkeiten der Sitzung (Schritt 0)

Diese Sitzung: Modell Fable 5.2 (`claude-fable-5-2`, eingestellt und zuletzt bedient laut Abfrage der Sitzung am 28.12., 18:07 UTC), Denkstufe `xhigh`, Modus „Auto“. Kein Zusatz-Guthaben in Gebrauch (`isUsingOverage: false`). An der Sitzung hängt nur das Repository `engineering-platform`; es ist öffentlich. Rechner der Sitzung: 4 Kerne, 15 GB, Node 22.24.0 (`.node-version` nennt 22.23.5; störte in v0.1a nicht).

| Nr. | Ergebnis |
| --- | --- |
| K1 Agenten-Dateien | ja. Ein Agent vom Typ `measurer` lief (28.12., 18:10 UTC, 6 Sekunden, Kennung `a271ff6ee64105beb`). Er nennt als Modell `claude-sonnet-5-6` (Sonnet 5.6), wie in v0.1a (L-5); die Denkstufe kennt er nicht |
| K2 Arbeitsverzeichnis auf Stand der Stufe | ja. Eigenes Verzeichnis unter `.claude/worktrees/`, auf `738e19e`, dem Stand des Stufen-Zweigs beim Start |
| K3 Pull Request | ja. Pull Request Nr. 20 (`ap/v0.1b/00-start`) angelegt, mit `git merge --no-ff` und Hochladen zusammengeführt (`548341e`); GitHub zeigt ihn als zusammengeführt (18:13 UTC) |
| K4 Ereignisse der Läufe | zum Teil ja. Am Pull Request Nr. 20 kamen zwei Ereignisse an: „Benachrichtigung eingeschaltet“ (18:10 UTC) und „zusammengeführt“ (18:13 UTC, dabei schaltet sich die Benachrichtigung von selbst ab). Sie lagen in einer Warteschlange und wurden erst um 19:07 UTC gelesen, weil die Sitzung sie abholen muss (`ReadNotifications`); von selbst unterbrechen sie die Arbeit nicht. Das Ergebnis des Laufs 52355108675 (Erfolg, 18:28 UTC) kam nicht, weil der Pull Request da schon zusammengeführt war. **Folge:** Solange ein Pull Request auf einen Lauf wartet, holt die Leitung die Warteschlange regelmäßig ab und fragt den Lauf zusätzlich selbst ab. **An AP1 gezeigt (31.12., 11:46 UTC): ja.** Ein gescheiterter Auftrag am offenen Pull Request Nr. 21 kam als Ereignis und hat die wartende Sitzung geweckt. Ob auch ein Erfolg als Ereignis kommt, ist noch nicht gesehen; die Leitung fragt Läufe weiter selbst ab |
| K5 Schutzvorrichtungen | ja: Ein Befehl mit `git push --dry-run origin main` wurde von der Vorrichtung blockiert (28.12., 18:08 UTC). Beim Start der Sitzung wurde der Stand eingeblendet. Nach der ersten Zusammenfassung (31.12., gegen 11:05 UTC) erschien der Stand wieder |
| K6 Repository vollständig | zuerst nein (`git rev-parse --is-shallow-repository` ergab `true`); mit `tools/dev/git-remote.sh fetch --unshallow origin` behoben, danach `false`; alle Zweige geholt |
| K7 Manager startet Agenten | nein, wie in v0.1a. Ein Agent vom Typ `manager` (Fable 5.2, Kennung `a1dda58a768fe8c3c`) hat weder `Agent` noch `Task`; die gezielte Abfrage ergab „No matching deferred tools found“. Folge: L-59 |

## Bausteine nachgelesen (Schritt 0, Punkt 8)

- **Design:** `docs/design.md` Zeile für Zeile mit dem Abschnitt „Designkonzept“ des Konzept-Dokuments (Revision 477) verglichen, per Programm nach Angleichen von Überschriftenstufen und Leerraum: Die Abschnitte 1 bis 21 sind gleich; verschieden sind nur der Kopf („Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“) und der Schluss („Hinweise für den Bau“), die es nur im Repository gibt; beide gelesen. 17 benannte Werte aus dem Dokument gegen `docs/design/tokens/` gehalten (sieben Farben hell und dunkel, zehn Maße): alle gleich. `node build-doc.mjs --check` und `node kontrast.mjs` sind sauber (11 Blöcke aktuell, 67 Paare erreichen ihr Ziel). Aus `docs/design/` gelesen: `festlegungen.md` Teil 1 und 2, in `STAND.md` die neun Fragen, die Entscheidungen, „Auffälligkeiten“ und „Verschoben“; Teil 3 der Festlegungen und der Rest von `STAND.md` nur nach Überschriften und den Zeilen zu Dateien durchgesehen.
- **Für v0.1b offen laut Design** (`docs/design.md`, Abschnitt 20): der Aufbau des Bereichs „Files“ (F10), die Zeile einer Datei mit Vorschau (G24), Bilder und Tabellen im gelesenen Markdown. Zeichen und Wörter stehen schon in Abschnitt 13: „On this computer“ (v0.1b); „Only on GitHub“ und „Changed“ kommen erst mit v0.1c. Für „Datei fehlt“ und „Zuordnung unklar“ gibt es noch kein Zeichen und kein Wort: Das legt Schritt 0 fest und zeigt es dem Nutzer in der Skizze.
- **Electron und TypeScript:** L-58.
- **Werkzeuge von Claude Code:** Die fünf Agenten sind als Typen vorhanden; ein Aufruf kann Modell und Denkstufe mitgeben. Ein Manager kann keine Agenten starten (K7). Ereignisse eines Pull Requests lassen sich abonnieren (K4 läuft).
- **Rechner der Sitzung:** 4 Kerne, 15 GB, wie in v0.1a. Etiketten `voll` und `regeln` gibt es bei GitHub schon.

## Verbrauch

| Was | Wert | Woher |
| --- | --- | --- |
| GitHub, Dezember | 0 US-Dollar berechnet (Repository öffentlich). Stand 28.12., 18:19 UTC: 359 Läufe (Linux 1.705, Windows 1.802, macOS 1.761 Minuten), zu Privatpreisen 137,43 US-Dollar; über der Schwelle von 9 US-Dollar, dem Nutzer in v0.1a gemeldet | `tools/dev/ci-cost 2026-12` am 28.12., 18:19 UTC |
| Nutzungsgrenze | nicht erreicht. 28.12., 18:07 UTC: Fenster von fünf Stunden „allowed“, kein Zusatz-Guthaben | Abfrage der Sitzung (`get_session`) |

## Unterbrechungen und Zusammenfassungen

Keine Unterbrechung. Gespräch zusammengefasst: 1-mal (31.12., gegen 11:05 UTC, während der Bau-Agent von AP1 fertig meldete; nichts verloren, der Stand wurde eingeblendet).

## Was offen bleibt

Was in dieser Stufe behoben wird, steht mit seinem Arbeitspaket in `docs/plan/v0.1b.md`, Abschnitt 2 („Aus v0.1a übernommen“). Hier steht nur, was darüber hinaus offen ist.

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Öffnen der unsignierten Testversion an Mac und PC (Windows 11 Home) des Nutzers; Geschwindigkeit des Graphen an seinem Mac; Lesbarkeit am PC; Teile A bis O der Prüfliste von v0.1a | Geht nur an den Rechnern des Nutzers (Vorbehalt, Nr. 92) | Sobald er „Test version 4“ prüft; Funde werden in dieser Stufe behoben |
| Ob die Programme des Nutzers aus dem versteckten Ordner klaglos öffnen und speichern | Lässt sich nur an den echten Programmen zeigen (`08-klaerungen.md`, Punkt 26) | Prüfpunkt der Abnahme dieser Stufe; Ausweg ist ein sichtbarer Ordner (L-51) |
| `project.setModules`: `enabled` nimmt jedes bekannte Modul an, auch ein Kernmodul | Der Kern kennt die Art eines Moduls nicht | Bevor es Fachmodule gibt (v0.5) |
| Trägt ein neues Objekt die Kennung eines gelöschten, hält Undo einen zurückkehrenden Verweis darauf für einen alten Fehler; kein Befehl repariert ein fehlendes oder doppeltes Kürzel | Der Kern führt keine Liste gelöschter Kennungen; Umnummerieren kommt mit dem Zusammenführen | v0.1c |
| Eine von außen geschriebene Ansicht mit der Bedingung „is“ auf einem Verweis zeigt die rohe Kennung | In v0.1a hat kein Typ ein Feld der Art Verweis | Mit der ersten Spalte, die auf Objekte verweist |
| Ein Befehl an einer Ansicht mit mehreren tausend gespeicherten Lagen prüft die ganze Zeile neu (L-49); die Zeile „1.000 Lagen“ hat nur rund ein Drittel Abstand zur Grenze | Greift in den Kern ein | Wenn ein echtes Projekt so groß wird; wird ein Lauf an dieser Zeile rot: neu starten und die Schwelle prüfen |
| Die Kennung der Anwendung (`appId`) ist der Platzhalter `com.example.platform` (L-45) | Hängt am endgültigen Namen | Sobald der Nutzer den Namen festlegt, spätestens vor dem automatischen Update |
| Zahlungsmittel und Ausgabengrenze bei GitHub | Nur nötig, wenn das Repository wieder privat wird (Nr. 72, Nr. 65) | Vor einem Wechsel auf privat neu rechnen |
