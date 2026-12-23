# Auftrag AP12 Abnahme der Stufe (Teil des Bau-Agenten)

**Stand 22.12.2026, 23:25 UTC: fertig zum Start.** Alle anderen Arbeitspakete der Stufe sind zusammengeführt (Stufen-Zweig ab `0d17bac`).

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

---

## Korrektur, Runde 1 (23.12.2026)

Prüfbericht: `docs/plan/v0.1a/ap12-pruefung.md` (Urteil „bestanden mit Auflagen“: zwei kleine „muss“, sieben „sollte“; alle Gegenproben an T8, T6, dem Vergleich und den zwei behobenen Fehlern wurden bemerkt). Lies ihn ganz. Du behebst M1, M2 und S1 bis S4.

| Befund | Was zu tun ist |
| --- | --- |
| M1 (muss) | T8 legt eine Sortierung an, die nicht die Voreinstellung ist: einmal auf den Spaltenkopf „Priority“ klicken und nach dem Neustart `[{ field: 'props.priority', dir: 'asc' }]` erwarten (auf der Platte und als `aria-sort` im Fenster). Berichtige den Satz im Bericht (4.2) |
| M2 (muss) | Ein Fehler beim Zeichnen einer Komponente lässt jeden Test an der gebauten Anwendung und am Schaufenster scheitern: `apps/desktop/e2e/launch.ts` bemerkt auch, wenn die Anwendung ihren Dialog „Something went wrong“ gezeigt hat (oder nimmt die Fehlerzeile von React mit; wähle, was sicher ist); dazu ein dritter Fall in `window-errors.test.ts`. Die Gegenprobe des Prüf-Agenten (`throw` beim Zeichnen in `start-page.tsx`) muss danach einen beliebigen Test scheitern lassen |
| S1 | Die Zeitgrenzen sind entschieden (`docs/architecture/05-teststrategie.md`, Abschnitt 6, Stand 23.12.2026; L-49, L-50): ein Befehl 10 ms, an einer Ansicht mit mehr als 1.000 gespeicherten Lagen 50 ms; Schreiben 100 ms, unter Windows 200 ms; Abzug 300 ms für den Median. `service-speed.test.ts` hält den Median jeder Zeile 1 bis 5 gegen ihre Grenze (er druckt weiter alle Werte). Miss dazu einmal bei 1.000 gespeicherten Lagen (die „rund 7“ sind bisher gerechnet) und halte dort die 10 ms. Die Grenzen stehen im Test mit Verweis auf das Dokument; du änderst das Dokument nicht. Reißt eine der Grenzen in deinem Lauf auf einem der drei Systeme, melde es, statt die Zahl im Test anzuheben |
| S2 | Zahlen ohne Rohdaten: Lege die Rohdaten, die du noch hast, in den Zweig (`docs/plan/v0.1a/ap12-messwerte.md`), und kennzeichne im Bericht und in `zeitgrenzen.md`, was nicht belegt oder nur gerechnet ist |
| S3 | `zeitgrenzen.md`: Im Ergebnis-Satz steht der Vorbehalt zur Zeile 4 (der erste Wert unter Windows 424 ms; die Grenze gilt für den Median); die zwei geänderten Grenzen stehen mit dem Verweis auf die Entscheidung der Leitung da; trage die Werte deines letzten Laufs nach |
| S4 | Prüfliste: C11 nennt den Kasten so, wie er nach „Arrange“ dasteht; J1 und J3 nennen die Wahl „Delete the child elements too“ und „Keep the child elements“; ein Schritt legt eine Funktion an; Teil G führt einen Befehl aus der Palette aus |

Nicht in dieser Runde: S5 (v0.1b), S6 und S7 (Leitung).

Danach: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sauber; der volle Lauf bei GitHub auf deinem letzten Commit auf Linux, Mac und Windows grün (den Mac-Auftrag startet die Leitung neu, wenn er keinen Rechner bekommt). Im Bericht ein Abschnitt „Runde 1“ mit einer Zeile je Befund. Abschlussmeldung: höchstens 10 Zeilen.

---

## Korrektur, Runde 2 (23.12.2026): die geprüften Zeitgrenzen

