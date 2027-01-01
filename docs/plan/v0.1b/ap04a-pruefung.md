# Prüfung AP4a Kern und Format

**Urteil: bestanden mit Auflagen.** Kein Befund der Stufe „muss“; nichts hindert das Zusammenführen. Acht Befunde „sollte“ für die Leitung.

**Kurzfassung**
- `pnpm check` (09:28:52 bis 09:31:58 UTC) und `pnpm test` (156 s gewartet, 436 s gelaufen) selbst gefahren, beide sauber: 173 Dateien, 5.664 Tests, Selbsttest 51, Schutzvorrichtungen 52, wie im Bericht.
- Nachtragungen: keine Folge gefunden, die (a) bis (d) bricht. Die Begründung des Berichts stimmt.
- 13 Gegenproben. Die neun zu den Abnahmepunkten wurden alle bemerkt; zwei Zusatzproben zu Randfällen blieben grün (Befunde 2 und 3).
- **Berichtsdatei nicht geschrieben.** Meine Regeln verbieten Berichtsdateien; der Bericht ist diese Antwort, zum Ablegen als `ap04a-pruefung.md`. Deshalb länger als 25 Zeilen.
- Arbeitskopien entfernt, am Zweig nichts geändert. Protokolle und Sonden: `/tmp/claude-0/s/217207265439/scratchpad/ap04a-pruefung/` (`check.log`, `test.log`, `gp-G*.log`, `proben/`).
- Nicht gefahren: `pnpm app:build`, `app:self-test`, `test:app`; Mac und Windows.

| | |
| --- | --- |
| Geprüfter Commit | `18109bd` im Zweig `ap/v0.1b/04a-kern-format` (Code zuletzt `c07c641`) |
| Verglichen mit | `stufe-v0.1b` bei `1b371ee` |
| Modell | Fable 5.2 |

Pfade unten gelten im Zweig, etwa unter `/home/user/engineering-platform/.claude/worktrees/agent-ac774014afbe2d72f/`.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `packages/modules/resources/src/engine/artifact-commands.test.ts` (121 Tests) | 23 Pfade, 7 Inhalte, 8 Adressen je Befehl nachgezählt; erwartete Bytes wie `01-datenschema.md`, 7.9 |
| 2 | erfüllt | `packages/core/src/engine/commands/managed-fields.test.ts` | auch `title: null`, `props: null` und im `batch` |
| 3 | erfüllt | `packages/core/src/engine/internal-commands.test.ts`, `packages/host/src/internal-commands.test.ts` | Ablehnung gleich der eines unbekannten Befehls |
| 4 | erfüllt | `packages/modules/resources/src/engine/late-entries.test.ts`, `packages/core/src/engine/late-entries.test.ts` | Trefferzahlen in meinem Lauf gleich dem Bericht |
| 5 | erfüllt | `packages/host/src/format-2.test.ts`, `packages/store/src/migration.test.ts` | Sicherung, Rückweg, Version 3 bleibt zu, Kette 1, 2, 3 |
| 6 | erfüllt | `packages/core/src/model/sample-projects.test.ts`; Selbsttest 51 | Pfad mit „ö“, „ß“, „×“ bytegleich |
| 7 | erfüllt | `pnpm check`, Zeile „imports“ | Produktcode des Kerns importiert nur `zod` (selbst gezählt) |
| – | erfüllt | `packages/modules/resources/src/model/rules.test.ts` | 15 Lagen des Befunds `resources.artifact-fields` |
| – | am Dienst erfüllt | `packages/host/src/format-2.test.ts` | gebaute Anwendung nicht selbst geöffnet |

## 3. Gegenproben

| Punkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| 4 | Einarbeiten nur in den obersten Schritt (`late-entries.ts`) | 2 Tests scheitern, darunter der Eigenschaftstest |
| 4 | Redo-Stapel nicht eingearbeitet (`model-state.ts`) | 3 scheitern, wie im Bericht |
| 4 | Öffentlicher Befehl mit `external` wird eingearbeitet (`engine.ts:149`) | 14 scheitern, davon 11 in den Tests von v0.1a |
| 3 | Dienst gibt die Erlaubnis bei `session.execute` (`project-session.ts:125`) | 3 scheitern in `host/internal-commands.test.ts` |
| 2 | `title: null` gilt als nicht gesetzt; `object.create` prüft nicht | je 1 scheitert |
| 5 | Migrationsschritt schreibt eine Datendatei | 4 scheitern in `format-2.test.ts` |
| 1 | `artifact.relink` setzt den Titel nicht | 7 scheitern |
| 1 | Grenzen `>= 150` und `>= 255` | 1 und 2 scheitern |
| 1, Zusatz | Adresse ohne Rücksicht auf Großschreibung (`/i`) | **kein Test scheitert** (Befund 2) |
| 1, Zusatz | Text bei `relink` mit gleichem Pfad geändert | **kein Test scheitert** (Befund 3) |

## 4. Befunde

Alle „sollte“; keiner hindert das Zusammenführen.

| Nr. | Ort | Befund | Beleg |
| --- | --- | --- | --- |
| 1 | `packages/core/src/engine/late-entries.ts:28-43` | Kein Messtest für das Einarbeiten. Es geht je Nachtragung alle Schritte durch und bringt jede getroffene Zeile neu in Normalform | Sonde bei Last 8 bis 11: leere Stapel 0,035 ms; 200 fremde Schritte 0,10 ms; 200 Schritte, die alle die Datei halten: Median 3,4 ms, 90 % unter 6,3 ms, größter Wert 14,4 ms |
| 2 | `packages/modules/resources/src/model/artifact.ts:31`; `artifact-commands.test.ts:255-266` | Kein Test für `HTTPS://…` | Gegenprobe grün. Heutiges Verhalten richtig (abgelehnt) |
| 3 | `packages/modules/resources/src/engine/artifact-commands.ts:122-123` | `relink` mit gleichem Pfad und neuem Inhalt heißt „Rename file“; Design 17.6 sagt „nur der Name hat sich geändert“. Ungetestet | Gegenprobe grün |
| 4 | `packages/modules/resources/src/engine/artifact-commands.ts:136` | `updateFromDisk` lässt einen abweichenden Titel stehen. `02-befehle.md`, 7: „der Titel einer Datei ist danach ihr Dateiname“. Heilen geht über `relink` mit gleichem Pfad; AP4b muss das wissen, oder der Satz wird enger gefasst | Code gelesen |
| 5 | `packages/core/src/engine/model-state.ts:47-51` | Eine Nachtragung kann einen Schritt leeren; Undo gelingt dann ohne Änderung, mit neuer Revision. Nur wenn ein interner Befehl als `user` dasselbe Feld geändert hat. Für AP6a: `relink` wirklich nie als `user` | Sonden `proben/core-probe.test.ts.txt` (P3) und `proben/resources-probe.test.ts.txt` |
| 6 | `docs/architecture/` | Nachträge, siehe Frage 7 | – |
| 7 | `packages/texts/src/findings.ts:58`, `errors.ts:88-89` | Drei Texte passen nicht ganz zu 17.1, siehe Frage 8 | – |
| 8 | `docs/plan/v0.1b/ap04a-bericht.md`, Abschnitt 7; `ap04a-messwerte.md`, Abschnitt 2 | Abschnitt 7 nennt `packages/testing/src/command-bench.ts:44` nicht (jeder Aufruf läuft jetzt mit Erlaubnis), auch nicht `comparison-schema.ts` und `text-refs.ts`. `packages/protocol/src/message-cases.ts:141` ändert einen bestehenden Fall, statt einen zu ergänzen. Die Spalte „Testdateien, die scheitern“ enthält Zahlen bestandener Tests. Dass `tools/handmodell-check` geschützt ist, steht nicht da | Diff gelesen |

## 5. Antworten auf die zehn Fragen

