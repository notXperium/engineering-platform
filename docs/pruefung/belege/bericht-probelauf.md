# Bericht: Probelauf der Startnachricht für die leitende Sitzung v0.1a

Stand: 21.12.2026. Unterlagen: frische Kopie des Repositorys (`/home/user/work/probelauf/repo`, Zweig `main`, Commit 87883fe) und der Export des Konzept-Dokuments (`/home/user/work/pruefung/konzept-aktuell.md`). Im Repository ist nichts geändert (`git status` leer). Hilfsdateien: `/home/user/work/probelauf/arbeit/`.

## 1. Urteil

Ja, die echte Sitzung kann mit dieser Startnachricht starten. Heute bleibt sie richtig stehen, weil das Designkonzept fehlt; die Zeichen dafür sind eindeutig, und die Startnachricht ist wortgleich mit Startanweisung Nr. 4 im Konzept-Dokument. Nach der Design-Runde kommt sie durch Schritt 0 und AP1, muss dabei aber an etwa zehn Stellen raten. Vier Stellen sollten vorher behoben werden: das Zusammenführen der Design-Runde in den Hauptzweig (Nr. 1), der Kopf der Datei `manager.md` (Nr. 2), AP7 gegen AP6b (Nr. 3) und AP12 (Nr. 4).

## 2. Befunde

Schwere: **A** = hält die Sitzung auf, **B** = kostet Zeit oder führt in die Irre, **C** = klein.

