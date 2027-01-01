# Messwerte und Rohdaten AP5a

Alle Uhrzeiten in UTC, 01.01.2027. GitHub: Lauf 53191669930 auf `5ef4efc` (20:00 bis 20:36), wo nichts anderes dabeisteht. Rechner der Sitzung: Linux, 4 Kerne, ext4, Node 22.24.0.

## 1. Lesen und überwachen bei 2.000 Dateien

`apps/desktop/e2e/files-speed.test.ts`: 2.000 Dateien in 40 Ordnern, zusammen 200 MB, immer dieselben. Zeilen des Protokolls, gekürzt um die Einzelwerte, wo sie nichts zusätzlich sagen.

```text
[files] linux x64 | 200 MB hashed in 608 ms, 329 MB/s
[limit] linux x64 | 2,000 files, open and read, nothing has changed | median 62.4 ms, longest 104.4 ms, limit 1000 ms | 104.4 77.4 64.9 70.8 63.7 62.4 61.7 61.4 61.3 61.5 61.6 61.6 61.6 64.2 62.6
[limit] linux x64 | 2,000 files, read again, nothing has changed | median 51.0 ms, longest 65.4 ms, limit 1000 ms | 60.1 58.9 65.4 51.7 52.0 50.6 50.4 51.0 50.3 49.8 51.0 51.4 60.7 50.7 50.7
[limit] linux x64 | 2,000 files, keep what was found | median 15.9 ms, longest 25.7 ms, no limit | 25.7 18.1 18.7 20.4 16.4 15.6 15.2 15.2 15.3 15.5 15.5 15.1 19.2 19.3 15.9
[limit] linux x64 | 2,000 files, one renamed outside, until it is told | median 201.9 ms, longest 202.1 ms, limit 1000 ms | 153.0 202.1 201.9 201.9 201.0 201.9 201.9 201.7 202.0 202.1 201.7
[limit] linux x64 | 2,000 files, read the folders that were told | median 11.6 ms, longest 12.8 ms, no limit | 9.3 12.3 12.2 11.8 12.8 11.6 11.2 11.5 11.2 11.6 11.5
[files] darwin arm64 | 200 MB hashed in 540 ms, 370 MB/s
[limit] darwin arm64 | 2,000 files, open and read, nothing has changed | median 62.0 ms, longest 121.8 ms, limit 1000 ms | 121.8 73.3 82.7 72.8 46.6 54.3 62.0 51.3 68.8 73.9 67.6 38.1 51.9 40.3 45.5
[limit] darwin arm64 | 2,000 files, read again, nothing has changed | median 50.1 ms, longest 86.0 ms, limit 1000 ms | 82.9 72.1 72.3 42.3 42.7 86.0 50.1 70.6 52.7 65.0 49.6 30.4 47.1 32.2 31.8
[limit] darwin arm64 | 2,000 files, keep what was found | median 16.2 ms, longest 40.4 ms, no limit | 28.7 16.2 18.0 12.6 12.7 14.7 40.4 18.2 13.5 17.1 14.8 24.3 19.1 12.1 12.7
[limit] darwin arm64 | 2,000 files, one renamed outside, until it is told | median 241.8 ms, longest 322.2 ms, limit 1000 ms | 165.7 322.2 221.8 241.8 244.4 264.7 218.4 303.3 239.9 305.4 219.5
[limit] darwin arm64 | 2,000 files, read the folders that were told | median 10.7 ms, longest 23.4 ms, no limit | 10.7 15.6 8.5 13.2 23.4 12.6 10.3 10.6 9.1 19.5 8.3
[files] win32 x64 | 200 MB hashed in 1377 ms, 145 MB/s
[limit] win32 x64 | 2,000 files, open and read, nothing has changed | median 137.4 ms, longest 185.9 ms, limit 1000 ms | 185.9 143.7 148.0 129.1 134.6 148.5 129.7 148.7 128.2 128.9 130.9 137.4 141.6 125.4 140.9
[limit] win32 x64 | 2,000 files, read again, nothing has changed | median 116.6 ms, longest 132.0 ms, limit 1000 ms | 132.0 129.6 121.2 111.6 123.7 123.2 115.8 114.5 122.5 120.8 112.0 116.0 116.6 114.5 114.3
[limit] win32 x64 | 2,000 files, keep what was found | median 27.3 ms, longest 39.7 ms, no limit | 37.4 26.2 27.3 25.8 27.9 27.3 25.1 24.7 26.6 39.7 32.2 25.5 28.6 30.1 35.3
[limit] win32 x64 | 2,000 files, one renamed outside, until it is told | median 208.6 ms, longest 226.8 ms, limit 1000 ms | 216.3 203.6 203.2 208.6 212.5 214.9 226.8 203.6 216.8 205.0 204.1
[limit] win32 x64 | 2,000 files, read the folders that were told | median 18.1 ms, longest 22.3 ms, no limit | 17.2 22.3 18.5 19.3 18.2 18.1 21.7 17.6 17.5 17.3 17.7
```

