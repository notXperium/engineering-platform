# Auftrag AP4a Kern und Format

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/04a-kern-format` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap04a-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Die Stufe v0.1b bringt Dateien in die Anwendung. Dieses Paket legt den Grund im Fachkern: Das Modell kennt den Typ „Datei“ (`artifact`) und die Beziehung „hat Datei“ (`has-file`), es gibt die Befehle dafür, und das Dateiformat steht in Version 2. An der Platte geschieht in diesem Paket nichts: Kein Code liest, kopiert oder überwacht eine Datei. Das kommt mit den Paketen danach (AP4b der Abgleich, AP5a die Platte, AP6a der Dienst).

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP4a
3. `docs/architecture/README.md`, „Was v0.1b genau gefasst hat“
4. `docs/architecture/01-datenschema.md`: Abschnitt 7.6 (Ebene `files`, Spalte über Verknüpfungen), 7.9 ganz, 8 (`has-file`), 9.2 (Formatversionen), 12 („Zwei Angaben am Schema seit v0.1b“)
5. `docs/architecture/02-befehle.md`: Abschnitt 2 („Interne Befehle“), 4, 5 (Herkunft `external`), 6 (vor allem „Nachtragungen werden in die Stapel eingearbeitet“), 7 („Resources“)
6. `docs/architecture/03-module.md`, Abschnitt 4a (nur die Zeilen `model` und `engine` und die Tabelle der Befunde)
7. `docs/architecture/06-speicher.md`, Abschnitt 8: „Grundsätze“, „Standardordner je Dateityp“, „Undo und Dateien“. Den Abgleich musst du nicht bauen; lies ihn, damit du weißt, wofür die Befehle da sind
8. `docs/architecture/05-teststrategie.md`, Abschnitt 3 (die Gesetze mit „v0.1b“) und Abschnitt 4 (Zeilen „Migrationen“ und „Grenzfälle“)
9. `docs/design.md`, 17.6 (der Text je Befehl für Dateien) und 17.1 (Schreibregeln)

Bei Bedarf:

- `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (Importgrenzen) und Abschnitt 6 („Wo kommt was hin“)
- `docs/plan/v0.1b/architektur-pruefung.md`: warum einzelne Festlegungen so sind (Befunde 3, 10, 12 und der Absatz „Nachtragungen in Undo und Redo“ unter „Geprüft und für richtig befunden“)
- `docs/plan/v0.1a/ap03-bericht.md` und `ap04-bericht.md`: wie Maschine, Undo und die Module in v0.1a gebaut wurden

## 3. Umfang

