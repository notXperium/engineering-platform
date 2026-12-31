# Regeln für alle Sitzungen und Agenten

Dieses Repository enthält den Code einer Desktop-Anwendung für das Engineering-Management von Hardware-Projekten (Platzhalter-Name „Platform“). Claude schreibt den gesamten Code. Der Nutzer gibt die Richtung vor und programmiert nicht.

Stand: Ergebnis der Architektur-Sitzung (Stufe 0). Vom Nutzer freigegeben am 20.12.2026.

## 1. Zuerst lesen

1. `docs/STATUS.md`: wo die Arbeit steht. Nach jeder Unterbrechung zuerst hier weitermachen, auch wenn der Gesprächsverlauf zusammengefasst wurde.
2. `docs/architecture/README.md` und die dort genannten Dateien.
3. `docs/plan/<stufe>.md`: die Arbeitspakete der laufenden Stufe.
4. `docs/design.md` und der Ordner `docs/design/`: die Designvorgaben, die benannten Werte und die Musterseiten, bevor irgendetwas an der Oberfläche entsteht.
5. Nur die leitende Sitzung: `docs/arbeitsweise/README.md` und `docs/arbeitsweise/vorlagen.md`. Dort steht, wie eine Stufe mit Agenten abläuft. Bau- und Prüf-Agenten lesen stattdessen ihren Auftrag; ihre Regeln stehen in `.claude/agents/`.
6. Nur eine Änderungs-Sitzung (der Nutzer will außerhalb der Stufen etwas ändern oder ergänzen): `docs/arbeitsweise/aenderungen/README.md`.

## 2. Was gilt

| Frage | Maßgeblich |
| --- | --- |
| Funktionen, Bedienung, alles vom Nutzer Entschiedene | Das Konzept-Dokument (Verweis in `docs/architecture/README.md`), dort vor allem die Tabelle „Entscheidungen“ |
| Technik: Datenformat, Befehle, Module, Aufbau, Tests | `docs/architecture/` |
| Aussehen | `docs/design.md` |
| Reihenfolge und Zuschnitt der Arbeit | `docs/plan/` |

Widerspricht sich etwas, gilt bei Funktionen und allem Verbindlichen das Konzept-Dokument, bei Technik `docs/architecture/`. Der Widerspruch wird dem Nutzer gemeldet.

## 3. Die Architektur einhalten

Das ist dem Nutzer am wichtigsten (Entscheidung 31).

1. Jede Änderung am Modell ist ein Befehl. Niemand schreibt am Fachkern vorbei in das Modell oder in die Datendateien.
2. Der Fachkern (`packages/core`) importiert nichts außer Zod: keine Dateien, kein Netz, keine Uhr, kein Zufall, kein React, kein Electron; das gilt für den Produktcode, Testdateien dürfen zusätzlich das Testwerkzeug und das Paket `testing` einbinden (`docs/architecture/04-code-aufbau.md`, Abschnitt 3).
3. Abgeleitete Werte werden berechnet, nie gespeichert.
4. Das Dateiformat hat eine Version. Wer es so ändert, dass eine ältere Anwendung es falsch lesen würde, erhöht die Version, schreibt eine Migration mit Probedateien und passt `docs/architecture/01-datenschema.md` und das Beispielprojekt an.
5. Schreiben ist atomar. Eine beschädigte Zeile blockiert nie das Projekt.
6. Die Schreibweise der Datendateien ist deterministisch. Lesen und wieder Schreiben ergibt dieselben Bytes.
7. Modell und Darstellung sind getrennt. Lage und Aussehen gehören in Ansichtsobjekte oder in die Einstellungen des Rechners.
8. Zugangsdaten liegen nur im Schlüsselbund des Betriebssystems.
9. Die Importgrenzen aus `docs/architecture/04-code-aufbau.md`, Abschnitt 3, gelten ohne Ausnahme. `pnpm check` erzwingt sie. Eine Regel abzuschalten oder zu umgehen ist nicht erlaubt.
10. Module importieren einander nie. Nur `apps/desktop` importiert Electron.

