# Lösungen zu den Befunden des Logik-Prüfers (Agent D)

Stand: 21.12.2026. Festgelegt von der Sitzung, die die Prüfung leitet. Grundlage: `/home/user/work/logik/bericht.md` (Befunde 1 bis 16, Fragen 1 bis 8).

Der Nutzer hat am 21.12.2026 entschieden: Befunde 1, 4, 5, 10 und 11 „alle wie empfohlen“. Zu den übrigen: „lös du die anderen elf Befunde und übernimm alles ins Repo und Dokument so wie nötig.“

Jede Lösung nennt: die Regel, wo sie im Repository einzutragen ist, und ob das Konzept-Dokument betroffen ist. „Grundriss“ heißt: Die Stelle beschreibt eine spätere Stufe; dort genügt die Regel in Worten, Feldnamen legt die Stufe fest.

---

## Vom Nutzer entschieden

### L1 (Befund 1): Sichern, während ein anderes Programm die Datei offen hat. Gilt ab v0.1c.

- **Regel:** Eine Sperrdatei eines anderen Programms ist nur ein Hinweis. Eine Datei gilt als fertig, wenn sie seit mindestens 5 Sekunden unverändert und lesbar ist. Das automatische Sichern wartet nicht mehr auf das Schließen des anderen Programms. Wird dabei ein Zwischenstand gesichert (ein Programm speichert mehrere Dateien nacheinander), berichtigt das die nächste Sicherung.
- **Beim Schließen des Projekts:** Liegt neben einer geänderten Datei noch eine Sperrdatei, oder ist eine Datei gerade nicht lesbar, fragt die Anwendung: trotzdem sichern, warten, oder ohne Sichern schließen. Solange das automatische Sichern auf eine Datei wartet (nicht lesbar, noch keine 5 Sekunden Ruhe), zeigt die Anwendung das deutlich an.
- **Wo:** `06-speicher.md`, Abschnitt 8 (Regel „fertig“, zwei Stufen) und Abschnitt 9; `08-klaerungen.md`, Punkt 7 (Tabelle, Zeile „Schließen des Projekts“ und die Sätze dazu) und Punkt 24.
- **Konzept-Dokument:** neue Entscheidung. Abschnitt „Sichern, Verlauf und Versionen“: ein Satz zur Rückfrage beim Schließen.

### L4 (Befund 4): „Geprüft, keine Auswirkung“ gilt auch für die Tests. Gilt ab v0.2.

- **Regel:** Bestätigt der Nutzer an einer Verknüpfung „geprüft, keine Auswirkung“, gelten die Testergebnisse der betroffenen Anforderung für den bestätigten Stand weiter: Sie werden nicht veraltet. Bestätigt er „angepasst“, gelten die Tests als veraltet, und die Anwendung fragt bei dieser Bestätigung einmal: „Gilt das auch für die Tests?“ Antwortet er Ja, bleiben sie gültig. Jede Bestätigung steht im Verlauf.
- **Anzeige:** Eine Anforderung, deren Tests veraltet sind, zeigt „zu prüfen“, nicht „nicht erfüllt“.
- **Wo:** `01-datenschema.md`, Abschnitt 11.2 (Grundriss; Testlauf und Bestätigung; der Grundsatz des Nutzers dort bleibt). Feldgenau in v0.2.
- **Konzept-Dokument:** neue Entscheidung. Abschnitt „Anforderungen und Tests“ und „Prüfmarkierung“: je ein Satz.

### L5 (Befund 5): Löschen eines Elements nimmt verwaiste Schnittstellen mit. Gilt ab v0.1a.

- **Regel:** Löscht der Nutzer ein Element (mit oder ohne Unterelemente), werden Schnittstellen mitgelöscht, die danach weniger als zwei Enden hätten. Eine Schnittstelle mit danach noch zwei oder mehr Enden bleibt und verliert nur das Ende. Die Vorschau vor dem Löschen nennt die Zahl der mitgelöschten Schnittstellen (Beispiel: „10 Unterelemente, 64 Verknüpfungen, 11 Schnittstellen“). Ein Undo-Schritt holt alles zurück.
- **Technik:** Das leistet der Befehl `element.delete` des Moduls `architecture`. Der allgemeine Befehl `object.delete` bleibt, wie er ist (Objekte samt Verknüpfungen); die Oberfläche löscht Elemente immer über `element.delete`. Löscht jemand eine Schnittstelle unvollständig auf anderem Weg, bleibt der Befund „Interface mit weniger als zwei Enden“.
- **Wo:** `02-befehle.md` (Beschreibung und Vorschau von `element.delete`), `01-datenschema.md`, Abschnitt 8.2, Plan AP4 (Befehl) und AP10 (Abnahmepunkt zum Löschen mit Vorschau: nennt Schnittstellen).
- **Konzept-Dokument:** neue Entscheidung; im Abschnitt „Bedienregeln“, Absatz „Löschen“, ein Satz.

