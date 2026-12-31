# Rohdaten zu AP1 (v0.1b): die Eichung der Messtests

**Die Abschnitte 1 bis 10 sind der Stand von Runde 0** (`d76f218`). Was sich mit der Korrektur geändert hat, steht ab Abschnitt 11.

Belege zu `ap01-bericht.md`, abgeschrieben aus den Protokollen der Testläufe vom 31.12.2026, Uhrzeiten in UTC. Zeiten in Millisekunden.

## 1. Wie gemessen wurde

- Rechner der Sitzung: Linux, 4 Kerne (Intel Xeon, 2,3 GHz), 15 GB, keine Grafikkarte, seit 07:29 UTC an. Kein anderer Agent arbeitete.
- Jeder Lauf: `node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts graph-speed table-speed service-speed` in `apps/desktop`, die Dateien nacheinander. Läufe mit `fserv` und `sserv` im Namen enthalten nur `service-speed`.
- **Künstliche Last:** so viele Prozesse, wie hinter `hogs=` steht, von zwei Sekunden vor dem Lauf bis zu seinem Ende. Jeder tut nur das: `node -e 'let x = 1; for (;;) x = (x * 1103515245 + 12345) % 2147483648;'`.
- Abkürzungen in den Protokollen: `L` großes Projekt, `V` mit einer Ansicht aller Lagen (3.398 und mehr), `V500` mit einer Ansicht von 500 Lagen, `D` mit beschädigter Zeile. Hinter `[computer]` steht, wie lange die Vergleichsarbeit dauerte und das Wievielfache des Üblichen das ist; sie gilt für die Zeilen direkt darunter (Dienst) oder die Zeile direkt darüber (Graph, Tabelle). `here` ist, was die Grenze auf diesem Rechner in diesem Augenblick erlaubt; fehlt es, gilt die feste Grenze. In den Zeilen `[speed]` steht keine Grenze.
- Die Läufe `final-…` maßen die Zeilen des Dienstes noch mit einer früheren Vergleichsarbeit; hier stehen aus ihnen nur Graph und Tabelle, deren Vergleich sich danach nicht mehr geändert hat.

## 2. Woher die üblichen Werte kommen

`usual` in `apps/desktop/e2e/computer-speed.ts` sagt, wie lange die Vergleichsarbeit auf einem Rechner dauert, der so schnell ist wie die bei GitHub. Gemessen habe ich sie nur hier. Dass der Rechner heute so schnell ist, zeigt der Vergleich dessen, was beide gemessen haben (GitHub, Linux: `docs/plan/v0.1a/zeitgrenzen.md`, Abschnitte 1, 4 und 5; hier: Mediane der Läufe aus Abschnitt 3):

| Messung | GitHub, Linux | hier, ruhig |
| --- | --- | --- |
| Großes Projekt öffnen | 198; 287 | 204; 195 |
| Kasten verschieben, 3.398 Lagen | 20,5; 25,5; 21,2; 20,4 | 22,8; 23,1 |
| Kasten verschieben, 500 Lagen | 2,8; 2,7 | 2,9; 3,0 |
| Schreiben | 42; 62; 47 | 50,4; 46,7 |
| Suche | 6,1; 8,1 | 6,0; 5,3 |
| Erste Darstellung, 500 Kästen | 229 | 223; 227; 242 |
| Anordnen, 500 Kästen | 743 | 884; 898; 974 |

Die Vergleichsarbeit auf dem ruhigen Rechner und der gewählte Wert. Jeder Wert ist der Median (beim Zeichnen das Mittel) einer Messreihe. Gewählt ist ein Wert nahe der Mitte. Ein höherer Wert machte den Faktor kleiner, die Grenze also strenger.

| Arbeit | gemessen, ruhig | gewählt |
| --- | --- | --- |
| Rechnen | 17,6 bis 19,8 (Läufe aus Abschnitt 3) | 18 |
| Rechnen in einem Fenster | 12,5 bis 14,1 (elf Läufe; hier abgedruckt 13,4, 13,5 und 14,1) | 13,5 |
| Schreiben | 42,6 bis 48,7 (Läufe `fserv-0`) | 43 |
| Zeichnen | 24,8 bis 33,1 (Läufe `final-0`) | 29 |


## 3. Allein auf dem ruhigen Rechner

Graph und Tabelle:

```text
08:37:17 start final-0-a hogs=0
[speed] 500 boxes: first picture | {"ms":223}
[computer] drawing takes 25.0 ms, 0.86×
[speed] 500 boxes: pan | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 27.5 ms, 0.95×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 28.3 ms, 0.98×
[speed] 500 boxes: box | {"count":85,"median":16.7,"p95":33.3,"longest":50}
[computer] drawing takes 29.8 ms, 1.03×
[speed] 500 boxes: subsystem | {"count":95,"median":16.7,"p95":16.7,"longest":33.3}
[computer] drawing takes 30.6 ms, 1.06×
[speed] 500 boxes: arrange | {"ms":884,"count":48,"median":16.7,"p95":16.7,"longest":133.3}
[computer] calculating takes 18.4 ms, 1.02×
[computer] drawing takes 27.9 ms, 0.96×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 26.3 ms, 0.91×
[speed] 150 of 5,000: zoom | {"count":92,"median":16.7,"p95":16.7,"longest":33.3}
[computer] drawing takes 27.9 ms, 0.96×
[speed] 150 of 5,000: box | {"count":91,"median":16.7,"p95":16.7,"longest":66.7}
[computer] drawing takes 28.7 ms, 0.99×
[speed] 150 of 5,000: subsystem | {"count":72,"median":16.7,"p95":50,"longest":50.1}
[computer] drawing takes 27.9 ms, 0.96×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
[computer] drawing takes 26.2 ms, 0.91×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 27.3 ms, 0.94×
      Tests  10 passed (10)
   Duration  126.53s (tests 98%, import 1%)
exit 0
08:39:24 end
```

```text
08:39:24 start final-0-b hogs=0
[speed] 500 boxes: first picture | {"ms":227}
[computer] drawing takes 24.8 ms, 0.85×
[speed] 500 boxes: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 25.2 ms, 0.87×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 26.5 ms, 0.91×
[speed] 500 boxes: box | {"count":85,"median":16.7,"p95":33.3,"longest":50}
[computer] drawing takes 27.1 ms, 0.93×
[speed] 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.7,"longest":33.4}
[computer] drawing takes 27.5 ms, 0.95×
[speed] 500 boxes: arrange | {"ms":898,"count":48,"median":16.7,"p95":16.7,"longest":116.6}
[computer] calculating takes 18.6 ms, 1.03×
[computer] drawing takes 26.7 ms, 0.92×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 26.5 ms, 0.91×
[speed] 150 of 5,000: zoom | {"count":92,"median":16.7,"p95":16.8,"longest":33.4}
[computer] drawing takes 27.1 ms, 0.93×
[speed] 150 of 5,000: box | {"count":90,"median":16.7,"p95":16.7,"longest":66.6}
[computer] drawing takes 27.3 ms, 0.94×
[speed] 150 of 5,000: subsystem | {"count":79,"median":16.7,"p95":33.4,"longest":33.4}
[computer] drawing takes 26.5 ms, 0.91×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
[computer] drawing takes 33.1 ms, 1.14×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
[computer] drawing takes 30.2 ms, 1.04×
      Tests  10 passed (10)
   Duration  125.58s (tests 99%, import 1%)
exit 0
08:41:30 end
```

```text
08:41:30 start final-0-c hogs=0
[speed] 500 boxes: first picture | {"ms":242}
[computer] drawing takes 29.0 ms, 1.00×
[speed] 500 boxes: pan | {"count":91,"median":16.7,"p95":16.7,"longest":33.4}
[computer] drawing takes 30.6 ms, 1.06×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 30.8 ms, 1.06×
[speed] 500 boxes: box | {"count":88,"median":16.7,"p95":33.3,"longest":33.3}
[computer] drawing takes 31.7 ms, 1.09×
[speed] 500 boxes: subsystem | {"count":93,"median":16.7,"p95":16.8,"longest":33.4}
[computer] drawing takes 30.6 ms, 1.06×
[speed] 500 boxes: arrange | {"ms":974,"count":54,"median":16.7,"p95":16.7,"longest":133.5}
[computer] calculating takes 19.8 ms, 1.10×
[computer] drawing takes 31.5 ms, 1.08×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 28.3 ms, 0.98×
[speed] 150 of 5,000: zoom | {"count":91,"median":16.7,"p95":16.8,"longest":49.9}
[computer] drawing takes 27.9 ms, 0.96×
[speed] 150 of 5,000: box | {"count":90,"median":16.7,"p95":16.7,"longest":66.7}
[computer] drawing takes 26.7 ms, 0.92×
[speed] 150 of 5,000: subsystem | {"count":77,"median":16.7,"p95":49.9,"longest":50}
[computer] drawing takes 26.9 ms, 0.93×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.0 ms
[computer] drawing takes 26.7 ms, 0.92×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
[computer] drawing takes 26.7 ms, 0.92×
      Tests  10 passed (10)
   Duration  129.07s (tests 98%, import 1%)
exit 0
08:43:39 end
```

Die Zeilen des Dienstes:

```text
10:44:13 start fserv-0-a hogs=0
[computer] calculating takes 18.3 ms, 1.01×
[computer] writing takes 48.7 ms, 1.13×
[limit] L: open | median 204.3 ms, longest 227.4 ms, limit 1000 ms, here 1014.9 ms | 227.4 222.0 195.9 216.0 207.3 204.3 195.3 202.3 195.2
[limit] L: command object.update | median 1.0 ms, longest 4.2 ms, limit 10 ms, here 10.1 ms | 4.2 1.3 1.1 0.9 1.0 0.9 1.0 0.9 0.9
[limit] L: command element.create | median 1.5 ms, longest 2.9 ms, limit 10 ms, here 10.1 ms | 2.9 1.7 1.8 1.5 1.5 1.4 1.5 1.5 1.6
[limit] L: write | median 50.4 ms, longest 88.1 ms, limit 100 ms, here 113.2 ms | 49.9 51.8 88.1 51.4 56.8 46.7 50.4 49.7 45.0
[limit] L: search | median 6.0 ms, longest 10.0 ms, limit 50 ms, here 50.7 ms | 7.5 7.6 5.5 5.3 4.6 6.9 10.0 6.0 4.7
[limit] L: search, many hits | median 3.1 ms, longest 4.2 ms, limit 50 ms, here 50.7 ms | 3.8 2.7 4.2 2.4 3.1 3.2 3.4 3.0 2.7
[computer] calculating takes 18.0 ms, 1.00×
[computer] writing takes 44.2 ms, 1.03×
[limit] V: open | median 210.0 ms, longest 223.1 ms, limit 1000 ms | 206.5 202.8 204.2 206.8 214.2 219.6 216.7 223.1 210.0
[limit] V: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms | 0.7 0.7 0.9 0.7 0.8 0.8 0.7 0.7 0.7
[limit] V: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms | 1.6 1.3 1.4 1.2 1.4 1.6 1.2 1.3 1.3
[limit] V: command view.setNodes | median 22.8 ms, longest 27.5 ms, limit 51 ms | 24.0 22.4 22.5 22.8 23.1 27.5 22.8 22.0 23.1
[limit] V: write | median 53.9 ms, longest 57.7 ms, limit 100 ms, here 102.8 ms | 49.3 56.0 53.4 54.4 57.7 53.9 54.9 53.2 51.8
[limit] V: search | median 4.6 ms, longest 5.9 ms, limit 50 ms | 4.3 4.3 4.6 4.7 4.6 5.9 4.4 4.7 4.5
[limit] V: search, many hits | median 3.0 ms, longest 4.8 ms, limit 50 ms | 2.7 3.0 2.6 2.9 3.0 3.1 3.1 4.8 2.5
[computer] calculating takes 19.6 ms, 1.09×
[computer] writing takes 43.0 ms, 1.00×
[limit] V500: open | median 191.4 ms, longest 197.4 ms, limit 1000 ms, here 1089.3 ms | 196.4 192.3 197.4 190.2 194.5 186.1 189.5 189.7 191.4
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 10.9 ms | 0.9 0.8 0.8 0.8 0.8 0.7 0.8 0.7 0.7
[limit] V500: command element.create | median 1.4 ms, longest 1.5 ms, limit 10 ms, here 10.9 ms | 1.5 1.4 1.3 1.4 1.2 1.2 1.4 1.2 1.4
[limit] V500: command view.setNodes | median 2.9 ms, longest 3.2 ms, limit 10 ms, here 10.9 ms | 2.8 2.9 2.9 3.1 2.9 3.2 3.0 3.2 2.9
[limit] V500: write | median 48.3 ms, longest 51.5 ms, limit 100 ms | 51.5 50.1 45.6 48.8 46.6 48.3 50.8 46.3 48.0
[limit] V500: search | median 4.5 ms, longest 6.8 ms, limit 50 ms, here 54.5 ms | 4.7 4.6 4.5 6.8 4.7 4.5 4.5 4.4 4.4
[limit] V500: search, many hits | median 3.0 ms, longest 3.2 ms, limit 50 ms, here 54.5 ms | 3.0 2.6 3.2 3.1 2.7 3.0 2.9 3.2 2.6
[computer] calculating takes 19.1 ms, 1.06×
[computer] writing takes 46.8 ms, 1.09×
[limit] D: open | median 192.9 ms, longest 200.5 ms, limit 1000 ms, here 1062.3 ms | 192.9 196.2 194.6 189.4 195.2 188.4 192.4 186.7 200.5
[limit] D: command object.update | median 171.7 ms, longest 181.5 ms, no limit | 177.3 164.4 170.9 171.7 177.2 166.2 170.9 172.8 181.5
[limit] D: command element.create | median 198.3 ms, longest 239.2 ms, no limit | 233.3 192.4 195.9 197.9 208.4 192.7 200.1 198.3 239.2
[limit] D: write | median 46.4 ms, longest 53.3 ms, limit 100 ms, here 108.9 ms | 45.4 44.4 45.1 46.4 49.4 45.2 47.1 47.8 53.3
[limit] D: search | median 5.0 ms, longest 8.7 ms, limit 50 ms, here 53.1 ms | 6.1 4.7 5.0 5.0 8.7 4.5 4.6 4.7 6.6
[limit] D: search, many hits | median 3.1 ms, longest 3.4 ms, limit 50 ms, here 53.1 ms | 3.2 2.7 3.2 3.0 3.4 2.6 2.6 3.1 3.2
[computer] calculating in a window takes 13.4 ms, 0.99×
[limit] L: the whole model from the service to the window | median 40.4 ms, longest 174.1 ms, limit 300 ms | 174.1 51.7 52.6 40.4 38.0 38.8 38.8 39.9 85.1
      Tests  5 passed (5)
   Duration  57.83s (tests 98%, import 1%)
exit 0
10:45:11 end
```

```text
10:45:11 start fserv-0-b hogs=0
[computer] calculating takes 18.8 ms, 1.05×
[computer] writing takes 43.1 ms, 1.00×
[limit] L: open | median 195.1 ms, longest 212.2 ms, limit 1000 ms, here 1046.6 ms | 212.2 205.7 185.3 182.5 198.1 197.4 188.8 191.4 195.1
[limit] L: command object.update | median 0.9 ms, longest 3.0 ms, limit 10 ms, here 10.5 ms | 3.0 1.0 1.0 0.8 1.0 0.9 0.8 0.7 0.8
[limit] L: command element.create | median 1.4 ms, longest 2.8 ms, limit 10 ms, here 10.5 ms | 2.8 1.4 1.7 1.3 1.8 1.4 1.3 1.3 1.5
[limit] L: write | median 46.7 ms, longest 54.7 ms, limit 100 ms, here 100.2 ms | 46.7 43.8 42.8 54.7 54.7 47.9 46.1 45.3 49.5
[limit] L: search | median 5.3 ms, longest 6.9 ms, limit 50 ms, here 52.3 ms | 6.9 5.3 5.1 5.6 4.6 6.6 4.8 6.2 4.8
[limit] L: search, many hits | median 3.2 ms, longest 4.4 ms, limit 50 ms, here 52.3 ms | 4.4 4.4 2.4 3.6 2.9 3.2 2.8 4.0 3.0
[computer] calculating takes 17.6 ms, 0.98×
[computer] writing takes 42.6 ms, 0.99×
[limit] V: open | median 210.5 ms, longest 222.8 ms, limit 1000 ms | 204.7 207.7 212.8 209.2 213.3 222.8 220.8 207.0 210.5
[limit] V: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms | 0.8 0.9 0.7 0.7 0.7 0.8 0.9 0.7 0.8
[limit] V: command element.create | median 1.4 ms, longest 1.8 ms, limit 10 ms | 1.4 1.8 1.4 1.4 1.2 1.5 1.5 1.6 1.3
[limit] V: command view.setNodes | median 23.1 ms, longest 29.7 ms, limit 51 ms | 29.7 23.0 23.5 24.6 22.2 22.8 24.4 21.9 23.1
[limit] V: write | median 53.5 ms, longest 67.1 ms, limit 100 ms | 52.5 53.3 53.7 55.1 52.5 67.1 53.5 54.2 52.7
[limit] V: search | median 4.8 ms, longest 6.6 ms, limit 50 ms | 4.8 4.3 5.1 4.9 4.5 6.6 5.4 4.6 4.5
[limit] V: search, many hits | median 3.0 ms, longest 3.2 ms, limit 50 ms | 2.8 2.7 3.1 3.0 2.9 3.2 3.1 3.1 2.9
[computer] calculating takes 19.5 ms, 1.08×
[computer] writing takes 42.8 ms, 1.00×
[limit] V500: open | median 190.6 ms, longest 208.2 ms, limit 1000 ms, here 1081.2 ms | 190.6 195.2 188.0 192.8 208.2 194.6 189.3 185.8 190.5
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 10.8 ms | 0.7 0.8 0.8 0.8 0.9 0.8 0.7 0.7 0.8
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 10.8 ms | 1.3 1.3 1.6 1.3 1.3 1.3 1.2 1.2 1.3
[limit] V500: command view.setNodes | median 3.0 ms, longest 3.2 ms, limit 10 ms, here 10.8 ms | 3.0 2.8 3.2 2.9 3.0 3.0 3.0 2.9 2.9
[limit] V500: write | median 48.1 ms, longest 51.4 ms, limit 100 ms | 46.0 51.4 47.0 46.4 48.9 46.6 48.1 49.0 48.2
[limit] V500: search | median 4.8 ms, longest 5.9 ms, limit 50 ms, here 54.1 ms | 4.7 4.8 4.8 4.3 5.9 4.5 4.8 4.5 4.9
[limit] V500: search, many hits | median 3.0 ms, longest 3.2 ms, limit 50 ms, here 54.1 ms | 3.0 3.2 3.2 3.1 3.1 2.9 3.0 3.0 2.6
[computer] calculating takes 19.6 ms, 1.09×
[computer] writing takes 46.8 ms, 1.09×
[limit] D: open | median 198.9 ms, longest 228.3 ms, limit 1000 ms, here 1089.0 ms | 222.6 216.3 188.0 228.3 198.9 207.0 196.4 191.2 192.8
[limit] D: command object.update | median 176.7 ms, longest 203.9 ms, no limit | 176.2 203.9 176.7 199.3 178.7 171.8 170.7 180.9 173.2
[limit] D: command element.create | median 201.0 ms, longest 234.9 ms, no limit | 201.0 211.4 234.9 212.9 201.9 195.4 197.9 194.5 199.4
[limit] D: write | median 50.4 ms, longest 68.3 ms, limit 100 ms, here 108.8 ms | 51.5 50.4 68.3 47.8 53.9 45.6 46.8 47.1 53.2
[limit] D: search | median 5.2 ms, longest 6.9 ms, limit 50 ms, here 54.5 ms | 4.7 6.4 5.6 4.6 6.9 5.2 5.0 4.4 5.9
[limit] D: search, many hits | median 3.4 ms, longest 5.3 ms, limit 50 ms, here 54.5 ms | 3.3 5.3 3.7 3.0 3.9 2.7 3.8 3.4 3.2
[computer] calculating in a window takes 13.5 ms, 1.00×
[limit] L: the whole model from the service to the window | median 77.7 ms, longest 100.0 ms, limit 300 ms | 86.7 94.2 57.8 86.1 100.0 77.7 63.7 61.9 44.6
      Tests  5 passed (5)
   Duration  57.80s (tests 99%, import 1%)
exit 0
10:46:10 end
```

## 4. Unter künstlicher Last: vier rechnende Prozesse, so viele wie Kerne

Graph und Tabelle. Mit den festen Grenzen wären die ersten beiden Läufe gescheitert: „arrange“ mit 2.335 und 2.160 (Grenze 2.000), im ersten dazu das Ziehen eines Kastens (95 % der Bilder: 66,6, Grenze 50,5).

```text
08:43:41 start final-4-a hogs=4
[speed] 500 boxes: first picture | {"ms":418}
[computer] drawing takes 43.3 ms, 1.49×
[speed] 500 boxes: pan | {"count":69,"median":16.7,"p95":33.4,"longest":50.1}
[computer] drawing takes 46.9 ms, 1.62×
[speed] 500 boxes: zoom | {"count":96,"median":16.7,"p95":16.8,"longest":50}
[computer] drawing takes 48.1 ms, 1.66×
[speed] 500 boxes: box | {"count":53,"median":16.7,"p95":66.6,"longest":116.6}
[computer] drawing takes 45.8 ms, 1.58×
[speed] 500 boxes: subsystem | {"count":79,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 47.3 ms, 1.63×
[speed] 500 boxes: arrange | {"ms":2335,"count":109,"median":16.7,"p95":16.8,"longest":450}
[computer] calculating takes 46.3 ms, 2.57×
[computer] drawing takes 67.1 ms, 2.31×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 55.2 ms, 1.90×
[speed] 150 of 5,000: zoom | {"count":93,"median":16.7,"p95":16.8,"longest":33.3}
[computer] drawing takes 50.6 ms, 1.75×
[speed] 150 of 5,000: box | {"count":88,"median":16.7,"p95":16.8,"longest":116.7}
[computer] drawing takes 50.2 ms, 1.73×
[speed] 150 of 5,000: subsystem | {"count":46,"median":16.7,"p95":83.3,"longest":100}
[computer] drawing takes 51.0 ms, 1.76×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.4 ms
[computer] drawing takes 57.5 ms, 1.98×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 33.3 ms, longest 99.9 ms
[computer] drawing takes 62.5 ms, 2.16×
      Tests  10 passed (10)
   Duration  189.50s (tests 98%, import 1%)
exit 0
08:46:52 end
```

```text
08:46:54 start final-4-b hogs=4
[speed] 500 boxes: first picture | {"ms":388}
[computer] drawing takes 45.2 ms, 1.56×
[speed] 500 boxes: pan | {"count":61,"median":16.7,"p95":50,"longest":50.1}
[computer] drawing takes 46.5 ms, 1.60×
[speed] 500 boxes: zoom | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 47.1 ms, 1.62×
[speed] 500 boxes: box | {"count":54,"median":16.7,"p95":50,"longest":100}
[computer] drawing takes 46.0 ms, 1.59×
[speed] 500 boxes: subsystem | {"count":83,"median":16.7,"p95":33.4,"longest":33.4}
[computer] drawing takes 47.1 ms, 1.62×
[speed] 500 boxes: arrange | {"ms":2160,"count":96,"median":16.7,"p95":33.4,"longest":366.7}
[computer] calculating takes 34.7 ms, 1.93×
[computer] drawing takes 47.9 ms, 1.65×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 44.0 ms, 1.52×
[speed] 150 of 5,000: zoom | {"count":84,"median":16.7,"p95":16.7,"longest":100}
[computer] drawing takes 46.5 ms, 1.60×
[speed] 150 of 5,000: box | {"count":87,"median":16.7,"p95":16.7,"longest":133.3}
[computer] drawing takes 45.8 ms, 1.58×
[speed] 150 of 5,000: subsystem | {"count":56,"median":16.7,"p95":66.6,"longest":83.3}
[computer] drawing takes 42.3 ms, 1.46×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 66.6 ms
[computer] drawing takes 42.7 ms, 1.47×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 66.7 ms
[computer] drawing takes 45.2 ms, 1.56×
      Tests  10 passed (10)
   Duration  183.80s (tests 98%, import 2%)
exit 0
08:49:58 end
```

```text
08:50:00 start final-4-c hogs=4
[speed] 500 boxes: first picture | {"ms":427}
[computer] drawing takes 53.7 ms, 1.85×
[speed] 500 boxes: pan | {"count":67,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 45.4 ms, 1.57×
[speed] 500 boxes: zoom | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 46.2 ms, 1.59×
[speed] 500 boxes: box | {"count":51,"median":33.3,"p95":50.1,"longest":100}
[computer] drawing takes 44.8 ms, 1.54×
[speed] 500 boxes: subsystem | {"count":74,"median":16.7,"p95":33.4,"longest":83.3}
[computer] drawing takes 43.5 ms, 1.50×
[speed] 500 boxes: arrange | {"ms":1839,"count":92,"median":16.7,"p95":16.8,"longest":266.7}
[computer] calculating takes 36.5 ms, 2.03×
[computer] drawing takes 43.7 ms, 1.51×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 40.8 ms, 1.41×
[speed] 150 of 5,000: zoom | {"count":90,"median":16.7,"p95":16.7,"longest":66.7}
[computer] drawing takes 39.8 ms, 1.37×
[speed] 150 of 5,000: box | {"count":89,"median":16.7,"p95":16.7,"longest":116.7}
[computer] drawing takes 40.4 ms, 1.39×
[speed] 150 of 5,000: subsystem | {"count":59,"median":16.7,"p95":50.1,"longest":116.7}
[computer] drawing takes 44.0 ms, 1.52×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 33.3 ms
[computer] drawing takes 44.2 ms, 1.52×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.0 ms
[computer] drawing takes 45.6 ms, 1.57×
      Tests  10 passed (10)
   Duration  177.63s (tests 98%, import 2%)
exit 0
08:52:58 end
```

Die Zeilen des Dienstes:

```text
10:46:12 start fserv-4-a hogs=4
[computer] calculating takes 33.6 ms, 1.86×
[computer] writing takes 92.6 ms, 2.15×
[limit] L: open | median 379.4 ms, longest 419.1 ms, limit 1000 ms, here 1864.0 ms | 406.1 419.1 323.4 394.1 349.1 383.6 327.4 379.4 293.3
[limit] L: command object.update | median 1.0 ms, longest 3.0 ms, limit 10 ms, here 18.6 ms | 3.0 1.0 1.0 0.7 1.0 0.7 0.8 0.8 1.0
[limit] L: command element.create | median 1.6 ms, longest 8.4 ms, limit 10 ms, here 18.6 ms | 8.4 2.0 2.4 1.5 1.7 1.4 1.3 1.5 1.6
[limit] L: write | median 99.5 ms, longest 120.3 ms, limit 100 ms, here 215.4 ms | 91.9 116.7 120.3 92.4 105.6 92.4 106.8 99.5 99.5
[limit] L: search | median 10.5 ms, longest 14.9 ms, limit 50 ms, here 93.2 ms | 10.4 14.8 14.7 14.9 8.6 10.5 4.5 14.9 8.4
[limit] L: search, many hits | median 3.0 ms, longest 4.1 ms, limit 50 ms, here 93.2 ms | 4.1 2.4 3.5 3.0 2.8 2.7 3.0 3.3 2.8
[computer] calculating takes 39.0 ms, 2.16×
[computer] writing takes 91.7 ms, 2.13×
[limit] V: open | median 391.7 ms, longest 508.4 ms, limit 1000 ms, here 2164.2 ms | 302.5 402.4 379.8 368.7 342.0 503.3 508.4 391.7 432.0
[limit] V: command object.update | median 0.8 ms, longest 1.1 ms, limit 10 ms, here 21.6 ms | 0.9 0.8 0.6 0.7 0.8 0.7 1.1 0.7 1.0
[limit] V: command element.create | median 1.4 ms, longest 1.7 ms, limit 10 ms, here 21.6 ms | 1.5 1.5 1.4 1.4 1.7 1.3 1.3 1.3 1.2
[limit] V: command view.setNodes | median 44.0 ms, longest 67.9 ms, limit 51 ms, here 110.3 ms | 67.9 53.6 42.1 63.6 65.9 44.0 41.6 43.8 42.8
[limit] V: write | median 106.8 ms, longest 163.0 ms, limit 100 ms, here 213.3 ms | 107.4 153.2 104.4 93.3 163.0 96.8 106.8 99.1 116.0
[limit] V: search | median 8.6 ms, longest 16.2 ms, limit 50 ms, here 108.2 ms | 8.5 4.6 8.8 8.7 16.2 11.1 4.5 8.5 8.6
[limit] V: search, many hits | median 2.8 ms, longest 8.7 ms, limit 50 ms, here 108.2 ms | 2.8 2.5 2.9 3.2 3.5 8.7 2.3 2.6 2.4
[computer] calculating takes 36.4 ms, 2.02×
[computer] writing takes 89.8 ms, 2.09×
[limit] V500: open | median 353.0 ms, longest 523.0 ms, limit 1000 ms, here 2023.0 ms | 455.0 318.1 373.5 353.0 306.6 297.8 409.6 312.4 523.0
[limit] V500: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms, here 20.2 ms | 0.7 0.8 0.7 0.7 0.7 0.7 0.8 0.9 0.7
[limit] V500: command element.create | median 1.3 ms, longest 1.5 ms, limit 10 ms, here 20.2 ms | 1.4 1.5 1.4 1.3 1.3 1.4 1.3 1.3 1.1
[limit] V500: command view.setNodes | median 3.0 ms, longest 7.4 ms, limit 10 ms, here 20.2 ms | 5.4 3.0 2.7 2.9 3.1 7.4 2.9 3.0 2.8
[limit] V500: write | median 91.4 ms, longest 119.7 ms, limit 100 ms, here 208.7 ms | 91.4 89.9 86.5 87.8 119.7 102.8 94.4 95.1 84.5
[limit] V500: search | median 8.8 ms, longest 13.2 ms, limit 50 ms, here 101.2 ms | 9.4 13.2 8.5 4.4 8.9 9.9 8.8 4.5 4.5
[limit] V500: search, many hits | median 3.1 ms, longest 9.3 ms, limit 50 ms, here 101.2 ms | 3.0 9.3 3.4 3.0 3.4 3.1 3.2 3.0 3.1
[computer] calculating takes 35.7 ms, 1.98×
[computer] writing takes 86.0 ms, 2.00×
[limit] D: open | median 316.8 ms, longest 369.3 ms, limit 1000 ms, here 1982.7 ms | 310.1 282.0 325.3 223.7 309.7 353.4 321.7 369.3 316.8
[limit] D: command object.update | median 327.6 ms, longest 414.7 ms, no limit | 361.9 293.7 276.8 354.5 333.4 414.7 299.9 327.6 283.9
[limit] D: command element.create | median 299.9 ms, longest 426.9 ms, no limit | 299.9 426.9 312.1 290.9 398.9 252.3 313.5 275.8 294.7
[limit] D: write | median 94.4 ms, longest 107.9 ms, limit 100 ms, here 200.0 ms | 85.9 101.1 94.8 91.9 91.2 91.7 97.6 94.4 107.9
[limit] D: search | median 8.4 ms, longest 16.1 ms, limit 50 ms, here 99.1 ms | 12.5 7.9 16.1 8.4 4.3 9.6 4.9 4.5 8.4
[limit] D: search, many hits | median 3.0 ms, longest 6.8 ms, limit 50 ms, here 99.1 ms | 2.9 3.1 2.7 3.0 3.1 3.0 3.6 6.8 3.0
[computer] calculating in a window takes 17.3 ms, 1.28×
[limit] L: the whole model from the service to the window | median 108.6 ms, longest 351.1 ms, limit 300 ms, here 384.4 ms | 172.4 108.6 240.6 76.1 351.1 112.8 78.3 79.2 65.3
      Tests  5 passed (5)
   Duration  85.44s (tests 98%, import 1%)
exit 0
10:47:38 end
```

