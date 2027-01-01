# Auftrag AP4b Abgleich und Port

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/04b-abgleich` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP4a ist dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap04b-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur; der Abschnitt „Korrektur, Runde 1“ steht am Ende und gilt) |

## 1. Ziel

Benennt der Nutzer eine Datei außerhalb der Anwendung um oder verschiebt er sie, soll die Anwendung sie wiedererkennen, ohne je die falsche Datei zuzuordnen. Im Zweifel fragt sie. Dieses Paket baut dafür zwei Dinge, beide ohne die echte Platte:

1. **Den Abgleich** als reine Funktion (`reconcile`): Aus den Artefakten des Modells, den gefundenen Dateien und dem Gedächtnis folgt, was vorhanden, bewegt, geändert, unklar, fehlend und nicht aufgenommen ist. Dazu die Funktion, die aus dem Dateizustand Befunde bildet.
2. **Die Schnittstelle zur Platte** (den Port für Arbeitsdateien), ihren Ersatz im Arbeitsspeicher mit einer gedachten Platte, und die Testreihe, gegen die AP5a später den echten Adapter prüft.

An der echten Platte geschieht in diesem Paket nichts: Kein Code liest, hasht, kopiert oder überwacht eine Datei. Das Paket `artifacts` kommt mit AP5a, der Dienst mit AP6a.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP4b
3. `docs/architecture/06-speicher.md`, Abschnitt 8, ganz; für dieses Paket vor allem „Wer was tut“, „Was gelesen wird“, „Zustände einer Datei“, „Abgleich“ (Namen, Begriffe, die Regeln 1 bis 8 und alles darunter bis „Beim Öffnen wartet niemand“), „Der Dateizustand“, „Aufnehmen“, „Umbenennen, Verschieben und Löschen in der Anwendung“, „Ausnahmeliste“, „Wann eine Datei ‚fertig‘ ist“
4. `docs/architecture/01-datenschema.md`: Abschnitt 7.9 (Artefakt, die Regeln für `path`) und Abschnitt 10 (`files-index.json`, das Gedächtnis)
5. `docs/architecture/05-teststrategie.md`: Abschnitt 2 (T5), Abschnitt 3 (die vier Gesetze mit „v0.1b“), Abschnitt 6 („Zeitgrenzen für Dateien“ und „Wo die Grenzen geprüft werden“ mit den Absätzen zur Vergleichsarbeit)
6. `docs/architecture/03-module.md`, Abschnitt 4a (Zeile `model`, „Befunde zu Dateien“)
7. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (Importgrenzen; die Zeile „Seit v0.1b“) und Abschnitt 6 („Etwas an Arbeitsdateien“)
8. `docs/architecture/02-befehle.md`, Abschnitt 8, die Aufrufe `files.*`: nur lesen, damit du weißt, was der Dienst später vom Port braucht
9. `docs/spikes/03-umbenannte-dateien.md` und der Code des Versuchs in `docs/spikes/code/rename/src/` (`reconcile.ts`, `types.ts`, `paths.ts`): der Ausgangspunkt, nicht die Vorlage. Die Regeln in `06-speicher.md` gehen dem Versuch vor

Bei Bedarf:

- `docs/plan/v0.1b/architektur-pruefung.md`: warum der Abgleich so gefasst ist (Befunde 1, 2, 5, 6 der Prüfung und N1, N6, N7 der Nachprüfung)
- `docs/plan/v0.1b/ap04a-bericht.md`: was AP4a im Modul `resources` gebaut hat
- `docs/plan/v0.1b/ap01-bericht.md`, Abschnitt 9 („Fallen“): wie ein neuer Messtest gebaut wird
- `packages/core/src/ports/project-store.ts` mit `packages/testing/src/store-contract.ts` und `memory-store.ts`: das Muster für Port, Ersatz und Testreihe aus v0.1a

## 3. Umfang

Enthalten: der Inhalt von AP4b im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **`reconcile` im Einstieg `model` von `resources`.** Eine reine Funktion: Eingaben und Ergebnis sind nur Werte, sie liest keine Uhr, keinen Zufall und keine Platte, und dieselbe Eingabe ergibt dieselbe Ausgabe. Eingaben: die Artefakte der Art `file` (Kennung, Pfad, Größe, Hash), die gefundenen Dateien (Pfad in NFC, Größe, Hash, Kennung im Dateisystem, „nicht fertig“, Zwilling oder nicht), das Gedächtnis (`scan`, je Datei `first`, je Artefakt `seen` und `fileId`, `rejected`), und, wenn nur ein Ausschnitt gelesen wurde, welcher. Ergebnis: je Artefakt sein Zustand; was von selbst einzutragen ist (bewegt: neuer Pfad; geändert: Größe und Hash; heilen: Titel), in einer festen Reihenfolge; die Rückfragen mit Art und Kandidatinnen; die nicht aufgenommenen Dateien mit ihrem Grund; und das neue Gedächtnis. Die Regeln 1 bis 8, die Begriffe (frei, neu für ein Artefakt, derselbe Inhalt, abgelehnt, Halter eines Pfads, nicht fertig) und die Reihenfolge stehen in `06-speicher.md`, Abschnitt 8; sie gelten wörtlich. Das Ergebnis hängt nie von der Reihenfolge der Eingaben ab.
2. **Bündel** (`kind: 'bundle'`) nimmt der Abgleich in v0.1b nicht auf (`06-speicher.md`, „Mehrere Dateien als ein Eintrag“ und „Was in v0.1b nicht gebaut wird“). Der Code des Versuchs enthält sie; du übernimmst diesen Teil nicht.
3. **Die Bewertung der Ähnlichkeit** für Regel 5 (gleiche Endung und ähnlicher Name, derselbe Ordner oder die gemerkte Kennung, höchstens fünf Kandidatinnen) stammt aus dem Versuch (`similarity`, `scoreCandidate`). Du übernimmst sie und belegst sie mit Tests; die Reihenfolge der Kandidatinnen ist fest (beste zuerst, bei Gleichstand nach Pfad).
4. **Antworten auf eine Rückfrage** sind ebenfalls reine Funktionen im selben Einstieg: aus dem Ergebnis und der Wahl des Nutzers (eine Kandidatin, „None of these“) folgt, was einzutragen ist und wie sich `rejected` ändert. Abbrechen ändert nichts. Auch das Aufnehmen einer Datei, die für ein fragendes Artefakt Kandidatin ist, gilt für dieses als Ablehnung dieser Datei (`06-speicher.md`, „Der Dateizustand“). Befehle führt hier niemand aus; das tut der Dienst in AP6a.
5. **Der Dateizustand** (`FileStatus`, `06-speicher.md`): Sein Typ steht im Einstieg `model`, zusammen mit der reinen Funktion, die ihn aus dem Ergebnis des Abgleichs und den gefundenen Ordnern bildet, und der reinen Funktion, die daraus die Befunde `resources.file-missing` und `resources.file-unclear` bildet (`03-module.md`, 4a). Er enthält nur Pfade innerhalb des Projekts.
6. **Texte.** Die Sätze der zwei Befunde und der Name der Aktion „Choose file“ stehen in `docs/design.md`, 10.9 („Befunde“) und Abschnitt 13; sie kommen nach `packages/texts`, nach dem Muster der zwei Befunde aus AP4a. Fehlt dir ein Wort, hältst du an und fragst.
7. **Der Port für Arbeitsdateien** in `packages/core/src/ports/` (eine neue Datei, in `index.ts` genannt). Er beschreibt, was der Dienst von der Platte braucht, ohne zu sagen, wie es geschieht. Er muss tragen, was AP5a baut und AP6a ruft (`docs/plan/v0.1b.md`, AP5a und AP6a; `02-befehle.md`, Abschnitt 8):
   - lesen, was unter `files/` liegt: je Datei Pfad in NFC, Größe, Änderungszeit, Hash, Kennung im Dateisystem, „nicht fertig“, Zwilling; dazu alle Ordner, auch leere; ganz oder für einen Ausschnitt;
   - das Gedächtnis lesen und nach einem Abgleich zurückgeben (`artifacts`, `rejected`, `scan`); `files` und das Hashen führt der Adapter selbst;
   - Hinweise der Überwachung abonnieren und abbestellen; sagen, ob sie läuft;
   - Dateien von außen hineinkopieren (ein Vorgang mit Fortschritt, abbrechbar, nichts wird überschrieben, nie eine halbe Datei unter dem endgültigen Namen); eine leere Datei und einen Ordner anlegen; umbenennen und verschieben, mehrere als Ganzes oder gar nicht; eine Auswahl von Pfaden des Rechners lesen (was liegt darin, wie groß);
   - ein Stück einer Datei lesen (für die Vorschau), mit einer Obergrenze je Aufruf.
   - **Nicht** im Port: Papierkorb, Öffnen im Programm, Dateiverwalter, Zwischenablage, Dialoge. Das kann nur der Hauptprozess (`04-code-aufbau.md`, „Dateien und die Schale“; AP6b).
   - Pfade des Rechners kommen nur als Eingabe vor (Quelle beim Kopieren, Ort des Projekts). Jedes Ergebnis nennt Pfade innerhalb des Projekts.
   - Fehler sind benannte Werte (etwa: Ziel gibt es schon, Quelle fehlt, kein Platz, kein Recht, Name geht nicht, abgebrochen), nie der Text einer Ausnahme mit einem Pfad des Rechners.
   Wie du die Aufrufe schneidest und nennst, entscheidest du; begründe es im Bericht. Der Port ist danach ein Vertrag: AP5a und AP6a bauen darauf.
8. **Der Ersatz im Arbeitsspeicher** in `packages/testing`: setzt den Port vollständig um, über einer **gedachten Platte**. Die gedachte Platte kennt je Datei Inhalt, Änderungszeit und eine Kennung im Dateisystem und kann, was Programme und Nutzer außerhalb der Anwendung tun: anlegen, ändern, sicher speichern (neue Datei an alter Stelle, also neue Kennung), umbenennen, verschieben, kopieren, löschen, Ordner umbenennen; dazu Namen in anderer Normalform, Zwillinge, eine Datei „wird gerade geschrieben“. Ihre Uhr und ihre Kennungen sind fest, nicht die des Rechners. Sie führt für jede Datei Buch, aus welcher sie hervorgegangen ist; daran misst der Zufallstest, ob eine Zuordnung richtig war.
9. **Die Testreihe für den Port** (T5) in `packages/testing`, nach dem Muster von `store-contract.ts`: eine Funktion, die die Tests für einen beliebigen Adapter anlegt. Sie läuft in diesem Paket gegen den Ersatz. Sie prüft das Verhalten, das AP5a auf Linux, macOS und Windows nachweisen muss (die Abnahmepunkte 2, 4, 5 und 6 von AP5a geben vor, was hineingehört), und nichts, was nur der Ersatz kann.
10. **Der Messtest** für „2.000 Artefakte gegen 2.000 Dateien: höchstens 50 ms“: eine neue Datei `apps/desktop/e2e/reconcile-speed.test.ts`. Er misst die reine Funktion (Median mehrerer Läufe, drei Lagen: nichts geändert; ein Zehntel bewegt; ein umbenannter Ordner mit 200 Dateien), druckt Zeilen `[speed]` wie die Nachbarn und hält sie mit `limitHere` gegen die Grenze, verglichen mit dem Rechnen aus `startComparison()`. Die Probedaten baut eine Hilfe in `packages/testing` (fester Startwert).

Nicht enthalten, auch wenn es naheliegt:

- **Die echte Platte:** kein `node:fs`, kein Hashen, keine Dateiüberwachung, kein `files-index.json` auf der Platte (AP5a). `core` und der Einstieg `model` von `resources` binden weiter kein `node:*` ein.
- **Der Dateidienst:** Niemand ruft in diesem Paket `reconcile` aus dem Dienst, niemand führt `artifact.relink` oder `artifact.updateFromDisk` aus, keine Aufrufe `files.*` im Protokoll (AP6a).
- **Die Oberfläche** (AP7, AP8) und die Schale (AP6b).
- **Bündel, Zeigerdateien für große Dateien** (v0.1c und später).
- **Änderungen an den Befehlen** aus AP4a. Fehlt dem Abgleich etwas an einem Befehl, hältst du an und meldest es.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/modules/resources/src/model/**` | `packages/modules/resources/src/engine/**` | `packages/core/src/ports/index.ts`: nur die Zeile für den neuen Port |
| `packages/core/src/ports/` (die neue Datei für den Port) | `packages/core/src/engine/**`, `packages/core/src/model/**` | `packages/testing/src/index.ts` und `packages/testing/package.json`: nur, was die neuen Hilfen verlangen |
| `packages/testing/src/` (neue Dateien: Ersatz, gedachte Platte, Testreihe, Probedaten für den Messtest) | `packages/host/**`, `packages/store/**`, `packages/protocol/**`, `packages/ui/**` | `packages/texts/**`: nur die Texte aus Abschnitt 3, Punkt 6 |
| `apps/desktop/e2e/reconcile-speed.test.ts` (neu) | `apps/desktop/e2e/` sonst, `apps/desktop/src/**` | |
| `docs/plan/v0.1b/ap04b-bericht.md` | `docs/architecture/**`, `docs/design.md`, `docs/plan/v0.1b.md`, `docs/spikes/**` | |
| | `tools/**`, `.github/**` | |

