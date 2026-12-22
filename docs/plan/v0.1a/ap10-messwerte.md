# Messwerte AP10 Systemgraph

Die Zeilen `[speed]` aus `apps/desktop/e2e/graph-speed.test.ts`, unverändert aus den Protokollen von Lauf 51062126939 bei GitHub auf `a79d41c` (22.12.2026). Danach kamen nur noch der Bericht und diese Datei dazu. Zeiten in ms; `count` ist die Zahl der Bilder während der Geste, `p95` die Zeit, die 95 von 100 Bildern höchstens brauchten.

## Linux

Auftrag 157660864409

```text
[speed] linux x64 | 500 boxes: first picture | {"ms":287}
[speed] linux x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":85,"median":16.7,"p95":33.3,"longest":33.5}
[speed] linux x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":94,"median":16.7,"p95":16.8,"longest":16.8}
[speed] linux x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":71,"median":16.7,"p95":33.4,"longest":50}
[speed] linux x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":96,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 500 boxes: arrange | {"ms":974,"count":57,"median":16.7,"p95":16.7,"longest":150.1}
[speed] linux x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":94,"median":16.7,"p95":16.7,"longest":16.8}
[speed] linux x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.7,"longest":50}
[speed] linux x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":92,"median":16.7,"p95":16.8,"longest":49.9}
[speed] linux x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":70,"median":16.7,"p95":33.4,"longest":66.7}
```

## Mac (Apple-Chip)

Auftrag 157660864699

```text
[speed] darwin arm64 | 500 boxes: first picture | {"ms":296}
[speed] darwin arm64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":94,"median":16.6,"p95":17.9,"longest":21.6}
[speed] darwin arm64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":78,"median":16.7,"p95":33.3,"longest":99.7}
[speed] darwin arm64 | 500 boxes: box | {"boxes":500,"lines":792,"count":80,"median":16.7,"p95":34.3,"longest":49.1}
[speed] darwin arm64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":91,"median":16.6,"p95":18.5,"longest":34.7}
[speed] darwin arm64 | 500 boxes: arrange | {"ms":1118,"count":60,"median":16.6,"p95":19.9,"longest":137.9}
[speed] darwin arm64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":85,"median":16.8,"p95":33.4,"longest":38.4}
[speed] darwin arm64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":73,"median":17.7,"p95":34.4,"longest":38.1}
[speed] darwin arm64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":89,"median":16.7,"p95":28.1,"longest":49.7}
[speed] darwin arm64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":75,"median":16.9,"p95":49.5,"longest":67.3}
```

## Windows

Auftrag 157660863921

```text
[speed] win32 x64 | 500 boxes: first picture | {"ms":224}
[speed] win32 x64 | 500 boxes: pan | {"boxes":500,"lines":792,"count":99,"median":15.6,"p95":15.7,"longest":31.3}
[speed] win32 x64 | 500 boxes: zoom | {"boxes":500,"lines":792,"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: box | {"boxes":500,"lines":792,"count":87,"median":15.6,"p95":31.2,"longest":46.9}
[speed] win32 x64 | 500 boxes: subsystem | {"boxes":500,"lines":792,"count":101,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 500 boxes: arrange | {"ms":752,"count":49,"median":15.6,"p95":15.7,"longest":109.4}
[speed] win32 x64 | 150 of 5,000: pan | {"boxes":141,"lines":609,"count":100,"median":15.6,"p95":15.7,"longest":15.7}
[speed] win32 x64 | 150 of 5,000: zoom | {"boxes":141,"lines":609,"count":99,"median":15.6,"p95":15.7,"longest":31.2}
[speed] win32 x64 | 150 of 5,000: box | {"boxes":141,"lines":609,"count":97,"median":15.6,"p95":15.7,"longest":31.3}
[speed] win32 x64 | 150 of 5,000: subsystem | {"boxes":141,"lines":609,"count":84,"median":15.6,"p95":31.3,"longest":46.8}
```
