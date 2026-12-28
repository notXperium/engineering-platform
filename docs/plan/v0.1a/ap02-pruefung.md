# Prüfung AP2 Kern: Modell

Abgelegt von der leitenden Sitzung am 21.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a55ad96e3f62186b2`, 283.940 Tokens, 14,4 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap02-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `a7f463c` im Zweig `ap/v0.1a/02-kern-modell` (Code zuletzt in `a1cb1d9`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `941c044` |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe laut `.claude/agents/reviewer.md`: `high` |

Alle Pfade unten gelten ab `/home/user/engineering-platform/.claude/worktrees/agent-a55ad96e3f62186b2/` auf dem Stand `a7f463c`. Meine Probeskripte liegen in `/tmp/claude-0/s/369326977726/scratchpad/x/` (`t1.ts` bis `t6.ts`, vergänglich).

## 1. Urteil

**Bestanden mit Auflagen.** Die Architektur ist eingehalten, alle sieben Abnahmepunkte sind in der Sache erfüllt, und 12 von 13 Gegenproben fielen auf. Vor dem Zusammenführen sind die Befunde 1 bis 3 zu erledigen: eine Lücke im Test, ein stiller Datenverlust und die Regel zur `id` des Wurzelelements.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `sample-projects.test.ts` › `is written with the same bytes, every file` | Vergleicht Bytes aller 10 Dateien. 60 Objekte, 110 Verknüpfungen, kein Befund |
| 2 | erfüllt, mit Lücke im Test | `broken-projects.test.ts`, 20 Proben | Jede Zeile der Tabelle hat Probe und Test. Proben in Git bytegenau (CRLF, BOM). Lücke: Befund 1 |
| 3 | erfüllt | `notation-properties.test.ts`, drei Gesetze | `await fc.assert` an allen 9 Stellen. Der Erzeuger liefert die heiklen Fälle wirklich (siehe unten) |
| 4 | erfüllt | `pnpm check`, Teil `imports` | Produktcode von `core` bindet nur eigene Dateien ein, auch kein Zod |
| 5 | erfüllt | `unknown-fields.test.ts`, vier Tests | Oberste Ebene, `props`, `project.json`, `schema.json` |
| 6 | erfüllt | `engine/migration.test.ts` | Ort, reine Funktion, Verkettung, Fehler als Wert stimmen mit `04-code-aufbau.md` und `06-speicher.md` überein |
| 7 | erfüllt | `sample-projects.test.ts` › `the project with the edge cases`; `notation.test.ts` › `takes {"10":1,"9":2} …` | Alle sieben verlangten Fälle vorhanden. `handmodell-check` nennt das Projekt gültig und richtig geschrieben |

Zum Erzeuger: In 3.200 erzeugten Modellen (29.881 Zeilen) hatten 7.559 Zeilen Schlüssel, die wie Zahlen aussehen, 21.032 Zeichen außerhalb der Grundebene und 1.804 den Schlüssel `__proto__`. Jede dieser Zeilen schreibt `tools/handmodell-check/src/canonical.ts` bytegleich wie der Kern (0 Abweichungen).

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `read-project.ts`: beiseitegelegte Zeile verliert Leerzeichen am Ende | **kein Test scheitert** |
| 2 | Beiseitegelegte gültige Zeile wird neu in strenger Form geschrieben statt im Wortlaut | Nur der Zufallstest `the project opens, and nothing gets lost` scheitert, nach 144 von 300 Fällen |
| 2 | Jüngste statt älteste Verknüpfung bleibt | 8 Tests scheitern |
| 2 | `id` in zwei Dateien: Zeile der ersten Datei bleibt | `id-in-two-files` scheitert |
| 3, 7 | Reihenfolge der Schlüssel nach Codepunkten statt UTF-16 | 4 Tests scheitern. Die Zufallstests bleiben grün, weil sie nur prüfen, ob Lesen und Schreiben zueinander passen |
| 3 | Zeilen nicht nach `id` sortiert | 8 Tests scheitern |
| 3 | Mengen nicht sortiert; Texte nicht NFC; `null` in unbekannten Feldern bleibt | je 3 bis 4 Tests scheitern |
| 5 | Unbekannte Felder in `project.json` fallen weg | 5 Tests scheitern |
| 6 | Nur der erste Schritt einer Version läuft | `runs the steps of several modules …` scheitert |
| Graph | Änderung schreibt in die Liste des alten Graphen; `PersistentMap` ändert die alte Basis | 5 Tests und 1 Test scheitern |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/core/src/model/notation-properties.test.ts:150`, `packages/core/src/model/broken-projects.test.ts:78` | „Im Wortlaut“ ist am Rand der Zeile nicht geprüft. Der Zufallstest vergleicht mit „enthält“, die Proben enthalten nur streng geschriebene Zeilen. Der Code selbst ist richtig. Es fehlt ein fester Test mit beiseitegelegten Zeilen, die Leerzeichen am Ende, CRLF, andere Feldreihenfolge und ungültiges JSON haben | Gegenproben 1 und 2 |
| 2 | muss | `packages/core/src/model/json.ts:36` | Doppelte Schlüssel in einer Zeile: `JSON.parse` behält den letzten, der erste geht beim Schreiben ohne Befund verloren. Gilt auch für `project.json`. Das widerspricht „Nichts wird stillschweigend gelöscht“ (`01-datenschema.md`, Abschnitt 3) | `{"title":"a","title":"b"}` wird zu `"title":"b"`, kein Befund (`t1.ts`, `t6.ts`) |
| 3 | muss, Entscheidung der Leitung | `packages/core/src/model/read-project.ts:215` und `:239` | `id` des Wurzelelements doppelt: Mit jedem Öffnen und Speichern entsteht ein neuer Ersatz. Die Beschreibung im Bericht stimmt. Sie nennt aber nur einen von drei Wegen | Siehe unten |
| 4 | sollte | `packages/core/src/model/graph.ts:205`, `:209`, `:213`, `:294` | Der Graph ist nicht ganz unveränderlich. Zeilen sind tief eingefroren, die herausgegebenen Listen von `objects()`, `links()`, `objectsWithKey()` nicht; sie sind die inneren Listen, geteilt mit älteren Graphen. `notes` und `notes.setAside` werden ohne Kopie gehalten | `(g.links() as Link[]).reverse()` ändert die geschriebenen Bytes; nachträgliches `notes.setAside.push(…)` erscheint in der Datei (`t4.ts`). Ohne Typumwandlung geht es nicht |
| 5 | sollte | `packages/core/src/model/violation.ts:116` und `:241` | `newViolations` erkennt einen Verstoß an Feldpfad mit Listenplatz. Rückt ein alter Verstoß in einer Liste weiter, gilt er als neu | `disciplines: ["zzz"]`, dann `"electronics"` dazu: gemeldet als neu an Platz 1 (`t6.ts`). AP3 würde den Befehl ablehnen |
| 6 | sollte | `packages/core/src/model/violation.ts:152` | Für Stufe 3 fehlt eine Lesefunktion „welche Zeilen verweisen auf diese `id`“ (`ref`, Schlüssel einer `map` mit `id`, `variants`). Das Wissen steckt in der nicht herausgegebenen Klasse `Check`. AP3 müsste den Gang durch das Schema nachbauen, darf aber `core/model` nicht ändern | `index.ts` gelesen; Bericht, Abschnitt 9, nennt es „Sache von AP3“ |
| 7 | sollte | `packages/core/src/model/notation-properties.test.ts:81` | Der Test brauchte im vollen Lauf 3,1 s, ohne eigene Zeitgrenze gilt die Vorgabe von 5 s. Auf Windows und Mac droht ein Abbruch | `pnpm test`, Zeile 27 meiner Ausgabe; `vitest.config.ts` setzt keine Grenze |
| 8 | sollte | `packages/core/src/model/json.ts:67` | Entscheidung 5.4 ist unvollständig: Eine ganze Zahl mit `.0` oder Exponent jenseits von 2^53 wird still verändert | `12345678901234567890.0` wird zu `12345678901234567000`, `9007199254740993.0` zu `…992` (`t1.ts`) |
| 9 | sollte | `packages/core/src/model/read-project.ts:325` | Eine Zeile nur aus geschütztem Leerzeichen oder U+2028 gilt als Leerzeile und verschwindet ohne Befund. Ein BOM mitten in der Datei wird aus einer beiseitegelegten Zeile entfernt | `t6.ts` |

