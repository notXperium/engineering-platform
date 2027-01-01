# Messwerte AP4b

Alle Uhrzeiten UTC, 01.01.2027, Rechner der Sitzung (Linux).

## 1. Der lange Lauf

`FILES_RUNS=20000 FILES_SEED=<n> npx vitest run packages/modules/resources/src/model/reconcile-properties.test.ts`, acht Startwerte, zusammen 160.000 Folgen mit Pausen und 32.000 mit einem Lauf nach jeder Änderung. Gelaufen 12:24 bis 12:40 auf `9c77189`. Der Produktcode änderte sich danach noch einmal (`ac913c0`, schneller bei vielen Namen): mit den Startwerten 5, 20261221 und 7 wiederholt, alle Zahlen gleich. Ebenso nach der letzten, strengeren Fassung des Tests (`1ea2d01`), mit 20261221 und 3. Kein Lauf ist gescheitert.

Falsche Zuordnungen, die der Test zulässt, je Startwert:

| Startwert | mit Pausen: (i) | (ii) | (iii) | nach jeder Änderung: (i) | (ii) | (iii) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 405 | 41 | 100 | 0 | 0 | 5 |
| 2 | 433 | 38 | 107 | 0 | 0 | 2 |
| 20261221 | 416 | 41 | 115 | 0 | 0 | 4 |
| 3 | 381 | 35 | 106 | 0 | 0 | 3 |
| 4 | 395 | 35 | 122 | 0 | 0 | 3 |
| 5 | 423 | 29 | 98 | 0 | 0 | 7 |
| 6 | 402 | 47 | 106 | 0 | 0 | 2 |
| 7 | 430 | 41 | 110 | 0 | 0 | 5 |
| **Summe** | 3285 | 307 | 864 | 0 | 0 | 31 |

„WRONG“ sind genau diese Fälle; „[without identifiers]“: die gedachte Platte nannte keine Kennungen (in einer von zehn Folgen). „truth“ sagt, was mit der Datei wirklich geschah, „->“ was der Abgleich daraus machte. Gezählt ist je Artefakt und Lauf; eine offene Rückfrage zählt also in jedem Lauf wieder.

### Mit Pausen (160.000 Folgen)

```
  463279  added
   11491  answered: none of these
   23844  answered: this one
   49954  asked only because of: another-is-new
    6573  asked only because of: content-elsewhere
    5622  asked only because of: content-elsewhere, another-is-new
     131  asked only because of: content-elsewhere, fits-another
     276  asked only because of: content-elsewhere, fits-another, another-is-new
    2064  asked only because of: content-elsewhere, id-elsewhere
    5327  asked only because of: content-elsewhere, id-elsewhere, another-is-new
      30  asked only because of: content-elsewhere, id-elsewhere, fits-another
     204  asked only because of: content-elsewhere, id-elsewhere, fits-another, another-is-new
    2195  asked only because of: content-elsewhere, id-elsewhere, new-in-place
    7782  asked only because of: content-elsewhere, id-elsewhere, new-in-place, another-is-new
      44  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another
     369  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, another-is-new
    7865  asked only because of: content-elsewhere, new-in-place
   12719  asked only because of: content-elsewhere, new-in-place, another-is-new
     191  asked only because of: content-elsewhere, new-in-place, fits-another
     625  asked only because of: content-elsewhere, new-in-place, fits-another, another-is-new
    2368  asked only because of: fits-another
    1888  asked only because of: fits-another, another-is-new
    2949  asked only because of: id-elsewhere
    4627  asked only because of: id-elsewhere, another-is-new
      25  asked only because of: id-elsewhere, fits-another
      43  asked only because of: id-elsewhere, fits-another, another-is-new
    3048  asked only because of: id-elsewhere, new-in-place
    7529  asked only because of: id-elsewhere, new-in-place, another-is-new
      32  asked only because of: id-elsewhere, new-in-place, fits-another
     145  asked only because of: id-elsewhere, new-in-place, fits-another, another-is-new
   12102  asked only because of: new-in-place
   19139  asked only because of: new-in-place, another-is-new
    2772  asked only because of: new-in-place, fits-another
    3828  asked only because of: new-in-place, fits-another, another-is-new
  120077  doubt: another-is-new
   52017  doubt: content-elsewhere
   12971  doubt: fits-another
   36413  doubt: id-elsewhere
   80385  doubt: new-in-place
    2660  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     625  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     236  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      71  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     514  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     136  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     168  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      46  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
   62608  given: changed, its own file
    5696  given: changed, its own file [without identifiers]
    5864  given: changed, put in the place of its own file
     613  given: changed, put in the place of its own file [without identifiers]
     938  given: moved, an equal file, which had another name before
     129  given: moved, an equal file, which had another name before [without identifiers]
    5080  given: moved, an equal file, which is new
     603  given: moved, an equal file, which is new [without identifiers]
   69379  given: moved, its own file
    8214  given: moved, its own file [without identifiers]
   27916  only saved, but asked: another-is-new
    5702  only saved, but asked: content-elsewhere
    3252  only saved, but asked: content-elsewhere, another-is-new
       5  only saved, but asked: content-elsewhere, fits-another
       1  only saved, but asked: content-elsewhere, fits-another, another-is-new
    6593  only saved, but asked: content-elsewhere, new-in-place
    6794  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      16  only saved, but asked: content-elsewhere, new-in-place, fits-another
       9  only saved, but asked: content-elsewhere, new-in-place, fits-another, another-is-new
      54  only saved, but asked: fits-another
      26  only saved, but asked: fits-another, another-is-new
    8232  only saved, but asked: new-in-place
   10200  only saved, but asked: new-in-place, another-is-new
     101  only saved, but asked: new-in-place, fits-another
      69  only saved, but asked: new-in-place, fits-another, another-is-new
   21722  renamed, a new file at the old name, and the renamed one saved
  238559  result: asked, missing
  162466  result: asked, replaced
   14830  result: asked, twin
   79237  result: changed
  206661  result: missing
   84343  result: moved
 2382194  result: present
   26583  result: unfinished
    4144  special: moved to the place of another artifact
    2387  special: moved, by the name among equal files (rule 2a)
    2551  truth: being written -> asked, missing
     923  truth: being written -> asked, replaced
     214  truth: being written -> asked, twin
      31  truth: being written -> changed
    5356  truth: being written -> missing
     204  truth: being written -> moved
      20  truth: being written -> present
   24751  truth: being written -> unfinished
   63789  truth: elsewhere, changed -> asked, missing
   38120  truth: elsewhere, changed -> asked, replaced
     831  truth: elsewhere, changed -> asked, twin
    3548  truth: elsewhere, changed -> changed
   21810  truth: elsewhere, changed -> missing
    1826  truth: elsewhere, changed -> moved
     154  truth: elsewhere, changed -> present
     545  truth: elsewhere, changed -> unfinished
   84041  truth: elsewhere, same content -> asked, missing
   21670  truth: elsewhere, same content -> asked, replaced
     409  truth: elsewhere, same content -> asked, twin
      13  truth: elsewhere, same content -> changed
   18774  truth: elsewhere, same content -> missing
   77873  truth: elsewhere, same content -> moved
     496  truth: elsewhere, same content -> present
     290  truth: elsewhere, same content -> unfinished
   87987  truth: gone -> asked, missing
   32783  truth: gone -> asked, replaced
     699  truth: gone -> asked, twin
    7341  truth: gone -> changed
  160430  truth: gone -> missing
    4421  truth: gone -> moved
    2614  truth: gone -> present
     997  truth: gone -> unfinished
      92  truth: in place, changed -> asked, missing
   68970  truth: in place, changed -> asked, replaced
    2077  truth: in place, changed -> asked, twin
   68304  truth: in place, changed -> changed
      90  truth: in place, changed -> missing
       1  truth: in place, changed -> moved
      99  truth: in place, same content -> asked, missing
   10600  truth: in place, same content -> asked, twin
     201  truth: in place, same content -> missing
      18  truth: in place, same content -> moved
 2378910  truth: in place, same content -> present
  558947  without a memory
```

### Ein Lauf nach jeder Änderung (32.000 Folgen)

