# AP10 Systemgraph: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 13:54 UTC, Merge-Commit `422f581`. Auftrag `ap10-auftrag.md` (mit „Korrektur, Runde 1“), Bericht `ap10-bericht.md`, Messwerte `ap10-messwerte.md`, Prüfbericht mit Nachtrag `ap10-pruefung.md`.

Das Paket lief nicht als Probe mit einem Manager-Agenten, sondern auf dem Ausweichweg mit einem einzelnen Bau-Agenten (Opus 5.6, `xhigh`; L-31), weil ein Manager hier keine Agenten starten kann (Probe K7).

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 07:12 | Bau-Agent gestartet |
| 07:20 | Pull Request Nr. 11 mit `regeln` |
| 07:37 | Lizenztext von `react-compiler-runtime` darf beigelegt werden (L-34) |
| 08:19 | eine Zeile in einem vorhandenen Test am Schaufenster erlaubt (Zugriff nicht mehr eindeutig) |
| 08:48 | Messtest steht; `voll` |
| 10:53 | fertig gemeldet, `af0dc69`, mit AP6b; voller Lauf auf allen drei Systemen grün |
| 11:02 | Eingangskontrolle bestanden; Bilder mit dem Muster verglichen |
| 11:03 | Prüf-Agent gestartet |
| 10:57 bis 13:15 | Frage an den Nutzer zum Herkunftshinweis von React Flow; Bild gezeigt; Antwort: bleibt ausgeblendet (Entscheidung Nr. 89) |
| 11:30 | Prüfbericht: „nicht bestanden“ (3 „muss“, 10 „sollte“) |
| 11:32 | Runde 1 beauftragt; L-39 (Beschriftungen, „None“ unter „Part of“, eine bloße Auswahl ändert nichts) |
| 11:34, 12:27 | zwei kleine Änderungen außerhalb des eigenen Bereichs erlaubt (`onShow` in `state/app.ts`; der Helfer in `table.test.ts`) |
| 13:31 | Runde 1 fertig gemeldet, `f5507da`, mit AP9; voller Lauf auf allen drei Systemen grün |
| 13:42 | Eingangskontrolle bestanden |
| 13:53 | Nachprüfung: „bestanden“ |
| 13:54 | zusammengeführt |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `af0dc69` (4.389 Tests, 123 an der gebauten Anwendung) und auf `f5507da` (4.660 Tests, 168), beide Male auch die Messtests: sauber.
- Messwerte der Leitung auf Linux (`f5507da`): 500 Kästen Median 16,7 ms, 95 % höchstens 33,4 ms; erste Darstellung 349 ms; Anordnen 1.095 ms; 150 von 5.000 Median 16,7 ms.
- Bilder angesehen: `graph.png` neben dem Muster `docs/design/muster/03-systemgraph.html` (von der Leitung als Bild gezeichnet); den Abschnitt `#zoom` des Musters nachgemessen (Doppellinie dunkel 7, heller Kern 5).
- Die Läufe 51036664606 und 51066066115 bei GitHub abgefragt: je Linux, Mac, Windows und „Protected files“ grün.
- Die Änderungen an geschützten und fremden Dateien gelesen: `apps/desktop/scripts/third-party-notices.ts` (wie in L-34 erlaubt), `window/app-window.tsx` (ein Import, eine Zeile), `state/app.ts` (`onShow`), `apps/desktop/e2e/showcase.test.ts` und `table.test.ts` (je ein engerer Zugriff, keine Erwartung geändert).
- Den Wortlaut des Herstellers zum Herkunftshinweis auf reactflow.dev nachgelesen (über einen Abruf-Agenten) und in `07-pakete.md` eingetragen.
- Eigene Gegenprobe (Runde 1): Verknüpfungen einer Notiz zählen wieder als Folge; ein Test scheitert.
- Für den Nutzer in einer Wegwerf-Kopie den Herkunftshinweis eingeschaltet und ein Bild gemacht.

## Entscheidungen und was weitergeht

- L-31 (Ausweichweg ohne Manager), L-34 (Lizenztext), L-39 (Beschriftung nie breiter als die freie Strecke; „None“ unter „Part of“; eine bloße Auswahl ändert die Ansicht nie), Entscheidung Nr. 89 des Nutzers (Herkunftshinweis bleibt ausgeblendet).
- Eine Objektauswahl: Es bleibt `ObjectPicker` aus AP9; „zuletzt benutzt“ ergänzt AP8.
- An AP8: ein Helfer für immer angemeldete Aktionen (`use-standing-action.ts`), eine Fassung für das Löschen einer Verknüpfung in `packages/ui/src/delete/`.
- An AP11: Der Rechtsklick wählt zuerst aus; das Kontextmenü gehört um `g-canvas` in `graph/surface.tsx`; „Collapse“ und „Expand“ sind angemeldet; der Rest zu „Part of“ bei `scope`.
- Für die Prüfliste des Nutzers: Linien weichen Kästen nicht aus; die Geschwindigkeit des Graphen an seinem Mac.
- Vorgemerkt: kein gezieltes Undo in der Meldung nach dem Löschen; der Name eines Knotenpunkts kann an einen Kasten stoßen; der Messtest braucht einen ruhigen Rechner (auf dem Rechner der Sitzung scheitert er unter Last, bei GitHub hält er).
- Für die Auswertung: Die Probe mit dem Manager-Agenten fand nicht statt; ihr Maßstab entfällt.
- Nicht geprüft: echte Grafikkarte, Trackpad, Bildschirmleser, hoher Kontrast; der Graph am echten Dienst im ausgelieferten Fenster (erst mit AP7b).
