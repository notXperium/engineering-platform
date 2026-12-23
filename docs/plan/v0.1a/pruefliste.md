# Prüfliste für die Stufe v0.1a

Mit dieser Liste prüfst du an deinen Rechnern, ob die erste Stufe fertig ist: Du legst ein kleines Gerät an, verknüpfst seine Teile, schließt das Programm und siehst nach, ob danach alles noch da ist.

- **Reihenfolge:** zuerst der Mac (Teile A bis N), danach der PC (Teil O, kürzer). Zum Schluss Teil P, dort brauchen wir deine Meinung.
- **Dauer:** geschätzt eine Stunde am Mac und zwanzig Minuten am PC. Du kannst jederzeit aufhören und später weitermachen, das Programm speichert von selbst.
- **So liest du die Liste:** Links steht, was du tust. Rechts steht, was du danach sehen sollst. Wörter in „Anführungszeichen“ stehen genau so auf dem Bildschirm; die Oberfläche ist englisch.
- **Wenn etwas anders ist:** Notiere die Nummer des Schritts und was du siehst, am besten mit einem Bildschirmfoto (Mac: `⇧⌘4`, PC: `Windows+Shift+S`). Mach danach einfach weiter.

**Tasten am Mac:** `⌘` ist die Befehlstaste, `⇧` die Umschalttaste, `↵` die Eingabetaste, `⌫` die Löschtaste, `Esc` liegt oben links. `⌘K` heißt: `⌘` halten und `K` drücken.

## A. Testversion öffnen (Mac)

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| A1 | Lade die Testversion und öffne sie so, wie es in `docs/testversionen.md`, Abschnitt 2, steht | Nach „Dennoch öffnen“ startet das Programm „Platform“ |
| A2 | Sieh dir das Fenster an | In der Mitte steht „No projects yet“, darunter die blaue Schaltfläche „Create project“. Oben steht ein Feld „Search or run a command“ |

## B. Projekt anlegen

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| B1 | Klicke auf „Create project“ | Ein kleines Fenster „Create project“ mit den Feldern „Name“ und „Description“. Darunter „Modules“ mit „Architecture (always on)“ und „Requirements“, beide angekreuzt |
| B2 | Tippe bei „Name“ `Tangara` und klicke unten rechts auf „Create project“ | Das Projekt öffnet sich. Links steht eine Liste mit „Projects“, „System“, „Engineering“ und „History“. In der Mitte ist die Zeichnung „System graph“ offen, darin ein großer Kasten „EL-001 Tangara“ mit dem Satz „Only the device so far“ |

## C. Teile in der Zeichnung anlegen

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| C1 | Klicke oben im großen Kasten auf „Tangara“ und drücke `⌘N` | Im großen Kasten erscheint ein kleiner Kasten, in dem du tippen kannst |
| C2 | Tippe `Mainboard` und drücke `↵` | Der Kasten heißt „Mainboard“ und trägt die Nummer „EL-002“. Rechts unter „Inspector“ stehen seine Angaben |
| C3 | Klicke auf „Mainboard“, drücke `⌘N`, tippe `ESP32 module`, drücke `↵` | „Mainboard“ ist jetzt ein Rahmen, darin liegt „ESP32 module“ |
| C4 | Klicke oben im Rahmen auf „Mainboard“, drücke `⌘N`, tippe `Audio DAC`, drücke `↵` | Beide Teile liegen im Mainboard. Oben rechts im Rahmen steht „2 elements“ |
| C5 | Klicke oben im großen Kasten auf „Tangara“, drücke `⌘N`, tippe `Headphone jack`, drücke `↵` | „Headphone jack“ liegt neben dem Mainboard, nicht darin |
| C6 | **Umhängen:** Ziehe „Headphone jack“ mit der Maus in den Rahmen „Mainboard“ und lass los | Beim Ziehen wird der Rahmen hervorgehoben. Danach liegt „Headphone jack“ darin, und dort steht „3 elements“ |
| C7 | **Verbinden:** Fahre mit der Maus auf „ESP32 module“. Ziehe von dem kleinen Quadrat am rechten Rand auf „Audio DAC“ und lass los | Ein kleines Menü „ESP32 module to Audio DAC“ mit „Runs on“, „Depends on“, „Relates to“ und „New interface“ |
| C8 | Klicke auf „New interface“, tippe `I2S audio`, drücke `↵` | Zwischen beiden Kästen ist eine Linie, darauf steht „I2S audio“ |
| C9 | Klicke oben auf „Arrange“ | Das Programm ordnet die Kästen neu. Oben steht „The new arrangement is not saved yet.“ mit „Revert“ und „Keep arrangement“. „I2S audio“ steht weiter auf der Linie |
| C10 | Klicke auf „Keep arrangement“ | Der Hinweis verschwindet, die neue Anordnung bleibt |
| C11 | Klicke auf den kleinen Pfeil links neben „EL-002 Main…“ (der Name ist jetzt gekürzt, weil der Rahmen schmal ist), danach noch einmal | Das Mainboard klappt zu einem einzelnen Kasten zusammen und wieder auf |

