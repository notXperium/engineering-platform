# Bericht von Agent D: Logikfehler und Lücken

Geprüfter Stand: Konzept-Dokument Revision 401 (Markdown-Export und die drei Schaubilder) und Repository `engineering-platform`, Zweig `pruefung`, Commit d1f3808. Zeilenangaben beziehen sich auf diesen Stand; „Konzept Z.“ meint die Zeile im Markdown-Export. Geändert habe ich nichts.

Hinweis: Während der Prüfung hat eine andere Sitzung im Arbeitsverzeichnis des Repositorys Dateien geändert (Vorbereitung der Design-Runde). Das gehört nicht zu meinem Auftrag; ich habe ab da direkt aus dem Commit d1f3808 gelesen.

## 1. Urteil

Das Fundament trägt. Dateiformat, Befehle mit Undo, Speicher und Aufbau des Codes sind in sich stimmig; ich habe nichts gefunden, das einen Bruch des Dateiformats oder einen anderen Aufbau verlangt. Die erste Baustufe v0.1a lässt sich nach diesen Unterlagen bauen, wenn vorher zwei Fragen zum Systemgraph geklärt (Befund 5 und 9) und einige Lücken im Plan geschlossen werden (Befund 12 bis 15). Die gewichtigen Fehler stecken in Regeln für spätere Stufen, die bisher nur als Grundriss dastehen: das Sichern, während ein anderes Programm eine Datei offen hat (v0.1c), das Zusammenführen von Varianten-Vermerken (v0.1c) und die Rechenregel der Prüfmarkierung samt ihrer Wirkung auf Tests (v0.2). Nichts davon ist gebaut, alles lässt sich jetzt billig beheben. Fünf Befunde brauchen eine Entscheidung von dir: 1, 4, 5, 10 und 11.

## 2. Befunde, das Wichtigste zuerst

### Befund 1: Ist eine Datei noch in einem anderen Programm offen, sichert die Anwendung von selbst gar nichts mehr, und für das Schließen widersprechen sich drei Regeln

- **Art:** Logikfehler. **Schwere:** vor v0.1c zu klären. **Braucht deine Entscheidung.**
- **Für den Nutzer:** Hast du in KiCad gespeichert und KiCad bleibt offen, wartet das automatische Sichern, und zwar als Ganzes. Auch was du in der Anwendung selbst geändert hast, liegt dann nur auf diesem Rechner. Schließt du das Projekt und gehst an den anderen Rechner, fehlt dort die Arbeit von heute.
- **Beispiel:**
  1. Am Mac ist in KiCad die Platine „Mainboard“ offen. KiCad legt dafür eine Sperrdatei neben die Datei (Muster `~*.lck`, in der Ausnahmeliste als „KiCad: Sperrdatei“ geführt).
  2. Du speicherst in KiCad. Die Datei ist geändert, die Sperrdatei bleibt, solange KiCad offen ist.
  3. In der Anwendung änderst du drei Anforderungen.
  4. Nach fünf Minuten Pause will die Anwendung sichern. Die Datei gilt nicht als „fertig“ (Sperrdatei), also wartet das automatische Sichern. Weil ein Sicherungspunkt immer vollständig sein muss, warten auch die drei Anforderungen.
  5. Du schließt das Projekt, KiCad bleibt offen. Regel A: Beim Schließen wird alles gesichert. Regel B: Eine Datei geht nur mit, wenn sie fertig ist. Regel C: Ein Sicherungspunkt ist immer vollständig. Alle drei zugleich gehen nicht. Was dann geschieht, steht nirgends.
  6. Wartet die Anwendung auch hier, liegt bei GitHub nichts von heute. Am PC arbeitest du auf dem alten Stand weiter; später müssen zwei Stände zusammengeführt werden, und bei einer Überschneidung bleibt in v0.1c nur die Wahl „dieser oder der andere Rechner“.
- **Zitate:**
  - `06-speicher.md` Z.209: „Die Datei ist seit mindestens 5 Sekunden unverändert. Neben ihr liegt keine Sperrdatei ihres Programms.“ Z.211: „Erfüllt eine Datei die zweite Stufe nicht, wartet das automatische Sichern. Beim Sichern von Hand fragt die Anwendung nach.“
  - `08-klaerungen.md` Z.62: „Schließen des Projekts | Alles wird gesichert“. Z.65: „Ein Sicherungspunkt ist immer vollständig.“ Z.67: „Eine Datei geht nur mit, wenn sie ‚fertig‘ ist“. Z.69: „… ohne dass beim Wechsel des Rechners etwas fehlt, denn Schließen sichert alles.“
  - Konzept Z.1099: „So liegt nie lange etwas nur auf dem Rechner.“
- **Möglichkeiten:**
  - A: Die offene Datei bleibt allein zurück. Der Sicherungspunkt nimmt alles andere mit und für diese Datei den zuletzt gesicherten Stand. Vorteil: Änderungen am Modell sind immer gesichert. Nachteil: aufwendiger, weil der gesicherte Stand in einer Zeile vom Arbeitsstand abweicht.
  - B: Die Sperrdatei ist nur ein Hinweis. Es zählen die fünf Sekunden Ruhe und die Lesbarkeit. Vorteil: einfach, kaum Warten. Nachteil: Speichert ein Programm mehrere Dateien nacheinander, kann ein Zwischenstand gesichert werden; die nächste Sicherung berichtigt das.
  - C: Beim Schließen fragt die Anwendung wie beim Sichern von Hand: „KiCad hat die Datei noch offen. Trotzdem sichern, warten oder ohne Sichern schließen?“ Solange das automatische Sichern wartet, zeigt sie das deutlich an.
- **Empfehlung:** B während der Arbeit, C beim Schließen.

### Befund 2: Beim Zusammenführen zweier Rechner kann aus zwei Varianten-Vermerken ein dritter werden, den niemand wollte, ohne jede Meldung

- **Art:** Logikfehler. **Schwere:** vor v0.1c zu klären. Rein technisch.
- **Für den Nutzer:** Stellst du am Mac ein, dass eine Anforderung für alle Varianten gilt, und am PC, dass sie zusätzlich für die zweite Variante gilt, kommt heraus: Sie gilt nur noch für die zweite. Die Anwendung meldet nichts. Der Grund: Ein fehlender Vermerk heißt „gilt für alle“, das Zusammenführen behandelt ihn aber wie „leer“.
- **Beispiel** (Anforderung REQ-004 des Beispielprojekts, Vermerk „3-pin“; mit Skript nachgerechnet, `/home/user/work/logik/sync/mengen.ts`):
  1. Ausgangsstand: gilt für {3-pin}.
  2. Mac: Einschränkung aufgehoben (Feld fehlt, gilt für alle). PC: 2-pin hinzugefügt, also {3-pin, 2-pin}.
  3. Regel „Element für Element“: Der Mac hat 3-pin entfernt, der PC hat 2-pin hinzugefügt. Ergebnis: {2-pin}.
  4. Beide wollten, dass die Anforderung für 3-pin weiter gilt. Das Ergebnis schließt 3-pin aus. Kein Konflikt wird gemeldet.
  - Zweiter Fall: Ausgang {3-pin, 2-pin}; Mac entfernt 3-pin, PC entfernt 2-pin. Ergebnis: leer, wird weggelassen, heißt „gilt für alle“. Beide Einschränkungen sind still verschwunden.
  - Dasselbe Muster haben die Filter einer Ansicht („wenn gesetzt, werden nur diese gezeigt“) und der Fall, dass die andere Seite eine Variante löscht: Der Verweis wird entfernt, die Menge wird leer, das Objekt gilt plötzlich für alle. Für das Löschen einer Variante von Hand verlangt das Datenschema dagegen eine Rückfrage.
