# Auftrag AP2 Kern: Modell

**Entwurf der leitenden Sitzung vom 21.12.2026.** Er gilt erst, wenn AP1 zusammengeführt ist und Abschnitt 5 und die Basis ausgefüllt sind. Bis dahin startet kein Agent damit.

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/02-kern-modell` |
| Basis | Zweig `stufe-v0.1a`. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag und das zusammengeführte AP1 |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap02-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Das Datenmodell als Code. Am Ende gibt es in `packages/core/src/model` die Beschreibung des Schemas als Daten, das wirksame Schema, die Prüfregeln daraus, einen unveränderlichen Graphen mit Lesefunktionen und das Lesen und Schreiben der Datendateien in deterministischer Schreibweise; dazu die Ports für Uhr und Kennungen und den Rahmen für Migrationen. Alles ist reines TypeScript ohne Dateien, Netz, Uhr und Zufall. Darauf bauen die Befehle (AP3), der Speicher (AP5) und die Module (AP4) auf.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP2 (Inhalt und Abnahmepunkte 1 bis 7)
3. `docs/architecture/01-datenschema.md`, Abschnitte 1 bis 10 und 12: Dateien, Schreibweise, beschädigte Zeilen, Kennungen und Kürzel, Objekt- und Verknüpfungszeile, Typen und Beziehungen der Stufe, `project.json`, Datentypen. Abschnitt 11 ist Grundriss für später; lies dort nur 11.5 (Varianten), weil die Regel für sich überschneidende Varianten schon gilt
4. `docs/architecture/05-teststrategie.md`, Abschnitte 2 bis 4 und 8: Testarten T1 bis T3, die Gesetze für Eigenschaftstests, das Probeprojekt „Grenzfälle“, die Tabelle der kaputten Projekte, Regel 8 (`await fc.assert`)
5. `docs/architecture/04-code-aufbau.md`, Abschnitte 2, 3 und 7: Aufbau von `core`, Importgrenzen, Regeln für den Code
6. `docs/architecture/03-module.md`, Abschnitt 2: wie Module später Typen, Beziehungen und Regeln beitragen, das wirksame Schema, die Form eines Befunds (`Finding` mit `source`) und die Tabelle der Befunde der Stufe
7. `docs/architecture/02-befehle.md`, Abschnitte 2 und 4: was eine Transaktion vom Modell braucht (lesender Graph, Kennungen, Kürzel, Zeit) und was Stufe 3 der Prüfung verlangt (Verstöße einer Zeile vorher und nachher vergleichen)
8. `docs/architecture/06-speicher.md`, Abschnitt 7: Der Speicher reicht Dateiinhalte als Text; Schreibweise und Prüfung der Zeilen liegen im Kern
9. `tools/handmodell-check/src/`: `schema.ts` ist das Vergleichsschema, `canonical.ts` und `validate.ts` zeigen Schreibweise und Prüfung, `selftest.ts` die heiklen Fälle. Daraus lernen; der Kern entsteht neu, nach der Architektur

Bei Bedarf:

- `docs/handmodell/README.md`, Abschnitt 3: was im Beispielprojekt liegt
- `docs/architecture/09-gegenpruefung.md`, Befunde 3, 20, 22 und 26: warum einige Regeln so sind, wie sie sind

## 3. Umfang

Enthalten: der Inhalt von AP2 im Plan, wörtlich. Dazu:

- **Befunde beim Lesen.** Das Lesen meldet jeden Fall aus `01-datenschema.md`, Abschnitt 3 („Beschädigte Zeilen“), als Befund in der Form aus `03-module.md`, Abschnitt 2, mit Stufe und Bezug nach der Tabelle dort. Texte sind Verweise auf Texte (`TextRef`); die Texte selbst legt AP4 an. Die Schlüssel, die du verwendest, stehen im Bericht als Liste.
- **Verstöße je Zeile.** Die Prüfung einer Zeile gegen das Schema liefert die Verstöße mit Ort (Feldpfad) und Art, so dass AP3 sie vor und nach einem Befehl vergleichen kann (`02-befehle.md`, Abschnitt 4).
- **Rahmen für Migrationen.** Er liegt nach `04-code-aufbau.md`, Abschnitt 2, bei der Migrationslogik in `packages/core/src/engine`. Du legst dort nur die Dateien für diesen Rahmen an; alles andere in `engine` gehört AP3.

Nicht enthalten, auch wenn es naheliegt:

- AP3: Transaktion, Befehle, Undo und Redo, Stufe 3 der Prüfung, Auswertung der Regeln zu Befunden. Du baust die Lesefunktionen und Prüfregeln, auf denen das aufsetzt
- AP4: die Typen, Beziehungen und Regeln der drei Module, fachliche Abfragen wie „nicht eingeordnet“, alle Texte. Bis dahin liest du das Beispielprojekt mit dem Vergleichsschema, das `packages/testing` weiterreicht
- AP5: Dateien auf der Platte. Der Kern arbeitet auf Dateiinhalten als Text. Die zwei Fälle „`project.json` fehlt“ und „Halb geschriebener Stand“ prüft AP5
- Der echte Erzeuger für Kennungen (Paket `ulid`) und die echte Uhr: Sie sitzen später außerhalb des Kerns hinter den Ports. Du baust die Ports und die festen Fassungen für Tests

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/core/src/model/**`, `packages/core/src/ports/**` | alles andere | `packages/core/package.json` und die Einstiegsdateien von `core`: nur, was die Einstiege `model` und `ports` verlangen |
| in `packages/core/src/engine/` nur die Dateien für den Rahmen der Migrationen | `tools/handmodell-check/**`, `docs/handmodell/**` | |
| `packages/testing/**` | Prüfregeln, `.github/**` | |
| `docs/plan/v0.1a/ap02-bericht.md` | | |