**Zu Befund 2, Gewicht und kleinste Behandlung.** Der Fall ist selten: Er braucht ein fremdes Werkzeug oder Handarbeit. Er verliert aber still einen Wert und verletzt einen wörtlichen Satz der Architektur; `handmodell-check` meldet solche Dateien als nicht streng geschrieben. Kleinste richtige Behandlung, in der Linie von Entscheidung 5.4: `parseJsonObject` erkennt doppelte Schlüssel und gibt `unsupported-value` zurück. Dann bleibt die Zeile im Wortlaut und wird gemeldet. Erkennen lässt es sich billig: Zahl der Schlüssel im Text gegen Zahl der Schlüssel im gelesenen Wert. Für `project.json` und `schema.json` folgt daraus `unreadable-file`; das ist streng, aber es geht nichts verloren. Ich stufe es als „muss“, weil AP5 direkt auf diese Funktion aufsetzt.

**Zu Befund 3.** Nachgestellt mit vier Runden Öffnen und Speichern (`t3.ts`):

| Ausgangslage | Verhalten |
| --- | --- |
| A: gültige Wurzelzeile, dazu eine Funktion mit derselben `id` | Ersatz EL-005, EL-006, EL-007, EL-008; je Runde eine Zeile mehr in `elements.jsonl` |
| B: Wurzelzeile fehlt, die `id` gehört einer Funktion. Diesen Fall hat der Bau-Agent selbst als Test (`broken-projects.test.ts:304`), ohne zweites Öffnen | dasselbe Wachsen ab Runde 2 |
| E: eine Verknüpfung trägt die `id` des Wurzelelements | dasselbe Wachsen |
| C: Wurzelzeile kein JSON; D: Wurzelzeile doppelt in `elements.jsonl` | stabil nach einer Runde |