Rechner der Sitzung, derselbe Stand:

```text
[files] linux x64 | 200 MB hashed in 543 ms, 368 MB/s
[limit] linux x64 | 2,000 files, open and read, nothing has changed | median 84.8 ms, longest 93.5 ms, limit 1000 ms, here 1464.7 ms | 90.6 67.6 73.1 90.6 88.2 70.2 69.7 84.8 90.1 80.8 74.4 85.9 84.8 93.5 78.4
[limit] linux x64 | 2,000 files, read again, nothing has changed | median 63.8 ms, longest 72.7 ms, limit 1000 ms, here 1464.7 ms | 58.1 57.0 55.8 69.1 70.4 72.2 72.3 72.7 59.5 52.6 56.1 56.8 72.5 65.0 63.8
[limit] linux x64 | 2,000 files, keep what was found | median 17.5 ms, longest 22.1 ms, no limit | 21.6 16.4 18.3 18.0 20.4 20.6 17.5 20.7 16.7 14.9 15.9 15.7 22.1 17.5 16.4
[limit] linux x64 | 2,000 files, one renamed outside, until it is told | median 202.9 ms, longest 203.3 ms, limit 1000 ms, here 1464.7 ms | 153.9 203.1 202.8 202.3 203.0 202.9 203.0 202.5 202.9 203.2 203.3
[limit] linux x64 | 2,000 files, read the folders that were told | median 14.4 ms, longest 20.5 ms, no limit | 10.4 13.3 20.5 13.4 15.5 15.2 12.7 14.4 17.0 12.9 15.8
```

## 2. Kennung und Überwachung mit der Uhr des Rechners

```text
[watch] linux | told in 40 rounds: {"some folders":17,"all of them":23}
[identifier] linux | such as 4787804-1798833866295230495 | name of one that was just removed: the moment it was made stays
[identifier] linux | such as 4787810-1798833866305298963 | name of one that was just moved away: the moment it was made stays
[identifier] linux | 800 files made, their numbers were given again 600 times
[watch] linux x64 | renamed until told, in ms: 153 203 274 202 205
[watch] darwin | told in 40 rounds: {"some folders":24,"all of them":16}
[identifier] darwin | such as 3729459-1798834001831332416 | name of one that was just removed: the moment it was made stays
[identifier] darwin | such as 3729466-1798834001837295583 | name of one that was just moved away: the moment it was made stays
[identifier] darwin | 800 files made, their numbers were given again 0 times
[watch] darwin arm64 | renamed until told, in ms: 311 372 247 231 363
[watch] win32 | told in 40 rounds: {"some folders":24,"all of them":16}
[identifier] win32 | such as 2814749767906367 | name of one that was just removed: the moment it was made changes
[identifier] win32 | such as 3659174698039165 | name of one that was just moved away: the moment it was made changes
[identifier] win32 | 800 files made, their numbers were given again 0 times
[watch] win32 x64 | renamed until told, in ms: 154 216 273 238 210
```