- **Zitate:**
  - `01-datenschema.md` Z.135: „Fehlt das Feld, gilt es für alle. Eine leere Menge gibt es nicht“. Z.552: „Würde eine Menge dadurch leer, fragt die Anwendung: Objekt löschen oder für alle Varianten gelten lassen.“
  - `06-speicher.md` Z.294: „Mengen (`variants`, `disciplines`) werden Element für Element zusammengeführt: Was eine Seite hinzufügt, kommt hinzu; was eine Seite entfernt, entfällt.“ Z.296: „Eine Verknüpfung oder ein Verweis in einer Eigenschaft auf ein Objekt, das die andere Seite gelöscht hat, wird entfernt und gemeldet.“
  - Der Versuch 2 hat diese Regel nicht gebaut: In `docs/spikes/code/sync/src/merge3.ts` ist jede Liste unteilbar, und alle drei Fälle oben enden dort als Konflikt. Die „31 Tests“ (`08-klaerungen.md` Z.128) belegen die Regel aus `06-speicher.md` also nicht.
- **Möglichkeiten:**
  - A: `variants` und alle Mengen, bei denen „fehlt“ etwas anderes heißt als „nichts“, sind ein unteilbares Feld. Ändern beide Seiten es verschieden, ist das ein Konflikt. So hat es der Versuch gebaut und getestet. Nachteil: selten ein Konflikt mehr.
  - B: Element für Element nur, solange auf allen Seiten eine ausdrückliche Menge steht und das Ergebnis nicht leer ist; jeder Wechsel zwischen „alle“ und „bestimmte“ und jedes leere Ergebnis ist ein Konflikt. Vorteil: weniger Konflikte. Nachteil: mehr Sonderfälle.
- **Empfehlung:** A bis v0.4, dort B prüfen. In beiden Fällen: Wird eine Menge durch eine gelöschte Variante leer, ist das ein Konflikt und kein stilles „gilt für alle“.

### Befund 3: Die Rechenregel der Prüfmarkierung geht nicht auf, sobald nach dem letzten Sichern noch etwas geändert wurde

- **Art:** Logikfehler. **Schwere:** vor v0.2 zu klären. Rein technisch, das Dateiformat bleibt.
- **Für den Nutzer:** Im häufigsten Ablauf („Element geändert, Anforderung angepasst, bestätigt“) verschwindet die Markierung entweder trotz Klick nicht, oder sie kommt nach dem nächsten Sichern wieder und will ein zweites Mal bestätigt werden. Welches von beiden, hängt davon ab, wie man die Regel liest; richtig ist keines.
- **Beispiel** (Display EL-014 erfüllt REQ-005):
  1. Sicherungspunkt S0. An der Verknüpfung ist als gesehen gespeichert: Display Stand a0, Anforderung Stand r0.
  2. Du trägst ein anderes Display ein (Teilenummer geändert, Stand a1). Nach der Pause entsteht S1. Im letzten Sicherungspunkt steht jetzt a1, gesehen ist a0: „zu prüfen“. Richtig.
  3. Du passt die Anforderung an („2.0 inch“ statt „1.8 inch“, Stand r1) und klickst „angepasst“. S1 enthält noch r0.
  4. Lesart 1, die Bestätigung schreibt den Stand, den du siehst (a1, r1): Verglichen wird mit dem letzten Sicherungspunkt (a1, r0). r0 weicht von r1 ab, die Markierung bleibt bis zum nächsten Sichern stehen.
  5. Lesart 2, die Bestätigung schreibt den Stand des letzten Sicherungspunkts (a1, r0): Die Markierung ist weg. Nach dem nächsten Sichern steht dort r1, gesehen ist r0: wieder „zu prüfen“, für genau die Anpassung, die du schon bestätigt hast.
  - Zweiter Fall: Du legst eine neue Anforderung an und verknüpfst sie. Das Objekt gibt es im letzten Sicherungspunkt noch nicht. Ob die neue Verknüpfung als sauber oder als „zu prüfen“ gilt und was sie beim Anlegen als gesehen speichert, steht nirgends; geregelt ist nur die Umrechnung der Verknüpfungen, die es vor v0.2 schon gab.
- **Zitate:**
  - `01-datenschema.md` Z.485: „Eine Verknüpfung ist für eine Variante ‚zu prüfen‘, wenn der Fingerabdruck eines überwachten Objekts im letzten Sicherungspunkt vom gespeicherten abweicht.“ Z.486: „Eine Bestätigung … schreibt die aktuellen Fingerabdrücke samt Zeitpunkt und Bemerkung.“ Z.518: „Die Migration zu v0.2 setzt für jede bestehende Verknüpfung den aktuellen Stand als gesehen.“
  - Konzept Z.619: „Weicht im letzten Checkpoint ein wirkungsrelevantes Feld oder der Hash einer Datei davon ab, gilt die Verknüpfung als zu prüfen.“
- **Möglichkeiten:**
  - A: Eine Verknüpfung ist sauber, wenn der bestätigte Stand zum letzten Sicherungspunkt oder zum aktuellen Arbeitsstand passt. Die Bestätigung schreibt den Arbeitsstand, eine neue Verknüpfung ebenso; ein Objekt, das im letzten Sicherungspunkt fehlt, zählt nicht als Abweichung. Nebenwirkung: Änderst du dasselbe Objekt nach der Bestätigung noch einmal, erscheint die Markierung sofort statt erst beim nächsten Sichern.
  - B: Jede Bestätigung sichert zuerst. Einfach zu erklären, aber das Sichern kann warten müssen (Befund 1), und es entstehen mehr Sicherungspunkte.
- **Empfehlung:** A.

### Befund 4: Bestätigst du „geprüft, keine Auswirkung“, bleiben die Tests veraltet, und die Anforderung springt von „zu prüfen“ auf „nicht erfüllt“

