# Messwerte AP3

Die Abschnitte 1 bis 4 gehören zu Runde 0 (Stand `54cb317`), die Abschnitte 5 bis 12 zur Korrekturrunde 1, die Abschnitte 13 bis 18 zur Korrekturrunde 2, die Abschnitte 19 bis 21 zur Korrekturrunde 3. Wo beide dasselbe messen, gilt Runde 2.

Rechner der Sitzung (Linux, 4 Kerne). „Vorher“ ist die Basis `5b25737`, „nachher“ der Stand `54cb317`, beide für sich gebaut. Gemessen am 01.01.2027 zwischen 01:31 und 01:36 UTC, abwechselnd, ohne einen vollen Lauf daneben.

## 1. Bildzeiten im Überblick

Drei Läufe von `graph-speed.test.ts` je Stand. Je Zeile: Median / 95 % der Bilder, und in Klammern die Zahl der Bilder in 1,5 Sekunden (mehr ist besser). Bildzeiten sind auf diesem Rechner immer Vielfache von 16,7 ms; deshalb zeigt die Zahl der Bilder einen Unterschied früher als der Median.

| Messung | Grenze (Median / 95 %) | vorher | nachher |
| --- | --- | --- | --- |
| 500 Kästen: Verschieben | 33,4 / 50,5 | 16,7 / 16,8 (94); 16,7 / 16,7 (94); 16,7 / 16,8 (92) | 16,7 / 16,8 (91); 16,7 / 16,7 (93); 16,7 / 16,7 (93) |
| 500 Kästen: Zoomen | 33,4 / 50,5 | 16,7 / 16,7 (94); 16,7 / 16,7 (94); 16,7 / 16,7 (94) | 16,7 / 16,7 (93); 16,7 / 16,7 (93); 16,7 / 16,7 (93) |
| 500 Kästen: einen Kasten ziehen | 33,4 / 50,5 | 16,7 / 33,3 (83); 16,7 / 16,8 (89); 16,7 / 33,4 (79) | 16,7 / 16,8 (93); 16,7 / 16,7 (94); 16,7 / 16,8 (96) |
| 500 Kästen: ein Subsystem ziehen | 33,4 / 50,5 | 16,7 / 16,7 (94); 16,7 / 16,8 (95); 16,7 / 16,8 (95) | 16,7 / 16,7 (94); 16,7 / 16,8 (93); 16,7 / 16,8 (94) |
| 141 Kästen im großen Projekt: Verschieben | 20 / – | 16,7 / 16,7 (94); 16,7 / 16,7 (94); 16,7 / 16,8 (94) | 16,7 / 16,7 (94); 16,7 / 16,8 (94); 16,7 / 16,7 (94) |
| 141 Kästen: Zoomen | 20 / – | 16,7 / 16,7 (91); 16,7 / 16,7 (92); 16,7 / 16,7 (92) | 16,7 / 16,7 (91); 16,7 / 16,8 (92); 16,7 / 16,7 (92) |
| 141 Kästen: einen Kasten ziehen | 20 / – | 16,7 / 16,8 (91); 16,7 / 16,8 (89); 16,7 / 16,7 (91) | 16,7 / 16,7 (90); 16,7 / 16,7 (90); 16,7 / 16,8 (92) |
| 141 Kästen: ein Subsystem ziehen | 20 / – | 16,7 / 33,3 (78); 16,7 / 33,4 (70); 16,7 / 50 (68) | 16,8 / 50,1 (55); 16,8 / 50,1 (60); 16,7 / 50 (59) |
| 500 Kästen: erste Darstellung | 1.500 ms | 266; 239; 243 | 260; 259; 259 |
| 500 Kästen: „Arrange“ | 2.000 ms | 871; 857; 832 | 975; 913; 996 |

Lesart: Einen Kasten zu ziehen war bei 500 Kästen schneller (im Mittel 94 statt 84 Bilder). Schlechter wurden drei Werte: ein Subsystem im großen Projekt ziehen (58 statt 72 Bilder), „Arrange“ (961 statt 853 ms, +13 %) und die erste Darstellung (259 statt 249 ms, +4 %). Der Rest ist gleich.

## 2. Die reine Funktion allein

`routeLines` ohne Fenster, in Node. „all“: alle Linien ganz neu (Median aus 10 Läufen nach 5 zum Warmlaufen; der allererste Aufruf nach dem Start dauerte 93 ms bei 500 Kästen). „drag“: ein Kasten oder ein Subsystem wird 120-mal versetzt, jeweils um rund 13 px. `EL-300` ist ein Kasten, `EL-040` ein Subsystem mit zehn Kästen, `EL-002` im großen Projekt eine Baugruppe mit zehn zugeklappten Subsystemen. „new routes“: wie viele Linien danach anders laufen und neu gezeichnet werden.

```text
Fri Jan  1 01:31:00 UTC 2027
## vorher (5b25737)
[pure] {"elements":500} boxes 523 lines 792 | all: median 2.63 ms, p95 3.42, longest 4.92 
[pure] {"elements":500} boxes 523 lines 792 | drag EL-300: median 0.11 ms, p95 0.34, longest 0.48 new routes per frame 1.0
[pure] {"elements":500} boxes 523 lines 792 | drag EL-040: median 0.14 ms, p95 0.24, longest 1.07 new routes per frame 21.0
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | all: median 2.17 ms, p95 2.76, longest 3.46 
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-080: median 0.08 ms, p95 0.11, longest 0.24 new routes per frame 5.0
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-002: median 0.56 ms, p95 1.22, longest 1.72 new routes per frame 173.0
## nachher (54cb317)
[pure] {"elements":500} boxes 523 lines 792 | all: median 36.05 ms, p95 37.45, longest 45.34 
[pure] {"elements":500} boxes 523 lines 792 | drag EL-300: median 3.21 ms, p95 4.88, longest 5.79 new routes per frame 6.3
[pure] {"elements":500} boxes 523 lines 792 | drag EL-040: median 6.43 ms, p95 9.70, longest 14.32 new routes per frame 29.6
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | all: median 25.76 ms, p95 30.68, longest 32.81 
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-080: median 1.21 ms, p95 2.24, longest 3.46 new routes per frame 8.2
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-002: median 15.38 ms, p95 20.27, longest 25.00 new routes per frame 205.2
```

## 3. Ecken, Länge, Beschriftungen

Gerechnet über `routeLines` und `createLabels`, ohne Fenster. „pairs on each other“: Paare von Beschriftungen, die einander überdecken; das regelt bisher nichts.

```text
vorher
sample stored:    56 lines, 106 corners, length 29226, labels 8 of 8 shown, pairs on each other 1
sample arranged:  56 lines, 104 corners, length 51989, labels 8 of 8 shown, pairs on each other 0
sample no places: 32 lines,  58 corners, length 16750, labels 8 of 8 shown, pairs on each other 1
500 boxes:       792 lines, 1188 corners, length 1009428, labels 474 of 477 shown, pairs on each other 60
nachher
sample stored:    56 lines, 109 corners, length 31452, labels 7 of 8 shown, pairs on each other 1
sample arranged:  56 lines,  93 corners, length 55230, labels 8 of 8 shown, pairs on each other 0
sample no places: 32 lines,  55 corners, length 17532, labels 7 of 8 shown, pairs on each other 1
500 boxes:       792 lines, 1660 corners, length 1202079, labels 448 of 477 shown, pairs on each other 66
```

## 4. Rohdaten der Bildzeiten

```text
Fri Jan  1 01:31:05 UTC 2027
### nachher
[speed] linux x64 | 500 boxes: first picture | {"ms":260}
[computer] linux x64 | drawing takes 26.7 ms, 0.92 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":91,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 28.7 ms, 0.99 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 30.6 ms, 1.06 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 30.4 ms, 1.05 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 31.0 ms, 1.07 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":975,"count":52,"median":16.7,"p95":16.7,"longest":166.7}
[computer] linux x64 | calculating takes 17.3 ms, 0.96 times as long as usual
[computer] linux x64 | drawing takes 30.8 ms, 1.06 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 29.0 ms, 1.00 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] linux x64 | drawing takes 29.0 ms, 1.00 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":83.4}
[computer] linux x64 | drawing takes 31.7 ms, 1.09 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":55,"median":16.8,"p95":50.1,"longest":83.4}
[computer] linux x64 | drawing takes 32.9 ms, 1.14 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:31:58 UTC 2027
### vorher
[speed] linux x64 | 500 boxes: first picture | {"ms":266}
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":83,"median":16.7,"p95":33.3,"longest":50}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 27.1 ms, 0.93 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":871,"count":46,"median":16.7,"p95":16.7,"longest":116.7}
[computer] linux x64 | calculating takes 16.1 ms, 0.89 times as long as usual
[computer] linux x64 | drawing takes 27.3 ms, 0.94 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 26.5 ms, 0.91 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] linux x64 | drawing takes 26.7 ms, 0.92 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.8,"longest":66.6}
[computer] linux x64 | drawing takes 27.1 ms, 0.93 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":78,"median":16.7,"p95":33.3,"longest":66.7}
[computer] linux x64 | drawing takes 27.3 ms, 0.94 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:32:50 UTC 2027
### nachher
[speed] linux x64 | 500 boxes: first picture | {"ms":259}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 28.7 ms, 0.99 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 27.7 ms, 0.96 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.8,"longest":33.4}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":913,"count":52,"median":16.7,"p95":16.7,"longest":150}
[computer] linux x64 | calculating takes 14.7 ms, 0.81 times as long as usual
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":33.2}
[computer] linux x64 | drawing takes 27.3 ms, 0.94 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":66.6}
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":60,"median":16.8,"p95":50.1,"longest":66.7}
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:33:42 UTC 2027
### vorher
[speed] linux x64 | 500 boxes: first picture | {"ms":239}
[computer] linux x64 | drawing takes 26.3 ms, 0.91 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 26.2 ms, 0.91 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 26.7 ms, 0.92 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":89,"median":16.7,"p95":16.8,"longest":50}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":95,"median":16.7,"p95":16.8,"longest":33.2}
[computer] linux x64 | drawing takes 28.1 ms, 0.97 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":857,"count":46,"median":16.7,"p95":16.8,"longest":133.3}
[computer] linux x64 | calculating takes 16.1 ms, 0.89 times as long as usual
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.7,"longest":33.2}
[computer] linux x64 | drawing takes 27.7 ms, 0.96 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":16.8,"longest":83.4}
[computer] linux x64 | drawing takes 30.2 ms, 1.04 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":70,"median":16.7,"p95":33.4,"longest":50.1}
[computer] linux x64 | drawing takes 30.0 ms, 1.03 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:34:33 UTC 2027
### nachher
[speed] linux x64 | 500 boxes: first picture | {"ms":259}
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 26.7 ms, 0.92 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":96,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 27.1 ms, 0.93 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":33.4}
[computer] linux x64 | drawing takes 28.5 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":996,"count":55,"median":16.7,"p95":16.8,"longest":149.9}
[computer] linux x64 | calculating takes 16.6 ms, 0.92 times as long as usual
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 27.3 ms, 0.94 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.7,"longest":33.4}
[computer] linux x64 | drawing takes 27.5 ms, 0.95 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":66.7}
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":59,"median":16.7,"p95":50,"longest":83.2}
[computer] linux x64 | drawing takes 28.1 ms, 0.97 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:35:25 UTC 2027
### vorher
[speed] linux x64 | 500 boxes: first picture | {"ms":243}
[computer] linux x64 | drawing takes 28.8 ms, 0.99 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":92,"median":16.7,"p95":16.8,"longest":33.4}
[computer] linux x64 | drawing takes 28.5 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 28.5 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":79,"median":16.7,"p95":33.4,"longest":50}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":95,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 28.3 ms, 0.98 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":832,"count":46,"median":16.7,"p95":16.7,"longest":116.6}
[computer] linux x64 | calculating takes 15.7 ms, 0.87 times as long as usual
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] linux x64 | drawing takes 27.1 ms, 0.93 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 27.1 ms, 0.93 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":66.6}
[computer] linux x64 | drawing takes 30.8 ms, 1.06 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":68,"median":16.7,"p95":50,"longest":83.3}
[computer] linux x64 | drawing takes 32.7 ms, 1.13 times as long as usual
      Tests  4 passed (4)
Fri Jan  1 01:36:18 UTC 2027
```