## D. Tabelle

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| D1 | Klicke links unter „System“ auf „Elements“ | Eine Tabelle mit allen Teilen, mit den Spalten „Key“, „Title“, „Label“ und weiteren |
| D2 | Klicke auf die letzte Zeile „New element“, tippe `Display`, drücke `↵`, dann `Esc` | „EL-006 Display“ steht in der Tabelle. Ganz unten steht neben „Review“ jetzt „1 warning“ |
| D3 | Klicke auf die Leiste „Review“ ganz unten | Sie klappt auf und zeigt „Display“ mit „Not placed in the structure yet.“: Das Teil gehört noch nirgends hin |
| D4 | Klicke noch einmal auf die Leiste „Review“. Klicke dann links auf „Structure“ | Der Aufbau als Baum. Unten steht „Not placed“, darunter „Display“ |
| D5 | Ziehe „Display“ auf die Zeile „Tangara“ | „Display“ steht jetzt unter „Tangara“, „Not placed“ ist weg. Unten steht „Nothing to review“ |
| D6 | **Sortieren:** Klicke links auf „Elements“ und dann auf den Spaltenkopf „Title“ | Die Zeilen stehen nach Namen von A bis Z, am Kopf ist ein Pfeil. Ein zweiter Klick dreht die Reihenfolge um |
| D7 | Klicke auf den Spaltenkopf „Key“ | Die Zeilen stehen wieder nach Nummer |
| D8 | **Filtern:** Klicke auf „Add filter“. Wähle bei „Field“ „Title“, bei „Condition“ „contains“, tippe bei „Value“ `audio`, klicke unten auf „Add filter“ | Nur „Audio DAC“ bleibt stehen. Oben steht eine Marke „Title contains audio“ |
| D9 | Klicke auf das Kreuz in dieser Marke | Alle Zeilen sind wieder da |
| D10 | **Spalten:** Klicke auf „Columns“, kreuze „Model“ an, drücke `Esc` | Rechts gibt es eine Spalte „Model“. Vielleicht musst du die Tabelle dafür seitlich schieben |
| D11 | **Funktion:** Klicke links auf „Functions“, dann auf die letzte Zeile „New function“, tippe `Play music`, drücke `↵`, dann `Esc` | „FN-001 Play music“ steht in der Tabelle. Eine Funktion sagt, was das Gerät tut, nicht, woraus es besteht |

## E. Angaben zu einem Teil (rechts, „Inspector“)

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| E1 | Klicke links auf „Elements“ und dann auf die Zeile „ESP32 module“ | Rechts stehen seine Angaben. Leere Felder sagen, was hineingehört, zum Beispiel „Add manufacturer“ |
| E2 | Klicke auf „Add manufacturer“, tippe `Espressif`, drücke `↵` | Dort steht „Espressif“ |
| E3 | Klicke auf „Add mass“, tippe `5`, drücke `↵` | Dort steht „5 g“ |
| E4 | Klicke auf „Add disciplines“, wähle „Electronics“, drücke `↵` | Dort steht das Etikett „Electronics“, auch in der Tabelle |
| E5 | **Gruppieren:** Klicke über der Tabelle auf „Group“ und wähle „Disciplines“ | Die Zeilen stehen in Gruppen, die erste heißt „Disciplines: Electronics“ |
| E6 | Klicke auf „Group“ und wähle „None“ | Die Gruppen sind weg |
| E7 | Klicke auf die Zeile „ESP32 module“, dann rechts unten auf „Notes“ und auf „Write a note“. Tippe `Check the antenna` und klicke auf „Add note“ | Die Notiz steht mit Datum und Uhrzeit unter „Notes“ |