```
  104428  added
    3061  answered: none of these
    2532  answered: this one
     622  asked only because of: another-is-new
     523  asked only because of: content-elsewhere
      25  asked only because of: content-elsewhere, another-is-new
      30  asked only because of: content-elsewhere, fits-another
    1681  asked only because of: content-elsewhere, id-elsewhere, new-in-place
    2825  asked only because of: content-elsewhere, id-elsewhere, new-in-place, another-is-new
      14  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another
      34  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, another-is-new
    1774  asked only because of: content-elsewhere, new-in-place
    2024  asked only because of: content-elsewhere, new-in-place, another-is-new
     111  asked only because of: content-elsewhere, new-in-place, fits-another
     125  asked only because of: content-elsewhere, new-in-place, fits-another, another-is-new
     716  asked only because of: fits-another
      11  asked only because of: fits-another, another-is-new
    1945  asked only because of: id-elsewhere, new-in-place
    2591  asked only because of: id-elsewhere, new-in-place, another-is-new
       4  asked only because of: id-elsewhere, new-in-place, fits-another
      37  asked only because of: id-elsewhere, new-in-place, fits-another, another-is-new
    4892  asked only because of: new-in-place
    5749  asked only because of: new-in-place, another-is-new
    1393  asked only because of: new-in-place, fits-another
    1015  asked only because of: new-in-place, fits-another, another-is-new
   15058  doubt: another-is-new
    9166  doubt: content-elsewhere
    3490  doubt: fits-another
    9131  doubt: id-elsewhere
   26214  doubt: new-in-place
       5  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
      16  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      10  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
   29488  given: changed, its own file
    3242  given: changed, its own file [without identifiers]
    2293  given: changed, put in the place of its own file
     268  given: changed, put in the place of its own file [without identifiers]
     298  given: moved, an equal file, which had another name before
      33  given: moved, an equal file, which had another name before [without identifiers]
     792  given: moved, an equal file, which is new
      94  given: moved, an equal file, which is new [without identifiers]
   32290  given: moved, its own file
    3795  given: moved, its own file [without identifiers]
     484  only saved, but asked: another-is-new
     504  only saved, but asked: content-elsewhere
      23  only saved, but asked: content-elsewhere, another-is-new
    1043  only saved, but asked: content-elsewhere, new-in-place
     618  only saved, but asked: content-elsewhere, new-in-place, another-is-new
       4  only saved, but asked: content-elsewhere, new-in-place, fits-another
      48  only saved, but asked: fits-another
       2  only saved, but asked: fits-another, another-is-new
     693  only saved, but asked: new-in-place
     474  only saved, but asked: new-in-place, another-is-new
     161  only saved, but asked: new-in-place, fits-another
       9  only saved, but asked: new-in-place, fits-another, another-is-new
    4367  renamed, a new file at the old name, and the renamed one saved
   78779  result: asked, missing
   28141  result: asked, replaced
    8679  result: asked, twin
   35322  result: changed
  131413  result: missing
   37302  result: moved
 1146994  result: present
   26770  result: unfinished
    1986  special: moved to the place of another artifact
     822  special: moved, by the name among equal files (rule 2a)
    1397  truth: being written -> asked, missing
     667  truth: being written -> asked, replaced
     206  truth: being written -> asked, twin
    3947  truth: being written -> missing
      42  truth: being written -> moved
       3  truth: being written -> present
   25980  truth: being written -> unfinished
    8360  truth: elsewhere, changed -> asked, missing
    8644  truth: elsewhere, changed -> asked, replaced
     123  truth: elsewhere, changed -> asked, twin
    6192  truth: elsewhere, changed -> missing
     125  truth: elsewhere, changed -> moved
      18  truth: elsewhere, changed -> present
     172  truth: elsewhere, changed -> unfinished
   31383  truth: elsewhere, same content -> asked, missing
    6123  truth: elsewhere, same content -> asked, replaced
     154  truth: elsewhere, same content -> asked, twin
   14891  truth: elsewhere, same content -> missing
   36148  truth: elsewhere, same content -> moved
      59  truth: elsewhere, same content -> present
      56  truth: elsewhere, same content -> unfinished
   37521  truth: gone -> asked, missing
    8644  truth: gone -> asked, replaced
     284  truth: gone -> asked, twin
    2592  truth: gone -> changed
  106182  truth: gone -> missing
     979  truth: gone -> moved
     808  truth: gone -> present
     562  truth: gone -> unfinished
      20  truth: in place, changed -> asked, missing
    4063  truth: in place, changed -> asked, replaced
     854  truth: in place, changed -> asked, twin
   32730  truth: in place, changed -> changed
      49  truth: in place, changed -> missing
      98  truth: in place, same content -> asked, missing
    7058  truth: in place, same content -> asked, twin
     152  truth: in place, same content -> missing
       8  truth: in place, same content -> moved
 1146106  truth: in place, same content -> present
  124765  without a memory
```

### Regel 8

Diese Zeilen zählt der Test erst seit `e140ec5`; ein Lauf mit 20.000 Folgen, Startwert 20261221 (13:13 bis 13:15), alle übrigen Zahlen wie oben. Zuerst mit Pausen, dann 4.000 Folgen mit einem Lauf nach jeder Änderung, dann wie im Versuch:

```
 259759  not added
  81884  not added: name
  10642  not added: twin
  90343  not added
  35105  not added: name
   5020  not added: twin
    953  not added
```

## 2. Wie im Versuch 3

Derselbe Test, „most files that were only moved are found without a question“, im langen Lauf: 2.000 Dateien, 200 Aktionen aus den vierzehn Arten des Versuchs, ein Lauf am Ende, zehn Startwerte (1 bis 10), zusammen:

```
      94  asked only because of: another-is-new
       5  asked only because of: content-elsewhere
       5  asked only because of: content-elsewhere, another-is-new
      74  asked only because of: content-elsewhere, id-elsewhere, another-is-new
     173  doubt: another-is-new
      84  doubt: content-elsewhere
      74  doubt: id-elsewhere
      96  given: changed, its own file
     141  given: moved, an equal file, which is new
    4835  given: moved, its own file
      92  only saved, but asked: another-is-new
       5  only saved, but asked: content-elsewhere
       5  only saved, but asked: content-elsewhere, another-is-new
     557  result: asked, missing
     178  result: asked, replaced
      96  result: changed
       3  result: missing
    4976  result: moved
   14190  result: present
     213  truth: elsewhere, changed -> asked, missing
       1  truth: elsewhere, changed -> asked, replaced
       1  truth: elsewhere, changed -> moved
     191  truth: elsewhere, same content -> asked, missing
      74  truth: elsewhere, same content -> asked, replaced
    4835  truth: elsewhere, same content -> moved
     153  truth: gone -> asked, missing
       1  truth: gone -> asked, replaced
       3  truth: gone -> missing
     140  truth: gone -> moved
     102  truth: in place, changed -> asked, replaced
      96  truth: in place, changed -> changed
   14190  truth: in place, same content -> present
       0  without a memory
```

Von selbst: 4.835 von 5.100 nur verschobenen oder umbenannten Dateien (94,8 %), gefragt 265, keine als fehlend gemeldet. Im Versuch 94 bis 97 %.

## 3. Vorher und nachher bei den Regeländerungen

**Wortlaut der Architektur** (ohne die Änderungen; Stand der Messung 10:45, 10.000 Folgen, Startwert 20261221, Kennungen nie wiederverwendet; der Test war noch nicht in der heutigen Fassung). „own“ sagt, wo die richtige Datei lag: `ending` andere Endung, `badname` unerlaubter Name, `notnew` über eine vorhandene geschoben, `LAW` der zweite Lauf ergab Neues:

```
      1  FALSE changed | its own is elsewhere | being written | own: badname+unfinished+x
      5  FALSE changed | its own is elsewhere | being written | own: unfinished+ending+x
      6  FALSE changed | its own is elsewhere | being written | own: unfinished+x
      1  FALSE changed | its own is elsewhere | elsewhere, changed | own: badname+ending+notnew+x
     25  FALSE changed | its own is elsewhere | elsewhere, changed | own: badname+ending+x
      3  FALSE changed | its own is elsewhere | elsewhere, changed | own: badname+notnew+x
      4  FALSE changed | its own is elsewhere | elsewhere, changed | own: ending
     12  FALSE changed | its own is elsewhere | elsewhere, changed | own: ending+notnew+x
    175  FALSE changed | its own is elsewhere | elsewhere, changed | own: ending+x
     16  FALSE changed | its own is elsewhere | elsewhere, changed | own: notnew+x
      5  FALSE changed | its own is elsewhere | elsewhere, changed | own: twin+ending+x
      6  FALSE changed | its own is elsewhere | elsewhere, changed | own: twin+x
      4  FALSE changed | its own is elsewhere | elsewhere, same content | own: twin+ending+x
      3  FALSE changed | its own is elsewhere | elsewhere, same content | own: twin+x
      1  FALSE changed | the file of another artifact | being written | own: unfinished+x
     36  FALSE changed | the file of another artifact | gone | own: none
     43  LAW again
```

Mit wiederverwendeten Kennungen wie auf ext4 kamen acht Fälle dazu, in denen die neue Datei am alten Platz die Kennung der alten trug (Meldung an die Leitung, Punkt 5).

