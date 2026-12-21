# Änderungen außerhalb der Stufen

Stand: 21.12.2026. Vom Nutzer am 21.12.2026 gewünscht (Entscheidung Nr. 73).

Der Nutzer will jederzeit in einer neuen Sitzung etwas an der Anwendung ändern oder ergänzen können, ohne dafür eine ganze Stufe der Roadmap zu planen. Diese Datei beschreibt den Ablauf einer solchen **Änderungs-Sitzung**. Die Anleitung für den Nutzer ist `SO-AENDERST-DU-ETWAS.md`, die Startnachricht `PROMPT-aenderung.txt`.

Es gelten alle Regeln aus `CLAUDE.md`. Diese Datei sagt nur, was bei einer Änderung anders ist als bei einer Stufe.

## 1. Wann eine Änderungs-Sitzung richtig ist

| Lage | Was geschieht |
| --- | --- |
| Keine Stufe wird gerade gebaut | Die Änderungs-Sitzung baut selbst, nach dieser Datei |
| Eine Stufe wird gerade gebaut (es gibt einen Zweig `stufe-…`, der noch nicht im Hauptzweig liegt, oder `docs/STATUS.md` nennt laufende Arbeitspakete) | Die Änderungs-Sitzung ändert keinen Code. Sie schreibt den Wunsch auf (Abschnitt 6) und der Nutzer gibt ihn der leitenden Sitzung. Grund: Zwei Sitzungen, die zugleich am selben Code bauen, erzeugen Konflikte und umgehen die Prüfungen der Stufe |
| Die Design-Runde läuft noch | Wie bei einer laufenden Stufe: nur aufschreiben |
| Der Wunsch ist eine Funktion, die die Roadmap für eine spätere Stufe vorsieht | Dem Nutzer sagen, in welcher Stufe sie kommt, und fragen: vorziehen, oder warten |

## 2. Größe der Änderung

Die Sitzung schätzt die Größe, bevor sie baut, und sagt sie dem Nutzer.

| Größe | Woran man sie erkennt | Wer baut |
| --- | --- | --- |
| Klein | Ein Paket, wenige Dateien, kein neuer Typ, kein neuer Befehl, keine Änderung am Dateiformat. Beispiele: ein Text, eine Spalte, ein Fehler | Die Sitzung selbst |
| Mittel | Ein neuer Befehl, ein neues Feld, eine neue Ansicht in einem bestehenden Modul; höchstens so viel wie ein Arbeitspaket | Ein Bau-Agent (`builder`) mit einem Auftrag in der Form aus `../vorlagen.md` |
| Groß | Ein neues Modul, mehrere Pakete, eine Änderung am Dateiformat mit Umrechnung alter Projekte, oder mehr als ein Arbeitspaket | Die Sitzung schreibt einen Plan `docs/plan/aenderung-<Datum>-<Name>.md` mit Arbeitspaketen und Abnahmepunkten, legt ihn dem Nutzer vor und arbeitet dann wie eine leitende Sitzung nach `../README.md` |

Geprüft wird in jedem Fall von einem Agenten, der den Code nicht geschrieben hat (`reviewer`), auch bei einer kleinen Änderung.

## 3. Ablauf

