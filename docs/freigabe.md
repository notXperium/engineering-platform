# Freigabe: Was deine Zustimmung brauchte

Stand: 20.12.2026. **Der Nutzer hat Stufe 0 am 20.12.2026 vollständig freigegeben.** Diese Datei ist das Protokoll der Freigabe: was vorgelegt wurde und wie entschieden ist. Die Texte der Punkte stehen so da, wie sie vorgelegt wurden.

- **Teil 1:** 14 Punkte, die sich später nur schwer ändern lassen oder die du selbst entscheiden sollst. Wir gehen sie einzeln durch, das Wichtigste zuerst.
- **Teil 2:** 3 Fragen, die nur du beantworten kannst.
- **Teil 3:** 39 Dinge, die sich leicht ändern lassen. Ich habe sie vorläufig entschieden und lege sie dir gesammelt vor.
- **Teil 4:** Was nach deinem Ja geschieht.

Zu jedem Punkt in Teil 1 steht: worum es geht, welche Möglichkeiten es gibt, meine Empfehlung und was davon abhängt. Sagst du Nein, ändere ich die betroffenen Entwürfe.

## Stand der Freigabe

| Teil | Stand am 20.12.2026 |
| --- | --- |
| Teil 1, Punkte 1 bis 9 und 11 bis 14 | **Zugestimmt**, jeweils Möglichkeit A |
| Teil 1, Punkt 10 | **Zugestimmt, Möglichkeit C:** Das Repository bleibt privat, Kosten über dem Freibetrag sind in Ordnung, der Mac geht vor |
| Teil 2, F1 | **Beantwortet:** Der Mac hat einen M3-Chip, also einen Apple-Chip. Die Windows-Version ist nicht genannt |
| Teil 2, F2 | **Beantwortet:** Bei GitHub ist kein Zahlungsmittel hinterlegt. Der Nutzer hinterlegt es schnell, wenn es nötig wird |
| Teil 2, F3 | **Beantwortet:** Nein, die Probe-Testversion wird jetzt nicht ausprobiert |
| Teil 3, L1 bis L39 | **Zugestimmt** als Ganzes |
| Teil 4 | **Zugestimmt:** Zusammenführen in den Hauptzweig und Eintragen ins Konzept-Dokument |

Was aus den Antworten zu Teil 2 folgt:

- **F1:** Testversionen für den Mac werden nur noch für den Apple-Chip gebaut. Die Fassung für Intel-Macs entfällt; sie lässt sich mit einer Zeile wieder einschalten. Tests auf dem Mac laufen auf Rechnern mit Apple-Chip. Für Windows bleibt die Annahme: übliche PCs mit 64 Bit.
- **F2:** Solange kein Zahlungsmittel hinterlegt ist, halten die automatischen Läufe an, sobald der Freibetrag von 12 US-Dollar im Monat verbraucht ist. Es kostet dann nichts. Die leitende Sitzung meldet sich, wenn drei Viertel verbraucht sind; dann entscheidet der Nutzer, ob er das Zahlungsmittel hinterlegt. Die Schritte stehen in `docs/testversionen.md`, Abschnitt 6.
- **F3:** Das Öffnen einer Testversion am echten Mac wird mit der ersten Testversion von v0.1a geprüft. Bis dahin ist dieser eine Schritt unbestätigt.

--- | --- |
| Teil 1, Punkte 1 bis 9 und 11 bis 14 | **Zugestimmt**, jeweils Möglichkeit A |
| Teil 1, Punkt 10 | **Zugestimmt, Möglichkeit C:** Das Repository bleibt privat, und bei GitHub wird ein Zahlungsmittel hinterlegt |
| Teil 2, Fragen F1 bis F3 | Offen. F2 hat sich durch Punkt 10 geändert |
| Teil 3, L1 bis L39 | Offen. L39 ist neu und folgt aus Punkt 10 |

Solange Teil 2 und Teil 3 offen sind, bleibt der Zweig `stufe-0` ein Entwurf: nichts wird in den Hauptzweig zusammengeführt, und am Konzept-Dokument ändert sich nichts.

---

## Teil 1: Schwer umkehrbar oder deine Entscheidung

### Punkt 1: Das Dateiformat, Version 1

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Wie deine Projekte auf der Platte und bei GitHub gespeichert werden. Alles Weitere baut darauf auf. Eine spätere Änderung ist möglich, braucht dann aber jedes Mal eine Umrechnung aller bestehenden Projekte.

**Was der Entwurf festlegt:**