**1. Nachtragungen.**
- **Erkennung:** `engine.ts:149` gibt einem Änderungssatz mit `external` nur dann `command`, wenn jeder Befehl des Aufrufs intern ist. `model-state.ts:47` arbeitet genau dann ein.
- **Fenster:** kann weder eine Nachtragung noch einen internen Befehl auslösen. `session.execute` hat keine Angabe zur Herkunft, und `project-session.ts:125` und `:132` geben weder Herkunft noch Erlaubnis.
- **Öffentlicher Befehl:** wird nie eingearbeitet, auch nicht im gemischten `batch`.
- **Begründung:** stimmt. Je Feld wird jeder festgehaltene Wert gleich abgebildet (alt wird neu, alles andere bleibt), Gleiches bleibt gleich. Die Körnung ist dieselbe wie in `apply-changes.ts`.
- (a) Nicht gefunden. Neu gleich wird nur ein Wert, den die Nachtragung selbst geschrieben hat. Fremde Änderung an einem anderen Feld: Undo des Anlegens bleibt abgelehnt (`record-changed`).
- (b) Nicht gefunden; folgt aus der Begründung. Der Eigenschaftstest vergleicht jedes Undo und Redo mit dem Lauf ohne Nachtragungen.
- (c) Nicht gefunden. 230 Schritte, Nachtragung, 200 Undo, 200 Redo laufen; Zähler bleiben außen vor; Bytes gegen den Vergleichslauf.
- (d) Nicht gefunden. Grenzfall: Vergibt ein Aufrufer eine gelöschte Kennung neu, wandern Nachtragungen auch in die Schritte des früheren Objekts. Alles bleibt in sich stimmig; die Architektur schließt das aus, der Bericht nennt es in Abschnitt 9.
- **Eigenschaftstest:** erreicht die schwierigen Fälle. Nicht darin: fremde Änderungen gemischt mit Nachtragungen, Nachtragungen an Verknüpfungen und am Projekt (nur feste Fälle im Kern), Stapel mit 200 Schritten (höchstens 120).

**2. Verwaltete Felder, interne Befehle.** Kein öffentlicher Weg gefunden. `object.create` und `object.update` prüfen in `object-commands.ts:27` und `:48`, also auch in `batch` und Vorschau; Einfügen und Import haben keinen eigenen Weg. `artifact.updateReference` lässt nur `url` und `cloud` zu. Die Sperre sitzt im Kern (`engine.ts:104`); `preview` hat keine Erlaubnis.

**3. Format 2.** „Vorher“ ist baumgleich mit `origin/main` (`30ddc26`), über die Git-Baumkennungen geprüft. „Nachher“ unterscheidet sich nur in der Zeile `formatVersion`. Schlüssel in `props` alphabetisch.

**4. Geänderte Tests.** Jede Stelle gelesen: nur Version, Zahlen 10 → 11 und 18 → 23, ergänzte Listen, `undo-bytes`, `projects.test.tsx`. Nichts gelöscht, übersprungen oder geweitet. `texts.test.ts` ist strenger (Auswahlwerte an Beziehungen). `model-state.test.ts`, `apply-changes.test.ts`, `engine.test.ts` unverändert; `command-properties.test.ts` nur die Liste der Fehlercodes. Lücken der Liste: Befund 8.

**5. Außerhalb des Auftrags.** `forms.ts`: nur drei freiwillige Angaben, `methods.ts` unverändert. `canBeAdded` (`packages/ui/src/inspector/link-choices.ts:41`) liest nur `required` aus dem Schema, ohne Namen. Aus „Link to“ fällt nur `has-file`; vorhandene Verknüpfungen stehen weiter da. 34 Zeilen dazu, 7 weg: stimmt.

**6. Importgrenzen.** `resources` importiert nur `@platform/core` und `@platform/extension-api`, Tests dazu `@platform/testing`, `vitest`, `fast-check`. `host` bindet `model` und `engine` in `modules.ts` ein; die Regel erlaubt das, `.dependency-cruiser.mjs` ist unverändert. `pnpm-lock.yaml`: nur Verweise im Arbeitsbereich.