### L10 (Befund 10): Aufgeteilte Anforderung. Gilt ab v0.2.

- **Regel:** Eine Anforderung ohne eigene Tests, die Teilanforderungen hat, gilt als erfüllt, wenn alle ihre Teilanforderungen erfüllt sind. Sie erscheint dann nicht als „Anforderung ohne Test“. Hat sie eigene Tests, zählen diese zusätzlich.
- **Wo:** `01-datenschema.md`, Abschnitt 11 (Grundriss, bei Erfüllung).
- **Konzept-Dokument:** neue Entscheidung; Abschnitt „Anforderungen und Tests“: ein Satz.

### L11 (Befund 11): Was bei einer Änderung an einem verbundenen Teil markiert wird. Gilt ab v0.2.

- **Regel:** Ändert sich ein Element, wird die Schnittstelle „zu prüfen“, an der es hängt, nicht die Elemente an ihren anderen Enden. Der Eintrag in der Prüfliste nennt die übrigen Enden. Ändert sich die Schnittstelle selbst, werden ihre Enden „zu prüfen“. Es bleibt bei einem Schritt.
- **Wo:** `01-datenschema.md`, Abschnitt 11.2.
- **Konzept-Dokument:** neue Entscheidung; Tabelle „Beziehungstypen“, Zeile „verbindet“, Spalte zur Ausbreitung: „Interface oder ein Ende geändert: Gegenseite prüfen.“ wird zu „Ein Ende geändert: die Schnittstelle prüfen; der Eintrag nennt die übrigen Enden. Schnittstelle geändert: ihre Enden prüfen (Entscheidung …).“

---

## Von der Sitzung gelöst

### L2 (Befund 2): Mengen beim Zusammenführen. Gilt ab v0.1c.

- **Regel:** Mengen, bei denen ein fehlendes Feld etwas anderes bedeutet als eine leere Menge, sind beim Zusammenführen ein unteilbares Feld: `variants` an Objekten und Verknüpfungen, und die Filter einer Ansicht (`relations`, `disciplines`, `layers`). Ändern beide Seiten ein solches Feld verschieden, ist das ein Konflikt. Element für Element zusammengeführt werden nur Mengen, bei denen „fehlt“ und „leer“ dasselbe heißen (`props.disciplines` eines Elements).
- **Zusatz:** Würde eine Menge `variants` dadurch leer, dass die andere Seite eine Variante gelöscht hat, ist das ein Konflikt und kein stilles „gilt für alle“.
- **Beleg:** So hat es der Versuch 2 gebaut (`docs/spikes/code/sync/src/merge3.ts`: jede Liste unteilbar). Die Regel „Element für Element“ für `variants` war nie getestet.
- **Wo:** `06-speicher.md`, Abschnitt 9, Regeln zum Zusammenführen („Was ein Feld ist“ und die Regel zu Verweisen auf Gelöschtes); `08-klaerungen.md`, Punkt 16: ein Satz, dass die Tests des Versuchs die Fassung „unteilbar“ belegen.

### L3 (Befund 3): Rechenregel der Prüfmarkierung. Gilt ab v0.2.

