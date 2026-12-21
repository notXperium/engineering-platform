# AP1 Fundament: Aufzeichnungen der leitenden Sitzung

Aus `docs/STATUS.md` hierher verschoben, als AP1 am 21.12.2026 um 23:01 UTC zusammengeführt wurde (Commit `1d348d3`). Auftrag mit beiden Korrekturrunden: `ap01-auftrag.md`. Bericht des Bau-Agenten: `ap01-bericht.md`. Prüfbericht mit zwei Nachträgen: `ap01-pruefung.md`.

Ablauf in Kürze: im Bau 20:59 bis 21:40 UTC; Prüfung 21:42 bis 22:02 („nicht bestanden“, 5 „muss“, 14 „sollte“); Korrektur Runde 1 22:06 bis 22:23; Nachprüfung 22:25 bis 22:38 („nicht bestanden“, 1 „muss“, 6 „sollte“); Korrektur Runde 2 22:40 bis 22:52; Nachprüfung 22:55 bis 23:00 („bestanden“); zusammengeführt 23:01. Kein Verstoß gegen die Architektur. Nach der Runde 2 auf `05a38b1`: Eingangskontrolle bestanden (`pnpm check` 9,5 s; `pnpm test` 309 Tests, dazu 24 und 52; 24,9 s), voller Lauf auf Linux, Mac und Windows grün, zwei Proben des Prüf-Agenten von der Leitung selbst wiederholt. Auf dem Stufen-Zweig nach dem Zusammenführen (`1d348d3`): `pnpm check` sauber (10,1 s), `pnpm test` sauber (309 Tests; 28,6 s).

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