- Wenige Textdateien im versteckten Ordner, eine je Art von Objekt, eine Zeile je Objekt. Das hast du so entschieden (Entscheidung 2).
- Jedes Objekt hat eine unveränderliche Kennung aus 26 Zeichen. Alle Verweise nutzen sie. Kürzel wie REQ-012 sind nur für die Anzeige.
- Legen zwei Rechner ohne Verbindung dasselbe Kürzel an, bekommt beim Abgleich das jüngere Objekt die nächste freie Nummer.
- Gelöschtes verschwindet aus der Datei. Es bleibt im Verlauf und lässt sich von dort zurückholen.
- Alle Bezeichner in den Dateien sind englisch.
- Jede Datei wird immer in genau derselben Form geschrieben. So bleiben Unterschiede zwischen zwei Ständen klein.
- Angaben, die eine Version der Anwendung nicht kennt, bleiben erhalten und gehen nicht verloren.
- Öffnet eine ältere Anwendung ein Projekt, das eine neuere gespeichert hat, ändert sie nichts und bittet um ein Update.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: So freigeben (Empfehlung) | Am Beispielprojekt geprüft: 60 Objekte und 110 Verknüpfungen passen ohne Verrenkung | – |
| B: Gelöschtes bleibt als Vermerk in der Datei | Löschen ist beim Abgleich noch einfacher zu erkennen | Die Dateien füllen sich dauerhaft mit Gelöschtem. Für das Erkennen nicht nötig |
| C: Kürzel mit Rechner-Zusatz, etwa REQ-A-012 | Nie doppelte Kürzel | Unschöne Kürzel, obwohl der Fall selten ist |

**Hängt davon ab:** alles. Nachlesen: `docs/architecture/01-datenschema.md`.

### Punkt 2: Verknüpfungen in einer eigenen Datei

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Im Konzept standen die Verknüpfungen eines Objekts in dessen eigener Zeile. Der Entwurf legt alle Verknüpfungen in eine eigene Datei, jede mit eigener Kennung.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Eigene Datei (Empfehlung) | Der Abgleich zweier Rechner behandelt eine Verknüpfung wie ein Objekt, ohne Sonderfall. Eine Bestätigung „geprüft“ ändert nur die Verknüpfung, nicht das Objekt. Der Verlauf eines Objekts zeigt auch, wer auf es verweist | Eine Datei mehr. Wer nur die Datei der Elemente liest, sieht den Aufbau nicht |
| B: In der Zeile des Objekts, wie im Konzept | Objekt und seine Verknüpfungen stehen beisammen | Der Abgleich braucht Sonderlogik für Listen in Listen. Jede neue Verknüpfung ändert die Zeile des Objekts |

**Hängt davon ab:** Dateiformat, Abgleich (v0.1c), Prüfmarkierungen (v0.2). Nachlesen: `01-datenschema.md`, Abschnitt 2.

### Punkt 3: Eine Schnittstelle darf mehr als zwei Enden haben

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Das Konzept sprach von zwei Enden je Schnittstelle. Du wolltest das am Beispielprojekt prüfen lassen. Ergebnis: Fünf von 13 Schnittstellen haben mehr als zwei Enden, zum Beispiel ein Datenbus mit vier Teilnehmern und eine Stromschiene mit sechs.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Beliebig viele Enden (Empfehlung) | Ein Bus ist eine Schnittstelle. Im Graph ein kleiner Knotenpunkt mit einer Linie je Teilnehmer | Der Graph braucht eine zweite Darstellung neben der einfachen Linie |
| B: Genau zwei Enden | Einfachste Darstellung | Ein Bus mit sechs Teilnehmern wären fünf bis fünfzehn einzelne Verbindungen, die du von Hand gleich halten müsstest |

**Hängt davon ab:** Datenmodell, Systemgraph. Nachlesen: `docs/handmodell/README.md`, Befund 1.

### Punkt 4: Der Abgleich zweier Rechner führt von selbst zusammen, wenn sich nichts überschneidet

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Du hast entschieden: Bei einem Konflikt wählst du in v0.1c für das ganze Projekt den Stand eines Rechners (Entscheidung 29). Offen war, ob schon jede beidseitige Änderung als Konflikt zählt.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Die Anwendung führt zusammen, solange sich nichts überschneidet. Nur echte Überschneidungen sind ein Konflikt (Empfehlung) | Hast du am Mac eine Anforderung geändert und am PC ein Element, passiert einfach das Richtige | Die Funktion dafür muss schon in v0.1c fertig sein. Sie wird für v0.4 ohnehin gebraucht |
| B: Jede beidseitige Änderung hält an | v0.1c wird etwas kleiner | Schon ein Rechner, der einmal ohne Verbindung war, führt zur Wahl „dieser oder der andere Stand“, und du verlierst die Arbeit einer Seite |

Ein Versuch hat gezeigt, dass das Zusammenführen technisch geht und schnell genug ist (`docs/spikes/02-synchronisation.md`).

**Hängt davon ab:** Umfang von v0.1c. Nachlesen: `docs/architecture/08-klaerungen.md`, Punkt 16.

