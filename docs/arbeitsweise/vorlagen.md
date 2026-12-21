# Vorlagen: Auftrag, Bericht, Prüfbericht, Stand

Stand: 21.12.2026. Vom Nutzer freigegeben am 21.12.2026.

Die Vorlagen gehören zu `docs/arbeitsweise/README.md`. Jede steht einmal leer und einmal ausgefüllt da. Das ausgefüllte Beispiel ist das Arbeitspaket AP3 „Kern: Befehle“ aus `docs/plan/v0.1a.md`.

**Achtung beim Beispiel:** AP3 ist noch nicht gebaut. Im ausgefüllten **Auftrag** stimmen alle Verweise auf Dateien und Abschnitte mit dem Repository vom 21.12.2026 überein (Stand nach der Prüfung nach Stufe 0). Commits, Zahlen, Testnamen, Namen von Exporten und Ausgaben im ausgefüllten **Bericht**, im **Prüfbericht** und im **Stand** sind erfunden. Sie zeigen nur die Form.

Grundsätze für beide Richtungen:

- Ein Auftrag sagt, **was am Ende stehen muss**, wo die **Grenzen** sind und **woran fertig gemessen wird**. Er schreibt nicht vor, in welchen Schritten gebaut wird.
- Ein Auftrag **verweist** auf Plan und Architektur, er schreibt sie nicht ab. Was abgeschrieben ist, läuft auseinander.
- Ein Bericht nennt zu jeder Aussage den **Beleg**: Befehl, Ausgabe, Commit, Datei. Er sagt ausdrücklich, was **nicht** geprüft wurde.
- Beides sind **Dateien im Repository**. Was nur im Gespräch steht, überlebt keine Zusammenfassung.

---

## 1. Auftrag an einen Bau-Agenten

Ort: `docs/plan/<stufe>/apNN-auftrag.md`, im Zweig der Stufe, hochgeladen, bevor der Agent startet.

### 1.1 Leere Vorlage

```markdown
# Auftrag AP<NN> <Name>

| | |
| --- | --- |
| Stufe | <stufe> |
| Zweig, den du anlegst | `ap/<stufe>/<NN>-<name>` |
| Basis | Zweig `stufe-<stufe>`, Commit `<kurzer Hash>` |
| Rolle | Bau-Agent (`builder`), <Modell>, Denkstufe <stufe> |
| Dein Bericht | `docs/plan/<stufe>/ap<NN>-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

<Zwei bis vier Sätze: was am Ende da ist und wozu.>

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/<stufe>.md`, Abschnitt AP<NN>
3. <Datei>, Abschnitte <…>: <wozu>

Bei Bedarf:

- <Datei>: <wozu>

## 3. Umfang

Enthalten: der Inhalt von AP<NN> im Plan, wörtlich. Dazu:

- <Ergänzungen der leitenden Sitzung, falls es welche gibt>

Nicht enthalten, auch wenn es naheliegt:

- <Nachbar-Arbeitspaket>: <was genau dort bleibt>

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| <Pfade> | alles andere | <Datei>: <Regel, etwa „nur Zeilen hinzufügen“> |

## 5. Was schon da ist

<Je Zeile: Paket, Einstieg, was es bietet, aus welchem Arbeitspaket.>

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/<stufe>.md`, AP<NN>, Punkte 1 bis <n>. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- Punkt <x>: <Hinweis, etwa „wird erst geprüft, wenn AP… zusammengeführt ist“>

## 7. Festlegungen seit dem Plan

<Entscheidungen der leitenden Sitzung oder des Nutzers, die für dieses Paket gelten. Mit Verweis auf `docs/STATUS.md`. Sonst: „Keine.“>

## 8. Erlaubte neue Abhängigkeiten

<Liste aus `docs/architecture/07-pakete.md`, oder „Keine“.>

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine Abhängigkeit außerhalb von Abschnitt 8.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- <Besonderes für dieses Paket>

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
```

### 1.2 Ausgefüllt: AP3 Kern: Befehle

```markdown
# Auftrag AP3 Kern: Befehle

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/03-kern-befehle` |
| Basis | Zweig `stufe-v0.1a`, Commit `4c1e9a2` (AP2 zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus 5.5, Denkstufe sehr hoch (`xhigh`) |
| Dein Bericht | `docs/plan/v0.1a/ap03-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Jede Änderung am Modell ist ein Befehl. Am Ende gibt es in `packages/core/src/engine` den Teil des Fachkerns, der Befehle ausführt: mit Prüfung in drei Stufen, Änderungssatz, Undo und Redo, Stapelbefehl und Vorschau. Dazu die zehn allgemeinen Befehle. Alles ist reines TypeScript ohne Dateien, Uhr und Zufall. Auf diesem Teil bauen die Module (AP4), der Dienst (AP6) und später die KI auf.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP3
3. `docs/architecture/02-befehle.md`, Abschnitte 1 bis 7: Form eines Befehls, Körnung, Prüfung, Änderungssatz, Undo und Redo, Liste der Befehle. Abschnitt 8 (Protokoll) gehört zu AP6
4. `docs/architecture/01-datenschema.md`, Abschnitt 3 (deterministische Schreibweise), Abschnitt 4 (Kennungen und Kürzel; Zähler gehen nie zurück)
5. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T1, T2), Abschnitt 3 (Gesetze für Eigenschaftstests), Abschnitt 8 (Regeln; Regel 8 zu `await fc.assert`)
6. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (wer wen importieren darf) und Abschnitt 7

