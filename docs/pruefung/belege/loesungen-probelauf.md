# Lösungen zu den Befunden des Probelaufs der Startnachricht

Stand: 21.12.2026. Festgelegt von der Sitzung, die die Prüfung leitet. Grundlage: `/home/user/work/pruefung/bericht-probelauf.md` (Befunde Nr. 1 bis 30). Die Nummern P1 bis P30 entsprechen den Befunden.

Schon erledigt oder nicht Teil dieses Auftrags: P15 (Statusdatei und Protokoll; macht die leitende Sitzung am Schluss), P16 (Konzept-Dokument; macht die leitende Sitzung), P17 (Startnachricht „neue Sitzung mitten in v0.1a“; schon geändert), P18 (bewusst gelassen).

**Nicht anfassen:** alle Dateien `docs/arbeitsweise/startnachrichten/PROMPT-*.txt` und `docs/design/start/PROMPT-*.txt` (sie stehen Zeichen für Zeichen auch im Konzept-Dokument), `docs/STATUS.md`, `docs/pruefung/**`, `docs/freigabe.md`, `docs/architecture/09-gegenpruefung.md`, `docs/spikes/**`.

---

## P1 Die Design-Sitzung darf nach dem Ja des Nutzers in den Hauptzweig hochladen

Regel: In den Hauptzweig laden genau zwei Sitzungen hoch, jede erst nach dem Ja des Nutzers: die leitende Sitzung, wenn er eine Stufe abgenommen hat, und die Design-Sitzung, wenn er das Design freigegeben hat. Agenten nie. Der Befehl ist für beide derselbe:

```bash
PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main
```

Eintragen:

1. `CLAUDE.md`, Abschnitt 4: den Punkt „Zusammengeführt wird …“ um einen Satz ergänzen (die Design-Sitzung führt ihren Zweig `design` nach der Freigabe des Designs ebenso in den Hauptzweig zusammen) und den Punkt „Kein erzwungenes Hochladen … In den Hauptzweig lädt nur die leitende Sitzung hoch, nach der Abnahme durch den Nutzer“ nach der Regel oben fassen.
2. `CLAUDE.md`, Abschnitt 5: nach den zwei Befehlen für `tools/dev/git-remote.sh` den Befehl oben nennen, mit einem Satz davor: wer ihn benutzen darf und wann (Verweis auf Abschnitt 4), und dass ein gewöhnliches `git push` in den Hauptzweig immer gesperrt ist.
3. `.claude/hooks/block-main-push.sh` (die zwei Meldungen) und `tools/dev/git-remote.sh` (Kommentar oben und Meldung „refused: no push to main …“), dazu der Kopfkommentar in `tools/dev/guards.test.sh`: jeweils die Design-Sitzung mit nennen. Nur Texte ändern, kein Verhalten. Danach muss `bash tools/dev/guards.test.sh` weiter „passed: 52, failed: 0“ ergeben; prüft ein Test einen Wortlaut, den Wortlaut dort mitziehen.
4. `docs/arbeitsweise/README.md`: Abschnitt 7.4, Tabelle der Zweige, Zeile `main` (dazu: einmal die Design-Sitzung nach der Freigabe des Designs), und Abschnitt 5, „Ende der Stufe“, Schritt 5: Der Satz „Das ist die einzige Stelle, an der in den Hauptzweig hochgeladen wird“ gilt für die Leitung; außer ihr lädt nur die Design-Sitzung nach der Freigabe des Designs dorthin hoch (`CLAUDE.md`, Abschnitt 4).
5. `docs/design/form-des-ergebnisses.md`: dort, wo der Zweig `design` und das Zusammenführen beschrieben sind (suche nach „design“ und „Hauptzweig“), den Befehl nennen: erst `git checkout main`, `git merge --no-ff design`, dann der Befehl oben. Gibt es dort keine passende Stelle, in `docs/design.md` im Kopfteil für die Design-Sitzung.
6. `docs/arbeitsweise/startnachrichten/SO-STARTEST-DU.md`, im Schritt, in dem der Nutzer vor dem Start prüft, ob die Design-Runde fertig ist: einen weiteren Punkt zum Abhaken. Inhalt: Im Code-Repository gibt es im Hauptzweig die Datei `docs/design/STAND.md` (bei GitHub: Repository öffnen, Ordner `docs`, Ordner `design`). Fehlt sie, ist das Design noch nicht im Hauptzweig; dann zuerst die Design-Sitzung fragen. Einfache Sprache, Anrede „du“ wie im Rest der Datei.