- **Regel:** Zu jedem überwachten Objekt ist ein bestätigter Stand gespeichert. Die Verknüpfung ist „zu prüfen“, wenn der bestätigte Stand eines überwachten Objekts **weder** zum Stand im letzten Sicherungspunkt **noch** zum aktuellen Arbeitsstand passt. Ein Objekt, das es im letzten Sicherungspunkt noch nicht gibt, wird nur mit dem Arbeitsstand verglichen.
- Eine Bestätigung schreibt den aktuellen Arbeitsstand. Eine neu angelegte Verknüpfung speichert beim Anlegen den aktuellen Arbeitsstand als bestätigt.
- **Folgen, die so gewollt sind:** Eine Änderung markiert erst nach dem nächsten Sichern (wie bisher). Nimmt der Nutzer sie vorher zurück, entsteht keine Markierung. Bestätigt er nach einer Anpassung, ist die Markierung sofort weg und kommt nach dem Sichern nicht wieder. Ändert er dasselbe Objekt nach der Bestätigung noch einmal, erscheint die Markierung sofort.
- **Wo:** `01-datenschema.md`, Abschnitt 11.2 (ersetzt den Satz „… wenn der Fingerabdruck eines überwachten Objekts im letzten Sicherungspunkt vom gespeicherten abweicht“ und ergänzt Bestätigung und Neuanlage).
- **Konzept-Dokument:** Abschnitt „Prüfmarkierung“, der Satz „Weicht im letzten Checkpoint ein wirkungsrelevantes Feld oder der Hash einer Datei davon ab, gilt die Verknüpfung als zu prüfen.“ wird zu: „Passt dieser Stand weder zum letzten Checkpoint noch zum aktuellen Arbeitsstand, gilt die Verknüpfung als zu prüfen.“ Keine neue Entscheidung nötig (technische Genauigkeit zu Nr. 48).

### L6 (Befund 6): Undo und Änderungen, die nicht vom Nutzer stammen. Gilt ab v0.1a (Bau des Undo), wirkt ab v0.1b.

- **Regel:** Undo nimmt nur die Felder zurück, die der Befehl geändert hat. Sind genau diese Felder inzwischen anders als nach dem Befehl, lehnt Undo ab und sagt, warum. Alle anderen Felder des Objekts bleiben, wie sie sind.
- Was die Anwendung selbst einträgt, weil sich etwas außerhalb geändert hat (ab v0.1b zum Beispiel die Prüfsumme einer Datei), kommt nie auf den Undo-Stapel.
- Der Änderungssatz darf weiter ganze Zeilen vorher und nachher festhalten; angewendet wird beim Undo aber nur der Unterschied je Feld.
- **Wo:** `02-befehle.md`, Abschnitt 6 (Undo und Redo) und die Beschreibung des Änderungssatzes; Plan AP3 (Inhalt und ein Abnahmepunkt: Undo nach einer fremden Änderung an einem anderen Feld desselben Objekts lässt diese stehen); `05-teststrategie.md`, Abschnitt 3: ein Gesetz dazu.

### L7 (Befund 7): Ansichten lösen keinen Konflikt aus. Gilt ab v0.1c.

- **Regel:** Objekte vom Typ `view` lösen beim Zusammenführen nie einen Konflikt aus. Haben beide Seiten dieselbe Stelle verschieden geändert, gewinnt der spätere Sicherungspunkt. Hat eine Seite die Ansicht gelöscht, gilt das Löschen.
- **Zusatz:** Eine Verknüpfung, deren Ende die andere Seite gelöscht hat, wird entfernt und gemeldet, auch wenn sie hier geändert wurde. Das ist kein Konflikt.
- **Wo:** `06-speicher.md`, Abschnitt 9, Regeln zum Zusammenführen.
- **Konzept-Dokument:** nichts. Die Regel macht Entscheidung 47 genauer („nur echte Überschneidungen“).

### L8 (Befund 8): Varianten.

- **L8a, gilt ab Formatversion 1:** „Je Beziehungstyp gibt es zwischen zwei Objekten höchstens eine Verknüpfung“ gilt nur unter Verknüpfungen, deren Varianten sich überschneiden. Eine Verknüpfung ohne Varianten-Vermerk gilt für alle Varianten und überschneidet sich mit jeder. Zwei Verknüpfungen mit getrennten Varianten-Mengen zwischen denselben Objekten sind erlaubt. Wo: `01-datenschema.md`, Abschnitt 5 und 6 (Regel und Laderegel „doppelte Verknüpfung“); `tools/handmodell-check/src/check.ts` (Prüfung auf doppelte Verknüpfungen entsprechend); `06-speicher.md`, Abschnitt 9 (doppelt angelegte Verknüpfung beim Zusammenführen: nur bei überschneidenden Varianten).
- **L8b, gilt ab v0.4 (Rechenregel, kein Feld):** Ein Element gilt für eine Variante nur, wenn auch sein übergeordnetes Element für sie gilt. Wo: `01-datenschema.md`, Abschnitt 11.5.
- **L8c, gilt ab v0.1a:** `object.delete` lehnt das Löschen einer Variante ab, solange ein Objekt oder eine Verknüpfung auf sie verweist. Die Rückfrage „Objekt löschen oder für alle gelten lassen“ kommt mit der Bedienung in v0.4. Wo: `02-befehle.md` (`object.delete`), `01-datenschema.md`, Abschnitt 11.5.