## 5. Wie Abschnitt 2 gemessen wurde

Diese Datei lag für die Messung in beiden Ständen unter `packages/ui/src/graph/` und lief mit `npx vitest run`. Sie gehört nicht zum Code.

```ts
import { createGraphProject } from '@platform/testing';
import { it } from 'vitest';
import { moveBoxes, placeBoxes } from './placement.ts';
import { routeLines } from './routes.ts';
import { readStructure } from './structure.ts';
import { isGraphView, settingsOf } from './view-settings.ts';
const med = (l: number[]) => l.toSorted((a, b) => a - b);
for (const size of [{ elements: 500 }, { elements: 5000, visible: 150 }])
  it(JSON.stringify(size), () => {
    const graph = createGraphProject(size);
    const s = settingsOf(graph.objects('view').find(isGraphView));
    const st = readStructure({
      graph,
      settings: s,
      layers: [],
      interfaces: { type: 'interface', ends: 'connects' },
    });
    const p = placeBoxes(st, s.places);
    const say = (what: string, l: number[], more = '') => {
      const m = med(l);
      console.log(
        `[pure] ${JSON.stringify(size)} boxes ${st.boxes.size} lines ${st.lines.length} | ${what}: median ${m[m.length >> 1]?.toFixed(2)} ms, p95 ${m[Math.floor((m.length - 1) * 0.95)]?.toFixed(2)}, longest ${m.at(-1)?.toFixed(2)} ${more}`,
      );
    };
    const full: number[] = [];
    for (let i = 0; i < 15; i++) {
      const t = performance.now();
      routeLines(st, p);
      full.push(performance.now() - t);
    }
    console.log('first', full[0]?.toFixed(1));
    say('all', full.slice(5));
    const drag = (key: string) => {
      const id = graph.objectsWithKey(key)[0]!.id;
      const from = p.onCanvas.get(id)!;
      let before = routeLines(st, p);
      const times: number[] = [];
      let changed = 0;
      for (let i = 1; i <= 60; i++) {
        const a = (2 * Math.PI * i) / 60;
        const moved = moveBoxes(
          st,
          p,
          new Map([
            [
              id,
              {
                x: Math.round((from.x + 300 * (1 - Math.cos(a))) / 8) * 8,
                y: Math.round((from.y + 200 * Math.sin(a)) / 8) * 8,
              },
            ],
          ]),
        );
        const t = performance.now();
        const now = routeLines(st, moved, before);
        times.push(performance.now() - t);
        for (const [k, r] of now) if (before.get(k) !== r) changed++;
        before = now;
      }
      say(`drag ${key}`, times, `new routes per frame ${(changed / 60).toFixed(1)}`);
    };
    for (const key of size.visible ? ['EL-080', 'EL-002'] : ['EL-300', 'EL-040']) drag(key);
    let corners = 0,
      detours = 0;
    for (const r of routeLines(st, p).values()) {
      corners += r.points.length - 2;
      if (((r as any).made?.tried.length ?? 1) > 1) detours++;
    }
    const G = globalThis as any;
    G.calls = G.cells = G.pops = G.blocks = 0;
    routeLines(st, p);
    console.log(
      'first calls',
      G.calls,
      'states',
      G.cells / G.calls,
      'pops',
      G.pops / G.calls,
      'obstacles',
      G.blocks / G.calls,
    );
    console.log('corners', corners, 'detours', detours);
  });
```

# Korrekturrunde 1

„Vorher“ ist weiter die Basis `5b25737`. „Nachher“ ist, wo nichts anderes steht, `9d1810a` bis `a7cc54c`; dazwischen haben sich nur Tests geändert. Der geprüfte Commit `68e9f90` unterscheidet sich davon nur darin, wie eine zusammengefasste Linie zwischen 50 und 100 % gezeichnet wird. Alle Zeiten UTC, 01.01.2027.

## 5. K1: das sehr große Projekt öffnen

10.400 Objekte, 15.000 Verknüpfungen, das Projekt aus `table-speed.test.ts`. „answers“: Millisekunden vom Öffnen, bis das Fenster auf eine Eingabe antwortet. „shown“: bis der Graph zu sehen ist. „longest“: die längsten Pausen. „changed“: wann die übrigen Linien gemeinsam umspringen. „later“ und „late“: die Pausen danach.

Stand von Runde 0 (`38551a4`) gegen die Basis, je zwei Läufe:

```text
## vorher (5b25737)
[open] {"opened":1586,"shown":5291,"answers":5616,"longest":[2779,918,159,144]}
[open] {"opened":1660,"shown":5532,"answers":5820,"longest":[2873,994,190,166]}
## Runde 0 (38551a4)
[open] {"opened":1498,"shown":10782,"answers":11051,"longest":[6522,2744,140,135]}
[open] {"opened":1562,"shown":11198,"answers":11519,"longest":[6847,2780,176,151]}
```

Endstand gegen die Basis, abwechselnd, ab 04:01 UTC (`agent-…` ist der Endstand):

```text
== agent-a1b6b985c015f0015
[open] {"opened":1680,"shown":5239,"answers":5684,"longest":[2962,587,220,179],"changed":12825,"later":[369,82,71,69,68,64],"late":["12088:325"]}
== base
[open] {"opened":1646,"shown":5879,"answers":6251,"longest":[3152,1074,161,157],"changed":0,"later":[12,10,10,10,9,7],"late":[]}
== agent-a1b6b985c015f0015
[open] {"opened":1689,"shown":5354,"answers":5725,"longest":[3080,576,166,157],"changed":12946,"later":[388,105,84,79,65,64],"late":["12257:281"]}
== base
[open] {"opened":1633,"shown":6183,"answers":6456,"longest":[3459,1079,185,155],"changed":0,"later":[12,11,9,9,8,8],"late":[]}
```

Im Mittel antwortet das Fenster nach 5.705 ms, auf der Basis nach 6.354 ms; in Runde 0 waren es 11.285 ms.

Wohin die Zeit geht: in Runde 0 fast ganz in die Suche nach Wegen. Gemessen in Node, jeder Lauf ein neuer Prozess, erster Aufruf wie beim Öffnen; `placeBoxes` legt Kästen und Knotenpunkte, `routeLines` sucht die Wege (am Endstand mit der Grenze). Hindernisse zu sammeln ist Teil von `routeLines`. Gemessen um 04:58, als der Rechner langsamer war als bei den Läufen im Fenster:

```text
Fri Jan  1 04:57:48 UTC 2027
## 5b25737
[where] boxes 6101, lines 3873 | placeBoxes 702 ms | routeLines, as at opening 50 ms
[where] boxes 6101, lines 3873 | placeBoxes 706 ms | routeLines, as at opening 55 ms
[where] boxes 6101, lines 3873 | placeBoxes 705 ms | routeLines, as at opening 62 ms
## 38551a4
[where] boxes 6101, lines 3873 | placeBoxes 511 ms | routeLines, as at opening 17543 ms
[where] boxes 6101, lines 3873 | placeBoxes 539 ms | routeLines, as at opening 17377 ms
[where] boxes 6101, lines 3873 | placeBoxes 520 ms | routeLines, as at opening 16572 ms
## a7cc54c
[where] boxes 6101, lines 3873 | placeBoxes 528 ms | routeLines, as at opening 188 ms
[where] boxes 6101, lines 3873 | placeBoxes 493 ms | routeLines, as at opening 179 ms
[where] boxes 6101, lines 3873 | placeBoxes 499 ms | routeLines, as at opening 206 ms
Fri Jan  1 04:58:56 UTC 2027
```

Bei GitHub, „5,000 rows move evenly …“ auf dem Zwischenstand `cadceff` (Lauf 53083597259; von der Leitung genannt): Mac 17,4 s (vor dem Paket 17,8 und 20,3; Runde 0 rot), Windows 15,2 s (16,4; rot), Linux 15,5 s (16,2; 19,6).

## 6. K1: mehr als 500 Kästen im Fenster