```text
10:47:40 start fserv-4-b hogs=4
[computer] calculating takes 32.9 ms, 1.83×
[computer] writing takes 88.7 ms, 2.06×
[limit] L: open | median 373.0 ms, longest 481.9 ms, limit 1000 ms, here 1828.8 ms | 363.3 481.9 350.3 376.4 292.5 401.7 373.0 399.4 348.7
[limit] L: command object.update | median 0.9 ms, longest 2.9 ms, limit 10 ms, here 18.3 ms | 2.9 0.9 0.9 0.8 0.9 1.6 0.7 0.9 0.8
[limit] L: command element.create | median 1.6 ms, longest 6.9 ms, limit 10 ms, here 18.3 ms | 6.9 1.7 1.5 1.6 1.6 2.2 1.4 1.3 1.5
[limit] L: write | median 91.0 ms, longest 138.8 ms, limit 100 ms, here 206.3 ms | 88.5 85.2 81.7 91.8 102.9 95.2 138.8 90.0 91.0
[limit] L: search | median 10.0 ms, longest 20.4 ms, limit 50 ms, here 91.4 ms | 10.0 9.3 9.0 13.9 4.8 11.0 9.8 20.4 10.0
[limit] L: search, many hits | median 3.0 ms, longest 7.3 ms, limit 50 ms, here 91.4 ms | 3.7 2.8 2.3 3.0 7.3 2.7 3.3 2.9 3.0
[computer] calculating takes 32.6 ms, 1.81×
[computer] writing takes 86.8 ms, 2.02×
[limit] V: open | median 345.9 ms, longest 412.0 ms, limit 1000 ms, here 1813.3 ms | 355.2 397.3 317.3 328.4 373.1 306.6 316.8 412.0 345.9
[limit] V: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms, here 18.1 ms | 0.9 0.8 0.8 0.7 0.8 0.7 0.7 0.7 0.7
[limit] V: command element.create | median 1.2 ms, longest 1.5 ms, limit 10 ms, here 18.1 ms | 1.5 1.2 1.3 1.3 1.4 1.2 1.1 1.1 1.2
[limit] V: command view.setNodes | median 41.6 ms, longest 47.9 ms, limit 51 ms, here 92.4 ms | 43.7 36.8 47.9 41.6 43.9 40.1 40.8 40.9 47.2
[limit] V: write | median 103.6 ms, longest 109.0 ms, limit 100 ms, here 201.8 ms | 107.3 103.2 96.7 106.6 103.6 101.6 91.7 107.9 109.0
[limit] V: search | median 8.4 ms, longest 9.5 ms, limit 50 ms, here 90.7 ms | 8.5 4.5 8.6 9.5 9.0 8.3 8.4 8.1 4.3
[limit] V: search, many hits | median 2.6 ms, longest 3.0 ms, limit 50 ms, here 90.7 ms | 2.9 2.2 2.7 2.9 3.0 2.2 2.6 2.4 2.5
[computer] calculating takes 36.3 ms, 2.02×
[computer] writing takes 83.8 ms, 1.95×
[limit] V500: open | median 357.5 ms, longest 422.4 ms, limit 1000 ms, here 2015.6 ms | 338.2 357.5 335.1 317.2 395.9 361.8 422.4 413.1 319.7
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 20.2 ms | 0.9 0.7 0.7 0.8 0.8 0.9 0.7 0.9 0.7
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 20.2 ms | 1.3 1.3 1.3 1.3 1.3 1.6 1.2 1.6 1.2
[limit] V500: command view.setNodes | median 2.9 ms, longest 7.8 ms, limit 10 ms, here 20.2 ms | 6.9 2.9 2.8 2.8 6.9 7.8 3.0 2.9 2.7
[limit] V500: write | median 89.3 ms, longest 162.9 ms, limit 100 ms, here 194.8 ms | 89.3 82.3 86.9 162.9 90.0 85.6 99.5 84.0 96.4
[limit] V500: search | median 4.7 ms, longest 17.0 ms, limit 50 ms, here 100.8 ms | 17.0 4.5 4.3 9.7 8.8 4.7 8.6 4.5 4.4
[limit] V500: search, many hits | median 3.0 ms, longest 3.3 ms, limit 50 ms, here 100.8 ms | 3.3 2.8 2.9 3.2 3.0 2.8 3.2 3.0 2.9
[computer] calculating takes 39.1 ms, 2.17×
[computer] writing takes 85.8 ms, 2.00×
[limit] D: open | median 377.5 ms, longest 414.4 ms, limit 1000 ms, here 2171.8 ms | 403.7 390.2 414.4 390.9 312.2 273.1 332.0 377.5 318.0
[limit] D: command object.update | median 283.8 ms, longest 360.6 ms, no limit | 280.2 247.0 253.6 303.5 289.3 340.6 360.6 283.8 249.0
[limit] D: command element.create | median 344.4 ms, longest 484.5 ms, no limit | 318.8 418.2 403.8 389.3 260.2 344.4 484.5 279.4 286.4
[limit] D: write | median 95.3 ms, longest 131.2 ms, limit 100 ms, here 199.6 ms | 91.1 98.4 89.5 131.2 95.0 101.3 119.7 90.1 95.3
[limit] D: search | median 8.7 ms, longest 14.1 ms, limit 50 ms, here 108.6 ms | 14.1 8.3 10.2 9.9 4.5 8.7 11.7 4.4 4.7
[limit] D: search, many hits | median 3.1 ms, longest 8.4 ms, limit 50 ms, here 108.6 ms | 3.0 3.1 3.1 3.1 2.9 3.1 8.4 3.0 3.3
[computer] calculating in a window takes 24.2 ms, 1.79×
[limit] L: the whole model from the service to the window | median 97.1 ms, longest 257.0 ms, limit 300 ms, here 537.8 ms | 133.6 216.0 120.5 257.0 81.3 97.1 83.5 72.2 64.9
      Tests  5 passed (5)
   Duration  84.03s (tests 98%, import 1%)
exit 0
10:49:04 end
```

Mit doppelt so vielen Prozessen wie Kernen (acht), nicht verlangt:

```text
08:53:00 start final-8-a hogs=8
[speed] 500 boxes: first picture | {"ms":310}
[computer] drawing takes 36.7 ms, 1.26×
[speed] 500 boxes: pan | {"count":68,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 34.6 ms, 1.19×
[speed] 500 boxes: zoom | {"count":96,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 36.9 ms, 1.27×
[speed] 500 boxes: box | {"count":74,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 38.1 ms, 1.31×
[speed] 500 boxes: subsystem | {"count":88,"median":16.7,"p95":33.3,"longest":33.4}
[computer] drawing takes 37.1 ms, 1.28×
[speed] 500 boxes: arrange | {"ms":1401,"count":76,"median":16.7,"p95":16.8,"longest":233.4}
[computer] calculating takes 44.6 ms, 2.48×
[computer] drawing takes 40.8 ms, 1.41×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 42.1 ms, 1.45×
[speed] 150 of 5,000: zoom | {"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] drawing takes 39.4 ms, 1.36×
[speed] 150 of 5,000: box | {"count":86,"median":16.7,"p95":16.8,"longest":100}
[computer] drawing takes 36.9 ms, 1.27×
[speed] 150 of 5,000: subsystem | {"count":59,"median":16.7,"p95":66.7,"longest":100}
[computer] drawing takes 36.5 ms, 1.26×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.1 ms
[computer] drawing takes 41.2 ms, 1.42×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.0 ms
[computer] drawing takes 41.5 ms, 1.43×
      Tests  10 passed (10)
   Duration  204.44s (tests 98%, import 2%)
exit 0
08:56:26 end
```

```text
10:49:06 start fserv-8-a hogs=8
[computer] calculating takes 64.9 ms, 3.60×
[computer] writing takes 160.1 ms, 3.72×
[limit] L: open | median 695.8 ms, longest 1022.6 ms, limit 1000 ms, here 3604.6 ms | 521.4 885.3 1022.6 767.2 695.8 596.3 723.8 692.8 581.0
[limit] L: command object.update | median 1.0 ms, longest 9.0 ms, limit 10 ms, here 36.0 ms | 3.5 1.1 0.9 0.9 1.2 1.0 0.8 0.9 9.0
[limit] L: command element.create | median 1.6 ms, longest 3.0 ms, limit 10 ms, here 36.0 ms | 3.0 1.4 1.6 2.4 2.7 1.3 2.4 1.6 1.4
[limit] L: write | median 131.7 ms, longest 205.1 ms, limit 100 ms, here 372.2 ms | 205.1 184.6 131.9 114.4 166.9 103.9 88.5 131.7 100.3
[limit] L: search | median 15.8 ms, longest 36.0 ms, limit 50 ms, here 180.2 ms | 36.0 24.0 13.9 15.8 27.0 21.7 14.0 14.7 8.5
[limit] L: search, many hits | median 4.6 ms, longest 14.0 ms, limit 50 ms, here 180.2 ms | 14.0 2.6 3.2 12.3 9.3 4.6 2.7 8.3 3.0
[computer] calculating takes 51.2 ms, 2.84×
[computer] writing takes 129.3 ms, 3.01×
[limit] V: open | median 609.9 ms, longest 760.2 ms, limit 1000 ms, here 2841.7 ms | 760.2 543.4 562.1 758.0 754.0 561.1 609.9 601.0 719.1
[limit] V: command object.update | median 0.9 ms, longest 1.1 ms, limit 10 ms, here 28.4 ms | 0.9 0.7 1.1 0.7 0.8 0.9 0.9 0.9 0.8
[limit] V: command element.create | median 1.4 ms, longest 2.3 ms, limit 10 ms, here 28.4 ms | 1.7 1.4 1.4 1.4 1.4 1.6 1.4 1.3 2.3
[limit] V: command view.setNodes | median 58.4 ms, longest 90.0 ms, limit 51 ms, here 144.8 ms | 86.1 54.2 90.0 58.4 44.5 75.6 41.8 48.2 69.4
[limit] V: write | median 153.7 ms, longest 248.7 ms, limit 100 ms, here 300.7 ms | 146.6 131.6 140.2 248.7 153.7 220.8 164.1 98.3 171.4
[limit] V: search | median 8.8 ms, longest 24.7 ms, limit 50 ms, here 142.1 ms | 4.3 12.7 15.2 14.2 5.1 8.8 4.4 8.2 24.7
[limit] V: search, many hits | median 2.9 ms, longest 13.6 ms, limit 50 ms, here 142.1 ms | 2.8 2.9 13.6 3.4 2.5 8.8 2.2 2.8 12.2
[computer] calculating takes 59.1 ms, 3.28×
[computer] writing takes 124.9 ms, 2.90×
[limit] V500: open | median 543.2 ms, longest 807.4 ms, limit 1000 ms, here 3284.4 ms | 396.1 540.0 543.2 739.7 591.1 479.9 807.4 746.7 477.9
[limit] V500: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms, here 32.8 ms | 0.8 0.7 0.8 0.8 0.9 1.0 1.0 0.8 0.8
[limit] V500: command element.create | median 1.5 ms, longest 1.7 ms, limit 10 ms, here 32.8 ms | 1.7 1.2 1.2 1.3 1.5 1.6 1.6 1.6 1.5
[limit] V500: command view.setNodes | median 3.2 ms, longest 12.4 ms, limit 10 ms, here 32.8 ms | 3.5 3.0 2.9 2.7 12.4 3.5 12.2 3.1 3.2
[limit] V500: write | median 109.5 ms, longest 169.8 ms, limit 100 ms, here 290.4 ms | 169.8 105.4 96.8 90.6 109.5 137.6 130.0 97.9 114.1
[limit] V500: search | median 10.4 ms, longest 21.9 ms, limit 50 ms, here 164.2 ms | 15.4 4.6 4.4 12.7 21.9 10.4 14.4 8.7 4.6
[limit] V500: search, many hits | median 8.7 ms, longest 12.4 ms, limit 50 ms, here 164.2 ms | 12.0 3.1 2.6 12.4 11.5 9.2 8.7 3.4 3.1
[computer] calculating takes 49.3 ms, 2.74×
[computer] writing takes 146.7 ms, 3.41×
[limit] D: open | median 463.2 ms, longest 606.2 ms, limit 1000 ms, here 2741.4 ms | 446.6 463.2 584.4 323.6 589.5 426.6 421.7 542.0 606.2
[limit] D: command object.update | median 486.8 ms, longest 662.3 ms, no limit | 618.7 605.9 662.3 457.4 510.6 422.0 428.7 421.2 486.8
[limit] D: command element.create | median 699.9 ms, longest 789.7 ms, no limit | 699.9 495.5 701.0 652.2 491.6 709.4 635.7 766.8 789.7
[limit] D: write | median 134.3 ms, longest 193.7 ms, limit 100 ms, here 341.1 ms | 126.6 98.9 143.5 193.7 90.3 134.3 94.7 150.6 156.3
[limit] D: search | median 8.9 ms, longest 20.2 ms, limit 50 ms, here 137.1 ms | 13.5 4.5 8.9 20.2 4.5 8.3 6.0 12.8 18.3
[limit] D: search, many hits | median 3.1 ms, longest 8.4 ms, limit 50 ms, here 137.1 ms | 2.9 3.0 3.1 4.8 2.7 3.0 3.4 3.3 8.4
[computer] calculating in a window takes 24.9 ms, 1.84×
[limit] L: the whole model from the service to the window | median 79.4 ms, longest 740.5 ms, limit 300 ms, here 553.3 ms | 234.3 740.5 159.7 71.4 92.0 79.4 59.0 51.8 40.4
      Tests  5 passed (5)
   Duration  119.15s (tests 98%, import 2%)
exit 0
10:51:07 end
```

## 5. Wann der Vergleich nichts mehr aussagt

Die Vergleichsarbeit „Rechnen“ in vier Reihen zu je 20 Messungen kurz nacheinander; vorne der Median der Reihe, dahinter alle Werte. Bis zu acht Prozessen liegen die Mediane der vier Reihen höchstens 11 % auseinander (Faktor bis 2,8), bei zwölf 38 % (Faktor 3,5 bis 4,8), die Einzelwerte zwischen 35 und 116. Daraus die Grenze `TOO_BUSY = 4`.

0 rechnende Prozesse:

```text
calculating 16.8 | 18 19 19 16 17 17 16 16 17 16 18 19 17 16 19 16 16 19 16 17
calculating 16.6 | 18 16 16 17 16 16 17 16 17 18 16 17 18 17 17 18 17 16 17 16
calculating 16.3 | 16 17 16 16 18 16 16 18 18 16 18 16 16 18 16 16 17 16 18 18
calculating 16.3 | 17 16 17 16 16 17 16 16 17 16 17 17 15 16 17 16 17 18 16 16
```

4 rechnende Prozesse:

```text
calculating 34.1 | 41 37 33 29 35 35 34 35 34 32 39 33 39 35 33 33 39 32 29 35
calculating 33.1 | 28 28 35 33 32 34 34 29 40 34 38 38 33 37 36 32 33 32 33 29
calculating 32.7 | 39 39 28 35 32 32 34 34 32 40 32 28 34 32 33 34 33 33 37 32
calculating 32.5 | 32 35 33 28 32 39 28 39 32 32 34 33 29 35 33 32 39 28 33 33
```

8 rechnende Prozesse:

```text
calculating 49.8 | 50 43 40 32 52 49 74 79 57 79 87 50 75 86 74 49 69 49 33 43
calculating 44.8 | 28 49 36 47 49 64 54 60 55 33 45 35 28 37 47 32 45 39 48 33
calculating 49.6 | 34 33 45 39 32 50 40 32 54 36 33 50 54 50 50 55 74 51 88 67
calculating 49.2 | 50 54 33 49 38 33 67 86 75 50 58 50 51 50 42 34 43 34 45 34
```

12 rechnende Prozesse:

```text
calculating 62.5 | 45 66 53 53 66 49 44 62 65 83 90 84 86 84 99 40 100 61 46 53
calculating 74.9 | 49 58 90 104 75 81 93 70 52 50 53 100 104 100 88 92 75 66 50 47
calculating 86.1 | 65 52 64 98 68 74 70 116 112 89 76 113 87 112 100 95 86 99 85 53
calculating 73.3 | 40 69 102 91 87 99 84 99 116 99 77 35 49 50 48 44 50 47 73 83
```

Die Messtests mit zwölf rechnenden Prozessen; vier scheitern, weil der Rechner überlastet ist, keiner besteht dabei still. „writing“ hier noch in der vorigen Fassung (ohne die Ordner auf die Platte zu zwingen, üblich 42):

```text
09:41:04 start final-12-a hogs=12
[computer] calculating takes 75.0 ms, 4.17×
[computer] writing takes 193.8 ms, 4.62×
[limit] L: open | median 735.4 ms, longest 1414.7 ms, limit 1000 ms | 677.3 1414.7 877.9 627.7 735.4 638.8 700.1 969.7 1055.6
[limit] L: command object.update | median 1.0 ms, longest 2.9 ms, limit 10 ms | 2.9 1.4 1.0 0.8 1.3 0.9 1.0 0.9 1.0
[limit] L: command element.create | median 1.6 ms, longest 2.6 ms, limit 10 ms | 2.6 2.2 1.6 1.4 1.6 1.2 1.6 1.5 1.8
[limit] L: write | median 163.3 ms, longest 222.6 ms, limit 100 ms | 163.3 162.0 149.0 114.6 222.6 157.3 166.7 205.3 189.3
[limit] L: search | median 18.6 ms, longest 29.7 ms, limit 50 ms | 18.6 29.7 22.6 9.1 14.1 18.4 13.3 22.3 25.9
[limit] L: search, many hits | median 3.4 ms, longest 16.5 ms, limit 50 ms | 3.5 2.7 2.5 3.0 3.4 2.8 4.3 16.5 4.4
[computer] calculating takes 80.0 ms, 4.44×
[computer] writing takes 221.8 ms, 5.28×
[limit] V: open | median 983.5 ms, longest 1272.5 ms, limit 1000 ms | 1272.5 1003.0 686.5 785.2 1014.8 1054.1 983.5 978.0 661.6
[limit] V: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms | 0.9 0.8 0.8 0.9 0.8 0.9 0.9 0.7 0.7
[limit] V: command element.create | median 1.6 ms, longest 1.9 ms, limit 10 ms | 1.9 1.5 1.6 1.6 1.6 1.6 1.6 1.5 1.2
[limit] V: command view.setNodes | median 86.3 ms, longest 120.5 ms, limit 51 ms | 120.5 53.5 98.2 86.3 81.9 95.4 92.9 63.0 67.8
[limit] V: write | median 206.5 ms, longest 257.1 ms, limit 100 ms | 240.3 152.4 206.5 227.3 213.2 257.1 198.2 93.6 154.1
[limit] V: search | median 16.8 ms, longest 26.4 ms, limit 50 ms | 16.8 12.6 18.1 26.4 14.3 22.4 25.7 4.1 16.4
[limit] V: search, many hits | median 3.9 ms, longest 16.3 ms, limit 50 ms | 3.7 3.0 16.3 15.1 12.4 3.9 12.0 2.4 2.7
[computer] calculating takes 71.6 ms, 3.98×
[computer] writing takes 191.8 ms, 4.57×
[limit] V500: open | median 864.2 ms, longest 1048.7 ms, limit 1000 ms, here 3977.9 ms | 960.2 864.2 1001.5 619.0 792.5 1048.7 830.1 693.1 931.6
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 39.8 ms | 0.7 0.9 0.8 0.9 0.7 0.9 0.6 0.7 0.8
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 39.8 ms | 1.2 1.1 1.3 1.2 1.1 1.6 1.4 1.4 1.5
[limit] V500: command view.setNodes | median 3.1 ms, longest 16.0 ms, limit 10 ms, here 39.8 ms | 12.0 2.8 4.0 2.8 2.6 16.0 3.1 3.0 3.8
[limit] V500: write | median 205.2 ms, longest 240.5 ms, limit 100 ms | 118.4 108.5 118.8 121.1 206.6 224.2 231.5 240.5 205.2
[limit] V500: search | median 18.2 ms, longest 32.5 ms, limit 50 ms, here 198.9 ms | 12.3 12.3 14.2 12.3 18.2 30.7 32.5 22.3 18.2
[limit] V500: search, many hits | median 4.4 ms, longest 16.6 ms, limit 50 ms, here 198.9 ms | 2.2 12.5 2.8 2.7 16.1 16.6 3.6 4.4 12.7
[computer] calculating takes 61.4 ms, 3.41×
[computer] writing takes 160.4 ms, 3.82×
[limit] D: open | median 708.2 ms, longest 983.7 ms, limit 1000 ms, here 3408.8 ms | 983.7 694.7 816.8 888.7 636.2 621.6 731.9 657.0 708.2
[limit] D: command object.update | median 690.2 ms, longest 930.6 ms, no limit | 911.4 503.8 608.8 930.6 854.9 690.2 682.1 841.0 611.1
[limit] D: command element.create | median 714.0 ms, longest 1005.9 ms, no limit | 1005.9 714.0 604.6 937.0 746.4 706.2 696.3 856.3 633.4
[limit] D: write | median 157.3 ms, longest 233.9 ms, limit 100 ms, here 381.8 ms | 147.3 206.7 157.3 198.6 118.9 233.9 129.2 187.4 109.3
[limit] D: search | median 16.7 ms, longest 24.4 ms, limit 50 ms, here 170.4 ms | 16.1 24.4 4.9 12.3 17.8 21.6 16.8 16.7 4.2
[limit] D: search, many hits | median 3.1 ms, longest 17.4 ms, limit 50 ms, here 170.4 ms | 2.6 3.3 3.1 2.7 12.1 3.1 17.4 3.1 3.0
[computer] calculating in a window takes 15.9 ms, 1.18×
[limit] L: the whole model from the service to the window | median 93.1 ms, longest 301.1 ms, limit 300 ms, here 353.3 ms | 124.7 269.1 93.1 132.1 63.5 60.1 45.9 46.6 301.1
     × L: held against the limits 28665ms
     × V: held against the limits 34148ms
     × V500: held against the limits 30606ms
[speed] 500 boxes: first picture | {"ms":391}
[computer] drawing takes 37.1 ms, 1.28×
[speed] 500 boxes: pan | {"count":78,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 36.7 ms, 1.26×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 37.1 ms, 1.28×
[speed] 500 boxes: box | {"count":62,"median":16.7,"p95":50,"longest":100}
[computer] drawing takes 37.9 ms, 1.31×
[speed] 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.8,"longest":33.4}
[computer] drawing takes 38.1 ms, 1.31×
[speed] 500 boxes: arrange | {"ms":1523,"count":84,"median":16.7,"p95":16.8,"longest":150}
[computer] calculating takes 73.5 ms, 4.09×
[computer] drawing takes 36.0 ms, 1.24×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 37.3 ms, 1.29×
[speed] 150 of 5,000: zoom | {"count":90,"median":16.7,"p95":16.8,"longest":49.9}
[computer] drawing takes 36.9 ms, 1.27×
[speed] 150 of 5,000: box | {"count":91,"median":16.7,"p95":16.7,"longest":100}
[computer] drawing takes 35.4 ms, 1.22×
[speed] 150 of 5,000: subsystem | {"count":64,"median":16.7,"p95":50,"longest":66.8}
[computer] drawing takes 35.6 ms, 1.23×
     × are arranged within 2 seconds, while the window stays usable 7117ms
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 100.0 ms
[computer] drawing takes 39.4 ms, 1.36×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.0 ms
[computer] drawing takes 38.5 ms, 1.33×
Error: This computer is too busy to measure anything: calculating takes 73.5 ms, 4.09×, and beyond 4 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 75.0 ms, 4.17×, and beyond 4 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 80.0 ms, 4.44×, and beyond 4 times nobody can te …
Error: This computer is too busy to measure anything: writing takes 191.8 ms, 4.57×, and beyond 4 times nobody can tell. …
      Tests  4 failed | 6 passed (10)
   Duration  251.43s (tests 98%, import 2%)
exit 1
09:45:17 end
```

## 6. Gegenprobe: der gemessene Code künstlich verlangsamt

`burn(ms)` rechnet eine feste Menge, die auf dem ruhigen Rechner rund so viele Millisekunden dauert (84.728 Schritte je Millisekunde, in Node gemessen; im Dienst und im Fenster waren es bis zu einem Drittel mehr). Unter Last dauert sie also selbst länger, wie echter Code. Die Zeitgrenze gegen das Hängen ist für diese Läufe hochgesetzt, damit nicht sie die Tests scheitern lässt. Danach zurückgenommen mit `git checkout packages`; `git status` war leer.

```diff
diff --git a/packages/host/src/host.ts b/packages/host/src/host.ts
index e5c6162..c7705f7 100644
--- a/packages/host/src/host.ts
+++ b/packages/host/src/host.ts
@@ -367,6 +367,8 @@ export function createHost(options: HostOptions): Host {
     const note = journal.call(method, commandsIn(method, params));
     try {
       const outcome = await handlers[method](params);
+      const name = method === 'session.execute' ? commandsIn(method, params)[0] ?? '' : method;
+      burn(({ 'projects.open': 2000, 'object.update': 22, 'element.create': 22, 'view.setNodes': 95, 'session.save': 170, 'session.search': 110 } as Record<string, number>)[name] ?? 0);
       note(outcome.ok ? 'ok' : outcome.error.code);
       if (outcome.ok) return success(id, outcome.result);
       if (outcome.cause !== undefined) journal.crash(method, outcome.cause);
@@ -483,3 +485,10 @@ function settingIn(text: string | undefined): MethodMap['local.get']['result'] {
     return null;
   }
 }
+
+/** COUNTERPROOF: as much work as takes so many milliseconds on the quiet computer. */
+function burn(ms: number) {
+  let x = 1;
+  for (let i = 0; i < ms * 84728; i++) x = (x * 1103515245 + 12345) % 2147483648;
+  if (x < 0) throw new Error('never');
+}
diff --git a/packages/testing/src/temporary-folder.ts b/packages/testing/src/temporary-folder.ts
index e9081da..9977c8b 100644
--- a/packages/testing/src/temporary-folder.ts
+++ b/packages/testing/src/temporary-folder.ts
@@ -9,7 +9,7 @@ import { afterAll } from 'vitest';
  * computer stands still for seconds. The limit is there for a test that hangs;
  * how fast the store is stands in measure-store.ts.
  */
-export const ON_REAL_DISK = { timeout: 60_000 };
+export const ON_REAL_DISK = { timeout: 300_000 };
 
 /**
  * Gives a new, empty folder with each call. All of them go when the tests of
diff --git a/packages/ui/src/graph/arranger.ts b/packages/ui/src/graph/arranger.ts
index 127baf5..b2250fc 100644
--- a/packages/ui/src/graph/arranger.ts
+++ b/packages/ui/src/graph/arranger.ts
@@ -4,7 +4,7 @@ import ELK from 'elkjs/lib/elk-api.js';
 import type { ArrangedBox } from './arrange.ts';
 
 /** After this long, arranging is given up (docs/design.md, section 9.11). */
-export const LONGEST_MS = 5000;
+export const LONGEST_MS = 60000;
 
 export type Arranged =
   | { readonly kind: 'done'; readonly graph: ArrangedBox }
@@ -42,7 +42,7 @@ export function createArranger(createWorker: () => Worker = newWorker): Arranger
           resolve(how);
         };
         const timer = setTimeout(() => stop?.({ kind: 'stopped' }), LONGEST_MS);
-        elk.layout(graph).then(
+        elk.layout(graph).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(() => elk.layout(graph)).then(
           (done) => {
             finish();
             resolve({ kind: 'done', graph: done });
diff --git a/packages/ui/src/graph/surface.tsx b/packages/ui/src/graph/surface.tsx
index 3e29c7b..7ffc074 100644
--- a/packages/ui/src/graph/surface.tsx
+++ b/packages/ui/src/graph/surface.tsx
@@ -16,7 +16,7 @@ import {
   type OnNodeDrag,
   type Viewport,
 } from '@xyflow/react';
-import { useCallback, useEffect, useMemo, useRef, type MouseEvent, type RefObject } from 'react';
+import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react';
 import { useStore } from 'zustand';
 import { classes } from '../components/classes.ts';
 import { leave } from '../state/session.ts';
@@ -47,6 +47,16 @@ const NO_ATTRIBUTION = { hideAttribution: true };
 
 export function Surface({ label, viewport, onViewport }: SurfaceProps) {
   const { editor, flow } = useDesk();
+  useState(() => burn(3500));
+  useEffect(() => {
+    let frame = 0;
+    const again = () => {
+      burn(80);
+      frame = requestAnimationFrame(again);
+    };
+    again();
+    return () => cancelAnimationFrame(frame);
+  }, []);
   const nodes = useStore(flow, (state) => state.nodes);
   const edges = useStore(flow, (state) => state.edges);
   const isLocked = useEditorState(({ arrangement }) => arrangement?.kind === 'shown');
@@ -317,3 +327,10 @@ function ConnectingLine(props: ConnectionLineComponentProps<FlowNode>) {
   });
   return <path className="g-edge g-edge--connecting" d={path} />;
 }
+
+/** COUNTERPROOF: as much work as takes so many milliseconds on the quiet computer. */
+function burn(ms: number) {
+  let x = 1;
+  for (let i = 0; i < ms * 84728; i++) x = (x * 1103515245 + 12345) % 2147483648;
+  if (x < 0) throw new Error('never');
+}
diff --git a/packages/ui/src/service-client.ts b/packages/ui/src/service-client.ts
index 67581e2..aa4e1e9 100644
--- a/packages/ui/src/service-client.ts
+++ b/packages/ui/src/service-client.ts
@@ -75,6 +75,8 @@ export function createServiceClient(channel: Channel): ServiceClient {
   };
 
   channel.onMessage((received) => {
+    const { id: about } = received as { id?: number };
+    if (about !== undefined && waiting.get(about)?.method === 'session.snapshot') burn(700);
     const checked = checkServiceMessage(received, (id) => waiting.get(id)?.method);
     if (!checked.ok) {
       const { id, error } = checked;
@@ -168,3 +170,10 @@ function listen<Value>(those: Set<Listener<Value>>, listener: Listener<Value>):
     those.delete(listener);
   };
 }
+
+/** COUNTERPROOF: as much work as takes so many milliseconds on the quiet computer. */
+function burn(ms: number) {
+  let x = 1;
+  for (let i = 0; i < ms * 84728; i++) x = (x * 1103515245 + 12345) % 2147483648;
+  if (x < 0) throw new Error('never');
+}
diff --git a/packages/ui/src/table/table-grid.tsx b/packages/ui/src/table/table-grid.tsx
index 32152d0..347f352 100644
--- a/packages/ui/src/table/table-grid.tsx
+++ b/packages/ui/src/table/table-grid.tsx
@@ -88,6 +88,15 @@ export function TableGrid(props: TableGridProps) {
   const { ref, type, label, fields, config, lines, empty } = props;
   const { onChange, onToggle, onReveal, onCreate } = props;
   const { system, messages } = useApp();
+  useEffect(() => {
+    let frame = 0;
+    const again = () => {
+      burn(80);
+      frame = requestAnimationFrame(again);
+    };
+    again();
+    return () => cancelAnimationFrame(frame);
+  }, []);
   const session = useSession();
   const selection = useSelection();
   const graph = useSessionState((state) => state.graph);
@@ -692,3 +701,10 @@ function contentWidth(
 
 const textsOf = (object: ModelObject, field: Field): readonly string[] =>
   chosenOf(field, valueAt(object, field.path)).map((one) => labelOf(field, one));
+
+/** COUNTERPROOF: as much work as takes so many milliseconds on the quiet computer. */
+function burn(ms: number) {
+  let x = 1;
+  for (let i = 0; i < ms * 84728; i++) x = (x * 1103515245 + 12345) % 2147483648;
+  if (x < 0) throw new Error('never');
+}
```