## 5. Was schon da ist

AP1 „Fundament“ ist zusammengeführt. Sein Bericht: `docs/plan/v0.1a/ap01-bericht.md`, vor allem Abschnitt 9 („Für die Nachbarn“, mit den Fallen).

| Was | Wo und wie |
| --- | --- |
| Befehle | `pnpm check` (Typen je Umgebung, Importgrenzen, Stil, Verbote), `pnpm test` (alle Tests, dazu Prüfwerkzeug und Schutzvorrichtungen), `pnpm format`. Alle in `CLAUDE.md`, Abschnitt 5 |
| `@platform/core` | Drei Einstiege: `@platform/core/model` (bisher nur `FORMAT_VERSION` in `src/model/format-version.ts`), `@platform/core/engine` und `@platform/core/ports` (beide leer). Einen Einstieg ohne Zusatz gibt es nicht. `zod` 4.6.7 ist schon Abhängigkeit |
| Typen im Kern | `packages/core/src` wird mit `tsconfig/pure.json` geprüft: weder Node noch Browser. `Date`, Zeitgeber, `crypto`, `Math.random` und die Umwege über `globalThis` sind im Kern verboten und lassen `pnpm check` scheitern. Uhr und Kennungen kommen über deine Ports |
| `@platform/testing` | Ein Einstieg `@platform/testing`, bisher mit `createChannelPair`. Das Paket darf `core`, `protocol`, `store`, `node:*`, das Testwerkzeug (Vitest, fast-check) und das Vergleichsschema einbinden, sonst nichts |
| Vergleichsschema | `import { … } from 'handmodell-check/schema'`, erlaubt nur in `packages/testing/src`. Die Abhängigkeit steht schon in `packages/testing/package.json`. Jeder andere Import aus `tools/` scheitert. Tests des Kerns binden es über `@platform/testing` ein |
| Probedaten | `packages/testing/fixtures/**` behält seine Bytes (`.gitattributes`, auch CRLF und BOM); Prettier fasst den Ordner nicht an |
| Tests | Vitest findet jede Datei `*.test.ts` unter `packages/`. Testdateien dürfen zusätzlich Vitest, fast-check und `@platform/testing` einbinden. Fester Startwert für alle Eigenschaftstests in `tools/checks/test-setup.ts`; setze keinen eigenen, außer ein Test braucht mehrere. fast-check 5: `import * as fc from 'fast-check'`, und immer `await fc.assert(…)` |
| Kein Test wird übersprungen | `.skip`, `.only`, `.todo`, `skipIf`, `runIf` scheitern in `pnpm check`; ein Test, der nicht läuft, lässt `pnpm test` scheitern |
| Importe | Innerhalb eines Pakets mit Endung (`./x.ts`). Zwischen Paketen nur über den Namen und die Einstiege in `exports`; ein relativer Pfad aus dem Paket hinaus scheitert. Ein neuer Einstieg braucht einen Eintrag in `exports` der `package.json` |
| Quelldateien | enden auf `.ts` oder `.tsx`. Keine Default-Exporte. `eslint-disable` nur für eine Zeile, mit Regel und Grund |
| Läufe bei GitHub | Die Leitung legt den Pull Request an. Danach startet jedes Hochladen den Lauf auf Linux. Ergebnisse liest du selbst, nur lesend, über `gh api` (`repos/notXperium/engineering-platform/actions/runs?branch=<zweig>`). Du setzt keine Etiketten und startest nichts von Hand |