Je ein Lauf, `graph-speed.test.ts` mit anderer Größe. Die Grenzen gelten nur für 500 Kästen. Bei 1.000 Kästen verfehlen beide Stände sie an je einer Stelle. Bei 2.000 Kästen findet der Test in beiden Ständen keine freie Stelle zum Schieben; Ziehen und Zoomen sind dort deshalb nicht im Fenster gemessen.

```text
Fri Jan  1 04:00:42 UTC 2027
### nachher
[speed] linux x64 | 2,000 boxes: first picture | {"ms":1061}
[speed] linux x64 | 2,000 boxes: arrange | {"ms":2609,"count":99,"median":16.7,"p95":50,"longest":716.7}
### vorher
[speed] linux x64 | 2,000 boxes: first picture | {"ms":1239}
[speed] linux x64 | 2,000 boxes: arrange | {"ms":2886,"count":106,"median":16.7,"p95":33.4,"longest":850}
Fri Jan  1 04:01:43 UTC 2027
Fri Jan  1 04:03:55 UTC 2027
### nachher, 1000
[speed] linux x64 | 1000 boxes: pan | {"boxes":1000,"lines":1578,"count":52,"median":33.3,"p95":50,"longest":66.7}
[speed] linux x64 | 1000 boxes: zoom | {"boxes":1000,"lines":1578,"count":97,"median":16.7,"p95":16.8,"longest":33.3}
[speed] linux x64 | 1000 boxes: box | {"boxes":1000,"lines":1578,"count":59,"median":16.7,"p95":66.6,"longest":83.3}
[speed] linux x64 | 1000 boxes: subsystem | {"boxes":1000,"lines":1578,"count":68,"median":16.7,"p95":50,"longest":83.4}
AssertionError: box, 95 of 100: expected 66.6 to be less than or equal to 53.32974137931035
### vorher, 1000
[speed] linux x64 | 1000 boxes: pan | {"boxes":1000,"lines":1578,"count":54,"median":33.3,"p95":50,"longest":66.6}
[speed] linux x64 | 1000 boxes: zoom | {"boxes":1000,"lines":1578,"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 1000 boxes: box | {"boxes":1000,"lines":1578,"count":67,"median":16.7,"p95":33.5,"longest":66.7}
[speed] linux x64 | 1000 boxes: subsystem | {"boxes":1000,"lines":1578,"count":50,"median":33.3,"p95":66.6,"longest":66.7}
AssertionError: subsystem, 95 of 100: expected 66.6 to be less than or equal to 59.85773706896559
### nachher, 2000
Error: Something lies above it everywhere: empty at 1320.550048828125 123.19999694824219 18 5.600006103515625
### vorher, 2000
Error: Something lies above it everywhere: empty at 1284.5999755859375 147.1999969482422 18 5.600006103515625
Fri Jan  1 04:05:20 UTC 2027
```

Was der Nutzer sieht (`bilder/ap03-sehr-grosser-graph.png`):

```text
[pic] 2000: drawn lines 3158, screenshot after 406 ms, lines still as at first true, changed after 569 ms, different 875
[pic] 5000: drawn lines 7860, screenshot after 581 ms, lines still as at first true, changed after 3319 ms, different 4992
```

## 7. K5: die Arbeit und ihre Grenzen

„effort“ zählt, was die Suche ansieht. Es ist auf jedem Rechner gleich; die Zeiten schwanken. Grenzen: 1.000.000 je Linie, 4.000.000 auf einmal, 1.500.000 je weiterem Stück und je Bild einer Geste.

Eine einzige Linie durch fünf Reihen, die keine Linie durchlassen (Anordnung aus `routes-work.test.ts`). Mit der Grenze läuft sie ab 50 Kästen je Reihe direkt (2 Ecken):

```text
## with the limit
[row] 10 boxes in each of 5 rows: median 1.2 ms, effort 73741, corners 4
[row] 25 boxes in each of 5 rows: median 3.0 ms, effort 843746, corners 4
[row] 50 boxes in each of 5 rows: median 3.9 ms, effort 1011211, corners 2
[row] 100 boxes in each of 5 rows: median 2.8 ms, effort 1011211, corners 2
[row] 200 boxes in each of 5 rows: median 2.9 ms, effort 1011211, corners 2
[row] 400 boxes in each of 5 rows: median 3.2 ms, effort 1011211, corners 2
## without
[row] 10 boxes in each of 5 rows: median 2.5 ms, effort 73741, corners 4
[row] 25 boxes in each of 5 rows: median 3.7 ms, effort 843746, corners 4
[row] 50 boxes in each of 5 rows: median 11.5 ms, effort 6672351, corners 4
[row] 100 boxes in each of 5 rows: median 56.7 ms, effort 49364726, corners 4
[row] 200 boxes in each of 5 rows: median 323.1 ms, effort 377813226, corners 4
[row] 400 boxes in each of 5 rows: median 2155.2 ms, effort 2951965226, corners 4
```

Alle Linien und Ziehen in Node, ab 04:52 UTC. „capped“: mit der Grenze von 4.000.000, wie im Fenster. „drag“: 60 Schritte (`[pure]`) oder 30 (`[e]`), hier **ohne** Grenze gerechnet; im Fenster endet jeder Schritt nach 1.500.000 und der Linie, die gerade dran ist. Der Rechner war bei diesem Lauf langsamer als zu Beginn der Runde.

```text
Fri Jan  1 04:52:36 UTC 2027
 04:52:36 up  5:14,  0 user,  load average: 0.95, 2.29, 2.57
## vorher
first 8.6
[pure] {"elements":500} boxes 523 lines 792 | all: median 2.60 ms, p95 3.12, longest 4.45 
[pure] {"elements":500} boxes 523 lines 792 | drag EL-300: median 0.09 ms, p95 0.34, longest 0.46 new routes per frame 1.0
[pure] {"elements":500} boxes 523 lines 792 | drag EL-040: median 0.14 ms, p95 0.19, longest 0.26 new routes per frame 21.0
first 4.0
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | all: median 1.92 ms, p95 2.40, longest 3.57 
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-080: median 0.08 ms, p95 0.11, longest 0.12 new routes per frame 5.0
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-002: median 0.57 ms, p95 1.13, longest 1.60 new routes per frame 173.0
## nachher
first 94.8
[pure] {"elements":500} boxes 523 lines 792 | all: median 36.09 ms, p95 38.56, longest 42.69 
[pure] {"elements":500} boxes 523 lines 792 | drag EL-300: median 3.41 ms, p95 5.73, longest 6.58 new routes per frame 6.3
[pure] {"elements":500} boxes 523 lines 792 | drag EL-040: median 6.68 ms, p95 8.97, longest 9.86 new routes per frame 29.4
first 26.4
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | all: median 25.14 ms, p95 25.64, longest 26.18 
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-080: median 1.34 ms, p95 2.25, longest 2.57 new routes per frame 8.1
[pure] {"elements":5000,"visible":150} boxes 211 lines 609 | drag EL-002: median 16.64 ms, p95 20.51, longest 25.24 new routes per frame 205.2
[e] 500: lines 792, placement 13 ms, all 94 ms effort 1948038; capped 54 ms complete true
[e]   drag EL-300: mean 2.3 ms, worst 5.3, effort mean 54561, max 76740
[e]   drag EL-040: mean 4.4 ms, worst 8.2, effort mean 203437, max 239364
[e] 150/5000: lines 609, placement 8 ms, all 36 ms effort 1821480; capped 31 ms complete true
[e]   drag EL-080: mean 1.1 ms, worst 2.1, effort mean 21463, max 28914
[e]   drag EL-002: mean 11.1 ms, worst 14.4, effort mean 803981, max 1008807
[e] 1000: lines 1578, placement 10 ms, all 160 ms effort 6713031; capped 74 ms complete false
[e]   drag EL-300: mean 2.5 ms, worst 5.2, effort mean 13630, max 47977
[e]   drag EL-040: mean 10.1 ms, worst 23.6, effort mean 445396, max 1171949
[e] 2000: lines 3158, placement 25 ms, all 505 ms effort 21780980; capped 60 ms complete false
[e]   drag EL-1300: mean 6.0 ms, worst 27.5, effort mean 20007, max 201847
[e]   drag EL-040: mean 11.5 ms, worst 24.2, effort mean 247401, max 705929
[e]   drag EL-003: mean 64.6 ms, worst 103.1, effort mean 2562939, max 4563970
[e] 5000: lines 7860, placement 85 ms, all 2308 ms effort 83508600; capped 76 ms complete false
[e]   drag EL-3000: mean 26.2 ms, worst 38.5, effort mean 97815, max 144978
[e]   drag EL-040: mean 271.4 ms, worst 750.3, effort mean 8299105, max 29668366
[e]   drag EL-003: mean 1184.3 ms, worst 2163.1, effort mean 43817375, max 105902426
[e] large: lines 3873, placement 501 ms, all 10560 ms effort 426799668; capped 148 ms complete false
[e]   drag EL-3000: mean 86.7 ms, worst 134.8, effort mean 2493307, max 4022791
[e]   drag EL-040: mean 506.8 ms, worst 1375.8, effort mean 22777394, max 71529791
[e]   drag EL-003: mean 3035.3 ms, worst 5292.4, effort mean 207761418, max 371763163
Fri Jan  1 04:55:36 UTC 2027
```

## 8. K6 und K4: Bildzeiten am Endstand

Drei Paare `graph-speed.test.ts`, abwechselnd, 04:46 bis 04:52 UTC. Median / 95 % der Bilder in ms, in Klammern die Bilder in 1,5 s. Beim ersten Lauf („nachher“) wirkte noch der volle Testlauf davor nach (Last 6,1).