### Punkt 5: „Zu prüfen“ wird berechnet, nicht gespeichert

**Entschieden am 20.12.2026: A**, mit dem Zusatz des Nutzers: „wenn ich nicht selber irgendwas machen muss“. Das ist so: Die Anwendung rechnet die Markierung selbst. Vom Nutzer kommt nur die Bestätigung per Klick, wie im Konzept schon vorgesehen.

**Worum es geht:** Ändert sich ein Element, sollen seine Verknüpfungen als „zu prüfen“ gelten, bis du sie bestätigst. Im Konzept stand, die Markierung werde beim Sichern gesetzt. Der Entwurf speichert stattdessen, welchen Stand du zuletzt bestätigt hast, und rechnet die Markierung daraus aus. Für dich sieht beides gleich aus.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Gespeichert wird der bestätigte Stand, die Markierung wird berechnet (Empfehlung) | Beim Abgleich zweier Rechner stimmt es von selbst: Hat der eine geändert und der andere zur selben Zeit bestätigt, ist die Verknüpfung danach zu Recht wieder „zu prüfen“ | Etwas mehr Rechnen beim Öffnen |
| B: Die Markierung selbst wird gespeichert | Einfacher zu verstehen | Nach jedem Abgleich müsste neu gerechnet werden, was markiert ist. Das ist eine Quelle für Fehler |

Zwei Folgen von A, die du kennen solltest:

- Machst du eine Änderung wieder rückgängig, verschwindet die Markierung von selbst, ohne Bestätigung. Im Konzept stand, sie verschwinde nur durch eine Bestätigung. Hier gibt es dann aber nichts mehr zu prüfen.
- Eine Bestätigung kann für alle Varianten gelten oder nur für eine. So kannst du eine Änderung für eine Variante abhaken und für eine andere offen lassen.

**Hängt davon ab:** v0.2. In v0.1a wird dazu noch nichts gespeichert. Nachlesen: `01-datenschema.md`, Abschnitt 11.2.

### Punkt 6: Der Aufbau des Codes

**Entschieden am 20.12.2026: A.**

**Worum es geht:** In welche Teile der Code zerfällt und welcher Teil welchen benutzen darf. Dir ist wichtig, dass die Architektur beim Bau eingehalten wird. Dafür sorgt dieser Aufbau zusammen mit einer automatischen Prüfung: Ein verbotener Zugriff lässt den Bau scheitern.

**Was der Entwurf festlegt:**

- Der Fachkern kennt weder Oberfläche noch Dateien. Er lässt sich vollständig ohne Fenster testen.
- Der Fachkern läuft in einem eigenen Hintergrundprozess. Die Oberfläche hält eine Kopie des Modells und bekommt jede Änderung gemeldet.
- Jedes Modul hat eine Seite für den Kern und eine Seite für die Oberfläche. Module benutzen einander nie direkt.
- Gegenüber dem Vorschlag im Konzept kommen vier Pakete dazu: für die Nachrichten zwischen Oberfläche und Kern, für den Dienst im Hintergrund, für alle Texte und für Testhilfen.

**Möglichkeiten:** A: So freigeben (Empfehlung). B: Du nennst mir Bedenken, und ich passe den Aufbau an. Eine grundsätzlich andere Aufteilung sehe ich nicht, die deine verbindlichen Regeln ebenso erfüllt.

**Hängt davon ab:** jedes Arbeitspaket. Nachlesen: `docs/architecture/04-code-aufbau.md`.

### Punkt 7: Welche Dateien als „große Dateien“ laufen

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Du hast entschieden, dass große Binärdateien über Git LFS laufen (Entscheidung 3). Was einmal ohne LFS gesichert wurde, lässt sich später nicht mehr herausnehmen, ohne den Verlauf umzuschreiben. Es muss also von Anfang an stimmen.

**Vorschlag:** Eine feste Liste bekannter Dateitypen (CAD, STL, 3MF, PDF, Bilder). Dazu eine Regel für Unbekanntes: Nimmst du eine Datei mit unbekannter Endung auf, die binär oder größer als 1 MB ist, behandelt die Anwendung diese Endung ab dann ebenfalls als große Datei.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Feste Liste plus Regel für Unbekanntes (Empfehlung) | Es landet nie versehentlich eine große Datei im normalen Verlauf | Ab und zu läuft eine kleine Binärdatei über LFS |
| B: Nur die feste Liste | Vorhersehbar | Eine Datei mit unbekannter Endung bläht das Projekt dauerhaft auf |

**Hängt davon ab:** v0.1c. Nachlesen: `docs/architecture/06-speicher.md`, Abschnitt 9.