**Punkt 11** (2.000 Folgen mit Pausen, dann 400 mit einem Lauf nach jeder Änderung; gleicher Startwert). Vorher:

```
2000 sequences
     37  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
      1  given: changed, WRONG, but not to be told from outside: (ii) its own was moved over another file
     10  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there and saved
    328  only saved, but asked: another-is-new
    317  only saved, but asked: content-elsewhere
    111  only saved, but asked: content-elsewhere, another-is-new
      1  only saved, but asked: content-elsewhere, fits-another
      5  only saved, but asked: content-elsewhere, new-in-place
     20  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      2  only saved, but asked: fits-another
     76  only saved, but asked: new-in-place
    108  only saved, but asked: new-in-place, another-is-new
400 sequences, with a run after each change
    106  only saved, but asked: content-elsewhere
     25  only saved, but asked: content-elsewhere, another-is-new
      3  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      4  only saved, but asked: another-is-new
```

Nachher:

```
2000 sequences
     40  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
      1  given: changed, WRONG, but not to be told from outside: (ii) its own was moved over another file
     10  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there and saved
    353  only saved, but asked: another-is-new
    147  only saved, but asked: content-elsewhere
     70  only saved, but asked: content-elsewhere, another-is-new
      1  only saved, but asked: content-elsewhere, fits-another
      5  only saved, but asked: content-elsewhere, new-in-place
     16  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      2  only saved, but asked: fits-another
     76  only saved, but asked: new-in-place
    100  only saved, but asked: new-in-place, another-is-new
400 sequences, with a run after each change
      1  only saved, but asked: content-elsewhere
      4  only saved, but asked: another-is-new
```

**Punkt 12** (20.000 Folgen, Startwert 20261221): vorher `2  FALSE it was missing before`, nachher keine; alle übrigen Zahlen gleich. Vorher (gleicher Lauf):

```
      2  FALSE it was missing before
    349  (i)    82  (i) [without identifiers]
     35  (ii)    6  (ii) [without identifiers]
    105  (iii)  17  (iii) [without identifiers]
```

**Punkt 13** (3.000 Folgen mit Pausen, dann 600 mit einem Lauf nach jeder Änderung). Vorher:

```
3000 sequences
     60  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
      7  given: changed, WRONG, but not to be told from outside: (ii) its own was moved over another file
     26  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there and saved
    557  only saved, but asked: another-is-new
    196  only saved, but asked: content-elsewhere
    126  only saved, but asked: content-elsewhere, another-is-new
     13  only saved, but asked: content-elsewhere, new-in-place
     51  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      2  only saved, but asked: fits-another
    120  only saved, but asked: new-in-place
    145  only saved, but asked: new-in-place, another-is-new
   4026  result: asked, missing
   2951  result: asked, replaced
    298  result: asked, twin
600 sequences, with a run after each change
      5  only saved, but asked: another-is-new
     38  only saved, but asked: content-elsewhere
      4  only saved, but asked: content-elsewhere, another-is-new
     14  only saved, but asked: fits-another
   1309  result: asked, missing
    494  result: asked, replaced
    172  result: asked, twin
      4  only saved, but asked: another-is-new
     17  result: asked, missing
     10  result: asked, replaced
```

Nachher:

```
3000 sequences
     46  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     12  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
      5  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      2  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     13  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
      2  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     11  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
    535  only saved, but asked: another-is-new
    107  only saved, but asked: content-elsewhere
     61  only saved, but asked: content-elsewhere, another-is-new
    102  only saved, but asked: content-elsewhere, new-in-place
    116  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      1  only saved, but asked: fits-another
    157  only saved, but asked: new-in-place
    166  only saved, but asked: new-in-place, another-is-new
      1  only saved, but asked: new-in-place, fits-another
   4030  result: asked, missing
   3010  result: asked, replaced
    298  result: asked, twin
600 sequences, with a run after each change
      5  only saved, but asked: another-is-new
     11  only saved, but asked: content-elsewhere
     27  only saved, but asked: content-elsewhere, new-in-place
      4  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      3  only saved, but asked: fits-another
     11  only saved, but asked: new-in-place, fits-another
   1309  result: asked, missing
    497  result: asked, replaced
    172  result: asked, twin
      4  only saved, but asked: another-is-new
     17  result: asked, missing
     10  result: asked, replaced
```

**Punkt 14** (gleicher Aufbau), nachher:

```
3000 sequences
     46  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     12  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
      5  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      2  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     13  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
      2  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     11  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
    535  only saved, but asked: another-is-new
    107  only saved, but asked: content-elsewhere
     61  only saved, but asked: content-elsewhere, another-is-new
    102  only saved, but asked: content-elsewhere, new-in-place
    116  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      1  only saved, but asked: fits-another
    161  only saved, but asked: new-in-place
    166  only saved, but asked: new-in-place, another-is-new
      1  only saved, but asked: new-in-place, fits-another
   4030  result: asked, missing
   3018  result: asked, replaced
    298  result: asked, twin
600 sequences, with a run after each change
      5  only saved, but asked: another-is-new
     11  only saved, but asked: content-elsewhere
     27  only saved, but asked: content-elsewhere, new-in-place
      4  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      3  only saved, but asked: fits-another
      1  only saved, but asked: new-in-place
     11  only saved, but asked: new-in-place, fits-another
   1309  result: asked, missing
    498  result: asked, replaced
    172  result: asked, twin
      4  only saved, but asked: another-is-new
     17  result: asked, missing
     10  result: asked, replaced
```

**Weg X gegen den heutigen Stand** (beide auf dem Code von `9c77189`, Weg X nur für die Messung eingebaut). `EXP n`: wie im Versuch, 400 Dateien, n Aktionen, 20 Startwerte zusammen. `SEQ`: 10.000 Folgen mit Pausen.

```
### heute
EXP 5 | truth: elsewhere, changed -> asked, missing | 8
EXP 5 | truth: elsewhere, same content -> asked, missing | 1
EXP 5 | truth: elsewhere, same content -> asked, replaced | 5
EXP 5 | truth: elsewhere, same content -> moved | 50
EXP 5 | truth: in place, changed -> changed | 13
EXP 20 | truth: elsewhere, changed -> asked, missing | 27
EXP 20 | truth: elsewhere, changed -> asked, replaced | 1
EXP 20 | truth: elsewhere, same content -> asked, missing | 8
EXP 20 | truth: elsewhere, same content -> asked, replaced | 19
EXP 20 | truth: elsewhere, same content -> moved | 281
EXP 20 | truth: in place, changed -> asked, replaced | 8
EXP 20 | truth: in place, changed -> changed | 34
EXP 200 | truth: elsewhere, changed -> asked, missing | 364
EXP 200 | truth: elsewhere, changed -> asked, replaced | 16
EXP 200 | truth: elsewhere, changed -> missing | 1
EXP 200 | truth: elsewhere, changed -> moved | 7
EXP 200 | truth: elsewhere, same content -> asked, missing | 173
EXP 200 | truth: elsewhere, same content -> asked, replaced | 159
EXP 200 | truth: elsewhere, same content -> moved | 1807
EXP 200 | truth: in place, changed -> asked, replaced | 151
EXP 200 | truth: in place, changed -> changed | 175
SEQ | given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers] | 31
SEQ | given: changed, WRONG, but not to be told from outside: (i) its own has another ending now | 172
SEQ | given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers] | 4
SEQ | given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file | 17
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers] | 3
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file was put there | 43
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers] | 1
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there | 14
SEQ | only saved, but asked: another-is-new | 1586
SEQ | only saved, but asked: content-elsewhere, another-is-new | 194
SEQ | only saved, but asked: content-elsewhere, fits-another | 2
SEQ | only saved, but asked: content-elsewhere, new-in-place, another-is-new | 421
SEQ | only saved, but asked: content-elsewhere, new-in-place | 389
SEQ | only saved, but asked: content-elsewhere | 340
SEQ | only saved, but asked: fits-another, another-is-new | 1
SEQ | only saved, but asked: fits-another | 4
SEQ | only saved, but asked: new-in-place, another-is-new | 644
SEQ | only saved, but asked: new-in-place, fits-another | 10
SEQ | only saved, but asked: new-in-place | 526
SEQ | result: asked, missing | 14136
SEQ | result: asked, replaced | 9734
SEQ | result: asked, twin | 936
SEQ | result: changed | 4930
SEQ | result: missing | 12149
SEQ | result: moved | 5179
SEQ | result: present | 147430
SEQ | result: unfinished | 1613
### Weg X
EXP 5 | truth: elsewhere, changed -> asked, missing | 8
EXP 5 | truth: elsewhere, same content -> asked, missing | 1
EXP 5 | truth: elsewhere, same content -> asked, replaced | 5
EXP 5 | truth: elsewhere, same content -> moved | 50
EXP 5 | truth: in place, changed -> asked, replaced | 5
EXP 5 | truth: in place, changed -> changed | 8
EXP 20 | truth: elsewhere, changed -> asked, missing | 27
EXP 20 | truth: elsewhere, changed -> asked, replaced | 1
EXP 20 | truth: elsewhere, same content -> asked, missing | 8
EXP 20 | truth: elsewhere, same content -> asked, replaced | 19
EXP 20 | truth: elsewhere, same content -> moved | 281
EXP 20 | truth: in place, changed -> asked, replaced | 18
EXP 20 | truth: in place, changed -> changed | 24
EXP 200 | truth: elsewhere, changed -> asked, missing | 364
EXP 200 | truth: elsewhere, changed -> asked, replaced | 16
EXP 200 | truth: elsewhere, changed -> missing | 1
EXP 200 | truth: elsewhere, changed -> moved | 7
EXP 200 | truth: elsewhere, same content -> asked, missing | 173
EXP 200 | truth: elsewhere, same content -> asked, replaced | 159
EXP 200 | truth: elsewhere, same content -> moved | 1807
EXP 200 | truth: in place, changed -> asked, replaced | 151
EXP 200 | truth: in place, changed -> changed | 175
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file was put there | 11
SEQ | given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there | 10
SEQ | only saved, but asked: another-is-new | 3095
SEQ | only saved, but asked: content-elsewhere, another-is-new | 280
SEQ | only saved, but asked: content-elsewhere, fits-another | 2
SEQ | only saved, but asked: content-elsewhere, new-in-place, another-is-new | 556
SEQ | only saved, but asked: content-elsewhere, new-in-place | 266
SEQ | only saved, but asked: content-elsewhere | 262
SEQ | only saved, but asked: fits-another, another-is-new | 2
SEQ | only saved, but asked: fits-another | 4
SEQ | only saved, but asked: new-in-place, another-is-new | 942
SEQ | only saved, but asked: new-in-place, fits-another, another-is-new | 7
SEQ | only saved, but asked: new-in-place, fits-another | 5
SEQ | only saved, but asked: new-in-place | 276
SEQ | result: asked, missing | 14350
SEQ | result: asked, replaced | 12484
SEQ | result: asked, twin | 938
SEQ | result: changed | 3760
SEQ | result: missing | 12325
SEQ | result: moved | 5098
SEQ | result: present | 146189
SEQ | result: unfinished | 1627
```