## F. Anforderung anlegen und verknüpfen

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| F1 | Klicke links auf „Engineering“ und dann auf „Requirements“ | Eine leere Tabelle mit „No requirements yet“ |
| F2 | Klicke auf „New requirement“, tippe `Playback time of at least 20 hours`, drücke `↵`, dann `Esc` | Eine Zeile „REQ-001“ mit dem Zustand „Draft“ |
| F3 | Klicke auf diese Zeile. Klicke rechts bei „Status“ auf „Draft“ und wähle „Approved“ | Dort steht „Approved“ mit einem Haken |
| F4 | Klicke rechts auf „Links“, falls darunter nichts steht. Klicke dann neben „Satisfied by“ auf das Plus | Eine Liste mit Teilen und einem Suchfeld |
| F5 | Tippe `audio` und drücke `↵` | Unter „Satisfied by“ steht „EL-004 Audio DAC“: Dieses Teil erfüllt die Anforderung |

## G. Suchen und Befehle

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| G1 | Drücke `⌘K` und tippe `audio` | Eine Liste mit „Audio DAC“ und „I2S audio“. Das gesuchte Wort ist hervorgehoben |
| G2 | Drücke `↵` | „Audio DAC“ ist in der Tabelle ausgewählt, rechts stehen seine Angaben |
| G3 | Drücke `⌘K`, tippe `antenna`, drücke `↵` | Deine Notiz ist ausgewählt: Die Suche findet auch Notizen |
| G4 | **Befehl:** Drücke `⌘K` und tippe `structure`. Drücke dann `↵` | In der Liste steht unter „Commands“ der Eintrag „Structure“. Nach `↵` öffnet sich der Aufbau als Baum, ohne dass du links geklickt hast |

## H. Menü mit der rechten Maustaste

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| H1 | Klicke links auf „System“ und „Elements“. Klicke mit der rechten Maustaste auf „Mainboard“ | Ein Menü mit „Open“, „Link to“, „Show in graph“, „Rename“, „Copy key“ und „Delete“ |
| H2 | Klicke auf „Copy key“ | Unten rechts steht „Key copied.“. Fügst du mit `⌘V` in ein anderes Programm ein, steht dort `EL-002` |
| H3 | Noch einmal rechte Maustaste auf „Mainboard“, dann „Show in graph“ | Die Zeichnung öffnet sich, das Mainboard ist ausgewählt |

## I. Rückgängig machen und wiederholen

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| I1 | Klicke links auf „Elements“ und auf die Zeile „Display“. Klicke rechts auf den großen Namen „Display“, tippe `Screen`, drücke `↵` | Das Teil heißt überall „Screen“ |
| I2 | Drücke `⌘Z` | Es heißt wieder „Display“. Unten rechts steht „Undid: Rename element“ |
| I3 | Drücke `⇧⌘Z` | Es heißt wieder „Screen“. Unten rechts steht „Redid: Rename element“ |
| I4 | Drücke noch einmal `⌘Z` | Es heißt „Display“ |

## J. Löschen mit Vorschau

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| J1 | Klicke in der Tabelle auf die Zeile „Mainboard“ und drücke `⌫` | Eine Rückfrage „Delete “Mainboard”?“. Sie zählt auf, was mit verschwindet: „3 child elements“, die Verknüpfungen („links“) und „1 interface that would have fewer than two ends“. Darunter hast du die Wahl: „Delete the child elements too“ (schon gewählt) oder „Keep the child elements“; damit blieben die drei Teile und kämen direkt unter „Tangara“ |
| J2 | Klicke auf „Cancel“ | Nichts ist gelöscht |
| J3 | Drücke wieder `⌫`, lass „Delete the child elements too“ gewählt und klicke auf „Delete element“ | Nur „Tangara“ und „Display“ sind noch da. Unten rechts steht „Deleted “Mainboard” and 3 child elements.“ |
| J4 | Klicke in dieser Meldung auf „Undo“, oder drücke `⌘Z`, falls sie schon weg ist | Alles ist wieder da, mit den Nummern von vorher |

## K. Hell und Dunkel

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| K1 | Klicke oben in der Menüleiste des Mac auf „View“, dann „Theme“, dann „Dark“ | Das ganze Fenster ist dunkel, alles bleibt gut lesbar |
| K2 | Sieh dir die Zeichnung („System graph“) und eine Tabelle an | Auch dort ist alles gut zu erkennen |
| K3 | Wähle „View“, „Theme“, „System“ | Das Fenster richtet sich nach der Einstellung deines Mac |

## L. Neustart: ist alles noch da?

