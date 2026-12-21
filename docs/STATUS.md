# Stand der Stufe v0.1a

Zuletzt geändert: 21.12.2026, 23:00 UTC. Zweig: `stufe-v0.1a`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`. Der Stand der Architektur-Sitzung (Stufe 0) steht in `docs/plan/stufe-0/abschluss.md`.

## Kurz

**0 von 13 Arbeitspaketen sind fertig.** Du hast dem Plan am 21.12.2026 zugestimmt. Das erste Arbeitspaket ist gebaut und geprüft. Der Bau-Agent hat die Lücken in den Schutzregeln geschlossen (Korrekturrunde 1). Bei der Nachprüfung blieb eine Lücke offen; sie ist geschlossen (Korrekturrunde 2 von höchstens 3) und wird gerade nachgeprüft.

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| AP1 Fundament | Das leere Gerüst, die automatischen Tests, der Bau der Testversion | Korrektur 2 gebaut, wird nachgeprüft |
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

**Skizzen:** Du hast am 21.12.2026 entschieden: Du bekommst eine Skizze nur noch, wenn etwas Neues darin steht, das du noch nicht freigegeben hast (Entscheidung Nr. 87). Für Fenster, Projektliste und Inspector gibt es nichts Neues zu entscheiden; drei Kleinigkeiten hat die Sitzung festgelegt und dir genannt.

**Wartet auf dich:** Die erste Testversion (noch leer) liegt bereit. Bitte einmal am Mac öffnen, wenn du magst auch am PC, und kurz Bescheid sagen. Das hält nichts auf.

**Geld bei GitHub im Dezember:** 0 US-Dollar. Das Repository ist öffentlich; dann kosten die automatischen Läufe nichts (deine Entscheidung Nr. 72).

**Unterbrechungen:** keine. Das Gespräch wurde einmal zusammengefasst; der Stand stand danach wieder vor der Sitzung.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (0 von 13 Zeilen). Auswertung fällig vor der Abnahme.

<!-- ENDE KURZTEIL -->

## Nächster Schritt

1. **Stand 23:00 UTC: Der Prüf-Agent hat die Runde 2 bestanden (zweiter Nachtrag in `ap01-pruefung.md`); zwei seiner Proben hat die Leitung selbst wiederholt, beide werden abgefangen; der volle Lauf auf `05a38b1` ist auf Linux, Mac und Windows grün (bei GitHub abgefragt). Seit `05a38b1` kamen im Stufen-Zweig nur Dokumente dazu. Als Nächstes: zusammenführen (`git merge --no-ff origin/ap/v0.1a/01-fundament`), hochladen, `pnpm check` und `pnpm test` auf dem Stufen-Zweig, Messwerte, Meldung an den Nutzer, AP2 starten.** Davor: **Stand 22:55 UTC:** Runde 2 ist fertig gemeldet (22:52 UTC, Commit `05a38b1`, Code `cac2822`, enthält `stufe-v0.1a` bei `ed96193`). Eingangskontrolle bestanden: `pnpm check` sauber (9,5 s), `pnpm test` sauber (309 Tests, dazu 24 und 52; 24,9 s); neun Dateien geändert, alle unter `tools/checks/` und `.dependency-cruiser.mjs`; eine bestehende Testdatei um sieben Zeilen erweitert. Voller Lauf auf `05a38b1`: bei GitHub abfragen. Der Prüf-Agent prüft A, B und G nach. Vorgeschichte: AP1 ist in Korrektur, Runde 2 (seit 21.12., 22:40 UTC). Die Nachprüfung der Runde 1 (Nachtrag in `ap01-pruefung.md`) ergab: alle Befunde der ersten Prüfung zu, bis auf Befund 3; neu ein Befund „muss“ (A: Die Ausnahme in `tools/checks/lint.ts` ist nicht verankert, damit lässt sich jede Regel abschalten) und sechs „sollte“ (B bis G). Die Leitung hat A an der Stelle nachgelesen (stimmt) und entschieden: A mit G, B und F werden behoben, C, D und E nicht (Gründe in `ap01-auftrag.md`, „Korrektur, Runde 2“). Der Bau-Agent `a47ecdced74bc0803` wurde fortgesetzt. Wenn er fertig meldet: Eingangskontrolle; den Prüf-Agenten `a86ffd0c123d2a5fa` fortsetzen, nur für A, B, G; voller Lauf grün auf dem letzten Commit; zusammenführen (`git merge --no-ff`), hochladen, `pnpm check` und `pnpm test` auf dem Stufen-Zweig; `tools/dev/ci-cost 2026-12`; Zeile in `messwerte.md`; Meldung an den Nutzer mit L-1, L-2, L-11 bis L-13. Danach AP2 starten (`ap02-auftrag.md` ist bis auf den Basis-Commit fertig). Bliebe nach Runde 3 noch ein Befund „muss“, wird der Nutzer gefragt.
   Für den Auftrag von AP5 vormerken (Befund F): Es gibt keine Ausnahme für übersprungene Tests. Ein Test, der nur auf einem System gilt (AP5, Punkt 7: Pfade über 260 Zeichen unter Windows), wird über eine benannte Hilfe in `packages/testing` nur dort angemeldet; der Prüf-Agent von AP5 sieht im Protokoll des Laufs nach, dass er auf diesem System wirklich lief.
2. Skizzen: Es gilt Entscheidung Nr. 87. Die Skizzen 1 bis 3 liegen in `docs/skizzen/v0.1a/` und sind die Vorlage für AP7 und AP8. Beim Schreiben der Aufträge für AP9, AP10 und AP11 den Bildschirm gegen `docs/design.md` und die Musterseiten prüfen; nur wenn etwas fehlt, eine Skizze anfertigen lassen und dem Nutzer das Neue zeigen.
3. Währenddessen: den Auftrag für AP2 vorbereiten (`docs/plan/v0.1a/ap02-auftrag.md`); die Aufträge für die Skizzen 4 bis 6 in `skizzen-auftrag.md` ergänzen. Dem Nutzer die Änderungen an der Architektur (L-6, L-7) kurz melden.
4. Wenn AP1 fertig meldet: Eingangskontrolle, Prüf-Agent, eigene Stichprobe, Probe-Pull-Requests für die Abnahmepunkte 6 und 8, Testversion über den Zweig `testversion`, dann zusammenführen und dem Nutzer die erste Testversion anbieten.

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | in Korrektur (Runde 2) seit 21.12., 22:40 UTC; Nachprüfung der Runde 1 seit 22:25 UTC; in Korrektur seit 22:06 UTC (im Bau 20:59 bis 21:40, in Prüfung 21:42 bis 22:02 UTC) | `ap/v0.1a/01-fundament` | `05a38b1` (Code: `cac2822`) | Nr. 2, Etiketten `regeln` und `voll` | Bau: `a47ecdced74bc0803`; Prüfung: `a86ffd0c123d2a5fa` | Bau: Opus 5.6 (`claude-opus-5-6`), `high`; Prüfung: Fable 5.2, `high` | 2 | laut Bericht: 1, 2, 3, 5, 7, 9, 10 erfüllt. Von der Leitung selbst belegt: 4, 6, 8 und 10. Prüf-Agent: alle zehn im Wortlaut belegt, 5 Befunde „muss“, 14 „sollte“ (davon 0 Verstöße gegen die Architektur) | – |
| 2 bis 12 (6a und 6b getrennt) | geplant | – | – | – | – | – | – | – | – |

## Eingangskontrolle AP1 (21.12., 21:42 UTC, Prüfstand auf `9a862ab`)

| Punkt | Ergebnis |
| --- | --- |
| `pnpm install --frozen-lockfile` | sauber, pnpm 12.30.1 |
| `pnpm check` | sauber, 11,4 s (Bericht: 8,8 s) |
| `pnpm test` | sauber: 247 von 247, Selbsttest des Prüfwerkzeugs 24 von 24, Schutzvorrichtungen 52 von 52; 25,9 s (Bericht: 24,2 s) |
| `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` | sauber; 9 von 9; Bild des Fensters selbst angesehen: Name, Version, Formatversion, Protokollversion, Betriebssystem |
| Geänderte Dateien | 137, alle neu bis auf eine gelöschte: `tools/handmodell-check/pnpm-lock.yaml` (das Werkzeug gehört jetzt zum Workspace). Außerhalb der genannten Ordner des Auftrags, aber im Sinn von „Workspace und Werkzeuge“: `tools/checks/**`, `tsconfig/**`, `.gitattributes`, `.node-version`, `.prettierignore`, `vitest.config.ts`. Von der Leitung angenommen; `tools/checks` wird in `04-code-aufbau.md` nachgetragen |
| Schutzliste berührt | ja, wie erwartet (`.github/`, Prüfregeln); Etikett `regeln` ist gesetzt |
| Bestehende Tests geändert oder gelöscht | nein |
| Abhängigkeiten | nur die im Auftrag erlaubten; TypeScript 6.0.3 statt 7.1.2 (mit Ausgabe begründet), `typescript-eslint` 8.76.0 |
| Bericht vollständig | ja |

Verbrauch des Bau-Agenten: 366.126 Tokens, 74 Werkzeugaufrufe, 41,5 Minuten (Angabe der Sitzung).

Aus dem Bericht nachzutragen (Leitung, vor dem Zusammenführen): Node 22.23.5 in `04-code-aufbau.md`, Abschnitt 9; TypeScript 6.0.3 in `07-pakete.md`; die Befehle `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app`, `pnpm format` in `CLAUDE.md`, Abschnitt 5; die offenen Stellen der Importtabelle (`04-code-aufbau.md`, Abschnitt 3): Zod in `protocol` (vor AP6a), `node:*` in `host` (vor AP6b), fremde Pakete in `ui`, `testing`, `extension-api`. Vorschlag des Bau-Agenten für AP7: `eslint-plugin-react-hooks` prüfen.

## Proben der Leitung zu AP1 (21.12., 21:42 bis 21:50 UTC)

Das Programmsymbol der Testversion ist ein neutraler Platzhalter (graues Feld mit hellem Rahmen), von der Leitung angesehen.

| Abnahmepunkt | Was getan | Was gesehen | Ergebnis |
| --- | --- | --- | --- |
| 4 Testversion | `ap/v0.1a/01-fundament` (`9a862ab`) in den Zweig `testversion` hochgeladen | Ablauf „Test build“, Lauf 50906096221: „Create the draft“, „Build (macos-15)“ 2:24, „Build (windows-2025)“ 2:02, „Remove drafts …“, alle grün. Release-Entwurf `testversion-1` mit `Platform-0.1.0-test.1-mac-arm64.zip` (117 MB) und `Platform-0.1.0-test.1-win-x64.exe` (122 MB). Auf dem Mac: Signatur gültig, Programm gestartet; auf Windows: installiert und gestartet; beide zeigen Version `0.1.0-test.1`. Mac-Archiv heruntergeladen und hineingesehen: Lizenzliste liegt bei, Version stimmt | erfüllt. Auffällig: Das Programm heißt im Archiv `platform.app`, nicht `Platform.app` (geht in die Korrektur) |
| 6 Wann Läufe starten | Zweig `ap/v0.1a/01-probe` ohne Pull Request hochgeladen; dann Pull Request Nr. 3 ohne Etikett; dann Etikett `voll` | Ohne Pull Request: kein Lauf. Pull Request ohne Etikett: „Checks“ mit genau einem Auftrag, „Checks (ubuntu-24.04)“. Mit `voll`: neuer Lauf 50907057973 mit drei Aufträgen (Linux, Mac, Windows). Hochladen in `testversion`: baut (siehe Punkt 4) | erfüllt |
| 8 Schutzliste | Pull Request Nr. 3 ändert `docs/architecture/README.md` um eine Leerzeile | Ohne Etikett: „Protected files“ scheitert und nennt die Datei („Protected files are changed without the label "regeln": docs/architecture/README.md“). Etikett `regeln` gesetzt: neuer Lauf grün. Etikett entfernt: wieder rot | erfüllt |
| 10 Start auf dem Rechner der Sitzung | `pnpm app:build`, `pnpm app:self-test` im Prüfstand | Bild selbst angesehen | erfüllt |

Pull Request Nr. 3 ist geschlossen, nicht zusammengeführt. Der Zweig `ap/v0.1a/01-probe` bleibt bis zum Ende der Stufe liegen.

## Prüfung und Stichprobe AP1 (21.12., 22:02 bis 22:06 UTC)

Prüf-Agent: 234.722 Tokens, 53 Werkzeugaufrufe, 19,8 Minuten. Urteil „nicht bestanden“. Stichprobe der Leitung nach `docs/arbeitsweise/README.md`, Abschnitt 8.3:

| Schritt | Ergebnis |
| --- | --- |
| Jeden Befund „muss“ an der Stelle nachgelesen | Alle fünf stimmen: Verbot von `.skip` nur in `*.test.ts(x)` (`eslint.config.mjs`, Block für Testdateien); ESLint liest nur `.ts` und `.tsx`; die Suche nach Einstellungen in `tools/checks/lint.ts` arbeitet zeilenweise; `tsconfig/test.json` und `vitest.config.ts` erfassen nicht dieselben Dateien; das Lesen der Dateiliste in `protected-files.ts` hat keinen Test. Die Zeilennummern des Prüfberichts weichen um wenige Zeilen ab, die Stellen sind eindeutig |
| Zwei Abnahmepunkte ohne Gegenprobe des Prüf-Agenten selbst gelesen | Punkt 3 (`apps/desktop/e2e/app.test.ts`): wartet auf den Zustand „ready“ und vergleicht Version, Formatversion, Protokollversion und Betriebssystem; ohne Antwort des Dienstes scheitert er. Punkt 10 (`src/main/self-test.ts`, `scripts/self-test.ts`): Rückgabewert 0 nur, wenn das Fenster das Ergebnis zeigt und ein Bild entsteht |
| Öffentliche Einstiege gegen `docs/architecture/` | `protocol`: Hülle wie `02-befehle.md`, Abschnitt 8. Fenster, Brücke, Hauptprozess: wie `04-code-aufbau.md`, Abschnitt 4; die Brücke gibt genau eine Funktion heraus. `.dependency-cruiser.mjs` Zeile für Zeile gegen die Tabelle gelesen: nirgends lockerer |
| Eine Zahl in den Rohdaten nachgeschlagen | Dauer der Aufträge im Lauf auf `ed1d259`: 1:07, 1:24, 1:58, bei GitHub abgefragt, stimmt. `tools/dev/ci-cost 2026-12` selbst ausgeführt |
| Läufe bei GitHub abgefragt | `9a862ab`: „Checks“ auf Linux, Mac, Windows und „Protected files“ grün; Pull Request Nr. 2 ohne Konflikt |

Entscheidung zu den Befunden „sollte“: 6, 7, 8, 10, 11, 12, 14, 15, 16, 17 und 19 werden behoben, 9 mit Befund 1 zusammen; 13 und 18 nicht (Gründe im Auftrag). Dazu richtet AP1 die Importregel für das Vergleichsschema ein, das AP2 über `packages/testing` braucht.

Nicht nachprüfbar von hier: ob die festen Commits der beiden fremden Aktionen (`actions/checkout`, `actions/setup-node`) zu den genannten Versionen gehören; der Zugang der Sitzung reicht nicht in fremde Repositories.

## Testversion nach der Korrektur (21.12., 22:25 bis 22:34 UTC)

| Was getan | Was gesehen |
| --- | --- |
| `be72976` in `testversion` hochgeladen, 50 Sekunden später `40c0b90` | Lauf 2 (50914171860) wurde abgebrochen; sein Auftrag „Remove drafts that are no longer needed“ lief trotzdem und hat den eigenen Entwurf `testversion-2` gelöscht (Befund 12 des Prüfberichts, im echten Lauf gesehen) |
| Lauf 3 (50914332152) auf `40c0b90` | Alle Aufträge grün. Mac: Signatur gültig, gestartet, Schritt „Check the name in the archive“ gibt `Platform.app/Contents/MacOS/Platform` aus (Befund 16). Windows: installiert und gestartet. Danach genau ein Entwurf, `testversion-3`, mit `Platform-0.1.0-test.3-mac-arm64.zip` und `Platform-0.1.0-test.3-win-x64.exe`; `testversion-1` ist gelöscht |
| Voller Lauf am Pull Request Nr. 2 auf `40c0b90` | „Checks“ auf Linux, Mac, Windows und „Protected files“ grün (bei GitHub abgefragt, 22:35 UTC) |
| Zwei eigene Gegenproben im Prüfstand | Eine Datei `.mts` mit `any`: `pnpm check` scheitert („Source files end in .ts or .tsx“). Ein Test, der über einen umbenannten Import abgeschaltet ist: der Lauf scheitert („did not run: …“) |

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

Vorgemerkt, zu stellen vor dem Auftrag für AP6a (Welle 4), als eigene Nachricht mit Möglichkeiten und Empfehlung, weil es die Importgrenzen erweitert (`docs/arbeitsweise/README.md`, Abschnitt 8.5):

- Darf `protocol` die Prüf-Bibliothek Zod einbinden, die der Fachkern schon nutzt? Möglichkeit A (Empfehlung): ja, eine Zeile der Tabelle wird erweitert; die Prüfregeln aller Nachrichten entstehen dann mit demselben Werkzeug wie im Kern. Möglichkeit B: nein, die Prüfungen werden von Hand geschrieben; mehr Code und mehr Stellen für Fehler.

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
| L-1 | 21.12. | Zweige der Arbeitspakete heißen `ap/v0.1a/NN-name`, die Skizzen liegen auf `ap/v0.1a/00-skizzen` | `docs/arbeitsweise/README.md`, Abschnitt 7.4 | noch nicht; mit der Meldung zu AP1 |
| L-2 | 21.12. | Electron bleibt für AP1 bei 45.8.2. Version 46 ist noch Beta (geplant für den 05.01.2027); nachgezogen wird, sobald sie stabil ist, spätestens vor AP12 | `07-pakete.md`, Hinweis 2; npm-Registry am 21.12. | noch nicht; mit der Meldung zu AP1 |
| L-3 | 21.12. | Das Repository ist öffentlich (bei GitHub abgefragt am 21.12.). Die Läufe kosten deshalb nichts. Der Verbrauch wird trotzdem aus den Laufzeiten gerechnet, zu den Preisen eines privaten Repositorys, und hier genannt. Die Meldung bei 9 US-Dollar gilt, sobald das Repository privat ist | Entscheidung Nr. 72; `05-teststrategie.md`, Abschnitt 7, Regel 6 | ja, mit dem Plan |
| L-4 | 21.12. | AP10 läuft auf dem Ausweichweg aus `docs/arbeitsweise/README.md`, Abschnitt 6, weil ein Manager-Agent hier keine Agenten starten kann (Probe K7). Welcher der Wege dort es wird, legt die Leitung kurz vor AP10 fest und meldet es; die Auswertung vermerkt es | Probe K7 | ja, mit dem Plan |
| L-5 | 21.12. | Die Agenten laufen mit den Modellen, die ihre Dateien nennen (`opus`, `fable`, `sonnet`). Die Sitzung nimmt dafür die neueste Fassung der Familie; beim Mess-Agenten ist das Sonnet 5.6 statt 5.5. Welche Fassung „opus“ ist, steht im Bericht von AP1. Die Agenten-Dateien bleiben unverändert (`.claude/` nur nach Rückfrage) | Probe K1; eine bestimmte Fassung lässt sich beim Start nicht wählen | ja, mit dem Plan |
| L-6 | 21.12. | Architektur an drei Stellen an das freigegebene Design angeglichen (D-1 bis D-3 oben). Dazu neu festgelegt: Ein doppeltes Kürzel ist ein Befund der Stufe „Warning“; der Zeitpunkt des letzten Öffnens liegt in `local/state.json`; die Zahl der Objekte in der Projektliste wird beim Auflisten gezählt, nie gespeichert | `docs/design/STAND.md`, Auffälligkeiten 4, 5 und 9. Leicht umkehrbar, nichts Verbindliches betroffen | ja, am 21.12. |
| L-7 | 21.12. | Testhilfen für Bausteine der Oberfläche in `07-pakete.md` aufgenommen: `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom` (alle MIT, 2026 veröffentlicht) | `04-code-aufbau.md`, Abschnitt 3, nennt Testing Library; in `07-pakete.md` fehlte der Eintrag | ja, am 21.12. |
| L-8 | 21.12. | Der Kopf des Inspectors (Symbol, Kennung, Titel) bleibt beim Rollen stehen | In `docs/design.md`, Abschnitt 11, nicht festgelegt; so bleibt immer sichtbar, welches Objekt gezeigt wird | ja, am 21.12. |
| L-9 | 21.12. | Die Prüfleiste ist zugeklappt, wenn ein Projekt zum ersten Mal geöffnet wird; danach gilt, was der Rechner sich gemerkt hat | `docs/design.md`, Abschnitte 7.5 und 7.8, nennen den Anfangszustand nicht. Zugeklappt nimmt sie keinen Platz weg und zeigt trotzdem die Zähler | ja, mit Skizze 1 und am 21.12. noch einmal |
| L-10 | 21.12. | Die Liste der Projekte ist nach „Last opened“ sortiert, das zuletzt geöffnete oben | `docs/design.md`, Abschnitt 7.7, nennt keine Sortierung | ja, am 21.12. |
| L-11 | 21.12. | Die Tabelle der Importgrenzen (`04-code-aufbau.md`, Abschnitt 3) wird streng gelesen: Was nicht unter „Darf importieren“ steht, ist verboten. Dazu festgehalten, was die Tabelle nicht nennt, der Aufbau aber braucht: `ui` und die Oberflächen-Seiten der Module dürfen die Bibliotheken der Oberfläche aus `07-pakete.md` einbinden; `testing` darf `node:*` und das Testwerkzeug; `host` bleibt ohne `node:*`, Schreiben auf die Platte geht über `store` oder einen Zugang von `apps/desktop`. Nichts wurde gelockert | Bericht AP1, Abschnitt 6. Die Regeln in `pnpm check` sind genau so gebaut | noch nicht; mit der Meldung zu AP1 |
| L-12 | 21.12. | TypeScript 6.0.3 statt 7.1.2, weil das Stil-Werkzeug (`typescript-eslint`) mit Version 7 abbricht. Node 22.23.5 für Entwicklung und Läufe. Beides in `07-pakete.md` und `04-code-aufbau.md` eingetragen. Neue Befehle in `CLAUDE.md`, Abschnitt 5 | Bericht AP1, Abschnitt 5; in `07-pakete.md`, Hinweis 1, so vorgesehen | noch nicht; mit der Meldung zu AP1 |
| L-13 | 21.12. | Die Importregeln werden an drei Stellen strenger, nach der Prüfung von AP1: Der Code des Fensters in `apps/desktop/src/renderer` darf nur einbinden, was im Fenster laufen soll (eigene Zeile in der Tabelle); ein relativer Import über Paketgrenzen ist verboten; `testing` darf keine beliebigen npm-Bibliotheken, dafür das Vergleichsschema aus `tools/handmodell-check` (Plan, AP2). Die Schutzliste wächst um `tools/handmodell-check/`, `apps/desktop/scripts/`, jede `CLAUDE.md` und `.mcp.json` | Prüfbericht AP1, Befunde 7, 8 und 15. Hält nur fest, was `04-code-aufbau.md`, Abschnitte 3 und 4, schon meint; nichts wird gelockert | noch nicht; mit der Meldung zu AP1 |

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
| GitHub, Dezember | 0 US-Dollar (Repository öffentlich). Bisher drei Läufe am Pull Request Nr. 2, jeder Auftrag unter zwei Minuten. Der Wert zu den Preisen eines privaten Repositorys wird nach dem Zusammenführen von AP1 mit `tools/dev/ci-cost` gerechnet | Läufe bei GitHub, 21.12. |
| Nutzungsgrenze | nicht erreicht | – |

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
| Punkte späterer Stufen | Stehen in `docs/plan/stufe-0/abschluss.md`, „Offen geblieben“ | v0.1b, v0.1c |