1. **Verstehen.** Die Sitzung sagt dem Nutzer in eigenen Worten zurück, was sie verstanden hat, und was die Änderung bedeutet: was er danach anders sieht, was sich an gespeicherten Projekten ändert, was sie mit Vorhandenem zu tun hat. Sie prüft den Wunsch gegen das Konzept-Dokument (widerspricht er einer Entscheidung, sagt sie es und fragt) und gegen `docs/architecture/`.
2. **Skizze.** Ändert sich etwas an der Oberfläche, sieht der Nutzer vorher eine einfache Skizze und sagt Ja. Das Aussehen kommt aus `docs/design.md` und `docs/design/tokens/`; fehlt ein Baustein, wird er aus den Regeln dort abgeleitet (`CLAUDE.md`, Abschnitt 3).
3. **Eintragen.** Vor dem Bau trägt die Sitzung die Änderung ins Konzept-Dokument ein: an der betroffenen Stelle und als neue Zeile in der Tabelle „Entscheidungen“. Ändert sich die Technik, zieht sie `docs/architecture/` nach.
4. **Bauen.** Auf einem Zweig `aenderung/<Datum>-<kurzer-Name>` vom Hauptzweig, mit einem Pull Request in den Hauptzweig. Eine Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt. Eine neue Funktion bekommt Tests nach `docs/architecture/05-teststrategie.md`; betrifft sie das Beispielprojekt, wird es mit erweitert.
5. **Prüfen.** `pnpm check` und `pnpm test` sauber; Prüf-Agent; eigene Nachprüfung der Sitzung; Läufe auf Linux, Mac und Windows auf dem Stand, der zusammengeführt wird.
6. **Zeigen.** Der Nutzer bekommt eine Testversion (`docs/testversionen.md`) und eine kurze Prüfliste in einfachen Schritten.
7. **Zusammenführen.** Erst nach dem Ja des Nutzers: `git checkout main`, `git merge --no-ff aenderung/<…>`, dann hochladen mit dem Befehl aus `CLAUDE.md`, Abschnitt 5.
8. **Festhalten.** In `docs/STATUS.md` unter „Änderungen außerhalb der Stufen“ eine Zeile: Datum, was geändert wurde, Entscheidungsnummer, Commit. Im Konzept-Dokument nichts weiter.

## 4. Was sich nie ändert, auch nicht für eine kleine Änderung

- Jede Änderung am Modell ist ein Befehl. Die Importgrenzen gelten. Keine Prüfung wird gelockert.
- Das Dateiformat: Würde eine ältere Fassung der Anwendung ein Projekt danach falsch lesen, steigt die Formatversion, und es gibt eine Umrechnung mit Probedateien (`CLAUDE.md`, Abschnitt 3, Regel 4). Das macht aus der Änderung mindestens eine mittlere.
- Der Nutzer wird gefragt, bevor etwas Verbindliches oder schwer Umkehrbares geschieht.

## 5. Wie eine neue Fassung auf die Rechner des Nutzers kommt

Entscheidung des Nutzers vom 21.12.2026 (Nr. 74): Bis nach der ersten Baustufe lädt der Nutzer jede neue Fassung von Hand bei GitHub herunter und installiert sie (`docs/testversionen.md`). Ob die Anwendung später selbst nach Updates sucht, wird nach v0.1a entschieden. Dafür müsste sie signiert sein; das kostet Geld (Apple-Entwicklerkonto, Zertifikat für Windows) und ist nicht freigegeben. Keine Sitzung baut vorher einen Update-Mechanismus ein.

Ein installiertes Update darf nie Projekte beschädigen: Die neue Fassung liest alte Projekte und rechnet sie um, nach einer Sicherungskopie (`docs/architecture/06-speicher.md`, Abschnitt 6). Eine ältere Fassung öffnet ein neueres Projekt nicht und sagt, warum.

## 6. Einen Wunsch nur aufschreiben

Wenn die Sitzung nicht selbst bauen darf (Abschnitt 1), legt sie eine Datei `docs/wuensche/<Datum>-<kurzer-Name>.md` an, auf einem Zweig `wunsch/<Datum>-<kurzer-Name>`, und lädt ihn hoch. Inhalt: der Wunsch im Wortlaut des Nutzers; was die Sitzung verstanden hat; was er für Konzept, Architektur und Dateiformat bedeutet; die geschätzte Größe; offene Fragen. Dem Nutzer gibt sie einen Satz zum Einfügen in die leitende Sitzung: „Bitte nimm den Wunsch aus dem Zweig wunsch/… auf.“ Die leitende Sitzung entscheidet mit dem Nutzer, ob er in die laufende Stufe kommt oder danach als Änderung gebaut wird.
