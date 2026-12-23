# Rohdaten zu AP12

Belege zu den Zahlen in `ap12-bericht.md` und `zeitgrenzen.md`, abgeschrieben aus den Protokollen. Zeiten in Millisekunden. „Rechner der Sitzung“ ist der Linux-Rechner, auf dem gebaut wurde, ohne Grafikkarte.

## 1. Bildzeiten vor und nach der Behebung der Beschriftung (Bericht, 5.1)

`graph-speed.test.ts` allein auf dem ruhigen Rechner der Sitzung, 23.12.2026. „Vorher“ ist `labels.ts` vom alten Stand.

Vorher, Lauf 1:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":437}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":84,"median":16.7,"p95":33.3,"longest":33.4}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":71,"median":16.7,"p95":33.4,"longest":100}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":90,"median":16.7,"p95":33.3,"longest":66.6}
[speed] linux x64 | 500 boxes: arrange | {"ms":1249,"count":64,"median":16.7,"p95":16.8,"longest":200}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":88,"median":16.7,"p95":16.7,"longest":83.3}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":83.3}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":54,"median":16.7,"p95":66.7,"longest":83.4}
```

Vorher, Lauf 2:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":321}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":83,"median":16.7,"p95":33.3,"longest":33.4}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":67,"median":16.7,"p95":33.4,"longest":83.4}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":88,"median":16.7,"p95":33.3,"longest":50.1}
[speed] linux x64 | 500 boxes: arrange | {"ms":1217,"count":65,"median":16.7,"p95":16.8,"longest":150.1}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.8,"longest":50}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.8,"longest":100.1}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":63,"median":16.7,"p95":49.9,"longest":66.7}
```

Vorher, Lauf 3:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":267}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":87,"median":16.7,"p95":33.3,"longest":33.5}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":71,"median":16.7,"p95":33.4,"longest":83.3}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":87,"median":16.7,"p95":33.3,"longest":50}
[speed] linux x64 | 500 boxes: arrange | {"ms":1232,"count":62,"median":16.7,"p95":16.8,"longest":250.1}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":95,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":50}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":16.8,"longest":100}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":64,"median":16.7,"p95":50,"longest":100}
```

Nachher, Lauf 1:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":283}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":90,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":84,"median":16.7,"p95":33.4,"longest":33.4}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 500 boxes: arrange | {"ms":1123,"count":59,"median":16.7,"p95":16.7,"longest":150}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":66.7}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":100}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":59,"median":16.7,"p95":66.6,"longest":100}
```

Nachher, Lauf 2:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":292}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":90,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":76,"median":16.7,"p95":33.4,"longest":66.7}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 500 boxes: arrange | {"ms":1069,"count":57,"median":16.7,"p95":16.7,"longest":150}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":91,"median":16.7,"p95":16.7,"longest":50}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":16.7,"longest":100}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":70,"median":16.7,"p95":50,"longest":50.1}
```

Nachher, Lauf 3:

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":273}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":93,"median":16.7,"p95":16.8,"longest":33.3}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":84,"median":16.7,"p95":33.4,"longest":33.4}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":33.3}
[speed] linux x64 | 500 boxes: arrange | {"ms":982,"count":52,"median":16.7,"p95":16.8,"longest":133.4}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":50}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":100.1}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":75,"median":16.7,"p95":33.4,"longest":66.7}
```

## 2. T8 allein und unter Last (Bericht, 4.2)

Rechner der Sitzung, vier Kerne. Allein, vier Läufe nacheinander: 68.973, 69.018, 67.940, 68.400. Sechs Läufe zugleich: 96.978, 98.024, 97.761, 98.604, 97.163, 98.446. Alle zehn bestanden.

## 3. Ein Befehl an einer großen Ansicht, allein im Kern (`zeitgrenzen.md`, 2.1)

Median von 41 Aufrufen von `view.setNodes` im großen Projekt, Rechner der Sitzung, mit einem Wegwerf-Skript. „normal form“ ist das Bringen in die Schreibweise, „check“ die Prüfung der Zeile. Vorne steht die Zahl der gespeicherten Lagen.

```text
500 setNodes 1.3 normal form 0.4 check 0.4
1000 setNodes 2.7 normal form 0.9 check 0.8
2000 setNodes 7.1 normal form 2.1 check 1.9
3398 setNodes 12.3 normal form 3.8 check 2.7
```

## 4. Der Dialog (Bericht, 5.2)