### Punkt 8: Bis v0.1c Sicherungskopien statt Verlauf

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Der Verlauf mit GitHub kommt in v0.1c. Offen war, wie die Anwendung in v0.1a und v0.1b vor Datenverlust schützt.

**Möglichkeiten:**

| | Vorteil | Nachteil |
| --- | --- | --- |
| A: Sicherungskopien des Modells, vor jeder Umrechnung und einmal am Tag (Empfehlung) | v0.1a bleibt beim Datenmodell. Später muss kein Verlauf umgeschrieben werden | Bis v0.1c gibt es keinen Verlauf zum Zurückblättern |
| B: Schon in v0.1a ein Verlauf auf dem Rechner, noch ohne GitHub | Verlauf von Anfang an | v0.1a wird deutlich größer |

Du nutzt die Anwendung in dieser Zeit noch nicht ernsthaft. Dass der Verlauf auf Mac und Windows technisch funktioniert, zeigt der Versuch 2 schon jetzt.

**Hängt davon ab:** Umfang von v0.1a und v0.1b. Nachlesen: `08-klaerungen.md`, Punkt 6.

### Punkt 9: Die Vorlage für das Beispielprojekt

**Entschieden am 20.12.2026: A (Tangara).** Frage des Nutzers dazu: welche Module das Beispielprojekt benutzt. Antwort in `docs/handmodell/README.md`, Abschnitt „Welche Module das Beispielprojekt benutzt“.

**Worum es geht:** Du hast kein eigenes Hardware-Projekt. Ein Agent hat zwölf öffentlich dokumentierte Projekte gesichtet.

**Möglichkeiten:**

| | Was es ist | Für uns | Gegen |
| --- | --- | --- | --- |
| A: **Tangara** (Empfehlung) | Tragbarer Musikplayer mit Bedienrad, Display, Akku und zwei Platinen | Schaltplan, Gehäuse und Software liegen als Quelldateien unter freien Lizenzen vor. Passende Größe. Ein Datenbus mit vielen Teilnehmern, zwei Programme auf zwei Controllern, echte Varianten | Kein „Cyberdeck“. Strenge Lizenz, falls wir Dateien weitergeben |
| B: **Beepy** | Kleiner Handcomputer mit Raspberry Pi, Display und Tastatur | Dem Cyberdeck am nächsten | Ruht seit 2023, keine Stückliste, Software liegt bei Dritten |
| C: **The Open Book** | E-Book-Leser | Freie Lizenzen | Gehäuse nur als eine Datei, kaum technische Daten |

Tangara ist vorläufig modelliert: 60 Objekte und 110 Verknüpfungen. Das Konzept nannte 30 bis 40 Objekte; mit weniger hätte die Vorlage ihre Busse und Varianten nicht gezeigt. Ein kleinerer Ausschnitt ist möglich, wenn du das willst.

**Hängt davon ab:** Tests und Abnahme jeder Stufe. Nachlesen: `docs/handmodell/README.md`.

### Punkt 10: Wie du Testversionen bekommst, und was die Läufe bei GitHub kosten dürfen

**Entschieden am 20.12.2026: C.** Begründung des Nutzers: Die Anwendung wird vor allem auf dem Mac genutzt und muss deshalb dort getestet werden. Der Quellcode soll nicht öffentlich sein. Rund 0,35 US-Dollar für jede Testversion über dem Freibetrag sind in Ordnung.

Was daraus folgt:

1. Das Repository bleibt privat.
2. Der Mac geht vor: Tests auf dem Mac werden nicht eingespart (`05-teststrategie.md`, Abschnitt 7).
3. Du kannst jederzeit eine Testversion verlangen, nicht nur am Ende einer Stufe.
4. Zu tun für dich, sobald es nötig wird (deine Antwort auf F2): bei GitHub ein Zahlungsmittel hinterlegen und eine Ausgabengrenze setzen. Die Schritte stehen in `docs/testversionen.md`, Abschnitt 6. Das kann nur der Inhaber des Kontos. Bis dahin halten die Läufe an, wenn der Freibetrag verbraucht ist.
5. Eine Sache zur Rechnung: Die 12 US-Dollar teilen sich Testversionen und automatische Tests. 34 Testversionen im Monat sind es nur, wenn sonst nichts läuft. In einem Monat, in dem viel gebaut wird, verbrauchen die Tests einen guten Teil davon. Was dann darüber hinaus anfällt, ist geschätzt und nicht gemessen: zwischen nichts und rund 15 US-Dollar im Monat. Die Ausgabengrenze aus Schritt 4 deckelt das sicher.

**Worum es geht:** Am Ende jeder Stufe wird die Anwendung bei GitHub gebaut. Du lädst sie von der Seite „Releases“ deines Repositorys und bestätigst beim ersten Öffnen einmal eine Warnung. Das wurde mit einer Probe-Anwendung durchlaufen und funktioniert.