### L9 (Befund 9): Knotenpunkt einer Schnittstelle mit mehr als zwei Enden. Gilt ab v0.1a.

- **Regel:** Der Knotenpunkt gehört zum innersten Kasten, der alle Enden der Schnittstelle enthält. Seine gespeicherte Lage bezieht sich auf die linke obere Ecke dieses Kastens. Ist dieser Kasten zugeklappt, ist der Punkt unsichtbar. Liegt ein Ende in einem zugeklappten Unterkasten, endet die Linie an diesem Unterkasten.
- Ändert sich durch Umhängen oder durch ein neues Ende der innerste gemeinsame Kasten, entfällt die gespeicherte Lage des Punktes, wie bei einem umgehängten Element.
- Knoten der Ebenen „Funktionen“ und „Anforderungen“ gehören zu keinem Kasten. Ihre Lage bezieht sich auf die Zeichenfläche; sie liegen außerhalb des äußersten Kastens. Ihre Linien zu Elementen in zugeklappten Kästen enden am zugeklappten Kasten.
- **Beispieldaten:** In der Graph-Ansicht des Beispielprojekts darf kein Knotenpunkt auf der Fläche eines Unterkastens seines Kastens liegen. Lagen prüfen und, wo nötig, in freie Fläche legen.
- **Wo:** `01-datenschema.md`, Abschnitt 7.6 (Knotenlage, Regeln für die Lage); Plan AP10 (Vorgaben); `docs/design.md`, Frage 3 bleibt (Aussehen).

### L12 (Befund 12): Änderungen von außen bei ungespeicherten Schritten. Gilt ab v0.1a.

- **Regel:** Nach einer Änderung von außen werden nicht die Befehle erneut ausgeführt, sondern die gemerkten Änderungssätze der noch nicht gespeicherten Schritte auf den neu geladenen Stand angewendet, in ihrer Reihenfolge, je Feld wie bei L6. Das schließt Schritte von Undo und Redo ein. Lässt sich ein Änderungssatz nicht anwenden (das Objekt fehlt, ein betroffenes Feld ist anders), wird er ausgelassen, und die Anwendung sagt dem Nutzer, welcher Schritt nicht übernommen wurde. Danach sind die Undo-Stapel leer.
- **Wo:** `06-speicher.md`, Abschnitt 5; Plan AP6, Abnahmepunkt 7 (Wortlaut anpassen: auch ein ungespeichertes Undo geht nicht still verloren).

### L13 (Befund 13): Acht Lücken im Plan für v0.1a.