Verlangt etwas eine Änderung an `.dependency-cruiser.mjs`, an `tools/checks/**` oder an einer anderen geschützten Datei (`tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `packages/modules/resources/src/model/` | Typ `artifact`, Beziehung `has-file`, die Regeln für `path` als reine Funktion, Standardordner und Rolle je Dateiname, die Regeln `resources.path-too-long` und `resources.artifact-fields` | AP4a |
| `packages/modules/resources/src/engine/` | Die Befehle, darunter die internen `artifact.register`, `artifact.relink`, `artifact.updateFromDisk` | AP4a |
| `docs/spikes/code/rename/src/reconcile.ts`, `types.ts`, `paths.ts` | Der Abgleich des Versuchs 3 mit seinen Messwerten (`docs/spikes/03-umbenannte-dateien.md`); enthält Bündel und kennt das Gedächtnis noch nicht | Stufe 0 |
| `packages/core/src/ports/project-store.ts` | Das Muster eines Ports: nur Typen, benannte Fehler, englische Kommentare | v0.1a, AP2 und AP5 |
| `packages/testing/src/store-contract.ts`, `memory-store.ts`, `memory-disk.ts`, `disk-contract.ts` | Das Muster für Testreihe und Ersatz; `memory-disk.ts` ist die Platte des Projektspeichers, nicht die der Arbeitsdateien | v0.1a, AP5 |
| `packages/testing/src/fixed-ports.ts` | Feste Uhr und feste Kennungen für Tests | v0.1a |
| `packages/testing/src/large-project.ts`, `graph-project.ts` | Wie große Probedaten mit festem Startwert gebaut werden | v0.1a |
| `apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`, `service-speed.test.ts` | `limitHere`, `speedOf`, `startComparison()`, `describeSpeed`; wie ein Messtest misst, druckt und vergleicht | AP1 |
| `packages/texts/src/findings.ts` | Die Texte der Befunde, mit dem Test, der für jeden Befund einen Text verlangt | v0.1a, AP4a |

Seit AP1 dieser Stufe laufen `pnpm test` und `pnpm test:app` über eine Sperre: Auf dem Rechner läuft nur ein voller Lauf zugleich; deiner wartet, wenn ein anderer läuft. Starte volle Läufe im Hintergrund und mit genug Zeit: Das Warten zählt mit (bis zu 60 Minuten), und ein Aufruf im Vordergrund endet nach höchstens 10 Minuten. Endet ein Lauf mit „NOT RUN“ (Ausgang 75), ist er nicht gelaufen: wiederholen, nicht als bestanden melden. Wie lange du gewartet hast, steht in `/tmp/platform-full-runs.jsonl`.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Dein neuer Messtest nimmt `limitHere` und `speedOf` und vergleicht mit `startComparison()`, nie im Prozess des Gemessenen; er schließt den Vergleich am Ende. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert (`usual`) wird geändert; scheitert eine Messung, die du nicht verursacht hast, meldest du sie mit ihren Werten.

Aus den Paketen davor (AP2, AP3, AP5b, AP4a; Stand 01.01.2027):

- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner. `pnpm check` und ein Bau laufen ohne Sperre; fährt jemand sie gerade, kann ein einzelner Test in `pnpm test` in die allgemeine Grenze von 5 s laufen. Das ist Überlast, kein Fehler im Code: Wiederhole den Lauf und nenne im Bericht Uhrzeit, Test und Dauer; keine Grenze wird deshalb geändert. Ein eigener Test, der im vollen Lauf nahe an 5 s kommt, ist zu groß gebaut: mach ihn kleiner, nicht die Grenze weiter.
- An der Sperre der vollen Läufe haben Agenten zuletzt bis zu 24 Minuten gewartet. Starte volle Läufe im Hintergrund, mit genug Zeit, und arbeite währenddessen weiter.
- Fahre `pnpm test:app` am Ende zweimal ganz. Scheitert ein Test nur manchmal, wiederhole ihn allein, auf deinem Stand und auf der Basis, bevor du etwas änderst, und nenne die Zahlen.
- Eigene Ablage nur in deinem Unterordner `/tmp/claude-0/s/217207265439/scratchpad/ap04b/`. Alles, worauf sich eine Zahl deines Berichts stützt, liegt am Ende als Datei im Zweig (`docs/plan/v0.1b/ap04b-messwerte.md`), auch die Protokolle deiner Gegenproben in Kurzform.
- Jede Zahl im Bericht hat Rohdaten, und der Bericht widerspricht ihnen nicht. Jede Uhrzeit kommt aus `date -u`.
- Der Zufallstest muss die schwierigen Fälle wirklich erreichen: Nenne im Bericht, wie oft er welche der acht Regeln und welchen Sonderfall getroffen hat, und lass ihn scheitern, wenn ein Fall zu selten vorkommt (so hat es AP4a gemacht).
- Der Bericht nennt **jede** geänderte bestehende Datei unter den Tests und ihren Hilfen, auch Hilfen in `packages/testing` (bei AP4a fehlten drei).
- Rückfragen an die Leitung stellst du wie AP4a: kurz, mit Vorschlag, und du baust inzwischen weiter, was nicht davon abhängt.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP4b, Punkte 1 bis 6. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 (nie eine falsche Zuordnung):** ein Eigenschaftstest mit fast-check im Modul `resources`, über der gedachten Platte, mit festem Startwert und so vielen Läufen, dass er im vollen Lauf unter 60 Sekunden bleibt; dazu im Bericht ein längerer Lauf (mindestens 20.000 Folgen), den du einmal von Hand fährst, mit Startwert, Zahl der Folgen und Ergebnis. Zwischen den Schritten läuft der Abgleich manchmal und manchmal nicht; was er von selbst einträgt, wird in das gedachte Modell eingetragen (ohne Befehle: Das Modell des Tests ist eine einfache Liste). „Falsch“ heißt genau, was `05-teststrategie.md`, Abschnitt 3, sagt. Jede falsche Zuordnung, die der Test findet, wird als fester Fall festgehalten, bevor du sie behebst. Ändert sich dafür eine Regel, hältst du an und meldest es: Die Regeln stehen in der Architektur, und die Leitung ändert sie dort.
- **Punkt 2 (jede Regel, jede Lage):** je Regel 1 bis 8 ein eigener Test mit ihrem Namen; für Regel 2 auch „Platz wird frei“ (die Kette aus zwei Bewegungen) und „Datei liegt am Platz eines anderen fehlenden Artefakts“; für 2a der umbenannte Ordner mit gleichen Dateien; für Regel 3 je Lage (a) bis (e) ein Test, und der Sonderfall des Versuchs („Falle 1“) Schritt für Schritt; für den Halter eines Pfads jede Stufe der Reihenfolge; leere Dateien werden nie über den Hash zugeordnet; „nicht fertig“; Zwillinge; ein fehlendes Gedächtnis (nichts wird von selbst zugeordnet, was nur das Gedächtnis beweisen könnte).
- **Punkt 3 (Beständigkeit):** die Gesetze aus `05-teststrategie.md`, Abschnitt 3, zweite Zeile, als Eigenschaftstests: zweiter Lauf ergibt nichts Neues; Ausschnitt gleich Ganzes; offene Rückfrage bleibt über weitere Läufe und über einen Neustart (Gedächtnis durch die Schreibweise von `files-index.json` und zurück); Reihenfolge der Eingaben egal; abgelehnt bleibt abgelehnt. Dazu die vierte Zeile, soweit sie ohne Befehle geht: Nach dem Abgleich gehört jede Datei höchstens einem Artefakt.
- **Punkt 4 (Rohdaten):** Der Bericht nennt aus dem langen Lauf, mit Zahlen: wie viele Fälle von selbst zugeordnet wurden, wie viele gefragt, wie viele als fehlend gemeldet; wie oft Regel 3, Lage (e), fragte, obwohl nur gespeichert wurde; und zum Vergleich die Werte des Versuchs (94 bis 97 %). Liegt der Anteil der Fälle, die von selbst gehen, deutlich unter dem Versuch, sagst du, an welcher Regel es liegt.
- **Punkt 5 (50 ms):** der Messtest aus Abschnitt 3, Punkt 10. Im Bericht: die Mediane auf dem Rechner der Sitzung und, sobald der volle Lauf bei GitHub lief, auf Linux, Mac und Windows (die Leitung schickt dir die Zeilen).
- **Punkt 6 (Testreihe):** Sie besteht gegen den Ersatz. Gegenprobe im Bericht: Baue in den Ersatz nacheinander drei Fehler ein (überschreibt beim Kopieren; meldet eine halbe Datei; liefert eine Datei der Ausnahmeliste) und zeige, dass die Testreihe jeden findet. Die Fehler sind danach wieder draußen.
- **Der Dateizustand und die Befunde:** je Zustand ein Test; eine Kandidatin, die nicht am Platz liegt, steht auch unter `unregistered`; `inPlace` stimmt; kein Pfad des Rechners kommt vor (ein Test sucht danach).
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Die Architektur für Dateien ist am 28.12.2026 genau gefasst und zweimal gegengelesen (`docs/plan/v0.1b/architektur-pruefung.md`). Weicht dein Code davon ab, weil etwas nicht geht oder weil der Zufallstest eine Lücke in den Regeln zeigt, hältst du an und meldest es mit dem Fall; du baust nicht daran vorbei und änderst keine Regel still.
- Der Nutzer hat am 31.12.2026 bestätigt: Eine neue Datei unter `files/` wird nicht von selbst aufgenommen; sie steht als „Not added“ da (Regel 8; Entscheidung Nr. 94).
- Gleicher Name beim Aufnehmen: Die Anwendung fragt (ersetzen, abbrechen, beide behalten; Entscheidung Nr. 95; `06-speicher.md`, „Gleicher Name am Ziel“). Der Port muss dafür sagen können, dass es das Ziel schon gibt, und auf Wunsch ersetzen oder unter einem freien Namen ablegen können; von selbst überschreibt er nie.
- Messtests seit AP1: Abschnitt 5, letzter Absatz.

## 7a. Übernommen aus der Prüfung von AP4a (01.01.2027, L-84)

Die Prüfung von AP4a (`docs/plan/v0.1b/ap04a-pruefung.md`) hat kleine Punkte im Modul `resources` gefunden, die du mit erledigst, weil du dort arbeitest. Dafür darfst du, abweichend von Abschnitt 4, genau diese Stellen ändern: `packages/modules/resources/src/engine/artifact-commands.ts` mit seinem Test, `packages/modules/resources/src/model/artifact.ts` nur für den Test, und in `packages/texts/src/errors.ts` die zwei genannten Sätze. Jede Behebung beginnt mit einem Test, der vorher scheitert; der Bericht bekommt dazu einen eigenen Abschnitt.

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| Ü1 | 4: `artifact-commands.ts:136` | `artifact.updateFromDisk` setzt den Titel auf den Dateinamen, wie jeder Befehl an einer Datei (`02-befehle.md`, Abschnitt 7: „der Titel einer Datei ist danach ihr Dateiname“). Heute bleibt ein abweichender Titel stehen |
| Ü2 | 3: `artifact-commands.ts:122-123` | `artifact.relink` mit gleichem Pfad und neuem Inhalt heißt heute „Rename file“. Der Text je Befehl richtet sich danach, was sich geändert hat (`docs/design.md`, 17.6): nur der Name, nur der Ordner, beides; ändert sich am Pfad nichts, nimmt er den Text von `artifact.updateFromDisk`. Mit Test je Fall |
| Ü3 | 2: `artifact.ts:31` | Ein Test, dass `HTTPS://…` (Großschreibung im Schema der Adresse) abgelehnt wird, wie heute |
| Ü4 | 7: `packages/texts/src/errors.ts:88-89` | Zwei Sätze neu, so: „The file must be in the files folder of the project.“ (ohne Anführungszeichen um den Ordner) und „The name uses characters in a form that does not work on every computer. Rename the file or its folder.“ (statt „Unicode form NFC“). Sie stehen so in `docs/design.md`, Abschnitt 17 |
| Ü5 | 5: `packages/core/src/engine/model-state.ts:47-51` | Nur lesen und im Bericht beantworten, nichts im Kern ändern: Der Abgleich und der Port rufen `artifact.relink` und `artifact.updateFromDisk` nie mit der Herkunft `user` auf. Liefert `reconcile` Befehle, nennt er sie so, dass der Dienst (AP6a) sie nur als Nachtragung (`external`) ausführen kann |

Dazu für deine Arbeit: `faultyFields(artifact)` und `pathFault(path)` aus AP4a sagen dir, welche Artefakte am Abgleich teilnehmen und was an einem Pfad nicht stimmt (Bericht AP4a, Abschnitt 4). Ein `batch` der Herkunft `external` gilt nur dann als Nachtragung, wenn er ausschließlich interne Befehle enthält (`02-befehle.md`, Abschnitte 5 und 6).

## 8. Erlaubte neue Abhängigkeiten

Keine. `fast-check` ist als Testwerkzeug schon da.

## 9. Wann du anhältst und meldest

- Der Zufallstest findet eine falsche Zuordnung, die sich nur beheben lässt, indem eine Regel aus `06-speicher.md` geändert wird. Dann: den Fall als festen Test festhalten, melden, den Rest fertig bauen.
- Zwei Stellen der Dokumente widersprechen sich, oder eine Regel ist für eine Lage nicht bestimmt.
- Der Port lässt sich nicht so schneiden, dass er ohne Pfade des Rechners in seinen Ergebnissen auskommt.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder eine neue Abhängigkeit.
- Die 50 ms sind auf dem ruhigen Rechner nicht zu halten. Dann nennst du die Messwerte und was die Zeit kostet; die Grenze änderst du nicht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (01.01.2027)

Die Prüfung auf `ff472e6` hat ergeben: **bestanden mit Auflagen**, 2 „muss“, 5 „sollte“ (`docs/plan/v0.1b/ap04b-pruefung.md` im Zweig `stufe-v0.1b`; lies sie ganz; Belege und fertige Fälle unter `/tmp/claude-0/s/217207265439/scratchpad/ap04b-pruefung/notes/` und `…/mut/`). In 520.000 eigenen Folgen des Prüf-Agenten gab es keine falsche Zuordnung außerhalb von (i) bis (iii); alle Zahlen deines Berichts stimmen. Die Eingangskontrolle der Leitung auf `ff472e6` läuft; Linux und Windows laufen bei GitHub.

**Zuerst:** Hol den Zweig `stufe-v0.1b` in deinen Zweig (`tools/dev/git-remote.sh fetch origin`, dann `git merge origin/stufe-v0.1b`). Dort liegt dann AP1c: Der Mac-Lauf deines Pull Requests scheiterte, weil der Stilprüfung der Arbeitsspeicher ausging; das lag nicht an deinem Code. Konflikte löst du selbst; `docs/**` außer deinem Bericht und deinen Messwerten bleibt, wie es im Zweig der Stufe steht.

Du arbeitest im selben Zweig `ap/v0.1b/04b-abgleich` weiter. Jede Behebung beginnt mit einem Test, der den Fehler zeigt und vorher scheitert. Das ist die erste von höchstens drei Runden.

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| K1 | 1 (muss): `packages/testing/src/files-contract.ts:530` | Die einzige Prüfung „kein Pfad des Rechners“ prüft nichts (der gesuchte Text endet mit einem Anführungszeichen). Sie sucht den Ordner des Rechners ohne die Anführungszeichen, und zwar in jedem Ergebnis, jedem Fehler und jedem Hinweis, die der Port zurückgibt. Sie muss scheitern, wenn der Ersatz in einer gewählten Datei den Pfad des Rechners mitgibt (Gegenprobe des Prüf-Agenten) |
| K2 | 2 (muss): `reconcile.ts:279-299` mit `:336-349` | Das Gesetz „ein zweiter Lauf ergibt nichts Neues“ hat ein Gegenbeispiel: Zieht der Halter eines Pfads nach Regel 2 weg, gilt das zweite Artefakt mit diesem Pfad erst im nächsten Lauf als Halter. Der Halter wird in der Wiederholung der Regeln neu bestimmt. Fester Test aus dem Fall des Prüf-Agenten (`notes/zz-holder.test.ts`); der Zufallstest muss die Lage erreichen (zähle sie) |
| K3 | 3 (sollte), Entscheidung der Leitung | **„Abgelehnt“ gilt für die Datei, nicht nur für den Pfad.** Heute wird eine abgelehnte Datei nach dem Umbenennen von selbst zugeordnet oder wieder angeboten (`notes/zz-rejected.test.ts`); das widerspricht der Antwort des Nutzers. Merke zur Ablehnung, was die Datei wiedererkennen lässt (die Kennung, wo es sie gibt; sonst den Inhalt), so dass eine umbenannte oder verschobene abgelehnte Datei für dieses Artefakt nie von selbst zugeordnet und nie wieder angeboten wird. Regel 1 bleibt: Liegt am Pfad des Artefakts wieder der eingetragene Inhalt, ist es vorhanden. Nenne im Bericht die Form im Gedächtnis und den Satz für `01-datenschema.md`, Abschnitt 10 |
| K4 | 4 (b) (sollte) | Regel 2: Liegen mehrere freie Dateien mit demselben Inhalt da und trägt genau eine die gemerkte Kennung, ist es diese: „bewegt“, ohne Rückfrage (heute fragt die Anwendung, wenn eine gleiche Kopie daneben liegt und das Original umbenannt wird) |
| K5 | Antwort 3 der Prüfung | **Die Lage (iii) bei laufender Anwendung erkennen.** Wird eine Datei, die das Gedächtnis aus dem Lauf davor unter einem anderen Pfad des Projekts kennt (nach Kennung; ohne Kennungen nach Inhalt), über die Datei eines Artefakts geschoben, ist das kein Speichern: Die Anwendung fragt, statt still „geändert“ einzutragen (neue Lage in Regel 3; die Rückfrage bleibt nach Punkt 13, bis geantwortet ist). Eine Datei, die von außerhalb des Projekts kommt oder neu entsteht, bleibt „geändert“. Gib `reconcile` dafür, was das Gedächtnis je Datei dazu wissen muss; nenne Form und Satz für die Architektur. Zahlen vorher und nachher: (iii) bei einem Lauf nach jeder Änderung (heute 31 in 32.000 Folgen), (i) bis (iii) in den dichten Folgen, und wie viele Rückfragen dazukommen |
| K6 | 5 (sollte) | Viele Rückfragen kosten viel Zeit, und jeder Folgelauf zahlt wieder (2.000 gespeicherte und 2.000 neue Dateien: rund 2 s). Rechne vor, was sich vorab rechnen lässt (etwa je Endung, ob es eine freie neue Datei gibt), und begrenze die Arbeit je Rückfrage. Ziel: 500 gespeicherte und 500 neue Dateien gleicher Endung höchstens 50 ms, 2.000 und 2.000 höchstens 200 ms, je auch im Folgelauf; zwei Messzeilen dafür im Messtest. Reicht das nicht ohne größeren Umbau, melde, was erreichbar ist |
| K7 | 7 (sollte), für AP5a | In `files-contract.ts`: Der Test „does not say what is in a file that was written just now“ hängt daran, dass zwischen Schreiben und Lesen weniger als 0,5 s liegen; auf einer echten Platte und einem langsamen Rechner ist das nicht sicher. Bau ihn so, dass er nicht an der echten Zeit hängt (die Uhr kommt von außen, wie der Port sie ohnehin braucht), ohne dass er weniger prüft. Die zwei anderen Hinweise (Länge des Hilfsnamens, Platzieren ohne Ersetzen im Wettlauf) gehen an AP5a; du musst dazu nichts bauen |

**Dokumente:** Für Befund 6 schreibst du im Bericht die Sätze, wie sie in `06-speicher.md` stehen sollen: die Lage (iii), wie der Test sie zulässt; die Fassungen ohne Kennungen; dass Regel 7 auch gilt, wenn der Pfad sich nur in der Großschreibung von den Zwillingen unterscheidet; dass Regel 1 nicht auf „abgelehnt“ achtet. Die Leitung trägt sie ein.

**Es bleibt bei Weg Y,** bis der Nutzer auf die Frage geantwortet hat. Befund 4 (a) (ein Programm speichert eine Datei und legt im selben Zug eine neue gleicher Endung an) gehört zu dieser Frage; du änderst Lage (e) nicht.

**Am Ende:** alle fünf Prüfbefehle einmal ganz (`pnpm test:app` einmal genügt in dieser Runde), die langen Läufe des Zufallstests mit den Zahlen vorher und nachher, Abschnitt „Runde 1“ im Bericht, Rohdaten in `ap04b-messwerte.md`. In einem Zug hochladen; nach 45 Minuten spätestens den Zwischenstand. Eigene Ablage nur unter `/tmp/claude-0/s/217207265439/scratchpad/ap04b/`. Abschlussmeldung höchstens 15 Zeilen.

## Korrektur, Runde 2 (01.01.2027)

Die Nachprüfung auf `e2a6f10` hat ergeben: **bestanden**, K1 bis K7 erfüllt, drei Punkte „sollte“ (`docs/plan/v0.1b/ap04b-pruefung.md` im Zweig `stufe-v0.1b`, Abschnitt „Nachprüfung, Runde 1“; lies dort Abschnitt 4). Die Eingangskontrolle der Leitung auf `e2a6f10` ist bis auf `pnpm test:app` sauber (6.233 Tests). Diese Runde hat genau einen Punkt. Er berichtigt eine Entscheidung der Leitung (L-87), nicht deine Arbeit: Du hast Lage (f) gebaut, wie sie verlangt war.

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| K8 | Nachprüfung, Befund 1: `packages/modules/resources/src/model/reconcile.ts:513` und `:553-563` | **Lage (f) gilt nur für die Datei eines anderen Artefakts.** Heute fragt (f) bei jeder Datei, die ein Lauf fertig im Projekt gesehen hat. Bei laufender Anwendung mit Kennungen trafen 242 von 244 Rückfragen allein wegen (f) Dateien ohne Artefakt: Eine neue Fassung liegt im Projekt und wird über die alte geschoben, oder ein Programm speichert über eine Hilfsdatei im selben Ordner, die ein Lauf fertig gesehen hat. In dieser Lage gab es ohne (f) keinen Fall (iii). Das sind Rückfragen ohne Not, und sie widersprechen dem, was der Nutzer kennt: Eine Datei im Dateiverwalter durch eine andere ersetzen zählt als neue Fassung. Verlangt: (f) trifft nur zu, wenn die darübergeschobene Datei im vorigen Lauf einem **anderen Artefakt** gehörte (unter `from` trägt ein anderes Artefakt diesen Pfad; fasse es so, wie der Abgleich es aus Modell und Gedächtnis sicher sagen kann, und nenne den Satz für die Architektur). Eine Datei ohne Artefakt, die über die Datei eines Artefakts geschoben wird, ist wieder „geändert“. Dasselbe gilt für die Stelle, an der ein Artefakt schon als eines gilt, das seine Datei verloren hat, weil eine Projektdatei unfertig an seinem Platz liegt (`:553-563`): nur bei der Datei eines anderen Artefakts |

**Tests zuerst:** ein fester Test, der heute scheitert („a file of the project that no artifact has, moved over it: changed, no question“, mit und ohne Kennungen), und der Fall des Prüf-Agenten mit der Hilfsdatei (`/tmp/claude-0/s/217207265439/scratchpad/ap04b-nachpruefung/notes/zz-flows.test.ts`, S5 und F5). Der bestehende Test „another file of the project moved over it: a question that stays“ bleibt für die Datei eines anderen Artefakts.

**Die Wahrheit des Zufallstests** folgt: „geändert“ ist falsch, wenn die Datei im vorigen Lauf fertig unter einem anderen Pfad lag **und dort einem anderen Artefakt gehörte**; bei einer Datei ohne Artefakt ist „geändert“ richtig. Nenne die Änderung im Bericht. K3 bleibt, wie es ist: Eine Projektdatei, die über eine abgelehnte geschoben wird, ist nicht abgelehnt, gleich wem sie gehörte.

**Zahlen:** auf denselben Folgen wie in deiner Tabelle (ein Startwert, 20.000 mit Pausen und 4.000 mit einem Lauf nach jeder Änderung) drei Spalten: ohne (f), (f) wie in Runde 1, (f) wie jetzt; je (iii) und Rückfragen „ersetzt“. Erwartet: (iii) wie in Runde 1, Rückfragen nahe „ohne (f)“. **Erkennt die engere Fassung einen Fall (iii) nicht mehr, den Runde 1 erkannte, weitest du sie nicht still: Melde den Fall.** Die langen Läufe über alle acht Startwerte sind in dieser Runde nicht nötig; ein Lauf mit 20.000 Folgen je Spalte genügt, dazu der Zufallstest in `pnpm test`.

**Rechner:** höchstens zwei eigene Prozesse zugleich bei langen Läufen (am 01.01. sind zwei volle Läufe der Leitung an der Überlast gescheitert). Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.

**Dokumente:** Die zwei Berichtigungen an deinen Sätzen (Satz 2 ist zu weit gefasst; der fehlende Satz zur unfertigen Datei) und die Ergänzung zu Satz 8 („Ist unter den verglichenen keine ähnliche, gilt Regel 6“) trägt die Leitung ein; nenne nur den neuen Wortlaut für Lage (f).

**Am Ende:** `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` je einmal, Abschnitt „Runde 2“ im Bericht, Rohdaten in `ap04b-messwerte.md`, in einem Zug hochladen. Das ist die zweite von höchstens drei Runden. Abschlussmeldung höchstens 10 Zeilen.