Unter Windows steht „changes“: Die Anlegezeit einer Datei wechselt, wenn sie einen gerade frei gewordenen Namen bekommt (in jedem der drei Läufe, deren Protokoll ich gelesen habe).

## 3. Ausnahmeliste und Abbruch

```text
[copying] 46 steps: addName, create, create > close, create > setTime, create > sync, create > write, makeFolder, openToRead, openToRead > close, openToRead > read, openToRead > status, removeFile of a helper, syncFolder
[copying] found after the application was killed: .platform-part, .step, .bin
[left out] not on the list 3124; .DS_Store 255, .AppleDouble 246, ._* 341, .Spotlight-V100 266, .fseventsd 244, .Trashes 269, Thumbs.db 268, ehthumbs.db 260, [Dd]esktop.ini 246, $RECYCLE.BIN/ 123, ~$* 293, .~lock.*# 184, ~*.lck 180, *.kicad_prl 334, fp-info-cache 278, *-backups/ 173, *-bak 295, _autosave-* 286, *.FCStd[0-9] 176, *.FCStd[0-9][0-9] 151, *.FCBak 348, .pio/ 134, *.bak 299, *.tmp 368, *.swp 326, *~ 351, *.platform-part 309
[left out] on the disk: 253 files left out, 131 shown
```

Der Startwert ist fest, die Zahlen sind auf jedem System gleich; auf Mac und Windows lagen wegen gleicher Namen 252 statt 253 Dateien der Liste auf der Platte.

## 4. Gegenproben

Jede Zeile: eine Stelle aus dem Code genommen, dann `vitest run packages/artifacts` auf Linux, danach zurückgesetzt. Gefahren auf `142644d` und `5ef4efc`.

| Weggenommen oder geändert | Ergebnis auf Linux |
| --- | --- |
| Kennung ohne Wartezeit des Zeitschritts | 1 failed / 201 passed (202) |
| Kennung nur aus der Nummer (Linux) | 8 failed / 194 passed (202) |
| Kennung auf jedem Dateisystem | 3 failed / 199 passed (202) |
| Hash gilt ohne gleiche Kennung | 1 failed / 201 passed (202) |
| ohne Regel fertig | 4 failed / 198 passed (202) |
| Zeit nach dem Hashen nicht geprüft | 1 failed / 201 passed (202) |
| Größe nach dem Hashen nicht geprüft | 1 failed / 201 passed (202) |
| liegengebliebene Hilfsdateien bleiben | 7 failed / 195 passed (202) |
| laufende Kopien werden beim ersten Lesen entfernt | 1 failed / 201 passed (202) |
| Zeit in der Zukunft nie fertig | 1 failed / 201 passed (202) |
| unlesbarer Ordner gilt als leer | 2 failed / 200 passed (202) |
| from bei zweitem Namen | 7 failed / 195 passed (202) |
| fehlender Projektordner gilt als leer | 1 failed / 201 passed (202) |
| Verknüpfungen werden verfolgt/gefunden | 1 failed / 201 passed (202) |
| Ausnahmeliste beim Finden | 1 failed / 201 passed (202) |
| neue Namen aus der Ausnahmeliste | 1 failed / 201 passed (202) |
| Umbenennen, das ersetzt | 6 failed / 196 passed (202) |
| Platzhalter nicht geprüft | 1 failed / 201 passed (202) |
| Verschieben ohne Zurücknehmen | 6 failed / 196 passed (202) |
| Kopie nicht auf die Platte gezwungen | 1 failed / 201 passed (202) |
| Kopie ohne Zeit | 2 failed / 200 passed (202) |
| Hilfsname hängt am Namen | 1 failed / 201 passed (202) |
| Platzieren ohne Zurücknehmen | 1 failed / 201 passed (202) |
| neue Ordner auf Linux nicht neu überwacht | 1 failed / 201 passed (202) |
| keine Obergrenze der Sammelzeit | 1 failed / 201 passed (202) |
| Hinweise zu ausgelassenen Dateien | 1 failed / 201 passed (202) |
| Bibliothek sucht watchman | 1 failed / 201 passed (202) |
| kein Nachlesen während des Lesens | 1 failed / 201 passed (202) |
| Nachlesen ohne Ende | 1 failed / 201 passed (202) |
| Index vergisst Hashes ohne Lesen | 1 failed / 201 passed (202) |
| Rest von .next nicht entfernt | 1 failed / 201 passed (202) |
| Änderungen, die die Bibliothek verschweigt | 1 failed / 201 passed (202) |
| Unfertiges von vor der Überwachung | 1 failed / 201 passed (202) |
| Ordner in zwei Normalformen | 1 failed / 201 passed (202) |
| nur andere Großschreibung (Mac, Windows) | 202 passed (202) |
| leere Datei bleibt, wenn der Rest scheitert | 1 failed / 201 passed (202) |
| beim Start: jede leere Datei | 2 failed / 200 passed (202) |
| beim Start: auch beschriebene | 1 failed / 201 passed (202) |
| beim Start: leere Datei bleibt | 2 failed / 200 passed (202) |
| Ausnahmeliste mit Großschreibung | 13 failed / 189 passed (202) |