Das ist der wichtigste Teil.

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| L1 | Klicke auf „System graph“, ziehe „Display“ an eine Stelle, die du wiedererkennst, und mach ein Bildschirmfoto | – |
| L2 | Beende das Programm mit `⌘Q` | Es schließt sich, ohne zu fragen: Alles ist schon gespeichert |
| L3 | Starte das Programm neu | Die Liste „Projects“ mit „Tangara“, dem Zeitpunkt des letzten Öffnens und der Zahl der Objekte |
| L4 | Klicke doppelt auf „Tangara“ und dann links auf „System graph“ | Dieselbe Zeichnung wie auf deinem Foto: dieselben Kästen, „I2S audio“ auf der Linie, „Display“ an deiner Stelle |
| L5 | Sieh in „Elements“, „Functions“, „Requirements“ und unter „History“ in „Notes“ nach | Alle Teile mit ihren Angaben, die Funktion „Play music“, die Anforderung mit „Approved“, die Notiz |

## M. Ein Projekt aus der Liste entfernen

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| M1 | Klicke oben links auf „Tangara“ und dann auf „Close project“ | Die Liste „Projects“ |
| M2 | Klicke auf „Create project“, nenne das Projekt `Test` und lege es an | Das neue Projekt ist offen |
| M3 | Klicke oben links auf „Test“ und dann auf „Close project“ | In der Liste stehen „Test“ und „Tangara“ |
| M4 | Klicke auf die Zeile „Test“, rechts auf die drei Punkte und auf „Remove project“ | Eine Rückfrage „Remove “Test” from the list?“ mit zwei Möglichkeiten: „Remove from the list only“ und „Move the project files to the trash“ |
| M5 | Wähle „Move the project files to the trash“ und klicke auf „Remove project“ | „Test“ ist aus der Liste verschwunden. „Tangara“ steht noch da |

## N. Diagnosedatei

Diese Datei schickst du uns, wenn einmal etwas nicht geht.

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| N1 | Öffne „Tangara“. Klicke oben in der Menüleiste auf „Help“ und dann auf „Save diagnostics file“ | Ein kleines Fenster. Es sagt, dass die Datei nichts aus deinem Projekt enthält, solange du „Include the project content“ nicht ankreuzt |
| N2 | Kreuze nichts an, klicke auf „Save diagnostics file“ und wähle im Fenster deines Mac den Schreibtisch | Unten rechts steht „Diagnostics file saved.“. Auf dem Schreibtisch liegt die Datei |

## O. Am Windows-PC

Der PC hat seine eigenen Projekte; dein Projekt vom Mac ist dort noch nicht zu sehen. Der Abgleich zwischen beiden kommt mit einer späteren Stufe.

**Unterschiede zum Mac:** `Strg` statt `⌘`; auf dem Bildschirm steht dafür „Ctrl“. Statt `⌫` die Taste `Entf`; auf dem Bildschirm steht „Delete“. Das Menü öffnest du mit dem Knopf ganz links oben (drei Striche).

| Nr. | Das tust du | Das siehst du |
| --- | --- | --- |
| O1 | Öffne die Testversion nach `docs/testversionen.md`, Abschnitt 3 | Das Programm startet mit „No projects yet“ |
| O2 | Lege wie in B1 und B2 das Projekt `Tangara` an | Die Zeichnung mit „EL-001 Tangara“ |
| O3 | Wiederhole C1 bis C8, mit `Strg+N` statt `⌘N` | Dasselbe wie am Mac |
| O4 | Klicke links auf „Elements“, lege wie in D2 das Teil `Display` an und ziehe es wie in D4 und D5 unter „Tangara“ | „Nothing to review“ |
| O5 | Drücke `Strg+K`, tippe `audio`, drücke `Enter` | „Audio DAC“ ist ausgewählt |
| O6 | Klicke in „Elements“ auf „Mainboard“, drücke `Entf`, klicke auf „Delete element“ und drücke danach `Strg+Z` | Zuerst die Rückfrage, dann ist das Mainboard weg, dann ist alles wieder da |
| O7 | Klicke auf den Knopf ganz links oben, dann „View“, „Theme“, „Dark“; danach dasselbe mit „System“ | Dunkel, danach wieder wie dein Windows. Bitte achte darauf, ob Schrift und Linien am PC gut lesbar sind |
| O8 | Schließe das Fenster mit dem Kreuz, starte das Programm neu und klicke doppelt auf „Tangara“ | Alles ist noch da, auch in „System graph“ |
| O9 | Klicke oben links auf „Tangara“, dann „Close project“. Lege ein Projekt `Test` an, schließe es, klicke auf seine Zeile, auf die drei Punkte und auf „Remove project“ | Die zweite Möglichkeit heißt hier „Move the project files to the Recycle Bin“ |

## P. Bitte ansehen und entscheiden