| Messung | vorher | nachher |
| --- | --- | --- |
| 500 boxes: first picture | 267; 269; 260 ms, im Mittel 265 | 324; 283; 286 ms, im Mittel 298 |
| 500 boxes: pan | 16.7 / 33.3 (85); 16.7 / 33.3 (80); 16.7 / 16.7 (94), im Mittel 86 Bilder | 16.7 / 33.4 (84); 16.7 / 16.8 (89); 16.7 / 33.3 (85), im Mittel 86 Bilder |
| 500 boxes: zoom | 16.7 / 16.7 (94); 16.7 / 16.7 (94); 16.7 / 16.7 (94), im Mittel 94 Bilder | 16.7 / 16.8 (95); 16.7 / 16.7 (94); 16.7 / 16.7 (95), im Mittel 95 Bilder |
| 500 boxes: box | 16.7 / 33.4 (79); 16.7 / 33.4 (74); 16.7 / 33.3 (80), im Mittel 78 Bilder | 16.7 / 33.3 (86); 16.7 / 33.3 (91); 16.7 / 33.3 (87), im Mittel 88 Bilder |
| 500 boxes: subsystem | 16.7 / 16.8 (94); 16.7 / 16.8 (90); 16.7 / 16.7 (93), im Mittel 92 Bilder | 16.7 / 33.3 (83); 16.7 / 33.4 (85); 16.7 / 33.3 (89), im Mittel 86 Bilder |
| 500 boxes: arrange | 990; 1106; 899 ms, im Mittel 998 | 1048; 1129; 1042 ms, im Mittel 1073 |
| 150 of 5,000: pan | 16.7 / 16.7 (94); 16.7 / 16.7 (94); 16.7 / 16.7 (94), im Mittel 94 Bilder | 16.7 / 16.7 (94); 16.7 / 16.8 (94); 16.7 / 16.7 (94), im Mittel 94 Bilder |
| 150 of 5,000: zoom | 16.7 / 16.7 (92); 16.7 / 16.7 (91); 16.7 / 16.7 (91), im Mittel 91 Bilder | 16.7 / 16.7 (90); 16.7 / 16.8 (91); 16.7 / 16.8 (91), im Mittel 91 Bilder |
| 150 of 5,000: box | 16.7 / 16.7 (91); 16.7 / 16.7 (89); 16.7 / 16.8 (91), im Mittel 90 Bilder | 16.7 / 16.7 (90); 16.7 / 16.7 (91); 16.7 / 16.7 (91), im Mittel 91 Bilder |
| 150 of 5,000: subsystem | 16.7 / 50 (65); 16.7 / 50 (62); 16.7 / 33.4 (78), im Mittel 68 Bilder | 16.7 / 50.1 (61); 16.8 / 50 (59); 16.7 / 50 (63), im Mittel 61 Bilder |

Fünf weitere Paare nur für das große Projekt, 03:52 bis 03:56, auf dem Arbeitsstand kurz vor `9d1810a` (dieselbe Änderung; danach kam noch dazu, dass ohne wartende Linien kein zweiter Schritt startet):

```text
NEW  {"count":58,"median":16.7,"p95":66.7,"longest":100}
BASE {"count":61,"median":16.7,"p95":50.1,"longest":83.3}
NEW  {"count":63,"median":16.7,"p95":50,"longest":83.3}
BASE {"count":63,"median":16.7,"p95":50,"longest":100}
NEW  {"count":58,"median":16.7,"p95":50.1,"longest":83.4}
BASE {"count":56,"median":16.8,"p95":50.1,"longest":66.7}
NEW  {"count":51,"median":16.7,"p95":66.7,"longest":100.1}
BASE {"count":60,"median":16.7,"p95":50,"longest":66.6}
NEW  {"count":60,"median":16.7,"p95":50.1,"longest":116.7}
BASE {"count":58,"median":16.8,"p95":50.1,"longest":66.7}
```

Zusammen acht Paare: vorher im Mittel 62,9 Bilder (56 bis 78), nachher 59,1 (51 bis 63).

Davor, auf `cadceff`, 03:40 bis 03:46, als die vorbeilaufenden Linien noch im selben Bild folgten. Im zweiten Lauf lag der Median bei 33,3 ms und damit **über der Grenze**; deshalb folgen sie jetzt ein Bild später:

| Messung | vorher | nachher |
| --- | --- | --- |
| 500 boxes: first picture | 276; 294; 277 ms, im Mittel 282 | 274; 294; 314 ms, im Mittel 294 |
| 500 boxes: pan | 16.7 / 33.3 (84); 16.7 / 33.3 (86); 16.7 / 16.8 (89), im Mittel 86 Bilder | 16.7 / 16.8 (90); 16.7 / 33.3 (86); 16.7 / 16.8 (90), im Mittel 89 Bilder |
| 500 boxes: zoom | 16.7 / 16.8 (96); 16.7 / 16.8 (93); 16.7 / 16.7 (94), im Mittel 94 Bilder | 16.7 / 16.7 (94); 16.7 / 16.8 (93); 16.7 / 16.7 (93), im Mittel 93 Bilder |
| 500 boxes: box | 16.7 / 33.4 (75); 16.7 / 33.4 (72); 16.7 / 33.4 (72), im Mittel 73 Bilder | 16.7 / 33.3 (91); 16.7 / 33.4 (80); 16.7 / 33.3 (87), im Mittel 86 Bilder |
| 500 boxes: subsystem | 16.7 / 16.7 (96); 16.7 / 16.8 (92); 16.7 / 16.8 (93), im Mittel 94 Bilder | 16.7 / 33.3 (83); 16.7 / 33.4 (79); 16.7 / 33.4 (80), im Mittel 81 Bilder |
| 500 boxes: arrange | 1053; 958; 1054 ms, im Mittel 1022 | 1055; 1090; 1038 ms, im Mittel 1061 |
| 150 of 5,000: pan | 16.7 / 16.8 (94); 16.7 / 16.7 (94); 16.7 / 16.7 (95), im Mittel 94 Bilder | 16.7 / 16.8 (94); 16.7 / 16.7 (94); 16.7 / 16.7 (94), im Mittel 94 Bilder |
| 150 of 5,000: zoom | 16.7 / 16.7 (92); 16.7 / 16.8 (91); 16.7 / 16.7 (90), im Mittel 91 Bilder | 16.7 / 16.7 (91); 16.7 / 16.8 (90); 16.7 / 16.8 (90), im Mittel 90 Bilder |
| 150 of 5,000: box | 16.7 / 16.8 (91); 16.7 / 16.7 (91); 16.7 / 16.8 (90), im Mittel 91 Bilder | 16.7 / 16.7 (86); 16.7 / 16.7 (93); 16.7 / 16.8 (89), im Mittel 89 Bilder |
| 150 of 5,000: subsystem | 16.7 / 49.9 (64); 16.7 / 50 (64); 16.7 / 50.1 (59), im Mittel 62 Bilder | 16.7 / 50.1 (51); 33.3 / 66.6 (50); 16.7 / 50.1 (52), im Mittel 51 Bilder |

Bei GitHub, „150 of 5,000: subsystem“, Bilder in 1,5 s:

| System | ohne das Paket (Lauf von AP5b) | Runde 0 (`38551a4`) | `cadceff` |
| --- | --- | --- | --- |
| Linux | 77 | 69 | 72 |
| Mac | 84 | 61 | 72 |
| Windows | 68 | 54 | 64 |

## 9. K2 und K7: Ecken, Länge, Beschriftungen

```text
## vorher, dann nachher (vier und fünf Zeilen)
[l] sample stored: lines 56, corners 106, length 29226, labels wanted 8, shown 8, pairs on each other 1
[l] sample arranged: lines 56, corners 104, length 51989, labels wanted 8, shown 8, pairs on each other 0
[l] sample no places: lines 32, corners 58, length 16750, labels wanted 8, shown 8, pairs on each other 1
[l] 500: lines 792, corners 1188, length 1009428, labels wanted 477, shown 474, pairs on each other 60
[l] sample stored: lines 56, corners 112, length 31741, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] sample arranged: lines 56, corners 100, length 55519, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] sample no places: lines 32, corners 55, length 17532, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] 150/5000: lines 609, corners 1128, length 561264, labels wanted 406, shown 393 (merged without a place 7), pairs on each other 0
[l] 500: lines 792, corners 1661, length 1202127, labels wanted 477, shown 472 (merged without a place 0), pairs on each other 0
```

Im Fenster, mit dem Werkzeug der Prüfung (`ap03-pruefung-analyse.py`; „base“ Basis, „head“ Runde 0, „now“ Endstand, „nok9“ Endstand ohne K9):

```text
== base stored: zoom 0.514, lines 56, corners 106, labels shown 8, label on label 1, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 30, lines through a box 84, closer than 8 px 3, pairs of lines on each other (>16 px) 131 with 23096 px
== head stored: zoom 0.514, lines 56, corners 109, labels shown 7, label on label 1, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 24, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 110 with 22510 px
== now stored: zoom 0.514, lines 56, corners 112, labels shown 8, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 27, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 119 with 24581 px
== nok9 stored: zoom 0.514, lines 56, corners 109, labels shown 8, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 32, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 110 with 22510 px
== base collapsed: zoom 0.514, lines 41, corners 78, labels shown 1, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 6, lines through a box 27, closer than 8 px 5, pairs of lines on each other (>16 px) 106 with 20536 px
== head collapsed: zoom 0.514, lines 41, corners 90, labels shown 1, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 3, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 84 with 21882 px
== now collapsed: zoom 0.514, lines 41, corners 91, labels shown 1, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 3, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 84 with 22220 px
== nok9 collapsed: zoom 0.514, lines 41, corners 90, labels shown 1, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 3, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 84 with 21882 px
== base layers: zoom 0.514, lines 75, corners 144, labels shown 8, label on label 1, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 33, lines through a box 127, closer than 8 px 8, pairs of lines on each other (>16 px) 172 with 35012 px
== head layers: zoom 0.514, lines 75, corners 153, labels shown 7, label on label 1, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 24, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 174 with 38417 px
== now layers: zoom 0.514, lines 75, corners 156, labels shown 8, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 27, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 190 with 42718 px
== nok9 layers: zoom 0.514, lines 75, corners 153, labels shown 8, label on label 0, label on box 0, label on name of junction 0, name of junction on box 1, lines under a foreign label 32, lines through a box 0, closer than 8 px 0, pairs of lines on each other (>16 px) 174 with 38417 px
```

## 10. Strecke, auf der Linien ohne gemeinsames Ende aufeinander liegen

Aus den Linien im Fenster, mit denselben Aufnahmen:

```text
stored base lines 56 pairs 49 px 5362
stored head lines 56 pairs 39 px 7644
stored now lines 56 pairs 59 px 9690
stored nok9 lines 56 pairs 39 px 7644
collapsed base lines 41 pairs 15 px 1741
collapsed head lines 41 pairs 14 px 5743
collapsed now lines 41 pairs 14 px 5743
collapsed nok9 lines 41 pairs 14 px 5743
layers base lines 75 pairs 57 px 6491
layers head lines 75 pairs 82 px 16855
layers now lines 75 pairs 108 px 19741
layers nok9 lines 75 pairs 82 px 16855
```