Zuerst ohne Folge blieben sieben: Zeit und Größe nach dem Hashen, Verknüpfungen, der Platzhalter, Unfertiges von vor der Überwachung, neue Ordner auf Linux, die beschriebene Datei beim Start. Für sechs ist der Test geschärft, bei der letzten war eine Prüfung im Code doppelt und ist gestrichen.

Dazu in `packages/store/src/move.ts` die Umwandlung des ersten Namens weggenommen: Der neue Fall („in two“) scheitert, die übrigen 47 Tests nicht.

## 5. Zufallstest der Überwachung

„tells enough, whatever happens“, mit 1.500 statt 40 Runden, zwei Prozesse zugleich, Linux:

| Stand | Startwert | Ergebnis |
| --- | --- | --- |
| vor dem Vergleich der Ordnerzeiten | 1 | Abweichung in Runde 208 |
| vor dem Vergleich der Ordnerzeiten | 2 | Abweichung in Runde 191 |
| Vergleich nur bei Hinweisen zu Dateien | 1 und 2 | Abweichung in Runde 208 und 592 |
| Vergleich bei jedem Hinweis | 3 | 1.500 Runden ohne Abweichung (1.057-mal einzelne Ordner, 443-mal alles) |
| Vergleich bei jedem Hinweis | 4 | 1.500 Runden ohne Abweichung (1.071 und 429) |

Mit den Startwerten 1 und 2 lief der letzte Stand bis zur Zeitgrenze des Tests (60 s) ohne Abweichung.

## 6. Die zwei Grenzen aus Umfang 13

Mediane auf `5ef4efc`, erster Lauf und Folgelauf, in ms:

| System | 500 gespeichert, 500 neu (Grenze 100) | alle gespeichert, ebenso viele neu (Grenze 400) |
| --- | --- | --- |
| Linux | 34,7 und 34,9 | 132,5 und 131,7 |
| Mac | 28,7 und 27,9 | 105,9 und 105,6 |
| Windows | 35,0 und 34,4 | 131,6 und 132,1 |

Der langsamste Median bleibt der frühere des Mac (48,6 und 165,9). Nach der Regel ändert sich nichts. Linux lag diesmal höher als in den zwei Läufen von AP4b (dort bis 27,3 und 105,2).

## 7. Läufe bei GitHub