- **Art:** Logikfehler in der Folge zweier Regeln, dazu eine Lücke. **Schwere:** vor v0.2 zu klären. **Braucht deine Entscheidung.**
- **Für den Nutzer:** Nach jeder Änderung an einem Element, auch an seinem Beschreibungstext, müsstest du alle Tests der Anforderungen wiederholen, die es erfüllt. Der Klick „keine Auswirkung“ hilft dabei nicht, er macht die Anzeige sogar schlechter. Das widerspricht deinem Grundsatz „nur prüfen, wenn es etwas zu prüfen gibt“.
- **Beispiel:**
  1. REQ-005 hat einen bestandenen Testlauf. Der Testlauf hat sich den Stand von Anforderung und Display gemerkt.
  2. Du ergänzt in der Beschreibung des Displays einen Satz zur Lieferzeit. Die Beschreibung zählt zu den Feldern, die eine Prüfung auslösen.
  3. Nach dem Sichern: Die Verknüpfung ist „zu prüfen“, die Anforderung zeigt „zu prüfen“, der Testlauf ist veraltet. So weit richtig.
  4. Du klickst „geprüft, keine Auswirkung“. Das schreibt nur an der Verknüpfung. Der Testlauf vergleicht weiter mit seinem eigenen, alten Stand und bleibt veraltet.
  5. Ergebnis nach den Regeln: Die Anforderung ist nicht mehr „zu prüfen“ (keine offene Verknüpfung), aber auch nicht „erfüllt“ (Test veraltet), also „nicht erfüllt“. Zählt der veraltete Test zum Display, bleibt auch das Display im Graph auf „zu prüfen“. Der einzige Ausweg ist ein neuer Testlauf.
- **Zitate:**
  - `01-datenschema.md` Z.489: „Der Testlauf hält selbst fest, was er geprüft hat … Ein Testergebnis ist veraltet, wenn einer dieser Fingerabdrücke abweicht … Eine Anforderung gilt als ‚zu prüfen‘, solange eine ihrer Verknüpfungen `satisfies` zu prüfen ist.“ Z.495: „Geprüft werden muss nur, wenn es etwas zu prüfen gibt, und der Nutzer muss dafür nichts von Hand pflegen.“ Z.507: wirkungsrelevant beim Element unter anderem `description`.
  - Konzept Z.1071: „Erfüllt heißt: Alle zugehörigen Tests sind bestanden, und seitdem hat sich am Element nichts geändert.“ Konzept Z.1142: „‚Zu prüfen‘, wenn es eine offene Prüfmarkierung oder einen veralteten Test gibt.“ Konzept Z.414: „Löst eine Tippfehlerkorrektur eine Prüfmarkierung aus, wird die Funktion unbrauchbar.“
- **Möglichkeiten:**
  - A: „Keine Auswirkung“ gilt auch für die Tests: Die Testergebnisse der Anforderung gelten für den bestätigten Stand weiter. „Angepasst“ lässt sie veraltet. Vorteil: passt zu deinem Grundsatz. Nachteil: Du kannst dich irren; die Bestätigung steht aber im Verlauf.
  - B: Tests bleiben veraltet, bis neu getestet ist. Die Anforderung zeigt dann „zu prüfen“ statt „nicht erfüllt“, und die Anwendung sagt beim Bestätigen, dass die Tests zu wiederholen sind. Streng, aber jede Textänderung kostet Tests.
  - C: Beim Bestätigen fragt die Anwendung: „Gilt das auch für die Tests?“
- **Empfehlung:** A, mit der Frage aus C nur bei „angepasst“.

### Befund 5: Löschst du ein Element, bleiben seine Schnittstellen ohne Enden zurück

- **Art:** Lücke. **Schwere:** vor dem Bau von v0.1a zu klären. **Braucht deine Entscheidung** (berührt Entscheidung 36).
- **Für den Nutzer:** Eine Linie im Graph ist technisch ein eigenes Objekt mit zwei Enden. Beim Löschen eines Kastens verschwindet nur das Ende, nicht die Schnittstelle. Nach dem Löschen eines Subsystems stehen dann viele Schnittstellen ohne Enden in der Tabelle und als Hinweise in der Prüfleiste. Im Graph sind sie unsichtbar, weil nur für zwei und mehr Enden festgelegt ist, wie sie aussehen.
- **Beispiel** (an den Beispieldaten nachgerechnet):
  1. Du löschst „Mainboard“ (EL-002) mit seinen zehn Unterelementen.
  2. Die Regeln entfernen die 11 Elemente und ihre 64 Verknüpfungen.
  3. Zurück bleiben 7 Schnittstellen mit null Enden (IF-003 bis IF-008 und IF-010) und 4 mit einem Ende (I2C bus, SPI bus, 3.3 V rail, Flat cable). Das sind 11 neue Hinweise „Interface mit weniger als zwei Enden“.
  4. Schon das Löschen der Kopfhörerbuchse allein lässt „Headphone output“ mit einem Ende zurück.
- **Zitate:**
  - `01-datenschema.md` Z.350: „Weniger Enden sind erlaubt, solange der Nutzer daran arbeitet, und erscheinen als Befund.“ Z.351: „Zwei Enden zeichnet der Graph als Linie. Drei und mehr Enden zeichnet er als Knotenpunkt“.
  - `02-befehle.md` Z.156: „Löscht Objekte samt ihren Verknüpfungen“. Z.196: Vorschau „3 Unterelemente, 5 Verknüpfungen“.
  - Konzept Z.1118: „Verknüpfungen des gelöschten Objekts verschwinden mit ihm. Dateien, Notizen und Aufgaben bleiben erhalten und verlieren nur den Bezug.“ Schnittstellen sind dort nicht genannt.
- **Möglichkeiten:**
  - A: Schnittstellen, die durch das Löschen weniger als zwei Enden hätten, werden mitgelöscht. Die Vorschau nennt sie (im Beispiel: „10 Unterelemente, 64 Verknüpfungen, 11 Schnittstellen“). Ein Bus mit noch zwei Enden bleibt. Undo holt alles zurück. Nachteil: Die Angaben der Schnittstelle (etwa „I2C, 400 kHz“) gehen mit.
  - B: Sie bleiben wie heute. Dann braucht der Graph ein Bild für eine Schnittstelle mit einem Ende, und die Vorschau muss sie nennen.
  - C: Nachfrage wie bei den Unterelementen.
- **Empfehlung:** A für null Enden immer, für ein Ende ebenfalls A mit Nennung in der Vorschau.

### Befund 6: Rückgängig kann Angaben überschreiben, die nicht von dir stammen (ab v0.1b)

