# Messwerte AP3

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

Lesart: Das Ziehen eines Kastens bei 500 Kästen ist etwas schneller geworden (im Mittel 94 statt 84 Bilder). Ein Teil davon ist, dass zwischen zwei Rasterschritten jetzt nichts mehr gerechnet und gezeichnet wird; ob das alles ist, habe ich nicht einzeln gemessen. Das Ziehen eines Subsystems im großen Projekt ist langsamer geworden (im Mittel 58 statt 72 Bilder); dort hängen 173 Linien an dem, was sich bewegt, und gut 130 weitere laufen an ihm vorbei. Der Median hält die Grenze in allen Läufen.

Eine einzelne Messung mit einem früheren Zwischenstand lag beim Subsystem im großen Projekt bei 33,3 ms im Median, über der Grenze, während daneben ein voller Lauf des anderen Bau-Agenten lief (00:28 UTC). Mit dem Endstand ist das nicht wieder vorgekommen.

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