| Nr. | Schwere | Ort mit Zeile | Zitat | Vorschlag |
| --- | --- | --- | --- | --- |
| 1 | A | `docs/design/start/PROMPT-design-sitzung.txt:45` gegen `CLAUDE.md:51` und `.claude/hooks/block-main-push.sh:31` | „… führst nach meinem Ja den Zweig design in den Hauptzweig zusammen.“ gegen „In den Hauptzweig lädt nur die leitende Sitzung hoch“ | Die Vorrichtung sperrt `git push origin main` für jede Sitzung. Der einzige Weg (`PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main`) steht nur in `docs/arbeitsweise/README.md:178`, und zwar für die Leitung. Die Design-Sitzung wird angehalten oder rät. Liegt das Design dann nicht im Hauptzweig, findet v0.1a dort „Noch leer“ und beginnt nicht (Voraussetzung 3). Der Design-Startanweisung den Befehl nennen und `CLAUDE.md` §4 um eine Ausnahme ergänzen: „nach dem Ja des Nutzers auch die Design-Sitzung“ |
| 2 | B | `.claude/agents/manager.md:3` | `description: … das die leitende Sitzung ihm gibt: zerlegt es …` | Kein gültiges YAML: „: “ steht in einem Wert ohne Anführungszeichen (`yaml.safe_load` scheitert, nachgeprüft). Der Agent `manager` lädt dann vielleicht nicht. K7 scheitert dann, und die Leitung hält das für „verschachtelte Agenten gehen nicht“. Die Manager-Probe würde so verfälscht. Die Beschreibung in Anführungszeichen setzen. Die anderen vier Dateien sind gültiges YAML |
| 3 | B | `docs/plan/v0.1a.md:170`, `:177`, `:178`; `docs/arbeitsweise/README.md:163` | AP7 „Hängt ab von: AP1 und AP6 Teil a“; Abnahmepunkt 5 „… gegen den echten Dienst“; Punkt 6 „Diagnosedatei speichern“ | Den echten Dienst und `app.saveDiagnostics` baut AP6b (Welle 5). AP7 kann in Welle 4 nicht fertig werden. Damit können AP8 bis AP10 nach `README.md` §6, Schritt 1 („Vorgänger zusammengeführt“) nicht starten. Für AP7 dieselbe Regel wie bei AP8 bis AP10 eintragen: Diese Punkte werden geprüft, sobald AP6b zusammengeführt ist. Wahrscheinlich gilt das auch für die Punkte 7 und 8 |
| 4 | B | `docs/plan/v0.1a.md:254`, `:260`, `:262`, `:263`; `docs/arbeitsweise/README.md:174`, `:176` | AP12: „Prüfliste … Testversion … Übergabe in docs/STATUS.md, Plan für v0.1b“; Punkt 3: „Die Stufe gilt erst danach als abgenommen“ | Das ist ein Kreis: Das Ende der Stufe verlangt zuerst, dass AP12 zusammengeführt ist, aber die Punkte 3, 5 und 6 von AP12 sind erst nach Testversion, Auswertung und Abnahme erfüllbar. Die Zeile von AP12 in `messwerte.md` entsteht erst beim Zusammenführen. Dazu sind Übergabe, `STATUS.md`, Plan v0.1b, Prüfliste und Testversion Aufgaben der Leitung, nicht eines Bau-Agenten. AP12 teilen: Bau-Teil (Punkte 1, 2, 4) als Paket, die Punkte 3, 5 und 6 als Schritte der Leitung unter „Ende der Stufe“ |
| 5 | B | Startnachricht Zeile 25; `README.md:136` bis `:150` | „Deine erste Antwort enthält … ob du Agenten starten, ins Code-Repository schreiben, Zweige hochladen und zusammenführen kannst“ | Belegen lässt sich das erst mit K1 bis K3, und die kommen nach der ersten Antwort. Die erste Antwort ist so eine Vermutung. Entweder K1 und `git ls-remote` vor der ersten Antwort, oder „nach Augenschein; belegt mit den Proben danach“ |
| 6 | B | `README.md:146`, `:147` gegen `:138` | K3: „Der erste eigene Beitrag (Stand und Plan der Stufe) läuft als Pull Request `ap/<stufe>/00-start`“; Nr. 3: „`docs/STATUS.md` … beides hochladen“ | Zwei Wege für dieselbe Datei. K4 („Am Pull Request aus K3 die Benachrichtigung einschalten“) prüft nichts, solange es keine Abläufe bei GitHub gibt; die baut erst AP1. Festlegen: Nr. 3 direkt in `stufe-v0.1a`; K3 mit einer kleinen Änderung, etwa `verlauf.md`; K4 erst am Pull Request von AP1 |
| 7 | B | `.claude/agents/manager.md:41` gegen `README.md:150` | „Du startest nur Agenten vom Typ `builder`“ gegen K7: „Einen `manager` … einen `measurer` zu starten“ | Der Manager verweigert die Probe vielleicht nach seiner eigenen Regel. K7 mit einem `builder` machen, der nur `git log -1 --oneline` ausgibt, oder `manager.md` um eine Ausnahme für die Probe ergänzen |
| 8 | B | `docs/plan/v0.1a.md:67`, `:69`, `:71`; `.claude/agents/builder.md:38` | AP1 Punkt 4 „Ein Lauf erzeugt einen Release-Entwurf“, Punkt 6 und Punkt 8 (Pull Request mit und ohne Etikett `regeln`) | Der Bau-Agent darf keine Läufe auslösen und keine Pull Requests oder Etiketten anlegen. Wer `ap/v0.1a/01-fundament:testversion` hochlädt, wer die Etiketten `voll` und `regeln` bei GitHub anlegt und wer den Probe-Pull-Request für Punkt 8 öffnet, steht nirgends. `README.md:153` nennt nur `stufe-<Stufe>:testversion`. Im Plan oder in `README.md` §6 ergänzen: Diese Schritte macht die Leitung, und der Bau-Agent meldet, wann sie fällig sind |
| 9 | B | `docs/plan/v0.1a.md:59`; `.claude/agents/builder.md:33` | „AP1 legt die Node-Version … fest und trägt sie in `04-code-aufbau.md`, Abschnitt 9, ein“; „Der Befehl, mit dem die gebaute Anwendung … startet, kommt in `CLAUDE.md`, Abschnitt 5“ | Der Bau-Agent darf `CLAUDE.md` und `docs/architecture/` nicht anfassen, außer der Auftrag nennt sie. Außerdem lässt die Schutzliste solche Pull Requests ohne `regeln` scheitern. Festlegen, dass die Leitung beides nach dem Bericht einträgt (so im AP1-Auftrag unten) |
| 10 | B | `docs/architecture/07-pakete.md:13` bis `:50`; `CLAUDE.md:105` | AP1 verlangt ESLint, Prettier, dependency-cruiser und eine Liste der Lizenzen aus dem Bau | ESLint, typescript-eslint, Prettier, `@vitejs/plugin-react` und ein Werkzeug für die Liste der Lizenzen sind nicht geprüft. Schrift und Symbolsatz trägt erst die Design-Runde ein. Nach `CLAUDE.md` §7 muss die Leitung das vor AP1 nachholen. Die Lücke vorher in `07-pakete.md` schließen |
| 11 | B | `docs/plan/v0.1a.md:146` bis `:163` | „Größe: Teil a klein, Teil b groß“; ein gemeinsamer Satz Abnahmepunkte 1 bis 9 | Es fehlt, welche Abnahmepunkte zu AP6a gehören, welcher Zweig gilt (`06a-…`?) und wie die Dateien heißen (`ap06a-auftrag.md`?). Die Vorlage zeigt für 6a „–“. Im Plan festlegen: Für 6a gelten das Protokoll, die Prüfregeln und der Ersatz-Dienst, mit eigenen Punkten |
| 12 | B | `.claude/agents/sketcher.md:23`; Startnachricht Zeile 41; `README.md:282` bis `:287` | „Ablage: `docs/skizzen/<stufe>/…` auf dem Zweig, den der Auftrag nennt“; „Andere Zweige legst du nicht an“ | Für Skizzen gibt es keinen erlaubten Zweig. Nur die Leitung lädt in `stufe-v0.1a` hoch. Offen ist auch, wie die Leitung dem Nutzer in einer Cloud-Sitzung ein Bild zeigt („[Bild]“, `vorlagen.md:741`) und womit der Agent das PNG erzeugt, solange es AP1 und Playwright noch nicht gibt. Festlegen: Die Leitung übernimmt die Dateien in `stufe-v0.1a`, und der Nutzer bekommt eine Adresse bei GitHub |
| 13 | B | `docs/plan/v0.1a.md:167`; `docs/design/form-des-ergebnisses.md:13`, `:104` | „die Dateien ziehen nach `packages/ui` um; danach verweist `docs/design.md` dorthin“ | Die Musterseiten in `docs/design/muster/` benutzen `docs/design/tokens/tokens.css`. Ein Umzug macht sie kaputt, und der Skizzen-Agent liest `tokens/` (`sketcher.md:14`). Kopieren oder erzeugen statt umziehen; `docs/design/tokens/` bleibt die Quelle |
| 14 | B | `README.md:272` gegen `docs/architecture/04-code-aufbau.md:90` | „`host/**` und `apps/desktop/**` AP6b“ gegen „`apps/desktop` meldet die Oberflächen-Seiten aller Module beim Start bei `ui` an“ | AP7 bis AP10 müssen in `apps/desktop` anmelden, aber diese Datei gehört AP6b, und bei AP7 fehlt `apps/desktop` unter „Pakete“. Im Plan die Anmelde-Datei als gemeinsame Datei nennen, in die man nur Zeilen hinzufügt |
| 15 | B | `docs/STATUS.md:19` bis `:21`, `:39`; `docs/pruefung/README.md:14`, `:15`, `:115` | „Prüfung nach Stufe 0 (läuft)“; D und E „steht aus“; „Beim Zusammenführen ist … auf ‚abgeschlossen' zu setzen“ | Die Prüfung liegt im Hauptzweig, aber beide Dateien zeigen einen alten Stand. Den Vorschlag, die Arbeitsweise zu übernehmen, erwähnt `STATUS.md` gar nicht. Die Leitung liest `STATUS.md` als Zweites und ein zweites Mal über die Vorrichtung beim Start. Sie fragt dann vielleicht, ob die Prüfung noch läuft. Vor dem Start nachziehen |
| 16 | B | Konzept-Export Zeile 416 gegen `SO-STARTEST-DU.md:167` und `README.md:177` | Konzept: „Für eine spätere Stufe steht ‚v0.1a' an allen zehn Stellen der Anweisung durch die jeweilige Stufe ersetzt“; SO-STARTEST: Ersetzen in der Datei für v0.1b | Es gibt zwei Vorlagen mit verschiedenem Punkt 6: In der Datei für v0.1a steht „AP10 läuft als Probe mit einem Manager-Agenten“. Wer im Text von v0.1a ersetzt, trägt die Manager-Probe in v0.1c weiter. Im Konzept auf die Datei für v0.1b verweisen. Dort steht auch „alle drei Anweisungen“; es sind vier Dateien |
| 17 | B | `PROMPT-neue-sitzung-mitten-in-v0.1a.txt:49` | „Für jedes Arbeitspaket, das laut docs/STATUS.md im Bau oder in Prüfung war: … starte einen neuen Agenten mit dem alten Auftrag und dem Zusatz ‚Fortsetzung'“ | Ein Paket in Prüfung braucht einen neuen Prüf-Agenten, keinen Bau-Agenten. Bei AP10 braucht es einen neuen Manager (`README.md:238`). Es fehlt auch, die Benachrichtigung für offene Pull Requests wieder einzuschalten (K4, `README.md:401`). Den Satz nach Rolle aufteilen |
| 18 | C | Startnachricht Zeile 52 gegen Zeile 30; `README.md:139` | „Ist docs/design.md leer oder steht dort noch ‚Noch leer', obwohl das Dokument den Abschnitt ‚Designkonzept' hat, lässt du ihn … übertragen“ | Diesen Fall hält schon Voraussetzung 3 an („docs/design.md gefüllt“). Der Ausweg greift nie. Entweder streichen, oder Voraussetzung 3 auf Konzept und `STAND.md` beschränken |
| 19 | C | `README.md:332` gegen `docs/plan/v0.1a.md:59`, `:70` | Schutzliste ohne `.claude/`; im Plan mit `.claude/`. Punkt 7 nennt `.only` und `eslint-disable` nicht | Die Listen angleichen |
| 20 | C | `SO-STARTEST-DU.md:81` | „Dass alle vier Voraussetzungen erfüllt sind.“ | Die Startnachricht hat fünf Punkte, einer davon entfällt bei v0.1a. „Alle Voraussetzungen“ schreiben |
| 21 | C | `vorlagen.md:546` | „Der Stand der vorigen Stufe wandert nach `docs/plan/<vorige Stufe>/abschluss.md`“ | Für Stufe 0 ist der Ordnername offen (`docs/plan/stufe-0/`?). Nennen |
| 22 | C | `vorlagen.md:601` bis `:604`, `:621` bis `:631`, `:407` | „AP1 … 5 von 5“, „AP2 … 5 von 5“, „AP5 … 9 von 9“; Tabelle K1 bis K6; „8 erfüllt“ | Der Plan hat 10, 7 und 12 Punkte. K7 fehlt in der Tabelle. Punkt 8 von AP3 entfällt. Die Beispiele sind als erfunden gekennzeichnet, aber die Leitung übernimmt die Form. Angleichen |
| 23 | C | `docs/plan/v0.1a.md:245` gegen `:249` und `:268` bis `:272` | AP11 „Hängt ab von: AP7, AP4 und AP6 Teil b“; Punkt 3: Kontextmenü „in Graph, Tabelle und Baum“ | Das braucht auch AP9 und AP10, wie im Schaubild. Ergänzen |
| 24 | C | `docs/architecture/07-pakete.md:57`; `README.md:407` | „Jede Stufe beginnt deshalb mit der Frage, ob Electron nachgezogen wird“ (Version 46 am 05.01.2027); „Vor jeder Stufe einmal nachlesen“ | Steht nicht in Schritt 0. Aufnehmen |
| 25 | C | `docs/recherche/testversionen-workflow-vorschlag.yml:4` | „Auslöser: Tag ‚v*' … oder Handstart“, dazu Intel-Mac | Das ist überholt (`testversionen.md:153`). Ein Bau-Agent könnte es als Vorlage nehmen. Oben als überholt kennzeichnen |
| 26 | C | `README.md:13`, `:323`; `vorlagen.md:563` | „zwölf Arbeitspakete“ gegen „13 Paketen“, „5 von 13“ | Einmal sagen: 12 Pakete, als 13 gezählt, weil AP6 aus a und b besteht |
| 27 | C | `README.md:251` | „‚Allein' heißt: derselbe Lauf …, während kein Bau-Agent arbeitet“ | In Welle 5 gibt es diesen Zeitpunkt vielleicht nie. Zulassen, dass der Vergleichswert aus einer früheren Welle stammt |
| 28 | C | `docs/plan/v0.1a.md:78`, `:123` | Vergleichsschema aus `tools/handmodell-check/src/schema.ts` in Tests von `core` und den Modulen | Wie ein Paket aus `tools/` lädt, regelt die Tabelle der Importgrenzen nicht. Ebenso ist offen, ob `tools/handmodell-check` Teil des Workspace wird (es hat einen eigenen Lockfile). Im AP1-Auftrag festlegen |
| 29 | C | `.claude/agents/reviewer.md:7` | `tools: Read, Grep, Glob, Bash` | Für die Gegenproben (Fehler einbauen) fehlt `Edit`; es geht nur über `sed` in Bash. `Edit` und `Write` erlauben; „nichts am Zweig ändern“ regelt der Text |
| 30 | C | Kopfzeilen in `.claude/agents/*` und `.claude/settings.json:3` | `model: fable`, `effort`, `experimental: cacheTtl`, `worktree.baseRef` | Bekannt sind mir `name`, `description`, `model` (opus, sonnet), `tools`, `disallowedTools` und `isolation`. Nicht sicher bin ich bei: dem Kürzel `fable`, dem Feld `effort`, dem Feld `experimental.cacheTtl` und der Einstellung `worktree.baseRef`. Für `effort` und `baseRef` gibt es die Proben K1 und K2; für `fable` und `cacheTtl` keine. In K1 auch prüfen, mit welchem Modell ein `reviewer` antwortet |