- **Art:** Lücke mit falschem Ergebnis. **Schwere:** vor v0.1b zu klären; am billigsten gleich beim Bau des Undo in v0.1a (AP3). Rein technisch.
- **Für den Nutzer:** Ab v0.1b trägt die Anwendung selbst etwas ins Modell ein, wenn sich eine Datei auf der Platte ändert. Undo merkt sich aber ganze Zeilen. Ein „Rückgängig“ kann so den Stand einer Datei im Modell auf alt zurücksetzen, obwohl die Datei neu ist.
- **Beispiel:**
  1. Du benennst ein Artefakt um („Gehäuse Unterteil“ wird „Case bottom“). Undo merkt sich die ganze Zeile vorher und nachher.
  2. Du speicherst die Datei in FreeCAD. Die Anwendung trägt die neue Prüfsumme ein (`artifact.updateFromDisk`).
  3. Du drückst Rückgängig. Steht der Eintrag der Prüfsumme auf dem Undo-Stapel, wird er zurückgenommen. Steht er nicht darauf, setzt Undo die ganze Zeile auf den Stand vor Schritt 1, also auch die Prüfsumme.
  4. In beiden Fällen steht im Modell die alte Prüfsumme, auf der Platte liegt die neue Datei. Bis zum nächsten Abgleich rechnet alles falsch, was an der Prüfsumme hängt.
- **Zitate:**
  - `02-befehle.md` Z.114: „{ kind: 'object'; id: Id; before: ModelObject | null; after: ModelObject | null }“. Z.136: „Undo wendet den obersten Änderungssatz umgekehrt an (`before` und `after` vertauscht)“. Z.138: Die Stapel werden geleert, „wenn die Datendateien von außen geändert wurden oder wenn ein Abgleich mit GitHub neue Stände gebracht hat“; eine geänderte Arbeitsdatei ist keines von beiden. Z.202: `artifact.updateFromDisk` als Befehl von v0.1b.
- **Möglichkeiten:**
  - A: Jede Änderung, die nicht von dir kommt, leert den Undo-Stapel. Sicher, aber jedes Speichern in einem anderen Programm kostet deine Undo-Schritte.
  - B: Undo nimmt nur die Felder zurück, die der Befehl geändert hat, und lehnt ab, wenn genau diese Felder inzwischen anders sind. Was die Anwendung selbst von der Platte abliest, kommt nie auf den Stapel.
- **Empfehlung:** B.

### Befund 7: Haben beide Rechner denselben Kasten verschoben, hält der Abgleich an, und du musst die Arbeit eines Rechners aufgeben

- **Art:** Lücke (eine Folge der Regeln, die vermutlich niemand will). **Schwere:** vor v0.1c zu klären. Technisch; dir nur zu melden.
- **Für den Nutzer:** In v0.1c gibt es bei einem Konflikt nur die Wahl „dieser oder der andere Rechner“ für das ganze Projekt. Nach den Regeln zählt schon dazu, dass beide Rechner denselben Kasten im Graph an verschiedene Stellen gezogen oder beide die Spalten derselben Tabelle geändert haben. Wegen einer Kleinigkeit der Darstellung stünde dann die inhaltliche Arbeit eines Rechners nur noch im Verlauf.
- **Beispiel:**
  1. Am Mac, ohne Netz: Du ziehst „Mainboard“ ein Stück nach rechts.
  2. Am PC, auf dem älteren Stand: Du ziehst „Mainboard“ nach unten und legst fünf Anforderungen an. Der PC lädt hoch.
  3. Der Mac kommt ans Netz. Beide haben Neues. Die Lage desselben Knotens ist auf beiden Seiten verschieden geändert: Konflikt.
  4. Die Anwendung hält an. Du wählst für das ganze Projekt einen Stand. Nimmst du den Mac, sind die fünf Anforderungen nur noch im Verlauf; einzelne Objekte zurückholen kommt erst in v0.4.
- **Zitate:**
  - `06-speicher.md` Z.294: verschiedene Felder sind unter anderem „die Lage zweier Knoten in einer Ansicht“; „Eine Größe mit Einheit und eine geordnete Liste sind unteilbar.“ Z.293: „Ändern beide dasselbe Feld verschieden, ist das ein Konflikt. Gelöscht gegen geändert ist ein Konflikt.“ Z.301: „Mit Konflikt hält sie an, und der Nutzer wählt für das ganze Projekt den Stand dieses oder des anderen Rechners“.
  - Konzept, Entscheidung 47 (Z.1232): „Nur echte Überschneidungen führen zum Notausgang“.
- **Möglichkeiten:**
  - A: Ansichten lösen nie einen Konflikt aus. An derselben Stelle gewinnt der spätere Sicherungspunkt.
  - B: Der Unterschied wird gemeldet, hält aber nicht an.
- **Empfehlung:** A. Ebenso behandeln: Eine Verknüpfung, deren Ende die andere Seite gelöscht hat, wird entfernt, auch wenn sie hier geändert wurde. Heute wäre das „gelöscht gegen geändert“ und damit ein Konflikt; ab v0.2 ändert jede Bestätigung einer Prüfmarkierung eine Verknüpfung.

### Befund 8: Drei Regeln zu Varianten gehen im Datenmodell nicht auf

- **Art:** Logikfehler (a) und Lücken (b, c). **Schwere:** (a) gehört zum Dateiformat 1 und ist jetzt am billigsten; sonst vor v0.4. (b) vor v0.4. (c) klein, vor v0.1a. Rein technisch.
- **Für den Nutzer:** Varianten bedienst du erst ab v0.4, die Regeln dafür werden aber schon in v0.1a eingebaut. Drei Fälle sind so, wie sie dastehen, nicht darstellbar oder ergeben ein falsches Bild.
- **(a) Zwei Verknüpfungen zwischen denselben zwei Objekten, je eine pro Variante, sind verboten.** Das Konzept erlaubt einen Varianten-Vermerk an jeder Verknüpfung. Das Datenschema erlaubt aber je Beziehungstyp nur eine Verknüpfung zwischen zwei Objekten. Beispiel: Der Akku-Anschluss hängt am Laderegler in Variante „3-pin“ mit dem Anschluss „JST PH 3-pin“, in Variante „2-pin“ mit „JST PH 2-pin“. Das sind zwei Enden zum selben Element mit je eigenem Vermerk. Das Prüfwerkzeug meldet: „diese Verknuepfung gibt es doppelt“ (ausprobiert in einer Kopie). Dasselbe trifft ab v0.3 „Element verwendet Kleinteil, 4 Stück in Variante A, 6 Stück in Variante B“. Zitate: Konzept Z.627: „Jedes Objekt und jede Verknüpfung kann angeben, für welche Varianten es gilt“; `01-datenschema.md` Z.172: „Je Beziehungstyp gibt es zwischen zwei Objekten höchstens eine Verknüpfung.“ Z.94: die zweite wird beim Laden beiseitegelegt. Behebung: „höchstens eine“ gilt nur unter Verknüpfungen, deren Varianten sich überschneiden. Wird das erst in v0.4 geändert, braucht es eine neue Formatversion.
- **(b) Unterelemente eines Elements, das nur für eine Variante gilt, erscheinen in den anderen Varianten als „noch nicht eingeordnet“.** Beispiel aus dem Konzept: das LoRa-Radio, nur in Variante LoRa. Hat es Unterelemente (Antenne, Funkmodul) ohne eigenen Vermerk, gelten diese für alle Varianten. In den anderen Varianten gilt die Verknüpfung zum Radio nicht, die Unterelemente haben dort kein übergeordnetes Element und stehen lose neben dem Gerät. Zitate: Konzept Z.633: „Andere Varianten zeigen es nicht.“ `01-datenschema.md` Z.549: „Objekt gilt, wenn `variants` fehlt oder V enthält.“ Z.174: „Eine Verknüpfung gilt für eine Variante nur, wenn sie selbst, ihr Ausgangsobjekt und ihr Zielobjekt für diese Variante gelten.“ Vererbt wird die Gültigkeit nur für Dateien (Z.550). Behebung: Ein Element gilt für eine Variante nur, wenn auch sein übergeordnetes Element für sie gilt. Das ist eine Rechenregel, keine Änderung am Format.
- **(c) Was der allgemeine Löschbefehl mit einer Variante tut, ist für v0.1a nicht festgelegt.** Die Rückfrage aus `01-datenschema.md` Z.552 kann ein Befehl nicht stellen, und `object.delete` (`02-befehle.md` Z.156) gibt es ab v0.1a für jeden Typ. Löscht ein Test die Variante „3-pin“, würde der Akku EL-016 entweder still für alle Varianten gelten oder der Befehl abgelehnt. Behebung: In v0.1a ablehnen, solange noch etwas auf die Variante verweist.