Wegwerf-Tests an der gebauten Anwendung ohne die Behebung, Rechner der Sitzung, 23.12.2026. Die Tests selbst sind nicht eingecheckt.

**Wie lange das Formular offen war, bevor es abgeschickt wurde** (zusätzliche Wartezeit; danach sofort Leertaste auf dem Kasten):

| Zusätzlich offen | Ergebnis |
| --- | --- |
| 0, 0, 0, 100 | viermal ausgewählt |
| 250, 250, 250, 500, 500, 500 | sechsmal nichts ausgewählt; eine zweite Leertaste danach wählte jedes Mal aus |

**Wie lange der Dialog nach dem Schließen in der Seite blieb, wenn er noch erschien:** 16, 16, 16. Mit umbenannten Bewegungen 234, 235, 234; die Deckkraft stand beim Schließen bei 0,8 und sprang auf 1,0.

**Wann der Fokus zurückkam, nachdem der Dialog aus der Seite war:**

| Dialog | Abstand |
| --- | --- |
| „Delete …?“ im Schaufenster, vier Versuche | 12,2; 19,3; 5,6; 6,4 |
| „Create project“ in der echten Anwendung, acht Versuche | 0,8 bis 1,3 in sieben; der achte Wert ist im Protokoll abgeschnitten |

Setzte die Seite den Fokus im selben Augenblick in die Tabelle, nahm ihn die Rückkehr wieder weg, und `⌫` blieb ohne Wirkung (zwei von zwei; Abstand 6,6 und 7,2).

**`Esc` gleich nach dem Öffnen der Palette** (mit der Behebung, Ausblenden auf 1 Sekunde verlängert): ohne Dialog davor 0 von 20 verloren, über einem ausblendenden Dialog 16 von 20.

**`Esc` im Graph, während ein Dialog ausblendet** (mit der Behebung, auf 3 Sekunden verlängert, zwei Läufe): ausgewählt 1, nach `Esc` 1, nach einem zweiten 1, nach einem dritten, als der Dialog weg war, 0.

**Zeitleiste am Mac** aus der Meldung von T8, Lauf 51232049140, Auftrag 158247573320 (gekürzt um den Teil nach 20 Sekunden). Zwischen dem Erscheinen des Formulars (122) und dem Abschicken (346) liegen 224:

```text
105 pointerdown at button; 107 pointerup at button; 122 now 0 selected, 0 names open, 0 banners; 346 pointerdown at button; 348 pointerup at button; 517 a new graph; 620 keydown Escape at react-flow__node (0 selected, 1 dialogs); 623 keyup Escape at react-flow__node (0 selected, 1 dialogs); 633 keydown Space at react-flow__node (0 selected, 1 dialogs); 636 keyup Space at react-flow__node (0 selected, 1 dialogs); 640 keydown Escape was taken; 640 keydown Space was taken
```

## 5. Zeilen der Zeitgrenzen aus den Läufen bei GitHub

Hinter dem zweiten Strich steht Median und größter Wert, dahinter alle Werte in ihrer Reihenfolge.

### Lauf 51209776616 auf `9e31310`

