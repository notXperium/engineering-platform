# Auftrag AP1 Werkzeuge der Sitzung

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/01-werkzeuge` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap01-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Auf dem Rechner einer Sitzung arbeiten mehrere Agenten in getrennten Arbeitsverzeichnissen. In v0.1a scheiterten dort Testläufe immer wieder an Zeitgrenzen, nur weil ein zweiter Lauf daneben lief. Am Ende dieses Pakets gilt: Volle Testläufe laufen auf einem Rechner nacheinander, und die Messtests eichen sich am Tempo des Rechners, auf dem sie laufen. Das ist die Bedingung dafür, dass in dieser Stufe einmal zwei Bau-Agenten zugleich bauen dürfen (Entscheidung Nr. 90 des Nutzers). Keine Prüfung wird dabei lockerer; bei GitHub ändert sich an keiner Grenze etwas.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt AP1 und Abschnitt 4 („Die Probe mit zweien“)
3. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T8, T10), Abschnitt 6 ganz (die Grenzen, „Geändert mit den Messungen von AP12“, „Wo die Grenzen geprüft werden“), Abschnitt 7 und Abschnitt 8
4. `docs/arbeitsweise/README.md`, Abschnitt 7.1 (wozu die Sperre da ist) und Abschnitt 7.6 (das Muster für eine Sperre: `tools/dev/git-remote.sh`)
5. `docs/plan/v0.1a/zeitgrenzen.md` und `docs/plan/v0.1a/ap12-messwerte.md`: was auf Linux, Mac und Windows gemessen wurde
6. `docs/plan/v0.1a/auswertung.md`, Abschnitt 1: welche Testläufe unter Last scheiterten

Bei Bedarf:

- `docs/plan/v0.1a/status-am-ende.md`, Entscheidungen L-49 bis L-53: wie die Zeitgrenzen entstanden sind
- `docs/architecture/04-code-aufbau.md`, Abschnitte 3 und 9: Importgrenzen und Werkzeuge
- `docs/plan/v0.1a/ap11-pruefung.md` (Nachprüfung, Runde 2): die Lücke im Grenztest der Oberfläche

## 3. Umfang

Enthalten: der Inhalt von AP1 im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Die Sperre.** `pnpm test` und `pnpm test:app` laufen auf einem Rechner nie zugleich, gleich aus welchem Arbeitsverzeichnis sie gestartet werden. Der zweite Lauf wartet und sagt, worauf (wer die Sperre hält und seit wann). Das Warten hat eine Obergrenze; danach scheitert der Lauf mit einer klaren Meldung, er läuft nie still ohne Sperre los. Die Sperre eines beendeten Prozesses wird erkannt und übernommen. Der Ausgang des Testlaufs bleibt der Ausgang des Befehls. Jeder Lauf schreibt eine Zeile in ein Protokoll außerhalb des Repositorys (im temporären Verzeichnis des Rechners): Beginn, Wartezeit, Dauer, Befehl, Arbeitsverzeichnis, Ausgang. Die leitende Sitzung braucht diese Zeilen für die Messwerte der Probe mit zweien. Die beiden Befehle laufen bei GitHub auf Linux, macOS und Windows; die Sperre muss dort funktionieren oder ausdrücklich nichts tun, und sie darf dort nie warten.
2. **Die Eichung.** Die drei Messtests an der gebauten Anwendung (`graph-speed`, `table-speed`, `service-speed` mit `time-limits.ts`) messen im selben Lauf eine Vergleichsgröße und leiten daraus ab, wie schnell dieser Rechner gerade ist. Bei GitHub (`GITHUB_ACTIONS=true`) gelten unverändert die festen Grenzen aus `05-teststrategie.md`, Abschnitt 6. Auf jedem anderen Rechner gilt die feste Grenze mal dem gemessenen Faktor, nie weniger als die feste Grenze. Damit scheitert ein Messtest überall an seiner Grenze; die bisherige Regel „außerhalb von GitHub erst über dem Doppelten“ (`FAR_OVER` in `time-limits.ts`) entfällt. Ist der Rechner so überlastet, dass die Vergleichsgröße selbst nichts mehr aussagt, scheitert der Test mit einer Meldung, die genau das sagt; er besteht dann nicht still.
3. **Die Untergrenze in `time-limits.ts`.** `limitOfCommand` rechnet zwischen 501 und 666 Lagen strenger, als `05-teststrategie.md`, Abschnitt 6, sagt. Richtig ist: 15 ms je 1.000 gespeicherte Lagen, mindestens aber 10 ms.
4. **Der Grenztest der Oberfläche** (`packages/ui/src/inspector/boundaries.test.ts`, „`ui` nennt kein Modul, keinen Typ, kein Feld beim Namen“). Er arbeitet am Text der Dateien. Bekannt sind zwei Lücken: ein Feldname als Konstante, und der Zugriff über `Object.entries` oder `Object.keys`. Schließe beide, wenn es ohne Fehlalarme geht: je Lücke ein Gegenbeispiel, das heute durchgeht und danach scheitert. Ob als Test am Text oder als Regel am Syntaxbaum in `pnpm check`, entscheidest du und begründest es im Bericht. Lässt sich eine Lücke nicht ohne Fehlalarme schließen, belege das mit deinem Versuch und lass den Test an dieser Stelle, wie er ist.

Nicht enthalten, auch wenn es naheliegt:

- **Electron 46.** Es ist am 28.12.2026 noch Beta. Electron bleibt bei 45.8.2 (`docs/STATUS.md`, L-58).
- Alles, was die Anwendung selbst ändert: kein Code unter `packages/` außer dem Grenztest, kein Code unter `apps/desktop/src/`.
- Die Abläufe bei GitHub (`.github/`): Sie bleiben, wie sie sind.
- `CLAUDE.md`, `docs/arbeitsweise/`, `docs/architecture/`: Die leitende Sitzung trägt die Sperre und die Eichung dort nach (Abnahmepunkt 4). Schreib in deinen Bericht, was dort stehen muss: der Befehl, was er tut, wo das Protokoll liegt.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `tools/dev/**`: neue Dateien für die Sperre und ihren Test | alles andere | `package.json` im Wurzelordner: nur die Skripte `test` und `test:app` |
| `apps/desktop/e2e/time-limits.ts`, `time-limits.test.ts`, `service-speed.test.ts`, `graph-speed.test.ts`, `table-speed.test.ts`, `graph-bench.ts`, dazu neue Dateien dort für die Vergleichsmessung | | `apps/desktop/package.json`: nur das Skript `test:app`, falls nötig |
| `packages/ui/src/inspector/boundaries.test.ts` und Probedateien dafür | | `tools/checks/**`: nur, was die Sperre, die Eichung oder Punkt 4 verlangen; jede Änderung dort steht mit Grund im Bericht |
| `docs/plan/v0.1b/ap01-bericht.md`, `docs/plan/v0.1b/ap01-messwerte.md` (Rohdaten) | | |

Fast alle diese Dateien stehen auf der Schutzliste (`tools/dev/protected-files.ts`). Die leitende Sitzung setzt am Pull Request das Etikett `regeln`. Nenne im Bericht jede geschützte Datei, die du geändert hast, mit einem Satz, warum. Der Prüf-Agent liest diese Änderungen gezielt.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `tools/dev/git-remote.sh`, Test `tools/dev/guards.test.sh` über `tools/dev/run-guards-test.ts` | Eine Sperre für alles, was mit GitHub spricht: ein Vorgang zugleich auf dem ganzen Rechner, mit Wiederholung. Der Test läuft nur auf Linux | Stufe 0, AP1 von v0.1a |
| `package.json`, Skript `test` | `vitest run`, dann das Prüfwerkzeug für das Beispielprojekt mit Selbsttest, dann der Test der Schutzvorrichtungen | AP1 von v0.1a |
| `apps/desktop/package.json`, Skript `test:app`; `tools/checks/app-tests.config.ts` | Die Tests an der gebauten Anwendung, eine Datei nach der anderen, mit unsichtbarem Bildschirm (`scripts/with-display.ts`) | AP1, AP12 von v0.1a |
| `tools/checks/every-test-runs.ts` | Ein Lauf scheitert, sobald ein Test nicht gelaufen ist | AP1 von v0.1a |
| `apps/desktop/e2e/time-limits.ts` | `limits`, `limitOfCommand`, `holdAgainstLimits`: die Zeilen des Dienstes gegen ihre Grenzen; bei GitHub an der Grenze, sonst erst über dem Doppelten | AP12 von v0.1a |
| `apps/desktop/e2e/graph-speed.test.ts`, `graph-bench.ts`, `table-speed.test.ts` | Bildzeiten von Graph und Tabelle im echten Fenster, heute mit festen Grenzen auf jedem Rechner | AP10, AP9, AP12 von v0.1a |
| `tools/checks/check.test.ts` | Wächter-Tests für `pnpm check`; Zeitgrenze 180 s als Schutz vor dem Hängen | AP1 von v0.1a |

Der Rechner der Sitzung hat 4 Kerne und 15 GB. `pnpm test` braucht dort allein rund 4,5 Minuten, `pnpm test:app` rund 16 Minuten (`docs/plan/v0.1a/status-am-ende.md`).

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP1, Punkte 1 bis 4. Punkt 4 erfüllt die leitende Sitzung. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1:** Der Test startet keine echten vollen Läufe, sonst riefe `pnpm test` sich selbst auf. Er prüft die Sperre mit Stellvertreter-Befehlen: zwei zugleich gestartete laufen nacheinander; eine verwaiste Sperre wird übernommen; nach der Obergrenze scheitert der Wartende; der Ausgang wird durchgereicht; das Protokoll hat je Lauf eine Zeile. Der Test läuft auf allen drei Systemen oder sagt im Bericht begründet, auf welchem nicht.
- **Punkt 2:** „Künstliche Last“ heißt hier: so viele rechnende Prozesse wie Kerne, über die ganze Dauer des Messtests. Der Bericht zeigt mit Rohdaten in `ap01-messwerte.md`: (a) jeden Messtest allein auf dem ruhigen Rechner; (b) jeden unter dieser Last: er besteht; (c) die Gegenprobe: Mit künstlich verlangsamtem gemessenem Code scheitert er, mit und ohne Last. Die Vergleichsgröße muss dasselbe belasten wie das Gemessene (Rechenzeit bei den Zeilen des Dienstes, das Zeichnen bei den Bildzeiten) und zeitlich dicht am Gemessenen liegen. Begründe im Bericht, warum sie dem Tempo des Rechners folgt. Nach der Gegenprobe steht der Code wieder, wie er war.
- **Punkt 3:** Ein Test belegt, dass mit `GITHUB_ACTIONS=true` genau die festen Grenzen gelten. Die Zahlen der Grenzen ändern sich nicht. Der Prüf-Agent liest jede neue oder geänderte Zahl gegen deine Messwerte.
- **Untergrenze (Festlegung 3):** Der vorhandene Test dazu beschreibt die alte Rechnung. Er ist damit nachweislich falsch (`05-teststrategie.md`, Abschnitt 6); pass ihn an und sag es im Bericht.
- **`tools/checks/check.test.ts`:** Miss seine Dauer allein und unter der künstlichen Last und nenne beide im Bericht. Seine Zeitgrenze misst nichts; sie schützt vor dem Hängen. Reicht sie unter Last nicht, schlag eine neue vor, begründet aus den Messwerten; in diesem Paket darfst du sie ändern.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz, über die neue Sperre, und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Electron 46 gehört nicht zu diesem Paket (L-58).
- Die Zeitgrenzen aus v0.1a gelten unverändert (L-49 bis L-53; `05-teststrategie.md`, Abschnitt 6).
- Eine Zeitgrenze wird nie nach einem roten Lauf angehoben, ohne dass ein Prüf-Agent die neue Grenze gegen Messwerte gelesen hat (`docs/arbeitsweise/README.md`, Abschnitt 16).

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Die Eichung lässt sich für die Bildzeiten (Graph, Tabelle) nicht so bauen, dass Punkt 2 hält. Dann zuerst die Zeilen des Dienstes fertig bauen, die Bildzeiten mit und ohne Last messen und melden.
- Ein anderer Test als die drei Messtests und `check.test.ts` scheitert unter der künstlichen Last an einer Zeitgrenze. Dann nennst du ihn mit Messwerten und änderst seine Grenze nicht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