**7. Entscheidungen des Bau-Agenten.** Keine widerspricht der Architektur. Nachtrag nötig:
- Nr. 1: „Leerraum“ in 7.9, Regel 4. `paths.ts:51` nimmt dasselbe `trim()` wie der Kern.
- Nr. 2: Beispiel „Add file …“ in `02-befehle.md`, 7.
- Nr. 3: Die zu lange Adresse kommt als `constraint`.
- Nr. 4: `https://` allein gilt als fehlerhaft. Das Prüfwerkzeug nimmt es an (`tools/handmodell-check/src/check.ts:120`); angleichen.
- Nr. 5: `updateReference` gilt nur für `url` und `cloud`; `02-befehle.md` nennt nur die Datei als Ablehnung.
- Nr. 6 bis 10: in Ordnung. Nr. 8 wäre ein Satz in 7.9 wert.

**8. Texte.** Wörtlich aus Design oder Auftrag: alle Texte je Befehl, Felder, Werte, „Resources“, „File/Files“, „Files/Used by“, „Pfad zu lang“. Nicht wörtlich:

| Text | Urteil |
| --- | --- |
| „This file has a field that is missing or does not fit. It is kept unchanged.“ | Form passt; sagt nicht, was der Nutzer tun kann, und heißt „file“ auch am Verweis. Vorschlag: „… does not fit. Delete it and add it again.“ |
| „The field “Path” can’t be changed here.“ | passt |
| „Enter an address that starts with https:// or http://.“ | passt |
| „This works only with files. Choose a file.“ und das Gegenstück | passt |
| „The file must be inside the folder “files” of the project.“ | Das Design schreibt Pfade ohne Anführungszeichen. Vorschlag: „The file must be in the files folder of the project.“ |
| „The path is not in the Unicode form NFC. Rename the file or its folder.“ | Fachsprache. Vorschlag: „The name uses characters in a form that does not work on every computer. Rename the file or its folder.“ |
| die sieben übrigen Sätze zum Pfad | passen |

**9. Zeit.** Keine Messung im Zweig. Meine Sonde: Befund 1. Üblich unter 0,2 ms; im schlimmsten erreichbaren Fall im Median unter 10 ms, einzelne Werte darüber, bei Last gemessen.

**10. Prüfwerkzeug und Beispielprojekt.** `build.ts` gefahren: `git status` leer. `project.json` des Beispielprojekts: nur die Version.

Die sechs geschützten Dateien Zeile für Zeile:
- `README.md`: Version 2 und ein Absatz zu Dateien.
- `package.json`: nur die Beschreibung; keine Abhängigkeit, kein Skript.
- `schema.ts`: Version 2, `hidden`, `format`, `managed`, Ebene `files`, Typ und Beziehung; die Umstellung von `PropDef` ist gleichwertig.
- `validate.ts`: `props` wird Pflicht, wenn eine Beziehung eine Pflichtangabe hat (strenger).
- `check.ts`: `checkSchema` und `checkArtifact` kommen dazu; ein Hinweistext verliert „in Formatversion 1“. Keine Prüfung entfällt oder wird schwächer. `checkSchema` läuft nur im Selbsttest.
- `selftest.ts`: nur Ergänzungen. Alten Stand daneben gefahren: alle 24 alten Fälle stehen namensgleich unter den 51.

## 6. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 173 Dateien, 5.664 Tests, 51, 52 | ja | eigener Lauf |
| Trefferzahlen des Eigenschaftstests | ja | Ausgabe in `test.log` |
| „Vorher“ aus dem Hauptzweig | ja | Baumkennungen |
| Gegenproben Nr. 2, 7, 12 | ja | selbst wiederholt |
| 51 Fälle, vorher 24 | ja | beide Stände gefahren |

## 7. Nicht geprüft

- `pnpm app:build`, `app:self-test`, `test:app`, die gebaute Anwendung am Bildschirm: nicht verlangt; die Änderung an `packages/ui` nur über Tests und Code.
- Mac und Windows: prüft die Leitung.
- Zeiten nur bei Last 8 bis 11, nicht auf ruhigem Rechner.
- Die 24 Gegenproben des Berichts bis auf drei; ohne Protokolle im Zweig nicht nachrechenbar.