| Lauf | Commit | Linux | Mac | Windows |
| --- | --- | --- | --- | --- |
| 53185167438 | `b95deeb` | rot: `app-name.test.ts` | rot: derselbe | rot: derselbe |
| 53187060040 | `d7ee9f8` | abgelöst während `pnpm test:app` | `pnpm test` bestanden (6.422), dann abgelöst | zwei rot |
| 53189102616 | `30b318e` | abgelöst | abgelöst | einer rot |
| 53191040264 | `142644d` | abgelöst | abgelöst | abgelöst |
| 53191669930 | `5ef4efc` | bestanden (29:58 min) | `pnpm test` bestanden (6.430); `pnpm test:app` einer rot | bestanden (35:34 min) |

Der rote Test am Mac: `graph-speed.test.ts`, „500 boxes > follow the pointer at 30 frames a second or more“: 95 von 100 Bildern 51,2 ms, erlaubt 50,5. Die Anwendung lädt `artifacts` nicht; an Graph und Fenster ist nichts geändert.

## 8. Runde 1

### Zählschleife zu K1

Je Zeile 200-mal: Überwachung starten, sofort `deep/a` schreiben, höchstens 1,5 s warten; bei einem Verlust 100 ms später `deep/b` schreiben. Läufe 53199868568 (`8e9bd83`) und 53202920688 (`274f47c`).

```text
[late start] win32 | library | {"heard":199,"missed":1,"missed, but a second one 100 ms later heard":1} | start: median 1.0, 95 of 100 1.6, longest 18.3 ms | until heard: median 0.0, 95 of 100 0.0, longest 0.0 ms
[late start] win32 | library, eight busy threads beside | {"heard":20,"missed":180,"missed, but a second one 100 ms later heard":180} | start: median 215.6, 95 of 100 283.1, longest 324.9 ms | until heard: median 0.0, 95 of 100 0.0, longest 0.0 ms
[late start] win32 | with the mark | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 2.1, 95 of 100 6.5, longest 15.9 ms | until heard: median 61.0, 95 of 100 75.3, longest 80.4 ms
[late start] win32 | with the mark, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 476.4, 95 of 100 503.3, longest 1278.1 ms | until heard: median 128.8, 95 of 100 158.6, longest 194.1 ms
[late start] win32 | library | {"heard":197,"missed":3,"missed, but a second one 100 ms later heard":3} | start: median 1.1, 95 of 100 32.0, longest 63.8 ms | until heard: median 0.0, 95 of 100 0.0, longest 0.0 ms
[late start] win32 | library, eight busy threads beside | {"heard":4,"missed":196,"missed, but a second one 100 ms later heard":196} | start: median 359.3, 95 of 100 560.2, longest 787.5 ms | until heard: median 0.0, 95 of 100 0.0, longest 0.0 ms
[late start] win32 | with the mark | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 2.3, 95 of 100 4.0, longest 67.1 ms | until heard: median 61.1, 95 of 100 74.8, longest 81.6 ms
[late start] win32 | with the mark, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 511.4, 95 of 100 647.6, longest 731.6 ms | until heard: median 103.3, 95 of 100 176.8, longest 225.1 ms
[late start] darwin | library | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 0.7, 95 of 100 2.4, longest 10.5 ms | until heard: median 117.2, 95 of 100 209.7, longest 216.3 ms
[late start] darwin | library, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 0.6, 95 of 100 1.4, longest 13.0 ms | until heard: median 120.0, 95 of 100 206.5, longest 211.2 ms
[late start] darwin | with the mark | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 68.2, 95 of 100 83.6, longest 121.3 ms | until heard: median 139.0, 95 of 100 212.7, longest 221.3 ms
[late start] darwin | with the mark, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 64.8, 95 of 100 71.4, longest 118.2 ms | until heard: median 136.1, 95 of 100 205.8, longest 213.8 ms
[late start] darwin | library | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 0.9, 95 of 100 7.2, longest 28.2 ms | until heard: median 128.2, 95 of 100 210.6, longest 219.4 ms
[late start] darwin | library, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 0.7, 95 of 100 1.8, longest 56.7 ms | until heard: median 120.0, 95 of 100 209.6, longest 214.4 ms
[late start] darwin | with the mark | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 68.8, 95 of 100 99.8, longest 174.4 ms | until heard: median 137.4, 95 of 100 208.4, longest 216.1 ms
[late start] darwin | with the mark, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 65.4, 95 of 100 68.3, longest 154.3 ms | until heard: median 129.3, 95 of 100 210.7, longest 217.4 ms
[late start] linux | library | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 0.8, 95 of 100 5.1, longest 26.6 ms | until heard: median 2.0, 95 of 100 6.3, longest 12.3 ms
[late start] linux | library, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 1.6, 95 of 100 6.4, longest 10.6 ms | until heard: median 2.8, 95 of 100 10.1, longest 20.8 ms
[late start] linux | with the mark | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 4.8, 95 of 100 13.3, longest 27.1 ms | until heard: median 51.1, 95 of 100 55.0, longest 58.3 ms
[late start] linux | with the mark, eight busy threads beside | {"heard":200,"missed":0,"missed, but a second one 100 ms later heard":0} | start: median 6.0, 95 of 100 14.9, longest 18.7 ms | until heard: median 52.2, 95 of 100 56.3, longest 59.2 ms
```