## P2 Kopf von `.claude/agents/manager.md`

Die Beschreibung (`description`) in doppelte Anführungszeichen setzen, damit der Kopf gültiges YAML ist. Danach alle fünf Dateien in `.claude/agents/` prüfen: den Teil zwischen den beiden Zeilen `---` mit `python3 -c "import yaml…"` laden; alle fünf müssen laden. Ausgabe in den Bericht.

## P3 AP7 und der echte Dienst

`docs/plan/v0.1a.md`, AP7, bei „Hängt ab von“: ergänzen, dass AP7 gegen den Ersatz-Dienst gebaut, geprüft und zusammengeführt wird. Was an den Abnahmepunkten 5, 6 und 8 den echten Dienst braucht (Punkt 5: der Teil „gegen den echten Dienst“; Punkt 6: `app.saveDiagnostics`; Punkt 8: `projects.restoreBackup` und `projects.remove`), wird geprüft und geschlossen, sobald AP6 Teil b zusammengeführt ist. Bis dahin stehen diese Punkte in `docs/STATUS.md` als offen. Das ist dieselbe Regel wie bei AP8 bis AP10 für die Abnahmepunkte mit Neustart.

`docs/arbeitsweise/README.md`: Prüfe, ob Abschnitt 6 („Ablauf eines Arbeitspakets“ oder „Wann ein Arbeitspaket fertig ist“) den Fall schon regelt, dass ein Paket mit Abnahmepunkten zusammengeführt wird, die laut Plan erst später prüfbar sind. Wenn nicht, einen kurzen Absatz ergänzen: Solche Punkte nennt der Plan ausdrücklich; sie stehen in `docs/STATUS.md` als offen; sobald der Vorgänger zusammengeführt ist, prüft ein Prüf-Agent sie auf dem Zweig der Stufe, und die Leitung schließt sie. Ein Paket gilt für die Messwerte als fertig, wenn es zusammengeführt ist; die später geschlossenen Punkte werden in seiner Zeile nachgetragen.

## P4 AP12: Bau-Teil und Schritte der Leitung trennen

`docs/plan/v0.1a.md`, AP12. Die Nummern der Abnahmepunkte bleiben (andere Dateien verweisen auf Punkt 5 und 6).

- „Inhalt“ in zwei Teile gliedern. **Teil des Bau-Agenten:** Test der ganzen Anwendung nach `05-teststrategie.md`, Abschnitt 5 (samt losem Element und unvollständiger Schnittstelle), Messung der Zeitgrenzen auf allen drei Systemen, die Prüfliste für den Nutzer als Datei, eine Liste aller Abweichungen zwischen Code und `docs/architecture/` im Bericht. **Schritte der leitenden Sitzung am Ende der Stufe** (`docs/arbeitsweise/README.md`, Abschnitt 5, „Ende der Stufe“): Abweichungen in `docs/architecture/` nachtragen, Testversion für Mac und Windows, Messwerte und Auswertung, Übergabe an den Nutzer, `docs/STATUS.md`, Plan für v0.1b.
- Bei den Abnahmepunkten kennzeichnen: Punkte 1, 2 und 4 sind die Abnahmepunkte des Arbeitspakets (Punkt 4: die Leitung trägt nach, der Prüf-Agent prüft). Punkte 3, 5 und 6 sind Schritte der Leitung, keine Abnahmepunkte eines Agenten; sie werden in der Reihenfolge 5, 6, 3 erfüllt, nachdem der Bau-Teil zusammengeführt ist.