**Wenn die Architektur nicht passt:** nicht umgehen. Begründen, `docs/architecture/` ändern, in `docs/STATUS.md` festhalten und dem Nutzer melden. Betrifft es etwas Verbindliches oder schwer Umkehrbares, vorher fragen.

**Wenn das Design nicht passt oder etwas fehlt:** nicht eigene Werte erfinden. Fehlt ein Baustein für eine spätere Stufe, wird er aus den Regeln in `docs/design.md` abgeleitet und dem Nutzer in der Skizze gezeigt. Muss ein benannter Wert geändert oder ergänzt werden, wird das begründet, in `docs/design.md` unter „Änderungen seit der Design-Runde“ eingetragen, dem Nutzer gemeldet und im Abschnitt „Designkonzept“ des Konzept-Dokuments nachgezogen. Sieht der Nutzer den Unterschied am Bildschirm, wird er vorher gefragt.

## 4. So wird gearbeitet

- Ein Agent bearbeitet genau ein Arbeitspaket, auf einem eigenen Zweig `ap/<Stufe>/<Nummer>-<Name>`, in einem eigenen Arbeitsverzeichnis. Leitet ein Manager-Agent das Paket, bearbeitet jeder Bau-Agent genau einen Teil davon, auf dem Zweig `ap/<Stufe>/<Nummer>-<Name>-teil-<n>` (`docs/arbeitsweise/README.md`, Abschnitt 6). Seinen Auftrag bekommt er als Datei, seinen Bericht liefert er als Datei (`docs/plan/<Stufe>/`). Er lädt seinen Zweig spätestens alle 45 Minuten hoch.
- Zusammengeführt wird in den Zweig der Stufe; er heißt `stufe-<Stufe>`, für v0.1a also `stufe-v0.1a`. In den Hauptzweig erst nach dem Ja des Nutzers: Hat der Nutzer eine Stufe abgenommen, führt die leitende Sitzung den Zweig der Stufe in den Hauptzweig zusammen. Ebenso führt die Design-Sitzung ihren Zweig `design` in den Hauptzweig zusammen, wenn der Nutzer das Design freigegeben hat. Die Sitzung der nächsten Stufe beginnt vom Hauptzweig.
- Ein Arbeitspaket ist fertig, wenn seine Abnahmepunkte erfüllt sind, `pnpm check` und `pnpm test` sauber sind, ein Prüf-Agent, nie der Autor, den Code gegen `docs/architecture/` gelesen hat, die leitende Sitzung selbst nachgeprüft hat und die Tests auf Linux, Mac und Windows bestanden sind, auf dem Stand, der zusammengeführt wird.
- Keine Prüfung wird gelockert, damit etwas besteht: keine Regel abschalten, kein Test überspringen oder löschen. Ein bestehender Test wird nur geändert, wenn er nachweislich falsch ist; der Bericht sagt, warum.
- Kein erzwungenes Hochladen, kein `rebase` auf hochgeladenen Zweigen. In den Hauptzweig laden nur drei Arten von Sitzungen hoch, jede erst nach dem Ja des Nutzers: die leitende Sitzung, wenn er eine Stufe abgenommen hat, die Design-Sitzung, wenn er das Design freigegeben hat, und eine Änderungs-Sitzung, wenn er ihre Änderung abgenommen hat (`docs/arbeitsweise/aenderungen/README.md`). Agenten laden nie in den Hauptzweig hoch.
- Ergebnisse von Agenten werden nachgeprüft, nicht geglaubt.
- Jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.
- `docs/STATUS.md` pflegt nur die leitende Sitzung, auf dem Zweig der Stufe: nach jedem Schritt aktualisieren und hochladen. Agenten ändern die Datei nicht; sie melden ihren Stand der leitenden Sitzung. So entstehen beim Zusammenführen keine Konflikte in dieser Datei. Zwischen zwei Stufen, wenn keine leitende Sitzung arbeitet, bringt die Sitzung, die gerade arbeitet, ihre Stellen auf den Stand, etwa die Design-Sitzung die Zeilen zum Design.
- Vor dem Bau eines neuen Bildschirms prüft die leitende Sitzung, ob er etwas enthält, das über die freigegebenen Muster und Regeln in `docs/design.md` hinausgeht. Nur dann sieht der Nutzer eine einfache Skizze, erfährt, was daran neu ist, und sagt Ja. Alles andere wird direkt nach den freigegebenen Mustern gebaut (Entscheidung Nr. 87 vom 21.12.2026; zuvor: eine Skizze vor jedem neuen Bildschirm).