## 4. Zeit

`apps/desktop/e2e/reconcile-speed.test.ts`, Grenze 50 ms, je 15 Läufe, im vollen Lauf:

Erster Lauf von `pnpm test:app` (13:20), dann der zweite (13:39):

```
[speed] linux x64 | 2,000 files, nothing has changed | median 8.2 ms, longest 39.6 ms, limit 50 ms | 39.6 13.3 8.8 11.4 11.1 8.2 7.9 7.0 7.2 7.6 7.9 7.6 8.9 7.4 9.4
[speed] linux x64 | 2,000 files, a tenth has moved | median 11.0 ms, longest 15.6 ms, limit 50 ms | 10.2 15.6 11.0 10.7 7.5 8.1 15.4 12.4 7.6 7.9 9.0 11.2 12.2 12.3 12.0
[speed] linux x64 | 2,000 files, a folder with 200 files was renamed | median 9.0 ms, longest 14.0 ms, limit 50 ms | 14.0 9.0 8.6 8.9 10.7 7.9 8.0 7.3 8.9 8.9 10.9 11.6 13.7 11.3 10.2

[speed] linux x64 | 2,000 files, nothing has changed | median 7.0 ms, longest 25.8 ms, limit 50 ms | 25.8 15.2 9.5 12.9 7.0 6.7 6.6 7.0 8.8 6.4 8.8 6.8 7.2 6.7 6.7
[speed] linux x64 | 2,000 files, a tenth has moved | median 8.2 ms, longest 11.3 ms, limit 50 ms | 11.3 8.6 8.1 8.2 7.7 7.2 6.9 8.7 7.6 8.0 9.2 8.0 11.2 8.7 9.7
[speed] linux x64 | 2,000 files, a folder with 200 files was renamed | median 9.8 ms, longest 14.2 ms, limit 50 ms | 9.8 9.0 11.4 7.6 8.3 14.0 9.8 10.5 7.7 7.6 14.2 11.1 11.7 11.9 9.7
```

Ohne Grenze, von Hand gemessen, neun Läufe je Zeile, in ms (2.000 Artefakte; `ac913c0`):

| Lage | Zeiten |
| --- | --- |
| 20 Dateien zugleich umbenannt und geändert | 22 13 11 10 9 6 9 8 10 |
| 100 | 16 18 15 13 21 21 17 19 19 |
| 200 | 29 26 27 32 29 28 30 28 37 |
| 500 | 115 111 95 78 75 98 82 75 98 |
| 199 Dateien in einer Kette: jede trägt den Namen der nächsten | 23 22 18 17 16 17 17 16 17 |
| alle 2.000 als neue Dateien gespeichert | 35 30 28 27 29 27 36 38 53 |
| alle 2.000 verschoben, und der Index fehlt | 873 814 825 815 847 814 822 1239 1265 |

Die letzte Zeile brauchte vor `ac913c0` 10.600 ms. Sie tritt nur ein, wenn der Index gelöscht ist und zugleich alle Dateien woanders liegen.

## 5. Gegenproben

Jeder Fehler einzeln eingebaut, Tests gefahren, wieder entfernt (12:41 bis 12:50). „fest“: wie viele der festen Tests in `reconcile.test.ts`, `file-status.test.ts` und `similarity.test.ts` scheitern; „Zufall“: ob `reconcile-properties.test.ts` (3.000 Folgen) scheitert.

| Eingebauter Fehler im Abgleich | fest | Zufall |
| --- | --- | --- |
| Regel 2: auch eine Datei, die schon daneben lag | 4 | ja |
| Regel 2: gemerkte Kennung zählt nicht | 4 | ja |
| Regel 2: zwei gleiche Dateien sind kein Hindernis | 1 | nein |
| Regel 2: anderes Artefakt gleichen Inhalts ohne Datei zählt nicht | 3 | ja |
| Regel 2: Artefakt mit veränderter Datei am Platz blockiert nicht | 1 | ja |
| Regel 2: leere Dateien über den Hash | 1 | nein |
| Regeln 2 bis 4 nur einmal | 2 | ja |
| Regel 2a: Namen werden nicht verglichen | 1 | nein |
| Regel 3 (a) fehlt | 6 | ja |
| Regel 3 (a) zählt alte Dateien | 4 | nein |
| Regel 3 (a) ohne Kennung nicht strenger | 2 | nein |
| Regel 3 (b) fehlt | 3 | ja |
| Regel 3 (b) nur freie Dateien | 1 | ja |
| Regel 3 (c) fehlt | 9 | ja |
| Regel 3 (d) fehlt | 2 | ja |
| Regel 3 (e) fehlt | 10 | ja |
| Regel 3: Zwillinge, nicht Fertige, falsche Namen sind kein Grund | 4 | ja |
| Regel 4 auch im Zweifel | 30 | ja |
| Regel 5: nicht neue ähnliche Datei | 2 | nein |
| Regel 7: nur der genaue Pfad | 4 | ja |
| Abgelehnt: am Platz nicht geachtet | 1 | ja |
| Abgelehnt: als Kandidatin nicht geachtet | 3 | ja |
| Name nicht erlaubt: wird zugeordnet | 2 | ja |
| Halter: Hash zählt nicht zuerst | 2 | nein |
| Halter: jüngster Lauf zählt nicht | 2 | nein |
| Halter: Kennung zählt nicht | 1 | nein |
| Halter: Reihenfolge der Eingabe statt id | 4 | ja |
| Ohne Gedächtnis gilt alles als neu, auch von selbst | 1 | ja |
| Gedächtnis läuft bei nicht fertiger Datei mit | 2 | ja |
| Gedächtnis vergisst Gelöschte | 17 | ja |
| lost fehlt bei Artefakten außerhalb des Modells | 18 | nein |
| lost fehlt bei fehlenden Artefakten | 7 | nein |
| lost fehlt bei einer Rückfrage mit Beweis | 8 | nein |
| lost auch bei Lage (e) allein | 4 | nein |
| lost wird nicht beachtet | 5 | nein |
| Ablehnung bleibt, obwohl die Datei wieder da ist | 1 | nein |
| „None of these“ nur für die gezeigten | 1 | nein |
| Heilen fehlt | 1 | nein |
| Datei am Platz einer Rückfrage steht auch als nicht aufgenommen | 13 | ja |

