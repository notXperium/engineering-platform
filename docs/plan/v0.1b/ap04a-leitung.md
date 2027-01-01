# AP4a Kern und Format: Aufzeichnungen der Leitung

Auftrag `ap04a-auftrag.md`, Bericht `ap04a-bericht.md`, Rohdaten `ap04a-messwerte.md`, Prüfbericht `ap04a-pruefung.md`. Pull Request Nr. 26.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 01.01., 08:00 | Bau-Agent gestartet (`ac774014afbe2d72f`, Opus 5.6, `high`), Basis `1b371ee`, sobald der Bau-Agent von AP3 die Runde 2 gemeldet hatte |
| 08:03 bis 08:07 | Zwei Rückfragen: bestehende Tests des Kerns stellen eine Änderung von außen mit einem öffentlichen Befehl der Herkunft `external` nach; die Festlegung 3 des Auftrags hätte sie falsch gemacht. Entscheidung L-81: Eingearbeitet wird nur eine Nachtragung aus einem internen Befehl; kein Test des Kerns wird geändert; `02-befehle.md` im Wortlaut nachgezogen. Dazu: `forms.ts` im Protokoll, Listen ergänzen, das Modul heißt „Resources“ |
| gegen 08:15 | Dritte Rückfrage: Zahlen und Listen zum Probeprojekt, zwei Stellen mit mehr als einer Ergänzung, und „Files“ in „Link to“. Entscheidung L-82: Die Oberfläche bietet eine Beziehung mit Pflichtangabe nicht zum Anlegen an, bis sie die Angabe mitgeben kann |
| 09:25 | fertig gemeldet: `18109bd`, Code zuletzt geändert in `c07c641`; nur auf Linux ausgeführt. 593.761 Tokens, 122 Aufrufe, 85 min. `pnpm test:app` zweimal ganz |
| 09:27 | Pull Request Nr. 26 mit Etikett `voll`. Die Prüfung „Protected files“ schlägt an: sechs Dateien unter `tools/handmodell-check/` sind geschützt; die Leitung hatte mit einer zu kurzen eigenen Liste nachgesehen. 09:29: Etikett `regeln`, Beschreibung berichtigt, Kommentar |
| 09:28 | Prüf-Agent gestartet (`aeb90647d63ff1603`, Fable 5.2, `high`) mit zehn Fragen |
| 09:50 | Prüfbericht: **bestanden mit Auflagen**, 0 „muss“, 8 „sollte“; 13 Gegenproben. 292.776 Tokens, 85 Aufrufe, 22 min. Entscheidung L-84: keine Korrekturrunde; vier Punkte an AP4b, drei an AP6a und AP7, Nachträge in Architektur und Design durch die Leitung |
| 10:01 | Eingangskontrolle bestanden (5.664 Tests; `pnpm test:app` 413 Tests nach 420 s Warten). Lauf 53119459253 auf `18109bd` grün auf Linux (09:54), Windows (09:58) und Mac (10:01), im ersten Versuch |
| 10:17 | Zusammengeführt (`2665789`, ohne Konflikte); `pnpm check` im Zweig der Stufe sauber (10:19) |

## Was die Leitung selbst geprüft hat

- `packages/core/src/engine/late-entries.ts` ganz gelesen und in `engine.ts` die Sperre der internen Befehle und die Regel, wann ein Änderungssatz seinen Befehl nennt.
- Die Sperrdatei: nur die Verweise des neuen Pakets, keine Abhängigkeit von außen.
- Die neuen Texte der Oberfläche einzeln gelesen; zwei geändert, alle in `docs/design.md`, 17.6, eingetragen.
- Die Änderungen an bestehenden Tests in `message-cases.ts` und `command-bench.ts` am Unterschied angesehen.

## Für die Auswertung

- **Rückfragen statt Vorbeibauen:** Drei Rückfragen in den ersten 15 Minuten, je mit Vorschlag, und der Bau-Agent baute inzwischen weiter. Die wichtigste zeigte, dass eine Festlegung der Leitung im Auftrag weiter gefasst war als die Architektur; die engere Fassung ließ elf Stellen in vier Testdateien unberührt. Ohne die Rückfrage wären bestehende Tests geändert worden, die nicht falsch waren.
- **Keine Korrekturrunde bei einem großen Paket** (158 Dateien, rund 4.000 Zeilen): Der Auftrag nannte je Abnahmepunkt die verlangten Tests, und der Bau-Agent hat 24 eigene Gegenproben gefahren und die Trefferzahlen des Zufallstests genannt. Der Prüf-Agent fand keinen Pflichtpunkt.
- **Kleine Befunde wandern ins nächste Paket,** wenn es in denselben Dateien arbeitet (AP4b): Das spart einen vollen Lauf und eine Nachprüfung. Voraussetzung ist, dass sie im Auftrag des nächsten Pakets einzeln stehen.
- **Fehler der Leitung:** Geschützte Dateien aus dem Kopf bestimmt statt mit `tools/dev/protected-files.ts`; die automatische Prüfung hat es nach einer Minute gezeigt. Eine Uhrzeit mehrfach aus dem Gedächtnis geschrieben.
- **Der Prüf-Agent schrieb keine Berichtsdatei,** weil er seine Regeln so las; die Leitung hat den Bericht aus seiner Abschlussmeldung abgelegt. Im Auftrag an Prüf-Agenten künftig ausdrücklich sagen, dass die Datei im Notizordner verlangt ist.
