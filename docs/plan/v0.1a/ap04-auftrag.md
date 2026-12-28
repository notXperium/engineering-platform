# Auftrag AP4 Kern-Seiten der Module

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/04-module` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP3 (`766c753`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap04-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach der Prüfung, siehe Abschnitt „Korrektur, Runde 1“ am Ende) |

## 1. Ziel

Die drei Module der Stufe liefern ihre Typen, Beziehungen, Befehle und Regeln. Am Ende gibt es in `packages/extension-api` den Vertrag für die Kern-Seite eines Moduls (Einstiege `model` und `engine`) und in `packages/modules/kernel`, `architecture` und `requirements` je die Einstiege `model` und `engine`. Das wirksame Schema aus den drei Modulen ist gleich dem Vergleichsschema, und das ganze Beispielprojekt lässt sich nur mit Befehlen aufbauen. Dazu alle Texte für Typen, Felder, Auswahlwerte, Beziehungen, Befehle, Befunde und Fehler. Auf diesem Paket bauen der Dienst (AP6) und alle Pakete der Oberfläche auf.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP4 (Inhalt und Abnahmepunkte 1 bis 7)
3. `docs/architecture/03-module.md`, Abschnitte 1, 2, 4 und 5: zwei Seiten je Modul, Kern-Seite mit den Einstiegen `model` und `engine`, wirksames Schema, Regeln und Befunde mit der Tabelle der Befunde der Stufe, die Module der Stufe, Ausblenden
4. `docs/architecture/02-befehle.md`, Abschnitte 2 bis 7: Form eines Befehls, Körnung, Prüfung, Änderungssatz, Undo, die Befehle der Stufe mit ihren Eingaben und Ablehnungen (`note.create`, `element.create`, `element.move`, `element.delete`, `interface.connect`, `requirement.derive`)
5. `docs/architecture/01-datenschema.md`, Abschnitte 5 bis 9 und 12: Objekt- und Verknüpfungszeile, die Typen und Beziehungen der Stufe mit ihren Eigenschaften, `project.json`, Datentypen
6. `docs/design.md`, Abschnitt 17 (Texte: Schreibregeln, Bezeichnungen der Typen, Felder, Auswahlwerte, 17.5 Lesarten der Beziehungen) und Abschnitt 15.4 (Sätze der Befunde): Die englischen Bezeichnungen sind dort freigegeben; du erfindest keine eigenen
7. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (wer wen importieren darf, samt „Wie die Tabelle zu lesen ist“) und Abschnitt 7 (Regeln für den Code, vor allem „Texte, die gespeichert werden“)
8. `docs/plan/v0.1a/ap03-bericht.md`, Abschnitte „Was gebaut wurde“ und „Für die Nachbarn“: wie ein Modul Befehle und Regeln anmeldet, die Liste der Text-Schlüssel von AP3
9. `docs/plan/v0.1a/ap02-bericht.md`, Abschnitt 4 (Liste „Schlüssel der Texte, die AP4 anlegt“) und Abschnitt 9, Teil AP4

Bei Bedarf:

- `tools/handmodell-check/src/schema.ts`: das Vergleichsschema. Nur lesen
- `docs/handmodell/README.md`, Abschnitt 3: was im Beispielprojekt liegt
- `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T1, T9) und Abschnitt 8

## 3. Umfang

Enthalten: der Inhalt von AP4 im Plan, wörtlich. Dazu:

- **Liste der Module für den Dienst.** Module importieren einander nie. Wer alle drei kennt, ist der Dienst: Lege in `packages/host/src/` eine Datei an, die die Kern-Seiten der drei Module aufzählt (Einstiege `model` und `engine`), und daneben die Tests, die mehr als ein Modul brauchen: das wirksame Schema gegen das Vergleichsschema (Abnahmepunkt 7), doppelte Kennungen (Punkt 5), der Aufbau des Beispielprojekts nur mit Befehlen (Punkt 1). Mehr baust du in `host` nicht; der Dienst selbst gehört AP6.
- **Einstiege von `extension-api`.** Die Einstiege `model` und `ui` von `extension-api` dürfen nur `core/model` einbinden, damit die Oberfläche `core/engine` auch mittelbar nie lädt (Entscheidung der Leitung, `04-code-aufbau.md`, Abschnitt 3). Dafür änderst du die Regel in `.dependency-cruiser.mjs` und ergänzt ein Beispiel in den Wächter-Tests unter `tools/checks/`; der Pull Request bekommt dafür das Etikett `regeln`. Sonst änderst du an den Prüfregeln nichts.
- **Texte.** Jeder Typ, jedes Feld, jeder Auswahlwert, jede Beziehung (mit beiden Lesarten nach `docs/design.md`, 17.5) und jeder Befehl hat einen Text in `packages/texts`, eine Datei je Bereich. Dazu die Texte zu allen Schlüsseln, die AP2, AP3 und AP5 in ihren Berichten nennen (Befunde und Fehler, auch `error.store.*`). Der Befund „fehlerhaftes Feld“ bekommt für das Feld `key` einen eigenen Satz ohne „Replace or clear it“: In v0.1a gibt es keinen Befehl, der ein Kürzel neu vergibt. Für Befunde gilt der Wortlaut aus `docs/design.md`, 15.4; wo dort kein eigener Satz steht, bildest du ihn nach dem Muster der Nachbarzeilen und den Schreibregeln in 17.1 und listest diese Sätze im Bericht auf. Ein Test belegt, dass kein Schlüssel ohne Text ist und kein Text ohne Schlüssel.
- **Vorgabetexte.** Der Kern erfindet keine Texte der Oberfläche (`04-code-aufbau.md`, Abschnitt 7). Braucht ein Befehl einen Vorgabetext, kommt er in der Eingabe mit; fehlt er, lehnt der Befehl ab (`02-befehle.md`, etwa `interface.connect`).

Nicht enthalten, auch wenn es naheliegt:

- AP3 (fertig): die allgemeinen Befehle, Transaktion, Undo. Du meldest die Befehle der Module dort an, wo AP3 es vorsieht
- AP6: der Dienst, Sitzungen, das Protokoll. In `host` legst du nur die Liste der Module und die genannten Tests an
- AP7 bis AP11: die Oberflächen-Seiten der Module (Einstieg `ui`). Die Hüllen dafür bleiben, wie sie sind
- Migrationsschritte: Es gibt in dieser Stufe keine

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/extension-api/src/model/**`, `packages/extension-api/src/engine/**`, dazu `package.json` des Pakets | alles andere, vor allem `packages/core/**`, `packages/store/**`, `packages/protocol/**` (gehört in dieser Welle AP6a) | `.dependency-cruiser.mjs`: nur die eine Regel für die Einstiege von `extension-api` |
| `packages/modules/kernel/src/{model,engine}/**`, `packages/modules/architecture/src/{model,engine}/**`, `packages/modules/requirements/src/{model,engine}/**`, dazu die `package.json` der drei Pakete | `packages/modules/*/src/ui/**`, `packages/ui/**`, `apps/desktop/**` | `tools/checks/`: nur das Beispiel und der Test zu dieser Regel |
| `packages/texts/**` | `tools/handmodell-check/**`, `docs/handmodell/**`, `docs/design/**` | `packages/testing/**`: nur ergänzen, wenn ein Test eine Hilfe braucht, die mehrere Pakete nutzen |
| `packages/host/src/`: nur die Liste der Module und die Tests aus Abschnitt 3, dazu `packages/host/package.json` | | |
| `docs/plan/v0.1a/ap04-bericht.md` | | |

Brauchst du etwas in `core`, das fehlt: nicht selbst ergänzen, sondern melden.

## 5. Was schon da ist

Aus AP3 (Bericht `docs/plan/v0.1a/ap03-bericht.md`, Abschnitte 4 und 9; dort stehen die genauen Formen):

| Paket und Einstieg | Was es bietet |
| --- | --- |
| `@platform/core/engine` | `createEngine({ commands, clock, ids, modules })` führt Befehle aus (`execute`, `preview`); `ModelState`, `createModelState`, `undo`, `redo`; `applyChanges`; `ChangeSet`, `Change`; `CommandError` und die Kennungen aller Ablehnungen (`ConstraintCode`, `ConflictCode`, `InputCode`). Für Module: `defineCommand(def)`, `CommandDef`, `Transaction`, `idInput`, `propsInput`, `refuse`, `issue`, `createObject`, `createLink`, `deleteObjects`, `deleteLinks`, `requireObject`, `requireLink`, `changeLinks`; `kernelCommands` (die neun allgemeinen Befehle; `batch` ist immer dabei und wird nicht angemeldet) |
| `@platform/core/model` | wie nach AP2, dazu `z` (der Baustein zum Beschreiben und Prüfen von Eingaben; `zod` nie selbst einbinden), `RuleDef`, `evaluateRules(graph, rules)`, `boxOf(graph, id)` |
| `@platform/testing` | wie nach AP2: feste Uhr, feste Kennungen, Probeprojekte, `referenceSchema`, `referenceContributions`. AP5 (Speicher) ist noch nicht zusammengeführt; du brauchst es nicht |

Für dich besonders (aus dem Bericht von AP3, Abschnitt 9, Teil AP4):

- Vorlage für einen Befehl eines Moduls: `packages/core/src/engine/module-command.test.ts`.
- Überall, wo in einer Eingabe eine Kennung steht, `idInput` nehmen. Dann funktionieren Platzhalter im `batch` von selbst, auch in Listen und als Name eines Feldes.
- Das Modul `kernel` meldet `kernelCommands` und `note.create` an.
- Anlegen mit `createObject` und `createLink` (sie vergeben Kennung, Kürzel, ersten Status und Zeitpunkt), Löschen mit `deleteObjects` (entfernt Verknüpfungen, Lagen und Verweise). Die Rückfragen zu Unterelementen und zum Wurzelelement stellt dein Befehl selbst.
- `element.move`: die Änderung an `contains` in `changeLinks(tx, [link], () => …)` ausführen, erst danach die neue Lage setzen.
- `tx.graph` ist eine Momentaufnahme; nach dem Schreiben neu holen.
- Regeln als `{ id, evaluate(graph) }`. `evaluateRules` wertet nur aus, was man ihm gibt; auch die Befunde aus AP2 (`faultyFieldFindings` und die übrigen) müssen als Regeln von `kernel` hinein.
- Beim Aufbau des Beispielprojekts die Lagen zuletzt setzen, nach allen `contains` und `connects`.
- `Record<ConstraintCode, …>`, ebenso `ConflictCode` und `InputCode`, machen aus der Liste der Fehlertexte einen Test, der beim Übersetzen scheitert, wenn einer fehlt.
- `createEngine` verlangt die Liste der Module (`id`, `hideable`); `project.setModules` lehnt unbekannte Module und das Ausblenden nicht ausblendbarer ab. Die Liste kommt aus deiner Datei in `packages/host/src/`.
- Der Kern kürzt keine Leerzeichen: Ein Titel mit Leerzeichen am Rand wird abgelehnt.

Aus AP1 und AP2 gilt weiter: `pnpm check`, `pnpm test`, `pnpm format` (`CLAUDE.md`, Abschnitt 5); Importe innerhalb eines Pakets mit Endung (`./x.ts`), zwischen Paketen nur über Namen und `exports`; Quelldateien enden auf `.ts` oder `.tsx`; keine Default-Exporte; kein Test wird übersprungen; fast-check 5 mit `import * as fc from 'fast-check'` und immer `await fc.assert(…)`. Die Leitung legt den Pull Request an, sobald dein Zweig das erste Mal hochgeladen ist, und setzt das Etikett `regeln`; Ergebnisse der Läufe liest du selbst, nur lesend, über `gh api`.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP4, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1:** Das Skript ist ein Test. Es beginnt mit einem leeren Projekt und benutzt nur Befehle, mit fester Uhr und festen Kennungen. Verglichen wird mit `docs/handmodell/projekt/` nach Kürzel, Titel, Eigenschaften und Verknüpfungen, nicht nach `id`. Nenne im Bericht, was sich nicht mit den Befehlen der Stufe aufbauen ließ, falls es so etwas gibt; baue dafür keinen Befehl dazu, sondern melde es.
- **Punkt 2:** Für jeden Befehl der Module gilt, was für die allgemeinen gilt: Tests für Erfolg, jede Ablehnung, Undo und Redo; Befehl und Undo ergeben bytegleich den Ausgangszustand, bis auf die Zähler der Kürzel.
- **Punkt 4 und 5:** `pnpm check` belegt die Importgrenzen. Dass die Regeln greifen, belegen die Wächter-Tests aus AP1; für die neue Regel zu `extension-api` kommt dein Beispiel dazu.
- **Punkt 7:** Verglichen wird mit `referenceSchema` aus `@platform/testing`, Feld für Feld, nicht nur die Namen der Typen. Weicht etwas ab, das in `01-datenschema.md` anders steht als im Vergleichsschema: nicht anpassen, sondern melden.
- **Regeln:** „Nicht eingeordnet“ ist die Abfrage `architecture.unplacedElements` im Einstieg `model`; die Regel für die Prüfliste nutzt diese Abfrage (`03-module.md`, Abschnitt 1). Die Befunde, die schon das Lesen kennt (`modelFindings` aus AP2), werden zu Regeln von `kernel`.

## 7. Festlegungen seit dem Plan

- Befunde der Stufe mit Stufe und Bezug: `docs/architecture/03-module.md`, Abschnitt 2, Stand 22.12.2026. Befunde zu beiseitegelegten Zeilen verweisen auf die Datei, nicht auf Objekte.
- Lesarten der Beziehungen sind Texte der Oberfläche und stehen in `docs/design.md`, 17.5 (`01-datenschema.md`, Abschnitt 8).
- AP6a (Protokoll) läuft gleichzeitig. `packages/protocol/**` gehört AP6a.

## 8. Erlaubte neue Abhängigkeiten

Keine. Zod bindet nur `core` ein. Die Module beschreiben die Eingaben ihrer Befehle mit dem Baustein `z`, den `@platform/core/model` herausgibt (`04-code-aufbau.md`, Abschnitt 3); ein eigener Import von `zod` scheitert in `pnpm check`.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Das wirksame Schema lässt sich nur dann gleich dem Vergleichsschema machen, wenn `01-datenschema.md` anders gelesen wird, als es dasteht.
- Eine Bezeichnung, die du brauchst, steht nicht in `docs/design.md`, und sie lässt sich nicht aus den Schreibregeln dort ableiten.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026, nach dem Prüfbericht `docs/plan/v0.1a/ap04-pruefung.md` (Urteil „bestanden mit Auflagen“). Code, Architektur und alle sieben Abnahmepunkte stimmen; der volle Lauf auf `82cf1f0` ist auf Linux, Mac und Windows grün.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Dort haben sich nur Dokumente geändert: In `docs/architecture/02-befehle.md`, Abschnitt 7, stehen jetzt deine Entscheidungen 1 und 3 (`id` bei `note.create`; was `links` bei `element.delete` zählt); Abschnitt 8 hat Ergänzungen aus AP6a. Lies den Prüfbericht ganz.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert (bei Befund 1: am absichtlich veränderten Code). Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Ein Test zu `element.delete` mit `lift` an einem Element, das zwei Ebenen tief liegt: Die Unterelemente hängen danach am übergeordneten Element des gelöschten, nicht am Wurzelelement. Die Gegenprobe des Prüf-Agenten („hängt immer an das Wurzelelement“) muss danach scheitern; nenne im Bericht, dass du sie gemacht hast |
| 2 | sollte, wird behoben | Der Wortlaut ist auch für die Namen der Felder und Auswahlwerte (`docs/design.md`, 17.4), beide Lesarten jeder Beziehung (17.5) und alle Befehlstexte (17.6) durch einen Test gesichert, so wie heute für 15.3 und 15.4. Die drei Gegenproben des Prüf-Agenten („Part of“, „Part number“, „Connect elements“) müssen danach scheitern |
| 3 | sollte, wird behoben | Die Texte „Total value“ und das Etikett „Total“ für `basis: total` (17.4) kommen in die Sammlung. Der Test zerlegt eine Größe (`quantity`) so weit, dass ein fehlender Text für einen ihrer Teile auffällt |
| 4 | – | Nicht dein Paket. Die Leitung entscheidet das vor AP6b |
| 5 | sollte, wird behoben | Die Zahl der Gegenproben ohne Rohdaten im Bericht streichen oder die Liste in den Zweig legen |

### Zusätzlich, von der Leitung

1. **Texte zu den Fehlern des Speichers.** Du wartest dafür nicht auf AP5. Schreibe die Texte zu den zehn Schlüsseln, die der Bericht von AP5 nennt (Stand 22.12.): `error.store.disk-failed` (Angabe `system`), `error.store.migration-failed` (Angabe `backup`), `error.store.duplicate-project`, `error.store.unknown-project`, `error.store.unknown-backup`, `error.store.project-in-use`, `error.store.project-not-open`, `error.store.changed-outside`, `error.store.invalid-name`, `error.store.project-exists`. Was sie bedeuten, steht in `docs/plan/v0.1a/ap05-bericht.md` im Zweig `origin/ap/v0.1a/05-speicher` und in `docs/architecture/06-speicher.md`. Wo `docs/design.md` (15.3, 7.7) einen Wortlaut vorgibt, gilt er; sonst nach 17.1, und der Satz kommt in die Liste im Bericht. Keine Pfade und keine Systemmeldungen in einem Text, der ohne Angabe auskommt. Nimm die Schlüssel in deine Liste der Schlüssel auf, auf die der Dienst verweist; den Abgleich mit dem echten Speicher baut AP6b.
2. **Texte zu den Fehlern des Protokolls** (aus AP6a): `error.not-found.method` (Angabe `method`), `error.not-found.session`, `error.conflict.outdated`, `error.internal.connection-closed`. Die drei Schlüssel aus `host.ts` (AP1) bekommen keinen Text; AP6a entfernt sie.
3. **Vorgabenamen** (`docs/design.md`, 17.2, letzter Absatz): „Overview“, „All elements“, „All functions“, „All interfaces“, „All requirements“, „All notes“, „New view“, „New interface“ kommen als Texte in die Sammlung. Die Oberfläche gibt sie bei `projects.create`, `interface.connect` und beim Anlegen von Ansichten mit (`04-code-aufbau.md`, Abschnitt 7).
4. **Die neun Phasen der Vorgabe.** `projects.create` verlangt jetzt `phases: [{ id, title }]` von der Oberfläche (`02-befehle.md`, Abschnitt 8). Die Kennungen der neun Phasen in ihrer Reihenfolge stehen als Liste im Einstieg `model` von `kernel` (das Fenster darf ihn laden), die Namen in `packages/texts`, ein Text je Kennung (`docs/design.md`, 17.4, Zeile `props.phase`). Ein Test belegt, dass jede Kennung einen Namen hat und dass Kennungen und Namen in dieser Reihenfolge denen in `docs/handmodell/projekt/.platform/project.json` gleichen. Lege den Test dorthin, wo die Importregeln es erlauben.

### Bericht und Abschluss

- Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund und je Zusatz; die Liste der Sätze, die nicht im Design stehen, um die neuen ergänzen.
- Unter „Für die Nachbarn“ aufnehmen, was der Prüf-Agent nennt: `element.move` mit `position` im selben übergeordneten Element ersetzt nur `x` und `y`, `view.setNodes` den ganzen Eintrag (für AP10); `host` gibt `moduleModels` und `moduleEngines` nicht heraus, das Fenster braucht seine eigene Liste der Einstiege `model` (für AP7).
- AP6a ändert in seiner Korrekturrunde dieselben zwei geschützten Dateien wie du (`.dependency-cruiser.mjs`, `tools/checks/imports.test.ts`), an anderer Stelle. Wird AP6a vor dir zusammengeführt, meldet sich die Leitung, und du holst den Stufen-Zweig noch einmal in deinen Zweig.
- Fertig bist du, wenn `pnpm check` und `pnpm test` sauber sind, der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist (der Pull Request trägt `voll`) und dein Zweig `origin/stufe-v0.1a` enthält. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit.
