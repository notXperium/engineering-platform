# Auftrag AP12 Abnahme der Stufe (Teil des Bau-Agenten)

**Entwurf vom 22.12.2026.** Die Basis und Abschnitt 5 werden ergänzt, sobald AP8, AP7b, AP10 und AP11 zusammengeführt sind. Erst dann startet der Bau-Agent.

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/12-abnahme` |
| Basis | Zweig `stufe-v0.1a`, mit allen anderen Arbeitspaketen der Stufe. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap12-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Die Stufe ist nachweislich fertig. Am Ende zeigt ein Test an der gebauten Anwendung auf Linux, Mac und Windows das „Fertig, wenn“ der Stufe: Die Struktur des Beispielprojekts lässt sich über die Oberfläche vollständig anlegen und verknüpfen und lädt nach einem Neustart unverändert. Alle Zeitgrenzen sind auf allen drei Systemen gemessen, und der Nutzer hat eine Prüfliste, mit der er die Stufe an seinen Rechnern selbst prüft.

Die Schritte der leitenden Sitzung am Ende der Stufe (Testversion, Auswertung, Übergabe) gehören nicht zu deinem Auftrag.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP12, und die Zeile „Fertig, wenn“ der Stufe
3. `docs/architecture/05-teststrategie.md` ganz, vor allem Abschnitt 5 (der Abnahme-Ablauf als Test, T8 und T6), Abschnitt 6 (Zeitgrenzen, T10) und Abschnitt 7
4. `docs/handmodell/README.md` und das Beispielprojekt (`docs/handmodell/`), das Prüfwerkzeug `tools/handmodell-check`
5. Die Berichte der Arbeitspakete, je der Abschnitt „Für die Nachbarn“ und „Nicht geprüft“: `ap06b-bericht.md`, `ap07a-bericht.md`, `ap07b-bericht.md`, `ap08-bericht.md`, `ap09-bericht.md`, `ap10-bericht.md`, `ap11-bericht.md`
6. `docs/STATUS.md`, Abschnitt „Was offen bleibt“, und `docs/testversionen.md`
7. `docs/design.md`, Abschnitte 14.4 und 15, für die Prüfliste

## 3. Umfang

1. **Abnahme-Test über die Oberfläche (T8)** an der gebauten Anwendung mit dem echten Dienst und leerem, eigenem Datenverzeichnis, genau nach `05-teststrategie.md`, Abschnitt 5: Projekt anlegen; Elemente im Graph und in der Tabelle; Funktionen; Schnittstellen mit ihren Enden; Anforderungen; Notizen; alle Verknüpfungen. Jede Eingabeart mindestens einmal: Graph, Tabelle, Inspector, Befehlspalette, Tastatur. Danach ein loses Element und eine Schnittstelle mit nur einem Ende anlegen, prüfen, dass die Prüfleiste beide zeigt, und beide wieder löschen. Einige Knoten an feste Stellen ziehen; eine Tabellen-Ansicht mit Spalten, Sortierung, Filter und Gruppen anlegen. Anwendung beenden und neu starten. Vergleich mit dem Beispielprojekt nach Kürzel, Titel, Status, Eigenschaften, Beschreibung und Verknüpfungen samt deren Angaben; die gezogenen Lagen und die Tabellen-Ansicht stehen wie zuvor. Die Dateien auf der Platte lesen und sofort wieder schreiben: bytegleich.
2. **Derselbe Ablauf ohne Fenster über das Protokoll (T6)**, mit Varianten und Varianten-Vermerken über die allgemeinen Befehle und der Lage aller Knoten über `view.setNodes`.
3. **Fehler im Fenster fallen auf:** Ein nicht gefangener Fehler im Fenster (`pageerror`) und ein Verstoß gegen die Inhaltsrichtlinie lassen jeden Test an der gebauten Anwendung scheitern, nicht nur am Schaufenster.
4. **Zeitgrenzen (T10)** auf Linux, Mac und Windows messen, alle Zeilen der Tabelle in `05-teststrategie.md`, Abschnitt 6, auf einem Rechner ohne Nebenlast (maßgeblich ist der Lauf bei GitHub). Eine Datei `docs/plan/v0.1a/zeitgrenzen.md` nennt je Zeile die Grenze, den Wert je System, den Lauf und, wo ein Wert die Grenze reißt, die Ursache und einen Vorschlag: nachbessern oder die Grenze begründet ändern. Du änderst keine Grenze selbst. Bekannte knappe Stellen: Schreiben zweier Dateien unter Windows 133 bis 155 ms (Grenze 100); ein Befehl an einer Ansicht mit über 3.000 gespeicherten Lagen 10 bis 24 ms (Grenze 10); Öffnen des großen Projekts mit beschädigter Zeile unter Windows einmal 1.217 ms (Grenze 1.000); Graph unter Windows: verschieben bei 500 Kästen Median 31,2 ms (Grenze 33,4).
5. **Die Prüfliste für den Nutzer** als Datei `docs/plan/v0.1a/pruefliste.md`: deutsch, einfache Sprache, ohne Fachjargon, Schritt für Schritt, je Schritt was er tut und was er sehen soll. Sie prüft das „Fertig, wenn“ und alle wichtigen Funktionen der Stufe am Beispielprojekt, zuerst am Mac, dann am PC: Testversion öffnen (nach `docs/testversionen.md`), Projekt anlegen, Elemente im Graph anlegen, umhängen und verbinden, Tabelle mit Sortieren, Filtern und Gruppieren, Inspector, Suche und Befehlspalette, Kontextmenü, Undo und Redo, Löschen mit Vorschau, Hell und Dunkel, Neustart, ein Projekt aus der Liste entfernen, die Diagnosedatei. Am Ende ein Abschnitt „Bitte ansehen und entscheiden“ mit den Punkten aus `docs/STATUS.md`, „Was offen bleibt“, die dort für die Prüfliste vermerkt sind. Die Leitung ergänzt die Liste danach selbst.
6. **Abweichungen zwischen Code und `docs/architecture/`:** im Bericht eine Liste, je Abweichung Datei und Stelle im Dokument, was im Code gilt, und ob das Dokument oder der Code geändert werden sollte. Du änderst `docs/architecture/` nicht; das trägt die Leitung nach.
7. **Kleine Reste** (Stand 22.12.2026, 17:15 UTC; die Startnachricht nennt, was noch dazukommt):
   - (a) `packages/ui/src/table/object-table.test.tsx`, Test „shows what fits of a view that was changed from outside“: Er prüft die Zeilen sofort nach den Spaltenköpfen, ohne zu warten, und scheiterte einmal unter Last. Berichtige ihn (warten, bis die Zeilen da sind), ohne die Erwartung zu ändern; nenne alten und neuen Wortlaut im Bericht.
   - (b) Tests am Schaufenster und an der gebauten Anwendung, die mit `expect.poll` ohne Zeitangabe warten (dann gilt 1 Sekunde): Unter Last scheiterte daran einmal `apps/desktop/e2e/showcase.test.ts` unter Windows (Lauf 51109003943). Gib solchen Stellen eine Wartezeit wie in den Dateien von AP7b (20 Sekunden), ohne eine Erwartung zu ändern. Eine feste Pause (`waitForTimeout`) ist kein Ersatz.
   - (d) `apps/desktop/src/main/end-of-work.test.ts` (AP7b, Nachprüfung der Runde 3): ein Test, der festhält, dass ein weiteres Beenden während des Schreibens das Fenster nicht noch einmal fragt; scheitert er am Code, meldest du es, statt den Code zu ändern.
   - (e) `packages/ui/src/inspector/boundaries.test.ts` (AP11, Nachprüfung der Runde 2, „Neu“ 1): Der Grenztest erkennt zerlegte Parameter auch an gewöhnlichen Funktionen (`function momentOf({ props }: ModelObject) { return props['date']; }`), mit dieser Schreibweise als Probe. Der Abschnitt „Was der Grenztest nicht kann“ im Test nennt zusätzlich: der Feldname als Konstante in derselben Datei, `Object.entries(x.props)`.
   - (f) `packages/ui/src/inspector/inspector.test.tsx` (AP8, „Neu“ 2 ebenda): ein Test für den Teil der Bedingung in `use-editing.ts`, „der Fokus steht woanders in derselben Zeile“; heute bestehen alle Tests auch ohne ihn. Scheitert er am Code, meldest du es.
   - (c) Die Tabelle der Kürzel (`docs/design.md`, 14.4) und die Prüfliste nennen dieselben Tasten; fällt dir beim Schreiben der Prüfliste ein Unterschied zwischen Dokument und Anwendung auf, kommt er in die Liste der Abweichungen.

Nicht enthalten: neue Funktionen; Änderungen an Grenzen oder am Design; die Testversion; die Auswertung.

## 4. Dateien

| Ort | Was |
| --- | --- |
| `apps/desktop/e2e/` | neue Testdateien für T8; in vorhandenen nur die Stelle, die Fehler im Fenster sammelt (Punkt 3) |
| `packages/testing/src/**` | Helfer für den Vergleich mit dem Beispielprojekt und für T6; vorhandene nur ergänzen |
| `packages/host/src/**`, `packages/store/src/**` | nur neue Testdateien (T6, Messungen); kein Produktcode, außer ein Test zeigt einen Fehler: Dann hältst du an und meldest ihn |
| `packages/ui/src/table/object-table.test.tsx`, `apps/desktop/e2e/*.test.ts` | nur die Stellen der kleinen Reste (a) und (b): Wartezeiten, keine Erwartung |
| `docs/plan/v0.1a/pruefliste.md`, `zeitgrenzen.md`, `ap12-bericht.md` | neu |

Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an. Findest du einen Fehler in einem anderen Arbeitspaket, behebst du ihn nicht selbst: Du schreibst den Test, der ihn zeigt, und meldest ihn.

## 5. Was schon da ist

Stand 22.12.2026, mit AP11 (lies die Dateien selbst; die Liste ist ein Wegweiser, kein Ersatz):

| Was | Wo |
| --- | --- |
| Das Beispielprojekt über das Protokoll anlegen, Vergleich zweier Projekte | `packages/testing/src/sample-over-protocol.ts`, `sample-projects.ts`, `comparison-schema.ts`, `protocol-client.ts`, `service-contract.ts` (AP6b). Prüfe zuerst, wie weit T6 damit schon steht; ergänze, was nach `05-teststrategie.md`, Abschnitt 5, fehlt (Varianten, Varianten-Vermerke, `view.setNodes`) |
| Tests an der gebauten Anwendung mit dem echten Dienst und eigenem Datenordner | `apps/desktop/e2e/app.test.ts`, `service.test.ts`, `projects-service.test.ts` (anlegen, schließen, neu starten, öffnen; AP7b), `search-real.test.ts` (AP11), `table-restart.test.ts`, `inspector-restart.test.ts`. Nimm deren Art, die Anwendung zu starten und neu zu starten; baue keine zweite |
| Das Schaufenster mit nachgebautem Dienst, die Sammlung der Verstöße gegen die Inhaltsrichtlinie (`complaints`) | `apps/desktop/e2e/showcase/`, `showcase.test.ts` |
| Helfer für den Graph (Kästen ziehen, verbinden, Lagen lesen) | `apps/desktop/e2e/graph-bench.ts` (`GraphBench`), `graph-build.test.ts` |
| Messungen | `packages/testing/src/measure-core.ts`, `measure-commands.ts`, `measure-store.ts`, `measure-protocol.ts`, `large-project.ts`; `packages/host/src/measure.test.ts`, `packages/store/src/measure.test.ts`; Bildzeiten: `apps/desktop/e2e/table-speed.test.ts`, `graph-speed.test.ts`; frühere Werte: `docs/plan/v0.1a/ap10-messwerte.md` und die Berichte von AP3, AP5, AP6b, AP9 |
| Das Prüfwerkzeug für das Beispielprojekt | `tools/handmodell-check` (geschützt; nur benutzen) |
| Die Tabelle der Kürzel als Test | `apps/desktop/e2e/shortcuts.test.ts` (AP11) |
| Bilder der Anwendung für die Prüfliste | `apps/desktop/dist/pictures/` nach `pnpm test:app` |

## 6. Abnahmepunkte

Die Punkte 1, 2 und 4 aus `docs/plan/v0.1a.md`, AP12, wörtlich (Punkt 4: du lieferst die Liste, die Leitung trägt nach, der Prüf-Agent prüft). Dazu:

- **Z5.** T8 und T6 bestehen auf Linux, Mac und Windows im vollen Lauf; schlägt nur T8 fehl, sagt die Meldung, in welchem Schritt.
- **Z6.** Der Vergleich mit dem Beispielprojekt ist streng: Eine Gegenprobe (eine Verknüpfung weglassen, einen Titel ändern, eine Eigenschaft ändern) lässt ihn scheitern.
- **Z7.** `zeitgrenzen.md` hat für jede Zeile der Tabelle einen Wert je System aus einem genannten Lauf.
- **Z8.** Die Prüfliste lässt sich von jemandem ohne Vorwissen abarbeiten: Jeder Schritt nennt genau, was zu tun ist und was erscheinen soll, mit den Wörtern, die auf dem Bildschirm stehen.

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Die Messtests für Tabelle und Graph brauchen einen ruhigen Rechner; maßgeblich ist der Lauf bei GitHub.
- Die Ausnahme für beschädigte Projekte bei der Grenze von 10 ms je Befehl (`05-teststrategie.md`, Abschnitt 6).
- Der Pull Request trägt von Anfang an das Etikett `voll`.
- Die Zeitgrenze je Auftrag bei GitHub liegt seit dem 22.12.2026 bei 40 Minuten (L-43); der volle Lauf braucht auf Mac und Windows inzwischen rund 19 Minuten. Halte neue Tests an der gebauten Anwendung knapp: keine festen Pausen, ein Start der Anwendung für mehrere Schritte, wo es geht. Nenne im Bericht, wie lange dein Abnahme-Test je System braucht.
- Electron bleibt in v0.1a bei 45.8.2: Version 46 ist am 22.12.2026 noch Beta (L-45). Die Kennung der Anwendung (`appId`) bleibt der Platzhalter, bis der Name der Anwendung feststeht (L-45). Beides ist nicht dein Auftrag.
- Du arbeitest als einziger Bau-Agent; der Rechner ist ruhig. Scheitert lokal trotzdem ein Messtest an seiner Zeitgrenze, fahre die Datei allein nach und nenne es im Bericht.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Ein Schritt des Abnahme-Ablaufs geht über die Oberfläche nicht (eine Funktion fehlt oder ist fehlerhaft): Test, der es zeigt, und Meldung.
- Der Vergleich mit dem Beispielprojekt scheitert an etwas, das kein Fehler des Tests ist.
- Eine Zeitgrenze wird deutlich gerissen.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine geschützte Datei.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Deine Abschlussmeldung: höchstens 15 Zeilen.