`docs/arbeitsweise/README.md`, Abschnitt 5, „Ende der Stufe“, Schritt 1: statt „AP12 ist zusammengeführt“: Der Bau-Teil von AP12 (Abnahmepunkte 1, 2 und 4) ist zusammengeführt, die Zeile von AP12 steht in `messwerte.md`, alle Läufe auf drei Systemen sind grün. Dazu ein Satz, dass die Punkte 5, 6 und 3 von AP12 die Schritte 2 bis 3 hier sind. Prüfe, ob Abschnitt 14 (14.1, 14.2, 14.6) dazu passt, und gleiche an, wo ein Satz jetzt nicht mehr stimmt.

## P5 Erste Antwort: Fähigkeiten nach Augenschein

`docs/arbeitsweise/README.md`, Abschnitt 5, Schritt 0, Punkt 1: ergänzen: Was die Sitzung kann (Agenten starten, ins Repository schreiben, Zweige hochladen und zusammenführen), nennt die erste Antwort nach Augenschein, also danach, welche Werkzeuge die Sitzung hat. Belegt wird es mit den Proben in Punkt 5. Weicht eine Probe ab, sagt die Leitung es dem Nutzer gleich.

## P6 Schritt 0: ein Weg für die ersten Dateien; K3 und K4

Im selben Schritt 0:

- Punkt 3: `docs/STATUS.md`, `docs/plan/<stufe>/messwerte.md` und `docs/plan/<stufe>/verlauf.md` anlegen und direkt in `stufe-<stufe>` hochladen (kein Pull Request).
- K3, Probe: Eine kleine eigene Änderung (die erste Zeile in `docs/plan/<stufe>/verlauf.md`) läuft als Pull Request `ap/<stufe>/00-start` in den Stufen-Zweig.
- K4, Probe: Am Pull Request von AP1 die Benachrichtigung einschalten, sobald dessen Abläufe stehen. Vorher gibt es keine Läufe; bis dahin steht K4 in `docs/STATUS.md` als offen.

## P7 K7 passt zur Regel des Managers

K7, Probe: Einen `manager` mit der Aufgabe starten, einen `builder` zu starten, der nur `git log -1 --oneline` ausgibt und nichts baut, und dessen Antwort samt Kennung zurückzumelden. (Der Manager startet nach seinen Regeln nur Agenten vom Typ `builder`.)

## P8 Was bei GitHub nur die Leitung tut

`docs/arbeitsweise/README.md`, Abschnitt 6 (Ablauf eines Arbeitspakets) oder 7.7, als eigener kurzer Absatz „Was bei GitHub nur die Leitung tut“: Pull Requests anlegen; die Etiketten `voll` und `regeln` setzen; den Bau einer Testversion auslösen, auch für ein einzelnes Arbeitspaket (`tools/dev/git-remote.sh push origin ap/<stufe>/<NN-name>:testversion`); Probe-Pull-Requests, die ein Abnahmepunkt verlangt (bei AP1 die Punkte 6 und 8). Der Bau-Agent löst nichts davon aus. Er meldet, wann es fällig ist, und beschreibt im Bericht, was die Leitung dafür tun muss.

Schritt 0, neuer Punkt: Die Etiketten `voll` und `regeln` bei GitHub anlegen. Geht das mit dem Zugang der Sitzung nicht, bittet die Leitung den Nutzer darum und nennt ihm die Klicks.

`docs/plan/v0.1a.md`, AP1: ein Satz, der auf diesen Absatz verweist (für die Abnahmepunkte 1, 3, 4, 6 und 8).

## P9 Einträge in `CLAUDE.md` und `docs/architecture/` macht die Leitung