Der Linux-Auftrag des zweiten Laufs ist nicht ausgelesen.

### Versuch zu K7 am Mac

Datei mit 200 MB, Kennzeichen `com.apple.quarantine` vorher mit `xattr -w` gesetzt (dass es am Original stand, ist nicht ausgegeben). Letzte Angabe: was `xattr -l` an der Kopie zeigt. Pfade gekürzt.

```text
[mac copy] plain | "copied" "337.3 ms" ""
[mac copy] clone | "copied" "238.8 ms" ""
[mac copy] clone or nothing | "Error: ENOSYS: function not implemented, copyfile 'source' -> 'clone or nothing'" "0.7 ms" "failed: Error: Command failed: xattr -l 'clone or nothing"
[mac copy] clone or nothing, to another drive | "Error: ENOSYS: function not implemented, copyfile 'source' -> 'stick/other'"
```

### Gegenproben

| Weggenommen oder geändert | Ergebnis auf Linux (204 bis 214 Tests) |
| --- | --- |
| neuer Index kommt nie an seinen Platz | 12 scheitern |
| Index nicht auf die Platte gezwungen | 1 |
| Index direkt an seinen Platz geschrieben (M13) | 5 |
| Nummer nach dem Hashen nicht verglichen (M07) | 1 |
| Ordner nach `move` nicht gezwungen (M17) | 1 |
| ohne `O_NOFOLLOW` (M19) | 1 |
| nach einem Fehler des Zuhörers vergessen, was gemeldet war | 1 |
| abgelehntes Versprechen des Zuhörers nicht abgefangen | 1 |
| Verknüpfung an der Stelle einer Datei gilt als Fehler der Platte | 1 |
| Endung der Hilfsdateien nicht in der Ausnahmeliste | 3 |
| Start ohne Markierung | 1 |
| Start wartet nicht auf die Meldung | 2 |
| stumme Überwachung wird nicht beendet | 1 |

### Lesen und überwachen bei 2.000 Dateien auf `e538f6f`

