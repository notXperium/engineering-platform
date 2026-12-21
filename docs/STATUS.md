# Stand der Stufe v0.1a

Zuletzt geändert: 21.12.2026, 21:17 UTC. Zweig: `stufe-v0.1a`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`. Der Stand der Architektur-Sitzung (Stufe 0) steht in `docs/plan/stufe-0/abschluss.md`.

## Kurz

**0 von 13 Arbeitspaketen sind fertig.** Du hast dem Plan am 21.12.2026 zugestimmt. Das erste Arbeitspaket wird gebaut, und die ersten drei Skizzen entstehen.

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| AP1 Fundament | Das leere Gerüst, die automatischen Tests, der Bau der Testversion | wird gebaut |
| AP2 Kern: Modell | Das Datenmodell als Code | als Nächstes |
| AP3 Kern: Befehle | Jede Änderung als Befehl, mit Rückgängig | wartet |
| AP5 Speicher | Das Projekt sicher auf der Platte | wartet |
| AP4 Module | Elemente, Schnittstellen, Anforderungen, Notizen als Befehle | wartet |
| AP6a Protokoll | Der Vertrag zwischen Fenster und Hintergrund | wartet |
| AP7 Fenster | Das Fenster mit seinen festen Zonen und die Liste der Projekte | wartet |
| AP6b Dienst | Die Anwendung läuft ohne Fenster | wartet |
| AP10 Systemgraph | Der Graph als Editor | wartet |
| AP9 Tabellen | Tabellen und Strukturbaum | wartet |
| AP8 Inspector | Angaben zum gewählten Objekt | wartet |
| AP11 Suche | Suche, Befehlspalette, Kontextmenü | wartet |
| AP12 Abnahme | Tests der ganzen Anwendung, Testversion, Prüfliste für dich | wartet |

**Skizzen:** 1 von 6 gezeigt. Skizze 1 (das Fenster) wartet auf dein Ja. Die Skizzen 2 und 3 sind fertig und kommen danach.

**Wartet auf dich:** deine Antwort, wie es mit den Skizzen weitergeht: alle sechs wie geplant, oder nur noch die, in denen etwas Neues steht. Bis dahin wartet auch Skizze 1 (das Fenster).

**Geld bei GitHub im Dezember:** 0 US-Dollar. Das Repository ist öffentlich; dann kosten die automatischen Läufe nichts (deine Entscheidung Nr. 72).

**Unterbrechungen:** keine.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (0 von 13 Zeilen). Auswertung fällig vor der Abnahme.

<!-- ENDE KURZTEIL -->

## Nächster Schritt

1. AP1 läuft (Bau-Agent). Der Pull Request Nr. 2 ist angelegt, das Etikett `regeln` gesetzt, die Benachrichtigung eingeschaltet. Nach dem ersten grünen Linux-Lauf das Etikett `voll` setzen. Kommt kein Ereignis, obwohl ein Lauf fertig ist: K4 auf „nein“ setzen und Läufe mit einem wartenden Befehl im Hintergrund abfragen.
2. Skizzen: Skizze 1 ist dem Nutzer gezeigt; auf seine Antwort warten, dann Skizze 2 zeigen (liegt fertig in `docs/skizzen/v0.1a/02a` bis `02c`), dann Skizze 3. Skizze 3 ist geändert (Element „Enclosure“) und zusammengeführt; vor dem Zeigen das Bild `03-inspector-hell.png` selbst ansehen. Offener Punkt des Skizzen-Agenten dazu: Der Titel einer Anforderung wird im Abschnitt „Requirements“ gekürzt, weil rechts ihr Stand als Wort steht.
3. Währenddessen: den Auftrag für AP2 vorbereiten (`docs/plan/v0.1a/ap02-auftrag.md`); die Aufträge für die Skizzen 4 bis 6 in `skizzen-auftrag.md` ergänzen. Dem Nutzer die Änderungen an der Architektur (L-6, L-7) kurz melden.
4. Wenn AP1 fertig meldet: Eingangskontrolle, Prüf-Agent, eigene Stichprobe, Probe-Pull-Requests für die Abnahmepunkte 6 und 8, Testversion über den Zweig `testversion`, dann zusammenführen und dem Nutzer die erste Testversion anbieten.

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | im Bau seit 21.12., 20:59 UTC | `ap/v0.1a/01-fundament` | – | Nr. 2, Etikett `regeln` | Bau: `a47ecdced74bc0803` | Opus, `high` | 0 | – | – |
| 2 bis 12 (6a und 6b getrennt) | geplant | – | – | – | – | – | – | – | – |

## Skizzen

Skizzen-Agent der Runde 1 (Skizzen 1 bis 3): Kennung `af4eeac3ce2a7abbf`, Zweig `ap/v0.1a/00-skizzen`, gestartet am 21.12., 20:59 UTC, Basis `72231bb`.

| Nr. | Bildschirm | Für | Zustand |
| --- | --- | --- | --- |
| 1 | Fenster mit seinen festen Zonen | AP7 | fertig (`docs/skizzen/v0.1a/01-fenster`), dem Nutzer gezeigt am 21.12., wartet auf sein Ja |
| 2 | Projektliste, Dialog „Projekt anlegen“, Projekteinstellungen | AP7 | fertig (`02a`, `02b`, `02c`), von der Leitung angesehen, noch nicht gezeigt |
| 3 | Inspector | AP8 | fertig (`03-inspector`, Element „Enclosure“, Commit `a840e51`); die Leitung sieht das Bild an, bevor sie es zeigt; noch nicht gezeigt |
| 4 | Tabelle und Strukturbaum | AP9 | geplant |
| 5 | Systemgraph mit gehobener Linie, Kopfzeile und Knotenpunkt | AP10 | geplant |
| 6 | Suche, Befehlspalette, Kontextmenü | AP11 | geplant |

## Offene Fragen an den Nutzer

Der Nutzer hat dem Plan am 21.12.2026 um 20:56 UTC zugestimmt („Plan freigeben“).

| Frage | Gestellt | Was davon abhängt |
| --- | --- | --- |
| Skizze 1 von 6 (Fenster): Passt die Anordnung? Soll die Prüfleiste beim ersten Öffnen eines Projekts zugeklappt (Empfehlung) oder aufgeklappt sein? | 21.12., 21:05 UTC | Auftrag für AP7. Kein laufendes Arbeitspaket wartet darauf |
| Der Nutzer fragte am 21.12., 21:17 UTC: „hat die design sitzung die designs nicht schon bearbeitet?“ Rückfrage der Leitung: A alle sechs Skizzen wie geplant, mit Ja je Skizze; B (Empfehlung) nur noch zeigen, was über die freigegebenen Muster hinausgeht, den Rest direkt nach den Mustern bauen; C keine Skizzen. Betrifft Entscheidung Nr. 42 und die Startanweisung | 21.12., 21:17 UTC | Ob die Skizzen 2 bis 6 einzeln vorgelegt werden. Kein laufendes Arbeitspaket wartet darauf |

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
| L-1 | 21.12. | Zweige der Arbeitspakete heißen `ap/v0.1a/NN-name`, die Skizzen liegen auf `ap/v0.1a/00-skizzen` | `docs/arbeitsweise/README.md`, Abschnitt 7.4 | mit dem Plan |
| L-2 | 21.12. | Electron bleibt für AP1 bei 45.8.2. Version 46 ist noch Beta (geplant für den 05.01.2027); nachgezogen wird, sobald sie stabil ist, spätestens vor AP12 | `07-pakete.md`, Hinweis 2; npm-Registry am 21.12. | mit dem Plan |
| L-3 | 21.12. | Das Repository ist öffentlich (bei GitHub abgefragt am 21.12.). Die Läufe kosten deshalb nichts. Der Verbrauch wird trotzdem aus den Laufzeiten gerechnet, zu den Preisen eines privaten Repositorys, und hier genannt. Die Meldung bei 9 US-Dollar gilt, sobald das Repository privat ist | Entscheidung Nr. 72; `05-teststrategie.md`, Abschnitt 7, Regel 6 | mit dem Plan |
| L-4 | 21.12. | AP10 läuft auf dem Ausweichweg aus `docs/arbeitsweise/README.md`, Abschnitt 6, weil ein Manager-Agent hier keine Agenten starten kann (Probe K7). Welcher der Wege dort es wird, legt die Leitung kurz vor AP10 fest und meldet es; die Auswertung vermerkt es | Probe K7 | mit dem Plan |
| L-5 | 21.12. | Die Agenten laufen mit den Modellen, die ihre Dateien nennen (`opus`, `fable`, `sonnet`). Die Sitzung nimmt dafür die neueste Fassung der Familie; beim Mess-Agenten ist das Sonnet 5.6 statt 5.5. Welche Fassung „opus“ ist, steht im Bericht von AP1. Die Agenten-Dateien bleiben unverändert (`.claude/` nur nach Rückfrage) | Probe K1; eine bestimmte Fassung lässt sich beim Start nicht wählen | mit dem Plan |
| L-6 | 21.12. | Architektur an drei Stellen an das freigegebene Design angeglichen (D-1 bis D-3 oben). Dazu neu festgelegt: Ein doppeltes Kürzel ist ein Befund der Stufe „Warning“; der Zeitpunkt des letzten Öffnens liegt in `local/state.json`; die Zahl der Objekte in der Projektliste wird beim Auflisten gezählt, nie gespeichert | `docs/design/STAND.md`, Auffälligkeiten 4, 5 und 9. Leicht umkehrbar, nichts Verbindliches betroffen | mit der nächsten Nachricht |
| L-7 | 21.12. | Testhilfen für Bausteine der Oberfläche in `07-pakete.md` aufgenommen: `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom` (alle MIT, 2026 veröffentlicht) | `04-code-aufbau.md`, Abschnitt 3, nennt Testing Library; in `07-pakete.md` fehlte der Eintrag | mit der nächsten Nachricht |
| L-8 | 21.12. | Der Kopf des Inspectors (Symbol, Kennung, Titel) bleibt beim Rollen stehen. Wird dem Nutzer in Skizze 3 gezeigt | In `docs/design.md`, Abschnitt 11, nicht festgelegt; so bleibt immer sichtbar, welches Objekt gezeigt wird | mit Skizze 3 |

## Fähigkeiten der Sitzung (Schritt 0)

| Nr. | Ergebnis |
| --- | --- |
| K1 Agenten-Dateien | ja. Ein Agent vom Typ `measurer` lief. Er meldet als Modell Sonnet 5.6 (`claude-sonnet-5-6`); die Arbeitsweise nennt Sonnet 5.5. Die Denkstufe ließ sich nicht ablesen. Siehe L-5 |
| K2 Arbeitsverzeichnis auf Stand der Stufe | ja. Eigenes Verzeichnis unter `.claude/worktrees/`, auf `ec0929d`, dem Stand des Stufen-Zweigs beim Start |
| K3 Pull Request | ja. Pull Request Nr. 1 (`ap/v0.1a/00-start`) angelegt, mit `git merge --no-ff` und Hochladen zusammengeführt (`4de72e7`); GitHub zeigt ihn als zusammengeführt |
| K4 Ereignisse der Läufe | Benachrichtigung für Pull Request Nr. 2 eingeschaltet am 21.12.; ob Ereignisse ankommen, zeigt der erste Lauf |
| K5 Schutzvorrichtungen | ja: `git push --dry-run origin main` wurde blockiert. Das Einblenden des Stands hat beim Start der Sitzung funktioniert; nach der ersten Zusammenfassung wird es noch einmal geprüft |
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
| GitHub, Dezember | 0 US-Dollar; noch kein Lauf | – |
| Nutzungsgrenze | nicht erreicht | – |

## Unterbrechungen und Zusammenfassungen

- Keine Unterbrechung.
- Gespräch zusammengefasst: 0-mal seit Beginn dieser Sitzung.

## Was offen bleibt

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Öffnen einer unsignierten Testversion am echten Mac und PC | Geht nur an den Rechnern des Nutzers | Mit der ersten Testversion nach AP1 |
| Welches Windows der PC des Nutzers hat | Nicht genannt. Annahme: üblicher PC mit 64 Bit | Spätestens mit der ersten Testversion |
| Geschwindigkeit des Graphen auf dem Mac des Nutzers | Die Rechner von GitHub haben keine Grafikkarte | Bei der Abnahme |
| Designvorgaben am Windows-PC | Der Nutzer wollte eine Musterseite dort noch öffnen | Mit der ersten Testversion |
| Punkte späterer Stufen | Stehen in `docs/plan/stufe-0/abschluss.md`, „Offen geblieben“ | v0.1b, v0.1c |