Im Ersatz für den Port, gegen die Testreihe („in memory, as on Linux“, 86 Tests):

| Eingebauter Fehler im Ersatz | scheitern | zum Beispiel |
| --- | --- | --- |
| 1. Kopieren überschreibt, was am Ziel liegt (kein Blick auf die Platte) | 6 | copies nothing at all if the very name is taken, and names it; copies nothing at all if other capitals is taken, and names it |
| 1b. erst beim Umbenennen überschrieben | 2 | replaces a file only after somebody else has taken it away; overwrites nothing that came there in the meantime, and places none then |
| 2. eine halbe Datei unter dem endgültigen Namen | 4 | shows nothing until all copies are there, then all of them; replaces a file only after somebody else has taken it away |
| 3. Dateien der Ausnahmeliste kommen vor | 29 | never shows .DS_Store; never shows .AppleDouble/a.step |
| Hash einer nicht fertigen Datei | 1 | does not say what is in a file that was written just now |
| Namen nicht in NFC | 2 | gives names in the normal form NFC and still reaches the file; names two files as twins that differ only in the normal form |
| Zwillinge nicht genannt | 2 | names two files as twins that differ only in capitals; names two files as twins that differ only in the normal form |
| first zählt bei jedem Lauf neu | 2 | finds another content, however it was saved; knows since which run there is a file at a path |
| Ausschnitt vergisst den Rest | 1 | does not look at the others |
| Umbenennen: bei einem Fehler bleibt die Hälfte | 1 | moves nothing at all if one target belongs to a file that goes along with its folder |
| Hilfsdateien bleiben beim Start liegen | 1 | removes at the start what was left behind unfinished |
| Abbruch räumt nicht auf | 2 | can be stopped within a large file, and never shows half of it; copies nothing if a file is gone by then, and names it without its folder |
| Hinweis auf fertige Dateien fehlt | 1 | tells when a file that was being written can be read, and nobody has to ask |
| Pfad aus dem Ordner hinaus | 1 | refuses a path that leads out of "files", whatever is asked |

## 6. Läufe

Zeilen aus `/tmp/platform-full-runs.jsonl` für dieses Arbeitsverzeichnis (die erste ist der gescheiterte Lauf):

```
{"start":"2027-01-01T13:07:30.772Z","waitedSeconds":0.005,"ranSeconds":220.818,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":1}
{"start":"2027-01-01T13:17:04.301Z","waitedSeconds":0.005,"ranSeconds":199.63,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
{"start":"2027-01-01T13:20:30.719Z","waitedSeconds":0.005,"ranSeconds":1111.21,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
{"start":"2027-01-01T13:39:02.357Z","waitedSeconds":0.005,"ranSeconds":1167.009,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
```

Ohne Sperre: `pnpm check` 13:15:57 bis 13:17:04, `pnpm app:build` 13:20:23 bis 13:20:29, `pnpm app:self-test` bis 13:20:30. Zeilen von `pnpm check`:

```
ok     types (preload) (2.6 s)
ok     imports (5.9 s)
ok     types (pure) (8.2 s)
ok     types (node) (12.5 s)
ok     types (web) (14.8 s)
ok     format (20.5 s)
ok     types (test) (23.5 s)
ok     lint (65.8 s)
```

## 7. Runde 1: der lange Lauf

Acht Startwerte zu je 20.000 Folgen mit Pausen und 4.000 mit einem Lauf nach jeder Änderung, auf `6dee716`, Startwert 7 auf `62a8af3`. Aufruf je Startwert:

```
FILES_RUNS=20000 FILES_SEED=<Startwert> npx vitest run packages/modules/resources/src/model/reconcile-properties.test.ts
```

Lagen (i) bis (iii) je Startwert, mit und ohne Kennungen zusammen:

| Startwert | (i) | (ii) | (iii) | nach jeder Änderung (i) | (ii) | (iii) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 446 | 35 | 101 | 0 | 0 | 2 |
| 2 | 382 | 37 | 129 | 0 | 0 | 2 |
| 20261221 | 392 | 31 | 117 | 0 | 0 | 0 |
| 3 | 438 | 38 | 125 | 0 | 0 | 1 |
| 4 | 386 | 34 | 102 | 0 | 0 | 1 |
| 5 | 377 | 44 | 132 | 0 | 0 | 1 |
| 6 | 399 | 29 | 116 | 0 | 0 | 2 |
| 7 | 397 | 41 | 118 | 0 | 0 | 1 |
| Summe | 3217 | 289 | 940 | 0 | 0 | 10 |

Auf `6dee716` scheiterte Startwert 7 an einem Fall der Lage (ii), den die Wahrheit des Tests nicht kannte (Bericht, Runde 1). Die Zeile oben ist der Lauf nach dieser Änderung.

### Mit Pausen (160.000 Folgen), Runde 1