Gegen den Vorschlag der Leitung spricht nichts. Die Zeile muss ein Element sein, deshalb ist eindeutig, welche gilt; der Code legt alles andere mit dieser `id` schon heute beiseite, nur zu spät. Damit auch B und E enden, sollte die Regel so lauten: Alles mit der `id` aus `root`, das nicht die erste Elementzeile in `elements.jsonl` ist, wird beiseitegelegt, bevor „dieselbe `id` in zwei Dateien“ geprüft wird. Nötig sind dafür: die Zeile in `01-datenschema.md`, Abschnitt 3, und in `05-teststrategie.md`, Abschnitt 4, ändern; eine Probe; ein Test „öffnen, schreiben, öffnen: kein zweiter Ersatz, dieselben Bytes“ für A, B und E.

**Entscheidungen des Bau-Agenten (Bericht, Abschnitt 5).** Keine ist falsch, keine widerspricht `docs/architecture/`. Vier gehen über die Tabellen hinaus und sollten von der Leitung nachgetragen werden:

- Kreise in `runs-on` und `derives-from`, Verknüpfung mit sich selbst, Wurzelelement mit übergeordnetem Element: in `01-datenschema.md`, Abschnitt 3, und `03-module.md`, Abschnitt 2.
- Unbekannte Datendatei als Befund der Stufe `problem`: in `03-module.md`, Abschnitt 2.
- Kreise: Der Code nimmt aufsteigend nach `id` jede Verknüpfung heraus, die einen Kreis schließt. Wörtlich gelesen verlangt die Tabelle in einem Sonderfall mehr. Bei 81 A→B, 82 B→A, 83 A→C, 84 C→B legt der Code nur 82 beiseite, die wörtliche Lesart 84 und 82. Der Code behält mehr; ich halte ihn für richtig, der Satz sollte genauer werden.
- Prüfregeln ohne Zod: zulässig. Die Tabelle erlaubt Zod, sie verlangt es nicht.

Weitere Hinweise ohne Auftrag an den Bau-Agenten:

- `TextRef` gibt es jetzt zweimal: `packages/protocol/src/messages.ts:5` und `packages/core/src/model/finding.ts:4`. Das ist in AP6a aufzulösen.
- `pnpm-lock.yaml` steht nicht in der Tabelle der erlaubten Dateien. Es änderte sich als Folge der `devDependencies` in `packages/core/package.json`; der Bericht nennt das (5.11).
- Kein bestehender Test wurde geändert oder gelöscht, keine Prüfregel berührt, keine Unterdrückung im Code.

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| `pnpm check` sauber; 32 Dateien, 531 Tests; Selbsttest 24, Schutzvorrichtungen 52 | ja | selbst ausgeführt auf `a7f463c` |
| 60 Objekte, 110 Verknüpfungen, 10 Dateien | ja | `t5.ts` |
| Zeit am großen Projekt: Lesen Median 281 ms, erster Wert 406 ms; Schreiben 51 ms; 3,2 MB | in der Größe ja | eigene Messung, 15 Wiederholungen: Lesen Median 178 ms, erster Wert 301 ms; Schreiben 45 ms; 3,24 MB. Die Rohwerte stehen nur im Bericht, ein Messskript liegt nicht im Zweig |
| Lauf 50926562755 auf Linux bestanden | ja | `gh api`: `success`, Commit `a1cb1d9` |
| `handmodell-check` meldet alle kaputten Proben außer `unknown-field`; Abbruch bei `byte-order-mark` und `project-not-json` | ja | Werkzeug auf alle 20 Proben ausgeführt |
| Ein Test scheitert, wenn eine Probe unbenutzt ist | ja | Probe `zz-unused` angelegt, Test scheitert, Probe wieder entfernt |
| Kern importiert kein Paket | ja | Suche nach Importen |
| Abschnitt 6, Punkt 1 (Wachsen EL-005, EL-006, EL-007) | ja | `t3.ts`, Fall A |
| 29 eingebaute Fehler (22, 5, 1, 1); 15.000 Fälle je Gesetz; Proben mit Wegwerfskript erzeugt | nicht prüfbar | Weder Rohdaten noch Skript im Zweig |

## 6. Nicht geprüft

- **Mac und Windows:** Ich habe nur Linux. Gelesen: `packages/testing/src/sample-projects.ts` wandelt den Pfadtrenner um und nutzt nur Funktionen, die Node 22 hat. `.gitattributes` hält die Proben bytegenau und das Beispielprojekt auf LF. Offen bleibt das Risiko aus Befund 7.
- **Testdateien nur teilweise gelesen:** Ganz gelesen habe ich `broken-projects`, `notation-properties`, `sample-projects`, `unknown-fields`. Von `notation`, `violation` nur Teile, von `graph`, `link-rules`, `schema`, `identifiers`, `json`, `persistent-map`, `migration` nur die Namen der Tests und ihr Verhalten in den Gegenproben. `packages/testing/src/channel-pair.ts` (aus AP1) nicht.
- **Lesefunktionen des Graphen:** Am Code gelesen (Richtung, Verknüpfung mit sich selbst, Weg von einem Objekt zu sich selbst, Kreise, lange Ketten), aber nur über die vorhandenen Tests ausgeführt. Symmetrische Beziehungen behandeln die Lesefunktionen nicht gesondert; der Aufrufer muss `both` wählen.
- **Speicherbedarf** des Graphen und die Zeitgrenzen aus `05-teststrategie.md`, Abschnitt 6: nicht gemessen; das ist Sache von AP12.
- **Oberfläche:** AP2 hat keine.
- **Stand des Arbeitsverzeichnisses:** Alle Gegenproben sind zurückgesetzt, `git status` ist leer, nichts wurde committet oder hochgeladen.

---

# Nachtrag zur Prüfung AP2 Kern: Modell, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent, fortgesetzt; zusammen mit der ersten Prüfung 372.407 Tokens, diese Runde 6,6 Minuten). Zu N1 hat die Leitung entschieden: bleibt, wie es ist, und steht im Auftrag von AP3. Den späteren Commit `c35ece3` (eine Zeile in einem Zufallstest) hat die Leitung selbst gelesen und geprüft.