Offen ist eine Frage: Im privaten Repository sind automatische Läufe bei GitHub begrenzt, auf 12 US-Dollar Guthaben im Monat. Ein Bau der Testversion kostet davon rund 0,35 US-Dollar. Tests auf dem Mac sind teuer.

**Möglichkeiten:**

| | Folge |
| --- | --- |
| A: Das Repository bleibt privat, und es wird sparsam getestet: Linux bei jedem Schritt, Mac und Windows nur beim Zusammenführen (Empfehlung) | Kostenlos. Ein Fehler, der nur auf dem Mac auftritt, fällt etwas später auf |
| B: Das Repository wird öffentlich | Alle Läufe sind kostenlos und unbegrenzt. Jeder kann den Quellcode lesen |
| C: Du hinterlegst bei GitHub ein Zahlungsmittel | Unbegrenzt. Kostet je nach Verbrauch, bei viel Arbeit einige Dollar im Monat |

**Hängt davon ab:** Teststrategie, Ablauf jeder Stufe. Nachlesen: `docs/testversionen.md`.

### Punkt 11: Die Anmeldung bei GitHub braucht einmal fünf Minuten von dir

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Ab v0.1c meldet sich die Anwendung mit einem Code bei GitHub an. Das setzt voraus, dass bei GitHub einmal eine „App“ eingetragen ist. Das kann nur der Inhaber eines GitHub-Kontos tun.

**Möglichkeiten:**

| | Folge |
| --- | --- |
| A: Du trägst vor Beginn von v0.1c einmal eine sogenannte OAuth-App in deinem GitHub-Konto ein. Die leitende Sitzung führt dich Schritt für Schritt, es sind etwa fünf Minuten (Empfehlung) | Danach meldest du dich in der Anwendung mit einem Code an, fertig |
| B: Du erzeugst bei GitHub von Hand einen Zugangsschlüssel und fügst ihn in die Anwendung ein | Keine Eintragung nötig. Rund 13 Klicks, die Rechte müssen genau stimmen, und der Schlüssel läuft ab |

**Hängt davon ab:** v0.1c. Jetzt ist nichts zu tun. Nachlesen: `08-klaerungen.md`, Punkt 9.

### Punkt 12: Die Kette „geändert → zu prüfen“ bei Funktionen

**Entschieden am 20.12.2026: A**, mit dem Zusatz des Nutzers: „soll nur geprüft werden müssen, wenn es was zu prüfen gibt“. Das ist der Grundsatz hinter A und hinter Punkt 5 und gilt als Regel für alle weiteren Entwürfe zur Prüfmarkierung.

**Worum es geht:** Du hast entschieden: Ändert sich ein Element, springen die Anforderungen, die es erfüllt, auf „zu prüfen“, und ihre Tests gelten als veraltet (Entscheidung 27). Offen war, ob das auch gilt, wenn eine Funktion die Anforderung erfüllt.

**Möglichkeiten:**

| | Folge |
| --- | --- |
| A: Ja, aber nur für das, was die Anforderung direkt erfüllt. Ändert sich die Funktion, springt die Anforderung auf „zu prüfen“. Ein Element, das nur über die Funktion mit der Anforderung verbunden ist, löst nichts aus (Empfehlung) | „Erfüllt“ bedeutet überall dasselbe. Es wird nicht mehr markiert als nötig |
| B: Auch das Element hinter der Funktion löst die Kette aus | Nichts wird übersehen. Es wird deutlich mehr markiert, und Markierungen werden dann leicht ignoriert |

**Hängt davon ab:** v0.2. Nachlesen: `08-klaerungen.md`, Punkt 20.

### Punkt 13: Summen, wenn ein Subsystem einen eigenen Wert hat

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Trägst du bei einem Subsystem ein Gewicht ein und bei seinen Teilen auch, muss klar sein, wie gezählt wird.

**Möglichkeiten:**

| | Folge |
| --- | --- |
| A: Der Wert am Subsystem ist sein Eigenanteil und kommt zu den Teilen dazu. Willst du früh einen Schätzwert für das Ganze eintragen, kennzeichnest du ihn als „Gesamtwert“; dann zählen die Teile nicht mit, und die Anwendung zeigt zum Vergleich ihre Summe (Empfehlung) | Beide Fälle gehen, und nichts wird doppelt gezählt |
| B: Der Wert am Subsystem ersetzt immer die Summe der Teile | Einfach. Ein Eigenanteil, etwa Kabel und Schrauben, lässt sich dann nicht eintragen |
| C: Der Wert am Subsystem kommt immer dazu | Einfach. Ein früher Schätzwert würde später doppelt zählen |

Mehrere gleiche Teile: ein Element mit Menge.

**Hängt davon ab:** v0.3. Nachlesen: `08-klaerungen.md`, Punkt 21.