```
  462603  added
   27232  answered: none of these
   18739  answered: this one
   46014  asked only because of: another-is-new
    1741  asked only because of: came-from-elsewhere
     747  asked only because of: came-from-elsewhere, another-is-new
    6227  asked only because of: content-elsewhere
    5166  asked only because of: content-elsewhere, another-is-new
      81  asked only because of: content-elsewhere, came-from-elsewhere
     122  asked only because of: content-elsewhere, came-from-elsewhere, another-is-new
      10  asked only because of: content-elsewhere, fits-another
      31  asked only because of: content-elsewhere, fits-another, another-is-new
     206  asked only because of: content-elsewhere, fits-another, came-from-elsewhere
     231  asked only because of: content-elsewhere, fits-another, came-from-elsewhere, another-is-new
    2068  asked only because of: content-elsewhere, id-elsewhere
    4969  asked only because of: content-elsewhere, id-elsewhere, another-is-new
      16  asked only because of: content-elsewhere, id-elsewhere, came-from-elsewhere
      47  asked only because of: content-elsewhere, id-elsewhere, came-from-elsewhere, another-is-new
       2  asked only because of: content-elsewhere, id-elsewhere, fits-another
      45  asked only because of: content-elsewhere, id-elsewhere, fits-another, another-is-new
      15  asked only because of: content-elsewhere, id-elsewhere, fits-another, came-from-elsewhere
      80  asked only because of: content-elsewhere, id-elsewhere, fits-another, came-from-elsewhere, another-is-new
    1989  asked only because of: content-elsewhere, id-elsewhere, new-in-place
    7239  asked only because of: content-elsewhere, id-elsewhere, new-in-place, another-is-new
       5  asked only because of: content-elsewhere, id-elsewhere, new-in-place, came-from-elsewhere
      55  asked only because of: content-elsewhere, id-elsewhere, new-in-place, came-from-elsewhere, another-is-new
      19  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another
     208  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, another-is-new
       2  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, came-from-elsewhere
      18  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, came-from-elsewhere, another-is-new
    8247  asked only because of: content-elsewhere, new-in-place
   12692  asked only because of: content-elsewhere, new-in-place, another-is-new
      24  asked only because of: content-elsewhere, new-in-place, came-from-elsewhere
      90  asked only because of: content-elsewhere, new-in-place, came-from-elsewhere, another-is-new
     165  asked only because of: content-elsewhere, new-in-place, fits-another
     473  asked only because of: content-elsewhere, new-in-place, fits-another, another-is-new
      13  asked only because of: content-elsewhere, new-in-place, fits-another, came-from-elsewhere
      43  asked only because of: content-elsewhere, new-in-place, fits-another, came-from-elsewhere, another-is-new
     391  asked only because of: fits-another
     414  asked only because of: fits-another, another-is-new
    2963  asked only because of: fits-another, came-from-elsewhere
    1177  asked only because of: fits-another, came-from-elsewhere, another-is-new
    2851  asked only because of: id-elsewhere
    4334  asked only because of: id-elsewhere, another-is-new
       6  asked only because of: id-elsewhere, came-from-elsewhere
      16  asked only because of: id-elsewhere, came-from-elsewhere, another-is-new
       5  asked only because of: id-elsewhere, fits-another
      13  asked only because of: id-elsewhere, fits-another, another-is-new
       9  asked only because of: id-elsewhere, fits-another, came-from-elsewhere
      22  asked only because of: id-elsewhere, fits-another, came-from-elsewhere, another-is-new
    3054  asked only because of: id-elsewhere, new-in-place
    7073  asked only because of: id-elsewhere, new-in-place, another-is-new
      12  asked only because of: id-elsewhere, new-in-place, came-from-elsewhere
      51  asked only because of: id-elsewhere, new-in-place, came-from-elsewhere, another-is-new
      17  asked only because of: id-elsewhere, new-in-place, fits-another
     108  asked only because of: id-elsewhere, new-in-place, fits-another, another-is-new
       7  asked only because of: id-elsewhere, new-in-place, fits-another, came-from-elsewhere
      22  asked only because of: id-elsewhere, new-in-place, fits-another, came-from-elsewhere, another-is-new
   37275  asked only because of: new-in-place
   27606  asked only because of: new-in-place, another-is-new
     269  asked only because of: new-in-place, came-from-elsewhere
     445  asked only because of: new-in-place, came-from-elsewhere, another-is-new
    2138  asked only because of: new-in-place, fits-another
    3009  asked only because of: new-in-place, fits-another, another-is-new
     122  asked only because of: new-in-place, fits-another, came-from-elsewhere
     181  asked only because of: new-in-place, fits-another, came-from-elsewhere, another-is-new
  122741  doubt: another-is-new
    8838  doubt: came-from-elsewhere
   50598  doubt: content-elsewhere
   12159  doubt: fits-another
   34377  doubt: id-elsewhere
  112671  doubt: new-in-place
    2622  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     595  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     235  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      54  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     709  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     152  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
      62  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      17  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
   59598  given: changed, its own file
    5561  given: changed, its own file [without identifiers]
    4660  given: changed, put in the place of its own file
     485  given: changed, put in the place of its own file [without identifiers]
     943  given: moved, an equal file, which had another name before
     128  given: moved, an equal file, which had another name before [without identifiers]
    9863  given: moved, an equal file, which is new
     761  given: moved, an equal file, which is new [without identifiers]
   86302  given: moved, its own file
    7630  given: moved, its own file [without identifiers]
 2069806  not added
  664619  not added: name
   83108  not added: twin
   25314  only saved, but asked: another-is-new
       9  only saved, but asked: came-from-elsewhere
      12  only saved, but asked: came-from-elsewhere, another-is-new
    5417  only saved, but asked: content-elsewhere
    2981  only saved, but asked: content-elsewhere, another-is-new
       1  only saved, but asked: content-elsewhere, fits-another
       1  only saved, but asked: content-elsewhere, fits-another, another-is-new
       1  only saved, but asked: content-elsewhere, fits-another, came-from-elsewhere, another-is-new
    6259  only saved, but asked: content-elsewhere, new-in-place
    6159  only saved, but asked: content-elsewhere, new-in-place, another-is-new
      13  only saved, but asked: content-elsewhere, new-in-place, came-from-elsewhere, another-is-new
      12  only saved, but asked: content-elsewhere, new-in-place, fits-another
       9  only saved, but asked: content-elsewhere, new-in-place, fits-another, another-is-new
      51  only saved, but asked: fits-another
      19  only saved, but asked: fits-another, another-is-new
    7927  only saved, but asked: new-in-place
    9423  only saved, but asked: new-in-place, another-is-new
      37  only saved, but asked: new-in-place, came-from-elsewhere
      70  only saved, but asked: new-in-place, came-from-elsewhere, another-is-new
      91  only saved, but asked: new-in-place, fits-another
      55  only saved, but asked: new-in-place, fits-another, another-is-new
   21360  renamed, a new file at the old name, and the renamed one saved
  260014  result: asked, missing
  192690  result: asked, replaced
   14481  result: asked, twin
   74750  result: changed
  297970  result: missing
  105627  result: moved
 2410380  result: present
   26938  result: unfinished
    7905  special: a rejected file has another name
    3122  special: has moved, and the next artifact with this path is asked
   14854  special: moved by its identifier, with an equal file beside it
   12574  special: moved to the place of another artifact
    2217  special: moved, by the name among equal files (rule 2a)
    2565  truth: being written -> asked, missing
    1017  truth: being written -> asked, replaced
     224  truth: being written -> asked, twin
      30  truth: being written -> changed
    5065  truth: being written -> missing
     169  truth: being written -> moved
       7  truth: being written -> present
   24260  truth: being written -> unfinished
   58216  truth: elsewhere, changed -> asked, missing
   36618  truth: elsewhere, changed -> asked, replaced
     704  truth: elsewhere, changed -> asked, twin
    3470  truth: elsewhere, changed -> changed
   20260  truth: elsewhere, changed -> missing
    1484  truth: elsewhere, changed -> moved
     123  truth: elsewhere, changed -> present
     484  truth: elsewhere, changed -> unfinished
   55441  truth: elsewhere, same content -> asked, missing
   19948  truth: elsewhere, same content -> asked, replaced
     420  truth: elsewhere, same content -> asked, twin
       6  truth: elsewhere, same content -> changed
   19700  truth: elsewhere, same content -> missing
   94260  truth: elsewhere, same content -> moved
     447  truth: elsewhere, same content -> present
     282  truth: elsewhere, same content -> unfinished
  143416  truth: gone -> asked, missing
   71246  truth: gone -> asked, replaced
    1117  truth: gone -> asked, twin
    6085  truth: gone -> changed
  252718  truth: gone -> missing
    9698  truth: gone -> moved
    4247  truth: gone -> present
    1912  truth: gone -> unfinished
     307  truth: in place, changed -> asked, missing
   63861  truth: in place, changed -> asked, replaced
    1994  truth: in place, changed -> asked, twin
   65159  truth: in place, changed -> changed
      71  truth: in place, changed -> missing
       1  truth: in place, changed -> moved
      69  truth: in place, same content -> asked, missing
   10022  truth: in place, same content -> asked, twin
     156  truth: in place, same content -> missing
      15  truth: in place, same content -> moved
 2405556  truth: in place, same content -> present
  558989  without a memory
```

### Ein Lauf nach jeder Änderung (32.000 Folgen), Runde 1

