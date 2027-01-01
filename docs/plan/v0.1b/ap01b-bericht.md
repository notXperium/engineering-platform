# Bericht AP1b Fristen der Prüfläufe

| | |
| --- | --- |
| Zweig | `ap/v0.1b/01b-fristen` |
| Geprüfter Commit | `0597a99` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1b` bei `752c00b` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Beide Fristen haben den neuen Wert: 600 s und 90 Minuten. Offen sind die Punkte 3 und 4; sie liegen bei der Leitung. Eine Beobachtung dazu: Die Frist des Tests bricht einen hängenden Lauf nicht ab, sie meldet ihn nur nachträglich (Abschnitt 5).

| Frist | Alt | Größter Messwert | Neu | Luft heute | Geschätzt am Ende der Stufe |
| --- | --- | --- | --- | --- | --- |
| 1: Test der Prüfregeln (`tools/checks/check.test.ts`) | 180 s | 207,5 s (Mac, Lauf 53076919605, erster Versuch) | 600 s | das 2,9-Fache | rund 330 s, dann das 1,8-Fache |
| 2: Auftrag bei GitHub (`checks.yml`) | 40 min | 34,2 min (Mac, Lauf 53037357708) | 90 min | das 2,6-Fache | rund 58 bis 69 min, dann das 1,3- bis 1,6-Fache |

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Beleg | Stand |
| --- | --- | --- | --- |
| 1 | Neue Werte, begründet | Abschnitte 1 und 4. Kein neuer Test: Es ändern sich nur zwei Zahlen und ein Kommentar | erfüllt |
| 2 | `pnpm check` und `pnpm test` sauber | Abschnitt 3 | erfüllt |
| 3 | Prüf-Agent liest die Werte gegen die Messungen | – | offen, macht die Leitung |
| 4 | Voller Lauf bei GitHub grün auf drei Systemen | – | offen, startet die Leitung mit `voll` |

## 3. Prüfbefehle

Auf Commit `0597a99`, Rechner der Sitzung, andere Agenten arbeiteten daneben:

    $ pnpm check
    ok     types (test) (62.0 s)
    ok     lint (125.2 s)

    $ pnpm test
     Test Files  162 passed (162)
          Tests  5348 passed (5348)
       Duration  265.35s (tests 91%, import 4%, transform 3%, environment 2%)
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

| Befehl | Aufruf (UTC) | Wartezeit an der Sperre | Dauer ohne Warten | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm check` | 05:27:20 | – | 126 s | sauber |
| `pnpm test` | 05:29:26 | 288 s | 268 s | bestanden |

Die beiden Tests der Prüfregeln darin: „passes on the repository, also with everything that is allowed 119472ms“; „fails for every single broken rule 64082ms“.

## 4. Woher die Werte kommen

Ausgewertet sind alle Protokolle in `scratchpad/ci/`, auch die vom 31.12. vor `5a13696`. „Vorher“ sind die Läufe von AP1, „nachher“ die von AP2, AP5b und AP3. Mittelwerte:

| | Vorher | Nachher | Unterschied | Spanne über alle Läufe |
| --- | --- | --- | --- | --- |
| Test „passes on the repository …“, Mac | 134 s (5 Läufe) | 158 s (8) | +17 % | 88 bis 207 s |
| derselbe, Windows | 94 s (5) | 114 s (6) | +21 % | 81 bis 150 s |
| derselbe, Linux | 92 s (5) | 91 s (7) | 0 % | 81 bis 118 s |
| Auftrag ganz, Mac | 27,2 min (5) | 31,7 min (7, ohne den roten) | +4,5 min | 23,6 bis 34,1 min |
| Auftrag ganz, Windows | 22,3 min (5) | 29,0 min (6) | +6,7 min | 20,1 bis 33,1 min |
| Auftrag ganz, Linux | 20,0 min (5) | 23,0 min (7) | +3,0 min | 18,9 bis 24,9 min |