`docs/plan/v0.1a.md`, AP1, Inhalt: „AP1 legt die Node-Version … fest und trägt sie in `04-code-aufbau.md`, Abschnitt 9, ein“ wird zu: AP1 legt sie fest und nennt sie im Bericht; die Leitung trägt sie dort ein. Ebenso der Befehl, mit dem die gebaute Anwendung auf dem Rechner der Sitzung startet (`CLAUDE.md`, Abschnitt 5).

`docs/arbeitsweise/README.md`, Abschnitt 6: einen Satz als allgemeine Regel: Was ein Arbeitspaket in `CLAUDE.md`, `docs/architecture/` oder `docs/design.md` nachzutragen hat, nennt der Bau-Agent im Bericht; die Leitung trägt es ein, außer der Auftrag gibt dem Bau-Agenten die Datei ausdrücklich. Prüfe, ob das schon dasteht (Abschnitt 8.5 oder die Regeln in `.claude/agents/builder.md`), und ergänze nur, was fehlt.

## P10 Fehlende Werkzeuge in `docs/architecture/07-pakete.md`

In die Übersichtstabelle, Bereich „Werkzeuge“ (oder der dort schon benutzte Name für Vitest, dependency-cruiser und ähnliche), neue Zeilen, geprüft am 21.12.2026 in der Paket-Registratur von npm:

| Paket | Version | Letzte Veröffentlichung | Lizenz | Urteil |
| --- | --- | --- | --- | --- |
| `eslint` | 10.17.0 | 11.12.2026 | MIT | ok |
| `typescript-eslint` | 8.76.0 | 20.12.2026 | MIT | ok mit Hinweis 1 |
| `prettier` | 3.10.3 | 14.12.2026 | MIT | ok |
| `@vitejs/plugin-react` | 6.3.1 | 02.12.2026 | MIT | ok |

Dazu ein Satz unter der Tabelle oder bei den Hinweisen: Die Liste der Lizenzen aus dem Bau erzeugt `pnpm licenses list`; dafür ist kein weiteres Paket nötig.

Hinweis 1 (TypeScript 7) ergänzen: Stand 21.12.2026 nennt `typescript-eslint` 8.76.0 als verträglich nur `typescript` ab 4.8.4 und unter 6.1.0 (Angabe `peerDependencies`). TypeScript 7 gehört nicht dazu; die neueste Version der Reihe 6 ist 6.0.3. AP1 probiert es trotzdem aus. Läuft es nicht, bleibt es bei der letzten verträglichen Version von TypeScript, denn die Verbote in `pnpm check` (etwa ein Versprechen ohne `await`) brauchen `typescript-eslint`.

Prüfe, ob die Datei irgendwo sagt, alle Werkzeuge seien geprüft, und gleiche es an.

## P11 AP6: zwei Teile mit eigenen Zweigen, Dateien und Abnahmepunkten

`docs/plan/v0.1a.md`, AP6:

- Teil a ist ein eigener Auftrag: Zweig `ap/v0.1a/06a-protokoll`, Dateien `ap06a-auftrag.md`, `ap06a-bericht.md`, `ap06a-pruefbericht.md`. Teil b: Zweig `ap/v0.1a/06b-dienst`, Dateien `ap06b-…`.
- Abnahmepunkte von Teil a (neu, mit den Nummern A1 bis A3, damit die Nummern 1 bis 9 bleiben): A1 Jede Nachricht aus `02-befehle.md`, Abschnitt 8, hat eine Prüfregel; ungültige Nachrichten werden abgelehnt (Test). A2 Der Ersatz-Dienst beantwortet alle Aufrufe der Stufe, führt Befehle auf einem Modell im Arbeitsspeicher aus und sendet `session.changed`; ein Test spielt den Aufbau des Beispielprojekts gegen ihn durch. A3 `protocol` importiert nur, was `04-code-aufbau.md`, Abschnitt 3, erlaubt. Lies `02-befehle.md`, Abschnitt 8, und `04-code-aufbau.md`, Abschnitte 2 und 3, und fasse die drei Punkte so, dass sie dazu passen (zum Beispiel, wo der Ersatz-Dienst liegt).
- Die Abnahmepunkte 1 bis 9 gehören zu Teil b.