### Befund 9: Für den Knotenpunkt einer Schnittstelle mit mehr als zwei Enden fehlt, wo er sitzt und was beim Zuklappen geschieht

- **Art:** Lücke. **Schwere:** vor dem Bau von v0.1a zu klären, weil die Bedeutung gespeicherter Lagen zum Dateiformat gehört. Technisch, zusammen mit der Skizze des Graphen.
- **Für den Nutzer:** Ein Bus mit vier Teilnehmern wird als kleiner Punkt mit vier Linien gezeichnet. Offen ist, zu welchem Kasten dieser Punkt gehört: ob er mitwandert, wenn du einen Kasten ziehst, und ob er verschwindet, wenn du den Kasten zuklappst. Wird das beim Bau geraten und später geändert, verrutschen gespeicherte Ansichten.
- **Beispiel:** Der I2C-Bus (IF-001) hat drei Enden im Mainboard und eines in der Faceplate. Die Lage eines Knotens bezieht sich auf seinen übergeordneten Kasten; ein Knotenpunkt hat keinen und läge damit auf der freien Zeichenfläche. Das ganze Gerät ist aber der äußerste Kasten, der Punkt läge also über dem Gerät statt darin. In den Beispieldaten steht der Punkt bei (300, 90), mitten in der Fläche des Mainboards (40 bis 560, 60 bis 480), ohne zu ihm zu gehören. Die Regel für zugeklappte Kästen spricht nur von Linien zwischen „zwei Kästen“; für den Punkt und seine Linien sagt sie nichts, etwa wenn alle Enden im selben zugeklappten Kasten liegen.
- **Zitate:** `01-datenschema.md` Z.273: Lage „bezogen auf die linke obere Ecke des übergeordneten Knotens, bei Knoten ohne übergeordneten Knoten auf die Zeichenfläche“. Z.279: „das Wurzelelement als äußersten Kasten“. Z.282: „Sie verbindet die zwei Kästen direkt unter dem gemeinsamen übergeordneten Kasten.“ Plan Z.216: „Keine Linie endet an einem unsichtbaren Kasten.“
- **Behebung (Vorschlag):** Der Punkt gehört zum innersten Kasten, der alle seine Enden enthält; seine Lage bezieht sich auf diesen Kasten; ist der Kasten zugeklappt, ist der Punkt unsichtbar; Linien zu Enden in zugeklappten Unterkästen enden am Unterkasten. Dieselbe Festlegung braucht es für die Knoten der Ebenen „Funktionen“ und „Anforderungen“.

### Befund 10: Nicht festgelegt, wann eine aufgeteilte Anforderung als erfüllt gilt

- **Art:** Lücke. **Schwere:** vor v0.2 zu klären. **Braucht deine Entscheidung.**
- **Für den Nutzer:** Teilst du eine Anforderung in Teilanforderungen auf und testest nur die Teile, bleibt die obere nach den Regeln für immer „nicht erfüllt“ und steht in der Übersicht als „Anforderung ohne Test“. Sie zählt auch gegen den Fortschritt („Anteil erfüllter Muss-Anforderungen“) und gegen den Abschluss der Phase 07.
- **Beispiel:** Muss-Anforderung „Gerät ist tragbar“, aufgeteilt in „höchstens 150 g“ und „höchstens 57 × 101 × 22 mm“. Beide Teile haben bestandene Tests, die obere hat keinen. Erfüllt heißt aber: alle zugehörigen Tests bestanden. Ergebnis, wenn alle drei Muss-Anforderungen sind: zwei von drei erfüllt, obwohl nichts offen ist.
- **Zitate:** Konzept Z.1067: „Eine Anforderung lässt sich in Teilanforderungen aufteilen.“ Z.1071: „Erfüllt heißt: Alle zugehörigen Tests sind bestanden“. Z.729: „Alle Muss-Anforderungen sind durch bestandene Tests erfüllt.“ Im Repository steht dazu keine Regel (gesucht in `01`, `02`, `08` und im Plan).
- **Möglichkeiten:** A: Eine Anforderung ohne eigene Tests gilt als erfüllt, wenn alle ihre Teilanforderungen erfüllt sind. B: Nur Anforderungen ohne Teile zählen für Fortschritt und Übersicht. C: Jede Anforderung braucht eigene Tests. **Empfehlung:** A.

### Befund 11: „Gegenseite prüfen“ bei Schnittstellen passt nicht zur Regel „markiert wird nur, was direkt verknüpft ist“