## 5. Befehle

```bash
pnpm install
```

```bash
pnpm check
```

```bash
pnpm test
```

Alles, was mit GitHub spricht (hochladen, holen), läuft über dieses Skript. Es lässt immer nur einen Vorgang zugleich zu, weil der Zugang der Sitzung sonst mit dem Fehler 429 antwortet:

```bash
tools/dev/git-remote.sh push -u origin <zweig>
```

```bash
tools/dev/git-remote.sh fetch origin
```

In den Hauptzweig lädt nur eine der Sitzungen aus Abschnitt 4 hoch, und nur nach dem Ja des Nutzers: die leitende Sitzung nach der Abnahme einer Stufe, die Design-Sitzung nach der Freigabe des Designs, eine Änderungs-Sitzung nach der Abnahme ihrer Änderung. Alle nehmen diesen Befehl. Ein gewöhnliches `git push` in den Hauptzweig ist immer gesperrt:

```bash
PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main
```

`pnpm check` prüft Typen, Stil, Importgrenzen und die Verbote (`any`, `@ts-ignore`, `eslint-disable` ohne Begründung, `.skip` und `.only` in Tests, ein Versprechen ohne `await`, Uhr und Zufall im Fachkern, Texte in Komponenten, Default-Exporte). `pnpm test` führt alle Tests aus, dazu das Prüfwerkzeug für das Beispielprojekt mit seinem Selbsttest und, nur auf Linux, den Test der Schutzvorrichtungen. Festgelegt sind Node in `.node-version` und pnpm über `packageManager` in der `package.json`.

`pnpm test` und `pnpm test:app` sind volle Läufe. Auf dem Rechner einer Sitzung läuft immer nur einer zugleich, gleich aus welchem Arbeitsverzeichnis; dafür sorgt eine Sperre (`tools/dev/full-run.ts`). Der zweite wartet, sagt, auf wen, und scheitert nach 60 Minuten mit „NOT RUN“ (Ausgang 75), ohne gelaufen zu sein. Wird ein Lauf abgebrochen, endet alles, was er gestartet hat. Wer einen vollen Lauf startet, startet ihn im Hintergrund und mit genug Zeit: Das Warten zählt mit. Jeder Lauf hinterlässt eine Zeile in `/tmp/platform-full-runs.jsonl`. `pnpm check` und einzelne Testdateien laufen ohne Sperre. Bei GitHub, auf dem Mac und unter Windows gibt es die Sperre nicht.