Enthalten: der Inhalt von AP4a im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Verwaltete Felder.** Ein Typ kann Felder als verwaltet nennen (`managed`: `title` und `props.<Name>`). `object.create` und `object.update` lehnen eine Eingabe ab, die ein solches Feld setzt, mit `read-only`. Befehle, die über die Transaktion schreiben, sind davon nicht berührt, ebenso Undo, Redo und das Einlesen von außen. Ein `integer` kann `format: 'bytes'` tragen, und eine Eigenschaft kann `hidden` sein (`01-datenschema.md`, Abschnitt 12); beides ändert nur die Anzeige (die baut AP7). Der Test „jedes Feld hat einen Text“ nimmt versteckte Eigenschaften aus.
2. **Interne Befehle.** Ein Befehl kann `internal` sein. Die Maschine führt ihn nur aus, wenn ihr Aufrufer es für diesen Aufruf ausdrücklich erlaubt; ohne die Angabe lehnt sie ab wie bei einem unbekannten Befehl, auch für einen Befehl innerhalb eines `batch`. Der Dienst (`host`) gibt die Erlaubnis in diesem Paket nirgends: Vom Fenster aus ist kein interner Befehl erreichbar. Tests des Kerns geben sie über ihre eigenen Hilfen.
3. **Nachtragungen** (am 01.01.2027 enger gefasst, nach einer Rückfrage des Bau-Agenten). Eine Nachtragung ist ein Änderungssatz der Herkunft `external`, der aus einem **internen** Befehl entsteht (heute `artifact.relink`, `artifact.updateFromDisk`; auch ein `batch` nur aus solchen). Sie kommt nicht auf den Undo-Stapel, leert Redo nicht und wird in beide Stapel eingearbeitet (`02-befehle.md`, Abschnitte 5 und 6). Nur sie nennt ihren Befehl in `command`. Ein öffentlicher Befehl mit der Herkunft `external` und alles mit `sync` verhält sich wie in v0.1a; die Tests von v0.1a dazu (`model-state.test.ts`, `apply-changes.test.ts`, `command-properties.test.ts`, `engine.test.ts`) bleiben unverändert. Ein gemischter `batch` der Herkunft `external` ist keine Nachtragung. Wie du das Einarbeiten baust, entscheidest du; maßgeblich ist das Gesetz in `05-teststrategie.md`, Abschnitt 3 („Nachtragungen stören Undo nicht“), als Eigenschaftstest.
4. **Formatversion 2.** `FORMAT_VERSION` wird 2. Der Schritt von 1 nach 2 gehört dem Modul `resources` und ändert keine Datendatei, nur die Version. Probedateien liegen in `packages/testing/fixtures/migrations/1-2/`: das Beispielprojekt und das Probeprojekt „Grenzfälle“ im Stand von v0.1a als „vorher“, umgerechnet als „nachher“. Die Probe-Migration (`packages/testing/src/sample-migration.ts`) zieht auf 2 nach 3, damit weiter belegt ist, dass eine Kette aus zwei Schritten läuft. Das Beispielprojekt (`docs/handmodell/projekt/`) und alle Probeprojekte stehen danach in Version 2; das Beispielprojekt bekommt in diesem Paket **keine** neuen Objekte (die kommen mit AP6a).
5. **Das Modul `resources`,** neues Paket `packages/modules/resources` mit den Einstiegen `model` und `engine` (kein `ui`; das kommt mit AP7):
   - `model`: der Typ `artifact` mit seinen Eigenschaften und `managed`, die Beziehung `has-file` mit der Pflicht-Eigenschaft `role`; die Regeln für `path` als reine Funktion, die sagt, was an einem Pfad nicht stimmt; der Standardordner und die Vorgabe der Rolle je Dateiname; die Regeln `resources.path-too-long` und `resources.artifact-fields`. Der Abgleich (`reconcile`) gehört nicht dazu; er ist AP4b.
   - `engine`: die fünf Befehle aus `02-befehle.md`, Abschnitt 7, „Resources“; `artifact.register`, `artifact.relink` und `artifact.updateFromDisk` sind intern. Der Migrationsschritt.
   - Das Modul ist Kernmodul, nicht ausblendbar, und im Dienst angemeldet (`packages/host/src/modules.ts`).
6. **Die Ebene `files`** in der Graph-Ansicht: Das Schema der Ansicht (`modules/kernel`) lässt den Wert zu. Gezeichnet wird in diesem Paket nichts.
7. **Texte.** Der Text je Befehl nach `docs/design.md`, 17.6, der Name des Typs („File“, Mehrzahl „Files“), die Namen der Eigenschaften und der Werte von `kind` und `role`, die Sätze der zwei Befunde: in `packages/texts`, nach den Schreibregeln in 17.1 und dem Muster der Nachbarn. Für `kind`: „File“, „Bundle“, „Web link“, „Cloud document“, „Repository“. Für `role`: „Original“, „Export“, „Document“. Für die Eigenschaften: „Kind“, „Path“, „Size“, „Address“ (`hash` und `members` sind versteckt und brauchen keinen Text). Fehlt dir ein Wort, das hier nicht steht, hältst du an und fragst; du erfindest keines.
8. **Das Prüfwerkzeug** (`tools/handmodell-check`): Sein Schema kennt den Typ, die Beziehung, `managed`, `format`, `hidden` und Version 2; sein Selbsttest hat je einen Fall dafür. Es prüft weiter das Beispielprojekt.
9. **Das Probeprojekt „Grenzfälle“** (`packages/testing/fixtures/edge-cases/`) bekommt je ein Artefakt der Arten `file`, `url`, `cloud`, `bundle` und `repo`, dazu Verknüpfungen `has-file` mit jeder Rolle, eine davon von einer Notiz aus, und einen Pfad mit einem Zeichen außerhalb von ASCII.