1. **Ausblenden eines Moduls:** AP7 bekommt einen Abnahmepunkt: Ist ein Modul ausgeblendet, fehlen seine Objekte in Listen, Graph und Suche, und Verknüpfungen dorthin werden als Zahl „ausgeblendet“ genannt (`03-module.md`, Abschnitt 5). AP9, AP10 und AP11 nennen im Inhalt, dass sie das beachten.
2. **Sicherungskopien:** AP5 bekommt Abnahmepunkte für die tägliche Kopie und das Aufbewahren von 14 Stück. Neuer Aufruf im Protokoll: `projects.restoreBackup` (`02-befehle.md`, Abschnitt 8): spielt die genannte Sicherungskopie ein, nach einer Kopie des jetzigen Stands. AP6 Teil b baut ihn; AP7 zeigt das Angebot, wenn ein Projekt nicht zu öffnen ist, und in der Projektliste.
3. **Rahmen für Umrechnungen:** Er wandert von AP3 nach AP2 (er ist eine reine Funktion des Kerns). AP5 hängt damit nur an AP2. Wellen und Schaubild im Plan bleiben richtig; Texte von AP2, AP3 und AP5 anpassen.
4. **Schema für AP2:** AP2 liest das Beispielprojekt mit dem Vergleichsschema aus `tools/handmodell-check/src/schema.ts` als Probedaten. AP4 bekommt einen Abnahmepunkt: Das wirksame Schema aus den drei Modulen ist mit dem Vergleichsschema gleich (ein Test vergleicht).
5. **AP3, Abnahmepunkt 4:** ergänzen: „bei gleichen vorgegebenen Kennungen und gleicher Uhr (Testhilfen)“.
6. **Sperre gegen doppeltes Öffnen:** AP5 bekommt einen Abnahmepunkt.
7. **Projekt aus der Liste entfernen:** neuer Aufruf `projects.remove` mit `{ projectId, deleteFiles }` (`02-befehle.md`, Abschnitt 8). Ohne `deleteFiles` verschwindet das Projekt nur aus der Liste. Mit `deleteFiles` kommt der Projektordner in den Papierkorb des Betriebssystems, über eine Schnittstelle, die `apps/desktop` bereitstellt. AP6 Teil b baut ihn, AP7 zeigt ihn in der Projektliste mit Rückfrage.
8. **Zwei Eingaben im Inspector (AP8):** der Schalter „Gesamtwert“ an einer Kenngröße und der Zeitpunkt einer Notiz.

### L14 (Befund 14): Importregeln für Tests und für Texte, die der Dienst speichert. Gilt ab v0.1a.

1. **Tests:** Die Importgrenzen gelten für den Produktcode. Testdateien (`*.test.ts`, `*.test.tsx`) dürfen zusätzlich das Testwerkzeug (Vitest, fast-check, Testing Library) und das Paket `testing` einbinden, sonst nichts über die Grenzen ihres Pakets hinaus. Die Prüfung „Kern importiert nur Zod“ meint den Produktcode. Wo: `04-code-aufbau.md`, Abschnitt 3; `CLAUDE.md`, Abschnitt 3, Regel 2 (ein Halbsatz); Plan AP1 (die Regeln in dependency-cruiser bilden das ab; der Test mit dem verbotenen Import bleibt).
2. **Texte, die gespeichert werden:** Der Dienst erfindet keine Texte der Oberfläche. Braucht ein Befehl einen Vorgabetext (Titel der ersten Graph-Ansicht beim Anlegen eines Projekts, Titel einer per Ziehen angelegten Schnittstelle), gibt die Oberfläche ihn in der Eingabe des Befehls mit; fehlt er, lehnt der Befehl ab. Was die Anwendung später selbst festhält (Einträge im Logbuch, Beschreibung automatischer Sicherungspunkte), speichert sie als Daten (Art und Angaben), nicht als fertigen Satz; die Oberfläche zeigt daraus den Text. Beschreibungen von Sicherungspunkten in Git sind ein fester englischer Wortlaut aus diesen Daten und kein Text der Oberfläche. Wo: `04-code-aufbau.md`, Abschnitt 3 oder 7; `02-befehle.md` (`projects.create`, `interface.connect`).

### L15 (Befund 15): Heikle Fälle in den Probedaten. Gilt ab v0.1a.

- **Beispielprojekt bleibt die Abbildung der Vorlage** mit 60 Objekten und 110 Verknüpfungen. Ergänzt wird nur, was nichts an Zahl und Aussage ändert: mindestens ein Zeichen außerhalb von ASCII, wo es fachlich richtig ist (zum Beispiel „×“ in einer Maßangabe statt „x“, falls dort eines steht; sonst ein passendes Zeichen in einer eigenen Notiz), und ein Zeilenumbruch in der Beschreibung einer eigenen Notiz. Keine erfundenen technischen Angaben. Quelle `tools/handmodell-check/src/tangara.ts` ändern, Daten neu erzeugen, Prüfwerkzeug laufen lassen; die Kennungen der vorhandenen Objekte dürfen sich nicht ändern.
- **Neues zweites Probeprojekt „Grenzfälle“**, beschrieben in `05-teststrategie.md`, Abschnitt 4 (als Auftrag an AP2, nicht jetzt als Daten): ein loses Element, eine Schnittstelle mit einem Ende, ein Kenngrößen-Wert als Eigenanteil neben einem Gesamtwert, Leistung und Kosten, ein Varianten-Vermerk an einer Verknüpfung, zwei Verknüpfungen zwischen denselben Objekten mit getrennten Varianten (L8a), Umlaute und mehrzeiliger Text, Schlüssel, die wie Zahlen aussehen (L16.4).
- **Abnahme der Stufe:** Der Ablauf in `05-teststrategie.md`, Abschnitt 5, legt zusätzlich ein loses Element und eine unvollständige Schnittstelle an, damit die Prüfleiste bei der Abnahme nicht leer bleibt, und beseitigt beide wieder. Plan AP12 nennt das.