Technische Proben, wirklich ausgeführt:

- `bash tools/dev/guards.test.sh` ergibt `passed: 52, failed: 0`.
- Das Prüfwerkzeug nach `CLAUDE.md` §5 lief in einer Kopie unter `/home/user/work/probelauf/arbeit/repo-kopie`, damit `node_modules` nicht im Repository entsteht. Ergebnis: „gueltig, in deterministischer Schreibweise“, 60 Objekte und 110 Verknüpfungen. Der Selbsttest meldet „24 bestanden, 0 fehlgeschlagen“ (Node 22.23.5, pnpm 10.28.0).
- `.claude/settings.json` ist gültiges JSON. Beide Hook-Skripte gibt es, beide sind ausführbar, und `jq` ist vorhanden.
- Pfade in Startnachricht, `CLAUDE.md`, `docs/arbeitsweise/README.md` und `vorlagen.md`: Jeder fehlende Pfad ist ausdrücklich etwas, das später entsteht. Dazu gehören `packages/**`, `apps/**`, `.github/**`, `tools/dev/ci-cost` (AP1), `docs/plan/<stufe>/…` sowie `docs/design/STAND.md`, `tokens/` und `muster/` aus der Design-Runde. Einen kaputten Verweis habe ich nicht gefunden.
- Startnachricht, Unterbrechungs-Nachricht und „neue Sitzung mitten in v0.1a“ sind zeichengleich mit den Kästen in Startanweisung Nr. 4 des Konzepts (`diff`). Die Zählungen in `SO-STARTEST-DU.md` stimmen: „v0.1b“ steht 10-mal, „v0.1a“ 14-mal.