Nicht enthalten, auch wenn es naheliegt:

- **Alles an der Platte:** kein `node:*` in den neuen Dateien, kein Lesen, Hashen, Kopieren. Die Befehle bekommen Pfad, Größe und Hash als Eingabe und glauben sie.
- **Der Abgleich,** der Port für Arbeitsdateien, `local/files-index.json` (AP4b, AP5a).
- **Das Protokoll und der Dateidienst:** keine neuen Aufrufe in `packages/protocol`, keine Herkunft im Dienst (AP6a).
- **Die Oberfläche:** keine Seite, keine Spalte, kein Abschnitt im Inspector; `packages/ui` und `apps/desktop` bleiben, wie sie sind, bis auf Tests, die die Formatversion nennen.
- **Neue Objekte im Beispielprojekt** und die Probedateien dazu (AP6a).

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/core/**` | `packages/ui/**`, `apps/desktop/**`, `packages/store/src/**` außer Tests | `packages/host/src/modules.ts`: nur das Anmelden des Moduls |
| `packages/modules/resources/**` (neu) | `docs/architecture/**`, `docs/design.md`, `docs/plan/v0.1b.md` | `packages/modules/kernel/src/model/schema.ts`: nur der Wert `files` der Ebenen |
| `packages/extension-api/**`, soweit `managed`, `format`, `hidden` und `internal` es verlangen | `tools/dev/**`, `tools/checks/**`, `.github/**` | `packages/protocol/src/methods.ts`: nur die Stelle, an der die Formatversion steht. Seit dem 01.01.2027 dazu: `packages/protocol/src/forms.ts` (nur die drei freiwilligen Angaben `managed`, `hidden`, `format`), `message-cases.ts` und `forms.test.ts` (nur die Fälle dafür) |
| `packages/testing/**` (Probedateien, Probe-Migration, Hilfen) | | `package.json`, `pnpm-lock.yaml`, `tsconfig/**`, `vitest.config.ts`: nur, was das neue Paket verlangt |
| `packages/texts/**` | | Testdateien in `packages/store`, `packages/host`, `packages/ui` und `apps/desktop/e2e`, die die Formatversion 1 oder die Probe-Migration von 1 nach 2 fest nennen: nur diese Stellen |
| `tools/handmodell-check/**` | | |
| `docs/handmodell/projekt/.platform/project.json` und, wenn das Werkzeug sie neu schreibt, die Datendateien daneben: Der Inhalt bleibt bis auf die Version gleich | | |
| `docs/plan/v0.1b/ap04a-bericht.md` | | |

Verlangt das neue Paket eine Änderung an `.dependency-cruiser.mjs` oder an einer anderen geschützten Datei (`tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `packages/core/src/model/schema.ts` | `TypeDef`, `RelationDef`, `PropDef` mit `required`; das wirksame Schema | AP2 von v0.1a |
| `packages/core/src/model/format-version.ts`; zweite Angabe in `tools/handmodell-check/src/schema.ts` | `FORMAT_VERSION = 1` | AP2 |
| `packages/core/src/engine/engine.ts`, `command.ts`, `commands/` | Die Maschine: Befehle ausführen, `batch`, die drei Stufen der Prüfung; die allgemeinen Befehle `object.*` und `link.*` | AP3 |
| `packages/core/src/engine/model-state.ts`, `apply-changes.ts`, `change-set.ts` | Undo und Redo aus Änderungssätzen; die Herkunft `external` kommt schon heute nicht auf den Stapel und leert Redo nicht; verglichen wird je Feld, bei Anlegen und Löschen die ganze Zeile | AP3 |
| `packages/core/src/engine/command-error.ts` | Die Fehlercodes, darunter `read-only` (bisher ungenutzt) | AP3 |
| `packages/core/src/engine/migration.ts` | Die Kette der Migrationsschritte, je Modul eingehängt | AP3 |
| `packages/core/src/engine/undo-bytes.test.ts`, `command-properties.test.ts` | Die Gesetze „Befehl, dann Undo ist bytegleich“ als Eigenschaftstests; daran hängst du die neuen Befehle und das neue Gesetz | AP3 |
| `packages/modules/requirements/` | Ein kleines Modul als Muster: `package.json` mit den Einstiegen, `model`, `engine` mit Befehl und Test | AP4 |
| `packages/modules/kernel/src/model/schema.ts` | Das Schema der Ansicht mit den erlaubten Ebenen | AP4 |
| `packages/testing/src/sample-migration.ts`, `sample-projects.ts`, `fixtures/` | Die Probe-Migration von 1 nach 2, die Probeprojekte, die kaputten Projekte | AP2, AP5 |
| `packages/testing/src/comparison-schema.ts` | Reicht das Schema des Prüfwerkzeugs an Tests weiter; ein Test hält es gegen das Schema der Module | AP2 |
| `packages/texts/src/commands.ts`, `object-types.ts`, `fields.ts`, `relations.ts`, `findings.ts` | Die Texte je Befehl, Typ, Feld, Beziehung und Befund; ein Test verlangt für jeden Typ, jedes Feld, jeden Wert und jeden Befehl einen Text | AP4, AP7b |
| `tools/handmodell-check/` | Das Prüfwerkzeug mit Selbsttest; `build.ts` schreibt das Beispielprojekt neu | Stufe 0 |

Seit AP1 dieser Stufe laufen `pnpm test` und `pnpm test:app` über eine Sperre: Auf dem Rechner läuft nur ein voller Lauf zugleich; deiner wartet, wenn ein anderer läuft. Starte volle Läufe im Hintergrund und mit genug Zeit: Das Warten zählt mit (bis zu 60 Minuten), und ein Aufruf im Vordergrund endet nach höchstens 10 Minuten. Endet ein Lauf mit „NOT RUN“ (Ausgang 75), ist er nicht gelaufen: wiederholen, nicht als bestanden melden. Wie lange du gewartet hast, steht in `/tmp/platform-full-runs.jsonl`.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Schreibst du einen neuen Test mit Zeitgrenze, nimmt er `limitHere` und `speedOf` (`apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`) und vergleicht mit `startComparison()` (Rechnen, Schreiben) oder `compareDrawing(app)` (Zeichnen), nie im Prozess oder Fenster der Anwendung; beide schließt er vor der Anwendung. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert (`usual`) wird geändert; scheitert eine Messung, die du nicht verursacht hast, meldest du sie mit ihren Werten.

Aus den Paketen davor (AP2, AP3, AP5b; Stand 01.01.2027):

- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner. `pnpm check` und ein Bau laufen ohne Sperre; fährt jemand sie gerade, kann ein einzelner Test in `pnpm test` in die allgemeine Grenze von 5 s laufen (einmal gesehen: 5,3 s statt 0,5 bis 0,8 s). Das ist Überlast, kein Fehler im Code: Wiederhole den Lauf und nenne im Bericht Uhrzeit, Test und Dauer; keine Grenze wird deshalb geändert.
- An der Sperre der vollen Läufe haben Agenten zuletzt bis zu 18 Minuten gewartet, wenn Prüfungen liefen. Starte volle Läufe im Hintergrund, mit genug Zeit, und arbeite währenddessen weiter.
- Fahre `pnpm test:app` am Ende zweimal ganz: Ein Test, der vom Zeitpunkt abhängt, zeigt sich nicht in jedem Lauf. Scheitert ein Test nur manchmal, wiederhole ihn allein, auf deinem Stand und auf der Basis, bevor du etwas änderst, und nenne die Zahlen.
- Eigene Ablage (Protokolle, Messreihen, Zwischendateien) nur in deinem Unterordner `/tmp/claude-0/s/217207265439/scratchpad/ap04a/`; andere Ordner dort gehören anderen Agenten und der Leitung. Alles, worauf sich eine Zahl deines Berichts stützt, liegt am Ende als Datei im Zweig (`docs/plan/v0.1b/ap04a-messwerte.md` oder ein Ordner daneben), nicht nur im Notizordner.
- Jede Zahl im Bericht hat Rohdaten, und der Bericht widerspricht ihnen nicht: Der Prüf-Agent rechnet nach. Jede Uhrzeit kommt aus `date -u`.
- Die Eigenschaftstests müssen die schwierigen Fälle wirklich erreichen: Nenne im Bericht je Eigenschaftstest, wie oft er welchen Fall getroffen hat (etwa: Undo nach einer Nachtragung; Redo nach einer Nachtragung; Nachtragung an einem Artefakt, das Undo gerade herausgenommen hat). Der Prüf-Agent baut Fehler ein und sieht nach, ob ein Test sie bemerkt.
- Der Test der Prüfregeln (`tools/checks/check.test.ts`) fährt `pnpm check` ganz auf einer Kopie und braucht auf diesem Rechner 90 bis 170 s; er hat seit AP1b eine Frist von 600 s. Das ist kein Hänger.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP4a, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 (Befehle):** Je Befehl ein Test für den Erfolg und für jede Ablehnung aus `02-befehle.md`: Pfad gegen jede einzelne Regel aus `01-datenschema.md`, 7.9, Regel 4; Hash in falscher Form; Adresse ohne `https://` oder `http://`; `artifact.updateReference` an einer Datei; `artifact.relink` an einem Verweis. Nach jedem Befehl an einer Datei ist der Titel ihr Dateiname. Zwei Artefakte mit demselben Pfad sind erlaubt (Regel 5); ein Test belegt, dass `artifact.register` das nicht ablehnt.
- **Punkt 2 (`managed`):** `object.create` mit dem Typ `artifact` scheitert mit `read-only`, weil `kind` Pflicht und verwaltet ist; `object.update` an `title`, `props.path` und `props.url` ebenso; `description` und `variants` gehen. `object.delete` löscht ein Artefakt samt seinen Verknüpfungen.
- **Punkt 3 (`internal`):** Drei Tests: ohne Erlaubnis abgelehnt; in einem `batch` ohne Erlaubnis abgelehnt, und nichts ist geschehen; über das Protokoll (`session.execute` und `session.preview` am Dienst) abgelehnt wie ein unbekannter Befehl. Mit Erlaubnis läuft er, auch gemischt mit `link.create` in einem `batch` als ein Undo-Schritt.
- **Punkt 4 (Nachtragungen):** der Eigenschaftstest aus `05-teststrategie.md`, Abschnitt 3, über zufällige Folgen aus Befehlen, Undo, Redo und Nachtragungen. Dazu feste Fälle: aufnehmen, `artifact.updateFromDisk`, Undo gelingt und nimmt das Artefakt heraus, Redo legt es mit dem nachgetragenen Hash an; dasselbe mit `artifact.relink`; aufnehmen und verknüpfen in einem `batch`, Nachtragung, Undo nimmt beides zurück. Die Gesetze von v0.1a (bytegleich nach Undo, Zähler gehen nie zurück) gelten weiter, auch mit den neuen Befehlen.
- **Punkt 5 (Migration):** „Vorher“ ist der Stand von v0.1a, wie er im Hauptzweig liegt; hol ihn von dort, nicht aus deinem geänderten Stand. Ein Projekt mit Version 3 öffnet die Anwendung weiter nicht.
- **Punkt 6 (Schreibweise):** Die Reihenfolge der Schlüssel in `props` eines Artefakts ist alphabetisch wie überall (`hash`, `kind`, `members`, `path`, `size`, `url`); die Beispiele in `01-datenschema.md`, 7.9, sind die erwarteten Bytes.
- **Befund `resources.artifact-fields`:** Ein Test je Lage: Feld der Art fehlt; Feld einer anderen Art ist da; `path`, `hash`, `url` in falscher Form. Ein solches Artefakt lässt sich weiter löschen.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz und nennst die Dauern im Bericht. Die gebaute Anwendung öffnet danach ein Projekt aus v0.1a (Version 1) und stellt es um; ein Test an der gebauten Anwendung oder am Dienst belegt es.

## 7. Festlegungen seit dem Plan

- Die Architektur für Dateien ist am 28.12.2026 genau gefasst und zweimal gegengelesen (`docs/plan/v0.1b/architektur-pruefung.md`). Weicht dein Code davon ab, weil etwas nicht geht, hältst du an und meldest es; du baust nicht daran vorbei.
- Das Schema bekommt für „je Art genau ihre Felder“ kein neues Mittel: Die Befehle prüfen, und die Regel `resources.artifact-fields` meldet Zeilen von außen (`01-datenschema.md`, 7.9, Regel 1).
- Der Titel einer Datei ist ihr Dateiname. Das ist eine benannte Ausnahme davon, dass nichts Abgeleitetes gespeichert wird (`01-datenschema.md`, 7.9, Regel 2).
- Vollständige Listen in bestehenden Tests (`approved-names.test.ts`, `texts.test.ts`, `modules.test.ts` in `host`, die Liste der Fehlercodes in `command-properties.test.ts`) dürfen um den neuen Typ, die Beziehung, das Modul und die Befehle ergänzt werden, nur ergänzt (01.01.2027). Das Modul heißt in der Oberfläche „Resources“ (`docs/design.md`, 17, Zeile „Project settings, Modules“).
- Zahlen und Listen in bestehenden Tests, die aus den neuen Zeilen im Probeprojekt „Grenzfälle“ folgen, werden angepasst; `undo-bytes.test.ts` ändert bei Typen mit verwaltetem Titel die `description`; `projects.test.tsx` erwartet „always on“ zweimal (01.01.2027, L-82).
- Die Oberfläche bietet eine Beziehung mit Pflichtangabe an der Verknüpfung (bei `has-file` die Rolle) nicht zum Anlegen an, bis AP8 die Angabe mitgibt: kleine Änderung in `packages/ui`, allgemein aus dem Schema, mit Test; geht das nicht klein und allgemein, bleibt „Files“ in „Link to“ bis AP8 sichtbar (01.01.2027, L-82).
- Bestehende Tests, die Version 1 oder die Probe-Migration von 1 nach 2 fest nennen, beschreiben den alten Stand und dürfen an genau diesen Stellen geändert werden. Dein Bericht nennt jeden mit Datei und Zeile. Kein anderer bestehender Test wird geändert, gelöscht oder übersprungen.

## 8. Erlaubte neue Abhängigkeiten

Keine. Das neue Paket `@platform/module-resources` hängt nur von `@platform/core` und `@platform/extension-api` ab, in Tests zusätzlich von `@platform/testing`.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst, oder zwei Stellen der Dokumente widersprechen sich.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Das Einarbeiten der Nachtragungen lässt sich nicht bauen, ohne ein Gesetz von v0.1a zu brechen. Dann beschreibst du den Fall mit einem Test, der ihn zeigt, und baust den Rest fertig.
- Dir fehlt ein Text der Oberfläche, der weder in `docs/design.md` noch in Abschnitt 3, Punkt 7, steht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