Bei Bedarf:

- `docs/architecture/03-module.md`, Abschnitt 2: wie ein Modul später seine Befehle anmeldet. Du baust die Stelle, an der sie angemeldet werden, nicht die Module
- `docs/architecture/06-speicher.md`, Abschnitt 5: wie der Dienst (AP6) nach einer Änderung von außen deine Änderungssätze je Feld neu anwendet
- `docs/architecture/09-gegenpruefung.md`, Befunde 3, 6, 10 und 22: Dort steht, warum einige Regeln so sind, wie sie sind

## 3. Umfang

Enthalten: der Inhalt von AP3 im Plan, wörtlich. Das sind diese zehn Befehle: `project.update`, `project.setModules`, `object.create`, `object.update`, `object.delete`, `link.create`, `link.update`, `link.delete`, `view.setNodes`, `batch`.

Nicht enthalten, auch wenn es naheliegt:

- AP4: `note.create`, `element.create`, `element.move`, `element.delete`, `interface.connect`, `requirement.derive`, die Regeln „nicht eingeordnet“ und „Interface-Enden“, alle Texte für Typen und Befehle. Du baust die Stelle, an der ein Modul Befehle anmeldet, und testest sie mit einem Probe-Befehl, der nur im Test existiert
- AP5: Dateien lesen und schreiben, Sicherungskopien, das Ausführen einer Migration auf der Platte
- AP6: Sitzungen, Revision über den Nachrichtenkanal, Suche. Die Revision im Änderungssatz gehört zu dir
- Zusammenführen zweier Stände: kommt mit v0.1c

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/core/src/engine/**` | alles andere, vor allem `packages/core/src/model/**` und `packages/core/src/ports/**` | `packages/core/package.json` (Feld `exports`) und die Einstiegsdatei von `core`: nur Zeilen für den Einstieg `engine` hinzufügen, nichts umformatieren |
| `docs/plan/v0.1a/ap03-bericht.md` | `packages/testing/**` und `packages/core/src/ports/**` (gehören in dieser Welle AP5) | |

Brauchst du eine Lesefunktion in `core/model`, die fehlt: nicht selbst ergänzen, sondern melden. AP5 läuft gleichzeitig und liest dieselben Dateien.

## 5. Was schon da ist

| Paket und Einstieg | Was es bietet | Aus |
| --- | --- | --- |
| `@platform/core`, Teil `model` | Beschreibung von Typen, Beziehungen, Eigenschaften; wirksames Schema; Prüfregeln aus dem Schema; unveränderlicher Graph mit Lesefunktionen; Lesen und Schreiben von Zeilen; Kennungen und Kürzel | AP2 |
| `@platform/core`, Teil `ports` | Schnittstellen für Uhr und Kennungen | AP2 |
| `@platform/testing` | Feste Uhr, feste Kennungen, das Beispielprojekt als Probedaten, kaputte Projekte | AP2 |
| Werkzeuge | `pnpm check`, `pnpm test`, fast-check, die Regeln der Importgrenzen, `tools/dev/git-remote.sh` | AP1 |

Die genauen Namen der Exporte stehen in `docs/plan/v0.1a/ap02-bericht.md`, Abschnitt „Was gebaut wurde“.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP3, Punkte 1 bis 9 (Punkt 8 entfällt). Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- Punkt 2 und Punkt 5 („bytegleich“): Verglichen werden die Bytes, die `core/model` für den Stand schreibt, nicht Objekte im Arbeitsspeicher. Die einzige erlaubte Abweichung sind die Zähler der Kürzel in `project.json`
- Punkt 3 (Eigenschaftstest): Der Erzeuger für Befehlsfolgen soll auch Befehle erzeugen, die abgelehnt werden. Sonst prüft der zweite Satz des Punkts nichts
- Punkt 9 (Undo nach einer fremden Änderung): Undo wendet nur den Unterschied je Feld an (`02-befehle.md`, Abschnitt 6). Der Dienst (AP6) nutzt dieselbe Funktion, um nach einer Änderung von außen noch nicht gespeicherte Schritte neu anzuwenden. Leg ihre Form deshalb früh fest, nenne sie im Bericht unter „Für die Nachbarn“ und ändere sie danach nicht mehr ohne Meldung
- Texte: AP3 hat keine Texte der Oberfläche. Fehlermeldungen sind Verweise auf Texte (`TextRef`); die Texte selbst legt AP4 an. Lege die Schlüssel, die du verwendest, im Bericht als Liste ab

## 7. Festlegungen seit dem Plan

- AP5 läuft gleichzeitig. In dieser Welle gehören `packages/core/src/ports/**` und `packages/testing/**` AP5, `packages/core/src/engine/**` gehört dir (`docs/STATUS.md`, Entscheidung L-3)

## 8. Erlaubte neue Abhängigkeiten

Keine. `core` importiert nur Zod. fast-check ist für Tests schon da.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- `02-befehle.md` und `01-datenschema.md` widersprechen sich an einer Stelle, die du brauchst.
- Die Prüfung in Stufe 3 („kein neuer Verstoß“) lässt sich nicht so bauen, dass ein Befehl auf 5.000 Objekten unter 10 ms bleibt (`05-teststrategie.md`, Abschnitt 6). Dann zuerst richtig bauen, die Zeit messen und melden.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
```

### 1.3 Zusatz für eine Fortsetzung

Bricht ein Agent ab und lässt sich nicht über seine Kennung fortsetzen, bekommt ein neuer Agent denselben Auftrag. Die leitende Sitzung erhöht die Zeile „Runde“ nicht und hängt diesen Absatz an:

```markdown
## Fortsetzung

Ein anderer Agent hat dieses Arbeitspaket begonnen und wurde unterbrochen. Du fängst nicht von vorn an.

- Zweig: `ap/v0.1a/03-kern-befehle`, letzter hochgeladener Commit `9b7d3e1`. Lege keinen neuen Zweig an; checke diesen aus.
- Lies zuerst `docs/plan/v0.1a/ap03-bericht.md` in diesem Zweig, Abschnitte „Abnahmepunkte“ und „Stand“.
- Laut Bericht fertig: Punkte 1, 2, 4, 7. In Arbeit war: Punkt 3 (Eigenschaftstest). Offen: Punkte 5, 6, 9 (Punkt 8 entfällt).
- Prüfe als Erstes selbst mit `pnpm check` und `pnpm test`, ob der Stand so ist, wie der Bericht sagt. Stimmt etwas nicht, steht das in deinem Bericht ganz oben.
```

### 1.4 Aufträge an die anderen Agenten

Für den Prüf-Agenten genügt eine kurze Nachricht, weil seine Regeln in `.claude/agents/reviewer.md` stehen:

```text
Prüfe AP3 „Kern: Befehle“.
Auftrag: docs/plan/v0.1a/ap03-auftrag.md (Zweig stufe-v0.1a)
Bericht des Bau-Agenten: docs/plan/v0.1a/ap03-bericht.md (Zweig ap/v0.1a/03-kern-befehle)
Zu prüfen: Zweig ap/v0.1a/03-kern-befehle, Commit e41c07a
Vergleich: origin/stufe-v0.1a
Besonders ansehen: Stufe 3 der Prüfung („kein neuer Verstoß“) und die Eigenschaftstests.
```

Mess-Agent und Skizzen-Agent bekommen ebenso kurze Nachrichten: was, auf welchem Commit oder Zweig, wohin die Dateien, wie viele Läufe bei GitHub erlaubt sind.

Ein Manager-Agent (`docs/arbeitsweise/README.md`, Abschnitt 6, Sonderfall) bekommt den Auftrag des Pakets nach 1.1 und dazu eine kurze Nachricht:

```text
Leite AP10 „Systemgraph“ als Manager.
Auftrag: docs/plan/v0.1a/ap10-auftrag.md (Zweig stufe-v0.1a)
Zweig des Pakets: ap/v0.1a/10-systemgraph, anlegen von stufe-v0.1a bei Commit <kurzer Hash>
Bau-Agenten: Typ builder, Denkstufe xhigh, höchstens 2 zugleich, bis ich dir eine andere Zahl nenne.
Teile: zwei bis drei, Zweige ap/v0.1a/10-systemgraph-teil-<n>.
```

Seine Teilaufträge schreibt der Manager nach 1.1, mit diesen Abweichungen: Titel „Auftrag AP<NN> Teil <n> <Name>“; Zweig `ap/<stufe>/<NN>-<name>-teil-<n>`; Basis ist der Zweig des Pakets mit Commit; Bericht `docs/plan/<stufe>/ap<NN>-teil-<n>-bericht.md`; unter „Abnahmepunkte“ nur die Punkte, die dieser Teil belegt; unter „Dateien“ besonders genau, welche Ordner dem Teil gehören und welche den anderen Teilen; unter „Was schon da ist“ die Schnittstelle zwischen den Teilen. Ablage im Zweig des Pakets, neben dem Auftrag des Pakets.

---

## 2. Bericht eines Bau-Agenten

Ort: `docs/plan/<stufe>/apNN-bericht.md`, im Zweig des Arbeitspakets. Der Agent legt ihn am Anfang an und schreibt ihn fort.

### 2.1 Leere Vorlage

```markdown
# Bericht AP<NN> <Name>

| | |
| --- | --- |
| Zweig | `ap/<stufe>/<NN>-<name>` |
| Geprüfter Commit | `<kurzer Hash>` |
| Basis | `stufe-<stufe>` bei `<kurzer Hash>` |
| Runde | <0, 1, 2 oder 3> |
| Modell | <Modell, Denkstufe> |

## 1. Ergebnis

<Höchstens drei Sätze. Der erste sagt: fertig, oder was fehlt.>

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | … | … | erfüllt / teilweise / offen |

Zu jedem Punkt, der nicht „erfüllt“ ist: ein Satz, was fehlt und warum.

## 3. Prüfbefehle

Ausgeführt auf Commit `<Hash>`:

    $ pnpm check
    <die letzten Zeilen der Ausgabe>

    $ pnpm test
    <die letzten Zeilen der Ausgabe: Zahl der Dateien, Zahl der Tests, Dauer>

## 4. Was gebaut wurde

<Je Paket: die öffentlichen Exporte mit einem Satz. Das ist, worauf sich die nächsten Arbeitspakete verlassen.>

## 5. Entscheidungen

<Was du selbst entschieden hast, weil es nirgends stand. Je Punkt: was, warum, wie es sich ändern ließe. Sonst: „Keine.“>

## 6. Abweichungen von docs/architecture/

<„Keine.“ Oder: was, wo, warum. Eine Abweichung baust du nicht stillschweigend; du hältst an und meldest.>

## 7. Neue Abhängigkeiten

<„Keine.“ Oder: Paket, Version, Lizenz, wozu.>

## 8. Nicht geprüft

<Was du nicht ausgeführt oder nicht gesehen hast. Auf welchem System du nicht testen konntest. „Nichts“ nur mit Begründung.>

## 9. Für die Nachbarn

<Fallen, Reihenfolgen, Dinge, die ein späteres Arbeitspaket wissen muss.>

## 10. Stand

<Fortlaufend, neueste Zeile unten: Uhrzeit (UTC), Commit, was abgeschlossen ist, was als Nächstes kommt.>
```

### 2.2 Ausgefüllt: AP3 (erfundenes Beispiel)

```markdown
# Bericht AP3 Kern: Befehle

| | |
| --- | --- |
| Zweig | `ap/v0.1a/03-kern-befehle` |
| Geprüfter Commit | `e41c07a` |
| Basis | `stufe-v0.1a` bei `4c1e9a2` |
| Runde | 0 |
| Modell | Opus 5.5, sehr hoch |

## 1. Ergebnis

Fertig bis auf einen Teil von Punkt 6. Alle zehn Befehle, Undo und Redo, `batch` und `preview` sind gebaut und getestet. Offen: Ein fehlerhaftes Feld lässt sich ersetzen und leeren, aber der Fall „fehlerhafte Verknüpfung ändern“ ist nicht getestet.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jeder Befehl: Erfolg, jede Ablehnung, Undo, Redo | `engine/commands/*.test.ts`, je Befehl die Gruppen `succeeds`, `rejects`, `undo`, `redo`; Liste aller Ablehnungen in `engine/commands/rejections.test.ts` | erfüllt |
| 2 | Befehl und Undo bytegleich, bis auf Zähler | `engine/undo-bytes.test.ts` › `every command followed by undo restores the bytes` | erfüllt |
| 3 | Eigenschaft: gültige Folgen bleiben gültig; Ablehnung ändert nichts | `engine/properties.test.ts` › `valid sequences keep the model valid`, `a rejected command changes nothing` | erfüllt |
| 4 | `preview` gleich Ausführen | `engine/preview.test.ts` › `preview equals the change set of execute` | erfüllt |
| 5 | Keine Uhr, kein Zufall | `engine/determinism.test.ts` › `two runs with the same seeds write the same bytes` | erfüllt |
| 6 | Fehlerhaftes Feld: Rest änderbar, Feld ersetzbar; neuer Verstoß abgelehnt | `engine/validation-stage3.test.ts` | teilweise |
| 7 | `batch` mit Platzhaltern | `engine/batch.test.ts` › `creates and links in one step`, `replaces a placeholder consistently` | erfüllt |
| 8 | Entfällt (der Rahmen für Migrationen gehört zu AP2) | – | – |
| 9 | Undo lässt eine fremde Änderung an einem anderen Feld stehen; lehnt ab, wenn ein eigenes Feld inzwischen anders ist | `engine/undo-fields.test.ts` › `keeps a foreign change to another field`, `rejects when its own field changed` | erfüllt |

Punkt 6: Getestet sind Objekte mit fehlerhaftem Feld. Nicht getestet ist `link.update` an einer Verknüpfung, deren `props` schon vorher fehlerhaft waren. Der Code behandelt beide gleich; ein Test fehlt.

## 3. Prüfbefehle

Ausgeführt auf Commit `e41c07a`:

    $ pnpm check
    typecheck: ok (14 projects)
    eslint: ok
    dependency-cruiser: no violations (312 modules, 874 dependencies)

    $ pnpm test
    Test Files  41 passed (41)
         Tests  388 passed (388)
      Duration  23.4s

## 4. Was gebaut wurde

`@platform/core`, Teil `engine`:

- `createEngine(schema, ports)`: liefert `execute`, `preview`, `undo`, `redo`, `canUndo`, `canRedo`.
- `defineCommand(def)`: die Stelle, an der ein Modul einen Befehl anmeldet.
- `ChangeSet`, `Change`, `CommandError`: wie in `02-befehle.md`, Abschnitte 4 und 5.
- `applyChangeSet(model, changeSet, direction)`: wendet einen Änderungssatz je Feld an, vorwärts oder rückwärts.
- `kernelCommands`: die zehn allgemeinen Befehle.

## 5. Entscheidungen

- `preview` arbeitet auf einer Kopie des Standes und verwirft sie. Kosten: bei 5.000 Objekten 0,4 ms je Vorschau (Rohdaten: `packages/core/bench/preview.json`). Ließe sich später durch eine Transaktion ohne Übernahme ersetzen.

## 6. Abweichungen von docs/architecture/

Keine.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Nur auf Linux ausgeführt (Arbeitsverzeichnis). Der Kern hat keine Dateien und keine Pfade; ein Unterschied auf Mac oder Windows ist nicht zu erwarten, aber nicht gesehen.
- Die Zeitgrenze „Befehl unter 10 ms“ ist für `object.create` und `link.create` gemessen (0,6 und 0,9 ms), nicht für `object.delete` mit vielen Verknüpfungen.
- Der Fall aus Punkt 6, siehe oben.

## 9. Für die Nachbarn

- AP4: Ein Befehl ruft keinen anderen Befehl auf. Zusammengesetzte Absichten schreiben über die Transaktion oder laufen als `batch`.
- AP6: `applyChangeSet` lehnt ab, wenn ein Feld des Änderungssatzes inzwischen anders ist. Der Dienst sollte solche Schritte nach einer Änderung von außen auslassen und melden (`06-speicher.md`, Abschnitt 5).
- AP6: Die Revision steigt je Änderungssatz um 1, auch bei Undo und Redo.
- Verwendete Schlüssel für Fehlermeldungen (Texte legt AP4 an): `error.invalidInput`, `error.notFound`, `error.constraint.cycle`, `error.constraint.duplicateLink`, `error.constraint.rootElement`.

## 10. Stand

- 09:12 `1f0a2bc` Berichtsdatei angelegt, Tests zu Punkt 1 als Gerüst
- 09:58 `77d2e10` Transaktion und Änderungssatz, Punkt 4 grün
- 10:41 `a903c5f` zehn Befehle, Punkt 1 grün
- 11:20 `c2b88d4` Undo und Redo, Punkte 2 und 5 grün
- 12:05 `5e9f013` `batch`, Punkt 7 grün
- 12:50 `e41c07a` Undo je Feld, Eigenschaftstests, Punkte 3 und 9 grün. Offen: Rest von Punkt 6
```

Die Abschlussmeldung dazu, wie sie in der leitenden Sitzung ankommt:

```text
AP3 ist bis auf einen Teil von Punkt 6 fertig.
Zweig ap/v0.1a/03-kern-befehle, Commit e41c07a, hochgeladen, git status leer.
Abnahmepunkte: 1 erfüllt, 2 erfüllt, 3 erfüllt, 4 erfüllt, 5 erfüllt, 6 teilweise, 7 erfüllt, 8 entfällt, 9 erfüllt.
Offen: Test für link.update an einer Verknüpfung mit schon fehlerhaften props.
pnpm check und pnpm test sauber auf e41c07a (388 Tests).
Nicht geprüft: Mac und Windows; Zeitgrenze für object.delete.
Bericht: docs/plan/v0.1a/ap03-bericht.md
```

### 2.3 Zusatz beim Bericht eines Manager-Agenten: Abschnitt „Aufteilung“

Der Manager schreibt den Bericht für das ganze Paket nach 2.1 und hängt diesen Abschnitt an. Die Zahlen daraus übernimmt die Leitung in `messwerte.md` (4.3).

```markdown
## 11. Aufteilung

| Teil | Zweig | Umfang in einem Satz | Abnahmepunkte | Korrekturrunden | Arbeitszeit | Verbrauch (Tokens) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ap/<stufe>/<NN>-<name>-teil-1` | … | … | … | … | … oder „nicht messbar“ mit Grund |

Manager selbst: Arbeitszeit …, Verbrauch …

Wie zerlegt und warum: <zwei bis vier Sätze>

Was an den Nahtstellen schiefging: <Konflikte beim Zusammenführen, doppelt Gebautes, Teile, die nicht zusammenpassten, Korrekturen, die zwei Teile betrafen. Sonst: „Nichts.“ mit dem Beleg, etwa der Ausgabe von pnpm test auf dem zusammengeführten Stand>
```

---

## 3. Prüfbericht eines Prüf-Agenten

Der Prüf-Agent gibt den Prüfbericht als Antwort zurück. Die leitende Sitzung legt ihn als `docs/plan/<stufe>/apNN-pruefung.md` im Zweig der Stufe ab. Höchstens 150 Zeilen.

### 3.1 Leere Vorlage

```markdown
# Prüfung AP<NN> <Name>

| | |
| --- | --- |
| Geprüfter Commit | `<kurzer Hash>` im Zweig `ap/<stufe>/<NN>-<name>` |
| Verglichen mit | `stufe-<stufe>` bei `<kurzer Hash>` |
| Modell | <Modell, Denkstufe> |

## 1. Urteil

**<bestanden / bestanden mit Auflagen / nicht bestanden>.** <Zwei Sätze.>

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt / nicht erfüllt / nicht prüfbar | … | … |

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| … | … | Test `<Name>` scheitert / kein Test scheitert |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss / sollte | `<Datei>:<Zeile>` | … | … |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |

## 6. Nicht geprüft

<Was und warum.>
```

### 3.2 Ausgefüllt: AP3 (erfundenes Beispiel, gekürzt)

```markdown
# Prüfung AP3 Kern: Befehle

| | |
| --- | --- |
| Geprüfter Commit | `e41c07a` im Zweig `ap/v0.1a/03-kern-befehle` |
| Verglichen mit | `stufe-v0.1a` bei `4c1e9a2` |
| Modell | Fable 5.2, hoch |

## 1. Urteil

**Nicht bestanden.** Die Architektur ist eingehalten, und sechs von acht Abnahmepunkten sind belegt. Eine Gegenprobe zu Punkt 3 bleibt grün, und Punkt 6 ist nur zur Hälfte getestet.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `engine/commands/*.test.ts` | Jede Ablehnung aus `02-befehle.md`, Abschnitt 7, hat einen Test. Abgezählt: 23 |
| 2 | erfüllt | `engine/undo-bytes.test.ts` | Vergleicht wirklich Bytes |
| 3 | nicht erfüllt | `engine/properties.test.ts` | Siehe Befund 1 |
| 4 | erfüllt | `engine/preview.test.ts` | |
| 5 | erfüllt | `engine/determinism.test.ts` | |
| 6 | nicht erfüllt | `engine/validation-stage3.test.ts` | Siehe Befund 2 |
| 7 | erfüllt | `engine/batch.test.ts` | |
| 8 | entfällt | – | Gehört zu AP2 |
| 9 | erfüllt | `engine/undo-fields.test.ts` | |

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | In `undo.ts` beim Umkehren `before` und `after` nicht vertauscht | `undo-bytes.test.ts` scheitert |
| 3 | In `execute.ts` die Rücknahme der Transaktion bei einer Ablehnung in Stufe 3 entfernt | **kein Test scheitert** |
| 5 | In `object-create.ts` `Date.now()` statt `tx.now()` | `pnpm check` scheitert (verbotene Uhr), `determinism.test.ts` scheitert |
| 7 | Platzhalter je Befehl statt je Stapel ersetzt | `batch.test.ts` scheitert |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/core/src/engine/properties.test.ts:58` | Der Erzeuger für Befehlsfolgen erzeugt nur gültige Befehle. „Ein abgelehnter Befehl ändert nichts“ wird deshalb nie mit einer Ablehnung in Stufe 3 geprüft | Gegenprobe zu Punkt 3; 1.000 Läufe, keine einzige Ablehnung in Stufe 3 (Zähler eingebaut, wieder entfernt) |
| 2 | muss | `packages/core/src/engine/validation-stage3.test.ts` | Kein Test für eine Verknüpfung mit schon vorher fehlerhaften `props`. Steht auch im Bericht | Datei gelesen |
| 3 | sollte | `packages/core/src/engine/object-delete.ts:41` | Die Verweise in Eigenschaften werden in einer Schleife über alle Objekte gesucht. Bei 5.000 Objekten 6 ms, unter der Grenze von 10 ms, aber ohne Abstand | eigene Messung, drei Läufe: 5,8 / 6,1 / 6,0 ms |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| „388 Tests bestehen“ | ja | `pnpm test` selbst ausgeführt |
| „`preview` 0,4 ms bei 5.000 Objekten“ | ja | `packages/core/bench/preview.json` gelesen, Messung wiederholt: 0,4 ms |
| „`core` importiert nur Zod“ | ja | `pnpm check`, dazu Suche nach Importen in `packages/core/src` |

## 6. Nicht geprüft

Mac und Windows: Ich habe nur das Arbeitsverzeichnis unter Linux.
```

Was die leitende Sitzung daraus macht: Befund 1 und 2 liest sie an der genannten Stelle nach (beide stimmen). Befund 3 („sollte“) nimmt sie nicht in die Korrektur auf, sondern als Hinweis in den Auftrag von AP12, wo die Zeitgrenzen gemessen werden. Der Bau-Agent wird fortgesetzt, Runde 1.

---

## 4. Stand der Stufe: `docs/STATUS.md`

Die leitende Sitzung fasst die Datei zu Beginn jeder Stufe neu. Der Stand der vorigen Stufe wandert nach `docs/plan/<vorige Stufe>/abschluss.md`; für den Stand der Architektur-Sitzung (Stufe 0) ist das `docs/plan/stufe-0/abschluss.md`.

Der Teil bis zur Zeile `<!-- ENDE KURZTEIL -->` ist für den Nutzer geschrieben: einfache Sprache, keine Fachwörter. Er wird der leitenden Sitzung nach jeder Zusammenfassung ihres Gesprächs automatisch eingeblendet.

Die Zeile „Auswertung der Arbeitsweise“ steht von Beginn der Stufe an im Kurzteil: zuerst „Messwerte laufen mit. Auswertung fällig vor der Abnahme.“, später mit der Zahl der Zeilen in `messwerte.md`, zuletzt „Auswertung vorgelegt am …“ und die Entscheidung des Nutzers. So hat die leitende Sitzung sie nach jeder Unterbrechung wieder vor sich (`docs/arbeitsweise/README.md`, Abschnitt 14.6).

### 4.1 Vorlage, ausgefüllt mit einem Beispielstand mitten in v0.1a (erfunden)

```markdown
# Stand der Stufe v0.1a

Zuletzt geändert: 08.01.2027, 14:20 UTC. Zweig: `stufe-v0.1a`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`.

## Kurz

**5 von 13 Arbeitspaketen sind fertig.** Gerade wird eines gebaut und eines geprüft. Auf dich wartet nichts.

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| AP1 Fundament | Das leere Gerüst, die automatischen Tests, der Bau der Testversion | fertig |
| AP2 Kern: Modell | Das Datenmodell als Code | fertig |
| AP3 Kern: Befehle | Jede Änderung als Befehl, mit Rückgängig | fertig |
| AP5 Speicher | Das Projekt sicher auf der Platte | fertig |
| AP6a Protokoll | Der Vertrag zwischen Fenster und Hintergrund | fertig |
| AP4 Module | Elemente, Schnittstellen, Anforderungen, Notizen als Befehle | wird geprüft |
| AP7 Fenster | Das Fenster mit seinen festen Zonen | wird gebaut |
| AP6b Dienst | Die Anwendung läuft ohne Fenster | als Nächstes |
| AP10 Systemgraph | Der Graph als Editor | als Nächstes |
| AP9 Tabellen | Tabellen und Strukturbaum | wartet |
| AP8 Inspector | Angaben zum gewählten Objekt | wartet |
| AP11 Suche | Suche, Befehlspalette, Kontextmenü | wartet |
| AP12 Abnahme | Tests der ganzen Anwendung, Testversion, Prüfliste für dich | wartet |

**Wartet auf dich:** nichts.

**Geld bei GitHub im Januar:** 3,10 von 12 US-Dollar Freibetrag verbraucht (gerechnet aus den Laufzeiten).

**Unterbrechungen:** zweimal die Nutzungsgrenze (22.12., 06.01.), beide Male ohne Verlust fortgesetzt.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (5 von 13 Zeilen). Auswertung fällig vor der Abnahme.

<!-- ENDE KURZTEIL -->

## Nächster Schritt

1. Auf den Prüfbericht zu AP4 warten (Agent läuft). Danach eigene Stichprobe.
2. Wenn AP7 fertig meldet: Eingangskontrolle.
3. Auftrag für AP6b schreiben (hängt an AP4).

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | zusammengeführt | `ap/v0.1a/01-fundament` | `a81f…` | #2 | – | Opus 5.5 high | 1 | 10 von 10 | 23.12., `3d0c…` |
| 2 | zusammengeführt | `ap/v0.1a/02-kern-modell` | `0be4…` | #3 | – | Opus 5.5 high | 0 | 7 von 7 | 28.12., `4c1e…` |
| 3 | zusammengeführt | `ap/v0.1a/03-kern-befehle` | `f27a…` | #4 | – | Opus 5.5 xhigh | 1 | 8 von 8 | 03.01., `9e55…` |
| 5 | zusammengeführt | `ap/v0.1a/05-speicher` | `61cd…` | #5 | – | Opus 5.5 xhigh | 2 | 12 von 12 | 05.01., `b7a0…` |
| 6a | zusammengeführt | `ap/v0.1a/06a-protokoll` | `c90e…` | #6 | – | Opus 5.5 high | 0 | 3 von 3 | 07.01., `d412…` |
| 4 | in Prüfung | `ap/v0.1a/04-module` | `7aa3…` | #7 | Bau: `a3f…91`; Prüfung: `c07…2e` | Opus 5.5 high; Fable 5.2 high | 0 | 7 von 7 gemeldet | – |
| 7 | im Bau | `ap/v0.1a/07-fenster` | `15b9…` (13:55) | – | Bau: `e55…0a` | Opus 5.5 high | 0 | – | – |
| 6b, 8, 9, 10, 11, 12 | geplant | – | – | – | – | – | – | – | – |

## Offene Fragen an den Nutzer

Keine.

## Entscheidungen der leitenden Sitzung in dieser Stufe

| Nr. | Datum | Entscheidung | Grund | Dem Nutzer gemeldet |
| --- | --- | --- | --- | --- |
| L-1 | 21.12. | Zweige der Arbeitspakete heißen `ap/v0.1a/…` | `docs/arbeitsweise/README.md` | ja |
| L-3 | 27.12. | In Welle 3 gehören `core/ports` und `packages/testing` AP5, `core/engine` gehört AP3 | Zwei Bau-Agenten arbeiten gleichzeitig im Kern | ja |

## Fähigkeiten der Sitzung (Schritt 0)

| Nr. | Ergebnis |
| --- | --- |
| K1 Agenten-Dateien | ja |
| K2 Arbeitsverzeichnis auf Stand der Stufe | ja |
| K3 Pull Request | ja |
| K4 Ereignisse der Läufe | nein; Abfrage im Hintergrund |
| K5 Schutzvorrichtungen | ja |
| K6 Repository vollständig | ja |
| K7 Manager startet Agenten | noch offen; Probe vor AP10 |

## Verbrauch

| Was | Wert | Woher |
| --- | --- | --- |
| GitHub, Dezember | 4,40 US-Dollar | gerechnet aus Laufzeiten |
| GitHub, Januar | 3,10 US-Dollar | wie oben |
| Nutzungsgrenze | zweimal erreicht | siehe Unterbrechungen |

## Unterbrechungen und Zusammenfassungen

- 22.12., 01:10 UTC: Nutzungsgrenze. AP1 im Bau, über die Kennung fortgesetzt.
- 06.01., 19:30 UTC: Nutzungsgrenze. AP4 im Bau, über die Kennung fortgesetzt.
- Gespräch zusammengefasst: zweimal seit Beginn dieser Sitzung.

## Was offen bleibt

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Geschwindigkeit des Graphen auf dem Mac des Nutzers | Die Rechner von GitHub haben keine Grafikkarte | Bei der Abnahme |
```

### 4.2 Verlauf: `docs/plan/<stufe>/verlauf.md`

Eine Zeile je Ereignis, neueste unten. Nur anhängen.

```markdown
# Verlauf v0.1a

- 21.12. 09:02 Stufe begonnen, Zweig `stufe-v0.1a` angelegt
- 21.12. 09:40 Nutzer hat dem Plan zugestimmt
- 21.12. 09:44 AP1 gestartet (Bau `7c1…d3`)
- 21.12. 10:15 Skizze 1 von 6 gezeigt
- 21.12. 18:20 Nutzer: Skizze 1 Ja
- 22.12. 01:10 Nutzungsgrenze; AP1 unterbrochen bei `2ab9…`
- 22.12. 01:42 fortgesetzt
- 23.12. 11:05 AP1 Eingangskontrolle bestanden
- 23.12. 12:30 AP1 Prüfung: nicht bestanden, 2 Befunde „muss“ (Runde 1)
- 23.12. 15:10 AP1 Prüfung: bestanden
- 23.12. 15:40 AP1 voller Lauf grün
- 23.12. 15:46 AP1 zusammengeführt (`3d0c…`)
- 23.12. 16:10 Nutzer: erste Testversion angeboten
```

### 4.3 Messwerte: `docs/plan/<stufe>/messwerte.md`

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da.

```markdown
# Messwerte <stufe>

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 1 Bau-Agent | 2 | 6 h 10 min | … | … | – | 1 | 2 / 3, 0 | 0 | 0 | 0, – | 2 min 40 s | 38 min, 0,90 |
| 10 | Manager mit 2 Bau-Agenten | 3 | … | … | … | … | … | … | … | … | … | … | … |

## Änderungen der Besetzung

- <Datum, Uhrzeit>: von <n> auf <m> Bau-Agenten. Grund: <Zeichen aus Abschnitt 7.1, oder „voller Durchlauf ohne Zeichen“>
```

Die Zahlen in der Zeile für AP3 sind erfunden; sie zeigen nur die Form.

### 4.4 Auswertung: `docs/plan/<stufe>/auswertung.md`

Höchstens zwei Seiten, einfache Sprache, für den Nutzer. Was hineingehört und nach welchen Maßstäben: `docs/arbeitsweise/README.md`, Abschnitte 14.2 und 14.3.

```markdown
# Auswertung der Arbeitsweise in <stufe>

## 1. Wie viele Bau-Agenten haben Nutzungsgrenze und Rechner getragen?

<Je Besetzung in einer Zeile: wie oft die Grenze erreicht wurde, wie lange die Testläufe dauerten, ob einer an einer Zeitgrenze scheiterte. Dann: Was sagt der Maßstab?>

## 2. Hat die Manager-Ebene etwas gebracht?

<Kleine Tabelle: das Paket mit Manager neben den großen Paketen ohne. Dann: Was sagt der Maßstab? Verbrauch und Dauer, als Urteil bezeichnet. Der Satz: Eine einzelne Probe ist ein Hinweis, kein Beweis.>

## 3. Empfehlung für die nächste Stufe

<Möglichkeiten A, B, C mit Folgen, dann die Empfehlung.>

## Gegenprüfung

<Wer nachgerechnet hat (Kennung des Agenten), wann, was berichtigt wurde. Sonst: „Keine Abweichung.“>
```

---

## 5. Nachrichten an den Nutzer

Einfache Sprache, ein Thema, kein Fachwort ohne Erklärung.

### 5.1 Arbeitspaket fertig

```text
Das Arbeitspaket „Kern: Befehle“ ist fertig und beim Rest.

Was das heißt: Jede Änderung am Modell läuft jetzt als Befehl und lässt sich zurücknehmen. Ein zweiter Agent hat es geprüft und zwei Lücken in den Tests gefunden; beide sind geschlossen. Die Tests laufen auf Mac, Windows und Linux.

Gerade läuft: „Speicher“. Als Nächstes: „Module“ und „Protokoll“.

Du musst nichts tun.
```

### 5.2 Skizze

```text
Skizze 4 von 6: Tabelle und Strukturbaum.

[Bild, in der Sitzung als Datei geschickt; geht das nicht, die Adresse der Datei bei GitHub im Zweig der Stufe]

So ist es gedacht: Links der Baum der Elemente, rechts die Tabelle. Spalten wählst du über den Knopf rechts oben. Eine neue Zeile entsteht ganz unten.

Passt die Anordnung so, oder soll etwas woanders sitzen?
```

### 5.3 Frage

```text
Ich brauche eine Entscheidung von dir. Sie lässt sich später nur mit Aufwand ändern.

Worum es geht: <ein bis drei Sätze>

A: <Möglichkeit> – Folge: <…>
B: <Möglichkeit> – Folge: <…>

Ich empfehle A, weil <ein Satz>.

Bis du antwortest, arbeite ich an <…> weiter.
```