Aus Sicht des Nutzers (`SO-STARTEST-DU.md`):

- Wer nicht programmiert, kann damit starten. Die Schritte zum Abhaken, die Klickwege bei GitHub, die Tabelle „Die Sitzung sagt … / Dann tust du das“ und die fertigen Sätze sind verständlich.
- Mit dem Repository stimmen überein: die vier Startnachrichten, die Zählungen 10 und 14, die fünf Agenten-Dateien, der Ordner `docs/pruefung` im Hauptzweig und der Zweig `main`.
- Abweichungen: Nr. 20 („vier Voraussetzungen“) und Nr. 16 (welche Datei als Vorlage für spätere Stufen dient).
- In Schritt 1 sieht der Nutzer nur am Konzept, ob die Design-Runde fertig ist. Liegt das Design noch nicht im Hauptzweig (Nr. 1), meldet die Sitzung trotzdem „fehlt“. Ein vierter Prüfpunkt hilft: „Im Ordner `docs/design` gibt es die Datei `STAND.md`“.

## 3. Erster Durchgang (heute): Antwort an den Nutzer

So bin ich vorgegangen: zuerst das Konzept bis zur letzten Zeile „Beziehungen laut Konzept“ gelesen, dann `CLAUDE.md`, `docs/STATUS.md`, `docs/arbeitsweise/README.md` ab „Für die Sitzungen“, `vorlagen.md`, `docs/plan/v0.1a.md`, `docs/architecture/README.md` mit den dort genannten Dateien und `.claude/agents/`. Danach habe ich die Voraussetzungen geprüft. Die Zeichen, dass die Design-Runde fehlt, sind eindeutig:

- In der Tabelle „Stand“ steht bei „Design-Sitzung“: „Offen“.
- Im Konzept gibt es keinen Abschnitt „Designkonzept“, nur „Gestaltung“.
- `docs/design.md`, Zeile 3, sagt: „Noch leer“.
- `docs/design/STAND.md` gibt es nicht.
- `docs/STATUS.md`, Zeile 39, sagt: „Als Nächstes kommt die Design-Sitzung“.

Die Sitzung bleibt stehen, legt keinen Zweig an und startet keinen Agenten.

> Ich habe das Konzept-Dokument bis zum Ende gelesen, bis zur letzten Zeile „Beziehungen laut Konzept“ im Anhang, dazu die drei Schaubilder.
>
> Ich laufe mit Fable 5.2 auf der Denkstufe „xhigh“.
>
> Nach dem, was ich sehe, kann ich Agenten starten, im Repository schreiben, Zweige hochladen und zusammenführen. Ausprobiert habe ich das noch nicht; das tue ich erst, wenn ich beginnen darf.
>
> Voraussetzungen: Eine fehlt, deshalb beginne ich nicht.
> – Stufe 0 ist von dir freigegeben (20.12.2026): erfüllt.
> – Auswertung einer vorigen Stufe: entfällt, v0.1a ist die erste Stufe.
> – **Es fehlt das Designkonzept.** Im Dokument gibt es den Abschnitt „Designkonzept“ noch nicht. In der Tabelle „Stand“ steht bei der Design-Sitzung „Offen“. Im Repository steht in `docs/design.md` noch „Noch leer“, und die Datei `docs/design/STAND.md` gibt es nicht.
> – Die Dateien der Architektur-Sitzung und der Arbeitsweise liegen im Hauptzweig: erfüllt.
> – An dieser Sitzung hängt nur das Repository `engineering-platform`: erfüllt.
>
> Als Nächstes kommt die Design-Runde. Die Anleitung dafür liegt im Repository unter `docs/design/start/SO-STARTEST-DU.md`. Wenn sie abgeschlossen und im Hauptzweig ist, öffne bitte eine neue Sitzung und füge diese Startnachricht noch einmal ein.

Nachgeprüft habe ich nur Punkt 1 und den letzten Punkt; Modell und Fähigkeiten setzt die echte Sitzung ein. Der letzte Absatz geht streng genommen über die „vier Dinge“ hinaus. Er gehört aber zu „sag mir genau, welche fehlt“ und spart dem Nutzer eine Rückfrage.

## 4. Zweiter Durchgang (Design-Runde angenommen fertig)

### Die erste Stunde