```
  104005  added
    6910  answered: none of these
    1381  answered: this one
     568  asked only because of: another-is-new
     935  asked only because of: came-from-elsewhere
       6  asked only because of: came-from-elsewhere, another-is-new
     478  asked only because of: content-elsewhere
      28  asked only because of: content-elsewhere, another-is-new
      12  asked only because of: content-elsewhere, came-from-elsewhere
       2  asked only because of: content-elsewhere, came-from-elsewhere, another-is-new
      59  asked only because of: content-elsewhere, fits-another, came-from-elsewhere
    1060  asked only because of: content-elsewhere, id-elsewhere, new-in-place
    1874  asked only because of: content-elsewhere, id-elsewhere, new-in-place, another-is-new
       3  asked only because of: content-elsewhere, id-elsewhere, new-in-place, came-from-elsewhere
       7  asked only because of: content-elsewhere, id-elsewhere, new-in-place, came-from-elsewhere, another-is-new
       5  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another
       2  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, another-is-new
       1  asked only because of: content-elsewhere, id-elsewhere, new-in-place, fits-another, came-from-elsewhere
    1958  asked only because of: content-elsewhere, new-in-place
    2427  asked only because of: content-elsewhere, new-in-place, another-is-new
       7  asked only because of: content-elsewhere, new-in-place, came-from-elsewhere
       9  asked only because of: content-elsewhere, new-in-place, came-from-elsewhere, another-is-new
      68  asked only because of: content-elsewhere, new-in-place, fits-another
      82  asked only because of: content-elsewhere, new-in-place, fits-another, another-is-new
       4  asked only because of: content-elsewhere, new-in-place, fits-another, came-from-elsewhere
       1  asked only because of: content-elsewhere, new-in-place, fits-another, came-from-elsewhere, another-is-new
     124  asked only because of: fits-another
       9  asked only because of: fits-another, another-is-new
     699  asked only because of: fits-another, came-from-elsewhere
       5  asked only because of: fits-another, came-from-elsewhere, another-is-new
    1627  asked only because of: id-elsewhere, new-in-place
    1945  asked only because of: id-elsewhere, new-in-place, another-is-new
       6  asked only because of: id-elsewhere, new-in-place, came-from-elsewhere
      11  asked only because of: id-elsewhere, new-in-place, came-from-elsewhere, another-is-new
       6  asked only because of: id-elsewhere, new-in-place, fits-another
       4  asked only because of: id-elsewhere, new-in-place, fits-another, another-is-new
       1  asked only because of: id-elsewhere, new-in-place, fits-another, came-from-elsewhere
       1  asked only because of: id-elsewhere, new-in-place, fits-another, came-from-elsewhere, another-is-new
   15972  asked only because of: new-in-place
   11249  asked only because of: new-in-place, another-is-new
     128  asked only because of: new-in-place, came-from-elsewhere
      88  asked only because of: new-in-place, came-from-elsewhere, another-is-new
    1077  asked only because of: new-in-place, fits-another
     839  asked only because of: new-in-place, fits-another, another-is-new
      26  asked only because of: new-in-place, fits-another, came-from-elsewhere
       9  asked only because of: new-in-place, fits-another, came-from-elsewhere, another-is-new
   19166  doubt: another-is-new
    2020  doubt: came-from-elsewhere
    8087  doubt: content-elsewhere
    3022  doubt: fits-another
    6553  doubt: id-elsewhere
   40497  doubt: new-in-place
       6  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
       2  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
       2  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
   28359  given: changed, its own file
    3007  given: changed, its own file [without identifiers]
    1369  given: changed, put in the place of its own file
     147  given: changed, put in the place of its own file [without identifiers]
     230  given: moved, an equal file, which had another name before
      43  given: moved, an equal file, which had another name before [without identifiers]
    2298  given: moved, an equal file, which is new
     105  given: moved, an equal file, which is new [without identifiers]
   36072  given: moved, its own file
    3456  given: moved, its own file [without identifiers]
  707123  not added
  278550  not added: name
   36854  not added: twin
     519  only saved, but asked: another-is-new
     452  only saved, but asked: content-elsewhere
      27  only saved, but asked: content-elsewhere, another-is-new
     885  only saved, but asked: content-elsewhere, new-in-place
     552  only saved, but asked: content-elsewhere, new-in-place, another-is-new
       1  only saved, but asked: content-elsewhere, new-in-place, came-from-elsewhere
       1  only saved, but asked: content-elsewhere, new-in-place, came-from-elsewhere, another-is-new
       5  only saved, but asked: content-elsewhere, new-in-place, fits-another
      36  only saved, but asked: fits-another
     648  only saved, but asked: new-in-place
     416  only saved, but asked: new-in-place, another-is-new
       5  only saved, but asked: new-in-place, came-from-elsewhere
       4  only saved, but asked: new-in-place, came-from-elsewhere, another-is-new
     105  only saved, but asked: new-in-place, fits-another
       4  only saved, but asked: new-in-place, fits-another, another-is-new
    4181  renamed, a new file at the old name, and the renamed one saved
   81884  result: asked, missing
   43422  result: asked, replaced
    8119  result: asked, twin
   32892  result: changed
  157961  result: missing
   42204  result: moved
 1122512  result: present
   25656  result: unfinished
    2114  special: a rejected file has another name
    1221  special: has moved, and the next artifact with this path is asked
    4382  special: moved by its identifier, with an equal file beside it
    4399  special: moved to the place of another artifact
     687  special: moved, by the name among equal files (rule 2a)
    1110  truth: being written -> asked, missing
     594  truth: being written -> asked, replaced
     191  truth: being written -> asked, twin
    3318  truth: being written -> missing
      32  truth: being written -> moved
       3  truth: being written -> present
   24358  truth: being written -> unfinished
    5987  truth: elsewhere, changed -> asked, missing
    6550  truth: elsewhere, changed -> asked, replaced
     131  truth: elsewhere, changed -> asked, twin
    5077  truth: elsewhere, changed -> missing
      56  truth: elsewhere, changed -> moved
       6  truth: elsewhere, changed -> present
     157  truth: elsewhere, changed -> unfinished
   17238  truth: elsewhere, same content -> asked, missing
    4488  truth: elsewhere, same content -> asked, replaced
      56  truth: elsewhere, same content -> asked, twin
   14468  truth: elsewhere, same content -> missing
   39586  truth: elsewhere, same content -> moved
      43  truth: elsewhere, same content -> present
      62  truth: elsewhere, same content -> unfinished
   57457  truth: gone -> asked, missing
   28130  truth: gone -> asked, replaced
     577  truth: gone -> asked, twin
    1526  truth: gone -> changed
  134880  truth: gone -> missing
    2527  truth: gone -> moved
    1172  truth: gone -> present
    1079  truth: gone -> unfinished
      42  truth: in place, changed -> asked, missing
    3660  truth: in place, changed -> asked, replaced
     824  truth: in place, changed -> asked, twin
   31366  truth: in place, changed -> changed
      71  truth: in place, changed -> missing
       1  truth: in place, changed -> moved
      50  truth: in place, same content -> asked, missing
    6340  truth: in place, same content -> asked, twin
     147  truth: in place, same content -> missing
       2  truth: in place, same content -> moved
 1121288  truth: in place, same content -> present
  125214  without a memory
```

## 8. Runde 1: dieselben Folgen mit und ohne Lage (f)

Startwert 20261221. „Ohne“: in einer Kopie der Dateien sind nur die Lage (f) und ihre Prüfung herausgenommen.

20.000 Folgen mit Pausen, ohne (f):

```
      1  given: changed, WRONG (ii) new there
    312  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     79  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     27  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      4  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     96  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     14  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     31  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      5  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
  32760  result: asked, missing
  23882  result: asked, replaced
```

20.000 Folgen mit Pausen, mit (f):

```
    230  asked only because of: came-from-elsewhere
   1086  doubt: came-from-elsewhere
    313  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     79  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     27  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      4  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     95  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     14  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
      7  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      1  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
  32823  result: asked, missing
  24397  result: asked, replaced
```

4.000 mit einem Lauf nach jeder Änderung, ohne (f):

```
      4  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
  10465  result: asked, missing
   4627  result: asked, replaced
```

4.000 mit einem Lauf nach jeder Änderung, mit (f):

```
    123  asked only because of: came-from-elsewhere
    250  doubt: came-from-elsewhere
  10649  result: asked, missing
   5335  result: asked, replaced
```

## 9. Runde 1: Zeit

Aus `pnpm test:app`, 16:35 bis 16:54; die Vergleichsarbeit brauchte dabei das 0,74- bis 0,84-Fache der gewöhnlichen Zeit, der Rechner war also eher schnell.

```
[speed] linux x64 | 2,000 files, nothing has changed, first run | median 7.7 ms, longest 18.7 ms, limit 50 ms | 18.7 8.7 6.9 7.7 7.6 6.5 6.5 6.7 8.3 8.7 7.7 6.8 6.8 8.2 8.5
[speed] linux x64 | 2,000 files, nothing has changed, next run | median 6.8 ms, longest 14.0 ms, limit 50 ms | 12.1 14.0 6.7 6.7 6.7 8.2 8.3 6.6 6.7 6.8 8.4 8.4 6.8 6.9 6.6
[speed] linux x64 | 2,000 files, a tenth has moved, first run | median 9.2 ms, longest 10.7 ms, limit 50 ms | 9.3 10.2 9.4 7.8 10.7 9.4 10.2 7.8 10.4 9.2 7.1 8.2 6.9 6.9 8.7
[speed] linux x64 | 2,000 files, a folder with 200 files was renamed, first run | median 7.1 ms, longest 8.4 ms, limit 50 ms | 8.0 8.0 6.8 7.1 8.3 7.0 7.6 6.7 6.6 8.4 6.9 8.2 6.9 7.1 8.2
[speed] linux x64 | 2,000 files, 500 were saved and 500 are new, first run | median 26.2 ms, longest 40.5 ms, limit 50 ms | 40.5 28.0 33.0 30.8 25.7 25.9 26.2 26.3 25.1 25.1 24.6 25.5 26.8 34.5 25.7
[speed] linux x64 | 2,000 files, 500 were saved and 500 are new, next run | median 25.9 ms, longest 34.1 ms, limit 50 ms | 29.5 29.5 33.8 29.0 26.6 25.8 25.7 25.7 25.2 26.5 23.8 24.8 25.9 34.1 25.0
[speed] linux x64 | 2,000 files, all were saved and as many are new, first run | median 111.1 ms, longest 128.0 ms, limit 200 ms | 128.0 107.9 112.1 107.2 120.5 109.0 106.3 109.5 114.2 111.2 112.0 111.1 105.2 118.0 107.9
[speed] linux x64 | 2,000 files, all were saved and as many are new, next run | median 109.1 ms, longest 126.7 ms, limit 200 ms | 112.9 106.8 108.3 116.3 111.2 107.4 104.6 106.5 109.1 126.7 109.4 109.2 109.1 106.8 119.1
```

## 10. Runde 1: Gegenproben

Jeder Fehler einzeln eingebaut, Tests gefahren, wieder entfernt. „fest“ und „Zufall“ wie in Abschnitt 5.

Zu K2 bis K6 (K2 bis K5 auf `62a8af3`, K6 auf `67d15bf`):

| Eingebauter Fehler | fest | Zufall |
| --- | --- | --- |
| K2: der nächste rückt nicht nach | 1 | ja |
| K2: der nächste gilt nicht als ohne Datei | 1 | nein |
| K3: nur der Pfad zählt | 3 | ja |
| K3: ohne Kennung nicht nach dem Inhalt | 1 | nein |
| K3: nach sicherem Speichern vergessen | 0 | ja |
| K3: eine andere, die darüber geschoben wurde, gilt als sie | 2 | nein |
| K3: weg heißt vergessen | 2 | nein |
| K4: die Kennung unter gleichen zählt nicht | 2 | ja |
| K5: Lage (f) fehlt | 3 | ja |
| K5: Lage (f) auch bei der eigenen Kennung | 0 | nein |
| K5: beim Schreiben vergessen | 1 | nein |
| K6: nur die erste Hälfte der Auswahl | 1 | nein |
| K6: „None of these“ nur für die verglichenen | 1 | nein |
| K6: mehr als fünf | 1 | ja |
| K6: Reihenfolge umgekehrt | 3 | nein |
| K6: Vergleich der Namen falsch gerechnet | 1 | nein |