### Punkt 14: Zielwerte der drei Versuche

**Entschieden am 20.12.2026: A.**

**Worum es geht:** Du hast mich gebeten, Messgröße und Zielwert der drei Versuche selbst vorzuschlagen und zu messen. Die Zielwerte gelten später als Grenzen in den automatischen Tests.

| Versuch | Zielwert | Gemessen |
| --- | --- | --- |
| 1 Graph-Editor | 500 sichtbare Kästen bei mindestens 30 Bildern je Sekunde; 150 Kästen bei mindestens 50 | Erreicht auf Linux, Windows und dem Mac mit Apple-Chip. Der Wert für 150 Kästen wird in einem großen Projekt nur gehalten, wenn Linien an zugeklappten Subsystemen zusammengefasst werden (siehe L36); das ist nachgemessen. Auf dem Intel-Mac von GitHub ist nichts davon messbar, weil dessen Bildschirm nur 30 Bilder je Sekunde zeigt. Die Rechner von GitHub haben keine Grafikkarte; auf deinen Rechnern ist eher mehr zu erwarten |
| 2 Abgleich mit großen Dateien | Alle Abläufe bestehen auf Mac, Windows und Linux, kein Inhalt geht verloren, nie wird etwas Ungefragtes geladen. Zusammenführen unter 0,2 Sekunden | Erreicht: 16 von 16 Abläufen auf allen drei Systemen. Zusammenführen in rund 0,1 Sekunden |
| 3 Umbenannte Dateien | Keine falsche automatische Zuordnung; Abgleich beim Start höchstens 1 Sekunde, wenn nichts geändert ist | Erreicht auf allen Systemen. Ein seltener Sonderfall ist offen |

**Möglichkeiten:** A: Zielwerte so übernehmen (Empfehlung). B: Du nennst strengere oder lockerere Werte.

**Hängt davon ab:** Teststrategie, Arbeitspakete Systemgraph (v0.1a), Dateien (v0.1b), Abgleich (v0.1c). Nachlesen: `docs/spikes/`.

---

## Teil 2: Fragen, die nur du beantworten kannst

| Nr. | Frage | Wofür | Meine Annahme bis dahin |
| --- | --- | --- | --- |
| F1 | Hat dein Mac einen Apple-Chip oder einen Intel-Prozessor? Welches Windows hat dein PC? | Welche Testversion du lädst und worauf die Tests zielen. Du hast gesagt, dass du vor allem den Mac nutzt; der Chip ist noch offen | Beides wird gebaut: Mac mit Apple-Chip und mit Intel, Windows für übliche PCs |
| F2 | Geändert durch deine Wahl bei Punkt 10: Auf welchen Betrag im Monat soll die Ausgabengrenze bei GitHub stehen? | Du hinterlegst das Zahlungsmittel und setzt die Grenze selbst, ich kann das nicht. Die Grenze schützt davor, dass ein Fehler in einem automatischen Lauf Geld kostet | Vorschlag: 15 US-Dollar im Monat, mit der Einstellung, dass die Läufe bei Erreichen der Grenze anhalten. Bis das Zahlungsmittel hinterlegt ist, halten die Läufe einfach an, sobald der Freibetrag verbraucht ist; es kostet dann nichts |
| F3 | Magst du die Probe-Testversion jetzt an Mac und PC ausprobieren? | Das Öffnen am echten Rechner ist das Einzige, was ich am Weg zu den Testversionen nicht prüfen konnte | Wenn nicht jetzt, dann mit der ersten Testversion von v0.1a |

---

## Teil 3: Leicht umkehrbar, vorläufig entschieden

Diese Punkte lassen sich später ohne großen Aufwand ändern. Ich lege sie dir gesammelt vor. Ein Ja zum ganzen Teil genügt; nenne mir, was du anders willst.

### Datenmodell

| Nr. | Vorläufig entschieden | Nachlesen |
| --- | --- | --- |
| L1 | Elemente, Funktionen und Schnittstellen haben keinen eigenen Bearbeitungsstatus. Beim Element übernimmt das die Phase. Anforderungen haben „Entwurf“ und „freigegeben“ | `01-datenschema.md`, Abschnitt 7 |
| L2 | Statuslisten für spätere Typen als Vorschlag, etwa Aufgabe: offen, in Arbeit, erledigt | `01-datenschema.md`, Abschnitt 11.1 |
| L3 | Fachgebiete eines Elements: Elektronik, Mechanik, Software. Erweiterbar | `01-datenschema.md`, Abschnitt 7.1 |
| L4 | Mehrere gleiche Elemente: ein Element mit Menge | `01-datenschema.md`, Abschnitt 8.1 |
| L5 | Welche Felder als „wirkungsrelevant“ gelten, also eine Prüfung auslösen. Vorschlag je Typ, wird in v0.2 am Beispielprojekt geprüft | `01-datenschema.md`, Abschnitt 11.2 |
| L6 | Eigene Kenngrößen bekommen die Angabe „wird addiert“ oder „wird nicht addiert“ | `08-klaerungen.md`, Punkt 18 |
| L7 | Ein Testlauf nennt, für welche Varianten sein Ergebnis gilt. Vorgabe ist die gerade gewählte Variante | `08-klaerungen.md`, Punkt 19 |
| L8 | Die Variante als Typ gehört zum Kern, ihre Bedienung kommt wie geplant in v0.4 | `01-datenschema.md`, Abschnitt 7 |