```text
[limit] linux x64 | large project: open | median 198.4 ms, longest 235.6 ms | 217.6 220.4 235.6 191.3 198.4 194.4 197.7 195.4 202.5
[limit] linux x64 | large project: command object.update | median 0.9 ms, longest 3.1 ms | 3.1 0.9 1.0 0.9 1.0 0.8 0.7 0.8 1.4
[limit] linux x64 | large project: command element.create | median 1.4 ms, longest 2.5 ms | 2.5 1.7 1.5 1.5 1.3 1.1 1.4 1.4 1.3
[limit] linux x64 | large project: write | median 42.2 ms, longest 49.9 ms | 45.4 49.9 41.8 42.2 41.8 40.8 41.2 45.0 49.4
[limit] linux x64 | large project: search | median 6.1 ms, longest 7.2 ms | 6.7 6.8 5.2 5.0 7.2 6.5 4.7 4.8 6.1
[limit] linux x64 | large project: search, many hits | median 2.2 ms, longest 2.9 ms | 2.9 1.9 1.7 1.7 2.4 2.2 2.5 2.4 2.1
[limit] linux x64 | with a view of all places: open | median 215.6 ms, longest 290.4 ms | 207.4 217.9 212.8 207.2 215.6 212.8 216.1 219.3 290.4
[limit] linux x64 | with a view of all places: command object.update | median 0.7 ms, longest 1.0 ms | 0.8 0.8 0.8 0.7 0.7 0.7 0.7 0.7 1.0
[limit] linux x64 | with a view of all places: command element.create | median 1.2 ms, longest 1.4 ms | 1.4 1.2 1.2 1.1 1.2 1.1 1.3 1.2 1.3
[limit] linux x64 | with a view of all places: command view.setNodes | median 20.5 ms, longest 22.7 ms | 22.7 18.6 19.9 18.4 21.0 19.3 21.7 22.0 20.5
[limit] linux x64 | with a view of all places: write | median 48.4 ms, longest 52.4 ms | 48.1 49.3 47.2 48.4 45.4 48.1 48.8 48.8 52.4
[limit] linux x64 | with a view of all places: search | median 4.5 ms, longest 8.9 ms | 4.4 4.4 6.5 4.3 7.0 4.5 4.4 8.9 6.7
[limit] linux x64 | with a view of all places: search, many hits | median 2.1 ms, longest 2.5 ms | 2.1 2.0 2.3 2.1 2.5 2.1 1.8 2.1 2.3
[limit] linux x64 | with a damaged line: open | median 196.0 ms, longest 203.3 ms | 201.8 196.8 196.0 197.0 194.5 203.3 193.2 194.0 195.7
[limit] linux x64 | with a damaged line: command object.update | median 165.5 ms, longest 173.1 ms | 172.0 165.6 168.0 162.5 173.1 164.0 165.5 163.6 163.9
[limit] linux x64 | with a damaged line: command element.create | median 190.6 ms, longest 254.6 ms | 188.6 188.1 193.6 186.4 254.6 186.7 196.3 190.6 191.4
[limit] linux x64 | with a damaged line: write | median 40.8 ms, longest 44.5 ms | 44.5 41.0 42.4 40.2 44.1 39.4 40.8 39.2 39.3
[limit] linux x64 | with a damaged line: search | median 4.7 ms, longest 7.0 ms | 6.7 4.6 7.0 4.5 6.3 4.7 4.7 4.5 4.4
[limit] linux x64 | with a damaged line: search, many hits | median 2.5 ms, longest 2.7 ms | 2.4 2.5 2.6 2.4 2.3 2.7 2.3 2.6 2.6
[limit] linux x64 | large project: the whole model from the service to the window | median 73.1 ms, longest 170.8 ms | 133.9 73.1 90.8 42.4 170.8 83.1 50.5 39.2 40.6
[speed] linux x64 | 500 boxes: first picture | {"ms":229}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":84,"median":16.7,"p95":33.3,"longest":66.7}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":95,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 500 boxes: arrange | {"ms":743,"count":45,"median":16.7,"p95":16.8,"longest":83.3}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":93,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.8,"longest":66.7}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":80,"median":16.7,"p95":33.3,"longest":66.7}
[limit] darwin arm64 | large project: open | median 237.4 ms, longest 261.9 ms | 237.4 241.3 241.6 261.9 203.7 226.4 215.3 256.2 235.4
[limit] darwin arm64 | large project: command object.update | median 0.9 ms, longest 2.7 ms | 2.7 0.7 0.9 0.9 0.9 0.7 1.2 0.5 0.7
[limit] darwin arm64 | large project: command element.create | median 1.2 ms, longest 2.7 ms | 2.1 1.4 1.1 2.7 1.2 1.0 1.0 1.2 1.2
[limit] darwin arm64 | large project: write | median 52.5 ms, longest 86.5 ms | 56.0 86.5 49.4 48.4 51.2 60.5 52.9 52.4 52.5
[limit] darwin arm64 | large project: search | median 5.0 ms, longest 7.9 ms | 5.7 6.4 7.9 4.0 4.0 6.8 3.9 5.0 4.7
[limit] darwin arm64 | large project: search, many hits | median 1.9 ms, longest 4.4 ms | 1.7 1.4 2.0 1.5 3.8 4.4 1.9 1.6 2.2
[limit] darwin arm64 | with a view of all places: open | median 256.8 ms, longest 322.5 ms | 244.9 322.5 260.7 313.5 253.8 256.8 272.9 229.5 241.7
[limit] darwin arm64 | with a view of all places: command object.update | median 0.7 ms, longest 1.9 ms | 0.7 1.6 1.9 0.8 0.5 0.7 0.8 0.5 0.5
[limit] darwin arm64 | with a view of all places: command element.create | median 1.5 ms, longest 2.0 ms | 1.6 2.0 1.5 2.0 1.4 1.0 1.3 1.0 1.9
[limit] darwin arm64 | with a view of all places: command view.setNodes | median 23.7 ms, longest 31.1 ms | 28.5 26.6 23.7 23.1 31.1 21.9 25.5 18.7 18.7
[limit] darwin arm64 | with a view of all places: write | median 62.8 ms, longest 85.0 ms | 85.0 63.0 68.0 59.0 56.6 70.3 62.8 55.1 55.7
[limit] darwin arm64 | with a view of all places: search | median 4.7 ms, longest 15.6 ms | 15.6 4.2 5.0 4.3 4.8 4.7 4.7 10.4 3.7
[limit] darwin arm64 | with a view of all places: search, many hits | median 1.9 ms, longest 3.7 ms | 3.1 3.7 2.5 1.5 1.6 2.0 1.9 1.7 1.9
[limit] darwin arm64 | with a damaged line: open | median 241.3 ms, longest 330.7 ms | 228.4 248.5 330.7 292.1 213.9 214.6 269.2 241.3 190.5
[limit] darwin arm64 | with a damaged line: command object.update | median 187.3 ms, longest 323.9 ms | 208.4 198.6 323.9 281.0 182.4 179.1 180.1 187.3 173.1
[limit] darwin arm64 | with a damaged line: command element.create | median 219.9 ms, longest 345.4 ms | 211.4 219.9 345.4 234.4 204.0 262.9 188.8 283.2 182.6
[limit] darwin arm64 | with a damaged line: write | median 49.5 ms, longest 87.1 ms | 49.5 58.5 87.1 53.2 44.7 53.6 43.0 42.9 43.5
[limit] darwin arm64 | with a damaged line: search | median 4.6 ms, longest 6.1 ms | 4.2 6.1 4.8 5.4 3.8 4.6 4.1 4.8 4.6
[limit] darwin arm64 | with a damaged line: search, many hits | median 1.8 ms, longest 9.3 ms | 2.2 4.0 9.3 1.5 1.6 1.8 1.6 1.8 2.7
[limit] darwin arm64 | large project: the whole model from the service to the window | median 47.2 ms, longest 136.6 ms | 58.2 136.6 57.8 75.2 47.2 37.6 37.9 35.0 36.2
[speed] darwin arm64 | 500 boxes: first picture | {"ms":232}
[speed] darwin arm64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":92,"median":16.7,"p95":19.2,"longest":34.8}
[speed] darwin arm64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":73,"median":17.4,"p95":35.4,"longest":68.1}
[speed] darwin arm64 | 500 boxes: box | {"boxes":500,"lines":792,"count":78,"median":17,"p95":33.6,"longest":66.7}
[speed] darwin arm64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":92,"median":16.6,"p95":19.3,"longest":36.1}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":746,"count":44,"median":16.7,"p95":28.3,"longest":101.8}
[speed] darwin arm64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":81,"median":17.4,"p95":32.4,"longest":37.4}
[speed] darwin arm64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":69,"median":18.8,"p95":34.2,"longest":37.4}
[speed] darwin arm64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.6,"p95":19.6,"longest":65.9}
[speed] darwin arm64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":82,"median":16.7,"p95":34.5,"longest":50.5}
[limit] win32 x64 | large project: open | median 341.9 ms, longest 419.5 ms | 376.6 384.0 382.2 341.1 338.1 341.9 338.6 331.3 419.5
[limit] win32 x64 | large project: command object.update | median 1.0 ms, longest 4.6 ms | 4.6 1.2 1.0 1.0 1.3 1.0 0.8 0.8 1.0
[limit] win32 x64 | large project: command element.create | median 1.6 ms, longest 3.4 ms | 3.4 1.7 1.8 1.4 1.6 1.5 1.3 1.2 1.6
[limit] win32 x64 | large project: write | median 113.3 ms, longest 137.9 ms | 137.9 113.1 113.3 121.0 116.8 111.2 113.5 108.7 110.3
[limit] win32 x64 | large project: search | median 9.3 ms, longest 12.8 ms | 12.8 9.3 9.8 8.3 8.2 9.7 8.5 7.4 10.3
[limit] win32 x64 | large project: search, many hits | median 3.6 ms, longest 3.8 ms | 3.0 2.6 3.7 3.7 3.5 3.6 3.8 3.4 3.8
[limit] win32 x64 | with a view of all places: open | median 367.8 ms, longest 461.3 ms | 356.1 374.5 360.9 367.8 376.3 365.8 370.5 461.3 360.1
[limit] win32 x64 | with a view of all places: command object.update | median 0.7 ms, longest 0.8 ms | 0.7 0.8 0.7 0.7 0.8 0.7 0.7 0.8 0.8
[limit] win32 x64 | with a view of all places: command element.create | median 1.3 ms, longest 1.5 ms | 1.5 1.3 1.3 1.4 1.3 1.2 1.4 1.3 1.3
[limit] win32 x64 | with a view of all places: command view.setNodes | median 30.9 ms, longest 35.0 ms | 35.0 30.4 31.0 30.4 30.8 30.9 31.5 32.4 29.9
[limit] win32 x64 | with a view of all places: write | median 134.1 ms, longest 142.9 ms | 119.3 122.4 128.6 139.0 128.7 142.9 134.1 135.5 134.2
[limit] win32 x64 | with a view of all places: search | median 7.7 ms, longest 12.9 ms | 7.2 7.1 7.7 7.3 8.3 8.5 8.1 12.9 7.5
[limit] win32 x64 | with a view of all places: search, many hits | median 2.8 ms, longest 3.7 ms | 2.9 2.7 2.6 3.0 2.6 2.9 2.8 3.7 2.5
[limit] win32 x64 | with a damaged line: open | median 333.3 ms, longest 349.4 ms | 341.9 333.1 337.7 333.3 349.4 325.4 329.4 337.6 328.2
[limit] win32 x64 | with a damaged line: command object.update | median 272.3 ms, longest 281.9 ms | 270.7 275.9 272.5 277.7 270.3 269.1 281.9 272.3 267.8
[limit] win32 x64 | with a damaged line: command element.create | median 316.6 ms, longest 388.8 ms | 318.1 316.6 316.2 388.8 327.6 308.0 310.3 309.9 346.4
[limit] win32 x64 | with a damaged line: write | median 112.3 ms, longest 137.9 ms | 115.2 112.8 110.1 112.3 108.3 117.3 108.2 107.4 137.9
[limit] win32 x64 | with a damaged line: search | median 8.0 ms, longest 10.6 ms | 8.4 8.0 7.3 9.8 7.2 7.2 10.6 7.3 10.6
[limit] win32 x64 | with a damaged line: search, many hits | median 3.7 ms, longest 3.9 ms | 3.4 3.8 3.8 2.8 2.6 3.7 3.5 3.9 3.8
[limit] win32 x64 | large project: the whole model from the service to the window | median 64.2 ms, longest 424.0 ms | 424.0 91.8 68.9 66.3 64.2 63.6 63.6 58.1 62.9
[speed] win32 x64 | 500 boxes: first picture | {"ms":297}
[speed] win32 x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":64,"median":31.2,"p95":31.3,"longest":46.9}
[speed] win32 x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":64,"median":15.7,"p95":46.9,"longest":78.1}
[speed] win32 x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":15.6,"p95":31.2,"longest":31.4}
[speed] win32 x64 | 500 boxes: arrange | {"ms":1267,"count":81,"median":15.6,"p95":15.7,"longest":156.3}
[speed] win32 x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":97,"median":15.6,"p95":15.7,"longest":46.9}
[speed] win32 x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":95,"median":15.6,"p95":15.7,"longest":109.4}
[speed] win32 x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":70,"median":15.7,"p95":46.9,"longest":62.5}
```