Anlass: Nach dem Zusammenführen scheiterte auf dem Stufen-Zweig (`23afe8d`) im Prüfstand der Leitung `service-speed.test.ts`, auch allein und bei ruhigem Rechner, dreimal hintereinander: `view.setNodes` bei 1.000 Lagen 10,2 bis 10,4 ms (Grenze 10), Schreiben 93 bis 104 ms (Grenze 100), einmal `view.setNodes` an der großen Ansicht 43,1 ms mit Einzelwerten bis 50,1 (Grenze 50). Der Rechner der Sitzung ist seit seinem Neustart am 23.12. gegen 02:36 UTC rund anderthalbmal so langsam wie davor (dieselben Zeilen um 06:27 UTC: 6,7 ms, 65 ms, 26,1 ms). Bei GitHub hielten alle Grenzen (bei 1.000 Lagen 5,9 bis 6,8 ms). Der Prüf-Agent hatte auf den knappen Abstand hingewiesen.

Entscheidung der Leitung (L-52, `docs/architecture/05-teststrategie.md`, Abschnitt 6, schon geändert):

| Punkt | Was zu tun ist |
| --- | --- |
| Grenze für einen Befehl an einer Ansicht | 10 ms bis 500 gespeicherte Lagen; darüber 20 ms je 1.000 gespeicherte Lagen (bei 3.398 Lagen 68 ms). `service-speed.test.ts` misst bei genau 500 Lagen (Grenze 10) und an der großen Ansicht (Grenze aus der Zahl ihrer Lagen gerechnet, nicht fest eingetragen); die Messung bei 1.000 Lagen entfällt oder bleibt mit ihrer Grenze von 20 ms |
| Wo geprüft wird | Die Grenzen der Zeilen des Dienstes lassen den Test nur in den Läufen bei GitHub scheitern (dort ist `CI` gesetzt; nimm, was GitHub Actions sicher setzt). Auf jedem anderen Rechner druckt der Test alle Werte wie bisher und nennt gut sichtbar, was über der Grenze liegt, ohne zu scheitern. Ein eigener kleiner Test zeigt beide Wege (mit und ohne die Umgebung von GitHub), damit die Prüfung bei GitHub nicht still ausfällt |
| Dokumente | `zeitgrenzen.md`: die neue Fassung der Grenze, die Werte bei 500 Lagen aus deinem Lauf je System, und der Satz, wo geprüft wird. Du änderst `docs/architecture/` nicht |

Die Tests der Bildzeiten (`table-speed`, `graph-speed`) bleiben, wie sie sind.

Neuer Pull Request (der alte ist zusammengeführt), von Anfang an mit `voll`. Hole zuerst den Stufen-Zweig. Danach wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sauber (auf dem Rechner der Sitzung jetzt auch `service-speed`), der volle Lauf bei GitHub auf deinem letzten Commit auf allen drei Systemen grün, und die Werte bei 500 Lagen aus diesem Lauf im Bericht („Runde 2“). Ein Lauf soll reichen: Trage die Werte des Laufs nicht in einem zweiten Commit nach, sondern nenne sie mir in der Abschlussmeldung; ich trage sie in `zeitgrenzen.md` nach. Abschlussmeldung: höchstens 8 Zeilen.

### Nachtrag zur Runde 2 (23.12.2026, nach der Nachprüfung)

Der Prüf-Agent hat die Runde 2 bestanden und zwei Dinge gefunden (`ap12-pruefung.md`, „Nachtrag 2“); die Leitung folgt ihm (L-53, `05-teststrategie.md`, Abschnitt 6, schon geändert):

| Punkt | Was zu tun ist |
| --- | --- |
| T8 hängt vom Tempo des Rechners ab (muss) | Wie schon gemeldet: Der Helfer handelt nach dem, was im Fenster steht, und wartet jede Wirkung ab; nach „Create project“ wartet er, bis der Dialog aus der Seite ist. Zeige mit einer Probe (alles binnen 150 ms nach dem Dialog), dass der alte Helfer scheitert und der neue besteht |
| Grenze an einer Ansicht | 15 statt 20 ms je 1.000 gespeicherte Lagen über 500 (bei 3.398 Lagen 51 ms). Der größte bei GitHub gemessene Wert war 9,1 ms je 1.000 Lagen |
| Grobes Netz | Auf jedem Rechner scheitert der Test, wenn ein Median über dem Doppelten seiner Grenze liegt; bei GitHub weiter schon an der Grenze selbst. `time-limits.test.ts` zeigt alle drei Fälle (unter der Grenze; zwischen Grenze und Doppeltem: bei GitHub rot, sonst genannt; über dem Doppelten: überall rot) |

`zeitgrenzen.md` nennt die endgültige Fassung und dass die Zeile am 23.12. dreimal gefasst wurde.