`docs/arbeitsweise/vorlagen.md` und `docs/arbeitsweise/README.md`: wo AP6a und AP6b in Beispielen oder Tabellen stehen (Zweige, Dateinamen, „–“ bei den Abnahmepunkten von 6a), angleichen.

## P12 Skizzen: Zweig, Bild, Zeigen

- Zweig: `ap/<stufe>/00-skizzen`, einer für alle Skizzen einer Stufe. Der Skizzen-Agent lädt dorthin hoch; die Leitung führt ihn in `stufe-<stufe>` zusammen (kein Pull Request nötig, es sind nur Dokumente). `docs/arbeitsweise/README.md`, Abschnitt 7.4, Tabelle der Zweige: neue Zeile. `.claude/agents/sketcher.md`: den Zweig nennen statt „auf dem Zweig, den der Auftrag nennt“ (der Auftrag nennt ihn weiter; der Name ist dieser).
- Bild: Der Skizzen-Agent erzeugt das PNG mit dem Browser der Sitzung (Chromium mit Playwright, in Cloud-Sitzungen vorinstalliert). Fehlt er, gibt er nur die HTML-Datei ab und sagt es. In `sketcher.md` eintragen.
- Zeigen: `docs/arbeitsweise/README.md`, Abschnitt 9 („Der Nutzer“) oder dort, wo die Skizzen beschrieben sind: Die Leitung schickt dem Nutzer das Bild in der Sitzung als Datei. Geht das nicht, nennt sie ihm die Adresse der Datei bei GitHub im Zweig der Stufe.

## P13 Design-Werte: Quelle bleibt `docs/design/tokens/`

`docs/plan/v0.1a.md`, AP7, Inhalt: statt „(die Dateien ziehen nach `packages/ui` um; danach verweist `docs/design.md` dorthin)“: `docs/design/tokens/` bleibt die Quelle. AP7 erzeugt daraus mit einem Skript die Dateien für `packages/ui`; ein Test prüft, dass beide gleich sind. Nichts zieht um: Die Musterseiten in `docs/design/muster/` und der Skizzen-Agent lesen weiter aus `docs/design/tokens/`.

Suche in `docs/design.md`, `docs/design/festlegungen.md`, `docs/design/form-des-ergebnisses.md` und `docs/arbeitsweise/` nach Stellen, die den Umzug nennen („ziehen … um“, „Umzug“, „verweist … dorthin“), und gleiche sie an.

## P14 Anmelde-Datei in `apps/desktop`

- `docs/plan/v0.1a.md`: AP1 legt in `apps/desktop` die Datei an, in der die Oberflächen-Seiten der Module bei `ui` angemeldet werden (`04-code-aufbau.md`, Abschnitt 4 oder dort, wo die Anmeldung beschrieben ist), zunächst leer. Bei AP7 unter „Pakete“ ergänzen: `apps/desktop` (nur diese Anmelde-Datei).
- `docs/arbeitsweise/README.md`, Abschnitt 7.2: Diese Datei ist für AP7 bis AP10 eine gemeinsame Datei: nur Zeilen hinzufügen, nichts umformatieren. Der Rest von `apps/desktop` gehört in Welle 5 AP6 Teil b.

## P19 Listen angleichen

- `docs/arbeitsweise/README.md`, Abschnitt 8.1 (Schutzliste): `.claude/` mit nennen, wie im Plan.
- `docs/plan/v0.1a.md`, AP1, Abnahmepunkt 7: je ein absichtliches Beispiel für jedes Verbot aus dem Inhalt: `any`, `@ts-ignore`, `eslint-disable` ohne Begründung, `.skip`, `.only` und ein Versprechen ohne `await`.

## P20