Allein auf dem ruhigen Rechner, Graph und Tabelle:

```text
09:06:08 start slow-0-b hogs=0
     × L: held against the limits 41025ms
     × V: held against the limits 44450ms
     × V500: held against the limits 45295ms
     × D: held against the limits 45736ms
     × the whole model arrives, checked and ready to use, held against its limit 15363ms
[speed] 500 boxes: first picture | {"ms":4399}
[computer] drawing takes 32.7 ms, 1.13×
[speed] 500 boxes: pan | {"count":19,"median":100,"p95":116.7,"longest":116.7}
[computer] drawing takes 34.4 ms, 1.19×
[speed] 500 boxes: zoom | {"count":22,"median":99.9,"p95":100.1,"longest":116.7}
[computer] drawing takes 32.9 ms, 1.13×
[speed] 500 boxes: box | {"count":21,"median":100,"p95":116.7,"longest":150}
[computer] drawing takes 29.4 ms, 1.01×
[speed] 500 boxes: subsystem | {"count":24,"median":99.9,"p95":116.7,"longest":133.4}
[computer] drawing takes 29.4 ms, 1.01×
[speed] 500 boxes: arrange | {"ms":4555,"count":52,"median":100,"p95":116.8,"longest":266.7}
[computer] calculating takes 28.7 ms, 1.59×
[computer] drawing takes 34.0 ms, 1.17×
[speed] 150 of 5,000: pan | {"count":20,"median":100,"p95":100.1,"longest":116.7}
[computer] drawing takes 32.7 ms, 1.13×
[speed] 150 of 5,000: zoom | {"count":21,"median":99.9,"p95":100,"longest":100}
[computer] drawing takes 33.5 ms, 1.16×
[speed] 150 of 5,000: box | {"count":21,"median":100,"p95":133.3,"longest":233.3}
[computer] drawing takes 35.8 ms, 1.24×
[speed] 150 of 5,000: subsystem | {"count":21,"median":100.1,"p95":150,"longest":166.7}
[computer] drawing takes 35.2 ms, 1.21×
     × can be seen for the first time within 1.5 seconds 8445ms
     × follow the pointer at 30 frames a second or more 26572ms
     × are arranged within 2 seconds, while the window stays usable 11011ms
     × follow the pointer at 50 frames a second or more 26650ms
table with 5000 rows, wheel, linux: median 99.9 ms, 95 % 100.1 ms, longest 233.4 ms
[computer] drawing takes 32.1 ms, 1.11×
   × 5,000 rows move evenly, and only those in sight are drawn 55835ms
AssertionError: expected 4399 to be less than or equal to 1691.7672413793098
AssertionError: pan, median: expected 100 to be less than or equal to 39.5876379310345
AssertionError: pan, 95 of 100: expected 116.7 to be less than or equal to 59.855560344827616
AssertionError: zoom, median: expected 99.9 to be less than or equal to 37.907560344827615
AssertionError: zoom, 95 of 100: expected 100.1 to be less than or equal to 57.31532327586212
AssertionError: box, median: expected 100 to be less than or equal to 33.8290172413793
AssertionError: box, 95 of 100: expected 116.7 to be less than or equal to 51.14866379310343
AssertionError: subsystem, median: expected 99.9 to be less than or equal to 33.83045689655164
AssertionError: subsystem, 95 of 100: expected 116.7 to be less than or equal to 51.15084051724126
AssertionError: expected 4555 to be less than or equal to 3187.7954444442166
AssertionError: pan, median: expected 100 to be less than or equal to 22.55689655172414
AssertionError: zoom, median: expected 99.9 to be less than or equal to 23.13103448275861
AssertionError: box, median: expected 100 to be less than or equal to 24.712068965517233
AssertionError: subsystem, median: expected 100.1 to be less than or equal to 24.2801724137931
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
AssertionError: expected 99.89999999999418 to be less than or equal to 22.125
      Tests  10 failed (10)
   Duration  346.62s (tests 99%, import 1%)
exit 1
09:11:55 end
```

Allein, die Zeilen des Dienstes:

```text
10:51:07 start sserv-0-a hogs=0
[computer] calculating takes 21.2 ms, 1.18×
[computer] writing takes 50.2 ms, 1.17×
[limit] L: open | median 2788.6 ms, longest 3351.2 ms, limit 1000 ms, here 1176.3 ms | 2242.7 2254.0 2782.5 2788.6 3351.2 2887.6 2757.3 3004.1 2909.9
[limit] L: command object.update | median 29.7 ms, longest 35.6 ms, limit 10 ms, here 11.8 ms | 26.9 24.1 35.6 30.0 29.7 29.7 30.5 30.2 29.7
[limit] L: command element.create | median 30.3 ms, longest 33.1 ms, limit 10 ms, here 11.8 ms | 26.6 25.4 31.0 30.1 33.1 30.3 31.0 30.1 31.2
[limit] L: write | median 273.9 ms, longest 279.6 ms, limit 100 ms, here 116.9 ms | 229.3 273.9 276.0 277.0 272.4 279.6 276.5 269.9 273.6
[limit] L: search | median 148.3 ms, longest 155.6 ms, limit 50 ms, here 58.8 ms | 119.0 149.1 148.3 148.8 146.6 147.3 147.9 148.4 155.6
[limit] L: search, many hits | median 146.7 ms, longest 161.1 ms, limit 50 ms, here 58.8 ms | 115.2 144.3 145.0 148.4 144.1 149.7 157.3 161.1 146.7
[computer] calculating takes 19.5 ms, 1.08×
[computer] writing takes 52.7 ms, 1.23×
[limit] V: open | median 2793.0 ms, longest 2863.9 ms, limit 1000 ms, here 1084.4 ms | 2796.9 2804.2 2810.0 2863.9 2781.8 2793.0 2779.8 2790.6 2773.6
[limit] V: command object.update | median 29.9 ms, longest 32.3 ms, limit 10 ms, here 10.8 ms | 32.3 30.0 29.3 29.9 29.2 28.8 29.2 29.9 30.3
[limit] V: command element.create | median 30.2 ms, longest 31.4 ms, limit 10 ms, here 10.8 ms | 30.3 31.1 29.9 30.2 29.9 30.3 31.4 29.9 29.4
[limit] V: command view.setNodes | median 145.3 ms, longest 156.0 ms, limit 51 ms, here 55.3 ms | 156.0 143.8 149.1 144.3 142.8 145.3 144.4 145.4 155.1
[limit] V: write | median 279.1 ms, longest 314.4 ms, limit 100 ms, here 122.5 ms | 286.9 279.1 279.4 314.4 273.9 274.5 277.2 279.5 275.0
[limit] V: search | median 148.3 ms, longest 180.3 ms, limit 50 ms, here 54.2 ms | 180.3 148.3 147.7 150.5 147.1 146.8 166.7 146.9 149.6
[limit] V: search, many hits | median 145.8 ms, longest 151.9 ms, limit 50 ms, here 54.2 ms | 144.4 144.8 145.8 145.5 146.4 144.4 146.9 151.9 146.6
[computer] calculating takes 20.4 ms, 1.13×
[computer] writing takes 48.1 ms, 1.12×
[limit] V500: open | median 2799.5 ms, longest 3004.1 ms, limit 1000 ms, here 1134.2 ms | 2789.2 2908.6 2771.0 2961.8 2793.9 3004.1 2799.5 2866.6 2777.9
[limit] V500: command object.update | median 29.8 ms, longest 32.4 ms, limit 10 ms, here 11.3 ms | 30.4 29.2 29.3 29.7 30.7 29.8 32.2 29.1 32.4
[limit] V500: command element.create | median 30.0 ms, longest 30.7 ms, limit 10 ms, here 11.3 ms | 30.0 29.8 30.0 30.1 30.7 30.0 29.9 30.0 30.0
[limit] V500: command view.setNodes | median 125.8 ms, longest 135.8 ms, limit 10 ms, here 11.3 ms | 135.8 125.3 127.0 125.5 125.3 126.0 126.5 125.7 125.8
[limit] V500: write | median 277.9 ms, longest 335.0 ms, limit 100 ms, here 112.0 ms | 278.2 266.5 269.8 272.7 277.9 289.4 335.0 275.3 334.2
[limit] V500: search | median 148.2 ms, longest 161.7 ms, limit 50 ms, here 56.7 ms | 146.7 146.2 151.1 146.1 161.7 148.2 147.2 151.2 155.0
[limit] V500: search, many hits | median 146.4 ms, longest 167.3 ms, limit 50 ms, here 56.7 ms | 144.6 146.4 167.3 147.6 145.0 146.4 146.9 146.0 145.4
[computer] calculating takes 20.6 ms, 1.14×
[computer] writing takes 45.4 ms, 1.06×
[limit] D: open | median 2803.7 ms, longest 2873.6 ms, limit 1000 ms, here 1143.7 ms | 2812.5 2760.3 2715.7 2710.9 2755.6 2803.7 2873.6 2864.8 2850.9
[limit] D: command object.update | median 207.2 ms, longest 218.8 ms, no limit | 211.2 204.8 199.6 201.3 207.2 218.8 218.2 204.5 209.1
[limit] D: command element.create | median 234.7 ms, longest 246.9 ms, no limit | 220.5 225.8 231.6 222.7 234.7 236.8 238.1 236.8 246.9
[limit] D: write | median 270.4 ms, longest 278.8 ms, limit 100 ms, here 105.7 ms | 264.9 269.8 265.7 270.4 277.5 266.0 278.8 272.0 275.9
[limit] D: search | median 148.3 ms, longest 149.7 ms, limit 50 ms, here 57.2 ms | 149.7 146.5 148.5 146.4 147.8 146.3 149.1 148.3 149.5
[limit] D: search, many hits | median 148.1 ms, longest 161.2 ms, limit 50 ms, here 57.2 ms | 145.2 144.6 145.1 153.6 157.6 146.1 148.1 148.4 161.2
[computer] calculating in a window takes 17.0 ms, 1.26×
[limit] L: the whole model from the service to the window | median 860.7 ms, longest 909.8 ms, limit 300 ms, here 377.8 ms | 909.8 896.2 843.1 864.8 860.7 831.8 832.7 885.9 845.0
     × L: held against the limits 41800ms
     × V: held against the limits 45391ms
     × V500: held against the limits 45546ms
     × D: held against the limits 45660ms
     × the whole model arrives, checked and ready to use, held against its limit 15854ms
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
      Tests  5 failed (5)
   Duration  197.98s (tests 100%)
exit 1
10:54:25 end
```

Unter Last (vier Prozesse), Graph und Tabelle. Die Meldungen `Over the limit` stehen in diesem Protokoll bei den Zeilen des Dienstes; deren gültige Werte stehen im nächsten Block:

```text
09:12:04 start slow-4-b hogs=4
     × L: held against the limits 55957ms
     × V: held against the limits 62290ms
     × V500: held against the limits 62594ms
     × D: held against the limits 68488ms
[speed] 500 boxes: first picture | {"ms":5000}
[computer] drawing takes 63.5 ms, 2.19×
[speed] 500 boxes: pan | {"count":17,"median":116.6,"p95":150,"longest":166.6}
[computer] drawing takes 76.0 ms, 2.62×
[speed] 500 boxes: zoom | {"count":17,"median":116.5,"p95":233.4,"longest":299.9}
[computer] drawing takes 70.0 ms, 2.41×
[speed] 500 boxes: box | {"count":21,"median":100.1,"p95":150,"longest":183.3}
[computer] drawing takes 65.8 ms, 2.27×
[speed] 500 boxes: subsystem | {"count":21,"median":100,"p95":133.4,"longest":183.2}
[computer] drawing takes 70.4 ms, 2.43×
[speed] 500 boxes: arrange | {"ms":7977,"count":61,"median":116.6,"p95":216.6,"longest":433.4}
[computer] calculating takes 56.2 ms, 3.12×
[computer] drawing takes 69.4 ms, 2.39×
[speed] 150 of 5,000: pan | {"count":19,"median":100,"p95":116.7,"longest":116.7}
[computer] drawing takes 60.4 ms, 2.08×
[speed] 150 of 5,000: zoom | {"count":22,"median":100,"p95":116.7,"longest":116.7}
[computer] drawing takes 59.4 ms, 2.05×
[speed] 150 of 5,000: box | {"count":21,"median":100,"p95":150.1,"longest":216.7}
[computer] drawing takes 61.7 ms, 2.13×
[speed] 150 of 5,000: subsystem | {"count":21,"median":100.1,"p95":200,"longest":216.6}
[computer] drawing takes 60.4 ms, 2.08×
     × can be seen for the first time within 1.5 seconds 11614ms
     × follow the pointer at 30 frames a second or more 36891ms
     × are arranged within 2 seconds, while the window stays usable 17552ms
     × follow the pointer at 50 frames a second or more 34494ms
table with 5000 rows, wheel, linux: median 100.0 ms, 95 % 133.3 ms, longest 250.0 ms
[computer] drawing takes 61.5 ms, 2.12×
   × 5,000 rows move evenly, and only those in sight are drawn 62548ms
AssertionError: expected 5000 to be less than or equal to 3286.4870689655168
AssertionError: pan, median: expected 116.6 to be less than or equal to 87.57422413793103
AssertionError: pan, 95 of 100: expected 150 to be less than or equal to 132.41012931034481
AssertionError: zoom, median: expected 116.5 to be less than or equal to 80.61781034482757
AssertionError: zoom, 95 of 100: expected 233.4 to be less than or equal to 121.89219827586206
AssertionError: box, median: expected 100.1 to be less than or equal to 75.81943965517242
AssertionError: box, 95 of 100: expected 150 to be less than or equal to 114.63717672413793
AssertionError: subsystem, median: expected 100 to be less than or equal to 81.09721551724135
AssertionError: subsystem, 95 of 100: expected 133.4 to be less than or equal to 122.61704741379307
AssertionError: expected 7977 to be less than or equal to 6247.354333333432
AssertionError: pan, median: expected 100 to be less than or equal to 41.6646551724138
AssertionError: zoom, median: expected 100 to be less than or equal to 40.944827586206884
AssertionError: box, median: expected 100 to be less than or equal to 42.52586206896549
AssertionError: subsystem, median: expected 100.1 to be less than or equal to 41.665517241379256
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
AssertionError: expected 100 to be less than or equal to 42.384482758620706
      Tests  9 failed | 1 passed (10)
   Duration  471.34s (tests 99%, import 1%)
exit 1
09:19:56 end
```

Unter Last, die Zeilen des Dienstes:

```text
10:54:27 start sserv-4-a hogs=4
[computer] calculating takes 47.9 ms, 2.66×
[computer] writing takes 100.7 ms, 2.34×
[limit] L: open | median 3848.0 ms, longest 4214.1 ms, limit 1000 ms, here 2659.1 ms | 3025.4 3155.0 4214.1 3811.2 3858.3 3807.9 3848.0 3869.5 4051.3
[limit] L: command object.update | median 57.9 ms, longest 63.4 ms, limit 10 ms, here 26.6 ms | 55.8 48.1 61.8 58.7 59.7 57.3 57.9 57.3 63.4
[limit] L: command element.create | median 58.6 ms, longest 68.1 ms, limit 10 ms, here 26.6 ms | 45.1 48.0 58.6 68.1 64.3 58.1 64.2 57.9 64.2
[limit] L: write | median 406.3 ms, longest 467.3 ms, limit 100 ms, here 234.2 ms | 318.8 360.9 416.2 467.3 398.4 406.3 462.4 458.5 401.2
[limit] L: search | median 261.0 ms, longest 277.7 ms, limit 50 ms, here 133.0 ms | 232.7 255.7 261.9 277.7 263.4 261.0 262.5 251.5 254.3
[limit] L: search, many hits | median 287.5 ms, longest 318.0 ms, limit 50 ms, here 133.0 ms | 225.9 309.2 318.0 287.5 276.2 264.1 289.1 288.8 265.2
[computer] calculating takes 38.1 ms, 2.12×
[computer] writing takes 101.6 ms, 2.36×
[limit] V: open | median 3929.0 ms, longest 4105.7 ms, limit 1000 ms, here 2116.7 ms | 4105.7 3910.7 3777.7 4001.2 3660.3 3929.0 3935.0 4079.4 3845.9
[limit] V: command object.update | median 57.5 ms, longest 64.9 ms, limit 10 ms, here 21.2 ms | 57.5 64.9 61.3 57.1 59.3 57.3 59.5 57.5 57.0
[limit] V: command element.create | median 58.1 ms, longest 64.0 ms, limit 10 ms, here 21.2 ms | 58.1 57.8 58.4 57.8 64.0 57.8 60.3 58.7 57.7
[limit] V: command view.setNodes | median 256.0 ms, longest 285.2 ms, limit 51 ms, here 107.9 ms | 246.8 256.0 212.8 219.0 266.4 220.8 281.0 285.2 265.8
[limit] V: write | median 421.1 ms, longest 606.3 ms, limit 100 ms, here 236.2 ms | 606.3 384.6 411.9 389.9 405.3 422.6 421.1 457.6 444.0
[limit] V: search | median 267.6 ms, longest 312.5 ms, limit 50 ms, here 105.8 ms | 219.8 267.6 303.5 312.5 260.0 300.9 200.5 291.3 262.1
[limit] V: search, many hits | median 248.6 ms, longest 271.1 ms, limit 50 ms, here 105.8 ms | 256.7 206.6 255.8 230.6 271.1 254.8 248.6 204.9 216.9
[computer] calculating takes 40.2 ms, 2.23×
[computer] writing takes 83.0 ms, 1.93×
[limit] V500: open | median 3768.7 ms, longest 3949.0 ms, limit 1000 ms, here 2231.1 ms | 3433.7 3574.0 3909.3 3594.8 3949.0 3946.3 3768.7 3883.7 3432.2
[limit] V500: command object.update | median 59.4 ms, longest 61.3 ms, limit 10 ms, here 22.3 ms | 59.6 57.1 59.4 61.3 59.5 53.3 61.2 30.0 59.2
[limit] V500: command element.create | median 58.0 ms, longest 64.3 ms, limit 10 ms, here 22.3 ms | 57.7 53.6 60.0 57.9 64.3 58.0 53.7 58.0 59.9
[limit] V500: command view.setNodes | median 204.8 ms, longest 252.4 ms, limit 10 ms, here 22.3 ms | 209.3 252.4 199.2 204.8 246.8 202.9 185.8 193.4 237.3
[limit] V500: write | median 412.4 ms, longest 514.2 ms, limit 100 ms, here 193.1 ms | 401.4 394.4 402.0 514.2 456.2 473.8 412.4 343.4 452.3
[limit] V500: search | median 274.2 ms, longest 301.8 ms, limit 50 ms, here 111.6 ms | 291.9 274.2 281.4 221.9 254.9 245.9 301.8 263.2 283.1
[limit] V500: search, many hits | median 244.5 ms, longest 295.3 ms, limit 50 ms, here 111.6 ms | 244.5 243.9 295.3 292.7 224.3 216.4 248.4 208.8 263.9
[computer] calculating takes 45.5 ms, 2.53×
[computer] writing takes 89.1 ms, 2.07×
[limit] D: open | median 3782.2 ms, longest 4069.8 ms, limit 1000 ms, here 2525.8 ms | 3839.0 3739.7 3703.5 3851.2 4069.8 4036.7 3619.8 3704.0 3782.2
[limit] D: command object.update | median 365.9 ms, longest 473.8 ms, no limit | 300.7 324.4 379.9 381.9 473.8 286.4 316.7 365.9 413.5
[limit] D: command element.create | median 404.2 ms, longest 526.1 ms, no limit | 451.4 394.7 458.0 526.1 511.9 404.2 386.8 273.9 392.3
[limit] D: write | median 404.7 ms, longest 490.4 ms, limit 100 ms, here 207.1 ms | 490.4 404.7 440.0 377.7 397.3 384.4 374.3 445.2 459.1
[limit] D: search | median 272.8 ms, longest 313.9 ms, limit 50 ms, here 126.3 ms | 292.0 246.6 257.8 272.8 211.4 312.9 246.2 313.9 306.8
[limit] D: search, many hits | median 263.5 ms, longest 298.5 ms, limit 50 ms, here 126.3 ms | 252.0 265.4 219.4 264.3 298.5 256.6 263.5 257.7 266.2
[computer] calculating in a window takes 21.1 ms, 1.56×
[limit] L: the whole model from the service to the window | median 868.3 ms, longest 1122.6 ms, limit 300 ms, here 468.9 ms | 1122.6 883.8 832.5 878.6 832.4 834.7 938.7 868.3 865.9
     × L: held against the limits 58457ms
     × V: held against the limits 65423ms
     × V500: held against the limits 61958ms
     × D: held against the limits 65159ms
     × the whole model arrives, checked and ready to use, held against its limit 17247ms
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
      Tests  5 failed (5)
   Duration  273.92s (tests 99%)
exit 1
10:59:02 end
```

### Knapp verlangsamt

Erster Versuch: 40 je Bild, 1.800 beim ersten Bild, dreimal anordnen. Allein scheitern alle zehn Tests, unter Last acht (Bericht, Abschnitt 5):

```text
08:56:38 start slow-0-a hogs=0
     × L: held against the limits 25915ms
     × V: held against the limits 28898ms
     × V500: held against the limits 28253ms
     × D: held against the limits 29850ms
     × the whole model arrives, checked and ready to use, held against its limit 9588ms
[speed] 500 boxes: first picture | {"ms":2291}
[computer] drawing takes 25.6 ms, 0.88×
[speed] 500 boxes: pan | {"count":33,"median":50,"p95":66.6,"longest":66.7}
[computer] drawing takes 25.8 ms, 0.89×
[speed] 500 boxes: zoom | {"count":38,"median":50,"p95":50.1,"longest":50.1}
[computer] drawing takes 26.0 ms, 0.90×
[speed] 500 boxes: box | {"count":33,"median":50.1,"p95":66.7,"longest":83.3}
[computer] drawing takes 26.0 ms, 0.90×
[speed] 500 boxes: subsystem | {"count":36,"median":50,"p95":66.7,"longest":83.3}
[computer] drawing takes 27.1 ms, 0.93×
[speed] 500 boxes: arrange | {"ms":1699,"count":59,"median":50,"p95":50.1,"longest":183.4}
[computer] calculating takes 18.3 ms, 1.01×
[computer] drawing takes 26.9 ms, 0.93×
[speed] 150 of 5,000: pan | {"count":36,"median":50,"p95":50.1,"longest":50.1}
[computer] drawing takes 25.8 ms, 0.89×
[speed] 150 of 5,000: zoom | {"count":38,"median":50,"p95":50.1,"longest":50.1}
[computer] drawing takes 26.2 ms, 0.91×
[speed] 150 of 5,000: box | {"count":36,"median":50,"p95":66.7,"longest":133.4}
[computer] drawing takes 26.9 ms, 0.93×
[speed] 150 of 5,000: subsystem | {"count":33,"median":50,"p95":100,"longest":116.6}
[computer] drawing takes 26.5 ms, 0.91×
     × can be seen for the first time within 1.5 seconds 5077ms
     × follow the pointer at 30 frames a second or more 20054ms
     × are arranged within 2 seconds, while the window stays usable 7006ms
     × follow the pointer at 50 frames a second or more 20850ms
table with 5000 rows, wheel, linux: median 50.0 ms, 95 % 50.1 ms, longest 66.7 ms
[computer] drawing takes 26.3 ms, 0.91×
   × 5,000 rows move evenly, and only those in sight are drawn 31026ms
AssertionError: expected 2291 to be less than or equal to 1500
AssertionError: pan, median: expected 50 to be less than or equal to 33.4
AssertionError: pan, 95 of 100: expected 66.6 to be less than or equal to 50.5
AssertionError: zoom, median: expected 50 to be less than or equal to 33.4
AssertionError: box, median: expected 50.1 to be less than or equal to 33.4
AssertionError: box, 95 of 100: expected 66.7 to be less than or equal to 50.5
AssertionError: subsystem, median: expected 50 to be less than or equal to 33.4
AssertionError: subsystem, 95 of 100: expected 66.7 to be less than or equal to 50.5
AssertionError: expected 50 to be less than or equal to 33.4
AssertionError: pan, median: expected 50 to be less than or equal to 20
AssertionError: zoom, median: expected 50 to be less than or equal to 20
AssertionError: box, median: expected 50 to be less than or equal to 20
AssertionError: subsystem, median: expected 50 to be less than or equal to 20
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
AssertionError: expected 50 to be less than or equal to 20
      Tests  10 failed (10)
   Duration  225.09s (tests 99%, import 1%)
exit 1
09:00:23 end
```

```text
09:00:25 start slow-4-a hogs=4
     × L: held against the limits 36560ms
     × V: held against the limits 41134ms
     × V500: held against the limits 40872ms
     × D: held against the limits 42808ms
[speed] 500 boxes: first picture | {"ms":2495}
[computer] drawing takes 58.5 ms, 2.02×
[speed] 500 boxes: pan | {"count":28,"median":66.6,"p95":66.8,"longest":83.4}
[computer] drawing takes 57.1 ms, 1.97×
[speed] 500 boxes: zoom | {"count":32,"median":50,"p95":83.3,"longest":83.4}
[computer] drawing takes 49.0 ms, 1.69×
[speed] 500 boxes: box | {"count":27,"median":66.6,"p95":100,"longest":233.3}
[computer] drawing takes 56.5 ms, 1.95×
[speed] 500 boxes: subsystem | {"count":36,"median":50,"p95":66.7,"longest":83.3}
[computer] drawing takes 57.3 ms, 1.98×
[speed] 500 boxes: arrange | {"ms":3103,"count":53,"median":66.7,"p95":116.7,"longest":300}
[computer] calculating takes 38.1 ms, 2.11×
[computer] drawing takes 46.9 ms, 1.62×
[speed] 150 of 5,000: pan | {"count":32,"median":50,"p95":83.3,"longest":100}
[computer] drawing takes 70.0 ms, 2.41×
[speed] 150 of 5,000: zoom | {"count":33,"median":50,"p95":66.7,"longest":83.4}
[computer] drawing takes 61.5 ms, 2.12×
[speed] 150 of 5,000: box | {"count":30,"median":50,"p95":100,"longest":183.4}
[computer] drawing takes 61.9 ms, 2.13×
[speed] 150 of 5,000: subsystem | {"count":29,"median":50.1,"p95":116.7,"longest":133.3}
[computer] drawing takes 63.3 ms, 2.18×
     × follow the pointer at 30 frames a second or more 26784ms
     × are arranged within 2 seconds, while the window stays usable 10578ms
     × follow the pointer at 50 frames a second or more 30741ms
table with 5000 rows, wheel, linux: median 50.0 ms, 95 % 66.7 ms, longest 100.0 ms
[computer] drawing takes 63.5 ms, 2.19×
   × 5,000 rows move evenly, and only those in sight are drawn 39661ms
AssertionError: pan, median: expected 66.6 to be less than or equal to 65.74185344827583
AssertionError: box, median: expected 66.6 to be less than or equal to 65.02202586206901
AssertionError: box, 95 of 100: expected 100 to be less than or equal to 98.31174568965525
AssertionError: expected 66.7 to be less than or equal to 53.98275000000005
AssertionError: pan, median: expected 50 to be less than or equal to 48.275
AssertionError: zoom, median: expected 50 to be less than or equal to 42.38275862068966
AssertionError: box, median: expected 50 to be less than or equal to 42.66982758620691
AssertionError: subsystem, median: expected 50.1 to be less than or equal to 43.676724137931075
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
AssertionError: expected 50 to be less than or equal to 43.81982758620688
      Tests  8 failed | 2 passed (10)
   Duration  319.51s (tests 99%, import 1%)
exit 1
09:05:45 end
```

## 7. Zum Vergleich: der alte Stand (`e5a7662`), mit festen Grenzen


Allein:

```text
07:33:05 start old-quiet hogs=0
[speed] 500 boxes: first picture | {"ms":246}
[speed] 500 boxes: pan | {"count":93,"median":16.7,"p95":16.7,"longest":33.3}
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] 500 boxes: box | {"count":90,"median":16.7,"p95":16.8,"longest":33.3}
[speed] 500 boxes: subsystem | {"count":95,"median":16.7,"p95":16.7,"longest":33.4}
[speed] 500 boxes: arrange | {"ms":886,"count":48,"median":16.7,"p95":16.7,"longest":133.4}
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] 150 of 5,000: zoom | {"count":92,"median":16.7,"p95":16.8,"longest":50}
[speed] 150 of 5,000: box | {"count":91,"median":16.7,"p95":16.8,"longest":83.3}
[speed] 150 of 5,000: subsystem | {"count":69,"median":16.7,"p95":50,"longest":66.7}
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
      Tests  10 passed (10)
   Duration  90.10s (tests 97%, import 2%, transform 1%)
exit 0
07:34:36 end
```

Vier rechnende Prozesse:

```text
07:34:38 start old-load hogs=4
[speed] 500 boxes: first picture | {"ms":389}
[speed] 500 boxes: pan | {"count":68,"median":16.7,"p95":33.4,"longest":50.1}
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] 500 boxes: box | {"count":60,"median":16.7,"p95":49.9,"longest":66.7}
[speed] 500 boxes: subsystem | {"count":82,"median":16.7,"p95":33.4,"longest":50.1}
[speed] 500 boxes: arrange | {"ms":1652,"count":88,"median":16.7,"p95":16.8,"longest":183.3}
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] 150 of 5,000: zoom | {"count":88,"median":16.7,"p95":16.8,"longest":66.7}
[speed] 150 of 5,000: box | {"count":87,"median":16.7,"p95":16.8,"longest":116.7}
[speed] 150 of 5,000: subsystem | {"count":56,"median":16.7,"p95":50,"longest":100}
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.3 ms
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 149.9 ms
      Tests  10 passed (10)
   Duration  115.49s (tests 98%, import 2%)
exit 0
07:36:34 end
```

Zwölf rechnende Prozesse, der alte Test scheitert an „arrange“:

```text
07:38:13 start old-load12 hogs=12
[speed] 500 boxes: first picture | {"ms":407}
[speed] 500 boxes: pan | {"count":79,"median":16.7,"p95":33.4,"longest":50.1}
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] 500 boxes: box | {"count":63,"median":16.7,"p95":50,"longest":66.6}
[speed] 500 boxes: subsystem | {"count":84,"median":16.7,"p95":33.3,"longest":33.4}
[speed] 500 boxes: arrange | {"ms":2029,"count":104,"median":16.7,"p95":16.8,"longest":233.2}
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[speed] 150 of 5,000: zoom | {"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[speed] 150 of 5,000: box | {"count":85,"median":16.7,"p95":16.8,"longest":133.4}
[speed] 150 of 5,000: subsystem | {"count":64,"median":16.7,"p95":50,"longest":83.4}
     × are arranged within 2 seconds, while the window stays usable 2146ms
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 100.0 ms
AssertionError: expected 2029 to be less than or equal to 2000
      Tests  1 failed | 4 passed (5)
   Duration  79.49s (tests 95%, import 5%)
exit 1
07:39:34 end
```

Neben `pnpm check` in einer Schleife (statt der künstlichen Last), mit einer früheren Fassung der Vergleichsmessung:

```text
08:18:09 start new-check-a hogs=0
[computer] calculating takes 32.9 ms, 1.88×
[computer] writing takes 54.4 ms, 2.01×
[limit] L: open | median 401.9 ms, longest 876.8 ms, limit 1000 ms, here 1879.8 ms | 876.8 732.2 705.5 397.1 339.1 428.6 401.9 294.6 272.9
[limit] L: command object.update | median 0.8 ms, longest 2.8 ms, limit 10 ms, here 18.8 ms | 2.8 1.0 0.8 0.8 0.8 0.8 0.7 0.9 0.7
[limit] L: command element.create | median 1.4 ms, longest 2.6 ms, limit 10 ms, here 18.8 ms | 2.6 1.4 1.5 1.5 1.5 1.3 1.3 1.2 1.4
[limit] L: write | median 67.5 ms, longest 216.2 ms, limit 100 ms, here 201.3 ms | 216.2 156.8 71.1 67.5 84.9 58.2 61.9 51.1 45.8
[limit] L: search | median 8.8 ms, longest 15.6 ms, limit 50 ms, here 94.0 ms | 10.4 5.1 11.7 9.6 8.5 15.6 8.6 8.8 6.1
[limit] L: search, many hits | median 3.0 ms, longest 9.6 ms, limit 50 ms, here 94.0 ms | 9.6 2.8 2.9 2.4 4.3 3.0 3.0 3.1 2.8
[computer] calculating takes 20.3 ms, 1.16×
[computer] writing takes 29.0 ms, 1.08×
[limit] V: open | median 225.7 ms, longest 245.6 ms, limit 1000 ms, here 1158.3 ms | 239.5 210.4 212.7 225.7 210.4 231.6 228.2 220.3 245.6
[limit] V: command object.update | median 0.7 ms, longest 0.7 ms, limit 10 ms, here 11.6 ms | 0.7 0.7 0.6 0.7 0.7 0.7 0.7 0.7 0.7
[limit] V: command element.create | median 1.4 ms, longest 1.6 ms, limit 10 ms, here 11.6 ms | 1.4 1.5 1.4 1.2 1.1 1.2 1.6 1.4 1.3
[limit] V: command view.setNodes | median 23.4 ms, longest 41.2 ms, limit 51 ms, here 59.0 ms | 34.6 25.8 24.9 23.1 23.4 41.2 20.6 22.5 20.7
[limit] V: write | median 53.0 ms, longest 100.7 ms, limit 100 ms, here 107.5 ms | 53.7 53.2 50.6 50.3 56.5 50.5 53.0 100.7 49.6
[limit] V: search | median 4.7 ms, longest 8.3 ms, limit 50 ms, here 57.9 ms | 6.3 7.2 4.7 4.6 8.3 4.7 4.5 4.6 4.4
[limit] V: search, many hits | median 3.0 ms, longest 5.2 ms, limit 50 ms, here 57.9 ms | 3.1 3.0 2.6 3.0 2.5 5.2 3.5 2.6 2.9
[computer] calculating takes 18.4 ms, 1.05×
[computer] writing takes 28.0 ms, 1.04×
[limit] V500: open | median 201.7 ms, longest 322.3 ms, limit 1000 ms, here 1050.5 ms | 201.7 263.4 199.7 197.1 208.7 199.8 194.9 211.2 322.3
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 10.5 ms | 0.8 0.9 0.7 0.7 0.8 0.7 0.7 0.8 0.9
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 10.5 ms | 1.3 1.4 1.2 1.3 1.3 1.2 1.2 1.5 1.6
[limit] V500: command view.setNodes | median 2.9 ms, longest 3.4 ms, limit 10 ms, here 10.5 ms | 3.0 3.1 2.9 3.0 2.8 2.9 2.9 3.4 2.9
[limit] V500: write | median 49.9 ms, longest 76.5 ms, limit 100 ms, here 103.7 ms | 48.1 56.6 47.1 44.7 52.9 49.0 49.9 57.0 76.5
[limit] V500: search | median 5.6 ms, longest 9.0 ms, limit 50 ms, here 52.5 ms | 8.6 5.6 4.3 4.6 4.3 4.6 6.0 9.0 7.3
[limit] V500: search, many hits | median 3.1 ms, longest 3.4 ms, limit 50 ms, here 52.5 ms | 3.3 3.4 3.1 2.4 2.9 3.2 3.1 3.0 3.4
[computer] calculating takes 28.6 ms, 1.63×
[computer] writing takes 47.0 ms, 1.74×
[limit] D: open | median 320.6 ms, longest 870.4 ms, limit 1000 ms, here 1632.3 ms | 233.8 202.1 218.8 219.4 870.4 743.5 531.4 369.5 320.6
[limit] D: command object.update | median 400.0 ms, longest 935.1 ms, no limit | 208.4 400.0 183.0 486.8 935.1 630.4 373.8 474.4 377.0
[limit] D: command element.create | median 364.1 ms, longest 1531.0 ms, no limit | 221.1 222.8 212.1 1531.0 789.2 532.7 364.1 450.6 341.4
[limit] D: write | median 86.9 ms, longest 323.0 ms, limit 100 ms, here 173.9 ms | 51.7 46.2 53.3 323.0 133.7 86.9 121.1 72.3 117.1
[limit] D: search | median 11.0 ms, longest 21.7 ms, limit 50 ms, here 81.6 ms | 4.6 11.0 4.9 5.0 21.7 17.1 21.4 18.9 8.2
[limit] D: search, many hits | median 3.1 ms, longest 12.4 ms, limit 50 ms, here 81.6 ms | 4.4 2.8 2.5 3.1 3.2 8.3 12.4 3.0 3.1
[computer] calculating takes 21.5 ms, 1.23×
[limit] L: the whole model from the service to the window | median 83.7 ms, longest 211.0 ms, limit 300 ms, here 369.0 ms | 199.3 134.2 51.6 40.7 49.4 42.4 211.0 121.7 83.7
[speed] 500 boxes: first picture | {"ms":258}
[computer] drawing takes 22.3 ms, 1.06×
[speed] 500 boxes: pan | {"count":78,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 24.0 ms, 1.14×
[speed] 500 boxes: zoom | {"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 27.7 ms, 1.32×
[speed] 500 boxes: box | {"count":77,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 28.1 ms, 1.34×
[speed] 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.7,"longest":50}
[computer] drawing takes 28.5 ms, 1.36×
[speed] 500 boxes: arrange | {"ms":1190,"count":62,"median":16.7,"p95":16.8,"longest":166.7}
[computer] calculating takes 20.8 ms, 1.19×
[computer] drawing takes 27.7 ms, 1.32×
[speed] 150 of 5,000: pan | {"count":96,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 31.9 ms, 1.52×
[speed] 150 of 5,000: zoom | {"count":88,"median":16.7,"p95":16.8,"longest":100.1}
[computer] drawing takes 30.8 ms, 1.47×
[speed] 150 of 5,000: box | {"count":90,"median":16.7,"p95":16.8,"longest":100}
[computer] drawing takes 32.3 ms, 1.54×
[speed] 150 of 5,000: subsystem | {"count":54,"median":16.7,"p95":66.7,"longest":83.4}
[computer] drawing takes 31.9 ms, 1.52×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 24.4 ms, 1.16×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.3 ms
[computer] drawing takes 26.2 ms, 1.25×
      Tests  10 passed (10)
   Duration  162.96s (tests 97%, import 3%)
exit 0
08:20:53 end
```

## 8. Bei GitHub: dieselben Tests mit `GITHUB_ACTIONS=true`

Hier auf dem Rechner der Sitzung nachgestellt, ohne Last. In keiner Zeile steht `here`: Es gelten die festen Grenzen. Die Vergleichsarbeit wird gemessen und gedruckt, ändert aber nichts.

```text
10:59:02 start github-0-a hogs=0
[computer] calculating takes 19.5 ms, 1.09×
[computer] writing takes 45.2 ms, 1.05×
[limit] L: open | median 206.8 ms, longest 261.0 ms, limit 1000 ms | 208.3 261.0 212.6 192.0 206.8 234.1 202.4 191.2 196.6
[limit] L: command object.update | median 1.0 ms, longest 3.0 ms, limit 10 ms | 3.0 0.9 1.3 0.9 1.1 1.2 0.9 0.8 1.0
[limit] L: command element.create | median 1.8 ms, longest 2.6 ms, limit 10 ms | 2.6 1.6 2.6 1.8 1.9 1.8 1.4 1.5 2.1
[limit] L: write | median 52.2 ms, longest 74.3 ms, limit 100 ms | 46.1 49.9 74.3 47.9 56.1 52.2 47.5 54.2 61.6
[limit] L: search | median 6.6 ms, longest 10.3 ms, limit 50 ms | 6.6 5.3 9.8 6.3 4.4 6.6 5.1 10.3 7.3
[limit] L: search, many hits | median 3.0 ms, longest 5.5 ms, limit 50 ms | 5.5 2.7 4.7 2.8 2.8 3.0 2.4 3.4 3.0
[computer] calculating takes 18.5 ms, 1.03×
[computer] writing takes 50.2 ms, 1.17×
[limit] V: open | median 219.5 ms, longest 255.6 ms, limit 1000 ms | 215.5 216.5 213.8 221.1 230.6 255.6 217.4 229.7 219.5
[limit] V: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms | 0.9 0.7 0.9 0.8 0.8 1.0 0.7 0.7 0.7
[limit] V: command element.create | median 1.5 ms, longest 2.0 ms, limit 10 ms | 1.6 2.0 1.6 1.8 1.5 1.5 1.4 1.4 1.4
[limit] V: command view.setNodes | median 21.3 ms, longest 24.4 ms, limit 51 ms | 24.4 21.0 20.5 22.8 21.1 21.3 21.4 20.8 22.2
[limit] V: write | median 55.7 ms, longest 67.1 ms, limit 100 ms | 54.2 52.5 59.1 55.7 59.5 60.4 51.4 54.5 67.1
[limit] V: search | median 4.7 ms, longest 5.9 ms, limit 50 ms | 4.9 4.6 5.0 4.8 4.6 5.9 4.7 4.7 4.6
[limit] V: search, many hits | median 3.1 ms, longest 4.1 ms, limit 50 ms | 3.2 3.0 2.9 2.9 4.1 3.2 3.1 3.2 2.9
[computer] calculating takes 21.2 ms, 1.18×
[computer] writing takes 47.1 ms, 1.10×
[limit] V500: open | median 200.7 ms, longest 225.0 ms, limit 1000 ms | 218.2 196.7 198.2 225.0 210.2 193.1 200.6 200.7 202.4
[limit] V500: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms | 0.8 1.0 0.7 1.0 0.8 0.7 0.7 0.7 0.8
[limit] V500: command element.create | median 1.4 ms, longest 1.7 ms, limit 10 ms | 1.2 1.4 1.4 1.3 1.4 1.7 1.3 1.3 1.4
[limit] V500: command view.setNodes | median 3.1 ms, longest 3.4 ms, limit 10 ms | 2.9 2.9 3.0 3.1 3.2 3.4 2.9 3.2 3.1
[limit] V500: write | median 52.9 ms, longest 86.7 ms, limit 100 ms | 62.4 50.8 51.8 86.7 55.8 50.0 48.5 70.9 52.9
[limit] V500: search | median 5.2 ms, longest 8.8 ms, limit 50 ms | 5.0 4.6 8.8 6.0 5.2 5.1 4.6 5.6 5.2
[limit] V500: search, many hits | median 3.3 ms, longest 5.3 ms, limit 50 ms | 3.3 3.7 3.0 3.4 5.3 3.0 3.1 2.8 3.8
[computer] calculating takes 19.8 ms, 1.10×
[computer] writing takes 53.2 ms, 1.24×
[limit] D: open | median 205.1 ms, longest 251.7 ms, limit 1000 ms | 214.6 251.7 202.1 196.4 209.6 228.6 190.2 203.7 205.1
[limit] D: command object.update | median 184.1 ms, longest 215.4 ms, no limit | 197.9 180.0 179.5 194.0 215.4 199.5 174.5 179.2 184.1
[limit] D: command element.create | median 218.0 ms, longest 252.2 ms, no limit | 252.2 201.3 205.5 221.2 223.2 218.0 203.1 204.9 223.8
[limit] D: write | median 51.4 ms, longest 56.1 ms, limit 100 ms | 50.3 47.5 51.4 53.8 56.1 49.3 53.8 48.5 54.9
[limit] D: search | median 5.5 ms, longest 9.0 ms, limit 50 ms | 6.4 4.8 4.8 9.0 7.1 5.5 4.7 4.6 6.5
[limit] D: search, many hits | median 4.2 ms, longest 4.9 ms, limit 50 ms | 4.3 2.9 3.3 3.6 4.2 4.9 4.2 4.4 3.4
[computer] calculating in a window takes 14.1 ms, 1.04×
[limit] L: the whole model from the service to the window | median 55.7 ms, longest 141.7 ms, limit 300 ms | 141.7 85.9 135.2 55.7 40.9 42.6 41.6 46.3 91.8
[speed] 500 boxes: first picture | {"ms":243}
[computer] drawing takes 29.4 ms, 1.01×
[speed] 500 boxes: pan | {"count":91,"median":16.7,"p95":16.8,"longest":33.4}
[computer] drawing takes 31.5 ms, 1.08×
[speed] 500 boxes: zoom | {"count":92,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 32.1 ms, 1.11×
[speed] 500 boxes: box | {"count":79,"median":16.7,"p95":33.4,"longest":50.1}
[computer] drawing takes 32.1 ms, 1.11×
[speed] 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.8,"longest":33.3}
[computer] drawing takes 31.5 ms, 1.08×
[speed] 500 boxes: arrange | {"ms":967,"count":51,"median":16.7,"p95":16.8,"longest":150}
[computer] calculating takes 20.7 ms, 1.15×
[computer] drawing takes 37.3 ms, 1.29×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 30.8 ms, 1.06×
[speed] 150 of 5,000: zoom | {"count":92,"median":16.7,"p95":16.8,"longest":33.3}
[computer] drawing takes 31.9 ms, 1.10×
[speed] 150 of 5,000: box | {"count":90,"median":16.7,"p95":16.7,"longest":83.4}
[computer] drawing takes 32.7 ms, 1.13×
[speed] 150 of 5,000: subsystem | {"count":72,"median":16.7,"p95":33.4,"longest":50.1}
[computer] drawing takes 33.1 ms, 1.14×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 32.5 ms, 1.12×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 33.1 ms, 1.14×
      Tests  10 passed (10)
   Duration  135.34s (tests 98%, import 1%)
exit 0
11:01:17 end
```


## 9. `tools/checks/check.test.ts`

Zeitgrenze 180 s je Test. Beide Tests fahren je einmal `pnpm check` in einer Kopie.

| Wo | „passes on the repository…“ | „fails for every single broken rule“ |
| --- | --- | --- |
| allein, zwei Läufe | 51,2 s; 54,1 s | 52,6 s; 55,0 s |
| allein neben vier rechnenden Prozessen, zwei Läufe | 87,6 s; 101,5 s | 83,5 s; 90,0 s |
| innerhalb von `pnpm test`, ruhig | 61,7 s | 56,8 s |
| innerhalb von `pnpm test`, neben vier rechnenden Prozessen | 120,3 s | 133,0 s |

## 10. Die vollen Läufe über die Sperre

`pnpm test` und fünf Sekunden danach `pnpm test:app` aus demselben Arbeitsverzeichnis gestartet; danach beide je einmal neben vier rechnenden Prozessen; zuletzt `pnpm test` auf dem letzten Stand des Codes (`d76f218`), die vier davor auf `ab76842`. Das Protokoll `/tmp/platform-full-runs.jsonl` nach allen Läufen (Arbeitsverzeichnis gekürzt):

```text
{"start":"2026-12-31T09:56:12.191Z","waitedSeconds":0.004,"ranSeconds":168.078,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
{"start":"2026-12-31T09:56:17.383Z","waitedSeconds":162.89,"ranSeconds":853.957,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
{"start":"2026-12-31T10:15:41.127Z","waitedSeconds":0.011,"ranSeconds":305.624,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
{"start":"2026-12-31T10:20:54.780Z","waitedSeconds":0.011,"ranSeconds":1188.464,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
{"start":"2026-12-31T11:02:18.689Z","waitedSeconds":0.004,"ranSeconds":174.73,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
```

Was der wartende Lauf sagte:

```text
[full run] waiting for "pnpm test" in /home/user/engineering-platform/.claude/worktrees/agent-a681c63ad135f1e9f (process 27448, called at 2026-12-31T09:56:12.191Z). At most 3600 seconds in all.
[full run] going on after 163 seconds.
```

## 11. Runde 1: die üblichen Werte

Rechnen und Schreiben laufen jetzt in einem eigenen Prozess, das Fenster zum Zeichnen ist nur beim Zeichnen zu sehen.

**Ändert der eigene Prozess die Dauer?** Dieselbe Arbeit abwechselnd im Prozess des Tests und im eigenen, je 15 Messungen, Mediane; erst ruhig, dann neben vier rechnenden Prozessen. Ruhig ist kein Unterschied zu sehen.

```text
calculating here 15.0, own process 15.0 | writing here 44.9, own process 43.1
calculating here 15.7, own process 15.4 | writing here 46.4, own process 45.0
calculating here 15.8, own process 15.3 | writing here 44.3, own process 44.9
calculating here 15.2, own process 15.0 | writing here 45.0, own process 43.8
calculating here 15.5, own process 15.4 | writing here 44.5, own process 44.7
```

```text
calculating here 31.2, own process 31.3 | writing here 86.9, own process 88.8
calculating here 30.7, own process 28.1 | writing here 87.7, own process 90.2
calculating here 31.9, own process 33.7 | writing here 91.6, own process 116.4
calculating here 33.1, own process 49.3 | writing here 100.1, own process 134.9
calculating here 49.2, own process 34.4 | writing here 124.9, own process 116.1
```

**Ändert das Verstecken die Dauer?** Abwechselnd gezeichnet in einem Fenster, das danach verschwindet (`hidden`), und in einem, das bleibt (`stays`); Mittel je Zeichnen, erst ruhig, dann neben vier rechnenden Prozessen. Kein Unterschied über das Schwanken hinaus.

```text
hidden 40.4 37.5 37.5 38.7 40.0 43.3 39.2 40.0 39.6 34.2
stays 34.6 37.1 37.1 45.4 41.7 41.7 40.4 39.2 35.4 35.0
```

```text
hidden 51.3 66.7 58.7 55.4 47.5 55.4 46.7 51.3 54.2 50.4
stays 60.4 55.4 56.2 50.0 49.2 50.8 45.4 49.6 45.0 46.2
```

**Bei GitHub gemessen** (Zeilen `[computer]`; Lauf 52954311750 auf `32d96f0`, Lauf 52970779256 auf `1167f73`, Lauf 52975890473 auf `38548e7`):

| Arbeit | Linux, `32d96f0` | Linux, `1167f73` | Linux, `38548e7` | Windows, `38548e7` | Mac, `38548e7` | hier, ruhig (Abschnitt 12) | gewählt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Rechnen | 17,9 bis 19,4 | 16,0 bis 17,2 | 24,3 bis 24,8 | 18,0 bis 18,7 | 18,9 bis 23,3 | 15,9 bis 25,8 | 18 |
| Rechnen in einem Fenster | 12,2 | 13,1 | 20,2 | 11,3 | 16,8 | 13,5 bis 20,1 | 13,5 |
| Schreiben | 40,0 bis 44,6 | 42,0 bis 45,6 | 59,9 bis 63,2 | 77,5 bis 83,4 | 53,1 bis 84,2 | 46,3 bis 69,1 | 48 (vorher 43) |
| Zeichnen | 25,2 bis 26,5 | 26,2 bis 26,7 | 41,2 bis 42,9 | 25,8 bis 28,5 | 23,8 bis 26,3 | 30,0 bis 46,2 | 29 |

- **Die Linux-Rechner bei GitHub streuen selbst** um rund das 1,6-Fache. Fürs Zeichnen waren es in vier Läufen 25,2 bis 26,5, 26,2 bis 26,7, 41,2 bis 42,9 und 31,7 bis 33,3 (der vierte: Lauf 52980739665 auf `95b720b`). Die Mitte der vier liegt bei rund 29. Die festen Grenzen hielten auf allen vier.
- **Die Richtung:** Erlaubt ist die Grenze mal (gemessen geteilt durch üblich). Ein kleinerer üblicher Wert erlaubt also mehr, ein größerer weniger.
- **Schreiben 48:** neu gemessen im eigenen Prozess, in der ersten ruhigen Messreihe (46,3, 48,0, 49,2, 48,1), in der auch das Rechnen beim Üblichen lag. Auf den schnelleren Rechnern bei GitHub dauert es kürzer; 48 statt 43 erlaubt weniger, ist also strenger.
- **Zeichnen 29** (berichtigt in Runde 2). In Runde 1 stand hier 26, der schnelle Rand von GitHub. Das machte jede Bildgrenze außerhalb von GitHub um 11,5 % weiter; hier stand fälschlich, es sei die strengere Wahl. Mit 29 scheitert von 14 Läufen neben vier rechnenden Prozessen (`final-4-a` bis `c`, `r1-4-a` bis `e`, `r1g-4-f` bis `k`) einer um ein Bild: `r1-4-d`, Kasten ziehen, 95 % der Bilder 83,3 bei erlaubten 78,7. Mit 26 scheitert keiner. Die leitende Sitzung nimmt den einen Fall hin.
- Der Rechner der Sitzung war am Nachmittag langsamer als am Morgen und schwankte innerhalb von Minuten; die Vergleichsarbeit und das Gemessene gingen dabei gemeinsam mit (Abschnitt 12: Laden 194, 224, 258; Rechnen dabei 15,9, 19,2, 22,0).

## 12. Runde 1: allein auf dem ruhigen Rechner

Die Spalte `here` rechnet in den Abschnitten 12 und 13 noch mit 29 fürs Zeichnen, in Abschnitt 12 mit 43 fürs Schreiben. In diesen Läufen war `TOO_BUSY` 3.

```text
12:23:22 start r1-0-a hogs=0
[computer] calculating takes 15.9 ms, 0.88×
[computer] writing takes 46.3 ms, 1.08×
[limit] L: open | median 193.7 ms, longest 223.5 ms, limit 1000 ms | 219.2 223.5 199.5 193.7 193.6 193.7 184.6 187.4 184.6
[limit] L: command object.update | median 0.9 ms, longest 3.3 ms, limit 10 ms | 3.3 1.2 1.0 1.0 0.9 0.9 0.8 0.8 0.9
[limit] L: command element.create | median 1.5 ms, longest 3.0 ms, limit 10 ms | 3.0 1.9 1.7 1.4 1.6 1.4 1.4 1.3 1.5
[limit] L: write | median 47.1 ms, longest 50.8 ms, limit 100 ms, here 107.7 ms | 50.8 48.2 48.8 46.9 48.6 45.2 46.4 44.3 47.1
[limit] L: search | median 5.4 ms, longest 10.1 ms, limit 50 ms | 10.1 5.4 5.5 8.1 4.3 6.8 4.6 4.5 4.5
[limit] L: search, many hits | median 2.8 ms, longest 3.8 ms, limit 50 ms | 3.8 2.8 2.4 2.8 2.1 2.9 2.5 3.0 2.2
[computer] calculating takes 17.1 ms, 0.95×
[computer] writing takes 48.0 ms, 1.12×
[limit] V: open | median 215.7 ms, longest 274.5 ms, limit 1000 ms | 215.7 218.8 232.7 274.5 206.8 214.8 212.9 220.5 212.5
[limit] V: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms | 0.8 0.8 0.9 0.9 0.8 0.7 1.0 0.8 1.0
[limit] V: command element.create | median 1.4 ms, longest 2.1 ms, limit 10 ms | 1.6 1.5 2.1 1.4 1.4 1.4 1.3 1.3 1.2
[limit] V: command view.setNodes | median 23.5 ms, longest 28.7 ms, limit 51 ms | 24.8 20.4 26.6 28.7 25.3 20.8 20.8 23.5 22.1
[limit] V: write | median 58.0 ms, longest 76.2 ms, limit 100 ms, here 111.5 ms | 53.0 54.8 76.2 55.6 58.7 60.3 60.1 55.6 58.0
[limit] V: search | median 4.7 ms, longest 10.5 ms, limit 50 ms | 5.8 4.5 10.5 4.5 4.7 5.1 4.5 6.4 4.7
[limit] V: search, many hits | median 2.7 ms, longest 3.1 ms, limit 50 ms | 2.4 2.9 2.7 2.2 2.8 2.9 2.2 3.1 2.7
[computer] calculating takes 16.8 ms, 0.94×
[computer] writing takes 49.2 ms, 1.14×
[limit] V500: open | median 201.4 ms, longest 234.8 ms, limit 1000 ms | 207.3 187.9 197.3 234.8 205.4 233.9 201.4 191.8 199.9
[limit] V500: command object.update | median 0.8 ms, longest 1.2 ms, limit 10 ms | 0.8 1.0 0.8 0.8 0.8 1.2 1.0 0.7 0.7
[limit] V500: command element.create | median 1.3 ms, longest 1.8 ms, limit 10 ms | 1.3 1.4 1.5 1.3 1.1 1.2 1.4 1.8 1.2
[limit] V500: command view.setNodes | median 3.3 ms, longest 4.6 ms, limit 10 ms | 4.0 2.9 3.3 3.1 3.4 4.6 3.9 2.9 2.9
[limit] V500: write | median 50.5 ms, longest 62.2 ms, limit 100 ms, here 114.4 ms | 48.8 48.9 53.1 61.6 49.0 62.2 53.5 50.5 47.8
[limit] V500: search | median 4.8 ms, longest 12.1 ms, limit 50 ms | 12.1 4.4 4.3 5.9 4.5 5.8 4.7 4.8 6.6
[limit] V500: search, many hits | median 2.6 ms, longest 4.9 ms, limit 50 ms | 4.2 2.4 2.6 4.9 2.6 3.2 2.4 2.4 2.6
[computer] calculating takes 17.5 ms, 0.97×
[computer] writing takes 48.1 ms, 1.12×
[limit] D: open | median 199.6 ms, longest 247.4 ms, limit 1000 ms | 206.0 194.7 199.5 206.4 198.7 199.6 247.4 199.8 197.9
[limit] D: command object.update | median 185.1 ms, longest 209.7 ms, no limit | 169.0 184.0 197.4 193.8 185.1 185.1 196.5 180.0 209.7
[limit] D: command element.create | median 208.1 ms, longest 284.6 ms, no limit | 196.1 208.1 199.3 213.0 284.6 215.9 204.6 196.5 216.7
[limit] D: write | median 51.5 ms, longest 63.0 ms, limit 100 ms, here 111.8 ms | 47.3 48.8 63.0 50.0 51.5 51.9 52.7 56.4 49.6
[limit] D: search | median 5.1 ms, longest 8.4 ms, limit 50 ms | 4.7 4.8 7.9 8.4 5.1 4.8 6.4 7.1 4.5
[limit] D: search, many hits | median 3.0 ms, longest 3.4 ms, limit 50 ms | 2.4 3.0 2.6 3.1 3.0 2.6 3.4 2.4 3.4
[computer] calculating in a window takes 13.5 ms, 1.00×
[limit] L: the whole model from the service to the window | median 50.2 ms, longest 158.4 ms, limit 300 ms | 158.4 75.8 73.3 108.2 44.3 45.7 44.4 50.2 45.0
[speed] 500 boxes: first picture | {"ms":258}
[computer] drawing takes 30.0 ms, 1.03×
[speed] 500 boxes: pan | {"count":83,"median":16.7,"p95":33.3,"longest":33.4}
[computer] drawing takes 33.7 ms, 1.16×
[speed] 500 boxes: zoom | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 36.0 ms, 1.24×
[speed] 500 boxes: box | {"count":74,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 33.5 ms, 1.16×
[speed] 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.7,"longest":33.3}
[computer] drawing takes 32.7 ms, 1.13×
[speed] 500 boxes: arrange | {"ms":991,"count":52,"median":16.7,"p95":16.7,"longest":183.4}
[computer] calculating takes 17.5 ms, 0.97×
[computer] drawing takes 33.7 ms, 1.16×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 32.5 ms, 1.12×
[speed] 150 of 5,000: zoom | {"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] drawing takes 32.5 ms, 1.12×
[speed] 150 of 5,000: box | {"count":90,"median":16.7,"p95":16.7,"longest":83.4}
[computer] drawing takes 32.9 ms, 1.13×
[speed] 150 of 5,000: subsystem | {"count":63,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 31.9 ms, 1.10×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 16.8 ms
[computer] drawing takes 33.5 ms, 1.16×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 35.2 ms, 1.21×
      Tests  10 passed (10)
   Duration  145.14s (tests 99%, import 1%)
exit 0
12:25:48 end
```