Dateien der Schutzliste (`tools/dev/protected-files.ts`: Prüfregeln, `tsconfig/`, `.github/`, `tools/checks/`, `tools/dev/`, `tools/handmodell-check/`, `docs/architecture/` und weitere) änderst du nicht. Brauchst du dort etwas, hältst du an und meldest es.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP2, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkte 1 und 7 („bytegleich“):** Verglichen werden Bytes, nicht Objekte im Arbeitsspeicher, und zwar für jede Datei des Projekts, auch `project.json` und `schema.json`.
- **Punkt 2:** Je Zeile der Tabelle der kaputten Projekte eine eigene Probedatei unter `packages/testing/fixtures/broken/` und ein Test, der das erwartete Verhalten prüft: was im Modell steht, welcher Befund mit welcher Stufe entsteht, und dass die Zeile beim Schreiben im Wortlaut erhalten bleibt. Im Bericht steht die Zuordnung „Zeile der Tabelle, Probedatei, Test“.
- **Punkt 3:** Der Erzeuger für Modelle erzeugt auch die heiklen Fälle: Schlüssel, die wie Zahlen aussehen, Zeichen außerhalb von ASCII, mehrzeilige Texte, leere Werte, Vorgabewerte, unbekannte Felder.
- **Punkt 4:** `pnpm check` belegt es über die Importgrenzen. Das Vergleichsschema aus `tools/handmodell-check` binden nur Tests ein, und nur über `packages/testing`. Nenne im Bericht den Satz, der dafür in `04-code-aufbau.md`, Abschnitt 3, nachzutragen ist.
- **Punkt 6:** Die Probe-Migration existiert nur im Test.
- **Zeit:** Miss am großen Projekt (5.000 Objekte, 15.000 Verknüpfungen, fester Startwert), wie lange Lesen und Schreiben im Kern dauern, und nenne die Werte mit Rohdaten im Bericht. Die Grenzen prüft AP12; hier geht es um einen frühen Wert.

## 7. Festlegungen seit dem Plan

- Befunde der Stufe mit Stufe und Bezug: `docs/architecture/03-module.md`, Abschnitt 2, Stand 21.12.2026 (`docs/STATUS.md`, Entscheidung L-6). Ein doppeltes Kürzel ist ein Befund der Stufe `warning`.
- Lesarten der Beziehungen sind Texte der Oberfläche und gehören nicht ins Schema (`01-datenschema.md`, Abschnitt 8).

## 8. Erlaubte neue Abhängigkeiten

Keine. `core` importiert nur Zod. Vitest und fast-check sind für Tests schon da.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- `01-datenschema.md` und das Vergleichsschema in `tools/handmodell-check/src/schema.ts` widersprechen sich an einer Stelle, die du brauchst. Laut Architektur ist das ein Fehler, der sofort behoben wird; behebe ihn nicht selbst, sondern melde ihn.
- Das Beispielprojekt lässt sich nur bytegleich schreiben, wenn eine Regel aus `01-datenschema.md`, Abschnitt 3, anders gelesen wird, als sie dasteht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