Hier ist nichts kaputt. An diesen Stellen lässt das Design etwas offen, oder das Programm verhält sich so, dass du es kennen solltest. Zu P1 bis P5 brauchen wir eine Antwort. Bei P6 bis P13 genügt „passt“, oder du sagst, was dich stört.

| Nr. | Worum es geht | So siehst du es | Frage an dich |
| --- | --- | --- | --- |
| P1 | **Breite der Spalten.** Am Anfang sind alle Spalten gleich breit. Lange Namen sind deshalb gekürzt, und „Elements“ passt nicht ganz ins Fenster | Öffne „Elements“ und „Requirements“ | Soll es so bleiben, oder soll jede Spalte eine passende Anfangsbreite haben, der Name also mehr Platz? |
| P2 | **Ein Teil wieder herausnehmen.** Ein eingeordnetes Teil lässt sich in der Zeichnung wieder lösen: Ziehe es aus dem großen Kasten hinaus. In Tabelle und Baum geht es nur über „Link to“, „Part of“, „None“ | Rechte Maustaste auf „Display“, „Link to“, „Part of“, dann „None“ | Reicht dir das, oder möchtest du im Baum auch dorthin ziehen können? |
| P3 | **Punkt und Komma in Zahlen.** Beide gelten als Dezimalzeichen. `5.000` wird deshalb zu 5, nicht zu fünftausend | Tippe bei „Mass“ `5.000` | Ist das für dich in Ordnung, oder soll das Programm bei `5.000` nachfragen? |
| P4 | **Linien laufen hinter Kästen durch.** Sie weichen nicht aus. Bei vielen Teilen kann eine Linie hinter einem Kasten so aussehen, als verbinde sie zwei andere | In deinem kleinen Projekt kaum zu sehen; die leitende Sitzung zeigt dir ein Bild des vollen Beispielprojekts | Stört dich das so, dass wir es bald ändern sollen? |
| P5 | **Suche in langen Namen.** Steht das gesuchte Wort weit hinten in einem sehr langen Namen, ist der Name in der Trefferliste vorher abgeschnitten, und du siehst nichts Hervorgehobenes | Gib einem Teil einen Namen mit mehr als 60 Buchstaben und suche das letzte Wort | Sollen wir das ändern? |
| P6 | **Treffer in der Beschreibung.** Steht das Wort nur in der Beschreibung, zeigt die Liste hinter dem Namen einen Ausschnitt daraus, auch mit Zeichen wie `**` | Gib einem Teil eine Beschreibung und suche ein Wort daraus | Passt das? |
| P7 | **Abgeleitete Anforderung.** Das Programm legt „New requirement“ an und öffnet gleich den Namen zum Überschreiben | In „Requirements“ rechte Maustaste auf „REQ-001“, „Derive requirement“ | Passt das? |
| P8 | **Reihenfolge der Treffer.** Passende Befehle stehen über den gefundenen Teilen | Nach P7: `⌘K`, tippe `new` | Passt das? |
| P9 | **Neues von überall.** `⌘N`, „New requirement“ und „New note“ gehen überall und öffnen, wenn nötig, die passende Tabelle | Menü „File“, „New note“ | Passt das? |
| P10 | **„Delete“ im Menü der rechten Maustaste** steht immer ganz unten | Teil H | Passt das? |
| P11 | **Befehle aus Untermenüs** heißen in der Suche zum Beispiel „Theme: Dark“ | `⌘K`, tippe `dark` | Passt das? |
| P12 | **Auswahl mit „None“.** Kann man in einer Liste „None“ wählen, ist am Anfang nichts markiert. So nimmt ein schnelles `↵` nichts weg | Wie bei P2 | Passt das? |
| P13 | **Speichern gelingt doch noch.** Kann das Programm beim Beenden nicht speichern, fragt es „Close without saving?“. Gelingt das Speichern, während die Frage noch dasteht, verschwindet sie, und das Programm schließt sich von selbst, mit allem gespeichert | Lässt sich nicht einfach auslösen, nur zur Kenntnis | Passt das? |

Dazu bitte ein Satz zu jedem dieser Punkte:

1. **Geschwindigkeit am Mac:** Läuft die Zeichnung beim Verschieben und Zoomen flüssig?
2. **Windows:** Welche Fassung hat dein PC? (`Windows`-Taste, `Info` tippen, „PC-Infos“ öffnen, Zeile „Edition“.)
3. **Öffnen der Testversion:** Hat der Weg aus `docs/testversionen.md` so geklappt, und kam eine Meldung, die dort nicht steht?