In der gespeicherten Ansicht und mit beiden Ebenen trifft das die Zahlen der Prüfung (5.332 → 7.628 und 6.115 → 16.461) bis auf gut 6 %. Beim zugeklappten Mainboard nicht (5.870 → 11.091): Ich zähle, ob zwei Linien am Bildschirm an einem gemeinsamen Kasten enden. Vermutlich zählt die Prüfung zwei Linien, die am zugeklappten Mainboard enden, aber zu verschiedenen Kästen darin gehören, als ohne gemeinsames Ende; nachgeprüft habe ich das nicht.

## 11. K3: Gegenproben

Je eine Stelle geändert, alle Tests in `packages/ui/src/graph` gefahren, zurückgesetzt; am Endstand, 04:38 UTC. Jede lässt mindestens einen Test scheitern. Die ersten drei und „grid: never finds a way“ sind die vier Gegenproben des Prüfberichts (G4, G4c, G4d, G6).

```text
## three corners: the first way instead of the shortest
     × it does so between boxes that lie close together, with many corners 623ms
AssertionError: expected 556 to be 724 // Object.is equality
      Tests  1 failed | 151 passed (152)
## four corners: the first way instead of the shortest
   × gives up a single line when it is too much work, and not before 29ms
   × lets lines that only pass by follow one step later if there are many, and never two 411ms
     × it does so between boxes that lie close together, with many corners 19500ms
     × a line runs the same whether the way before was known or not, also where boxes lie on each other 6013ms
AssertionError: expected 560 to be 400 // Object.is equality
AssertionError: expected [ [ 'line 0', …(1) ], …(2) ] to deeply equal [ [ 'line 0', …(1) ], …(2) ]
AssertionError: expected false to be true // Object.is equality
AssertionError: expected [ { …(6) }, { …(6) } ] to deeply equal []
      Tests  4 failed | 148 passed (152)
## grid: the first way that reaches a place stays, not the shortest
     × a line finds its way by the nearer one of two openings, twice 16ms
AssertionError: expected { corners: 6, length: 1904 } to deeply equal { corners: 6, length: 1216 }
      Tests  1 failed | 151 passed (152)
## text: other texts do not count
     × as it lies in the repository 58ms
     × with everything expanded 15ms
     × with both layers 50ms
     × with both layers and everything expanded 25ms
     × with the faceplate collapsed 9ms
     × with no place stored 32ms
   × a text lies on nothing, and the first one stays 666ms
AssertionError: expected true to be false // Object.is equality
AssertionError: expected [ Array(1) ] to deeply equal []
## text: one place only on an upright piece
     × goes up or down on a line from top to bottom if something stands beside its middle 4ms
AssertionError: expected undefined to deeply equal { at: { x: 90, y: 208 }, room: 140 }
      Tests  1 failed | 151 passed (152)
## merged lines above the others
   × draws merged lines first: their light core would cover everything else on the same way 31ms
AssertionError: expected 15 to be less than 0
      Tests  1 failed | 151 passed (152)
## passing lines never follow
   × lets lines that only pass by follow one step later if there are many, and never two 534ms
AssertionError: expected false to be true // Object.is equality
      Tests  1 failed | 151 passed (152)
## grid: never finds a way
     × it does so between boxes that lie close together, with many corners 17308ms
     × a line finds its way out of a spiral 6ms
     × a line finds its way between walls that are open at alternating ends 5ms
     × a line finds its way by the nearer one of two openings, twice 3ms
AssertionError: expected [ { line: 'line 1', box: 'box 10' } ] to deeply equal []
AssertionError: expected { corners: +0, length: 536 } to deeply equal { corners: 7, length: 1520 }
AssertionError: expected { corners: +0, length: 336 } to deeply equal { corners: 6, length: 1824 }
AssertionError: expected { corners: +0, length: 336 } to deeply equal { corners: 6, length: 1216 }
      Tests  4 failed | 148 passed (152)
## no limit for one line
   × looks for the lines of 500 boxes at once, and for those of 5,000 only so far 2037ms
   × gives up a single line when it is too much work, and not before 2978ms
AssertionError: expected 9290530 to be less than 5500000
AssertionError: expected false to be true // Object.is equality
      Tests  2 failed | 150 passed (152)
## no limit at once
     × is there at once, and the lines that are left follow 782ms
     × waits with them while a box is pulled, and goes on afterwards 728ms
   × looks for the lines of 500 boxes at once, and for those of 5,000 only so far 15163ms
   × comes to the same ways in pieces as at once 251ms
AssertionError: expected true to be false // Object.is equality
AssertionError: expected true to be false // Object.is equality
AssertionError: expected 426799668 to be less than 5500000
AssertionError: expected 1 to be greater than 5
      Tests  4 failed | 148 passed (152)
## header does not count
     × as it lies in the repository 37ms
     × with everything expanded 10ms
     × with both layers 25ms
     × with both layers and everything expanded 24ms
     × with the mainboard collapsed 19ms
     × with the faceplate collapsed 13ms
     × with every subsystem collapsed 12ms
     × with no place stored 32ms
     × as it lies in the repository, after "Arrange" 247ms
```

Mit drei anderen Startwerten, je 1.500 Lagen und 600 dichte Lagen (Stand `41ea713`, 04:12 UTC):

```text
seed 1
 ✓ packages/ui/src/graph/zz-any.test.ts (8 tests) 27003ms
   ✓ wherever the boxes lie (8)
     ✓ a line takes the free way with the fewest corners, and of these the shortest 13123ms
     ✓ it does so between boxes that lie close together, with many corners 12066ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1783ms
      Tests  8 passed (8)
seed 2
 ✓ packages/ui/src/graph/zz-any.test.ts (8 tests) 24152ms
   ✓ wherever the boxes lie (8)
     ✓ a line takes the free way with the fewest corners, and of these the shortest 11069ms
     ✓ it does so between boxes that lie close together, with many corners 11464ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1601ms
      Tests  8 passed (8)
seed 3
 ✓ packages/ui/src/graph/zz-any.test.ts (8 tests) 23312ms
   ✓ wherever the boxes lie (8)
     ✓ a line takes the free way with the fewest corners, and of these the shortest 10960ms
     ✓ it does so between boxes that lie close together, with many corners 10968ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1367ms
      Tests  8 passed (8)
```

Die Vergleichssuche im Test wurde danach schneller gemacht. Alte und neue Fassung geben dieselbe Antwort; dahinter die Ecken der verglichenen Wege:

```text
[same] 15916 compared, without a way 86 {"0":510,"1":4717,"2":7425,"3":2757,"4":368,"5":45,"6":8}
```

## 12. Rohdaten zu Abschnitt 8