`docs/arbeitsweise/startnachrichten/SO-STARTEST-DU.md`: „Dass alle vier Voraussetzungen erfüllt sind.“ wird zu „Dass alle Voraussetzungen erfüllt sind.“

## P21

`docs/arbeitsweise/vorlagen.md`, bei „Der Stand der vorigen Stufe wandert nach `docs/plan/<vorige Stufe>/abschluss.md`“: ergänzen, dass es für die Architektur-Sitzung `docs/plan/stufe-0/abschluss.md` ist.

## P22 Beispiele in `vorlagen.md` an den Plan angleichen

Die Zahl der Abnahmepunkte in den Beispielen muss zum Plan passen, wie er jetzt ist (zähle im Plan nach; ein Punkt „Entfällt“ zählt nicht). Die Tabelle der Fähigkeiten im Beispiel für `docs/STATUS.md` bekommt die Zeile K7. Stellen, die „8 erfüllt“ oder Ähnliches für AP3 sagen, passend zum Beispiel AP3 (Punkte 1 bis 9, Punkt 8 entfällt).

## P23

`docs/plan/v0.1a.md`, AP11, „Hängt ab von“: AP7, AP4, AP6 Teil b, AP9 und AP10 (das Kontextmenü arbeitet in Graph, Tabelle und Baum). Prüfe, dass Schaubild und Wellen dazu passen (AP11 in Welle 6).

## P24

`docs/arbeitsweise/README.md`, Schritt 0, neuer Punkt: Bausteine nachlesen. Ob Electron nachgezogen wird (`docs/architecture/07-pakete.md`, Hinweis 2), und ob sich an den Werkzeugen von Claude Code etwas geändert hat (Abschnitt 11). Ergebnis in `docs/STATUS.md`.

## P25

`docs/recherche/testversionen-workflow-vorschlag.yml`: ganz oben Kommentarzeilen: überholt, nicht als Vorlage nehmen; gültig ist `docs/testversionen.md`, Abschnitt „Ablauf bei GitHub“; die erprobte Vorlage ist `docs/spikes/code/testbuild/workflow-spike-testbuild.yml`.

## P26

`docs/arbeitsweise/README.md`: an der ersten Stelle, an der die Zahl der Arbeitspakete steht, einmal sagen: Der Plan hat zwölf Arbeitspakete; AP6 hat zwei Teile, die getrennt gebaut und gemessen werden, deshalb haben Tabellen 13 Zeilen.

## P27

`docs/arbeitsweise/README.md`, Abschnitt 7.1, Zeichen 2: ergänzen: Gibt es keinen Zeitpunkt ohne Bau-Agenten, gilt als Vergleich der letzte gemessene Lauf aus einer Welle mit einem Bau-Agenten.

## P28

`docs/plan/v0.1a.md`: AP1 nimmt `tools/handmodell-check` in den Workspace auf (ein gemeinsames Lockfile); die Befehle aus `CLAUDE.md`, Abschnitt 5, laufen weiter. AP2: `packages/testing` reicht das Vergleichsschema aus `tools/handmodell-check` weiter. Tests binden es nur über `testing` ein, Produktcode nie. AP2 nennt im Bericht den Satz, den die Leitung dafür in `04-code-aufbau.md`, Abschnitt 3, nachträgt.

## P29

`.claude/agents/reviewer.md`: bei `tools` zusätzlich `Edit`. Im Text ein Satz (falls nicht schon vorhanden): Für Gegenproben darf der Prüf-Agent Dateien in seinem Arbeitsverzeichnis ändern; er committet nichts davon und setzt am Ende alles zurück.

## P30

`docs/arbeitsweise/README.md`, K1, Probe: zusätzlich an den Angaben der Sitzung zum Agenten ablesen, mit welchem Modell und welcher Denkstufe er lief, soweit die Sitzung es zeigt. Bei „Wenn nein“ bleibt: Modell und Denkstufe bei jedem Aufruf ausdrücklich mitgeben.