Zum Port (K1, K5, K7), Zahl der scheiternden Tests in `memory-files.test.ts`:

| Eingebauter Fehler | Tests |
| --- | --- |
| K1: Feld `source` mit dem Pfad des Rechners in der Auswahl | 68 |
| K1: Pfad des Rechners in einem Fehler | 8 |
| K7: ohne `stopTime()` | 1 (auf dem langsamen Rechner) |
| `from` fehlt | 4 |
| `from` auch für eine Datei, die nicht fertig war | 3 |
| gespeicherter Hash gilt auch bei anderer Kennung | 2 |

Die 39 aus Runde 0 noch einmal, auf `67d15bf`:

| Eingebauter Fehler im Abgleich | fest | Zufall |
| --- | --- | --- |
| Regel 2: auch eine Datei, die schon daneben lag | 4 | ja |
| Regel 2: gemerkte Kennung zählt nicht | 4 | ja |
| Regel 2: zwei gleiche Dateien sind kein Hindernis | 3 | nein |
| Regel 2: anderes Artefakt gleichen Inhalts ohne Datei zählt nicht | 3 | ja |
| Regel 2: Artefakt mit veränderter Datei am Platz blockiert nicht | 1 | ja |
| Regel 2: leere Dateien über den Hash | 1 | nein |
| Regeln 2 bis 4 nur einmal | 2 | ja |
| Regel 2a: Namen werden nicht verglichen | 1 | nein |
| Regel 3 (a) fehlt | 7 | ja |
| Regel 3 (a) zählt alte Dateien | 4 | nein |
| Regel 3 (a) ohne Kennung nicht strenger | 2 | nein |
| Regel 3 (b) fehlt | 4 | ja |
| Regel 3 (b) nur freie Dateien | 1 | ja |
| Regel 3 (c) fehlt | 13 | ja |
| Regel 3 (d) fehlt | 2 | ja |
| Regel 3 (e) fehlt | 11 | ja |
| Regel 3: Zwillinge, nicht Fertige, falsche Namen sind kein Grund | 4 | ja |
| Regel 4 auch im Zweifel | 35 | ja |
| Regel 5: nicht neue ähnliche Datei | 4 | nein |
| Regel 7: nur der genaue Pfad | 4 | ja |
| Abgelehnt: am Platz nicht geachtet | 2 | ja |
| Abgelehnt: als Kandidatin nicht geachtet | 6 | ja |
| Name nicht erlaubt: wird zugeordnet | 2 | ja |
| Halter: Hash zählt nicht zuerst | 2 | ja |
| Halter: jüngster Lauf zählt nicht | 3 | nein |
| Halter: Kennung zählt nicht | 1 | nein |
| Halter: Reihenfolge der Eingabe statt id | 4 | ja |
| Ohne Gedächtnis gilt alles als neu, auch von selbst | 1 | ja |
| Gedächtnis läuft bei nicht fertiger Datei mit | 3 | ja |
| Gedächtnis vergisst Gelöschte | 18 | ja |
| lost fehlt bei Artefakten außerhalb des Modells | 23 | ja |
| lost fehlt bei fehlenden Artefakten | 7 | nein |
| lost fehlt bei einer Rückfrage mit Beweis | 12 | ja |
| lost auch bei Lage (e) allein | 4 | nein |
| lost wird nicht beachtet | 9 | ja |
| Ablehnung bleibt, obwohl die Datei wieder da ist | 1 | nein |
| „None of these“ nur für die gezeigten | 2 | nein |
| Heilen fehlt | 1 | nein |
| Datei am Platz einer Rückfrage steht auch als nicht aufgenommen | 15 | nein |

Die 14 im Ersatz aus Runde 0 noch einmal: jeder wird bemerkt, mit denselben Zahlen wie in Abschnitt 5 (nur „Hash einer nicht fertigen Datei“ jetzt 2 statt 1).

## 11. Runde 1: Läufe

```
{"start":"2027-01-01T16:30:33.689Z","waitedSeconds":0.006,"ranSeconds":259.195,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
{"start":"2027-01-01T16:35:01.016Z","waitedSeconds":0.005,"ranSeconds":1140.634,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
```

## 12. Runde 2: Lage (f) in drei Fassungen

Startwert 20261221, 20.000 Folgen mit Pausen und 4.000 mit einem Lauf nach jeder Änderung, auf dem Stand von `719790c`. „Ohne“ und „wie in Runde 1“ sind Kopien, in denen nur die Bedingung der Lage (f) anders ist; ihre Wahrheit zählt, statt zu scheitern. „special: (iii)“: Die Datei lag im vorigen Lauf erkennbar an einem anderen Pfad, den kein Artefakt trägt (in der Fassung „ohne“ auch Fälle, in denen ein Artefakt ihn trägt).

### ohne (f)

```
20000 sequences
    312  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     79  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     28  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      4  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     96  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     14  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     31  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      5  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
  32760  result: asked, missing
  23882  result: asked, replaced
     29  special: (iii), and it was seen where no artifact has its path
4000 sequences, with a run after each change
      4  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
  10465  result: asked, missing
   4627  result: asked, replaced
      4  special: (iii), and it was seen where no artifact has its path
```

### (f) wie in Runde 1

```
20000 sequences
    230  asked only because of: came-from-elsewhere
   1086  doubt: came-from-elsewhere
    313  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     79  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     27  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      4  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     95  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     14  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
      7  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      1  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
  32823  result: asked, missing
  24397  result: asked, replaced
4000 sequences, with a run after each change
    123  asked only because of: came-from-elsewhere
    250  doubt: came-from-elsewhere
  10649  result: asked, missing
   5335  result: asked, replaced
```

### (f) wie jetzt

```
20000 sequences
     37  asked only because of: came-from-elsewhere
    593  doubt: came-from-elsewhere
    313  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now
     79  given: changed, WRONG, but not to be told from outside: (i) its own has another ending now [without identifiers]
     28  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file
      4  given: changed, WRONG, but not to be told from outside: (ii) its own was moved to the place of another file [without identifiers]
     95  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there
     14  given: changed, WRONG, but not to be told from outside: (iii) another known file was put there [without identifiers]
     17  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
      2  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there [without identifiers]
  32778  result: asked, missing
  23969  result: asked, replaced
     11  special: (iii), and it was seen where no artifact has its path
4000 sequences, with a run after each change
     16  asked only because of: came-from-elsewhere
    106  doubt: came-from-elsewhere
      2  given: changed, WRONG, but not to be told from outside: (iii) another known file, lost in a run before, was put there
  10480  result: asked, missing
   4713  result: asked, replaced
      2  special: (iii), and it was seen where no artifact has its path
```

### Was der Abgleich im Lauf davor über die 11 und 2 verpassten Dateien wusste

```
      2  special: (iii) missed, asked, not a candidate, ids
      4  special: (iii) missed, candidate of its artifact, ids
      1  special: (iii) missed, candidate of its artifact, no ids
      4  special: (iii) missed, no question, ids
      1  special: (iii) missed, asked, not a candidate, ids
      1  special: (iii) missed, no question, ids
```

## 13. Runde 2: Gegenproben

| Eingebauter Fehler | fest | Zufall |
| --- | --- | --- |
| Lage (f) fehlt | 3 | ja |
| (f) auch bei einer Datei ohne Artefakt | 4 | nein |
| abgelehnt beim anderen zählt nicht | 1 | nein |
| unfertig am Platz: vergessen | 1 | nein |
| unfertig am Platz: auch ohne Artefakt | 1 | nein |

## 14. Runde 2: Läufe

```
{"start":"2027-01-01T17:29:12.249Z","waitedSeconds":0.004,"ranSeconds":199.319,"name":"pnpm test","command":"vitest run && pnpm --filter handmodell-check test && pnpm --filter handmodell-check check && node tools/dev/run-guards-test.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
{"start":"2027-01-01T17:32:38.028Z","waitedSeconds":0.004,"ranSeconds":1117.937,"name":"pnpm test:app","command":"node scripts/with-display.ts vitest run --config ../../tools/checks/app-tests.config.ts","folder":"/home/user/engineering-platform/.claude/worktrees/agent-a20ac2eb3cf518092","exit":0}
```