```text
### nachher Fri Jan  1 04:46:34 UTC 2027
 04:46:34 up  5:08,  0 user,  load average: 6.07, 4.82, 3.20
[speed] linux x64 | 500 boxes: first picture | {"ms":324}
[computer] linux x64 | drawing takes 36.0 ms, 1.24 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":84,"median":16.7,"p95":33.4,"longest":50.1}
[computer] linux x64 | drawing takes 36.0 ms, 1.24 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":95,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 34.0 ms, 1.17 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":86,"median":16.7,"p95":33.3,"longest":50}
[computer] linux x64 | drawing takes 35.8 ms, 1.24 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":83,"median":16.7,"p95":33.3,"longest":50}
[computer] linux x64 | drawing takes 35.8 ms, 1.24 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":1048,"count":60,"median":16.7,"p95":16.7,"longest":166.8}
[computer] linux x64 | calculating takes 16.8 ms, 0.94 times as long as usual
[computer] linux x64 | drawing takes 31.5 ms, 1.08 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 29.6 ms, 1.02 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":66.6}
[computer] linux x64 | drawing takes 30.8 ms, 1.06 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":100}
[computer] linux x64 | drawing takes 32.7 ms, 1.13 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":61,"median":16.7,"p95":50.1,"longest":83.3}
[computer] linux x64 | drawing takes 32.3 ms, 1.11 times as long as usual
      Tests  4 passed (4)
### vorher Fri Jan  1 04:47:31 UTC 2027
 04:47:31 up  5:09,  0 user,  load average: 3.54, 4.33, 3.12
[speed] linux x64 | 500 boxes: first picture | {"ms":267}
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":85,"median":16.7,"p95":33.3,"longest":33.4}
[computer] linux x64 | drawing takes 32.1 ms, 1.11 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 31.2 ms, 1.08 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":79,"median":16.7,"p95":33.4,"longest":33.4}
[computer] linux x64 | drawing takes 31.7 ms, 1.09 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":33.3}
[computer] linux x64 | drawing takes 30.0 ms, 1.03 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":990,"count":53,"median":16.7,"p95":16.7,"longest":150.1}
[computer] linux x64 | calculating takes 16.7 ms, 0.93 times as long as usual
[computer] linux x64 | drawing takes 30.8 ms, 1.06 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 31.5 ms, 1.08 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 34.2 ms, 1.18 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":83.3}
[computer] linux x64 | drawing takes 37.9 ms, 1.31 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":65,"median":16.7,"p95":50,"longest":83.3}
[computer] linux x64 | drawing takes 37.5 ms, 1.29 times as long as usual
      Tests  4 passed (4)
### nachher Fri Jan  1 04:48:26 UTC 2027
 04:48:26 up  5:10,  0 user,  load average: 2.05, 3.75, 3.00
[speed] linux x64 | 500 boxes: first picture | {"ms":283}
[computer] linux x64 | drawing takes 32.9 ms, 1.14 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":89,"median":16.7,"p95":16.8,"longest":49.9}
[computer] linux x64 | drawing takes 33.7 ms, 1.16 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 35.6 ms, 1.23 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":91,"median":16.7,"p95":33.3,"longest":50}
[computer] linux x64 | drawing takes 34.4 ms, 1.19 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":85,"median":16.7,"p95":33.4,"longest":49.9}
[computer] linux x64 | drawing takes 34.0 ms, 1.17 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":1129,"count":61,"median":16.7,"p95":16.8,"longest":166.6}
[computer] linux x64 | calculating takes 18.8 ms, 1.05 times as long as usual
[computer] linux x64 | drawing takes 34.2 ms, 1.18 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[computer] linux x64 | drawing takes 31.2 ms, 1.08 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.8,"longest":50}
[computer] linux x64 | drawing takes 30.0 ms, 1.03 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":83.2}
[computer] linux x64 | drawing takes 30.8 ms, 1.06 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":59,"median":16.8,"p95":50,"longest":83.4}
[computer] linux x64 | drawing takes 30.2 ms, 1.04 times as long as usual
      Tests  4 passed (4)
### vorher Fri Jan  1 04:49:23 UTC 2027
 04:49:23 up  5:11,  0 user,  load average: 1.45, 3.31, 2.89
[speed] linux x64 | 500 boxes: first picture | {"ms":269}
[computer] linux x64 | drawing takes 35.6 ms, 1.23 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":80,"median":16.7,"p95":33.3,"longest":33.4}
[computer] linux x64 | drawing takes 38.8 ms, 1.34 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 35.2 ms, 1.21 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":74,"median":16.7,"p95":33.4,"longest":33.5}
[computer] linux x64 | drawing takes 37.3 ms, 1.29 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":90,"median":16.7,"p95":16.8,"longest":50}
[computer] linux x64 | drawing takes 41.2 ms, 1.42 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":1106,"count":56,"median":16.7,"p95":16.7,"longest":233.3}
[computer] linux x64 | calculating takes 21.3 ms, 1.18 times as long as usual
[computer] linux x64 | drawing takes 34.0 ms, 1.17 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 38.1 ms, 1.31 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] linux x64 | drawing takes 38.1 ms, 1.31 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":16.7,"longest":133.4}
[computer] linux x64 | drawing takes 36.7 ms, 1.26 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":62,"median":16.7,"p95":50,"longest":83.3}
[computer] linux x64 | drawing takes 35.0 ms, 1.21 times as long as usual
      Tests  4 passed (4)
### nachher Fri Jan  1 04:50:22 UTC 2027
 04:50:22 up  5:12,  0 user,  load average: 0.95, 2.83, 2.75
[speed] linux x64 | 500 boxes: first picture | {"ms":286}
[computer] linux x64 | drawing takes 35.2 ms, 1.21 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":85,"median":16.7,"p95":33.3,"longest":50.1}
[computer] linux x64 | drawing takes 34.6 ms, 1.19 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 34.0 ms, 1.17 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":87,"median":16.7,"p95":33.3,"longest":33.4}
[computer] linux x64 | drawing takes 32.9 ms, 1.13 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":89,"median":16.7,"p95":33.3,"longest":33.4}
[computer] linux x64 | drawing takes 32.5 ms, 1.12 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":1042,"count":59,"median":16.7,"p95":16.7,"longest":200}
[computer] linux x64 | calculating takes 16.5 ms, 0.92 times as long as usual
[computer] linux x64 | drawing takes 34.2 ms, 1.18 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 31.5 ms, 1.08 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.8,"longest":33.4}
[computer] linux x64 | drawing takes 33.7 ms, 1.16 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":83.3}
[computer] linux x64 | drawing takes 34.0 ms, 1.17 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":63,"median":16.7,"p95":50,"longest":83.3}
[computer] linux x64 | drawing takes 32.9 ms, 1.13 times as long as usual
      Tests  4 passed (4)
### vorher Fri Jan  1 04:51:19 UTC 2027
 04:51:19 up  5:13,  0 user,  load average: 1.65, 2.73, 2.72
[speed] linux x64 | 500 boxes: first picture | {"ms":260}
[computer] linux x64 | drawing takes 30.0 ms, 1.03 times as long as usual
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 29.4 ms, 1.01 times as long as usual
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 29.8 ms, 1.03 times as long as usual
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":80,"median":16.7,"p95":33.3,"longest":50}
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":33.3}
[computer] linux x64 | drawing takes 27.7 ms, 0.96 times as long as usual
[speed] linux x64 | 500 boxes: arrange | {"ms":899,"count":49,"median":16.7,"p95":16.8,"longest":116.5}
[computer] linux x64 | calculating takes 17.0 ms, 0.94 times as long as usual
[computer] linux x64 | drawing takes 29.0 ms, 1.00 times as long as usual
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[computer] linux x64 | drawing takes 27.9 ms, 0.96 times as long as usual
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":50}
[computer] linux x64 | drawing takes 29.6 ms, 1.02 times as long as usual
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.8,"longest":83.3}
[computer] linux x64 | drawing takes 30.4 ms, 1.05 times as long as usual
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":78,"median":16.7,"p95":33.4,"longest":50.1}
[computer] linux x64 | drawing takes 29.2 ms, 1.01 times as long as usual
      Tests  4 passed (4)
```

# Korrekturrunde 2

„Runde 1“ ist `4c27d70` (Ausgaben: BASE, r1, R1), „jetzt“ der Stand der Runde 2 (Ausgaben: NEW, `agent-…`). Alle Zeiten UTC, 01.01.2027.

## 13. K10: dieselbe Lage, mit und ohne Wissen von vorher

Der Test der Nachprüfung (`ap03-nachpruefung-grenze.test.ts`), unverändert bis auf die Zahl der Kästen je Reihe: 66 bis 80 statt 20 bis 30, weil die Grenze jetzt dort liegt (70 findet einen Weg, 74 gibt auf). Auf `4c27d70` waren es 49 von 144 (`ap03-nachpruefung-grenze-verlauf.log`).

```text
[grenze] one line over 3 rows of 25: boxes 125, median 3.0 ms, longest 4.3 ms, work 2082446, around with 4 corners, through a box: 0, closer than 8 px: 0
[grenze] one line over 3 rows of 50: boxes 250, median 11.6 ms, longest 12.3 ms, work 11736201, around with 4 corners, through a box: 0, closer than 8 px: 0
[grenze] one line over 3 rows of 100: boxes 500, median 26.7 ms, longest 28.8 ms, work 30010830, DIRECT, through a box: 3, closer than 8 px: 3
[grenze] one line over 3 rows of 400: boxes 2000, median 26.9 ms, longest 28.3 ms, work 30010830, DIRECT, through a box: 3, closer than 8 px: 3
[grenze] one line over 6 rows of 25: boxes 200, median 7.5 ms, longest 9.1 ms, work 10557007, around with 4 corners, through a box: 0, closer than 8 px: 0
[grenze] one line over 6 rows of 50: boxes 400, median 19.5 ms, longest 20.4 ms, work 30012673, DIRECT, through a box: 10, closer than 8 px: 10
[grenze] one line over 10 rows of 50: boxes 600, median 17.2 ms, longest 18.4 ms, work 30012039, DIRECT, through a box: 10, closer than 8 px: 10
[grenze] 3 rows of 25: after a box went away and came back the line runs the same as the fresh one; in between the same; fresh 4 corners, with history 4 corners
[grenze] 3 rows of 40: after a box went away and came back the line runs the same as the fresh one; in between the same; fresh 4 corners, with history 4 corners
[grenze] 3 rows of 50: after a box went away and came back the line runs the same as the fresh one; in between the same; fresh 4 corners, with history 4 corners
[grenze] 3 rows of 100: after a box went away and came back the line runs the same as the fresh one; in between the same; fresh 2 corners, with history 2 corners
[grenze] 6 rows of 50: after a box went away and came back the line runs the same as the fresh one; in between the same; fresh 2 corners, with history 2 corners
[grenze] near the limit: 0 of 144 small moves give a different line with history than anew
      Tests  3 passed (3)
```

Die Eigenschaftstests mit drei anderen Startwerten, je 1.500 Lagen und 600 dichte Lagen:

```text
seed 1
 ✓ packages/ui/src/graph/zz-any.test.ts (9 tests) 10216ms
     ✓ a line takes the free way with the fewest corners, and of these the shortest 3658ms
     ✓ it does so between boxes that lie close together, with many corners 3536ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1355ms
     ✓ it does so too where the search for a line is given up, and close to it 1653ms
      Tests  9 passed (9)
seed 2
 ✓ packages/ui/src/graph/zz-any.test.ts (9 tests) 10439ms
     ✓ a line takes the free way with the fewest corners, and of these the shortest 3754ms
     ✓ it does so between boxes that lie close together, with many corners 3671ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1329ms
     ✓ it does so too where the search for a line is given up, and close to it 1673ms
      Tests  9 passed (9)
seed 3
 ✓ packages/ui/src/graph/zz-any.test.ts (9 tests) 10219ms
     ✓ a line takes the free way with the fewest corners, and of these the shortest 3665ms
     ✓ it does so between boxes that lie close together, with many corners 3505ms
     ✓ a line runs the same whether the way before was known or not, also where boxes lie on each other 1335ms
     ✓ it does so too where the search for a line is given up, and close to it 1702ms
      Tests  9 passed (9)
```

## 14. K11: die Grenze je Linie

Was eine Einheit ist: eine angesehene Sache im Raum zählt 1, ein Paar von Abbiegestellen 50, eine Kreuzung im Gitter 100. Die Gewichte sind aus 678 Linien mit mehr als 4 ms bestimmt (kleinste Quadrate: 51 und 96 ms je Million). Vorher zählte das Gitter fast nichts; eine Linie mit 4,1 Millionen Einheiten brauchte 276 ms. Eine Einheit dauert jetzt rund eine Nanosekunde.

Dauer einer Linie bei verschiedenen Anordnungen, mit der Zahl von Runde 1 und mit der gewählten Grenze, beide in der neuen Zählung:

```text
[c] limit 1000000 | 3 rows of 25: median 3.9 ms, first 12.6, work 1010496, corners 2 GIVEN UP
[c] limit 1000000 | 3 rows of 50: median 1.7 ms, first 3.2, work 1010644, corners 2 GIVEN UP
[c] limit 1000000 | 3 rows of 75: median 2.0 ms, first 2.0, work 1010644, corners 2 GIVEN UP
[c] limit 1000000 | 3 rows of 100: median 1.5 ms, first 1.5, work 1010644, corners 2 GIVEN UP
[c] limit 1000000 | 3 rows of 200: median 1.8 ms, first 1.5, work 1010644, corners 2 GIVEN UP
[c] limit 1000000 | 3 rows of 400: median 2.0 ms, first 1.8, work 1010644, corners 2 GIVEN UP
[c] limit 1000000 | 6 rows of 25: median 1.1 ms, first 1.1, work 1012684, corners 2 GIVEN UP
[c] limit 1000000 | 6 rows of 50: median 1.1 ms, first 1.7, work 1012684, corners 2 GIVEN UP
[c] limit 1000000 | 6 rows of 100: median 1.2 ms, first 1.3, work 1012684, corners 2 GIVEN UP
[c] limit 1000000 | 6 rows of 400: median 1.5 ms, first 1.6, work 1012684, corners 2 GIVEN UP
[c] limit 1000000 | 10 rows of 50: median 0.9 ms, first 4.2, work 1012464, corners 2 GIVEN UP
[c] limit 1000000 | 10 rows of 200: median 1.3 ms, first 1.3, work 1012464, corners 2 GIVEN UP
[c] limit 30000000 | 3 rows of 25: median 2.9 ms, first 2.9, work 2082446, corners 4
[c] limit 30000000 | 3 rows of 50: median 11.9 ms, first 14.6, work 11736201, corners 4
[c] limit 30000000 | 3 rows of 75: median 26.0 ms, first 27.2, work 30010462, corners 2 GIVEN UP
[c] limit 30000000 | 3 rows of 100: median 26.2 ms, first 25.8, work 30010830, corners 2 GIVEN UP
[c] limit 30000000 | 3 rows of 200: median 26.6 ms, first 26.6, work 30010830, corners 2 GIVEN UP
[c] limit 30000000 | 3 rows of 400: median 26.4 ms, first 25.9, work 30010830, corners 2 GIVEN UP
[c] limit 30000000 | 6 rows of 25: median 7.4 ms, first 7.5, work 10557007, corners 4
[c] limit 30000000 | 6 rows of 50: median 19.3 ms, first 21.1, work 30012673, corners 2 GIVEN UP
[c] limit 30000000 | 6 rows of 100: median 19.4 ms, first 19.4, work 30012673, corners 2 GIVEN UP
[c] limit 30000000 | 6 rows of 400: median 20.0 ms, first 19.8, work 30012673, corners 2 GIVEN UP
[c] limit 30000000 | 10 rows of 50: median 17.6 ms, first 17.2, work 30012039, corners 2 GIVEN UP
[c] limit 30000000 | 10 rows of 200: median 17.7 ms, first 17.7, work 30012039, corners 2 GIVEN UP
```

Wie viele Linien aufgegeben werden. „first“: der erste Augenblick beim Öffnen; „pieces“: die Stücke danach; „given up“: Linien, die ohne Grenze anders liefen; „through a box“: am Ende durch einen Kasten, auch ohne Grenze, weil es dort keinen freien Weg gibt. Das zweite „again“ ist dieselbe Rechnung noch einmal in einem Zug:

```text
## jetzt
[g] 500: 523 boxes, 792 lines | first 110 ms, 0 pieces, together 0 ms, longest 0 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 64 ms, work 14746877, with 14746877
[g] 1,000: 1042 boxes, 1578 lines | first 67 ms, 8 pieces, together 151 ms, longest 32 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 196 ms, work 87589630, with 87589630
[g] 2,000: 2088 boxes, 3158 lines | first 54 ms, 31 pieces, together 617 ms, longest 38 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 495 ms, work 316231032, with 316231032
[g] 5,000: 5204 boxes, 7860 lines | first 87 ms, 162 pieces, together 3551 ms, longest 72 | given up: 0 (again: 0) | through a box: 12, without a limit 12, again 12 | all without limit 2121 ms, work 1706373985, with 1706373985
[g] table-speed: 6101 boxes, 3873 lines | first 62 ms, 529 pieces, together 12047 ms, longest 68 | given up: 94 (again: 94) | through a box: 141, without a limit 47, again 141 | all without limit 13844 ms, work 14177269768, with 9839405730
## Runde 1; der Vergleich „without a limit“ und „given up“ gilt hier nicht, weil sich die Grenze dort nicht abschalten ließ
[g] 500: 523 boxes, 792 lines | first 89 ms, 0 pieces, together 0 ms, longest 0 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 53 ms, work 1948038
[g] 1,000: 1042 boxes, 1578 lines | first 88 ms, 2 pieces, together 87 ms, longest 45 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 163 ms, work 6713031
[g] 2,000: 2088 boxes, 3158 lines | first 76 ms, 12 pieces, together 484 ms, longest 62 | given up: 0 (again: 0) | through a box: 0, without a limit 0, again 0 | all without limit 514 ms, work 21780980
[g] 5,000: 5204 boxes, 7860 lines | first 77 ms, 51 pieces, together 2675 ms, longest 83 | given up: 0 (again: 0) | through a box: 12, without a limit 12, again 12 | all without limit 2344 ms, work 83508600
[g] table-speed: 6101 boxes, 3873 lines | first 77 ms, 232 pieces, together 11452 ms, longest 131 | given up: 0 (again: 0) | through a box: 203, without a limit 203, again 203 | all without limit 10468 ms, work 426799668
```

Die längste einzelne Linie, mit der Grenze und ohne sie („given up“ zählt hier auch die 12 und 47 ohne freien Weg):

```text
[k] 2,000 most 30000000 given up 0 longest line 16 over 33 ms 0 all 543 | without limit: max hard 6454334 max ms 7 over 33 ms 0
[k] 5,000 most 30000000 given up 12 longest line 8 over 33 ms 0 all 2086 | without limit: max hard 10588785 max ms 12 over 33 ms 0
[k] table-speed most 30000000 given up 143 longest line 35 over 33 ms 2 all 9167 | without limit: max hard 325032402 max ms 240 over 33 ms 84
```

## 15. K1 gilt weiter: das sehr große Projekt öffnen

Abwechselnd, ab 07:11, ohne einen vollen Lauf daneben:

```text
== agent-a1b6b985c015f0015
[open] {"opened":1258,"shown":4294,"answers":4595,"longest":[2568,459,151,133],"changed":12419,"later":[298,25,25,25,24,24],"late":["11404:207"]}
== r1
[open] {"opened":1435,"shown":4593,"answers":4939,"longest":[2641,513,168,147],"changed":10777,"later":[308,56,53,51,50,49],"late":["10381:190"]}
== agent-a1b6b985c015f0015
[open] {"opened":1405,"shown":4460,"answers":4789,"longest":[2576,470,175,143],"changed":12562,"later":[313,29,25,24,24,24],"late":["11816:138"]}
== r1
[open] {"opened":1427,"shown":4492,"answers":4828,"longest":[2567,489,167,137],"changed":10805,"later":[310,57,56,51,50,49],"late":["10143:255"]}
```

Bis das Fenster antwortet: jetzt 4.595 und 4.789 ms, Runde 1 4.939 und 4.828 ms. Alle Linien sind fertig nach 12,4 und 12,6 s, in Runde 1 nach 10,8 s.

## 16. Bildzeiten

Je Lauf (Bilder in 1,5 s, Median, 95 %) oder (ms). Fünf Paare gleich nach K10, 06:26 bis 06:34, Stand `2117604`:

```text
500 boxes: box NEW [(82, 16.7, 33.4), (87, 16.7, 33.4), (87, 16.7, 33.3), (88, 16.7, 33.3), (92, 16.7, 33.2)] mean 87
500 boxes: box BASE [(86, 16.7, 33.4), (87, 16.7, 33.3), (89, 16.7, 33.3), (91, 16.7, 33.3), (90, 16.7, 33.3)] mean 89
500 boxes: subsystem NEW [(79, 16.7, 33.4), (83, 16.7, 33.4), (84, 16.7, 33.4), (91, 16.7, 33.3), (88, 16.7, 33.3)] mean 85
500 boxes: subsystem BASE [(81, 16.7, 33.4), (79, 16.7, 33.4), (90, 16.7, 33.3), (83, 16.7, 33.4), (83, 16.7, 33.3)] mean 83
150 of 5,000: box NEW [(91, 16.7, 16.8), (91, 16.7, 16.7), (91, 16.7, 16.8), (91, 16.7, 16.7), (89, 16.7, 16.7)] mean 91
150 of 5,000: box BASE [(91, 16.7, 16.7), (89, 16.7, 16.8), (91, 16.7, 16.7), (89, 16.7, 16.8), (90, 16.7, 16.8)] mean 90
150 of 5,000: subsystem NEW [(58, 16.7, 50), (58, 16.7, 66.8), (63, 16.7, 50.1), (62, 16.7, 50), (61, 16.7, 50)] mean 60
150 of 5,000: subsystem BASE [(60, 16.7, 50), (54, 16.7, 50.1), (61, 16.7, 50.1), (58, 16.7, 66.7), (59, 16.7, 50)] mean 58
```

Vier Paare, 07:13 bis 07:20, Stand `f4ee068`:

```text
500 boxes: first picture NEW [(254,), (260,), (259,), (276,)] mean 262
500 boxes: first picture BASE [(258,), (250,), (266,), (258,)] mean 258
500 boxes: pan NEW [(93, 16.7, 16.8), (94, 16.7, 16.8), (90, 16.7, 16.8), (89, 16.7, 16.8)] mean 92
500 boxes: pan BASE [(94, 16.7, 16.7), (94, 16.7, 16.8), (92, 16.7, 16.8), (94, 16.7, 16.8)] mean 94
500 boxes: zoom NEW [(93, 16.7, 16.8), (93, 16.7, 16.7), (93, 16.7, 16.7), (93, 16.7, 16.8)] mean 93
500 boxes: zoom BASE [(94, 16.7, 16.7), (93, 16.7, 16.7), (93, 16.7, 16.8), (93, 16.7, 16.7)] mean 93
500 boxes: box NEW [(94, 16.7, 16.8), (95, 16.7, 16.8), (93, 16.7, 16.8), (92, 16.7, 16.8)] mean 94
500 boxes: box BASE [(94, 16.7, 16.7), (92, 16.7, 16.8), (92, 16.7, 16.8), (92, 16.7, 16.8)] mean 92
500 boxes: subsystem NEW [(93, 16.7, 16.8), (95, 16.7, 16.7), (93, 16.7, 16.7), (90, 16.7, 33.3)] mean 93
500 boxes: subsystem BASE [(94, 16.7, 16.7), (94, 16.7, 16.7), (93, 16.7, 16.8), (94, 16.7, 16.7)] mean 94
500 boxes: arrange NEW [(886,), (851,), (926,), (888,)] mean 888
500 boxes: arrange BASE [(874,), (929,), (848,), (875,)] mean 882
150 of 5,000: pan NEW [(94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.8)] mean 94
150 of 5,000: pan BASE [(94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7)] mean 94
150 of 5,000: zoom NEW [(92, 16.7, 16.8), (92, 16.7, 16.8), (92, 16.7, 16.7), (92, 16.7, 16.7)] mean 92
150 of 5,000: zoom BASE [(92, 16.7, 16.7), (93, 16.7, 16.8), (92, 16.7, 16.8), (92, 16.7, 16.8)] mean 92
150 of 5,000: box NEW [(89, 16.7, 16.7), (92, 16.7, 16.7), (92, 16.7, 16.8), (90, 16.7, 16.8)] mean 91
150 of 5,000: box BASE [(89, 16.7, 16.7), (89, 16.7, 16.7), (90, 16.7, 16.7), (89, 16.7, 16.7)] mean 89
150 of 5,000: subsystem NEW [(72, 16.7, 50), (68, 16.7, 50), (64, 16.7, 50), (68, 16.7, 50)] mean 68
150 of 5,000: subsystem BASE [(74, 16.7, 33.4), (74, 16.7, 33.4), (70, 16.7, 50), (72, 16.7, 50)] mean 72
```

Fünf Paare nur für das große Projekt, 07:20 bis 07:24, Stand `663a812` (vorbeilaufende Linien warten früher):

```text
150 of 5,000: pan NEW [(94, 16.7, 16.8), (94, 16.7, 16.7), (94, 16.7, 16.8), (94, 16.7, 16.7), (94, 16.7, 16.7)] mean 94
150 of 5,000: pan BASE [(94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7), (94, 16.7, 16.7)] mean 94
150 of 5,000: zoom NEW [(92, 16.7, 16.8), (92, 16.7, 16.8), (91, 16.7, 16.7), (92, 16.7, 16.8), (92, 16.7, 16.8)] mean 92
150 of 5,000: zoom BASE [(92, 16.7, 16.7), (92, 16.7, 16.7), (92, 16.7, 16.7), (92, 16.7, 16.7), (92, 16.7, 16.8)] mean 92
150 of 5,000: box NEW [(90, 16.7, 16.7), (90, 16.7, 16.7), (92, 16.7, 16.8), (92, 16.7, 16.8), (90, 16.7, 16.7)] mean 91
150 of 5,000: box BASE [(89, 16.7, 16.8), (91, 16.7, 16.7), (91, 16.7, 16.7), (91, 16.7, 16.8), (91, 16.7, 16.8)] mean 91
150 of 5,000: subsystem NEW [(71, 16.7, 33.4), (65, 16.7, 50), (62, 16.7, 50), (64, 16.7, 50), (68, 16.7, 50)] mean 66
150 of 5,000: subsystem BASE [(77, 16.7, 33.4), (61, 16.7, 50.1), (65, 16.7, 50), (66, 16.7, 50), (70, 16.7, 33.4)] mean 68
```

## 17. K13 und Beschriftungen

```text
[l] sample stored: lines 56, corners 112, length 31741, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] sample arranged: lines 56, corners 100, length 55519, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] sample no places: lines 32, corners 55, length 17532, labels wanted 8, shown 8 (merged without a place 0), pairs on each other 0
[l] 150/5000: lines 609, corners 1128, length 561264, labels wanted 406, shown 399 (merged without a place 1), pairs on each other 0
[l] 500: lines 792, corners 1661, length 1202127, labels wanted 477, shown 472 (merged without a place 0), pairs on each other 0
```

Mit dem Werkzeug der Nachprüfung (`ap03-nachpruefung-labels.test.ts`):

```text
[labels] sample: wanted 8, shown 8 (numbers put in the middle without a free place: 0), on each other 0, on the name of a junction 0, on a box 0
[labels] sample after 12 steps of pulling EL-008: wanted 8, shown 8 (numbers put in the middle without a free place: 0), on each other 0, on the name of a junction 0, on a box 0
[labels] sample: over 12 steps, texts that came or went: 0
[labels] 500 boxes: wanted 477, shown 472 (numbers put in the middle without a free place: 0), on each other 0, on the name of a junction 0, on a box 0
[labels] 500 boxes after 12 steps of pulling EL-040: wanted 477, shown 472 (numbers put in the middle without a free place: 0), on each other 0, on the name of a junction 0, on a box 0
[labels] 500 boxes: over 12 steps, texts that came or went: 2
[labels] 150 of 5,000: wanted 406, shown 400 (numbers put in the middle without a free place: 1), on each other 1, on the name of a junction 0, on a box 1
[labels] 150 of 5,000 after 12 steps of pulling EL-002: wanted 406, shown 399 (numbers put in the middle without a free place: 1), on each other 1, on the name of a junction 0, on a box 1
[labels] 150 of 5,000: over 12 steps, texts that came or went: 1
```

## 18. Gegenproben der Runde 2

```text
## round 2
## K10: a hard search begins with what was known
   × gives up the same line whatever was moved before 10ms
   × lets lines that only pass by follow one step later if there are many, and never two 316ms
   × a line runs the same whether the way before was known or not, also where boxes lie on each other 904ms
   × it does so too where the search for a line is given up, and close to it 2539ms
   Tests  4 failed | 151 passed (155)
## K10: where it was tried before does not count
   Tests  155 passed (155)
## K10: rounds are spared without looking
   × gives up the same line whatever was moved before 11ms
   × lets lines that only pass by follow one step later if there are many, and never two 280ms
   × a line runs the same whether the way before was known or not, also where boxes lie on each other 3368ms
   × it does so too where the search for a line is given up, and close to it 1095ms
   Tests  4 failed | 151 passed (155)
## K11: no limit for one line
   × gives up a single line when it is too much work, and not before 2337ms
   × gives up the same line whatever was moved before 270ms
   Tests  2 failed | 153 passed (155)
## K11: limit of round 1
   × gives up a single line when it is too much work, and not before 12ms
   Tests  1 failed | 154 passed (155)
## K13: numbers only with the margin
   × the number on a merged line stands free wherever there is a place for it on its line 122ms
   Tests  1 failed | 154 passed (155)
## K3: three corners, first instead of shortest
   × it does so between boxes that lie close together, with many corners 459ms
   Tests  1 failed | 154 passed (155)
## K3: four corners, first instead of shortest
   × gives up the same line whatever was moved before 95ms
   × it does so between boxes that lie close together, with many corners 16367ms
   Tests  2 failed | 153 passed (155)
## K3: grid never finds a way
   × it does so between boxes that lie close together, with many corners 14450ms
   × a line finds its way out of a spiral 5ms
   × a line finds its way between walls that are open at alternating ends 4ms
   × a line finds its way by the nearer one of two openings, twice 3ms
   Tests  4 failed | 151 passed (155)
## K3: grid, length does not count
   × a line finds its way by the nearer one of two openings, twice 15ms
   Tests  1 failed | 154 passed (155)
## afterwards, with the new test
## K10: where it was tried before does not count
   × gives up the same line whatever comes into a way that was only tried 45ms
   Tests  1 failed | 155 passed (156)
```

# Korrekturrunde 3

## 19. K16: wie deutlich ein Rand zu sehen ist

„with“: gezeichnet wie am Stand, „without“: ohne die weichen Ränder, wie am Stand `4c27d70`. „samples“: Stellen entlang der zwei zusammengefassten Linien. „expected“: Breite des Randes mal Abstand seiner Farbe zur Zeichenfläche. „lowest“: die vier schwächsten Stellen, je die schwächere Seite. „below a third“: nach der neuen Regel fehlend; „old rule“: nach der alten.

```text
with 100 % samples 161 expected 184 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
with 51 % samples 85 expected 95 lowest [95, 95, 95, 95] below a third: 0 old rule: 0
with 83 % samples 209 expected 153 lowest [138, 138, 138, 138] below a third: 0 old rule: 0
with 69 % samples 201 expected 128 lowest [131, 131, 131, 138] below a third: 0 old rule: 0
with 58 % samples 175 expected 107 lowest [92, 92, 92, 92] below a third: 0 old rule: 0
with 48 % samples 78 expected 251 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
with 40 % samples 62 expected 209 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
with 33 % samples 47 expected 247 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
without 100 % samples 161 expected 184 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
without 51 % samples 85 expected 95 lowest [0, 0, 0, 0] below a third: 18 old rule: 18
without 83 % samples 209 expected 153 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
without 69 % samples 201 expected 128 lowest [0, 0, 0, 0] below a third: 178 old rule: 178
without 58 % samples 175 expected 107 lowest [0, 0, 0, 0] below a third: 175 old rule: 175
without 48 % samples 78 expected 251 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
without 40 % samples 62 expected 209 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
without 33 % samples 47 expected 247 lowest [184, 184, 184, 184] below a third: 0 old rule: 0
```

## 20. K14: Gegenprobe

`line-way.ts:252`, `areas` durch `[]` ersetzt, alle Tests in `packages/ui/src/graph`:

```text
× takes up a line again whatever comes into a way that was only tried 668ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  packages/ui/src/graph/routes-work.test.ts > takes up a line again whatever comes into a way that was only tried
AssertionError: expected +0 to be 37 // Object.is equality
      Tests  1 failed | 156 passed (157)
```

## 21. K17: der Test zum Fehler beim Zeichnen

120 Läufe, 10:05 bis 10:14 UTC, mit einer vorübergehenden Kopie der Schauseite, die den Eingriff im frühesten Augenblick erlaubt und das Fenster drosselt. Frist für den Klick dort 4 s statt 10.

```text
                 1-fach   6-fach   12-fach
old, as it is    10/10    10/10    10/10
new, as it is    10/10    10/10    10/10
old, earliest     0/10     0/10     0/10
new, earliest    10/10    10/10    10/10
```