- **Art:** Lücke. **Schwere:** vor v0.2 zu klären. **Braucht deine Entscheidung.**
- **Für den Nutzer:** Änderst du das Display, erwartest du vermutlich, dass das markiert wird, was mit ihm verbunden ist. Technisch liegt zwischen Display und ESP32 aber die Schnittstelle als eigenes Objekt, also zwei Schritte. Nach der Regel der Architektur würde nur die Schnittstelle (die Linie) „zu prüfen“, nicht der Kasten am anderen Ende. Was „Gegenseite“ heißen soll, ist nirgends entschieden; daran hängt auch das „Fertig, wenn“ von v0.2 („genau die verknüpften Objekte“).
- **Beispiel:** Display EL-014 hängt am SPI-Bus mit ESP32, microSD-Slot und SAMD21. Display geändert. Lesart 1: Der SPI-Bus ist zu prüfen, sonst nichts. Lesart 2: ESP32, microSD-Slot und SAMD21 sind zu prüfen; das sind zwei Schritte und widerspricht `01-datenschema.md` Z.500.
- **Zitate:** Konzept Z.606: „Interface oder ein Ende geändert: Gegenseite prüfen.“ `01-datenschema.md` Z.484: „Welche Enden eine Verknüpfung überwacht, steht am Beziehungstyp (Ausbreitungsregel aus der Tabelle der Beziehungstypen im Konzept).“ Z.500: „Markiert wird nur, was direkt verknüpft ist. Eine Markierung wandert nicht über mehrere Verknüpfungen weiter.“
- **Möglichkeiten:** A: Markiert wird die Schnittstelle; der Eintrag in der Prüfliste nennt ihre übrigen Enden. Änderst du daraufhin die Schnittstelle, werden deren Enden markiert. B: Markiert werden die Elemente an den anderen Enden, als zweite Ausnahme neben der Kette zum Test. **Empfehlung:** A; es bleibt bei einem Schritt und markiert bei einem Bus nicht jedes Mal alle Teilnehmer.

### Befund 12: Das erneute Ausführen noch nicht gespeicherter Befehle nach einer Änderung von außen ist nicht zu Ende festgelegt

- **Art:** Lücke. **Schwere:** klein, vor v0.1a (AP6, Abnahmepunkt 7). Rein technisch.
- **Für den Nutzer:** Ändert ein fremdes Werkzeug die Datendateien, während die Anwendung offen ist, kann dein letzter Schritt verloren gehen, ohne dass du es erfährst. Vor allem ein „Rückgängig“.
- **Beispiel:** Ein Werkzeug hat `notes.jsonl` geändert; die Anwendung merkt das erst beim nächsten Schreiben. Du drückst Rückgängig, um ein gerade gelöschtes Element zurückzuholen. Vor dem Schreiben erkennt der Speicher die fremde Änderung, lädt neu (das Element fehlt auf der Platte) und führt „die noch nicht gespeicherten Befehle“ erneut aus. Rückgängig ist kein Befehl mit Name und Eingabe; es wird nicht wiederholt, und der Undo-Stapel ist danach leer. Zweiter Fall: Kann das Speichern eine Weile nicht schreiben (Datei gesperrt), sammeln sich Befehle. Wurde darin ein Element angelegt und danach verknüpft, bekommt das Element beim erneuten Ausführen eine neue Kennung, und die Verknüpfung scheitert an der alten.
- **Zitate:** `06-speicher.md` Z.84: geprüft wird „wenn das Fenster wieder nach vorn kommt, und vor jedem Schreiben“. Z.86: „Der Dienst führt sie auf dem neu geladenen Stand in ihrer Reihenfolge erneut aus.“ Z.52: Schlägt das Schreiben fehl, „bleibt das Modell im Arbeitsspeicher erhalten“. `02-befehle.md` Z.108: `command?: { name: string; input: unknown }`.
- **Behebung:** Wiederholt werden die gemerkten Änderungssätze (auch die von Undo und Redo), nicht die Befehle; oder die Befehle mit den vergebenen Kennungen. Ab v0.1c ist ohnehin Zusammenführen vorgesehen (Z.88).

### Befund 13: Der Plan für v0.1a hat acht kleine Lücken

- **Art:** Lücken. **Schwere:** klein, vor v0.1a. Rein technisch; die leitende Sitzung kann sie schließen.
- **Für den Nutzer:** Ohne diese Punkte würde etwas Zugesagtes von keinem Arbeitspaket gebaut oder von keinem Test geprüft.
  1. **Ausblenden eines Moduls:** Was es bewirkt (Objekte fehlen in Listen, Graph und Suche; Verknüpfungen werden als Zahl „ausgeblendet“ genannt, `03-module.md` Z.148), steht in keinem Arbeitspaket und keinem Abnahmepunkt. Der Plan nennt nur „Projekteinstellungen für Module“ (Z.153).
  2. **Sicherungskopien** (deine Entscheidung 51): Die tägliche Kopie und das Aufbewahren von 14 Stück haben keinen Abnahmepunkt. Das „Angebot, die letzte Sicherungskopie einzuspielen“ (`06-speicher.md` Z.37) hat weder einen Aufruf im Protokoll noch ein Arbeitspaket. Die Kopien entstünden, du könntest sie aber nicht nutzen.
  3. **AP5 braucht den Rahmen für Umrechnungen aus AP3**, läuft laut Plan aber daneben (Z.87, Z.122, Z.128).
  4. **AP2 soll das Beispielprojekt lesen** (Z.78), die Typen dafür liefern die Module erst in AP4. AP2 braucht das Schema aus `tools/handmodell-check` als Vorlage, und AP4 muss zeigen, dass seines dasselbe ergibt.
  5. **AP3, Abnahmepunkt 4** („`preview` liefert genau den Änderungssatz, den das anschließende Ausführen ergibt“, Z.95) ist für Befehle, die etwas anlegen, nur erfüllbar, wenn Kennungen und Zeitpunkt vorgegeben sind.
  6. **Die Sperre gegen doppeltes Öffnen** (`06-speicher.md` Z.35) steht im Inhalt von AP5, hat aber keinen Abnahmepunkt.
  7. **Ein Projekt wieder aus der Liste entfernen** kann die Anwendung in v0.1a und v0.1b nicht; es gibt keinen Aufruf dafür. Probeprojekte aus der Abnahme bleiben stehen, und den versteckten Ordner sollst du nicht anfassen müssen.
  8. **Zwei Eingaben fehlen im Inspector laut Plan:** der „Gesamtwert“ einer Kenngröße (das Beispielprojekt nutzt ihn am Gerät, der Abnahmetest vergleicht ihn; der Plan nennt in Z.35 nur „Kenngrößen mit Einheit“) und der Zeitpunkt einer Notiz (laut Schema änderbar, in der Liste der Datentypen von AP8 in Z.169 nicht genannt).

### Befund 14: Die Importregeln sagen nichts über Tests und nichts über Texte, die der Dienst selbst speichert