| | |
| --- | --- |
| Geprüfter Commit | `95643f0` im Zweig `ap/v0.1a/02-kern-modell` (Code zuletzt `b8067fc`) |
| Verglichen mit | meinem ersten Stand `a7f463c`; Architektur auf `origin/stufe-v0.1a` bei `f5fc936` |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe laut `.claude/agents/reviewer.md`: `high` |

## 1. Urteil

**Bestanden.** Alle neun Befunde sind zu, auch mit abgewandelten Eingaben, und die Korrektur hat nichts aufgerissen, was das Zusammenführen hindert. Offen ist ein neuer Hinweis der Stufe „sollte“ zu `newViolations`, den AP3 kennen muss.

`pnpm check` und `pnpm test` selbst ausgeführt auf `95643f0`: sauber, 33 Dateien, 579 Tests, wie im Bericht. Der Lauf 50932154475 auf diesem Commit ist auf Linux, Mac und Windows grün (nur gelesen).

## 2. Befunde der ersten Prüfung

| Befund | Stand | Wie geprüft |
| --- | --- | --- |
| 1 Wortlaut am Zeilenrand | zu | Gegenproben 1 und 2 wiederholt, nur mit den festen Tests: beide scheitern an `kept-to-the-letter: …`. Der Bericht nennt für Gegenprobe 2 `line-of-foreign-type`; bei mir war es `kept-to-the-letter` |
| 2 Doppelte Schlüssel | zu | 10 Abwandlungen, alle beiseitegelegt und im Wortlaut erhalten: `"a"` neben `"\u0061"`, Ersatzpaar neben `😀`, `"a/b"` neben `"a\/b"`, tief in Listen, leerer Schlüssel, `__proto__`, die `id` selbst. Drei Gegenfälle werden zu Recht gelesen: Text, der wie Schlüssel aussieht; gleicher Schlüssel in Nachbarobjekten; Schlüssel mit `\` am Ende. `project.json` und `schema.json`: `unreadable-file` |
| 3 `id` des Wurzelelements | zu | Lagen A, B, E und sieben Mischungen, je vier Runden Öffnen und Schreiben: ab Runde 2 kein Ersatz, kein Kürzel, dieselben Bytes. Eine gewöhnliche `id` in zwei Dateien legt weiter beide Zeilen beiseite |
| 4 Unveränderlicher Graph | zu | `reverse`, `push`, `sort` auf den Listen und auf `notes.setAside` werfen `TypeError`; Bytes unverändert |
| 5 Verstoß wechselt den Platz | zu | Mein Beispiel `disciplines` gilt nicht mehr als neu. Neuer Hinweis N1 |
| 6 Verweise auf eine `id` | zu | `referencesTo` findet `ref` (`scope`), Schlüssel der `map` mit `id` (Lage in Ansichten) und `variants` an Objekten und Verknüpfungen. Gegenrechnung über 76 Objekte in zwei Projekten gegen die Verstöße nach dem Löschen: 0 Abweichungen |
| 7 Zeitgrenze | zu | Alle 10 Stellen mit `fc.assert` haben 120 s. In meinem Lauf brauchte der langsamste Test 5,2 s, also mehr als die alte Grenze |
| 8 Zahlen in jeder Schreibweise | zu | 37 Schreibweisen. Abgelehnt unter anderem `9.007199254740993e15`, `9007199254740993000e-3`, `9007199254740992.5`, `1e-400`, `4.9e-324`. Gelesen `1E+21`, `5e-324`, `18014398509481984`, `0e9999` |
| 9 Leerzeile und BOM | zu | Zeilen nur aus geschütztem Leerzeichen, U+2028, U+3000, VT, FF oder BOM bleiben jetzt als beiseitegelegte Zeilen erhalten. Leer sind nur Leerzeichen, Tabulator, CR |

## 3. Antworten auf die Fragen der Leitung

- **Reihenfolge beim Wurzelelement:** Nichts wird beiseitegelegt, das vorher zu Recht galt. Betroffen sind nur Zeilen mit der `id` aus `root`. Steht eine zweite Elementzeile vor der bisherigen, gilt die erste in der Datei, wie die Architektur es sagt.
- **Einfrieren:** Kein Preis. Messskript zweimal ausgeführt: Lesen 196 und 199 ms, 500 Änderungen 16 und 17 ms, Schreiben 45 und 44 ms; das deckt sich mit dem Bericht. Der Kern schreibt nur in Kopien (`packages/core/src/model/graph.ts:359` bis `:365` arbeiten auf dem Entwurf einer Liste).
- **Sieben geänderte Testdateien:** Die Aussage stimmt. Im ganzen Vergleich ist eine einzige Zeile entfernt: die Kopfzeile eines Tests in `graph.test.ts`, die eine Zeitgrenze bekam. `notation-properties`, `persistent-map`, `unknown-fields` haben nur Zeitgrenzen; `broken-projects`, `json`, `violation` nur neue Tests.
- **Zweiter BOM:** Richtig gebaut. Sieben Lagen geprüft, darunter eine Datei, deren einzige Zeile ein BOM ist, und drei BOM vor einer Zeile: Lesen, Schreiben, Lesen ergibt jedes Mal dieselben Bytes. Ohne den zweiten BOM scheitert der feste Test `a kept line that begins with a mark …`.
- **AP3 und AP5:** Es reicht. Der Bericht, Abschnitt 9, nennt für AP5 auch die Falle mit `TextDecoder`, der einen BOM ungefragt entfernt. Für AP3 fehlt nur N1.

Fünf neue Gegenproben an den neuen Stellen, alle fielen an festen Tests auf: kein zweiter BOM; alte Reihenfolge beim Wurzelelement; `newViolations` zählt nicht mehr; `referencesTo` ohne Schlüssel der `map`; `referencesTo` ohne Verknüpfungen.

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | sollte | `packages/core/src/model/violation.ts:121` | Ein wirklich neuer Verstoß kann als alt durchgehen, wenn im selben Befehl ein gleicher Verstoß (gleiche Art, gleicher Wert) an anderer Stelle derselben Liste verschwindet. Die Zahl der Verstöße steigt nie, und das Feld war vorher schon fehlerhaft. Mein Rat: so lassen und im Bericht, Abschnitt 9, für AP3 nennen | Spalte 0 mit `width: "bad"` geheilt, Spalte 1 bekommt `width: "bad"`: nichts neu. Spalte 0 ohne `field` geheilt, neue Spalte ohne `field`: nichts neu |

Drei Folgen der neuen Regeln, kein Auftrag an den Bau-Agenten:

- Beginnt `elements.jsonl` mit zwei BOM, gilt die erste Zeile als beschädigt. Ist das die Wurzelzeile, entsteht ein Ersatz. Ein BOM mitten in der Datei vor einer gültigen Zeile legt diese Zeile beiseite. Beides folgt aus „nur einer, nur am Anfang“ und wird gemeldet; nichts geht verloren.
- `9007199254740990.5` wird zu `9007199254740990`. Das ist die erlaubte Kürzung einer Kommazahl, aber die Nachkommastelle ist weg.
- `referencesTo` geht nur durch `variants` und `props`. `review.seen` an Verknüpfungen (v0.2) und `origin.ref` (v0.1b) liegen außerhalb; wer sie einführt, muss die Funktion erweitern. `graph.schema` ist weiter das Objekt des Aufrufers und nicht eingefroren; das war nicht verlangt.

## 5. Nicht geprüft

- **Commit `c35ece3`:** Der Zweig steht inzwischen dort (der bekannte Punkt im Zufallstest). Ich habe `95643f0` geprüft, den neueren Stand nicht.
- **Mac und Windows:** nur über das Ergebnis des Laufs, nicht selbst.
- **Aussagen des Berichts ohne Rohdaten:** 16 Gegenproben des Bau-Agenten und der Lauf mit 6.000 Fällen.
- **Arbeitsweise:** Mein altes Arbeitsverzeichnis gab es nicht mehr, und das Hauptverzeichnis gehört der Leitung. Ich habe deshalb ein eigenes, vorübergehendes Arbeitsverzeichnis im Scratchpad angelegt und am Ende wieder entfernt. Am Zweig ist nichts geändert, nichts committet, nichts hochgeladen. Probeskripte: `/tmp/claude-0/s/369326977726/scratchpad/x2/` (`p1.ts`, `p3.ts`, `p4.ts`, `p6.ts`, `p9.ts`).