- **Die Tabelle im Auftrag beginnt mit dem schnellsten Mac-Lauf.** Die 88 s sind nicht typisch: Am selben Tag brauchte der Test auf dem Mac auch 126, 138, 150 und 170 s. Der Anstieg von 88 auf 155 s ist also zum größeren Teil Streuung der Rechner, nicht Wachstum.
- **Wachsen, vorsichtig geschätzt:** Die Läufe „nachher“ enthalten ein bis zwei Pakete mehr als die davor; gerechnet ist mit anderthalb, und der ganze Unterschied gilt als Wachstum. Das ergibt je Paket rund 15 s für den Test, 3 Minuten für den Mac-Auftrag und 4,5 Minuten für den Windows-Auftrag. Mal acht Pakete, auf den jeweils größten Messwert: 207 + 123 = 330 s; Mac 34 + 24 = 58 min; Windows 33 + 36 = 69 min. Das ist eher zu hoch: Der Code wuchs von `5a13696` bis `752c00b` nur um 5 % (90.584 auf 95.226 Zeilen).
- **Langsamer Rechner:** Der rote Mac-Auftrag endete nach 12 Minuten, seine ganze Dauer ist nicht gemessen. Sein Testlauf brauchte 565 s, der zweite Versuch 466 s bei 33,1 Minuten im Ganzen. Hochgerechnet hätte er rund 40 Minuten gebraucht, also die alte Zeitgrenze erreicht. Mit dem Wachsen dazu sind das rund 64 Minuten.
- **Preis der 90 Minuten:** Nur ein hängender Auftrag kostet mehr. Solange das Repository öffentlich ist, nichts; privat wären es auf dem Mac höchstens 5,58 statt 2,48 US-Dollar (0,062 je Minute).

## 5. Aufgefallen

1. **Frist 1 bricht nichts ab.** Beide Tests starten `pnpm check` mit `spawnSync`; das blockiert ihren Prozess. Probe mit Vitest 5.1.2 (nicht eingecheckt): Ein Test mit Frist 2 s, der 30 s blockiert, endet erst nach 30 s und gilt dann als gescheitert. So war es auch im roten Lauf (207 s bei Frist 180 s). Einen Lauf, der nie endet, beendet bei GitHub nur Frist 2; auf dem Rechner der Sitzung beendet ihn nichts von selbst. Der Kommentar im Test sagt das für GitHub. Vorschlag, nicht gebaut, weil außerhalb des Auftrags: `spawnSync` bekommt dieselbe Frist als `timeout`.
2. **Andere Abläufe:** `test-build.yml` hat eigene Zeitgrenzen: 25 Minuten für den Bau, je 5 für Entwurf und Aufräumen; `protected-files.yml` 5 Minuten. Keiner fährt `pnpm check`, `pnpm test` oder `pnpm test:app`, sie wachsen also nicht mit den Tests. Der Bau auf dem Mac dauerte laut `docs/testversionen.md` 4:16 Minuten; neuere Dauern habe ich nicht gemessen.
3. **Schneller ohne weniger Prüfung:** Einen sicheren einfachen Weg habe ich nicht gefunden. Am längsten dauert ESLint (`lint`). Ein Zwischenspeicher dafür ist bei Regeln, die Typen über Dateigrenzen lesen, nicht verlässlich. Denkbar wäre, dass der zweite Test die Typprüfung des ersten weiterverwendet (`tsc --incremental`); das ändert `pnpm check`, ist nicht gemessen und spart dort wenig, wo `lint` am längsten läuft.

## 6. Für die Leitung

- `docs/architecture/05-teststrategie.md`, Abschnitt 7, Regel 2: 90 statt 40 Minuten nachtragen.
- Am Pull Request das Etikett `regeln`.

## 7. Nicht geprüft

- Die neuen Werte bei GitHub: Der Zweig lief dort noch nicht.
- Dass `timeout-minutes: 90` einen hängenden Auftrag wirklich beendet.
- Das Wachsen ist eine Schätzung aus wenigen Läufen auf verschieden schnellen Rechnern.
- `pnpm test:app` (laut Auftrag nicht nötig).

## 8. Stand

- 05:27 UTC: beide Werte und der Kommentar, `0597a99`
- 05:38 UTC: `pnpm check` und `pnpm test` sauber auf `0597a99`; danach dieser Bericht