```text
12:25:48 start r1-0-b hogs=0
[computer] calculating takes 19.2 ms, 1.07×
[computer] writing takes 53.6 ms, 1.25×
[limit] L: open | median 224.3 ms, longest 274.1 ms, limit 1000 ms, here 1069.0 ms | 274.1 253.3 237.2 213.6 215.4 266.3 218.0 217.9 224.3
[limit] L: command object.update | median 1.2 ms, longest 4.6 ms, limit 10 ms, here 10.7 ms | 4.6 1.3 1.4 1.2 1.1 1.3 1.1 1.0 1.2
[limit] L: command element.create | median 2.0 ms, longest 4.2 ms, limit 10 ms, here 10.7 ms | 4.2 1.9 2.2 1.7 2.2 1.9 1.4 2.0 2.1
[limit] L: write | median 59.0 ms, longest 81.0 ms, limit 100 ms, here 124.7 ms | 78.6 81.0 55.9 58.8 61.0 53.5 52.4 59.0 60.7
[limit] L: search | median 7.5 ms, longest 11.3 ms, limit 50 ms, here 53.4 ms | 11.3 6.3 7.5 11.2 7.5 7.3 4.9 6.0 8.2
[limit] L: search, many hits | median 3.3 ms, longest 6.7 ms, limit 50 ms, here 53.4 ms | 6.3 2.1 2.6 3.3 4.4 4.7 2.6 2.7 6.7
[computer] calculating takes 17.7 ms, 0.99×
[computer] writing takes 50.2 ms, 1.17×
[limit] V: open | median 224.9 ms, longest 247.7 ms, limit 1000 ms | 224.9 223.6 229.5 247.7 240.4 222.1 224.2 221.7 236.1
[limit] V: command object.update | median 0.9 ms, longest 1.0 ms, limit 10 ms | 0.9 1.0 0.8 0.9 0.9 0.8 0.8 0.8 0.9
[limit] V: command element.create | median 1.5 ms, longest 1.9 ms, limit 10 ms | 1.5 1.9 1.9 1.8 1.5 1.5 1.5 1.5 1.5
[limit] V: command view.setNodes | median 25.3 ms, longest 38.0 ms, limit 51 ms | 38.0 28.5 23.4 26.7 23.6 25.3 23.7 25.3 23.2
[limit] V: write | median 56.8 ms, longest 70.6 ms, limit 100 ms, here 116.8 ms | 65.6 66.9 70.6 56.8 56.2 53.7 53.1 52.9 58.4
[limit] V: search | median 8.3 ms, longest 12.8 ms, limit 50 ms | 11.1 7.4 6.7 7.8 8.7 9.6 7.9 12.8 8.3
[limit] V: search, many hits | median 3.3 ms, longest 5.4 ms, limit 50 ms | 5.4 4.9 4.1 3.2 3.2 3.3 2.8 3.4 3.0
[computer] calculating takes 16.6 ms, 0.92×
[computer] writing takes 47.8 ms, 1.11×
[limit] V500: open | median 208.1 ms, longest 236.8 ms, limit 1000 ms | 215.7 216.2 202.2 200.6 202.2 208.1 219.3 206.6 236.8
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms | 0.7 0.8 0.7 0.8 0.7 0.7 0.9 0.8 0.8
[limit] V500: command element.create | median 1.6 ms, longest 2.1 ms, limit 10 ms | 1.4 1.7 1.5 1.3 1.4 2.1 1.6 1.7 1.6
[limit] V500: command view.setNodes | median 3.2 ms, longest 4.0 ms, limit 10 ms | 3.0 3.2 3.0 3.2 3.0 3.0 3.7 4.0 3.2
[limit] V500: write | median 53.9 ms, longest 71.5 ms, limit 100 ms, here 111.1 ms | 52.0 51.1 50.6 50.7 54.9 53.9 57.6 58.5 71.5
[limit] V500: search | median 5.7 ms, longest 9.3 ms, limit 50 ms | 9.0 6.4 4.8 4.7 4.9 8.4 4.8 5.7 9.3
[limit] V500: search, many hits | median 2.6 ms, longest 4.5 ms, limit 50 ms | 2.6 2.3 2.6 2.6 2.5 2.4 4.0 4.5 3.2
[computer] calculating takes 18.7 ms, 1.04×
[computer] writing takes 56.7 ms, 1.32×
[limit] D: open | median 224.5 ms, longest 306.9 ms, limit 1000 ms, here 1037.4 ms | 208.4 210.4 208.7 260.9 216.8 306.9 229.9 267.4 224.5
[limit] D: command object.update | median 192.8 ms, longest 240.1 ms, no limit | 189.0 184.8 192.8 212.2 225.7 188.1 210.0 240.1 191.3
[limit] D: command element.create | median 215.2 ms, longest 291.4 ms, no limit | 214.2 207.8 210.1 212.1 236.3 276.6 291.4 215.2 280.7
[limit] D: write | median 55.3 ms, longest 125.7 ms, limit 100 ms, here 131.8 ms | 60.0 49.0 50.3 54.0 125.7 65.4 52.4 55.3 56.0
[limit] D: search | median 8.4 ms, longest 10.9 ms, limit 50 ms, here 51.9 ms | 5.5 4.7 9.1 9.4 9.6 5.4 8.4 10.9 7.9
[limit] D: search, many hits | median 3.7 ms, longest 4.7 ms, limit 50 ms, here 51.9 ms | 3.7 2.8 4.2 4.6 3.3 4.7 3.4 4.2 3.0
[computer] calculating in a window takes 15.4 ms, 1.14×
[limit] L: the whole model from the service to the window | median 94.2 ms, longest 134.5 ms, limit 300 ms, here 342.2 ms | 134.5 101.8 63.6 94.2 57.4 121.8 119.6 77.3 58.9
[speed] 500 boxes: first picture | {"ms":314}
[computer] drawing takes 35.6 ms, 1.23×
[speed] 500 boxes: pan | {"count":77,"median":16.7,"p95":33.4,"longest":33.4}
[computer] drawing takes 37.9 ms, 1.31×
[speed] 500 boxes: zoom | {"count":93,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 36.0 ms, 1.24×
[speed] 500 boxes: box | {"count":70,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 36.5 ms, 1.26×
[speed] 500 boxes: subsystem | {"count":87,"median":16.7,"p95":33.3,"longest":50.1}
[computer] drawing takes 39.6 ms, 1.36×
[speed] 500 boxes: arrange | {"ms":1137,"count":56,"median":16.7,"p95":16.8,"longest":250}
[computer] calculating takes 20.5 ms, 1.14×
[computer] drawing takes 34.2 ms, 1.18×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 35.6 ms, 1.23×
[speed] 150 of 5,000: zoom | {"count":91,"median":16.7,"p95":16.8,"longest":50}
[computer] drawing takes 42.5 ms, 1.47×
[speed] 150 of 5,000: box | {"count":91,"median":16.7,"p95":16.8,"longest":100}
[computer] drawing takes 44.6 ms, 1.54×
[speed] 150 of 5,000: subsystem | {"count":59,"median":16.7,"p95":50.1,"longest":66.7}
[computer] drawing takes 40.6 ms, 1.40×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 39.6 ms, 1.36×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.4 ms
[computer] drawing takes 43.3 ms, 1.49×
      Tests  10 passed (10)
   Duration  154.84s (tests 98%, import 1%)
exit 0
12:28:23 end
```

```text
12:28:23 start r1-0-c hogs=0
[computer] calculating takes 22.0 ms, 1.22×
[computer] writing takes 60.0 ms, 1.40×
[limit] L: open | median 258.4 ms, longest 354.7 ms, limit 1000 ms, here 1222.7 ms | 354.7 312.9 308.7 236.4 258.4 250.7 269.4 227.7 224.5
[limit] L: command object.update | median 1.3 ms, longest 3.9 ms, limit 10 ms, here 12.2 ms | 3.9 2.0 1.3 1.3 1.1 1.4 1.0 0.9 1.1
[limit] L: command element.create | median 2.1 ms, longest 3.5 ms, limit 10 ms, here 12.2 ms | 3.5 2.5 2.1 2.1 2.8 2.0 1.6 1.5 1.7
[limit] L: write | median 64.6 ms, longest 68.9 ms, limit 100 ms, here 139.5 ms | 64.6 62.7 55.4 65.1 54.9 67.6 68.9 57.8 68.2
[limit] L: search | median 7.6 ms, longest 11.7 ms, limit 50 ms, here 61.1 ms | 9.3 6.5 11.7 8.7 5.5 7.5 9.8 4.9 7.6
[limit] L: search, many hits | median 3.5 ms, longest 5.9 ms, limit 50 ms, here 61.1 ms | 5.9 2.8 4.6 2.8 3.5 4.9 3.5 3.4 5.1
[computer] calculating takes 20.4 ms, 1.13×
[computer] writing takes 56.4 ms, 1.31×
[limit] V: open | median 266.5 ms, longest 294.0 ms, limit 1000 ms, here 1135.0 ms | 251.5 273.0 287.4 236.8 235.6 268.2 266.5 264.4 294.0
[limit] V: command object.update | median 0.9 ms, longest 1.3 ms, limit 10 ms, here 11.3 ms | 1.3 0.8 1.2 0.7 0.7 1.0 1.0 0.8 0.9
[limit] V: command element.create | median 1.7 ms, longest 2.3 ms, limit 10 ms, here 11.3 ms | 1.4 1.5 1.5 1.4 2.2 2.2 2.3 1.7 1.8
[limit] V: command view.setNodes | median 30.8 ms, longest 35.9 ms, limit 51 ms, here 57.8 ms | 30.8 33.3 24.7 24.3 28.0 35.9 32.2 27.2 32.1
[limit] V: write | median 64.3 ms, longest 95.7 ms, limit 100 ms, here 131.3 ms | 59.6 60.2 60.6 60.0 65.6 78.5 71.5 95.7 64.3
[limit] V: search | median 8.6 ms, longest 11.7 ms, limit 50 ms, here 56.7 ms | 7.9 10.4 8.6 9.0 4.9 7.1 6.8 11.7 9.3
[limit] V: search, many hits | median 3.2 ms, longest 4.2 ms, limit 50 ms, here 56.7 ms | 2.3 3.2 2.8 3.1 4.2 2.8 3.5 3.8 3.9
[computer] calculating takes 19.0 ms, 1.06×
[computer] writing takes 53.9 ms, 1.25×
[limit] V500: open | median 231.1 ms, longest 307.5 ms, limit 1000 ms, here 1057.3 ms | 231.1 216.5 216.7 216.3 220.3 234.5 289.5 245.9 307.5
[limit] V500: command object.update | median 1.1 ms, longest 1.4 ms, limit 10 ms, here 10.6 ms | 1.4 1.1 0.9 0.6 1.1 1.3 1.1 0.9 0.7
[limit] V500: command element.create | median 1.7 ms, longest 2.5 ms, limit 10 ms, here 10.6 ms | 1.8 1.4 1.7 1.6 2.0 1.7 1.6 2.5 2.2
[limit] V500: command view.setNodes | median 4.2 ms, longest 4.7 ms, limit 10 ms, here 10.6 ms | 4.2 4.2 3.5 3.2 4.7 3.8 3.0 4.2 4.6
[limit] V500: write | median 59.2 ms, longest 70.1 ms, limit 100 ms, here 125.3 ms | 56.1 54.4 55.3 63.3 64.3 58.7 59.2 70.1 65.0
[limit] V500: search | median 8.2 ms, longest 11.2 ms, limit 50 ms, here 52.9 ms | 5.7 5.0 11.2 6.5 8.2 5.1 9.6 10.3 11.0
[limit] V500: search, many hits | median 3.3 ms, longest 5.7 ms, limit 50 ms, here 52.9 ms | 3.0 2.3 4.5 2.4 4.2 2.8 3.3 5.7 4.7
[computer] calculating takes 21.4 ms, 1.19×
[computer] writing takes 69.1 ms, 1.61×
[limit] D: open | median 268.9 ms, longest 325.4 ms, limit 1000 ms, here 1189.0 ms | 271.5 260.2 290.2 325.4 268.9 223.4 251.4 263.5 277.0
[limit] D: command object.update | median 219.3 ms, longest 261.1 ms, no limit | 215.3 209.8 261.1 213.5 219.3 208.2 235.3 230.4 248.5
[limit] D: command element.create | median 279.0 ms, longest 325.3 ms, no limit | 257.0 302.0 302.3 325.3 314.6 279.0 269.5 273.5 242.7
[limit] D: write | median 68.1 ms, longest 91.0 ms, limit 100 ms, here 160.6 ms | 57.4 60.8 72.9 91.0 71.7 66.7 68.1 69.8 67.5
[limit] D: search | median 9.8 ms, longest 11.0 ms, limit 50 ms, here 59.5 ms | 10.5 7.6 8.8 10.6 7.7 11.0 9.3 9.8 9.8
[limit] D: search, many hits | median 4.0 ms, longest 5.5 ms, limit 50 ms, here 59.5 ms | 4.0 3.8 4.9 2.9 5.0 3.2 5.1 3.7 5.5
[computer] calculating in a window takes 20.1 ms, 1.49×
[limit] L: the whole model from the service to the window | median 86.9 ms, longest 175.7 ms, limit 300 ms, here 446.7 ms | 175.7 82.0 84.0 134.0 115.7 141.3 86.9 57.8 64.1
[speed] 500 boxes: first picture | {"ms":320}
[computer] drawing takes 41.7 ms, 1.44×
[speed] 500 boxes: pan | {"count":78,"median":16.7,"p95":33.4,"longest":33.4}
[computer] drawing takes 44.0 ms, 1.52×
[speed] 500 boxes: zoom | {"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 45.0 ms, 1.55×
[speed] 500 boxes: box | {"count":71,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 41.0 ms, 1.42×
[speed] 500 boxes: subsystem | {"count":78,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 36.5 ms, 1.26×
[speed] 500 boxes: arrange | {"ms":1382,"count":69,"median":16.7,"p95":16.8,"longest":233.3}
[computer] calculating takes 25.8 ms, 1.43×
[computer] drawing takes 43.7 ms, 1.51×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 40.0 ms, 1.38×
[speed] 150 of 5,000: zoom | {"count":90,"median":16.7,"p95":16.8,"longest":50}
[computer] drawing takes 39.6 ms, 1.36×
[speed] 150 of 5,000: box | {"count":92,"median":16.7,"p95":16.8,"longest":83.3}
[computer] drawing takes 39.6 ms, 1.36×
[speed] 150 of 5,000: subsystem | {"count":52,"median":16.8,"p95":66.6,"longest":116.7}
[computer] drawing takes 42.7 ms, 1.47×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 16.8 ms
[computer] drawing takes 42.3 ms, 1.46×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 33.3 ms, longest 50.0 ms
[computer] drawing takes 46.2 ms, 1.59×
      Tests  10 passed (10)
   Duration  164.84s (tests 98%, import 1%)
exit 0
12:31:08 end
```

## 13. Runde 1: neben vier rechnenden Prozessen

Von den ersten fünf Läufen scheiterten zwei: `r1-4-a` an „too busy“ mit 3,09 bei der Grenze 3, `r1-4-d` am Ziehen eines Kastens mit dem üblichen Wert 29. Mit den endgültigen Zahlen (4 und 29) hätte nur `r1-4-a` zusätzlich bestanden; `r1-4-d` bleibt der eine Fall von 14 (Abschnitt 11). `r1-4-d` und `r1-4-e` liefen schon mit `TOO_BUSY = 4`.

```text
12:36:42 start r1-4-a hogs=4
[computer] calculating takes 43.8 ms, 2.43×
[computer] writing takes 125.1 ms, 2.61×
[limit] L: open | median 434.1 ms, longest 561.4 ms, limit 1000 ms, here 2434.2 ms | 494.7 483.0 432.7 324.6 434.1 346.4 383.3 459.6 561.4
[limit] L: command object.update | median 0.9 ms, longest 3.5 ms, limit 10 ms, here 24.3 ms | 3.4 1.1 0.9 0.9 1.0 0.9 3.5 0.7 0.9
[limit] L: command element.create | median 1.6 ms, longest 2.9 ms, limit 10 ms, here 24.3 ms | 2.9 1.7 1.7 1.2 1.6 1.5 1.3 1.3 1.6
[limit] L: write | median 122.1 ms, longest 124.8 ms, limit 100 ms, here 260.5 ms | 122.4 81.5 123.0 90.5 93.1 123.0 121.4 122.1 124.8
[limit] L: search | median 10.5 ms, longest 18.9 ms, limit 50 ms, here 121.7 ms | 16.6 13.5 10.5 5.3 8.5 18.9 9.9 15.9 9.7
[limit] L: search, many hits | median 2.4 ms, longest 6.9 ms, limit 50 ms, here 121.7 ms | 3.0 2.0 2.4 2.1 2.1 6.9 2.6 3.1 2.1
[computer] calculating takes 38.4 ms, 2.13×
[computer] writing takes 91.5 ms, 1.91×
[limit] V: open | median 410.0 ms, longest 481.9 ms, limit 1000 ms, here 2133.7 ms | 401.6 396.6 431.9 414.9 481.9 322.8 410.0 441.4 297.4
[limit] V: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms, here 21.3 ms | 0.8 0.9 0.7 1.0 0.7 0.8 0.8 0.6 0.6
[limit] V: command element.create | median 1.2 ms, longest 1.7 ms, limit 10 ms, here 21.3 ms | 1.4 1.2 1.1 1.7 1.2 1.0 1.5 1.4 1.1
[limit] V: command view.setNodes | median 52.5 ms, longest 58.5 ms, limit 51 ms, here 108.8 ms | 52.2 37.5 42.6 57.6 52.5 44.5 55.2 58.0 58.5
[limit] V: write | median 98.3 ms, longest 145.2 ms, limit 100 ms, here 190.6 ms | 94.7 100.7 100.1 98.3 96.9 94.0 86.1 144.0 145.2
[limit] V: search | median 4.4 ms, longest 17.9 ms, limit 50 ms, here 106.7 ms | 4.4 4.3 12.4 14.0 4.4 8.6 4.1 4.3 17.9
[limit] V: search, many hits | median 2.4 ms, longest 2.9 ms, limit 50 ms, here 106.7 ms | 2.4 2.4 2.5 2.7 2.2 2.4 2.9 2.2 2.2
[computer] calculating takes 36.9 ms, 2.05×
[computer] writing takes 118.1 ms, 2.46×
[limit] V500: open | median 395.9 ms, longest 487.5 ms, limit 1000 ms, here 2050.5 ms | 487.5 373.0 430.7 395.9 314.1 407.4 384.2 486.3 323.8
[limit] V500: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms, here 20.5 ms | 0.7 0.9 0.9 0.7 0.7 0.8 0.7 0.7 0.9
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 20.5 ms | 1.2 1.3 1.2 1.2 1.6 1.5 1.3 1.3 1.2
[limit] V500: command view.setNodes | median 3.5 ms, longest 6.9 ms, limit 10 ms, here 20.5 ms | 3.7 2.8 3.1 2.9 3.8 3.2 3.5 3.8 6.9
[limit] V500: write | median 99.1 ms, longest 130.7 ms, limit 100 ms, here 246.1 ms | 93.3 97.1 97.9 92.6 123.0 99.1 124.9 130.7 100.6
[limit] V500: search | median 9.1 ms, longest 15.4 ms, limit 50 ms, here 102.5 ms | 8.4 9.8 9.1 8.4 15.4 4.7 9.8 9.9 4.2
[limit] V500: search, many hits | median 2.6 ms, longest 7.3 ms, limit 50 ms, here 102.5 ms | 2.5 2.6 2.9 2.4 7.3 2.5 2.7 2.8 2.0
[computer] calculating takes 42.1 ms, 2.34×
[computer] writing takes 119.2 ms, 2.48×
[limit] D: open | median 397.0 ms, longest 448.3 ms, limit 1000 ms, here 2336.8 ms | 397.0 379.2 448.3 432.5 424.6 378.3 367.7 314.6 428.5
[limit] D: command object.update | median 329.6 ms, longest 527.9 ms, no limit | 305.9 345.2 330.6 407.8 329.6 308.0 292.2 527.9 278.8
[limit] D: command element.create | median 372.6 ms, longest 582.5 ms, no limit | 296.2 324.5 372.6 488.9 314.4 335.4 508.2 419.7 582.5
[limit] D: write | median 94.3 ms, longest 128.5 ms, limit 100 ms, here 248.4 ms | 85.1 92.7 94.3 120.8 86.0 90.5 117.2 126.0 128.5
[limit] D: search | median 9.9 ms, longest 14.1 ms, limit 50 ms, here 116.8 ms | 10.0 4.3 9.6 14.1 8.5 4.3 9.9 12.4 9.9
[limit] D: search, many hits | median 3.1 ms, longest 8.8 ms, limit 50 ms, here 116.8 ms | 3.6 3.0 3.0 7.1 3.1 2.4 2.4 8.8 7.4
[computer] calculating in a window takes 26.9 ms, 1.99×
[limit] L: the whole model from the service to the window | median 159.0 ms, longest 387.1 ms, limit 300 ms, here 597.8 ms | 178.8 320.4 188.1 159.0 57.7 67.9 387.1 119.9 95.7
[speed] 500 boxes: first picture | {"ms":496}
[computer] drawing takes 49.6 ms, 1.71×
[speed] 500 boxes: pan | {"count":65,"median":16.7,"p95":50,"longest":50}
[computer] drawing takes 51.2 ms, 1.77×
[speed] 500 boxes: zoom | {"count":96,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 55.0 ms, 1.90×
[speed] 500 boxes: box | {"count":56,"median":33.2,"p95":66.6,"longest":100}
[computer] drawing takes 51.7 ms, 1.78×
[speed] 500 boxes: subsystem | {"count":67,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 55.2 ms, 1.90×
[speed] 500 boxes: arrange | {"ms":2563,"count":127,"median":16.7,"p95":33.3,"longest":349.9}
[computer] calculating takes 55.7 ms, 3.09×
[computer] drawing takes 59.4 ms, 2.05×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 55.8 ms, 1.93×
[speed] 150 of 5,000: zoom | {"count":87,"median":16.7,"p95":16.7,"longest":133.3}
[computer] drawing takes 60.0 ms, 2.07×
[speed] 150 of 5,000: box | {"count":82,"median":16.7,"p95":33.3,"longest":150}
[computer] drawing takes 57.7 ms, 1.99×
[speed] 150 of 5,000: subsystem | {"count":50,"median":16.7,"p95":66.7,"longest":116.6}
[computer] drawing takes 61.9 ms, 2.13×
     × are arranged within 2 seconds, while the window stays usable 10464ms
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.4 ms
[computer] drawing takes 58.5 ms, 2.02×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 33.3 ms, longest 183.3 ms
[computer] drawing takes 61.7 ms, 2.13×
Error: This computer is too busy to measure anything: calculating takes 55.7 ms, 3.09×, and beyond 3 times nobody can te …
      Tests  1 failed | 9 passed (10)
   Duration  210.45s (tests 98%, import 1%)
exit 1
12:40:13 end
```

```text
12:40:15 start r1-4-b hogs=4
[speed] 500 boxes: first picture | {"ms":505}
[computer] drawing takes 54.2 ms, 1.87×
[speed] 500 boxes: pan | {"count":56,"median":33.2,"p95":50.1,"longest":83.3}
[computer] drawing takes 51.7 ms, 1.78×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 56.9 ms, 1.96×
[speed] 500 boxes: box | {"count":45,"median":33.3,"p95":66.7,"longest":150}
[computer] drawing takes 61.2 ms, 2.11×
[speed] 500 boxes: subsystem | {"count":79,"median":16.7,"p95":33.4,"longest":66.7}
[computer] drawing takes 57.9 ms, 2.00×
[speed] 500 boxes: arrange | {"ms":1775,"count":94,"median":16.7,"p95":16.8,"longest":233.3}
[computer] calculating takes 30.9 ms, 1.72×
[computer] drawing takes 52.7 ms, 1.82×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 57.9 ms, 2.00×
[speed] 150 of 5,000: zoom | {"count":90,"median":16.7,"p95":16.7,"longest":66.7}
[computer] drawing takes 55.2 ms, 1.90×
[speed] 150 of 5,000: box | {"count":82,"median":16.7,"p95":16.8,"longest":166.6}
[computer] drawing takes 51.7 ms, 1.78×
[speed] 150 of 5,000: subsystem | {"count":47,"median":16.7,"p95":99.9,"longest":133.4}
[computer] drawing takes 54.4 ms, 1.87×
[computer] calculating takes 48.6 ms, 2.70×
[computer] writing takes 127.2 ms, 2.65×
[limit] L: open | median 516.3 ms, longest 663.0 ms, limit 1000 ms, here 2698.7 ms | 606.9 425.6 663.0 527.8 468.1 538.4 407.2 434.2 516.3
[limit] L: command object.update | median 1.1 ms, longest 3.4 ms, limit 10 ms, here 27.0 ms | 3.4 1.1 1.0 1.5 1.1 0.9 0.9 1.1 0.9
[limit] L: command element.create | median 1.5 ms, longest 3.0 ms, limit 10 ms, here 27.0 ms | 3.0 1.8 1.6 1.5 1.6 1.5 1.4 1.4 1.5
[limit] L: write | median 123.6 ms, longest 139.8 ms, limit 100 ms, here 265.0 ms | 123.6 139.8 131.7 116.4 88.5 117.7 133.4 93.2 130.4
[limit] L: search | median 12.7 ms, longest 19.8 ms, limit 50 ms, here 134.9 ms | 19.8 15.7 11.8 10.8 15.3 10.4 12.7 8.6 12.9
[limit] L: search, many hits | median 3.8 ms, longest 9.7 ms, limit 50 ms, here 134.9 ms | 9.7 2.4 7.1 2.7 3.0 3.3 7.9 6.8 3.8
[computer] calculating takes 48.7 ms, 2.70×
[computer] writing takes 135.5 ms, 2.82×
[limit] V: open | median 506.0 ms, longest 639.0 ms, limit 1000 ms, here 2704.5 ms | 412.0 506.0 532.5 639.0 473.0 428.4 578.3 509.2 388.9
[limit] V: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 27.0 ms | 0.8 0.8 0.7 0.9 0.7 0.8 0.7 0.8 0.8
[limit] V: command element.create | median 1.4 ms, longest 2.1 ms, limit 10 ms, here 27.0 ms | 1.5 1.5 1.4 1.5 1.2 1.4 1.3 1.4 2.1
[limit] V: command view.setNodes | median 56.6 ms, longest 64.6 ms, limit 51 ms, here 137.8 ms | 64.3 57.6 48.4 62.6 40.2 40.2 56.6 46.4 64.6
[limit] V: write | median 116.6 ms, longest 148.4 ms, limit 100 ms, here 282.2 ms | 126.2 141.5 91.7 103.3 108.6 98.8 116.6 138.7 148.4
[limit] V: search | median 11.4 ms, longest 16.3 ms, limit 50 ms, here 135.2 ms | 10.0 16.0 11.4 16.3 5.0 14.1 9.9 15.8 10.0
[limit] V: search, many hits | median 3.3 ms, longest 7.2 ms, limit 50 ms, here 135.2 ms | 2.8 4.3 3.5 3.3 3.1 3.3 7.2 3.2 3.1
[computer] calculating takes 40.3 ms, 2.24×
[computer] writing takes 118.9 ms, 2.48×
[limit] V500: open | median 405.2 ms, longest 460.2 ms, limit 1000 ms, here 2236.5 ms | 390.3 386.6 438.1 434.1 460.2 458.0 326.6 405.2 327.6
[limit] V500: command object.update | median 0.8 ms, longest 1.3 ms, limit 10 ms, here 22.4 ms | 0.8 1.2 0.8 1.0 1.1 0.7 0.8 1.3 0.7
[limit] V500: command element.create | median 1.5 ms, longest 1.7 ms, limit 10 ms, here 22.4 ms | 1.2 1.5 1.7 1.5 1.5 1.2 1.5 1.5 1.4
[limit] V500: command view.setNodes | median 3.7 ms, longest 7.9 ms, limit 10 ms, here 22.4 ms | 3.3 3.5 7.9 4.0 7.9 3.0 3.2 7.3 3.7
[limit] V500: write | median 104.9 ms, longest 124.9 ms, limit 100 ms, here 247.6 ms | 104.7 99.8 112.6 124.9 104.9 124.6 96.9 93.9 122.5
[limit] V500: search | median 9.3 ms, longest 17.5 ms, limit 50 ms, here 111.8 ms | 8.7 14.6 9.3 7.1 9.3 4.7 17.5 8.5 10.0
[limit] V500: search, many hits | median 2.9 ms, longest 3.4 ms, limit 50 ms, here 111.8 ms | 2.3 2.6 2.9 3.0 3.4 2.4 3.3 2.4 3.1
[computer] calculating takes 48.1 ms, 2.67×
[computer] writing takes 123.8 ms, 2.58×
[limit] D: open | median 425.4 ms, longest 572.7 ms, limit 1000 ms, here 2670.1 ms | 560.9 572.7 355.8 425.4 367.9 561.6 437.1 257.8 379.0
[limit] D: command object.update | median 381.1 ms, longest 516.7 ms, no limit | 444.0 516.7 381.1 392.3 353.6 350.8 380.8 357.3 406.8
[limit] D: command element.create | median 403.1 ms, longest 572.9 ms, no limit | 397.1 486.1 503.0 370.0 465.6 572.9 356.4 312.5 403.1
[limit] D: write | median 114.3 ms, longest 184.7 ms, limit 100 ms, here 258.0 ms | 96.8 117.3 114.3 119.2 184.7 131.2 94.6 83.1 89.9
[limit] D: search | median 10.1 ms, longest 21.0 ms, limit 50 ms, here 133.5 ms | 9.9 19.6 10.1 8.2 21.0 10.1 12.6 8.4 4.5
[limit] D: search, many hits | median 3.0 ms, longest 9.0 ms, limit 50 ms, here 133.5 ms | 2.8 8.5 2.7 3.0 3.2 7.6 2.4 2.4 9.0
[computer] calculating in a window takes 24.2 ms, 1.79×
[limit] L: the whole model from the service to the window | median 128.0 ms, longest 417.8 ms, limit 300 ms, here 537.8 ms | 222.0 285.5 128.0 173.1 80.1 58.3 62.2 417.8 111.1
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.3 ms
[computer] drawing takes 59.4 ms, 2.05×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 33.4 ms, longest 149.9 ms
[computer] drawing takes 52.1 ms, 1.80×
      Tests  10 passed (10)
   Duration  214.23s (tests 98%, import 2%)
exit 0
12:43:50 end
```