- **Art:** Lücke. **Schwere:** klein, vor v0.1a (AP1 baut die Regeln). Rein technisch.
- **Für den Nutzer:** Die Importgrenzen „gelten ohne Ausnahme“ und sind dir am wichtigsten. An zwei Stellen müsste der erste Agent raten, wie sie gemeint sind.
  1. **Tests:** Nach der Tabelle darf der Fachkern „nur Zod“ einbinden, und kein Paket darf das Paket `testing` einbinden. Tests liegen aber neben dem Code, und der Plan ordnet AP2 ausdrücklich „`core`, `testing`“ zu. Wörtlich genommen dürften die Tests des Kerns weder das Testwerkzeug noch die gemeinsamen Testhilfen nutzen. Zitate: `04-code-aufbau.md` Z.71, Z.83, Z.135; `CLAUDE.md` Z.37; Plan Z.74. Behebung: ein Satz, dass für Testdateien zusätzlich das Testwerkzeug und `testing` erlaubt sind, und dass die Prüfung „Kern ohne Dateizugriff“ nur den Produktcode meint.
  2. **Gespeicherte Texte:** Beim Anlegen eines Projekts entsteht „eine erste Graph-Ansicht“, und eine per Ziehen angelegte Schnittstelle darf ohne Titel kommen. Beide brauchen einen Titel, weil er Pflichtfeld ist. Der Dienst darf die Textsammlung aber nicht einbinden und liefert sonst „nie fertige Sätze“. Später kommen die Beschreibung automatischer Sicherungspunkte, die Einträge, die die Anwendung selbst ins Logbuch schreibt, und Berichte dazu. Zitate: `02-befehle.md` Z.184, Z.237, Z.266; `04-code-aufbau.md` Z.80, Z.82; Konzept Z.525 und Z.1088. Behebung: festlegen, woher solche Texte kommen (die Oberfläche gibt sie mit, oder der Dienst darf die Textsammlung lesen).

### Befund 15: Das Beispielprojekt enthält genau die heiklen Fälle der Schreibweise nicht

- **Art:** Lücke in den Probedaten. **Schwere:** klein, vor v0.1a.
- **Für den Nutzer:** Das Beispielprojekt ist der Maßstab für die Probe „lesen und bytegleich wieder schreiben“ und für deine Abnahme. Es zeigt aber einiges nicht, was dabei schiefgehen kann.
- **Nachgerechnet an den Daten:** kein einziges Zeichen außerhalb von ASCII (kein Umlaut, kein Sonderzeichen), kein mehrzeiliger Text, kein Kenngrößen-Wert als Eigenanteil (nur ein Gesamtwert), keine Leistung, keine Kosten, kein Varianten-Vermerk an einer Verknüpfung, kein Element „noch nicht eingeordnet“, keine Schnittstelle mit weniger als zwei Enden. Die Prüfleiste bleibt bei der Abnahme also leer, und Umlaute prüfen nur die Zufallstests.
- **Zitat:** `05-teststrategie.md` Z.53: „Maßstab für T3, T6, T8 und die Abnahme“.
- **Behebung:** eine Notiz mit Umlauten und Zeilenumbruch, ein Element mit Eigenanteil und Kosten, ein loses Element und eine unvollständige Schnittstelle ergänzen.

### Befund 16: Kleine technische Punkte, gesammelt

Alle rein technisch. Jeder ist ein Satz in der Architektur oder ein zusätzlicher Test.

1. **Zähler der Kürzel bei Redo:** Der Änderungssatz merkt sich die ganze Projektdatei vorher und nachher (`02-befehle.md` Z.116). Wird Redo wörtlich angewendet, setzt es den Zähler zurück (A anlegen, B anlegen, beide zurücknehmen, A wiederholen, C anlegen: C bekommt das Kürzel von B). Die Regel „geht nie zurück“ steht da (`01-datenschema.md` Z.113), aber kein Testgesetz prüft sie (`05-teststrategie.md` Z.42, Z.43).
2. **Zähler nach dem Zurücksetzen (v0.1c):** Setzt du das ganze Projekt auf einen früheren Sicherungspunkt, geht auch der Zähler zurück. Neue Objekte bekommen dann Kürzel, die im Verlauf schon andere Objekte hatten. Behebung: Beim Zurücksetzen bleibt der höhere Zähler.
3. **Schreibvormerkung:** Auch `project.json` ändert sich bei fast jedem Anlegen, die Regel nennt aber nur `<name>.jsonl.next`, und nur dieses Muster steht in der Ausnahmeliste (`06-speicher.md` Z.60, Z.197). Das Löschen der Vormerkung wird nicht auf die Platte gezwungen (Z.63), obwohl Z.75 sich darauf stützt. Theoretischer Fall bei Stromausfall: Eine alte Vormerkung taucht wieder auf und tauscht `.next`-Dateien eines späteren, nicht abgeschlossenen Schreibvorgangs; berührt dieser mehr Dateien als der alte, entsteht eine Mischung. Behebung: Die Vormerkung trägt eine Nummer des Schreibvorgangs, die `.next`-Dateien ebenso.
4. **Reihenfolge der Schlüssel:** Der Text verlangt die Reihenfolge nach Zeichen (`01-datenschema.md` Z.70). Das Prüfwerkzeug schreibt Schlüssel, die wie ganze Zahlen aussehen, nach Zahlenwert. Ausprobiert: `{"10":1,"9":2}` meldet es als „nicht in deterministischer Schreibweise“, `{"9":2,"10":1}` nimmt es an.
5. **Kaputte Projekte, zwei Fälle ohne Regel:** dieselbe Kennung in zwei verschiedenen Dateien (geregelt ist nur „in der Datei“, `01-datenschema.md` Z.90); und die Zeile des Wurzelelements ist beschädigt.
6. **Zusammenführen, zwei Fälle ohne Regel:** Legen beide Rechner dieselbe „bezieht sich auf“-Verknüpfung an, einer von A nach B, einer von B nach A, greift die Regel „gleicher Ausgang, gleiches Ziel“ nicht (`06-speicher.md` Z.297), obwohl die Richtung bei diesem Typ nicht zählt. Und: wie beiseitegelegte, unlesbare Zeilen zusammengeführt werden, die keine Kennung haben.
7. **Große Dateien (v0.1c):** Wird eine Endung nachträglich zur „großen Datei“ (`06-speicher.md` Z.257), sind schon gesicherte Dateien dieser Endung gewöhnlich festgehalten; die Prüfung vor dem Hochladen (Z.268) schlüge an. Und: Der Abgleich beim Start (Z.143, „Bekannter Pfad, anderer Hash: geändert“) muss Platzhalter nicht geladener großer Dateien erkennen, sonst gilt jede davon als geändert.
8. **Abgeschaltetes Fachmodul (v0.5):** Seine Angaben bleiben als „unbekannte Felder“ (`03-module.md` Z.149), und jedes unbekannte Feld wird als Befund gemeldet (`01-datenschema.md` Z.152). 30 Elemente mit einer Angabe ergeben 30 Dauer-Hinweise in der Prüfliste.
9. **Währung:** Kosten stehen in der „Währung des Projekts“ (`01-datenschema.md` Z.311); in `project.json` gibt es dafür kein Feld.

## 3. Fragen: Verdachtsfälle, die ich nicht zu Ende belegen konnte