1. Lesen wie oben, dazu `docs/design.md` und `docs/design/`. Erste Antwort mit den vier Dingen; alle Voraussetzungen erfüllt.
2. Schritt 0 nach `README.md` §5:
   - `stufe-v0.1a` vom Hauptzweig anlegen und mit `tools/dev/git-remote.sh push -u origin stufe-v0.1a` hochladen.
   - `docs/STATUS.md` nach `vorlagen.md` 4.1 neu fassen. Der alte Stand geht nach `docs/plan/<?>/abschluss.md`; den Ordner musste ich raten (Nr. 21).
   - `docs/plan/v0.1a/messwerte.md` und `verlauf.md` anlegen und hochladen.
   - Design prüfen: In `STAND.md` steht „abgeschlossen …“. Zehn Werte aus `docs/design.md` und `tokens/*.json` gegen den Abschnitt „Designkonzept“ halten.
   - Proben, jeweils mit Ergebnis in `STATUS.md`:
     - K6: `git rev-parse --is-shallow-repository`
     - K5: `git push --dry-run origin main` muss gesperrt werden
     - K1 und K2: ein `measurer` gibt `git status`, `git log -1 --oneline` und seinen Pfad aus
     - K3: Pull Request `ap/v0.1a/00-start`; welche Datei hineingehört, ist unklar (Nr. 6)
     - K4: Benachrichtigung am Pull Request einschalten. Das zeigt noch nichts, weil es keine Abläufe gibt (Nr. 6).
   - Electron 46 und die Dokumentation der Werkzeuge stehen nicht in Schritt 0 (Nr. 24).
3. Plan an den Nutzer: 13 Zeilen, dazu was er wann sieht (sechs Skizzen, erste Testversion nach AP1). Auf das Ja warten. Währenddessen den Auftrag für AP1 schreiben und die Lücke in `07-pakete.md` schließen (Nr. 10). Die Etiketten `voll` und `regeln` bei GitHub anlegen; wer das tut, steht nirgends (Nr. 8).
4. Nach dem Ja:
   - AP1 in `STATUS.md` auf „im Bau“ setzen und hochladen.
   - Den `builder` starten (Opus 5.5, `high`) und seine Kennung nachtragen.
   - Nebenher `sketcher` für die Skizzen 1 bis 3. Wohin die Dateien kommen, ist ungeregelt (Nr. 12).

### Auftrag für AP1, nur aus dem Repository

Stellen in `<…>` kann ich vor dem Start nicht kennen. Mit **[fehlt]** markiert sind Angaben, die das Repository nicht hergibt.

```markdown
# Auftrag AP1 Fundament

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/01-fundament` |
| Basis | Zweig `stufe-v0.1a`, Commit `<kurzer Hash nach Schritt 0>` |
| Rolle | Bau-Agent (`builder`), Opus 5.5, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap01-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Ein leeres, aber vollständiges Gerüst, auf dem alle anderen Arbeitspakete aufbauen: ein pnpm-Workspace mit allen Paketen als Hüllen, die Prüfungen (`pnpm check`, `pnpm test`) mit den Importgrenzen und Verboten, eine Electron-Schale, deren Fenster `app.info` über den echten Nachrichtenkanal zeigt, und die automatischen Läufe bei GitHub samt Bau der Testversion. Danach kann jedes Paket gegen feste Regeln gebaut und auf drei Systemen geprüft werden.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP1, und Abschnitt 5 (Risiken: TypeScript 7)
3. `docs/architecture/04-code-aufbau.md`, Abschnitte 2 (Pakete), 3 (Importgrenzen, Regel für Testdateien), 4 (Prozesse, Sicherheitseinstellungen des Fensters), 7 (Regeln für den Code) und 9 (Werkzeuge)
4. `docs/architecture/05-teststrategie.md`, Abschnitte 2 (T1 bis T10), 7 (wo die Tests laufen, Regeln für den Verbrauch, Preise) und 8 (Regeln, besonders Regel 8)
5. `docs/testversionen.md`, Teil „Für die Sitzungen, die bauen“: Einstellungen von electron-builder, Ablauf bei GitHub, Selbsttest, Stolpersteine, `nodeCliInspect`
6. `docs/architecture/07-pakete.md`: Versionen und Hinweise 1, 2, 9 und 10
7. `docs/architecture/02-befehle.md`, Abschnitt 8: Aufruf `app.info`

Bei Bedarf:

- `docs/spikes/04-testversion-probelauf.md` und `docs/spikes/code/testbuild/`: der erprobte Ablauf für die Testversion (`workflow-spike-testbuild.yml`). Er ist eine Vorlage, keine Kopie. Nicht `docs/recherche/testversionen-workflow-vorschlag.yml`; dieser Vorschlag ist überholt.
- `tools/dev/guards.test.sh` und `tools/dev/git-remote.sh`: Diese Tests hängst du an `pnpm test`.
- `docs/design.md`, Unterabschnitt „Lizenzen“: Schrift und Symbolsatz für die Liste der Lizenzen.

## 3. Umfang

Enthalten: der Inhalt von AP1 im Plan, wörtlich. Dazu:

- Der Workspace umfasst `apps/*`, `packages/*` und `packages/modules/*`, nicht `docs/**`; dort liegen eigene `package.json` der Versuche. **[fehlt: ob `tools/handmodell-check` Teil des Workspace wird]**
- Die Node-Version legst du fest und nennst sie im Bericht. Den Befehl, mit dem die gebaute Anwendung auf diesem Rechner startet und ein Bildschirmfoto liefert, nennst du ebenfalls im Bericht. Die Leitung trägt beides in `docs/architecture/04-code-aufbau.md`, Abschnitt 9, und in `CLAUDE.md`, Abschnitt 5, ein.