### L16 (Befund 16): Kleine technische Punkte.

1. **Zähler bei Undo und Redo:** Beim Anwenden eines Änderungssatzes, vorwärts wie rückwärts, wird ein Zähler nie kleiner: Es gilt der größere aus dem jetzigen und dem festgehaltenen Wert. Wo: `02-befehle.md`, Abschnitt 6; `01-datenschema.md` bei den Zählern; `05-teststrategie.md`, Abschnitt 3: Gesetz „Zähler gehen nie zurück, auch nicht über Undo und Redo“.
2. **Zähler nach dem Zurücksetzen auf einen früheren Sicherungspunkt (v0.1c):** Der höhere Zähler bleibt. Wo: `06-speicher.md`, Abschnitt 9.
3. **Schreibvormerkung:** Auch `project.json` und `schema.json` werden über eine Datei mit der Endung `.next` geschrieben; die Ausnahmeliste nennt das Muster für alle Dateien in `.platform/`. Die Vormerkung nennt jede Datei des Schreibvorgangs mit der Prüfsumme ihres neuen Inhalts. Beim Aufräumen nach einem Absturz tauscht die Anwendung eine `.next`-Datei nur, wenn ihre Prüfsumme zur Vormerkung passt; alle anderen `.next`-Dateien löscht sie. Das Löschen der Vormerkung wird wie ihr Anlegen auf die Platte gezwungen. Wo: `06-speicher.md`, Abschnitt 4 und die Ausnahmeliste in Abschnitt 8; Plan AP5 (Abnahmepunkt: alte Vormerkung trifft auf fremde `.next`-Dateien).
4. **Reihenfolge der Schlüssel:** Die Schreibfunktion setzt die Zeichenkette selbst in der Reihenfolge nach Zeichen zusammen und verlässt sich nicht auf die Reihenfolge der Schlüssel in einem JavaScript-Objekt (die ordnet Schlüssel, die wie ganze Zahlen aussehen, von selbst nach vorn). Wo: `01-datenschema.md`, Abschnitt 4 (Hinweis); `05-teststrategie.md`, Abschnitt 3 (Probefall `{"10":1,"9":2}`); **`tools/handmodell-check/src/canonical.ts` berichtigen** und mit beiden Fällen aus dem Bericht prüfen (`{"10":1,"9":2}` muss als richtig gelten, `{"9":2,"10":1}` als falsch).
5. **Zwei weitere kaputte Fälle:** Dieselbe Kennung in zwei verschiedenen Dateien: beide Zeilen werden beiseitegelegt, Befund, das Projekt öffnet. Die Zeile des Wurzelelements ist beschädigt: **Berichtigt am 21.12.2026 beim Nachlesen**, weil die erste Fassung („öffnet nicht“) der verbindlichen Regel 5 widersprach (eine beschädigte Zeile blockiert nie das Projekt). Jetzt: Die Zeile wird isoliert, das Projekt öffnet mit einem Ersatz für das Wurzelelement (gleiche Kennung, Titel des Projekts, nächstes Kürzel; Eintrag der Anwendung, nicht auf dem Undo-Stapel), der Aufbau bleibt erhalten; Befund der Stufe „Problem“ und Angebot, die letzte Sicherungskopie einzuspielen. Wo: `01-datenschema.md`, Abschnitt 6; `05-teststrategie.md`, Abschnitt 4 (Tabelle).
6. **Zusammenführen, zwei Fälle:** Bei symmetrischen Beziehungstypen zählt die Richtung auch beim Erkennen doppelt angelegter Verknüpfungen nicht. Beiseitegelegte, unlesbare Zeilen werden als Text zusammengeführt: Jede verschiedene Zeile bleibt einmal erhalten. Wo: `06-speicher.md`, Abschnitt 9.
7. **Große Dateien (v0.1c):** Wird eine Endung nachträglich zur „großen Datei“, gilt das für neue Fassungen; schon gesicherte Fassungen bleiben, wie sie sind, und die Prüfung vor dem Hochladen nimmt sie aus. Der Abgleich beim Start erkennt Platzhalter nicht geladener großer Dateien und hält sie nicht für geändert. Wo: `06-speicher.md`, Abschnitt 8 und 9.
8. **Abgeschaltetes Fachmodul (v0.5):** Angaben eines abgeschalteten Moduls sind keine „unbekannten Felder“ und erzeugen keinen Befund je Feld. Die Anwendung kennt die Felder aller Module, die sie mitbringt. Wo: `03-module.md`, Abschnitt 5; `01-datenschema.md` bei den unbekannten Feldern.
9. **Währung:** `project.json` bekommt das freiwillige Feld `currency` (dreistelliges Kürzel nach ISO 4217). Fehlt es, gilt `EUR`. Gebraucht ab v0.3. Wo: `01-datenschema.md`, Abschnitt 9.1 (Feldliste, Reihenfolge) und bei den Kenngrößen; `tools/handmodell-check` (Feldreihenfolge der Projektdatei, falls dort festgelegt).