### Bedienung und Verhalten

| Nr. | Vorläufig entschieden | Nachlesen |
| --- | --- | --- |
| L9 | Umfang von v0.1a: vier Bereiche in der Navigation, fünf Tabellen, Systemgraph noch ohne Zustandsfarben. Die zwei Varianten des Beispielprojekts lassen sich in v0.1a noch nicht über die Oberfläche anlegen, weil du die Bedienung der Varianten für v0.4 festgelegt hast; sie werden bis dahin nur automatisch geprüft | `docs/plan/v0.1a.md`, Abschnitt 2 |
| L10 | Bis v0.1c zeigt die Startseite eine einfache Liste der Projekte auf dem Rechner | `docs/plan/v0.1a.md` |
| L11 | Undo merkt sich höchstens 200 Schritte und gilt für die laufende Sitzung | `02-befehle.md`, Abschnitt 6 |
| L12 | Die Anwendung benennt ein KiCad-Projekt nie selbst um. Das geschieht in KiCad, die Anwendung erkennt es danach wieder | `08-klaerungen.md`, Punkt 13 |
| L13 | Was die Anbindung je Programm über die Vorschau hinaus leistet | `03-module.md`, Abschnitt 6 |
| L14 | Ist Requirements ausgeblendet, fehlt bei Verification nur die Übersichtstabelle. Tests an Elementen bleiben nutzbar | `03-module.md`, Abschnitt 5 |
| L15 | Die Anwendung kann später mehrere Projekte und Fenster zugleich öffnen. v0.1a baut ein Fenster mit einem Projekt | `08-klaerungen.md`, Punkt 30 |
| L16 | Einen ganzen Ordner aufnehmen: Vorschau mit Gesamtgröße, dann alles in einem Schritt | `08-klaerungen.md`, Punkt 31 |
| L17 | Ein Menüpunkt „Diagnosedatei speichern“, damit du einer Sitzung einen Fehler übergeben kannst | `04-code-aufbau.md`, Abschnitt 8 |
| L36 | Systemgraph: Ist ein Subsystem zugeklappt, zeichnet der Graph die Linien zu seinem Inhalt nicht einzeln. Er zeichnet eine Linie zwischen den zwei Kästen, die nebeneinander im selben übergeordneten Kasten sitzen, mit einer Zahl. Beispiel: eine Linie zwischen „Antrieb“ und „Steuerung“ statt vieler Linien zwischen ihren Teilen. Welche Teile genau verbunden sind, zeigt ein Klick oder das Aufklappen. Ohne diese Regel ist ein großes Projekt unlesbar und träge; mit ihr ist es flüssig. Beides ist gemessen | `docs/spikes/01-graph-editor.md` |
| L37 | Systemgraph: Die Ansicht verschiebst du mit mittlerer Maustaste, Leertaste plus Ziehen oder Scrollen. Ein Subsystem ziehst du an seiner Kopfzeile | `docs/spikes/01-graph-editor.md` |
| L38 | Systemgraph: Die automatische Anordnung ordnet nur, was gerade sichtbar ist, und bricht nach einigen Sekunden mit einer Meldung ab, statt das Fenster anzuhalten | `docs/plan/v0.1a.md`, AP10 |
| L39 | Umgang mit dem Geld bei GitHub nach deiner Wahl bei Punkt 10: Jeder automatische Lauf hat eine Zeitgrenze. Ein neuer Lauf bricht den alten desselben Zweigs ab. Am Ende jeder Stufe steht in `docs/STATUS.md`, wie viel die Läufe gekostet haben, gerechnet aus den Laufzeiten. Ist der Freibetrag zu drei Vierteln verbraucht, sagt dir die leitende Sitzung Bescheid | `05-teststrategie.md`, Abschnitt 7 |

### Sichern und Abgleich (ab v0.1c)