```text
[limit] linux x64 | 2,000 files, open and read, nothing has changed | median 32.4 ms, longest 58.4 ms, limit 1000 ms | 58.4 38.0 36.0 34.6 32.2 31.6 34.7 41.2 32.2 33.0 32.3 32.4 31.4 31.7 31.5
[limit] linux x64 | 2,000 files, read again, nothing has changed | median 24.8 ms, longest 29.2 ms, limit 1000 ms | 29.2 27.4 26.7 24.7 25.2 25.6 24.1 26.2 26.5 24.1 24.5 24.8 24.7 23.4 23.7
[limit] linux x64 | 2,000 files, keep what was found | median 11.6 ms, longest 15.6 ms, no limit | 15.6 11.9 12.3 11.6 11.9 11.3 11.2 12.8 12.6 11.6 11.8 11.3 11.3 10.7 11.2
[limit] linux x64 | 2,000 files, one renamed outside, until it is told | median 201.9 ms, longest 203.3 ms, limit 1000 ms | 202.0 203.3 201.9 202.2 201.4 202.1 201.7 202.3 201.9 201.7 201.7
[limit] linux x64 | 2,000 files, read the folders that were told | median 7.3 ms, longest 7.8 ms, no limit | 6.9 7.8 7.8 7.4 7.2 7.5 7.3 7.0 7.4 7.3 7.2
[limit] win32 x64 | 2,000 files, open and read, nothing has changed | median 79.6 ms, longest 107.7 ms, limit 1000 ms | 107.7 99.6 83.8 81.8 81.4 81.2 77.3 78.4 79.5 75.3 78.2 79.6 80.6 78.8 77.7
[limit] win32 x64 | 2,000 files, read again, nothing has changed | median 64.9 ms, longest 76.6 ms, limit 1000 ms | 72.4 73.8 66.5 64.9 66.8 66.5 62.7 63.1 64.8 64.1 66.9 76.6 64.1 63.5 62.0
[limit] win32 x64 | 2,000 files, keep what was found | median 25.7 ms, longest 186.3 ms, no limit | 29.8 25.1 186.3 24.5 24.1 25.7 23.7 24.2 31.7 25.5 23.4 26.5 26.3 25.9 25.7
[limit] win32 x64 | 2,000 files, one renamed outside, until it is told | median 203.8 ms, longest 221.0 ms, limit 1000 ms | 22.5 203.1 203.8 203.2 215.2 221.0 212.6 202.6 205.1 204.1 203.5
[limit] win32 x64 | 2,000 files, read the folders that were told | median 11.7 ms, longest 14.3 ms, no limit | 12.7 13.6 14.3 11.7 11.7 11.9 11.7 11.4 11.5 11.3 11.6
[limit] darwin arm64 | 2,000 files, open and read, nothing has changed | median 59.2 ms, longest 130.9 ms, limit 1000 ms | 90.6 51.6 54.0 61.4 49.0 79.6 130.9 48.3 82.2 93.2 59.2 45.0 49.3 39.9 70.8
[limit] darwin arm64 | 2,000 files, read again, nothing has changed | median 43.2 ms, longest 105.0 ms, limit 1000 ms | 70.7 32.9 35.4 42.3 40.9 44.0 54.0 42.6 105.0 46.9 43.1 58.7 34.5 43.2 63.6
[limit] darwin arm64 | 2,000 files, keep what was found | median 16.7 ms, longest 27.3 ms, no limit | 16.7 12.8 13.3 18.3 19.0 13.8 17.1 15.1 16.5 23.0 27.3 16.3 15.1 18.8 19.4
[limit] darwin arm64 | 2,000 files, one renamed outside, until it is told | median 272.6 ms, longest 328.1 ms, limit 1000 ms | 161.9 299.2 272.6 237.1 314.4 317.9 267.6 275.3 223.0 227.6 328.1
[limit] darwin arm64 | 2,000 files, read the folders that were told | median 13.1 ms, longest 17.3 ms, no limit | 13.1 11.6 17.3 13.0 13.5 11.9 15.5 8.3 13.1 16.5 8.8
```

### Die zwei Grenzen aus Umfang 13, Mac auf `e538f6f`

500 gespeichert und 500 neu: 39,1 und 36,0 ms; alle gespeichert und ebenso viele neu: 109,8 und 110,1 ms. Der langsamste Median bleibt 48,6 und 165,9 (AP4b).