### Lauf 51244709724 auf `51a7a15`

```text
[limit] linux x64 | large project: open | median 174.8 ms, longest 275.7 ms | 186.8 182.5 275.7 167.7 174.8 164.4 222.0 164.9 167.5
[limit] linux x64 | large project: command object.update | median 0.9 ms, longest 3.0 ms | 3.0 0.9 2.5 0.9 0.9 0.9 0.7 0.6 1.2
[limit] linux x64 | large project: command element.create | median 1.3 ms, longest 2.3 ms | 2.3 1.4 1.4 1.2 1.3 1.3 1.1 1.0 1.3
[limit] linux x64 | large project: write | median 46.5 ms, longest 92.7 ms | 47.7 46.5 40.7 37.0 40.0 41.9 69.8 92.7 47.2
[limit] linux x64 | large project: search | median 6.0 ms, longest 7.2 ms | 6.4 5.7 6.0 5.2 6.4 6.8 4.8 4.8 7.2
[limit] linux x64 | large project: search, many hits | median 2.0 ms, longest 2.8 ms | 2.8 1.8 2.4 1.7 1.9 1.9 2.3 2.6 2.0
[limit] linux x64 | with a view of all places: open | median 184.2 ms, longest 208.7 ms | 178.4 203.7 173.1 177.9 180.6 184.6 184.2 194.4 208.7
[limit] linux x64 | with a view of all places: command object.update | median 0.7 ms, longest 0.8 ms | 0.7 0.8 0.7 0.7 0.6 0.6 0.7 0.7 0.7
[limit] linux x64 | with a view of all places: command element.create | median 1.1 ms, longest 1.6 ms | 1.3 1.1 1.0 1.1 1.6 1.1 1.1 1.0 1.2
[limit] linux x64 | with a view of all places: command view.setNodes | median 16.6 ms, longest 23.1 ms | 18.1 16.1 23.1 15.7 17.6 16.4 16.6 16.6 16.0
[limit] linux x64 | with a view of all places: write | median 50.0 ms, longest 112.7 ms | 56.8 48.8 44.2 45.4 47.5 112.7 51.3 61.5 50.0
[limit] linux x64 | with a view of all places: search | median 4.5 ms, longest 7.2 ms | 4.3 4.3 4.3 4.3 4.5 4.5 4.6 7.2 4.9
[limit] linux x64 | with a view of all places: search, many hits | median 1.8 ms, longest 2.1 ms | 1.6 1.6 1.9 1.8 1.7 2.0 1.6 1.8 2.1
[limit] linux x64 | with a damaged line: open | median 160.0 ms, longest 167.5 ms | 166.3 159.7 167.5 160.0 163.9 156.8 159.8 158.6 161.9
[limit] linux x64 | with a damaged line: command object.update | median 141.2 ms, longest 229.5 ms | 138.9 141.2 149.8 165.8 229.5 136.8 139.0 141.7 138.3
[limit] linux x64 | with a damaged line: command element.create | median 161.7 ms, longest 233.6 ms | 158.4 161.7 156.7 159.4 162.7 156.1 167.9 163.9 233.6
[limit] linux x64 | with a damaged line: write | median 41.9 ms, longest 53.5 ms | 45.1 45.5 41.9 42.2 39.4 41.8 40.9 40.7 53.5
[limit] linux x64 | with a damaged line: search | median 4.4 ms, longest 6.7 ms | 4.4 4.2 4.5 4.3 6.7 4.4 4.4 4.4 6.0
[limit] linux x64 | with a damaged line: search, many hits | median 2.4 ms, longest 2.9 ms | 1.9 2.7 2.9 2.8 2.4 1.9 2.4 2.2 2.4
[limit] linux x64 | large project: the whole model from the service to the window | median 63.7 ms, longest 140.4 ms | 140.4 63.7 51.2 34.8 35.6 37.1 99.5 89.3 68.7
[speed] linux x64 | 500 boxes: first picture | {"ms":230}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":92,"median":16.7,"p95":16.8,"longest":33.4}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":86,"median":16.7,"p95":33.3,"longest":50}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: arrange | {"ms":753,"count":51,"median":16.7,"p95":16.7,"longest":116.6}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":33.3}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":90,"median":16.7,"p95":16.7,"longest":66.7}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":79,"median":16.7,"p95":33.4,"longest":66.7}
[limit] darwin arm64 | large project: open | median 235.8 ms, longest 277.6 ms | 254.1 259.0 277.6 231.2 235.0 255.6 228.7 224.3 235.8
[limit] darwin arm64 | large project: command object.update | median 0.7 ms, longest 2.7 ms | 2.7 0.7 0.8 0.7 0.9 0.7 0.6 0.6 1.7
[limit] darwin arm64 | large project: command element.create | median 1.3 ms, longest 2.4 ms | 2.4 1.4 1.3 1.2 2.4 1.6 1.0 1.2 1.3
[limit] darwin arm64 | large project: write | median 56.4 ms, longest 72.1 ms | 61.1 56.5 51.6 57.7 51.9 52.9 54.0 72.1 56.4
[limit] darwin arm64 | large project: search | median 5.0 ms, longest 8.3 ms | 6.6 8.3 4.7 5.0 4.3 5.8 4.1 4.6 5.6
[limit] darwin arm64 | large project: search, many hits | median 1.9 ms, longest 2.5 ms | 1.8 2.3 1.6 1.9 2.0 2.5 1.7 1.8 2.0
[limit] darwin arm64 | with a view of all places: open | median 247.0 ms, longest 290.3 ms | 236.9 244.6 290.3 241.2 264.3 248.9 247.0 241.1 275.5
[limit] darwin arm64 | with a view of all places: command object.update | median 0.6 ms, longest 0.6 ms | 0.6 0.5 0.6 0.5 0.6 0.5 0.5 0.6 0.6
[limit] darwin arm64 | with a view of all places: command element.create | median 1.2 ms, longest 2.3 ms | 1.2 1.2 2.3 1.1 1.3 0.9 0.9 0.9 1.5
[limit] darwin arm64 | with a view of all places: command view.setNodes | median 21.1 ms, longest 22.4 ms | 22.4 19.6 20.9 20.4 21.6 21.8 21.1 20.4 22.2
[limit] darwin arm64 | with a view of all places: write | median 59.4 ms, longest 60.6 ms | 58.4 60.6 59.6 60.2 54.2 57.6 60.5 59.4 57.4
[limit] darwin arm64 | with a view of all places: search | median 4.2 ms, longest 9.6 ms | 3.9 5.0 4.1 4.7 4.2 4.0 4.0 7.3 9.6
[limit] darwin arm64 | with a view of all places: search, many hits | median 1.8 ms, longest 2.5 ms | 1.7 2.3 1.7 1.6 2.5 1.7 1.8 1.8 2.2
[limit] darwin arm64 | with a damaged line: open | median 222.8 ms, longest 274.2 ms | 219.0 220.4 222.8 274.2 235.8 234.3 217.4 219.3 223.3
[limit] darwin arm64 | with a damaged line: command object.update | median 190.8 ms, longest 226.2 ms | 196.5 187.8 190.8 226.2 210.7 180.9 192.4 189.8 190.5
[limit] darwin arm64 | with a damaged line: command element.create | median 212.5 ms, longest 289.1 ms | 210.7 215.5 215.3 212.9 289.1 207.0 207.1 207.6 212.5
[limit] darwin arm64 | with a damaged line: write | median 50.6 ms, longest 60.8 ms | 51.2 48.5 60.8 50.1 54.6 50.0 48.4 50.6 50.9
[limit] darwin arm64 | with a damaged line: search | median 4.0 ms, longest 6.9 ms | 4.0 3.8 4.4 3.9 5.4 6.9 4.0 3.8 4.2
[limit] darwin arm64 | with a damaged line: search, many hits | median 1.8 ms, longest 2.2 ms | 2.2 1.9 1.9 1.7 1.8 2.2 1.7 1.8 1.7
[limit] darwin arm64 | large project: the whole model from the service to the window | median 47.5 ms, longest 93.0 ms | 93.0 60.7 54.7 47.3 47.5 48.1 46.4 44.2 43.0
[speed] darwin arm64 | 500 boxes: first picture | {"ms":347}
[speed] darwin arm64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":72,"median":17.6,"p95":35.4,"longest":38.7}
[speed] darwin arm64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":68,"median":17.6,"p95":33.4,"longest":166.7}
[speed] darwin arm64 | 500 boxes: box | {"boxes":500,"lines":792,"count":69,"median":17.5,"p95":34.8,"longest":66.5}
[speed] darwin arm64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":83,"median":16.8,"p95":33.8,"longest":35.4}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":1153,"count":60,"median":16.7,"p95":19,"longest":136.4}
[speed] darwin arm64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":84,"median":16.8,"p95":33.1,"longest":35.5}
[speed] darwin arm64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":76,"median":16.9,"p95":33.5,"longest":35.4}
[speed] darwin arm64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":20.9,"longest":99.9}
[speed] darwin arm64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":69,"median":16.9,"p95":50,"longest":66.7}
[limit] win32 x64 | large project: open | median 223.2 ms, longest 261.0 ms | 236.7 224.5 261.0 224.7 223.2 217.6 221.1 211.2 212.5
[limit] win32 x64 | large project: command object.update | median 1.0 ms, longest 3.4 ms | 3.4 1.0 1.1 1.0 1.0 0.9 0.8 0.8 0.9
[limit] win32 x64 | large project: command element.create | median 1.4 ms, longest 2.8 ms | 2.8 1.4 1.6 1.3 1.6 1.4 1.1 1.2 1.2
[limit] win32 x64 | large project: write | median 76.4 ms, longest 85.8 ms | 85.8 73.5 77.0 82.8 73.5 75.6 82.1 76.4 73.2
[limit] win32 x64 | large project: search | median 6.0 ms, longest 10.0 ms | 8.5 10.0 8.5 4.8 6.0 4.9 7.3 5.1 5.0
[limit] win32 x64 | large project: search, many hits | median 2.4 ms, longest 3.1 ms | 2.6 2.4 3.1 2.1 3.1 2.2 2.3 2.2 2.4
[limit] win32 x64 | with a view of all places: open | median 229.1 ms, longest 278.9 ms | 278.9 251.6 231.2 228.4 223.7 228.5 231.1 229.1 223.1
[limit] win32 x64 | with a view of all places: command object.update | median 0.8 ms, longest 1.2 ms | 1.0 0.8 0.8 0.7 0.8 0.8 1.2 0.7 0.7
[limit] win32 x64 | with a view of all places: command element.create | median 1.2 ms, longest 1.5 ms | 1.5 1.4 1.3 1.1 1.2 1.1 1.3 1.1 1.2
[limit] win32 x64 | with a view of all places: command view.setNodes | median 21.2 ms, longest 24.8 ms | 23.2 19.8 21.6 21.2 19.6 20.5 24.8 18.9 22.6
[limit] win32 x64 | with a view of all places: write | median 87.5 ms, longest 98.8 ms | 98.8 84.2 89.2 91.3 87.5 82.8 82.7 91.1 83.1
[limit] win32 x64 | with a view of all places: search | median 5.0 ms, longest 7.5 ms | 6.8 5.0 5.0 7.5 5.0 4.9 6.7 5.0 4.9
[limit] win32 x64 | with a view of all places: search, many hits | median 2.4 ms, longest 3.1 ms | 3.1 2.4 2.4 3.0 2.4 2.3 2.6 2.3 2.3
[limit] win32 x64 | with a damaged line: open | median 214.2 ms, longest 220.4 ms | 216.6 210.6 220.4 217.9 208.5 215.5 214.2 206.7 205.4
[limit] win32 x64 | with a damaged line: command object.update | median 171.8 ms, longest 199.9 ms | 172.6 171.8 175.4 199.9 168.7 167.8 171.8 172.8 168.1
[limit] win32 x64 | with a damaged line: command element.create | median 195.6 ms, longest 213.4 ms | 192.6 198.4 200.9 193.8 189.8 195.6 197.8 213.4 187.2
[limit] win32 x64 | with a damaged line: write | median 75.7 ms, longest 82.3 ms | 75.4 76.0 76.2 74.9 74.3 77.4 75.7 82.3 74.5
[limit] win32 x64 | with a damaged line: search | median 5.0 ms, longest 10.6 ms | 7.8 4.9 5.1 10.6 5.0 5.0 5.0 7.2 4.8
[limit] win32 x64 | with a damaged line: search, many hits | median 2.2 ms, longest 3.2 ms | 3.0 2.4 2.2 3.2 2.2 2.2 2.2 3.0 2.2
[limit] win32 x64 | large project: the whole model from the service to the window | median 36.4 ms, longest 210.1 ms | 116.4 38.5 34.6 210.1 36.4 40.2 33.1 36.4 34.6
[speed] win32 x64 | 500 boxes: first picture | {"ms":222}
[speed] win32 x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":15.6,"p95":31.2,"longest":31.4}
[speed] win32 x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":100,"median":15.6,"p95":15.7,"longest":15.8}
[speed] win32 x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":84,"median":15.6,"p95":31.3,"longest":31.4}
[speed] win32 x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":100,"median":15.6,"p95":15.7,"longest":31.2}
[speed] win32 x64 | 500 boxes: arrange | {"ms":792,"count":47,"median":15.6,"p95":15.7,"longest":125.1}
[speed] win32 x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":100,"median":15.6,"p95":15.7,"longest":15.8}
[speed] win32 x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":98,"median":15.6,"p95":15.7,"longest":31.2}
[speed] win32 x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":96,"median":15.6,"p95":15.7,"longest":62.5}
[speed] win32 x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":83,"median":15.6,"p95":31.3,"longest":62.5}
```