```text
12:43:52 start r1-4-c hogs=4
[computer] calculating takes 44.2 ms, 2.45×
[computer] writing takes 106.2 ms, 2.21×
[limit] L: open | median 427.8 ms, longest 463.8 ms, limit 1000 ms, here 2454.2 ms | 447.0 463.8 398.9 451.9 343.4 462.0 366.2 427.8 410.5
[limit] L: command object.update | median 1.0 ms, longest 7.3 ms, limit 10 ms, here 24.5 ms | 7.3 1.0 1.0 0.9 1.0 0.8 0.8 0.8 1.0
[limit] L: command element.create | median 1.5 ms, longest 3.0 ms, limit 10 ms, here 24.5 ms | 3.0 1.7 1.5 1.5 1.5 1.1 1.4 1.3 1.6
[limit] L: write | median 95.5 ms, longest 126.0 ms, limit 100 ms, here 221.3 ms | 95.5 98.2 85.8 87.3 81.2 83.2 121.4 122.6 126.0
[limit] L: search | median 13.3 ms, longest 21.7 ms, limit 50 ms, here 122.7 ms | 13.3 13.3 10.6 9.5 15.7 17.5 13.7 21.7 11.8
[limit] L: search, many hits | median 2.8 ms, longest 8.2 ms, limit 50 ms, here 122.7 ms | 2.7 2.1 2.5 2.3 3.3 2.8 4.0 8.2 3.4
[computer] calculating takes 35.9 ms, 2.00×
[computer] writing takes 102.3 ms, 2.13×
[limit] V: open | median 410.3 ms, longest 500.8 ms, limit 1000 ms, here 1995.2 ms | 388.2 410.3 375.1 322.6 470.8 500.8 450.1 402.8 458.6
[limit] V: command object.update | median 0.8 ms, longest 1.6 ms, limit 10 ms, here 20.0 ms | 0.7 0.7 0.7 0.9 1.0 1.6 0.8 0.7 0.8
[limit] V: command element.create | median 1.4 ms, longest 1.5 ms, limit 10 ms, here 20.0 ms | 1.4 1.2 1.2 1.4 1.5 1.4 1.2 1.2 1.4
[limit] V: command view.setNodes | median 42.5 ms, longest 59.4 ms, limit 51 ms, here 101.7 ms | 47.1 42.3 39.9 59.4 40.9 53.7 40.4 42.5 54.9
[limit] V: write | median 104.2 ms, longest 137.3 ms, limit 100 ms, here 213.2 ms | 96.3 93.6 102.0 134.2 107.0 137.3 101.4 107.5 104.2
[limit] V: search | median 10.1 ms, longest 18.2 ms, limit 50 ms, here 99.8 ms | 10.7 8.3 4.5 10.1 4.6 10.1 9.5 16.7 18.2
[limit] V: search, many hits | median 3.2 ms, longest 8.5 ms, limit 50 ms, here 99.8 ms | 7.0 2.7 3.1 8.5 3.2 8.1 3.0 2.9 3.4
[computer] calculating takes 43.3 ms, 2.40×
[computer] writing takes 97.4 ms, 2.03×
[limit] V500: open | median 385.0 ms, longest 468.5 ms, limit 1000 ms, here 2404.5 ms | 365.9 370.5 468.5 385.0 376.8 466.3 405.4 330.0 400.5
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 24.0 ms | 0.6 0.8 0.7 0.7 0.8 0.8 0.8 0.8 0.9
[limit] V500: command element.create | median 1.3 ms, longest 1.6 ms, limit 10 ms, here 24.0 ms | 1.2 1.2 1.3 1.2 1.3 1.3 1.4 1.4 1.6
[limit] V500: command view.setNodes | median 9.5 ms, longest 10.3 ms, limit 10 ms, here 24.0 ms | 2.8 9.5 9.5 8.9 8.8 9.0 10.3 9.5 9.6
[limit] V500: write | median 118.7 ms, longest 131.6 ms, limit 100 ms, here 202.9 ms | 83.2 81.0 121.3 124.5 119.0 94.8 105.6 118.7 131.6
[limit] V500: search | median 10.2 ms, longest 21.9 ms, limit 50 ms, here 120.2 ms | 4.4 12.9 12.9 10.2 10.1 9.1 8.2 21.9 10.3
[limit] V500: search, many hits | median 4.1 ms, longest 8.9 ms, limit 50 ms, here 120.2 ms | 2.3 8.9 4.1 7.4 8.2 3.2 3.4 3.6 7.7
[computer] calculating takes 47.9 ms, 2.66×
[computer] writing takes 131.2 ms, 2.73×
[limit] D: open | median 494.5 ms, longest 697.2 ms, limit 1000 ms, here 2660.2 ms | 697.2 371.7 494.5 548.4 512.4 457.9 564.5 368.7 339.0
[limit] D: command object.update | median 376.9 ms, longest 494.0 ms, no limit | 328.1 314.1 442.7 371.1 376.9 443.2 431.5 494.0 330.0
[limit] D: command element.create | median 396.9 ms, longest 685.4 ms, no limit | 343.4 381.4 396.9 685.4 456.0 360.0 474.8 380.6 484.1
[limit] D: write | median 117.5 ms, longest 127.7 ms, limit 100 ms, here 273.4 ms | 83.8 121.2 117.5 127.0 125.1 127.7 85.2 56.8 82.4
[limit] D: search | median 10.1 ms, longest 25.9 ms, limit 50 ms, here 133.0 ms | 10.5 10.1 8.5 25.9 9.2 10.1 9.1 4.5 10.3
[limit] D: search, many hits | median 3.0 ms, longest 8.0 ms, limit 50 ms, here 133.0 ms | 2.9 8.0 2.4 7.9 3.0 3.0 7.0 2.1 3.0
[computer] calculating in a window takes 18.7 ms, 1.39×
[limit] L: the whole model from the service to the window | median 81.9 ms, longest 428.4 ms, limit 300 ms, here 415.6 ms | 296.9 241.6 428.4 166.2 81.9 61.5 65.2 64.8 64.9
[speed] 500 boxes: first picture | {"ms":477}
[computer] drawing takes 53.3 ms, 1.84×
[speed] 500 boxes: pan | {"count":55,"median":33.3,"p95":50,"longest":66.7}
[computer] drawing takes 50.4 ms, 1.74×
[speed] 500 boxes: zoom | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 54.2 ms, 1.87×
[speed] 500 boxes: box | {"count":50,"median":33.3,"p95":66.6,"longest":83.4}
[computer] drawing takes 55.8 ms, 1.93×
[speed] 500 boxes: subsystem | {"count":66,"median":16.7,"p95":49.9,"longest":66.7}
[computer] drawing takes 51.2 ms, 1.77×
[speed] 500 boxes: arrange | {"ms":2540,"count":113,"median":16.7,"p95":33.3,"longest":450}
[computer] calculating takes 42.8 ms, 2.38×
[computer] drawing takes 60.4 ms, 2.08×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 52.9 ms, 1.82×
[speed] 150 of 5,000: zoom | {"count":88,"median":16.7,"p95":16.7,"longest":83.4}
[computer] drawing takes 53.3 ms, 1.84×
[speed] 150 of 5,000: box | {"count":84,"median":16.7,"p95":33.3,"longest":150}
[computer] drawing takes 52.1 ms, 1.80×
[speed] 150 of 5,000: subsystem | {"count":47,"median":16.7,"p95":83.3,"longest":83.4}
[computer] drawing takes 50.6 ms, 1.75×
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 66.7 ms
[computer] drawing takes 49.2 ms, 1.70×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.7 ms, longest 50.0 ms
[computer] drawing takes 47.9 ms, 1.65×
      Tests  10 passed (10)
   Duration  206.75s (tests 98%, import 2%)
exit 0
12:47:19 end
```

```text
13:13:37 start r1-4-d hogs=4
[computer] calculating takes 44.9 ms, 2.49×
[computer] writing takes 130.1 ms, 2.71×
[limit] L: open | median 427.6 ms, longest 689.1 ms, limit 1000 ms, here 2493.4 ms | 404.4 689.1 392.0 558.1 372.0 427.6 411.0 433.9 493.8
[limit] L: command object.update | median 1.0 ms, longest 3.5 ms, limit 10 ms, here 24.9 ms | 3.5 0.9 1.0 1.0 1.0 1.0 0.8 1.3 1.0
[limit] L: command element.create | median 1.6 ms, longest 2.7 ms, limit 10 ms, here 24.9 ms | 2.7 1.8 1.7 1.5 1.6 1.4 1.3 2.3 1.6
[limit] L: write | median 124.7 ms, longest 132.5 ms, limit 100 ms, here 271.1 ms | 119.5 132.5 120.6 130.7 124.7 126.9 78.8 126.3 90.5
[limit] L: search | median 8.4 ms, longest 17.1 ms, limit 50 ms, here 124.7 ms | 17.1 6.6 6.5 5.0 5.7 12.4 8.4 10.0 9.6
[limit] L: search, many hits | median 2.7 ms, longest 3.7 ms, limit 50 ms, here 124.7 ms | 3.0 2.4 2.7 2.2 3.2 3.7 2.5 2.8 2.6
[computer] calculating takes 38.1 ms, 2.12×
[computer] writing takes 124.7 ms, 2.60×
[limit] V: open | median 387.5 ms, longest 545.5 ms, limit 1000 ms, here 2116.6 ms | 378.7 545.5 387.5 417.8 490.5 368.8 354.4 417.7 283.2
[limit] V: command object.update | median 0.7 ms, longest 1.2 ms, limit 10 ms, here 21.2 ms | 0.7 0.7 0.7 0.8 0.7 0.7 0.7 0.7 1.2
[limit] V: command element.create | median 1.3 ms, longest 1.8 ms, limit 10 ms, here 21.2 ms | 1.4 1.3 1.2 1.3 1.3 1.2 1.3 1.3 1.8
[limit] V: command view.setNodes | median 41.7 ms, longest 70.6 ms, limit 51 ms, here 107.9 ms | 47.2 41.7 40.9 39.6 37.0 39.0 42.4 44.3 70.6
[limit] V: write | median 106.9 ms, longest 183.1 ms, limit 100 ms, here 259.8 ms | 102.1 101.9 88.4 106.9 95.6 114.5 183.1 126.1 174.1
[limit] V: search | median 14.5 ms, longest 23.9 ms, limit 50 ms, here 105.8 ms | 8.3 14.5 4.4 11.7 4.4 17.9 16.6 23.9 22.8
[limit] V: search, many hits | median 3.2 ms, longest 8.1 ms, limit 50 ms, here 105.8 ms | 3.2 2.7 2.4 8.1 2.4 2.9 4.3 7.2 3.8
[computer] calculating takes 32.8 ms, 1.82×
[computer] writing takes 101.1 ms, 2.11×
[limit] V500: open | median 371.9 ms, longest 492.8 ms, limit 1000 ms, here 1821.2 ms | 404.0 311.9 344.9 275.7 371.9 456.7 379.8 366.0 492.8
[limit] V500: command object.update | median 0.7 ms, longest 0.8 ms, limit 10 ms, here 18.2 ms | 0.8 0.6 0.6 0.7 0.7 0.7 0.7 0.8 0.7
[limit] V500: command element.create | median 1.3 ms, longest 1.4 ms, limit 10 ms, here 18.2 ms | 1.2 1.1 1.3 1.4 1.3 1.4 1.2 1.4 1.2
[limit] V500: command view.setNodes | median 3.2 ms, longest 9.3 ms, limit 10 ms, here 18.2 ms | 9.3 3.2 3.4 3.0 3.0 4.3 2.8 3.3 2.8
[limit] V500: write | median 100.3 ms, longest 159.8 ms, limit 100 ms, here 210.6 ms | 90.0 89.8 159.8 111.1 107.8 125.3 89.4 99.1 100.3
[limit] V500: search | median 8.7 ms, longest 18.2 ms, limit 50 ms, here 91.1 ms | 8.7 8.7 18.2 4.9 9.2 15.8 4.5 8.8 8.7
[limit] V500: search, many hits | median 3.4 ms, longest 8.3 ms, limit 50 ms, here 91.1 ms | 7.2 2.5 8.3 2.9 2.7 3.4 3.2 6.9 6.7
[computer] calculating takes 40.6 ms, 2.26×
[computer] writing takes 100.1 ms, 2.09×
[limit] D: open | median 368.4 ms, longest 585.5 ms, limit 1000 ms, here 2256.3 ms | 585.5 370.8 361.0 309.1 446.5 368.4 483.4 362.8 322.5
[limit] D: command object.update | median 412.2 ms, longest 436.6 ms, no limit | 424.1 367.6 436.6 286.9 412.2 268.3 421.1 303.8 420.2
[limit] D: command element.create | median 414.0 ms, longest 494.7 ms, no limit | 362.3 475.7 376.6 428.3 356.7 494.7 414.0 314.2 441.7
[limit] D: write | median 97.9 ms, longest 138.7 ms, limit 100 ms, here 208.6 ms | 91.9 125.2 94.1 110.1 89.3 118.5 97.9 92.8 138.7
[limit] D: search | median 10.2 ms, longest 16.9 ms, limit 50 ms, here 112.8 ms | 10.8 16.9 8.8 9.9 4.9 10.2 4.8 12.1 13.0
[limit] D: search, many hits | median 3.7 ms, longest 9.8 ms, limit 50 ms, here 112.8 ms | 3.7 9.8 2.8 3.7 2.8 8.2 5.2 2.9 7.7
[computer] calculating in a window takes 18.1 ms, 1.34×
[limit] L: the whole model from the service to the window | median 63.9 ms, longest 360.0 ms, limit 300 ms, here 402.2 ms | 148.3 157.1 360.0 50.3 78.0 63.9 46.9 49.3 47.7
[speed] 500 boxes: first picture | {"ms":431}
[computer] drawing takes 51.7 ms, 1.78×
[speed] 500 boxes: pan | {"count":64,"median":16.7,"p95":33.4,"longest":50.1}
[computer] drawing takes 50.8 ms, 1.75×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 47.5 ms, 1.64×
[speed] 500 boxes: box | {"count":48,"median":33.3,"p95":83.3,"longest":99.9}
[computer] drawing takes 45.2 ms, 1.56×
[speed] 500 boxes: subsystem | {"count":81,"median":16.7,"p95":33.3,"longest":50.1}
[computer] drawing takes 46.7 ms, 1.61×
[speed] 500 boxes: arrange | {"ms":1835,"count":98,"median":16.7,"p95":16.8,"longest":183.4}
[computer] calculating takes 32.5 ms, 1.80×
[computer] drawing takes 47.7 ms, 1.65×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 42.9 ms, 1.48×
[speed] 150 of 5,000: zoom | {"count":87,"median":16.7,"p95":16.8,"longest":100}
[computer] drawing takes 52.7 ms, 1.82×
[speed] 150 of 5,000: box | {"count":87,"median":16.7,"p95":16.8,"longest":116.7}
[computer] drawing takes 52.9 ms, 1.82×
[speed] 150 of 5,000: subsystem | {"count":55,"median":16.7,"p95":66.6,"longest":116.8}
[computer] drawing takes 44.2 ms, 1.52×
     × follow the pointer at 30 frames a second or more 22250ms
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.8 ms, longest 33.3 ms
[computer] drawing takes 45.0 ms, 1.55×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 50.0 ms
[computer] drawing takes 42.7 ms, 1.47×
AssertionError: box, 95 of 100: expected 83.3 to be less than or equal to 78.72122844827591
      Tests  1 failed | 9 passed (10)
   Duration  195.63s (tests 98%, import 2%)
exit 1
13:16:54 end
```

```text
13:16:56 start r1-4-e hogs=4
[speed] 500 boxes: first picture | {"ms":388}
[computer] drawing takes 39.8 ms, 1.37×
[speed] 500 boxes: pan | {"count":76,"median":16.7,"p95":33.3,"longest":50}
[computer] drawing takes 44.0 ms, 1.52×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 45.0 ms, 1.55×
[speed] 500 boxes: box | {"count":55,"median":16.7,"p95":50.1,"longest":133.4}
[computer] drawing takes 41.5 ms, 1.43×
[speed] 500 boxes: subsystem | {"count":79,"median":16.7,"p95":33.4,"longest":66.8}
[computer] drawing takes 43.7 ms, 1.51×
[speed] 500 boxes: arrange | {"ms":1980,"count":102,"median":16.7,"p95":16.8,"longest":283.3}
[computer] calculating takes 32.3 ms, 1.79×
[computer] drawing takes 49.0 ms, 1.69×
[speed] 150 of 5,000: pan | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 50.0 ms, 1.72×
[speed] 150 of 5,000: zoom | {"count":89,"median":16.7,"p95":16.8,"longest":66.7}
[computer] drawing takes 50.8 ms, 1.75×
[speed] 150 of 5,000: box | {"count":78,"median":16.7,"p95":33.3,"longest":183.4}
[computer] drawing takes 54.0 ms, 1.86×
[speed] 150 of 5,000: subsystem | {"count":53,"median":16.7,"p95":66.7,"longest":133.3}
[computer] drawing takes 47.9 ms, 1.65×
[computer] calculating takes 31.7 ms, 1.76×
[computer] writing takes 93.9 ms, 1.96×
[limit] L: open | median 375.4 ms, longest 483.6 ms, limit 1000 ms, here 1761.6 ms | 375.4 480.1 387.8 413.4 332.6 346.2 327.6 483.6 347.6
[limit] L: command object.update | median 0.9 ms, longest 2.9 ms, limit 10 ms, here 17.6 ms | 2.9 0.9 0.8 0.9 0.9 0.8 0.7 0.9 0.8
[limit] L: command element.create | median 1.4 ms, longest 8.0 ms, limit 10 ms, here 17.6 ms | 8.0 1.5 1.5 1.4 1.5 1.3 1.3 1.3 1.4
[limit] L: write | median 112.4 ms, longest 136.8 ms, limit 100 ms, here 195.5 ms | 136.8 112.9 96.1 99.0 107.0 110.0 127.3 112.4 113.4
[limit] L: search | median 10.0 ms, longest 23.1 ms, limit 50 ms, here 88.1 ms | 15.3 6.9 23.1 9.0 4.4 14.6 10.0 10.3 8.5
[limit] L: search, many hits | median 2.5 ms, longest 2.8 ms, limit 50 ms, here 88.1 ms | 2.8 2.0 2.5 2.2 2.0 2.7 2.6 2.8 2.1
[computer] calculating takes 39.6 ms, 2.20×
[computer] writing takes 113.9 ms, 2.37×
[limit] V: open | median 408.9 ms, longest 549.5 ms, limit 1000 ms, here 2202.0 ms | 429.6 398.0 408.9 504.7 373.2 411.7 549.5 391.1 377.4
[limit] V: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms, here 22.0 ms | 0.9 0.7 0.8 0.6 0.7 0.7 0.7 0.7 0.7
[limit] V: command element.create | median 1.4 ms, longest 1.9 ms, limit 10 ms, here 22.0 ms | 1.9 1.3 1.4 1.3 1.6 1.4 1.4 1.4 1.3
[limit] V: command view.setNodes | median 48.4 ms, longest 58.8 ms, limit 51 ms, here 112.2 ms | 44.6 48.4 56.8 58.7 46.0 58.8 52.8 39.0 41.8
[limit] V: write | median 131.7 ms, longest 167.9 ms, limit 100 ms, here 237.3 ms | 131.7 128.5 167.3 127.5 124.8 155.0 167.9 119.2 144.8
[limit] V: search | median 8.5 ms, longest 15.2 ms, limit 50 ms, here 110.1 ms | 8.3 8.5 14.3 12.3 15.2 9.8 4.6 8.3 8.4
[limit] V: search, many hits | median 2.7 ms, longest 8.4 ms, limit 50 ms, here 110.1 ms | 2.1 3.3 2.7 8.4 2.3 8.1 2.5 7.2 2.0
[computer] calculating takes 32.1 ms, 1.78×
[computer] writing takes 91.8 ms, 1.91×
[limit] V500: open | median 349.2 ms, longest 467.3 ms, limit 1000 ms, here 1782.6 ms | 289.8 467.3 445.2 338.0 335.4 349.2 264.5 393.5 399.6
[limit] V500: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms, here 17.8 ms | 0.7 0.9 0.7 0.6 0.7 0.6 0.7 0.8 0.8
[limit] V500: command element.create | median 1.2 ms, longest 1.3 ms, limit 10 ms, here 17.8 ms | 1.2 1.3 1.2 1.3 1.2 1.2 1.1 1.2 1.3
[limit] V500: command view.setNodes | median 3.0 ms, longest 7.5 ms, limit 10 ms, here 17.8 ms | 6.7 7.5 6.6 3.0 2.9 2.8 2.9 3.0 3.6
[limit] V500: write | median 111.2 ms, longest 149.9 ms, limit 100 ms, here 191.3 ms | 106.5 149.9 111.2 105.8 90.8 117.6 110.9 116.6 122.6
[limit] V500: search | median 8.3 ms, longest 16.0 ms, limit 50 ms, here 89.1 ms | 8.2 11.4 4.5 8.5 8.3 4.3 8.4 16.0 4.6
[limit] V500: search, many hits | median 2.8 ms, longest 7.0 ms, limit 50 ms, here 89.1 ms | 2.7 7.0 3.0 2.5 2.8 6.1 3.3 2.5 2.5
[computer] calculating takes 32.1 ms, 1.78×
[computer] writing takes 91.7 ms, 1.91×
[limit] D: open | median 388.7 ms, longest 459.0 ms, limit 1000 ms, here 1781.2 ms | 388.7 459.0 392.7 354.6 374.5 429.9 281.3 447.0 333.4
[limit] D: command object.update | median 294.4 ms, longest 432.4 ms, no limit | 432.4 290.9 383.3 302.1 317.3 294.4 284.1 270.6 276.7
[limit] D: command element.create | median 394.3 ms, longest 523.0 ms, no limit | 405.5 320.6 408.3 394.3 331.5 379.6 372.8 431.0 523.0
[limit] D: write | median 109.1 ms, longest 145.7 ms, limit 100 ms, here 191.1 ms | 106.6 112.3 101.5 116.7 96.2 92.6 145.7 109.1 113.9
[limit] D: search | median 8.4 ms, longest 13.0 ms, limit 50 ms, here 89.1 ms | 4.1 4.2 9.4 8.4 4.2 9.5 10.0 4.3 13.0
[limit] D: search, many hits | median 2.3 ms, longest 3.0 ms, limit 50 ms, here 89.1 ms | 2.4 2.5 2.3 2.1 2.2 2.3 3.0 2.3 2.8
[computer] calculating in a window takes 27.8 ms, 2.06×
[limit] L: the whole model from the service to the window | median 187.8 ms, longest 2909.6 ms, limit 300 ms, here 617.8 ms | 2909.6 223.8 176.1 187.8 199.9 255.8 107.9 125.7 97.7
table with 5000 rows, wheel, linux: median 16.7 ms, 95 % 16.7 ms, longest 33.3 ms
[computer] drawing takes 60.0 ms, 2.07×
table with 5000 rows, ends, linux: median 16.7 ms, 95 % 16.8 ms, longest 83.3 ms
[computer] drawing takes 55.6 ms, 1.92×
      Tests  10 passed (10)
   Duration  197.38s (tests 98%, import 2%)
exit 0
13:20:14 end
```

Danach `graph-speed` sechsmal, gelaufen mit 26 fürs Zeichnen; nachgerechnet bestehen alle sechs auch mit 29:

```text
13:36:17 start r1g-4-f hogs=4
[speed] 500 boxes: first picture | {"ms":507}
[computer] drawing takes 47.1 ms, 1.81×
[speed] 500 boxes: pan | {"count":49,"median":33.3,"p95":66.6,"longest":116.6}
[computer] drawing takes 53.1 ms, 2.04×
[speed] 500 boxes: zoom | {"count":99,"median":16.7,"p95":16.7,"longest":33.4}
[computer] drawing takes 56.7 ms, 2.18×
[speed] 500 boxes: box | {"count":39,"median":33.4,"p95":83.3,"longest":133.3}
[computer] drawing takes 60.8 ms, 2.34×
[speed] 500 boxes: subsystem | {"count":66,"median":16.7,"p95":50,"longest":83.3}
[computer] drawing takes 57.1 ms, 2.20×
[speed] 500 boxes: arrange | {"ms":2619,"count":113,"median":16.7,"p95":33.4,"longest":450}
[computer] calculating takes 47.6 ms, 2.64×
[computer] drawing takes 47.5 ms, 1.83×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 59.2 ms, 2.28×
[speed] 150 of 5,000: zoom | {"count":96,"median":16.7,"p95":16.7,"longest":33.4}
[computer] drawing takes 58.3 ms, 2.24×
[speed] 150 of 5,000: box | {"count":83,"median":16.7,"p95":33.3,"longest":149.9}
[computer] drawing takes 52.7 ms, 2.03×
[speed] 150 of 5,000: subsystem | {"count":46,"median":16.7,"p95":99.9,"longest":166.7}
[computer] drawing takes 54.0 ms, 2.08×
      Tests  4 passed (4)
   Duration  79.06s (tests 99%, import 1%)
exit 0
13:37:36 end
```

```text
13:37:38 start r1g-4-g hogs=4
[speed] 500 boxes: first picture | {"ms":426}
[computer] drawing takes 47.3 ms, 1.82×
[speed] 500 boxes: pan | {"count":61,"median":16.7,"p95":50,"longest":50.1}
[computer] drawing takes 51.2 ms, 1.97×
[speed] 500 boxes: zoom | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 55.4 ms, 2.13×
[speed] 500 boxes: box | {"count":56,"median":16.8,"p95":50.1,"longest":66.7}
[computer] drawing takes 57.5 ms, 2.21×
[speed] 500 boxes: subsystem | {"count":67,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 57.5 ms, 2.21×
[speed] 500 boxes: arrange | {"ms":2313,"count":119,"median":16.7,"p95":16.8,"longest":249.9}
[computer] calculating takes 52.7 ms, 2.93×
[computer] drawing takes 52.7 ms, 2.03×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 57.7 ms, 2.22×
[speed] 150 of 5,000: zoom | {"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 51.7 ms, 1.99×
[speed] 150 of 5,000: box | {"count":85,"median":16.7,"p95":16.8,"longest":150.1}
[computer] drawing takes 50.0 ms, 1.92×
[speed] 150 of 5,000: subsystem | {"count":51,"median":16.7,"p95":66.7,"longest":150}
[computer] drawing takes 51.5 ms, 1.98×
      Tests  4 passed (4)
   Duration  77.82s (tests 98%, import 1%)
exit 0
13:38:57 end
```

```text
13:38:59 start r1g-4-h hogs=4
[speed] 500 boxes: first picture | {"ms":334}
[computer] drawing takes 44.4 ms, 1.71×
[speed] 500 boxes: pan | {"count":54,"median":33.3,"p95":50,"longest":66.7}
[computer] drawing takes 50.0 ms, 1.92×
[speed] 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":50}
[computer] drawing takes 55.0 ms, 2.12×
[speed] 500 boxes: box | {"count":52,"median":33.3,"p95":50,"longest":66.7}
[computer] drawing takes 50.6 ms, 1.95×
[speed] 500 boxes: subsystem | {"count":81,"median":16.7,"p95":33.4,"longest":66.6}
[computer] drawing takes 49.6 ms, 1.91×
[speed] 500 boxes: arrange | {"ms":1962,"count":103,"median":16.7,"p95":16.8,"longest":200}
[computer] calculating takes 34.3 ms, 1.90×
[computer] drawing takes 50.8 ms, 1.96×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 45.6 ms, 1.75×
[speed] 150 of 5,000: zoom | {"count":90,"median":16.7,"p95":16.7,"longest":83.3}
[computer] drawing takes 44.2 ms, 1.70×
[speed] 150 of 5,000: box | {"count":84,"median":16.7,"p95":33.2,"longest":116.6}
[computer] drawing takes 43.7 ms, 1.68×
[speed] 150 of 5,000: subsystem | {"count":49,"median":16.7,"p95":66.7,"longest":100.1}
[computer] drawing takes 45.2 ms, 1.74×
      Tests  4 passed (4)
   Duration  71.40s (tests 99%, import 1%)
exit 0
13:40:11 end
```

```text
13:40:13 start r1g-4-i hogs=4
[speed] 500 boxes: first picture | {"ms":358}
[computer] drawing takes 44.0 ms, 1.69×
[speed] 500 boxes: pan | {"count":63,"median":16.7,"p95":49.9,"longest":66.7}
[computer] drawing takes 50.4 ms, 1.94×
[speed] 500 boxes: zoom | {"count":96,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 51.0 ms, 1.96×
[speed] 500 boxes: box | {"count":63,"median":16.7,"p95":50,"longest":66.6}
[computer] drawing takes 46.0 ms, 1.77×
[speed] 500 boxes: subsystem | {"count":76,"median":16.7,"p95":33.4,"longest":50}
[computer] drawing takes 44.6 ms, 1.71×
[speed] 500 boxes: arrange | {"ms":2105,"count":103,"median":16.7,"p95":16.8,"longest":366.6}
[computer] calculating takes 32.7 ms, 1.81×
[computer] drawing takes 42.5 ms, 1.63×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 44.2 ms, 1.70×
[speed] 150 of 5,000: zoom | {"count":89,"median":16.7,"p95":16.8,"longest":66.7}
[computer] drawing takes 45.8 ms, 1.76×
[speed] 150 of 5,000: box | {"count":86,"median":16.7,"p95":16.7,"longest":133.4}
[computer] drawing takes 49.2 ms, 1.89×
[speed] 150 of 5,000: subsystem | {"count":51,"median":16.7,"p95":66.6,"longest":116.6}
[computer] drawing takes 49.6 ms, 1.91×
      Tests  4 passed (4)
   Duration  69.91s (tests 99%, import 1%)
exit 0
13:41:24 end
```

```text
13:41:26 start r1g-4-j hogs=4
[speed] 500 boxes: first picture | {"ms":435}
[computer] drawing takes 52.3 ms, 2.01×
[speed] 500 boxes: pan | {"count":69,"median":16.7,"p95":49.9,"longest":50.1}
[computer] drawing takes 46.5 ms, 1.79×
[speed] 500 boxes: zoom | {"count":97,"median":16.7,"p95":16.8,"longest":33.4}
[computer] drawing takes 51.9 ms, 1.99×
[speed] 500 boxes: box | {"count":51,"median":33.3,"p95":50.1,"longest":83.4}
[computer] drawing takes 48.1 ms, 1.85×
[speed] 500 boxes: subsystem | {"count":68,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 49.0 ms, 1.88×
[speed] 500 boxes: arrange | {"ms":2255,"count":117,"median":16.7,"p95":33.3,"longest":216.6}
[computer] calculating takes 39.4 ms, 2.19×
[computer] drawing takes 54.8 ms, 2.11×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 49.2 ms, 1.89×
[speed] 150 of 5,000: zoom | {"count":91,"median":16.7,"p95":16.7,"longest":83.3}
[computer] drawing takes 44.2 ms, 1.70×
[speed] 150 of 5,000: box | {"count":83,"median":16.7,"p95":33.3,"longest":116.7}
[computer] drawing takes 50.8 ms, 1.96×
[speed] 150 of 5,000: subsystem | {"count":52,"median":16.8,"p95":66.7,"longest":150}
[computer] drawing takes 58.7 ms, 2.26×
      Tests  4 passed (4)
   Duration  74.92s (tests 99%, import 1%)
exit 0
13:42:41 end
```

```text
13:42:43 start r1g-4-k hogs=4
[speed] 500 boxes: first picture | {"ms":468}
[computer] drawing takes 56.9 ms, 2.19×
[speed] 500 boxes: pan | {"count":58,"median":16.7,"p95":50,"longest":66.7}
[computer] drawing takes 60.6 ms, 2.33×
[speed] 500 boxes: zoom | {"count":96,"median":16.7,"p95":16.7,"longest":33.3}
[computer] drawing takes 54.6 ms, 2.10×
[speed] 500 boxes: box | {"count":48,"median":33.3,"p95":66.6,"longest":83.4}
[computer] drawing takes 50.2 ms, 1.93×
[speed] 500 boxes: subsystem | {"count":66,"median":16.7,"p95":50,"longest":83.3}
[computer] drawing takes 50.0 ms, 1.92×
[speed] 500 boxes: arrange | {"ms":2373,"count":111,"median":16.7,"p95":33.4,"longest":366.6}
[computer] calculating takes 36.6 ms, 2.03×
[computer] drawing takes 51.3 ms, 1.97×
[speed] 150 of 5,000: pan | {"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[computer] drawing takes 54.2 ms, 2.08×
[speed] 150 of 5,000: zoom | {"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] drawing takes 58.5 ms, 2.25×
[speed] 150 of 5,000: box | {"count":80,"median":16.7,"p95":33.3,"longest":166.7}
[computer] drawing takes 64.2 ms, 2.47×
[speed] 150 of 5,000: subsystem | {"count":47,"median":16.7,"p95":99.9,"longest":133.2}
[computer] drawing takes 62.3 ms, 2.40×
      Tests  4 passed (4)
   Duration  80.14s (tests 99%, import 1%)
exit 0
13:44:04 end
```