Nicht enthalten, auch wenn es naheliegt:

- AP2 und später: jede Fachlogik in `core`, `store`, `host`, `protocol`, `ui` und den Modulen. Die Hüllen haben nur Einstiege und `exports`.
- AP6a: das Protokoll. `app.info` baust du nur so weit, wie das Fenster es zum Anzeigen braucht. **[fehlt: Ob `app.info` schon in `packages/protocol` oder nur in `apps/desktop` entsteht. Der Plan sagt „über den echten Nachrichtenkanal“, das Protokoll gehört aber zu AP6a.]**
- AP7: Design-Tokens, Fensteraufbau und Texte der Oberfläche über die Grundstruktur von `packages/texts` hinaus (eine Datei je Bereich).

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| Wurzel: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, Konfiguration von TypeScript, ESLint, Prettier und dependency-cruiser, Datei der Node-Version; `apps/**`; `packages/**`; `.github/**`; `tools/dev/ci-cost` mit Test; `docs/plan/v0.1a/ap01-bericht.md` | alles andere, vor allem `CLAUDE.md`, `docs/**`, `.claude/**`, `tools/dev/git-remote.sh`, `tools/dev/guards.test.sh`, `tools/handmodell-check/**` | `.gitignore`: nur Zeilen hinzufügen |

Deine Änderungen an `.github/**` und an den Prüfregeln stehen auf der Schutzliste. Die Leitung setzt am Pull Request das Etikett `regeln`.

## 5. Was schon da ist

| Was | Was es bietet | Aus |
| --- | --- | --- |
| `tools/dev/git-remote.sh` | Hochladen und Holen, immer nur ein Vorgang zugleich, mit Wiederholung bei 429, Sperre für den Hauptzweig | Stufe 0, Arbeitsweise |
| `tools/dev/guards.test.sh` | Test der Vorrichtung und des Skripts (heute 52 von 52) | ebenso |
| `.claude/hooks/block-main-push.sh` | sperrt `git push` in den Hauptzweig und erzwungenes Hochladen | ebenso |
| `tools/handmodell-check/` | Vergleichsschema und Prüfwerkzeug für das Beispielprojekt (Zod 4.6.7, Node ≥ 22.18) | Stufe 0 |
| `docs/spikes/code/testbuild/` | erprobter Bau der Testversion | Versuch 4 |

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP1, Punkte 1 bis 10. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- Punkte 1 und 3: Die Läufe auf Mac und Windows startet die Leitung, indem sie am Pull Request das Etikett `voll` setzt. Melde, sobald die Abläufe stehen.
- Punkt 4: Den Bau der Testversion löst die Leitung aus, indem sie deinen Zweig in `testversion` hochlädt. Melde, wann es so weit ist. **[fehlt: Dieser Weg steht nirgends; dort steht nur `stufe-<Stufe>:testversion`]**
- Punkte 6 und 8: Den Lauf ohne Pull Request und den Probe-Pull-Request mit und ohne `regeln` macht die Leitung. Beschreibe im Bericht genau, was sie tun muss.
- Punkt 7: Zusätzlich je ein Beispiel für `.only` und für `eslint-disable` ohne Begründung (`docs/arbeitsweise/README.md`, Abschnitt 8.1).
- Punkt 9: `tools/dev/ci-cost` liest die Laufzeiten über die Schnittstelle von GitHub und rechnet mit den Preisen aus `05-teststrategie.md`, Abschnitt 7, Regel 3. **[fehlt: Mit welchem Zugang das Skript in der Sitzung abfragt (`gh`?), und ob dieser Zugang die Laufzeiten der Aufträge lesen darf]**
- Punkt 10: Geht der Start auf diesem Rechner nicht, steht im Bericht, warum.

## 7. Festlegungen seit dem Plan

Keine. **[fehlt: die Entscheidungen L-… aus `docs/STATUS.md`; es gibt noch keine]**

## 8. Erlaubte neue Abhängigkeiten