---

## Die acht Fragen des Logik-Prüfers

Sie betreffen spätere Stufen. Sie werden nicht jetzt entschieden, sondern als Vormerkung mit Vorschlag festgehalten, damit die jeweilige Stufe sie klärt: neuer Teil 3 „Vormerkungen aus der Logik-Prüfung“ in `docs/architecture/08-klaerungen.md`.

| Nr. | Stufe | Frage | Vorschlag |
| --- | --- | --- | --- |
| 1 | v0.1c | Datei hier umbenannt, dort geändert | Die Anwendung löst es über das Artefakt auf: neuer Pfad, neuer Inhalt. Als Ablauf in die Tests von v0.1c |
| 2 | v0.4 | Abspalten für eine Variante: woher kommt der alte Stand? | Abspalten geschieht vor der Änderung, oder der Befehl nimmt den Stand aus dem letzten Sicherungspunkt |
| 3 | v0.4 | Version als Zeile im Modell und als Marke in Git | Maßgeblich ist die Marke in Git; die Zeile wird daraus wiederhergestellt |
| 4 | v0.2 | Löschen und neu anlegen umgeht die Markierung | So gewollt; die Vorschau beim Löschen warnt. In v0.2 am Beispielprojekt prüfen |
| 5 | v0.2, v0.3 | Für welche Variante wird gerechnet, solange es keinen Umschalter gibt? | Für alles, was für alle Varianten gilt, plus die erste Variante der Liste; in v0.2 festlegen |
| 6 | v0.3 | Baugruppe ohne eigenen Wert: fehlend oder null? | Null Eigenanteil; „ohne Gewicht“ zählt nur Elemente ohne Unterelemente |
| 7 | v0.2 | Geänderter Testfall: bleibt das letzte Ergebnis gültig? | Nein; das Kriterium des Testfalls gehört zu den Feldern, die ein Ergebnis veralten lassen |
| 8 | v0.1b | Gelöschte Arbeitsdatei ohne Verlauf | Die Anwendung löscht Dateien in v0.1b über den Papierkorb des Betriebssystems. Gilt als Regel ab v0.1b (`06-speicher.md`, Abschnitt 8) |

---

## Konzept-Dokument: was einzutragen ist

1. Tabelle „Entscheidungen“, neue Zeilen nach der letzten vorhandenen Nummer, je „Entschieden am 21.12.2026: …“, in dieser Reihenfolge: L1, L4, L5, L10, L11 (Entscheidungen des Nutzers), danach eine Sammelzeile: „Prüfung nach Stufe 0: Unstimmigkeiten und technische Befunde hat die Sitzung im Auftrag des Nutzers entschieden; die Liste steht im Code-Repository in docs/pruefung/README.md.“
2. Die bei L1, L3, L4, L5, L10 und L11 genannten Stellen im Text.
3. Tabelle „Stand“: neue Zeile „Prüfung nach Stufe 0“ mit „Erledigt am 21.12.2026 …“ (erst ganz am Schluss, durch die Sitzung).