## 14. Runde 1: wie weit der Vergleich trägt (`TOO_BUSY`)

**Je Reihe.** Acht Mediane kurzer Reihen nacheinander (Rechnen je 18, Schreiben je neun Messungen), als Vielfaches des Üblichen, mit null bis zwölf rechnenden Prozessen daneben. Die Reihen liegen schon bei vier Prozessen bis zu 57 % auseinander, und das wird mit mehr Prozessen nicht deutlich schlechter. Der Satz aus Abschnitt 5 („bis zu acht Prozessen höchstens 11 % auseinander“) gilt also nur für den Morgen. Eine Grenze lässt sich daran nicht ablesen:

```text
0 beside | calculating | 0.88 0.89 0.84 0.92 0.89 0.95 0.94 0.93 | from 0.84 to 0.95, 13 % apart
0 beside | writing | 1.00 1.01 1.06 1.05 1.01 1.07 1.01 0.98 | from 0.98 to 1.07, 9 % apart
4 beside | calculating | 1.86 2.32 2.77 2.78 2.77 2.76 2.92 2.45 | from 1.86 to 2.92, 57 % apart
4 beside | writing | 1.97 2.39 1.91 1.92 2.13 2.86 2.83 2.66 | from 1.91 to 2.86, 49 % apart
5 beside | calculating | 2.89 3.05 2.91 2.75 2.71 2.70 2.46 1.84 | from 1.84 to 3.05, 66 % apart
5 beside | writing | 1.87 1.85 2.57 2.85 2.36 2.27 2.60 2.84 | from 1.85 to 2.85, 54 % apart
6 beside | calculating | 2.69 2.71 2.71 2.67 2.72 2.72 1.75 1.80 | from 1.75 to 2.72, 55 % apart
6 beside | writing | 3.12 2.20 2.10 2.39 2.04 2.00 2.22 2.66 | from 2.00 to 3.12, 56 % apart
7 beside | calculating | 2.47 2.00 2.33 1.86 1.94 3.42 3.45 3.34 | from 1.86 to 3.45, 85 % apart
7 beside | writing | 3.36 3.59 3.78 2.36 2.20 2.41 2.99 3.05 | from 2.20 to 3.78, 72 % apart
8 beside | calculating | 3.12 2.41 2.19 3.29 3.31 3.08 2.85 2.78 | from 2.19 to 3.31, 51 % apart
8 beside | writing | 3.16 3.32 3.71 2.53 2.33 2.01 3.18 3.44 | from 2.01 to 3.71, 85 % apart
9 beside | calculating | 2.67 3.24 2.37 2.22 3.36 2.42 2.97 2.45 | from 2.22 to 3.36, 51 % apart
9 beside | writing | 3.98 2.35 3.04 2.61 2.82 4.30 3.25 3.42 | from 2.35 to 4.30, 83 % apart
10 beside | calculating | 2.52 2.73 2.73 2.80 2.75 2.76 2.97 3.02 | from 2.52 to 3.02, 20 % apart
10 beside | writing | 2.98 3.11 3.57 3.60 3.25 3.59 4.33 3.90 | from 2.98 to 4.33, 45 % apart
11 beside | calculating | 4.06 4.04 4.12 3.97 2.71 2.77 2.74 2.58 | from 2.58 to 4.12, 60 % apart
11 beside | writing | 3.58 3.29 2.55 2.77 3.00 3.24 2.94 3.20 | from 2.55 to 3.58, 41 % apart
12 beside | calculating | 3.99 3.74 3.18 3.41 3.34 2.90 2.88 3.54 | from 2.88 to 3.99, 39 % apart
12 beside | writing | 3.79 3.48 3.96 3.01 3.39 4.91 3.90 3.31 | from 3.01 to 4.91, 63 % apart
```

**Gegen das Gemessene.** Entscheidend ist, ob das Gemessene dann genauso viel langsamer ist. Dafür habe ich jede Zeile des Dienstes über 15 ms (Laden, Schreiben, Kasten verschieben bei allen Lagen, Befehle mit beschädigter Zeile) durch ihren Vergleich geteilt und auf das Verhältnis ohne Last bezogen (Median der drei Läufe aus Abschnitt 12). 1,00 heißt: Der Vergleich sagt das Gemessene genau voraus; darunter erlaubt er zu viel, darüber zu wenig. Läufe: `r1-0-a` bis `c`, `r1-4-a` bis `c` und die vier unten:

```text
0-1.5: 33 Zeilen, gemessen / vorhergesagt von 0.93 bis 1.10, Median 1.00
1.5-2: 3 Zeilen, gemessen / vorhergesagt von 0.83 bis 0.94, Median 0.90
2-2.5: 21 Zeilen, gemessen / vorhergesagt von 0.73 bis 1.13, Median 0.84
2.5-3: 30 Zeilen, gemessen / vorhergesagt von 0.70 bis 1.09, Median 0.87
3-3.5: 9 Zeilen, gemessen / vorhergesagt von 0.89 bis 1.21, Median 0.98
3.5-4: 7 Zeilen, gemessen / vorhergesagt von 0.73 bis 1.18, Median 1.00
4-9: 7 Zeilen, gemessen / vorhergesagt von 0.79 bis 1.12, Median 0.81
```

Zwischen drei und vier (16 Zeilen) trägt der Vergleich so gut wie zwischen zwei und drei (51 Zeilen). Über dem Vierfachen gibt es nur sieben Zeilen. Daraus die Grenze 4. Gemessen ist das nur an Rechnen und Schreiben; fürs Zeichnen kam neben vier Prozessen höchstens rund das 2,5-Fache vor, darüber ist nichts gemessen. Mit 3 scheiterte dagegen schon ein Lauf neben vier Prozessen (`r1-4-a`).

```text
12:56:45 start band-6-a hogs=6
[computer] calculating takes 36.1 ms, 2.01×
[computer] writing takes 102.4 ms, 2.13×
[limit] L: open | median 432.2 ms, longest 620.8 ms, limit 1000 ms, here 2005.1 ms | 458.3 442.4 424.5 420.2 303.8 326.2 615.8 620.8 432.2
[limit] L: command object.update | median 0.9 ms, longest 7.4 ms, limit 10 ms, here 20.1 ms | 7.4 1.3 1.0 0.9 0.9 0.8 0.9 0.9 0.8
[limit] L: command element.create | median 1.5 ms, longest 4.5 ms, limit 10 ms, here 20.1 ms | 4.5 1.5 1.4 1.6 1.9 1.4 1.5 1.8 1.4
[limit] L: write | median 97.9 ms, longest 134.6 ms, limit 100 ms, here 213.3 ms | 98.5 80.5 85.6 104.2 97.9 85.4 134.6 128.4 82.1
[limit] L: search | median 9.8 ms, longest 15.2 ms, limit 50 ms, here 100.3 ms | 15.2 6.3 4.9 9.8 8.2 10.4 14.5 10.3 4.8
[limit] L: search, many hits | median 3.1 ms, longest 4.7 ms, limit 50 ms, here 100.3 ms | 2.7 2.0 3.9 2.5 2.0 4.5 4.7 3.1 3.7
[computer] calculating takes 37.1 ms, 2.06×
[computer] writing takes 126.0 ms, 2.62×
[limit] V: open | median 460.8 ms, longest 619.4 ms, limit 1000 ms, here 2059.9 ms | 619.4 424.3 454.5 453.1 460.8 577.3 588.5 470.8 411.3
[limit] V: command object.update | median 0.7 ms, longest 1.1 ms, limit 10 ms, here 20.6 ms | 1.1 0.7 0.7 0.8 0.7 0.7 1.0 0.7 0.7
[limit] V: command element.create | median 1.6 ms, longest 1.9 ms, limit 10 ms, here 20.6 ms | 1.9 1.2 1.6 1.7 1.3 1.3 1.8 1.8 1.3
[limit] V: command view.setNodes | median 48.9 ms, longest 69.5 ms, limit 51 ms, here 105.0 ms | 60.2 40.0 48.9 69.5 42.1 58.6 57.6 43.3 41.2
[limit] V: write | median 110.4 ms, longest 144.1 ms, limit 100 ms, here 262.5 ms | 103.4 114.2 104.5 144.1 95.0 135.9 111.7 110.4 94.4
[limit] V: search | median 8.3 ms, longest 16.4 ms, limit 50 ms, here 103.0 ms | 10.5 12.1 4.6 9.6 16.4 8.3 4.6 8.3 8.3
[limit] V: search, many hits | median 2.8 ms, longest 7.0 ms, limit 50 ms, here 103.0 ms | 3.1 2.6 2.8 2.8 3.6 7.0 2.8 2.4 2.3
[computer] calculating takes 46.0 ms, 2.55×
[computer] writing takes 109.2 ms, 2.27×
[limit] V500: open | median 536.3 ms, longest 625.9 ms, limit 1000 ms, here 2553.6 ms | 441.8 370.0 625.9 623.9 427.4 549.2 536.3 582.9 417.7
[limit] V500: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 25.5 ms | 0.8 0.7 0.9 0.9 0.8 0.7 0.8 0.8 0.9
[limit] V500: command element.create | median 1.4 ms, longest 1.8 ms, limit 10 ms, here 25.5 ms | 1.5 1.4 1.5 1.8 1.5 1.2 1.4 1.4 1.4
[limit] V500: command view.setNodes | median 3.4 ms, longest 8.3 ms, limit 10 ms, here 25.5 ms | 3.4 6.9 3.3 8.3 3.3 3.1 3.1 7.7 3.7
[limit] V500: write | median 135.9 ms, longest 206.3 ms, limit 100 ms, here 227.5 ms | 97.5 206.3 155.2 138.2 90.6 136.2 135.9 125.8 115.1
[limit] V500: search | median 8.4 ms, longest 10.5 ms, limit 50 ms, here 127.7 ms | 8.4 10.5 5.5 10.4 8.1 4.6 9.8 9.8 8.3
[limit] V500: search, many hits | median 2.9 ms, longest 7.0 ms, limit 50 ms, here 127.7 ms | 2.3 3.2 7.0 4.7 2.1 6.6 2.9 2.8 2.5
[computer] calculating takes 48.0 ms, 2.67×
[computer] writing takes 129.0 ms, 2.69×
[limit] D: open | median 463.2 ms, longest 622.3 ms, limit 1000 ms, here 2667.3 ms | 622.3 369.2 463.2 542.8 558.7 407.6 443.1 443.5 543.9
[limit] D: command object.update | median 524.5 ms, longest 551.0 ms, no limit | 503.3 524.5 537.9 551.0 527.8 527.3 397.7 387.9 241.5
[limit] D: command element.create | median 503.4 ms, longest 602.4 ms, no limit | 503.4 581.2 600.0 587.8 407.9 602.4 443.9 430.8 449.9
[limit] D: write | median 106.7 ms, longest 131.9 ms, limit 100 ms, here 268.8 ms | 104.0 92.7 120.6 117.5 131.9 129.5 106.7 92.4 88.4
[limit] D: search | median 10.0 ms, longest 11.8 ms, limit 50 ms, here 133.4 ms | 9.9 4.4 8.7 11.6 10.0 10.0 4.6 10.7 11.8
[limit] D: search, many hits | median 3.1 ms, longest 9.9 ms, limit 50 ms, here 133.4 ms | 3.1 9.9 3.9 4.5 2.1 2.9 2.5 4.9 3.1
[computer] calculating in a window takes 24.4 ms, 1.81×
[limit] L: the whole model from the service to the window | median 98.9 ms, longest 343.3 ms, limit 300 ms, here 542.2 ms | 180.0 314.9 98.9 140.4 69.8 54.9 72.6 71.8 343.3
      Tests  5 passed (5)
   Duration  102.37s (tests 99%, import 1%)
exit 0
12:58:28 end
```

```text
12:58:30 start band-8-a hogs=8
[computer] calculating takes 47.9 ms, 2.66×
[computer] writing takes 134.1 ms, 2.79×
[limit] L: open | median 612.6 ms, longest 700.1 ms, limit 1000 ms, here 2663.7 ms | 541.2 654.6 654.9 700.1 464.3 452.9 523.6 671.5 612.6
[limit] L: command object.update | median 1.0 ms, longest 3.7 ms, limit 10 ms, here 26.6 ms | 3.7 1.0 1.1 1.0 1.0 1.1 0.7 0.8 1.0
[limit] L: command element.create | median 1.6 ms, longest 3.2 ms, limit 10 ms, here 26.6 ms | 3.2 1.8 1.7 1.5 1.6 1.5 1.4 1.4 1.6
[limit] L: write | median 139.9 ms, longest 170.3 ms, limit 100 ms, here 279.3 ms | 159.7 133.5 131.0 153.0 170.3 139.9 116.7 93.8 158.2
[limit] L: search | median 16.7 ms, longest 30.3 ms, limit 50 ms, here 133.2 ms | 30.3 18.2 5.3 14.9 12.6 11.7 16.7 26.4 19.0
[limit] L: search, many hits | median 3.0 ms, longest 12.3 ms, limit 50 ms, here 133.2 ms | 12.3 2.2 2.3 2.7 3.0 2.4 3.4 7.4 3.1
[computer] calculating takes 53.0 ms, 2.95×
[computer] writing takes 134.2 ms, 2.79×
[limit] V: open | median 573.6 ms, longest 859.6 ms, limit 1000 ms, here 2946.0 ms | 475.1 515.3 528.9 573.6 426.1 859.6 742.4 676.2 708.7
[limit] V: command object.update | median 0.8 ms, longest 0.9 ms, limit 10 ms, here 29.5 ms | 0.7 0.7 0.9 0.8 0.7 0.8 0.8 0.8 0.7
[limit] V: command element.create | median 1.4 ms, longest 1.5 ms, limit 10 ms, here 29.5 ms | 1.5 1.4 1.5 1.4 1.5 1.4 1.3 1.5 1.3
[limit] V: command view.setNodes | median 67.6 ms, longest 83.1 ms, limit 51 ms, here 150.2 ms | 82.0 80.2 49.7 67.6 83.1 54.6 75.8 52.1 62.0
[limit] V: write | median 165.6 ms, longest 367.1 ms, limit 100 ms, here 279.5 ms | 165.5 174.6 165.6 214.5 179.0 157.5 139.9 367.1 125.0
[limit] V: search | median 12.9 ms, longest 20.5 ms, limit 50 ms, here 147.3 ms | 4.4 15.6 14.0 4.6 10.3 14.0 10.0 20.5 12.9
[limit] V: search, many hits | median 2.8 ms, longest 12.7 ms, limit 50 ms, here 147.3 ms | 2.3 12.7 2.6 2.8 2.8 2.6 7.9 3.5 2.4
[computer] calculating takes 49.3 ms, 2.74×
[computer] writing takes 143.5 ms, 2.99×
[limit] V500: open | median 492.6 ms, longest 811.6 ms, limit 1000 ms, here 2739.1 ms | 469.5 513.4 475.3 462.1 448.7 668.4 615.4 492.6 811.6
[limit] V500: command object.update | median 0.7 ms, longest 1.1 ms, limit 10 ms, here 27.4 ms | 1.1 0.7 0.7 0.7 0.9 0.8 0.7 0.7 0.8
[limit] V500: command element.create | median 1.6 ms, longest 2.3 ms, limit 10 ms, here 27.4 ms | 2.0 1.6 1.6 1.6 1.5 2.3 1.3 1.4 1.2
[limit] V500: command view.setNodes | median 3.2 ms, longest 11.3 ms, limit 10 ms, here 27.4 ms | 2.7 3.2 3.1 3.3 4.0 11.3 2.8 2.9 3.2
[limit] V500: write | median 137.8 ms, longest 241.3 ms, limit 100 ms, here 298.9 ms | 126.9 137.8 208.9 91.7 178.2 191.1 127.6 241.3 89.3
[limit] V500: search | median 12.4 ms, longest 17.3 ms, limit 50 ms, here 137.0 ms | 12.4 4.5 4.4 8.8 6.2 13.9 17.3 15.6 13.3
[limit] V500: search, many hits | median 2.8 ms, longest 12.7 ms, limit 50 ms, here 137.0 ms | 2.3 2.5 12.7 3.1 4.5 2.6 2.8 2.5 3.0
[computer] calculating takes 53.8 ms, 2.99×
[computer] writing takes 148.2 ms, 3.09×
[limit] D: open | median 636.8 ms, longest 654.5 ms, limit 1000 ms, here 2988.6 ms | 516.8 652.0 603.8 419.1 654.5 636.8 569.0 648.2 644.1
[limit] D: command object.update | median 574.9 ms, longest 767.1 ms, no limit | 597.1 379.8 574.9 498.4 767.1 551.0 670.2 573.8 605.0
[limit] D: command element.create | median 538.0 ms, longest 743.5 ms, no limit | 620.5 451.1 511.7 599.6 676.9 463.5 743.5 538.0 490.0
[limit] D: write | median 129.8 ms, longest 180.7 ms, limit 100 ms | 124.7 107.1 88.1 168.7 130.5 129.8 180.7 104.9 164.0
[limit] D: search | median 13.1 ms, longest 25.8 ms, limit 50 ms, here 149.4 ms | 8.3 8.6 8.6 4.9 17.9 14.6 25.8 14.1 13.1
[limit] D: search, many hits | median 3.4 ms, longest 12.5 ms, limit 50 ms, here 149.4 ms | 11.4 8.7 2.2 2.5 3.6 3.3 3.4 12.5 2.7
[computer] calculating in a window takes 17.0 ms, 1.26×
[limit] L: the whole model from the service to the window | median 99.6 ms, longest 385.1 ms, limit 300 ms, here 377.8 ms | 208.4 226.2 131.8 97.4 99.6 73.1 51.4 58.5 385.1
     × D: held against the limits 32002ms
Error: This computer is too busy to measure anything: writing takes 148.2 ms, 3.09×, and beyond 3 times nobody can tell. …
      Tests  1 failed | 4 passed (5)
   Duration  117.73s (tests 98%, import 1%)
exit 1
13:00:29 end
```

```text
13:00:31 start band-10-a hogs=10
[computer] calculating takes 64.2 ms, 3.57×
[computer] writing takes 185.8 ms, 3.87×
[limit] L: open | median 841.6 ms, longest 1003.9 ms, limit 1000 ms | 906.3 1003.9 841.6 859.3 655.3 737.9 733.7 593.4 948.7
[limit] L: command object.update | median 1.0 ms, longest 11.2 ms, limit 10 ms | 11.2 1.1 0.9 1.1 1.1 0.9 0.6 0.9 1.0
[limit] L: command element.create | median 1.6 ms, longest 2.5 ms, limit 10 ms | 2.5 1.9 1.6 1.4 1.6 1.2 1.3 2.0 1.6
[limit] L: write | median 154.2 ms, longest 182.0 ms, limit 100 ms | 146.7 182.0 164.5 173.4 181.8 121.3 78.3 140.9 154.2
[limit] L: search | median 14.6 ms, longest 28.1 ms, limit 50 ms | 28.1 23.1 10.7 23.2 13.8 14.6 12.7 22.4 12.6
[limit] L: search, many hits | median 2.5 ms, longest 13.7 ms, limit 50 ms | 13.7 2.3 2.3 2.5 3.3 2.3 2.4 3.1 4.3
[computer] calculating takes 72.1 ms, 4.01×
[computer] writing takes 173.5 ms, 3.61×
[limit] V: open | median 726.1 ms, longest 1062.7 ms, limit 1000 ms | 702.2 726.1 683.1 716.1 932.6 871.1 444.8 1062.7 993.6
[limit] V: command object.update | median 0.9 ms, longest 1.6 ms, limit 10 ms | 0.9 0.7 0.8 0.8 0.9 0.9 0.8 1.6 1.0
[limit] V: command element.create | median 1.5 ms, longest 1.9 ms, limit 10 ms | 1.5 1.3 1.5 1.5 1.8 1.4 1.9 1.6 1.7
[limit] V: command view.setNodes | median 82.2 ms, longest 92.4 ms, limit 51 ms | 86.2 65.6 73.4 73.6 92.4 90.3 82.2 91.6 79.1
[limit] V: write | median 197.5 ms, longest 271.4 ms, limit 100 ms | 166.1 204.4 144.3 168.1 207.9 197.5 182.6 247.1 271.4
[limit] V: search | median 14.9 ms, longest 37.1 ms, limit 50 ms | 14.9 4.7 4.6 14.4 15.2 5.1 16.1 37.1 23.0
[limit] V: search, many hits | median 3.0 ms, longest 16.2 ms, limit 50 ms | 2.2 2.7 2.8 3.3 3.0 2.1 16.2 3.2 12.1
[computer] calculating takes 57.5 ms, 3.20×
[computer] writing takes 184.1 ms, 3.84×
[limit] V500: open | median 659.3 ms, longest 820.1 ms, limit 1000 ms | 623.1 792.1 474.9 797.4 651.8 527.4 685.9 820.1 659.3
[limit] V500: command object.update | median 0.8 ms, longest 1.0 ms, limit 10 ms | 0.6 0.8 0.9 0.8 0.8 0.8 1.0 0.7 0.7
[limit] V500: command element.create | median 1.4 ms, longest 2.6 ms, limit 10 ms | 1.3 1.6 1.6 1.4 1.3 1.3 2.6 1.5 1.2
[limit] V500: command view.setNodes | median 4.4 ms, longest 12.2 ms, limit 10 ms | 3.0 12.1 3.1 3.4 10.3 3.9 4.4 12.2 10.9
[limit] V500: write | median 146.9 ms, longest 196.1 ms, limit 100 ms | 196.1 149.2 89.0 102.4 146.9 177.3 163.2 142.5 126.9
[limit] V500: search | median 14.7 ms, longest 22.2 ms, limit 50 ms | 18.7 14.9 9.1 9.4 12.9 10.2 14.7 22.2 18.8
[limit] V500: search, many hits | median 3.8 ms, longest 16.9 ms, limit 50 ms | 12.0 3.8 12.5 3.5 3.3 3.1 16.9 13.2 3.0
[computer] calculating takes 58.6 ms, 3.25×
[computer] writing takes 210.6 ms, 4.39×
[limit] D: open | median 685.3 ms, longest 949.2 ms, limit 1000 ms | 654.2 601.9 860.8 688.4 741.9 685.1 527.1 949.2 685.3
[limit] D: command object.update | median 730.4 ms, longest 847.7 ms, no limit | 797.2 571.6 764.2 651.2 823.7 847.7 728.6 673.9 730.4
[limit] D: command element.create | median 801.3 ms, longest 951.6 ms, no limit | 883.6 725.6 767.0 872.7 776.8 951.6 904.7 801.3 699.9
[limit] D: write | median 168.9 ms, longest 303.2 ms, limit 100 ms | 136.1 235.9 303.2 164.3 117.9 89.1 205.6 168.9 199.2
[limit] D: search | median 14.7 ms, longest 26.9 ms, limit 50 ms | 23.9 14.7 26.9 5.3 14.0 8.9 22.7 22.8 10.1
[limit] D: search, many hits | median 4.4 ms, longest 12.6 ms, limit 50 ms | 3.3 12.6 3.6 11.5 3.0 3.7 4.7 4.4 4.9
[computer] calculating in a window takes 16.5 ms, 1.22×
[limit] L: the whole model from the service to the window | median 169.6 ms, longest 290.3 ms, limit 300 ms, here 366.7 ms | 273.2 203.3 169.7 169.6 55.6 45.7 45.9 50.0 290.3
     × L: held against the limits 26056ms
     × V: held against the limits 30617ms
     × V500: held against the limits 27115ms
     × D: held against the limits 40158ms
Error: This computer is too busy to measure anything: calculating takes 64.2 ms, 3.57×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 72.1 ms, 4.01×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 57.5 ms, 3.20×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 58.6 ms, 3.25×, and beyond 3 times nobody can te …
      Tests  4 failed | 1 passed (5)
   Duration  141.32s (tests 98%, import 1%)
exit 1
13:02:54 end
```

```text
13:02:56 start band-12-a hogs=12
[computer] calculating takes 73.0 ms, 4.06×
[computer] writing takes 241.4 ms, 5.03×
[limit] L: open | median 962.1 ms, longest 1228.0 ms, limit 1000 ms | 876.9 1228.0 962.1 1002.9 856.3 661.7 1112.7 972.9 868.5
[limit] L: command object.update | median 1.0 ms, longest 3.0 ms, limit 10 ms | 3.0 1.2 1.0 0.9 0.9 0.9 0.9 1.0 1.0
[limit] L: command element.create | median 1.6 ms, longest 3.5 ms, limit 10 ms | 3.5 1.8 1.7 1.6 1.5 1.5 1.6 1.6 1.6
[limit] L: write | median 209.6 ms, longest 414.2 ms, limit 100 ms | 210.2 209.6 195.6 208.2 142.8 122.3 211.5 215.3 414.2
[limit] L: search | median 15.0 ms, longest 39.1 ms, limit 50 ms | 39.1 29.0 12.1 10.7 4.5 15.0 9.0 15.6 19.2
[limit] L: search, many hits | median 7.5 ms, longest 17.0 ms, limit 50 ms | 17.0 2.2 10.3 2.7 2.6 17.0 7.5 12.1 2.7
[computer] calculating takes 89.9 ms, 4.99×
[computer] writing takes 190.3 ms, 3.96×
[limit] V: open | median 1046.7 ms, longest 1227.0 ms, limit 1000 ms | 1200.3 1227.0 1046.7 747.5 1101.1 831.1 841.8 1084.1 881.9
[limit] V: command object.update | median 0.9 ms, longest 1.0 ms, limit 10 ms | 1.0 0.9 0.9 0.9 0.9 0.9 0.8 0.8 1.0
[limit] V: command element.create | median 1.6 ms, longest 1.9 ms, limit 10 ms | 1.9 1.4 1.6 1.5 1.7 1.5 1.6 1.4 1.6
[limit] V: command view.setNodes | median 105.9 ms, longest 194.4 ms, limit 51 ms | 145.6 94.2 61.1 95.3 194.4 108.8 79.8 105.9 135.8
[limit] V: write | median 233.9 ms, longest 283.9 ms, limit 100 ms | 261.3 283.9 138.9 233.9 249.9 276.0 214.1 160.1 172.9
[limit] V: search | median 18.6 ms, longest 26.4 ms, limit 50 ms | 14.3 18.6 12.4 15.5 25.8 23.8 10.4 26.4 24.6
[limit] V: search, many hits | median 3.0 ms, longest 4.1 ms, limit 50 ms | 3.0 3.3 3.5 2.8 4.1 3.0 2.8 3.3 2.8
[computer] calculating takes 60.0 ms, 3.33×
[computer] writing takes 180.1 ms, 3.75×
[limit] V500: open | median 793.5 ms, longest 998.2 ms, limit 1000 ms | 998.2 911.7 989.1 801.5 740.6 641.3 651.8 707.6 793.5
[limit] V500: command object.update | median 0.7 ms, longest 0.9 ms, limit 10 ms | 0.9 0.7 0.9 0.8 0.6 0.7 0.6 0.7 0.8
[limit] V500: command element.create | median 1.4 ms, longest 1.7 ms, limit 10 ms | 1.7 1.4 1.5 1.3 1.3 1.3 1.2 1.5 1.5
[limit] V500: command view.setNodes | median 3.8 ms, longest 11.2 ms, limit 10 ms | 3.9 3.1 4.0 5.8 3.8 2.9 3.1 2.9 11.2
[limit] V500: write | median 178.6 ms, longest 230.8 ms, limit 100 ms | 201.3 220.7 178.6 221.9 171.2 161.9 178.3 178.5 230.8
[limit] V500: search | median 14.7 ms, longest 18.7 ms, limit 50 ms | 17.0 14.7 18.7 8.7 16.7 4.9 13.0 12.9 17.3
[limit] V500: search, many hits | median 3.2 ms, longest 3.8 ms, limit 50 ms | 3.5 3.8 3.8 3.3 2.5 2.8 3.2 2.8 3.2
[computer] calculating takes 60.2 ms, 3.34×
[computer] writing takes 176.3 ms, 3.67×
[limit] D: open | median 710.1 ms, longest 1016.5 ms, limit 1000 ms | 1016.5 710.1 679.3 831.2 622.0 678.1 690.5 717.7 902.5
[limit] D: command object.update | median 673.8 ms, longest 921.8 ms, no limit | 606.1 641.3 673.8 617.0 698.5 726.9 586.3 921.8 826.4
[limit] D: command element.create | median 703.3 ms, longest 939.9 ms, no limit | 595.3 727.6 716.8 703.3 700.9 745.7 679.6 661.6 939.9
[limit] D: write | median 205.5 ms, longest 221.3 ms, limit 100 ms | 205.5 160.8 209.1 221.3 213.6 166.9 208.5 145.9 120.3
[limit] D: search | median 10.6 ms, longest 28.0 ms, limit 50 ms | 10.6 28.0 22.9 8.9 5.5 8.9 14.8 5.1 21.4
[limit] D: search, many hits | median 2.8 ms, longest 3.5 ms, limit 50 ms | 3.5 3.1 2.4 2.6 2.6 3.2 2.8 2.7 3.0
[computer] calculating in a window takes 26.6 ms, 1.97×
[limit] L: the whole model from the service to the window | median 123.2 ms, longest 341.7 ms, limit 300 ms, here 591.1 ms | 233.3 123.2 213.3 82.0 54.8 51.5 48.3 341.7 129.2
     × L: held against the limits 31440ms
     × V: held against the limits 36571ms
     × V500: held against the limits 29782ms
     × D: held against the limits 38644ms
Error: This computer is too busy to measure anything: calculating takes 73.0 ms, 4.06×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 89.9 ms, 4.99×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 60.0 ms, 3.33×, and beyond 3 times nobody can te …
Error: This computer is too busy to measure anything: calculating takes 60.2 ms, 3.34×, and beyond 3 times nobody can te …
      Tests  4 failed | 1 passed (5)
   Duration  153.65s (tests 98%, import 2%)
exit 1
13:05:31 end
```

## 15. Runde 1: die Probe des Prüf-Agenten

`e1.diff` mit 60 Stücken von 12 ms, alle 2 ms, nach jedem `element.create`. Vor der Korrektur bestand der Test hier. Jetzt scheitert er in jedem der sieben Läufe. Allein scheitern alle vier Projekte, unter Last eines bis drei der vier: Die Stücke dauern nach der Uhr immer 12 ms, werden unter Last also nicht länger, während die erlaubte Zeit steigt. Die ersten beiden Läufe rechnen noch mit 43 fürs Schreiben.

```text
12:18:58 start probe-0 hogs=0
[computer] writing takes 57.6 ms, 1.34×
[limit] L: write | median 178.1 ms, longest 184.5 ms, limit 100 ms, here 134.0 ms | 182.8 179.7 150.4 160.6 136.1 124.4 179.7 178.1 184.5
[computer] writing takes 57.0 ms, 1.33×
[limit] V: write | median 189.7 ms, longest 249.8 ms, limit 100 ms, here 132.7 ms | 152.5 194.7 179.6 169.1 206.5 189.7 190.2 249.8 154.7
[computer] writing takes 60.0 ms, 1.40×
[limit] V500: write | median 173.6 ms, longest 209.0 ms, limit 100 ms, here 139.6 ms | 164.4 182.9 166.6 166.9 191.7 184.9 173.6 209.0 173.0
[computer] writing takes 56.9 ms, 1.32×
[limit] D: write | median 164.3 ms, longest 205.2 ms, limit 100 ms, here 132.3 ms | 159.6 174.7 205.2 191.4 164.3 138.1 161.2 178.3 163.1
      Tests  4 failed | 1 passed (5)
```