| Nr. | Vorläufig entschieden | Nachlesen |
| --- | --- | --- |
| L18 | Automatisches Sichern nach 5 Minuten ohne Änderung | `08-klaerungen.md`, Punkt 32 |
| L19 | Ist eine große Datei geändert, deren letzte gesicherte Fassung jünger als eine Stunde ist, wartet das automatische Sichern so lange. Beim Schließen und beim Sichern von Hand wird immer alles gesichert. So füllt eine oft gespeicherte CAD-Datei nicht den Speicher bei GitHub | `08-klaerungen.md`, Punkt 7 |
| L20 | Warnung zum Speicher bei GitHub bei 70 % und 90 % | `08-klaerungen.md`, Punkt 32 |
| L21 | Hilfs- und Sperrdateien anderer Programme werden nie gesichert. Eine Datei, die gerade geschrieben wird, wartet | `06-speicher.md`, Abschnitt 8 |
| L22 | Sichern von Code in Software-Repositorys: Die Anwendung hält fest und lädt hoch, wechselt nie den Zweig und überlässt Konflikte im Code dir oder dem Editor | `08-klaerungen.md`, Punkt 17 |
| L23 | Portfolio: Für nicht geladene Projekte holt die Anwendung nur den kleinen Ordner mit dem Modell | `08-klaerungen.md`, Punkt 28 |
| L24 | „Archivieren“ heißt: Das Repository wird bei GitHub schreibgeschützt, umkehrbar, und vom Rechner entfernt | `08-klaerungen.md`, Punkt 32 |
| L25 | Ein Meilenstein gilt als erreicht, wenn du ihn so setzt. Die Anwendung schlägt es nur vor | `08-klaerungen.md`, Punkt 32 |
| L26 | Inhalt eines Berichts | `08-klaerungen.md`, Punkt 32 |
| L27 | Die Arbeitskopie liegt im Datenverzeichnis der Anwendung, unter Windows im lokalen Teil, mit kurzen Ordnernamen | `06-speicher.md`, Abschnitt 1 |

### Technik

| Nr. | Vorläufig entschieden | Nachlesen |
| --- | --- | --- |
| L28 | Alle vorgeschlagenen Bausteine bleiben. Die Vorschau für STEP-Dateien und das Excel-Format werden erst in v0.5 gewählt, weil die vorgeschlagenen Pakete dafür schlecht gepflegt sind | `07-pakete.md` |
| L29 | Prüfsumme der Dateien: SHA-256 | `docs/spikes/03-umbenannte-dateien.md` |
| L30 | Alle Texte der Oberfläche liegen in einem eigenen Paket, mit einer kleinen eigenen Textfunktion statt einer Bibliothek | `07-pakete.md`, Abschnitt 5 |
| L31 | Zeitgrenzen für die automatischen Tests, etwa Projekt mit 5.000 Objekten in 1 Sekunde laden | `05-teststrategie.md`, Abschnitt 6 |
| L32 | Zwölf Arbeitspakete für v0.1a mit ihren Abnahmepunkten | `docs/plan/v0.1a.md` |
| L33 | Regeln für alle künftigen Sitzungen | `CLAUDE.md` |
| L34 | KI-Anbindung: Die Anwendung bietet ihre Befehle über einen offenen Standard an. Damit bleiben alle Wege offen: mit Abo über das Werkzeug des Anbieters, mit Schlüssel im eigenen Chat-Fenster. Welcher Weg es wird, entscheidest du vor v0.6 | `03-module.md`, Abschnitt 7 |
| L35 | Fusion: Start mit Verweis und exportiertem Schnappschuss ist mit deiner Lizenz sicher möglich. Ein Zugriff auf die Cloud von außen wird nicht eingeplant | `08-klaerungen.md`, Teil 2, Punkt C |

---

## Teil 4: Was nach deinem Ja geschieht

**Zugestimmt am 20.12.2026.** Ausgeführt am selben Tag; der Stand steht in `docs/STATUS.md`.

1. Ich führe den Zweig `stufe-0` in den Hauptzweig zusammen.
2. Ich trage im Konzept-Dokument ein:
   - neue Entscheidungen in der Tabelle „Entscheidungen“, je bestätigtem Punkt aus Teil 1,
   - die Liste „Ungeprüft“ bereinigt: alle fünf Punkte sind geklärt,
   - die Liste „Für die Architektur-Sitzung“ als erledigt, mit Verweis auf das Code-Repository,
   - im „Technology Stack“ die Hinweise aus der Paketprüfung,
   - in der „Paketstruktur“ die vier zusätzlichen Pakete,
   - im Datenmodell: Verknüpfungen mit eigener Kennung, Schnittstelle mit mehreren Enden,
   - in „Noch nicht vorhanden“: Repository und Beispielprojekt gibt es jetzt,
   - in der Tabelle „Stand“ den Vermerk, dass du Stufe 0 freigegeben hast.
3. Das Wegwerf-Repository `engineering-platform-wegwerf` kannst du danach löschen. Alles Wichtige daraus liegt im Code-Repository unter `docs/spikes/`.