1. **Datei hier umbenannt, dort geändert (v0.1c):** Das Modell führt Pfad und Prüfsumme als zwei Felder zusammen (neuer Pfad, neue Prüfsumme). Auf Dateiebene steht am alten Pfad „geändert gegen gelöscht“ und am neuen Pfad der alte Inhalt. Der Grundriss sagt nur, die Anwendung erkenne Umbenennungen „selbst über die Artefakte“ (`06-speicher.md` Z.258). Löst sie das nicht ausdrücklich auf, hält der nächste Start die Datei für „geändert“ und übernimmt den alten Inhalt. Der Versuch 2 hat diesen Ablauf nicht.
2. **Abspalten für eine Variante (v0.4):** Laut Konzept Z.636 gilt nach dem Abspalten „das alte Display nur noch für LoRa, das neue für die übrigen“. Abgespalten wird aber nach der Änderung, und der Befehl kopiert den jetzigen Stand (`01-datenschema.md` Z.551). Woher kommt das alte Display?
3. **Version (Baseline) als Zeile im Modell und als Marke in Git (v0.4):** Setzt du das Projekt hinter eine Version zurück oder wählst im Notausgang den anderen Rechner, verschwindet die Zeile, die Marke bleibt. Welche Liste der Versionen gilt dann?
4. **Löschen und neu anlegen umgeht die Markierung:** Weil die Markierung an der Verknüpfung sitzt und Verknüpfungen mit dem Objekt verschwinden, erzeugt das Ersetzen eines Elements keine Markierung (außer über die Kette zum Test und über die Enden einer Schnittstelle). Auch eine gelöschte Datei markiert ihr Objekt nicht. Gewollt, weil die Vorschau beim Löschen warnt?
5. **Varianten in den Daten, aber noch kein Umschalter (v0.2, v0.3):** Das Beispielprojekt hat ab v0.1a zwei Varianten. Für welche Variante rechnen v0.2 und v0.3 Erfüllung und Summen?
6. **„3 Elemente ohne Gewicht“ (v0.3):** Zählt eine Baugruppe ohne eigenen Wert als fehlend oder als null Eigenanteil?
7. **Geänderter Testfall (v0.2):** Ändert sich das Kriterium eines Testfalls, bleibt sein letztes Ergebnis gültig? Der Testfall steht nicht in der Liste der Felder, die eine Prüfung auslösen.
8. **Dateien löschen in v0.1b:** Die Sicherungskopien enthalten nur das Modell. Eine in v0.1b gelöschte Arbeitsdatei wäre ohne Verlauf weg, wenn sie nicht im Papierkorb des Systems landet.

## 4. Was ich geprüft habe und für tragfähig halte

- **Schichten und Importgrenzen:** Für jede Funktion von v0.1a durchgespielt, welches Paket was braucht. Geht auf, bis auf Befund 14. (durchdacht)
- **Atomares Schreiben mit Vormerkdatei:** Abbruch an jeder Stelle des Ablaufs. Bei einem Absturz des Programms gilt immer der alte oder der neue Stand. (durchdacht; ein theoretischer Fall bei Stromausfall steht in Befund 16)
- **Undo und Redo in v0.1a, dreistufige Prüfung, Regel „kein neuer Verstoß“, Stapel mit Platzhaltern:** stimmig. (durchdacht)
- **Kürzel bei zwei Rechnern:** Umnummerieren an Beispielen durchgerechnet und im Code des Versuchs 2 nachgelesen. (durchdacht, Code gelesen)
- **Zusammenführen außer Mengen:** gelöscht gegen geändert, zwei übergeordnete Elemente, Kreis, doppelt angelegte Verknüpfung, Verweis auf Gelöschtes. Die Annahme „genau ein gemeinsamer Ausgangsstand“ stimmt bei einem Zweig ohne erzwungenes Hochladen. (durchdacht)
- **Formatversion und Umrechnung,** auch bei zwei Rechnern mit verschiedenen Versionen der Anwendung. (durchdacht)
- **Beispielprojekt:** 60 Objekte, 110 Verknüpfungen, alle neun Beziehungstypen, fünf Schnittstellen mit mehr als zwei Enden, je Variante zwei Enden am Akku-Anschluss. (mit Skript nachgerechnet; das Prüfwerkzeug in einer Kopie ausgeführt: „gueltig, in deterministischer Schreibweise“)
- **Summenregel** Eigenanteil und Gesamtwert mal Menge. (an Beispielen durchdacht)
- **Plan v0.1a:** Abhängigkeiten ohne Kreis; die Arbeitspakete ergeben zusammen das „Fertig, wenn“, mit den Lücken aus Befund 13. (durchdacht)
- **Roadmap:** Jede Stufe baut auf dem auf, was vorher da ist; jedes „Fertig, wenn“ ist prüfbar. Bei v0.2 hängt es an Befund 11. (durchdacht)
- **Die drei Schaubilder** passen zum Text. (gelesen)
- **Versuche:** Die Schlüsse aus Versuch 1 und aus dem Probelauf passen zu den Zahlen der Einordnungen. Versuch 2 trägt Abläufe und Zeiten; die Mengen-Regel hat er nicht gebaut (Befund 2). Versuch 3 nennt seine Ausnahme offen (im Zufallstest in 1 bis 3 von 10 Läufen eine Bindung an die falsche Datei); die Zusage „keine falsche automatische Zuordnung“ aus Entscheidung 57 ist damit noch nicht belegt und richtig als Abnahmepunkt von v0.1b vorgemerkt. (gelesen, nicht nachgemessen)

## 5. Was ich nicht geprüft habe

- Rohdaten und Code der Versuche, außer der Funktion zum Zusammenführen. Nachgemessen habe ich nichts.
- `docs/recherche/`, `docs/konzept-nachtrag.md`, den Bericht zur Vorlage, die Berichte der Agenten unterhalb der Einordnungen. `07-pakete.md` und `docs/testversionen.md` nur überflogen, weil sie keine Logik der Anwendung festlegen.
- Die Startanweisungen im Konzept-Dokument (Agent C hat sie durchgespielt) und die Treue des Beispielprojekts zur Vorlage Tangara.
- Alles nach Commit d1f3808 und nach Revision 401: die Vorbereitung der Design-Runde, die Entscheidungen 59 und 60.
- Das Design; es gibt noch keines.
- Es gibt keinen Produktcode. Ausführen konnte ich nur das Prüfwerkzeug und die Zusammenführ-Funktion des Versuchs 2. Alles andere ist am Text durchdacht.

Meine Hilfsdateien liegen unter `/home/user/work/logik/`: `notizen.md` (laufende Notizen), `sync/mengen.ts` (Rechnung zu Befund 2), `t1` und `t2` (veränderte Kopien des Beispielprojekts zu Befund 16 Punkt 4 und Befund 8a), `tool` und `projekt-kopie` (Kopien von Prüfwerkzeug und Beispielprojekt).