```text
12:31:31 start r1probe-0-a hogs=0
[computer] writing takes 68.9 ms, 1.43×
[limit] L: write | median 222.0 ms, longest 237.7 ms, limit 100 ms, here 143.5 ms | 237.7 222.0 193.5 216.5 222.1 216.3 218.4 223.8 222.8
[computer] writing takes 69.1 ms, 1.44×
[limit] V: write | median 253.4 ms, longest 277.1 ms, limit 100 ms, here 144.0 ms | 218.5 273.6 245.4 243.2 209.7 253.7 277.1 257.7 253.4
[computer] writing takes 65.8 ms, 1.37×
[limit] V500: write | median 232.8 ms, longest 308.9 ms, limit 100 ms, here 137.0 ms | 229.0 215.4 238.7 213.7 232.8 299.3 308.9 244.0 209.5
[computer] writing takes 71.6 ms, 1.49×
[limit] D: write | median 211.8 ms, longest 324.1 ms, limit 100 ms, here 149.3 ms | 211.8 230.8 205.8 196.5 205.5 212.6 256.5 324.1 210.1
      Tests  4 failed | 1 passed (5)
```

```text
13:33:11 start r1probe-0-c hogs=0
[computer] writing takes 47.7 ms, 0.99×
[limit] L: write | median 162.2 ms, longest 191.2 ms, limit 100 ms | 148.0 145.5 145.2 191.2 157.4 178.4 175.3 164.0 162.2
[computer] writing takes 52.5 ms, 1.09×
[limit] V: write | median 168.2 ms, longest 210.8 ms, limit 100 ms, here 109.4 ms | 150.2 166.8 208.7 181.2 168.9 210.8 166.9 168.2 154.5
[computer] writing takes 48.3 ms, 1.01×
[limit] V500: write | median 150.5 ms, longest 177.5 ms, limit 100 ms, here 100.6 ms | 149.3 177.5 164.6 162.9 150.5 148.1 147.1 159.2 148.2
[computer] writing takes 51.6 ms, 1.07×
[limit] D: write | median 160.0 ms, longest 194.4 ms, limit 100 ms, here 107.5 ms | 147.8 136.4 174.4 149.5 160.0 194.4 134.2 189.8 162.9
      Tests  4 failed | 1 passed (5)
```

```text
12:20:13 start probe-4 hogs=4
[computer] writing takes 93.7 ms, 2.18×
[limit] L: write | median 215.6 ms, longest 248.6 ms, limit 100 ms, here 217.9 ms | 247.7 200.6 241.1 212.8 208.3 248.6 162.8 215.6 235.6
[computer] writing takes 85.9 ms, 2.00×
[limit] V: write | median 187.6 ms, longest 228.1 ms, limit 100 ms, here 199.7 ms | 171.8 178.5 215.8 201.1 162.4 228.1 217.1 185.8 187.6
[computer] writing takes 81.9 ms, 1.91×
[limit] V500: write | median 207.5 ms, longest 248.2 ms, limit 100 ms, here 190.6 ms | 204.2 188.3 133.5 220.0 207.5 205.0 208.0 248.2 208.7
[computer] writing takes 97.2 ms, 2.26×
[limit] D: write | median 225.0 ms, longest 343.6 ms, limit 100 ms, here 225.9 ms | 225.0 203.1 237.2 203.1 187.8 243.4 142.8 248.7 343.6
      Tests  1 failed | 4 passed (5)
```

```text
12:32:55 start r1probe-4-a hogs=4
[computer] writing takes 131.4 ms, 2.74×
[limit] L: write | median 284.1 ms, longest 309.6 ms, limit 100 ms, here 273.7 ms | 203.2 309.6 295.3 289.7 298.5 284.1 214.1 226.8 235.0
[computer] writing takes 128.4 ms, 2.68×
[limit] V: write | median 276.2 ms, longest 340.1 ms, limit 100 ms, here 267.5 ms | 306.8 276.0 207.9 268.6 303.9 340.1 266.1 276.2 333.1
[computer] writing takes 126.5 ms, 2.64×
[limit] V500: write | median 215.0 ms, longest 318.6 ms, limit 100 ms, here 263.5 ms | 215.0 239.9 192.2 205.8 255.3 176.0 273.5 318.6 205.0
[computer] writing takes 143.5 ms, 2.99×
[limit] D: write | median 261.3 ms, longest 287.6 ms, limit 100 ms, here 298.9 ms | 235.8 285.3 240.9 287.6 223.8 274.3 261.3 263.8 215.0
      Tests  2 failed | 3 passed (5)
```

```text
12:34:49 start r1probe-4-b hogs=4
[computer] writing takes 114.1 ms, 2.38×
[limit] L: write | median 256.5 ms, longest 291.4 ms, limit 100 ms, here 237.8 ms | 255.0 291.4 284.8 251.2 236.2 278.2 256.5 288.5 212.1
[computer] writing takes 140.4 ms, 2.93×
[limit] V: write | median 276.5 ms, longest 317.9 ms, limit 100 ms, here 292.5 ms | 292.4 276.5 207.9 285.7 271.8 281.9 317.9 269.1 266.3
[computer] writing takes 101.1 ms, 2.11×
[limit] V500: write | median 258.9 ms, longest 291.7 ms, limit 100 ms, here 210.6 ms | 236.8 264.9 281.8 258.9 291.7 223.6 184.0 220.6 260.3
[computer] writing takes 134.6 ms, 2.80×
[limit] D: write | median 211.2 ms, longest 271.1 ms, limit 100 ms, here 280.5 ms | 197.7 153.2 237.2 188.3 219.8 212.3 211.2 207.0 271.1
      Tests  2 failed | 3 passed (5)
```

```text
13:34:23 start r1probe-4-c hogs=4
[computer] writing takes 135.4 ms, 2.82×
[limit] L: write | median 233.0 ms, longest 314.7 ms, limit 100 ms, here 282.1 ms | 237.6 222.6 314.7 145.2 233.0 195.4 255.5 197.1 285.7
[computer] writing takes 103.3 ms, 2.15×
[limit] V: write | median 261.2 ms, longest 301.0 ms, limit 100 ms, here 215.2 ms | 171.4 301.0 241.4 258.2 280.4 199.3 261.2 280.6 288.8
[computer] writing takes 103.3 ms, 2.15×
[limit] V500: write | median 251.8 ms, longest 282.8 ms, limit 100 ms, here 215.2 ms | 189.3 251.8 251.8 267.0 133.9 274.6 282.8 264.1 226.3
[computer] writing takes 105.5 ms, 2.20×
[limit] D: write | median 245.2 ms, longest 287.7 ms, limit 100 ms, here 219.8 ms | 249.3 229.0 225.3 223.0 193.3 287.7 267.5 245.2 247.3
      Tests  3 failed | 2 passed (5)
```

## 16. Runde 1: Gegenprobe mit verlangsamtem Code

Die Änderungen aus Abschnitt 6. Allein, alle zehn Tests scheitern an ihrer Grenze (`here` beim Zeichnen mit 29):

```text
13:20:14 start r1slow-0-a hogs=0
[computer] calculating takes 16.3 ms, 0.91×
[computer] writing takes 46.2 ms, 0.96×
[limit] L: open | median 2770.2 ms, longest 2816.6 ms, limit 1000 ms | 2223.9 2251.6 2764.9 2814.7 2800.5 2758.2 2816.6 2810.6 2770.2
[limit] L: command object.update | median 29.4 ms, longest 29.7 ms, limit 10 ms | 28.6 24.2 29.7 29.7 29.5 29.6 29.3 29.2 29.4
[limit] L: command element.create | median 30.0 ms, longest 30.3 ms, limit 10 ms | 27.8 24.0 30.0 29.9 30.3 30.0 30.3 30.3 29.9
[limit] L: write | median 266.1 ms, longest 273.6 ms, limit 100 ms | 219.9 269.2 266.1 271.3 273.6 264.1 264.5 265.1 266.5
[limit] L: search | median 148.0 ms, longest 150.2 ms, limit 50 ms | 119.0 147.7 149.2 148.7 148.0 148.4 147.4 150.2 147.7
[limit] L: search, many hits | median 144.2 ms, longest 145.7 ms, limit 50 ms | 114.1 143.8 144.0 144.9 144.1 144.2 144.8 145.7 144.6
[computer] calculating takes 16.6 ms, 0.92×
[computer] writing takes 48.2 ms, 1.00×
[limit] V: open | median 2808.0 ms, longest 2883.1 ms, limit 1000 ms | 2768.8 2727.6 2749.8 2788.0 2825.4 2814.5 2842.2 2808.0 2883.1
[limit] V: command object.update | median 29.7 ms, longest 30.5 ms, limit 10 ms | 29.4 29.1 29.6 30.5 30.1 30.1 29.5 30.3 29.7
[limit] V: command element.create | median 30.0 ms, longest 31.7 ms, limit 10 ms | 30.0 29.6 30.1 30.0 31.7 29.9 30.7 30.7 29.9
[limit] V: command view.setNodes | median 144.2 ms, longest 163.7 ms, limit 51 ms | 143.9 143.4 143.7 163.7 150.8 151.9 144.8 141.9 144.2
[limit] V: write | median 273.5 ms, longest 291.9 ms, limit 100 ms, here 100.4 ms | 265.9 267.0 270.0 290.3 273.5 274.7 275.4 291.9 271.1
[limit] V: search | median 152.2 ms, longest 154.7 ms, limit 50 ms | 148.3 148.6 148.1 154.7 152.5 152.2 153.3 153.4 150.0
[limit] V: search, many hits | median 144.9 ms, longest 149.7 ms, limit 50 ms | 143.9 144.1 146.4 144.4 144.9 149.7 144.9 145.0 145.0
[computer] calculating takes 16.8 ms, 0.93×
[computer] writing takes 49.0 ms, 1.02×
[limit] V500: open | median 2795.7 ms, longest 2878.1 ms, limit 1000 ms | 2773.4 2860.5 2771.1 2770.4 2768.8 2795.7 2878.1 2798.6 2802.7
[limit] V500: command object.update | median 29.5 ms, longest 32.3 ms, limit 10 ms | 29.3 29.1 32.3 29.1 29.7 29.5 31.8 29.4 30.1
[limit] V500: command element.create | median 29.8 ms, longest 32.4 ms, limit 10 ms | 32.4 29.7 29.8 29.8 29.8 32.1 29.9 29.8 29.7
[limit] V500: command view.setNodes | median 126.8 ms, longest 136.9 ms, limit 10 ms | 125.5 125.3 136.5 125.7 125.4 126.9 136.9 126.8 127.7
[limit] V500: write | median 269.4 ms, longest 275.4 ms, limit 100 ms, here 102.1 ms | 274.3 267.1 271.0 269.4 270.5 275.4 268.5 268.7 266.5
[limit] V500: search | median 148.8 ms, longest 151.5 ms, limit 50 ms | 148.9 145.7 151.2 146.8 146.6 147.5 149.5 148.8 151.5
[limit] V500: search, many hits | median 145.7 ms, longest 146.6 ms, limit 50 ms | 144.3 143.9 144.4 144.4 145.7 146.0 146.6 146.1 145.9
[computer] calculating takes 17.6 ms, 0.98×
[computer] writing takes 50.6 ms, 1.05×
[limit] D: open | median 2782.1 ms, longest 3018.5 ms, limit 1000 ms | 2831.9 2767.9 2762.4 2774.1 3018.5 2793.7 2752.2 2799.4 2782.1
[limit] D: command object.update | median 214.9 ms, longest 271.8 ms, no limit | 231.5 209.7 219.2 222.8 201.3 271.8 207.0 214.9 200.4
[limit] D: command element.create | median 231.9 ms, longest 288.5 ms, no limit | 227.6 221.8 270.3 229.4 236.1 240.1 288.5 231.9 228.4
[limit] D: write | median 271.4 ms, longest 282.1 ms, limit 100 ms, here 105.3 ms | 269.9 267.7 267.8 268.8 282.1 271.4 275.7 276.4 271.9
[limit] D: search | median 150.7 ms, longest 163.5 ms, limit 50 ms | 150.7 146.8 154.9 147.2 153.2 160.2 163.5 148.6 146.7
[limit] D: search, many hits | median 144.4 ms, longest 146.8 ms, limit 50 ms | 145.7 144.4 145.5 146.8 144.4 144.3 144.0 144.6 144.1
[computer] calculating in a window takes 15.2 ms, 1.13×
[limit] L: the whole model from the service to the window | median 841.7 ms, longest 907.4 ms, limit 300 ms, here 337.8 ms | 907.4 831.5 845.7 836.5 841.7 825.4 835.5 862.5 885.5
     × L: held against the limits 40233ms
     × V: held against the limits 45063ms
     × V500: held against the limits 44544ms
     × D: held against the limits 45908ms
     × the whole model arrives, checked and ready to use, held against its limit 16777ms
[speed] 500 boxes: first picture | {"ms":4454}
[computer] drawing takes 36.5 ms, 1.26×
[speed] 500 boxes: pan | {"count":19,"median":100,"p95":116.7,"longest":116.8}
[computer] drawing takes 37.7 ms, 1.30×
[speed] 500 boxes: zoom | {"count":20,"median":100,"p95":100,"longest":100.1}
[computer] drawing takes 36.9 ms, 1.27×
[speed] 500 boxes: box | {"count":21,"median":100,"p95":133.3,"longest":150.1}
[computer] drawing takes 35.0 ms, 1.21×
[speed] 500 boxes: subsystem | {"count":24,"median":100,"p95":116.6,"longest":133.3}
[computer] drawing takes 36.0 ms, 1.24×
[speed] 500 boxes: arrange | {"ms":4821,"count":49,"median":99.9,"p95":116.7,"longest":250}
[computer] calculating takes 19.7 ms, 1.09×
[computer] drawing takes 33.5 ms, 1.16×
[speed] 150 of 5,000: pan | {"count":21,"median":100,"p95":100.1,"longest":100.1}
[computer] drawing takes 30.4 ms, 1.05×
[speed] 150 of 5,000: zoom | {"count":21,"median":99.9,"p95":100,"longest":100.1}
[computer] drawing takes 30.8 ms, 1.06×
[speed] 150 of 5,000: box | {"count":21,"median":100,"p95":116.7,"longest":183.3}
[computer] drawing takes 33.3 ms, 1.15×
[speed] 150 of 5,000: subsystem | {"count":21,"median":100,"p95":150,"longest":166.6}
[computer] drawing takes 34.2 ms, 1.18×
     × can be seen for the first time within 1.5 seconds 9214ms
     × follow the pointer at 30 frames a second or more 29072ms
     × are arranged within 2 seconds, while the window stays usable 11125ms
     × follow the pointer at 50 frames a second or more 28596ms
table with 5000 rows, wheel, linux: median 100.0 ms, 95 % 116.7 ms, longest 166.6 ms
[computer] drawing takes 38.1 ms, 1.31×
   × 5,000 rows move evenly, and only those in sight are drawn 58974ms
AssertionError: expected 4454 to be less than or equal to 1885.6681034482754
AssertionError: pan, median: expected 100 to be less than or equal to 43.42575862068968
AssertionError: pan, 95 of 100: expected 116.7 to be less than or equal to 65.65870689655176
AssertionError: zoom, median: expected 100 to be less than or equal to 42.4683879310345
AssertionError: zoom, 95 of 100: expected 100 to be less than or equal to 64.21118534482761
AssertionError: box, median: expected 100 to be less than or equal to 40.30890517241381
AssertionError: box, 95 of 100: expected 133.3 to be less than or equal to 60.946099137931064
AssertionError: subsystem, median: expected 100 to be less than or equal to 41.50813793103444
AssertionError: subsystem, 95 of 100: expected 116.6 to be less than or equal to 62.759310344827526
AssertionError: expected 4821 to be less than or equal to 2183.8153333333644
AssertionError: pan, median: expected 100 to be less than or equal to 20.975862068965526
AssertionError: zoom, median: expected 99.9 to be less than or equal to 21.263793103448265
AssertionError: box, median: expected 100 to be less than or equal to 22.98793103448276
AssertionError: subsystem, median: expected 100 to be less than or equal to 23.56206896551725
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
AssertionError: expected 100 to be less than or equal to 26.292241379310294
      Tests  10 failed (10)
   Duration  356.32s (tests 99%, import 1%)
exit 1
13:26:10 end
```

Unter Last (vier Prozesse), gelaufen mit 26 fürs Zeichnen; mit 29 wären die erlaubten Zeiten noch kleiner. Neun scheitern an ihrer Grenze. Die Tabelle scheiterte hier an einem Klick nach 10 Sekunden, weil auch der Graph auf der Seite davor verlangsamt war:

```text
13:26:12 start r1slow-4-a hogs=4
[computer] calculating takes 42.4 ms, 2.36×
[computer] writing takes 102.5 ms, 2.13×
[limit] L: open | median 3848.4 ms, longest 4043.3 ms, limit 1000 ms, here 2357.4 ms | 2796.6 3049.3 3891.7 3848.4 3609.2 4024.1 4043.3 3826.7 3907.4
[limit] L: command object.update | median 59.5 ms, longest 65.4 ms, limit 10 ms, here 23.6 ms | 49.6 51.9 57.9 59.5 59.9 57.6 63.3 61.4 65.4
[limit] L: command element.create | median 54.2 ms, longest 64.6 ms, limit 10 ms, here 23.6 ms | 53.6 44.7 58.3 58.3 64.6 53.9 54.2 57.9 53.9
[limit] L: write | median 417.0 ms, longest 467.0 ms, limit 100 ms, here 213.5 ms | 380.9 422.8 393.7 467.0 417.0 336.8 445.6 322.6 443.2
[limit] L: search | median 253.4 ms, longest 314.8 ms, limit 50 ms, here 117.9 ms | 223.4 207.4 253.4 276.3 280.5 271.3 314.8 230.9 230.0
[limit] L: search, many hits | median 245.4 ms, longest 270.5 ms, limit 50 ms, here 117.9 ms | 226.7 245.4 233.2 255.9 224.0 268.6 270.5 223.1 265.6
[computer] calculating takes 37.7 ms, 2.09×
[computer] writing takes 114.4 ms, 2.38×
[limit] V: open | median 3862.7 ms, longest 4162.3 ms, limit 1000 ms, here 2092.0 ms | 3590.7 3955.2 3974.6 3862.7 4162.3 3800.5 3750.0 3835.9 4072.5
[limit] V: command object.update | median 57.0 ms, longest 75.4 ms, limit 10 ms, here 20.9 ms | 53.2 57.0 61.8 57.1 53.2 43.6 53.2 75.4 59.4
[limit] V: command element.create | median 59.1 ms, longest 62.8 ms, limit 10 ms, here 20.9 ms | 58.0 59.9 62.8 59.1 60.1 60.1 54.1 58.4 53.9
[limit] V: command view.setNodes | median 264.9 ms, longest 296.3 ms, limit 51 ms, here 106.6 ms | 264.9 279.9 260.2 296.3 263.9 267.7 208.8 225.1 276.3
[limit] V: write | median 431.6 ms, longest 529.5 ms, limit 100 ms, here 238.4 ms | 392.8 403.9 460.9 460.8 487.0 529.5 431.6 394.2 367.6
[limit] V: search | median 266.0 ms, longest 314.8 ms, limit 50 ms, here 104.6 ms | 266.0 265.1 308.2 236.6 299.5 254.9 259.7 314.8 307.2
[limit] V: search, many hits | median 244.5 ms, longest 286.1 ms, limit 50 ms, here 104.6 ms | 224.5 255.9 236.7 244.5 286.1 268.5 205.2 179.3 253.1
[computer] calculating takes 49.0 ms, 2.72×
[computer] writing takes 120.6 ms, 2.51×
[limit] V500: open | median 3971.3 ms, longest 4561.4 ms, limit 1000 ms, here 2724.5 ms | 3803.7 4561.4 3985.9 4128.0 4209.7 3971.3 3825.8 3875.5 3808.5
[limit] V500: command object.update | median 61.2 ms, longest 63.5 ms, limit 10 ms, here 27.2 ms | 61.2 63.5 59.5 63.4 59.4 63.5 57.3 63.1 57.1
[limit] V500: command element.create | median 64.1 ms, longest 64.3 ms, limit 10 ms, here 27.2 ms | 57.5 64.2 64.3 64.1 64.1 64.2 57.9 58.0 62.4
[limit] V500: command view.setNodes | median 239.6 ms, longest 267.8 ms, limit 10 ms, here 27.2 ms | 246.6 251.6 200.5 239.6 267.8 200.1 220.5 194.9 243.7
[limit] V500: write | median 398.2 ms, longest 533.0 ms, limit 100 ms, here 251.1 ms | 395.8 408.3 343.3 398.2 420.2 422.7 364.1 533.0 378.6
[limit] V500: search | median 263.2 ms, longest 281.2 ms, limit 50 ms, here 136.2 ms | 263.2 268.4 260.1 277.1 261.5 231.4 243.4 281.2 267.2
[limit] V500: search, many hits | median 264.5 ms, longest 313.5 ms, limit 50 ms, here 136.2 ms | 272.1 251.8 264.5 313.5 267.5 251.5 262.6 231.1 302.8
[computer] calculating takes 41.7 ms, 2.32×
[computer] writing takes 140.7 ms, 2.93×
[limit] D: open | median 3972.3 ms, longest 4278.4 ms, limit 1000 ms, here 2319.0 ms | 3972.3 4056.9 4068.3 4117.5 4278.4 3828.6 3800.5 3859.4 3686.1
[limit] D: command object.update | median 357.5 ms, longest 528.9 ms, no limit | 438.2 406.3 528.9 289.8 378.4 357.5 274.3 276.7 297.5
[limit] D: command element.create | median 418.6 ms, longest 486.6 ms, no limit | 434.1 459.3 316.0 486.6 454.4 418.6 373.4 293.5 283.2
[limit] D: write | median 417.3 ms, longest 494.8 ms, limit 100 ms, here 293.1 ms | 396.5 482.6 377.9 417.3 420.7 392.8 405.7 492.6 494.8
[limit] D: search | median 238.4 ms, longest 299.1 ms, limit 50 ms, here 116.0 ms | 238.4 271.0 220.7 299.1 221.6 210.7 270.9 217.3 256.6
[limit] D: search, many hits | median 290.7 ms, longest 302.7 ms, limit 50 ms, here 116.0 ms | 257.6 268.0 302.7 290.7 249.4 294.1 290.9 291.2 290.5
[computer] calculating in a window takes 20.3 ms, 1.50×
[limit] L: the whole model from the service to the window | median 851.9 ms, longest 1174.1 ms, limit 300 ms, here 451.1 ms | 1174.1 835.3 886.6 851.9 841.7 846.7 872.2 875.4 837.6
     × L: held against the limits 57280ms
     × V: held against the limits 64324ms
     × V500: held against the limits 65542ms
     × D: held against the limits 66719ms
     × the whole model arrives, checked and ready to use, held against its limit 17429ms
[speed] 500 boxes: first picture | {"ms":4516}
[computer] drawing takes 51.5 ms, 1.98×
[speed] 500 boxes: pan | {"count":18,"median":100,"p95":166.6,"longest":183.4}
[computer] drawing takes 62.9 ms, 2.42×
[speed] 500 boxes: zoom | {"count":19,"median":100,"p95":116.7,"longest":150}
[computer] drawing takes 60.4 ms, 2.32×
[speed] 500 boxes: box | {"count":18,"median":116.7,"p95":200,"longest":200}
[computer] drawing takes 53.3 ms, 2.05×
[speed] 500 boxes: subsystem | {"count":21,"median":100,"p95":116.7,"longest":116.7}
[computer] drawing takes 54.2 ms, 2.08×
[speed] 500 boxes: arrange | {"ms":8199,"count":60,"median":116.7,"p95":216.6,"longest":466.6}
[computer] calculating takes 32.9 ms, 1.83×
[computer] drawing takes 69.2 ms, 2.66×
[speed] 150 of 5,000: pan | {"count":20,"median":100,"p95":133.3,"longest":133.3}
[computer] drawing takes 58.5 ms, 2.25×
[speed] 150 of 5,000: zoom | {"count":19,"median":100,"p95":133.4,"longest":149.9}
[computer] drawing takes 52.7 ms, 2.03×
[speed] 150 of 5,000: box | {"count":21,"median":100,"p95":150,"longest":250}
[computer] drawing takes 54.6 ms, 2.10×
[speed] 150 of 5,000: subsystem | {"count":21,"median":100,"p95":183.4,"longest":216.6}
[computer] drawing takes 58.5 ms, 2.25×
     × can be seen for the first time within 1.5 seconds 10606ms
     × follow the pointer at 30 frames a second or more 34801ms
     × are arranged within 2 seconds, while the window stays usable 17790ms
     × follow the pointer at 50 frames a second or more 35202ms
   × 5,000 rows move evenly, and only those in sight are drawn 10005ms
AssertionError: expected 4516 to be less than or equal to 2968.629807692308
AssertionError: pan, median: expected 100 to be less than or equal to 80.81836538461535
AssertionError: pan, 95 of 100: expected 166.6 to be less than or equal to 122.19543269230765
AssertionError: zoom, median: expected 100 to be less than or equal to 77.60843269230767
AssertionError: box, median: expected 116.7 to be less than or equal to 68.51014423076911
AssertionError: box, 95 of 100: expected 200 to be less than or equal to 103.58569711538443
AssertionError: subsystem, median: expected 100 to be less than or equal to 69.5795865384614
AssertionError: subsystem, 95 of 100: expected 116.7 to be less than or equal to 105.20266826923056
AssertionError: expected 8199 to be less than or equal to 3650.1835555552843
AssertionError: pan, median: expected 100 to be less than or equal to 45.0298076923077
AssertionError: zoom, median: expected 100 to be less than or equal to 40.54423076923078
AssertionError: box, median: expected 100 to be less than or equal to 41.98557692307692
AssertionError: subsystem, median: expected 100 to be less than or equal to 45.02980769230768
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
Error: Over the limit:
      Tests  10 failed (10)
   Duration  417.89s (tests 99%, import 1%)
exit 1
13:33:11 end
```

Die Tabelle deshalb noch einmal, nur sie verlangsamt; sie scheitert an ihrer Grenze:

```text
13:45:26 start r1slowtable-4-c hogs=4
table with 5000 rows, wheel, linux: median 100.0 ms, 95 % 133.3 ms, longest 199.9 ms
[computer] drawing takes 71.0 ms, 2.73×
   × 5,000 rows move evenly, and only those in sight are drawn 64271ms
AssertionError: expected 100 to be less than or equal to 54.64615384615389
      Tests  1 failed (1)
   Duration  77.26s (tests 97%, import 2%, transform 1%)
exit 1
13:46:44 end
```

## 17. Runde 1: „500 boxes“ bei GitHub

Mac auf `32d96f0`, erster und zweiter Lauf, mit dem zweiten Fenster neben dem Fenster der Anwendung. Beide rot:

```text
[speed] darwin arm64 | 500 boxes: first picture | {"ms":400}
[speed] darwin arm64 | 500 boxes: pan | {"count":83,"median":16.7,"p95":33.7,"longest":64.5}
[speed] darwin arm64 | 500 boxes: zoom | {"count":66,"median":17.4,"p95":33.4,"longest":116.7}
[speed] darwin arm64 | 500 boxes: box | {"count":61,"median":18.7,"p95":63.7,"longest":68.4}
[speed] darwin arm64 | 500 boxes: subsystem | {"count":91,"median":16.7,"p95":20,"longest":36.1}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":1179,"count":61,"median":16.6,"p95":30.4,"longest":169.5}
AssertionError: box, 95 of 100: expected 63.7 to be less than or equal to 50.5
```

```text
[speed] darwin arm64 | 500 boxes: first picture | {"ms":416}
[speed] darwin arm64 | 500 boxes: pan | {"count":81,"median":16.8,"p95":33.5,"longest":35.1}
[speed] darwin arm64 | 500 boxes: zoom | {"count":60,"median":18.2,"p95":65.9,"longest":103}
[speed] darwin arm64 | 500 boxes: box | {"count":65,"median":17.5,"p95":47.9,"longest":66.3}
[speed] darwin arm64 | 500 boxes: subsystem | {"count":66,"median":18.6,"p95":50,"longest":68.5}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":1147,"count":60,"median":16.7,"p95":21.5,"longest":133.1}
AssertionError: zoom, 95 of 100: expected 65.9 to be less than or equal to 50.5
```

Linux und Windows auf `1167f73`, wo es das zweite Fenster erst nach dem Messen gibt (Lauf 52970779256). Der Mac-Auftrag dieses Laufs bekam keinen Rechner:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":212}
[speed] linux x64 | 500 boxes: pan | {"count":93,"median":16.7,"p95":16.7,"longest":33.3}
[speed] linux x64 | 500 boxes: zoom | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"count":88,"median":16.7,"p95":16.8,"longest":50}
[speed] linux x64 | 500 boxes: subsystem | {"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: arrange | {"ms":772,"count":43,"median":16.7,"p95":16.8,"longest":99.9}
```

```text
[speed] win32 x64 | 500 boxes: first picture | {"ms":202}
[speed] win32 x64 | 500 boxes: pan | {"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: zoom | {"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: box | {"count":93,"median":15.6,"p95":15.7,"longest":62.6}
[speed] win32 x64 | 500 boxes: subsystem | {"count":101,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: arrange | {"ms":640,"count":46,"median":15.6,"p95":15.7,"longest":109.4}
```

Alle drei auf `38548e7` (Lauf 52975890473, alles grün); hier der Mac:

```text
[speed] darwin arm64 | 500 boxes: first picture | {"ms":280}
[speed] darwin arm64 | 500 boxes: pan | {"count":88,"median":16.7,"p95":31.4,"longest":36}
[speed] darwin arm64 | 500 boxes: zoom | {"count":73,"median":18.5,"p95":34.6,"longest":67.3}
[speed] darwin arm64 | 500 boxes: box | {"count":70,"median":18.2,"p95":36.2,"longest":52}
[speed] darwin arm64 | 500 boxes: subsystem | {"count":90,"median":16.7,"p95":20.3,"longest":35.5}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":888,"count":47,"median":16.7,"p95":18.8,"longest":114.7}
```

## 18. Runde 1: die fünf Befehle auf `38548e7`

```text
38548e7 The usual time for drawing is the one measured at GitHub
check exit 0 72 s
test exit 0 215 s
app:build exit 0 6 s
app:self-test exit 0 1 s
test:app exit 0 925 s
```

Dahinter im Protokoll der Sperre:

```text
{"start":"2026-12-31T13:47:56.834Z","waitedSeconds":0.005,"ranSeconds":214.743,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
{"start":"2026-12-31T13:51:38.966Z","waitedSeconds":0.005,"ranSeconds":924.853,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"…/agent-a681c63ad135f1e9f","exit":0}
```

## 19. Runde 2: die fünf Befehle auf `a445bf4`

```text
check exit 0 60 s
test exit 0 184 s
app:build exit 0 5 s
app:self-test exit 0 2 s
test:app exit 0 925 s
```