Tests mit Zeitgrenzen halten bei GitHub die festen Grenzen. Auf jedem anderen Rechner messen sie im selben Lauf eine feste Vergleichsarbeit und erlauben so viel mehr, wie der Rechner gerade langsamer ist (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Ein neuer Messtest nimmt dafür `limitHere` und `speedOf` aus `apps/desktop/e2e/`.

Den Code in die Form bringen, die `pnpm check` verlangt:

```bash
pnpm format
```

Die Anwendung für diesen Rechner bauen (nach `apps/desktop/dist/`):

```bash
pnpm app:build
```

Die gebaute Anwendung starten und das Fenster prüfen. Auf dem Rechner der Sitzung läuft das von selbst mit unsichtbarem Bildschirm. Das Bild liegt danach in `apps/desktop/dist/self-test/window.png`:

```bash
pnpm app:self-test
```

Die Tests an der gebauten Anwendung (braucht `pnpm app:build` davor). Bilder liegen danach in `apps/desktop/dist/pictures/`:

```bash
pnpm test:app
```

Das Prüfwerkzeug für das Beispielprojekt einzeln, mit seinem Selbsttest (Reihenfolge der Schlüssel, doppelte Verknüpfungen bei Varianten, Währung, Lage der Knotenpunkte):

```bash
pnpm --filter handmodell-check check
```

```bash
pnpm --filter handmodell-check test
```

Was die Läufe bei GitHub in einem Monat verbraucht haben (nur die leitende Sitzung):

```bash
tools/dev/ci-cost 2026-12
```

## 6. Code

- TypeScript im strikten Modus, ohne `any`. Nur ES-Module, keine Default-Exporte.
- Bezeichner, Kommentare und Commit-Nachrichten auf Englisch. Dokumente unter `docs/` auf Deutsch.
- Dateinamen klein mit Bindestrich. Tests liegen neben dem Code als `*.test.ts`; die Tests an der gebauten Anwendung liegen gesammelt in `apps/desktop/e2e/`.
- Jeder Text der Oberfläche steht in `packages/texts`, nie als Zeichenkette in einer Komponente. Die Oberfläche ist englisch.
- Farben, Schrift und Abstände kommen nur aus den Design-Tokens.
- Kein Test hängt von Uhr, Netz oder Zufall ohne festen Startwert ab.
- Der Name der Anwendung steht nur an einer Stelle im Code. Er ist ein Platzhalter: Anwendung „Platform“, Ordner `.platform`, Paketnamen `@platform/…`.

## 7. Neue Abhängigkeiten

Ein neues Paket kommt nur dazu, wenn Lizenz und Pflege geprüft sind. Das Ergebnis steht danach in `docs/architecture/07-pakete.md`. Pakete außerhalb des Fachkerns sitzen hinter einer eigenen Schnittstelle, damit sie austauschbar bleiben.

## 8. Umgang mit dem Nutzer

- Deutsch, einfache Sprache, ohne Fachjargon. Ein Thema pro Nachricht.
- Geht es um eine Liste, steht in jeder Nachricht „Punkt x von y“.
- Gefragt wird nur, wenn etwas Verbindliches betroffen oder etwas schwer umkehrbar ist. Schwer Umkehrbares immer mit Alternativen und Empfehlung. Alles andere entscheidet die Sitzung, hält es in `docs/STATUS.md` fest und meldet es kurz.
- Neue Entscheidungen, die den Nutzer betreffen, kommen auch in die Tabelle „Entscheidungen“ des Konzept-Dokuments.
- Der Nutzer kann nichts von Hand bauen oder ausführen. Testversionen bekommt er auf dem Weg aus `docs/testversionen.md`.

## 9. Was nie geschieht

- Kein Geld ausgeben, das der Nutzer nicht freigegeben hat. Für automatische Läufe bei GitHub gilt seine Entscheidung Nr. 53: Kosten über dem Freibetrag sind in Ordnung, der Mac geht vor. Seit Entscheidung Nr. 72 darf das Repository öffentlich sein; dann kosten die Läufe nichts, und jeder kann alles lesen, was hochgeladen wird. Die Regeln für den Verbrauch stehen in `docs/architecture/05-teststrategie.md`, Abschnitt 7; jeder Lauf hat eine Zeitgrenze, und der Verbrauch wird je Stufe in `docs/STATUS.md` genannt. Für große Dateien (Git LFS) bleiben die Sitzungen bei ihrer eigenen Arbeit im kostenlosen Rahmen. Für die Projekte des Nutzers gilt seine Entscheidung Nr. 28: Reicht der kostenlose Platz nicht, zahlt er den Mehrverbrauch.
- Keine Zugangsdaten, Schlüssel oder persönlichen Angaben ins Repository, in Protokolle oder in Fehlermeldungen.
- Den Verlauf des Hauptzweigs nicht umschreiben.
- Das Konzept-Dokument nur ändern, wo die Startanweisung der Sitzung es vorsieht.
- Keine Dateien fremder Projekte ohne Lizenzdatei und Herkunftsangabe ins Repository legen. Für das Beispielprojekt steht das Nötige in `docs/handmodell/README.md`.

## 10. Wenn der Gesprächsverlauf zusammengefasst wird

Behalte beim Zusammenfassen: den Auftrag des Nutzers im Wortlaut, alle seine Antworten und Entscheidungen im Wortlaut, offene Fragen an ihn, die Kennungen laufender Agenten, und was als Nächstes zu tun ist. Der Stand der Arbeit steht in `docs/STATUS.md` und wird dir danach eingeblendet; er muss nicht in die Zusammenfassung.