Aus `docs/architecture/07-pakete.md`, in den dort genannten Versionen: `typescript` 7.1.2 (Probe; geht es nicht, die letzte verträgliche Version), `electron` 45.8.2, `vite` 8.4.4, `electron-vite` 6.0.0, `electron-builder` 26.18.0, `vitest` 5.1.2, `fast-check` 5.0.1, `playwright` 1.66.1, `dependency-cruiser` 18.9.1, `zod` 4.6.7, `pnpm` 12.30.1. **[fehlt: ESLint, typescript-eslint, Prettier, `@vitejs/plugin-react` und das Werkzeug für die Liste der Lizenzen sind nicht geprüft; ebenso offen ist, ob React schon in AP1 nötig ist]**

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine Abhängigkeit außerhalb von Abschnitt 8.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- TypeScript 7 verträgt sich mit einem Werkzeug nicht. Dann die letzte verträgliche Version nehmen und melden, mit dem Fehler als Beleg.
- Die Abläufe sind bereit für einen Lauf bei GitHub (Etikett `voll`, Zweig `testversion`, Probe-Pull-Request). Dann melden und mit dem Rest weitermachen.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
```

### AP2 bis AP12 kurz

| AP | Reichen Plan und `docs/architecture/` für einen Auftrag? |
| --- | --- |
| 2 | Ja. Offen ist nur, wie Tests das Vergleichsschema aus `tools/` einbinden (Nr. 28). |
| 3 | Ja; das ausgefüllte Beispiel in `vorlagen.md` passt dazu. |
| 4 | Ja. Die englischen Begriffe stehen nach der Design-Runde in `docs/design.md`. |
| 5 | Ja. Den Besitz von `core/ports` und `testing` in Welle 3 regelt `README.md` 7.2. |
| 6a/6b | Teilweise. Die Aufteilung der Abnahmepunkte, die Zweige und die Dateinamen fehlen (Nr. 11). |
| 7 | Nein, nicht ohne Änderung: Die Punkte 5 bis 8 hängen am echten Dienst (Nr. 3). Dazu kommen der Umzug der Tokens (Nr. 13) und die Anmeldung in `apps/desktop` (Nr. 14). |
| 8 | Ja; die Regel zum Neustart nach AP6b steht im Plan. |
| 9 | Ja; die Messung über 5.000 Zeilen steht in `05-teststrategie.md` §6. |
| 10 | Ja, mit Manager. Siehe Sonderfälle unten. |
| 11 | Ja, aber die Abhängigkeit von AP9 und AP10 fehlt (Nr. 23). |
| 12 | Nein: AP12 vermischt Bau-Arbeit mit Schritten der Leitung und ist in sich ein Kreis (Nr. 4). |

### Sonderfälle

- **AP10 mit Manager.** `manager.md` und `README.md` §6 stimmen in den Schritten 1 bis 7, bei den Unterzweigen `…-teil-<n>`, bei der Obergrenze, die die Leitung nennt, und bei der Denkstufe `xhigh` überein. Gegen den Ablauf stehen drei Dinge: Der Kopf von `manager.md` ist kein gültiges YAML (Nr. 2), K7 widerspricht der Regel „nur `builder`“ (Nr. 7), und für den Fall einer neuen Sitzung fehlt der Manager in der Nachricht „mitten in“ (Nr. 17).
- **Messwerte und Auswertung.** Die Startnachricht (Punkt 6), `README.md` §14, die Vorlagen 4.3 und 4.4 und die Punkte 5 und 6 von AP12 nennen dieselben Dateien und dieselben Maßstäbe. Bruch: Bei AP12 ist die Reihenfolge ein Kreis (Nr. 4). Spalte „Testlauf allein“: siehe Nr. 27.
- **Zahl der Bau-Agenten zurückfahren.** Die Zeichen 1 bis 3 und das Wieder-Hochfahren sind klar. Startnachricht, `PROMPT-weiter-…` Punkt 4 und `README.md` §10 stimmen überein.
- **Unterbrechung.** `PROMPT-weiter-nach-unterbrechung.txt` passt zu `README.md` §10; nur der Eintrag in `messwerte.md` fehlt dort. Bei `PROMPT-neue-sitzung-mitten-in-v0.1a.txt` siehe Nr. 17. Außerdem holt sie mit `git fetch --unshallow` statt über `tools/dev/git-remote.sh`; das ist klein.
- **Ende der Stufe.** Die Schritte 1 bis 6 sind ausführbar. Das Hochladen in den Hauptzweig mit `PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main` ist durch den Test belegt: Die Vorrichtung lässt es durch, das Skript ohne die Angabe nicht. Brüche: die Reihenfolge bei AP12 (Nr. 4) und die Vorlage für spätere Startnachrichten (Nr. 16).

## 5. Was ich nicht prüfen konnte

- Das Konzept-Dokument über die Docs-Werkzeuge und die drei Schaubilder. Ich hatte nur den Export.
- Ob die Cloud-Sitzung `.claude/settings.json` und die Vorrichtungen lädt. Ob `worktree.baseRef`, `effort`, `model: fable` und `experimental.cacheTtl` wirken. Ob ein Agent im Hintergrund Agenten starten kann (K7). Ob der Auto-Modus das Hochladen eines Merge-Commits in `main` zulässt.
- Alles bei GitHub: Pull Requests, Etiketten, Läufe, Zugang für `ci-cost`, Release-Entwürfe, das Kontingent.
- Wie die Leitung dem Nutzer in der Cloud-Sitzung Bilder zeigt.
- Ob an der echten Sitzung wirklich nur ein Repository hängt und mit welchem Modell sie läuft.
- Den Inhalt von `docs/design/start/` über die Stelle in Nr. 1 hinaus, und `docs/architecture/01`, `02`, `03` und `06` im Einzelnen. Für den Durchgang durch AP2 bis AP12 habe ich nur die genannten Abschnitte gelesen.
