# Auftrag AP3 Linien weichen Kästen aus

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/03-linien` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap03-bericht.md` in deinem Zweig |
| Runde | 3 (Korrektur; die Abschnitte „Korrektur, Runde 1“, ihr Nachtrag, „Korrektur, Runde 2“ und „Korrektur, Runde 3“ stehen am Ende; es gilt der letzte) |

## 1. Ziel

Im Systemgraph läuft heute eine Linie auf dem kürzesten rechtwinkligen Weg von Kasten zu Kasten, auch mitten durch einen dritten Kasten hindurch. Der Nutzer hat entschieden, dass Linien den Kästen ausweichen sollen (Entscheidung Nr. 91, P4). Am Ende dieses Pakets läuft keine Linie mehr durch einen Kasten, den sie nicht verbindet, und der Graph ist dabei so schnell wie vorher.

Dieses Paket baut zur Probe zugleich mit AP5b (Entscheidung Nr. 90 des Nutzers). Es berührt keine Datei, die AP5b berührt.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt AP3 und Abschnitt 4 („Die Probe mit zweien“)
3. `docs/design.md`, Abschnitt 9 ganz, vor allem 9.4 (Linien, mit dem neuen Absatz „Ausweichen“), 9.5 (zusammengefasste Linie), 9.6 (Knotenpunkt), 9.9 (Ebenen), 9.12 (Bewegung und Rückfall); dazu „Änderungen seit der Design-Runde“, die Zeilen vom 22.12. und 28.12.2026 zu 9.4
4. `docs/architecture/05-teststrategie.md`, Abschnitt 6: die vier Zeilen zum Systemgraph und die drei Hinweise darunter
5. `docs/spikes/01-graph-editor.md`: was der Versuch über Bildzeiten und Linien gefunden hat
6. `docs/architecture/01-datenschema.md`, Abschnitt 7.6: die Regeln für die Lage, für Linien an zugeklappten Kästen und für den Knotenpunkt
7. `docs/plan/v0.1a/status-am-ende.md`, Entscheidung L-39 (Beschriftungen) und in „Was offen bleibt“ die Zeile zum Namen eines Knotenpunkts, der an einen Kasten stößt

Bei Bedarf:

- `docs/plan/v0.1a/ap10-bericht.md` und `ap10-pruefung.md`: wie der Graph gebaut wurde, was die Prüfung an Linien und Beschriftungen fand
- `docs/plan/v0.1a/ap12-messwerte.md` und `zeitgrenzen.md`: die gemessenen Bildzeiten auf Linux, Mac und Windows
- `docs/design/muster/03-systemgraph.html`: das freigegebene Muster

## 3. Umfang

Enthalten: der Inhalt von AP3 im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Die Regel** steht in `docs/design.md`, 9.4, „Ausweichen“. Kurz: Eine Linie läuft nicht durch einen Kasten, den sie nicht verbindet, und nicht an dessen Rand entlang; sie führt rechtwinklig um ihn herum, mit mindestens `graph.edge.clearance` (8 px) Abstand. Von den freien Wegen gilt der mit den wenigsten Ecken, bei gleich vielen der kürzeste. Ein Subsystem, in dem eines ihrer Enden liegt, darf sie durchqueren; ein fremdes Subsystem ist ein Kasten wie jeder andere. Linien dürfen einander kreuzen. Gibt es keinen freien Weg, läuft sie wie bisher.
2. **Was ein Kasten ist:** jeder Kasten eines Elements, jedes zugeklappte und jedes fremde aufgeklappte Subsystem, jeder Knoten einer Ebene („Functions“, „Requirements“), der Knotenpunkt einer Schnittstelle mit seinem Namen. Der Name eines Knotenpunkts stößt heute manchmal an einen Kasten; das behebst du mit, wenn es sich aus der Führung ergibt, sonst nennst du es im Bericht.
3. **Was bleibt, wie es ist:** Eine Linie setzt in der Mitte einer Seite an (9.4); mehrere Linien zwischen denselben zwei Kästen laufen nebeneinander und nie aufeinander; die zusammengefasste Linie (9.5); Linien an zugeklappten Subsystemen (`01-datenschema.md`, 7.6); die Beschriftung liegt auf ihrer Linie, ist nie breiter als die freie Strecke und liegt nie unter einem Kasten (L-39). An welcher Seite eine Linie ansetzt, darfst du ändern, wenn sie sonst nicht frei wegkommt; begründe die Regel dafür im Bericht.
4. **Beim Ziehen** folgen die Linien dem gezogenen Kasten, in jedem Bild. Auch Linien, die den gezogenen Kasten nicht verbinden, weichen ihm aus. Hält das die Zeitgrenze nicht, hältst du an und meldest es mit Messwerten und Möglichkeiten (Abschnitt 9); du lockerst keine Grenze und lässt keine Regel still weg.
5. **Die automatische Anordnung** („Arrange“) bleibt, wie sie ist; sie ordnet Kästen, nicht Linien. Nach ihr gilt dieselbe Führung.
6. **Der benannte Wert** `graph.edge.clearance` (8 px) kommt in `docs/design/tokens/base.tokens.json`, mit deutscher Beschreibung wie die Nachbarn; daraus erzeugst du neu: `docs/design/tokens/tokens.css`, die Blöcke in `docs/design.md` (`node docs/design/tokens/build-doc.mjs`), `packages/ui/src/tokens/tokens.css` und `values.ts` (Skript `design` in `apps/desktop`).
7. **Das Verfahren** wählst du. Es ist eine reine Funktion ohne React und ohne Bibliothek: Kästen und Enden hinein, Wege heraus, bei gleicher Eingabe dasselbe Ergebnis. Es sitzt hinter der Stelle, an der heute `routes.ts` die Wege bildet, damit es sich austauschen lässt. Was sich beim Ziehen nicht ändert, wird nicht neu gerechnet.

Nicht enthalten, auch wenn es naheliegt:

- Linien auseinanderziehen, die sich kreuzen oder ein Stück gemeinsam laufen, über das hinaus, was heute gilt.
- Linien von Hand führen (Knickpunkte ziehen). Das Datenformat bekommt nichts Neues; gespeichert wird weiter nur die Lage der Kästen.
- Die Ebene „Files“ (AP8) und alles zu Dateien.
- `packages/core`, `packages/host`, `packages/store`, `packages/protocol`, `tools/`, `.github/`.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/ui/src/graph/**` | alles andere | `docs/design/tokens/base.tokens.json`: nur der eine neue Wert |
| `packages/modules/architecture/src/ui/**`, soweit der Graph es verlangt | | `docs/design/tokens/tokens.css`, `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/values.ts`: nur neu erzeugt, nie von Hand |
| `apps/desktop/e2e/graph*.test.ts`, `arranged-label.test.ts`, `graph-bench.ts` und neue Dateien dort für die Geometrie und die Bilder | | `docs/design.md`: nur die erzeugten Blöcke, über `build-doc.mjs` |
| `docs/plan/v0.1b/ap03-bericht.md`, `docs/plan/v0.1b/ap03-messwerte.md` (Rohdaten), Bilder unter `docs/plan/v0.1b/bilder/` | | |

AP5b baut zur selben Zeit in `packages/store/`, `packages/core/src/ports/` und `packages/testing/`. Du fasst dort nichts an. `pnpm-lock.yaml` ändert sich in diesem Paket nicht.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `packages/ui/src/graph/routes.ts` | Der Weg jeder Linie: von der Mitte einer Seite zur Mitte einer anderen, rechtwinklig; mehrere Linien zwischen denselben Kästen auf eigenen Bahnen; ein Weg wird wiederverwendet, solange sich seine zwei Kästen nicht bewegt haben | AP10 von v0.1a |
| `packages/ui/src/graph/step-path.ts` | Die eine Stelle, an der die Ableitung des Graphen React Flow benutzt (der rechtwinklige Weg) | AP10 |
| `packages/ui/src/graph/labels.ts` | Wo die Beschriftung einer Linie steht: mittig, nie breiter als die freie Strecke, nie unter einem Kasten | AP10, Nachprüfung |
| `packages/ui/src/graph/structure.ts`, `placement.ts`, `geometry.ts` | Was der Graph zeigt (Kästen, Linien, Ebenen), wo jeder Kasten auf der Zeichenfläche liegt, Punkte und Rechtecke | AP10 |
| `packages/ui/src/graph/line-views.tsx`, `merged-links.tsx` | Die Linien und was auf ihnen steht; die zusammengefasste Linie | AP10 |
| `packages/ui/src/graph/routes.test.ts`, `labels.test.ts`, `placement.test.ts` | Die Tests dazu | AP10 |
| `apps/desktop/e2e/graph-speed.test.ts`, `graph-bench.ts` | Die Bildzeiten im echten Fenster: 500 sichtbare Kästen, 141 Kästen im großen Projekt, erste Darstellung; seit AP1 mit der Eichung am Tempo des Rechners | AP10, AP12, AP1 von v0.1b |
| `apps/desktop/e2e/graph-look.test.ts`, `arranged-label.test.ts` | Bilder des Graphen und die Lage der Beschriftungen an der gebauten Anwendung | AP10, AP12 |
| `docs/handmodell/projekt/` | Das Beispielprojekt mit 22 Elementen und 13 Schnittstellen, fünf davon mit mehr als zwei Enden; dicht genug, dass heute Linien durch Kästen laufen | Stufe 0 |

Seit AP1 dieser Stufe laufen `pnpm test` und `pnpm test:app` über eine Sperre: Auf dem Rechner läuft nur ein voller Lauf zugleich. Während dieses Pakets baut AP5b daneben; dein voller Lauf wartet, wenn seiner läuft. Nenne im Bericht je vollem Lauf: Beginn, Wartezeit an der Sperre, Dauer. Starte volle Läufe im Hintergrund und mit genug Zeit: Das Warten zählt mit (bis zu 60 Minuten), und ein Aufruf im Vordergrund endet nach höchstens 10 Minuten. Endet ein Lauf mit „NOT RUN“ (Ausgang 75), ist er nicht gelaufen: wiederholen, nicht als bestanden melden. Wie lange du gewartet hast, steht in `/tmp/platform-full-runs.jsonl`.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Schreibst du einen neuen Test mit Zeitgrenze, nimmt er `limitHere` und `speedOf` (`apps/desktop/e2e/time-limits.ts`, `computer-speed.ts`) und vergleicht mit `startComparison()` (Rechnen, Schreiben) oder `compareDrawing(app)` (Zeichnen), nie im Prozess oder Fenster der Anwendung; beide schließt er vor der Anwendung. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert (`usual`) wird geändert; scheitert eine Messung, die du nicht verursacht hast, meldest du sie mit ihren Werten.

Aus AP2 dieser Stufe (31.12.2026), für die Probe mit zweien: `pnpm check` und ein Bau laufen ohne Sperre. Fährt der andere Bau-Agent sie gerade, kann ein einzelner Test in `pnpm test` in die allgemeine Grenze von 5 s laufen (einmal gesehen: 5,3 s statt 0,5 bis 0,8 s). Das ist Überlast, kein Fehler im Code: Wiederhole den Lauf und nenne im Bericht Uhrzeit, Test und Dauer; keine Grenze wird deshalb geändert. Fahre `pnpm test:app` am Ende zweimal ganz: Ein Test, der vom Zeitpunkt abhängt, zeigt sich nicht in jedem Lauf. Scheitert ein Test nur manchmal, wiederhole ihn allein, auf deinem Stand und auf der Basis, bevor du etwas änderst, und nenne die Zahlen. AP2 hat im Graph geändert: Die Aktionen des Graphen meinen nur, was er zeigt (`shownIn(structure)`, `DeleteShown`, `isPartial`), „Link to“ holt den Kasten in den Ausschnitt (`bringIntoView`), und nach „New interface“ werden Tasten gehalten (`graph/early-keys.ts`); lies `docs/plan/v0.1b/ap02-bericht.md`, Abschnitt 9 („Für die Nachbarn“). Am Mac lag „Kasten ziehen“ bei 500 Kästen im letzten Lauf bei GitHub bei 50,3 ms (Grenze 50,5; in den Läufen davor 33,1 und 33,4): Dein Paket darf das Ziehen nicht langsamer machen; die Leitung liest diesen Wert in jedem Mac-Lauf.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP3, Punkte 1 bis 4. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Zuerst der Test, der den Fehler zeigt:** Ein Test an der Geometrie lädt das volle Beispielprojekt in der Lage, in der es im Repository liegt, und zählt die Linien, die einen Kasten kreuzen, den sie nicht verbinden. Er scheitert vor deiner Änderung; nenne die Zahl im Bericht.
- **Punkt 1 (Geometrie):** Derselbe Test zeigt danach null, und zwar für das Beispielprojekt aufgeklappt, mit zugeklappten Subsystemen, mit beiden Ebenen eingeschaltet und nach „Arrange“. Dazu ein Eigenschaftstest mit festem Startwert: Für zufällig gelegte Kästen, die einander nicht überdecken, kreuzt kein Weg einen fremden Kasten, hält den Abstand ein, und es gibt keinen freien Weg mit weniger Ecken. Überdecken sich Kästen, gilt der alte Weg, und nichts stürzt ab.
- **Punkt 2 (Zeitgrenzen):** `graph-speed` besteht auf dem Rechner der Sitzung, und der Bericht zeigt mit Rohdaten in `ap03-messwerte.md` die Bildzeiten vorher und nachher für: Verschieben, Zoomen, Ziehen eines Kastens und eines Subsystems bei 500 sichtbaren Kästen; die 141 Kästen im großen Projekt; die erste Darstellung. Auf Mac und Windows misst der Lauf bei GitHub mit dem Etikett `voll`, den die leitende Sitzung anstößt. Miss zusätzlich die reine Funktion allein: 500 Kästen mit ihren Linien, einmal ganz und einmal nach dem Verschieben eines Kastens.
- **Punkt 3 (Beschriftungen):** Die Tests zu L-39 bestehen unverändert; `arranged-label.test.ts` besteht.
- **Punkt 4 (Bild für den Nutzer):** Zwei Bilder des vollen Beispielprojekts bei 1440 × 900 in doppelter Auflösung, hell: einmal vom Stand vor deiner Änderung (von der Basis gebaut), einmal danach, derselbe Ausschnitt. Lege sie unter `docs/plan/v0.1b/bilder/ap03-vorher.png` und `ap03-nachher.png` ab und sieh sie dir selbst an: Folgt man jeder Linie mit dem Auge von Ende zu Ende?
- **Beim Ziehen:** Ein Test an der gebauten Anwendung zieht einen Kasten quer über den Graph und prüft in mehreren Zwischenlagen, dass keine Linie einen fremden Kasten kreuzt.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Die Regel und der neue benannte Wert stehen in `docs/design.md`, 9.4 (Zeile vom 28.12.2026). Trägt der Wert von 8 px am Bildschirm nicht, änderst du ihn nicht still: Du meldest es mit einem Bild und einem Vorschlag.
- Die Zeitgrenzen des Graphen gelten unverändert (`05-teststrategie.md`, Abschnitt 6). Keine wird angehoben.
- Kein neues Paket. Eine Bibliothek für die Führung von Linien ist nicht erlaubt, auch nicht ELK im Arbeiter dafür: Die Führung muss in jedem Bild beim Ziehen mitlaufen.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur oder das Design passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Die Zeitgrenze beim Ziehen hält nicht. Dann meldest du mit Messwerten, was geht: zum Beispiel die Führung beim Ziehen nur für die Linien des gezogenen Kastens in jedem Bild und für die übrigen beim Loslassen. Die leitende Sitzung entscheidet oder fragt den Nutzer; du baust nicht von selbst die schwächere Fassung.
- Das Ergebnis sieht im Beispielprojekt schlechter aus als vorher (mehr Ecken, Linien schwerer zu verfolgen). Dann meldest du es mit beiden Bildern.
- Ein voller Testlauf scheitert an einer Zeitgrenze, während AP5b daneben baut. Dann meldest du es sofort mit Uhrzeit (`date -u`) und der Ausgabe; das ist ein Zeichen für die Probe mit zweien.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (01.01.2027)

Der Lauf bei GitHub auf `38551a4` (Lauf 53075046670) ist auf Linux grün, auf **Mac und Windows rot, beide am selben Test**. Die Eingangskontrolle der Leitung läuft noch; der Prüfbericht steht noch aus. Diese Runde beginnt trotzdem jetzt, weil die Ursache Zeit braucht. Was die Prüfung findet, kommt als Nachtrag zu dieser Runde (K3 und folgende); arbeite bis dahin an K1 und K2.

Du arbeitest im selben Zweig `ap/v0.1b/03-linien` weiter, ab `38551a4`. Jede Behebung beginnt mit einem Test, der den Fehler zeigt und vorher scheitert.

### K1 (muss): Ein sehr großes Projekt öffnet zu langsam

`apps/desktop/e2e/table-speed.test.ts`, „5,000 rows move evenly, and only those in sight are drawn“: Der erste Schritt, der Klick auf „Elements“ direkt nach dem Öffnen des Projekts mit 10.400 Objekten (5.000 Elemente) und 15.000 Verknüpfungen, kommt auf Mac und Windows in 10 s nicht an (`locator.click: Timeout 10000ms exceeded`, „waiting for element to be visible, enabled and stable“). Das Projekt öffnet im Systemgraph.

| System | vor dem Paket (`table-speed.test.ts` ganz; der eine Test) | mit dem Paket |
| --- | --- | --- |
| Mac bei GitHub | 25,0 und 30,5 s; 17,8 und 20,3 s | rot nach 10 s am ersten Klick |
| Windows bei GitHub | 24,9 s; 16,4 s | rot nach 10 s am ersten Klick |
| Linux bei GitHub | 22,6 s; 16,2 s | 25,0 s; 19,6 s (grün, aber 3,4 s länger) |

Die Bildzeiten bei 500 Kästen sind auf Mac und Windows unverändert (Mac, 95 % der Bilder: 19,5; 34,8; 19,1; 19,0 ms). Die Protokolle liegen in `/tmp/claude-0/s/217207265439/scratchpad/ci/`: `ap03-mac.txt`, `ap03-win.txt`, `ap03-linux.txt`, zum Vergleich `ap05b-mac.txt`, `ap05b-win.txt`, `ap05b-linux.txt` (der Stand ohne dein Paket).

Verlangt:

- Miss zuerst: die Zeit vom Öffnen dieses Projekts bis das Fenster wieder reagiert, auf der Basis (`5b25737`) und auf deinem Stand, und wohin sie geht (Suche nach Wegen, Hindernisse sammeln, Lage der Knotenpunkte, Zeichnen). Rohdaten in `ap03-messwerte.md`.
- Die Arbeit für die Wege der Linien bekommt eine Obergrenze, die nicht von der Größe des Projekts abhängt: Das Fenster darf beim Öffnen und beim Wechsel der Ansicht nicht länger stehen als vor dem Paket (auf diesem Rechner höchstens 10 % mehr für dieses Projekt). Wie du das erreichst, entscheidest du und begründest es: etwa nur für die Linien suchen, die zu sehen sind; über mehrere Bilder verteilen; ab einer Größe beim alten Weg bleiben. Was der Nutzer davon sieht (etwa Linien, die erst gerade laufen und dann ausweichen), nennst du im Bericht mit Bild.
- Ein Test hält es fest: Er scheitert auf deinem jetzigen Stand und besteht danach, auch auf einem langsameren Rechner (nimm `limitHere` und `speedOf`, wenn er eine Zeit misst). Die Frist von 10 s in `table-speed.test.ts` und jede Grenze aus `05-teststrategie.md`, Abschnitt 6, bleiben, wie sie sind.
- Sieh nach, ob dasselbe beim Ziehen, Zoomen und bei „Arrange“ in einem sehr großen Graph gilt (mehr als 500 Kästen), und nenne die Zahlen.

### K2 (muss): Zwei Beschriftungen überdecken sich

Im Bild `ap03-nachher.png` liegt „USB D+ / D-“ zum Teil auf „Stereo, amplifier gain 2“ (dein Bericht, Abschnitt 9, Punkt 3). Das Bild geht an den Nutzer; eine Beschriftung, die eine andere überdeckt, kann niemand lesen.

Festlegung der Leitung (kommt in `docs/design.md`, 9.4): **Eine Beschriftung liegt nie auf einer anderen Beschriftung und nie auf dem Namen eines Knotenpunkts.** Haben zwei nicht beide Platz, bleibt die an der Linie stehen, die zuerst kommt (feste Reihenfolge, damit das Bild sich nicht bei jeder Kleinigkeit ändert); die andere entfällt an der Linie und steht im Tooltip, wie schon heute, wenn der Platz fehlt. Mit Test am Beispielprojekt (kein Paar überdeckt sich: aufgeklappt, zugeklappt, beide Ebenen, nach „Arrange“) und einem Eigenschaftstest. Das Paar, das sich schon vor dem Paket überdeckte, gehört dazu. Nenne im Bericht, welche Beschriftungen danach im Tooltip stehen, und mach die zwei Bilder für den Nutzer neu.

### Am Ende

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` einmal ganz (volle Läufe im Hintergrund; daneben laufen Prüfungen); Dauern und Wartezeiten in den Bericht.
- Der Bericht bekommt einen Abschnitt „Runde 1“: je K-Nummer der Test, der vorher scheiterte, und was geändert ist. Die Zeile „Runde“ im Kopf wird 1, „Geprüfter Commit“ der neue.
- Lade in einem Zug hoch, wenn du fertig bist (am Pull Request Nr. 24 startet jeder Upload einen vollen Lauf auf drei Systemen); nach 45 Minuten spätestens den Zwischenstand.
- Eigene Ablage im Notizordner der Sitzung: nur unter `/tmp/claude-0/s/217207265439/scratchpad/ap03/`.
- Abschlussmeldung: höchstens 12 Zeilen.

### Nachtrag zur Korrektur, Runde 1 (01.01.2027, 03:00 UTC): was die Prüfung gefunden hat

Der Prüfbericht ist da: **nicht bestanden**, 2 „muss“, 6 „sollte“ (`docs/plan/v0.1b/ap03-pruefung.md` im Zweig `stufe-v0.1b`; lies ihn ganz, auch die Antworten a bis h; die Belege liegen unter `/tmp/claude-0/s/217207265439/scratchpad/ap03-pruefung-*`). Die Architektur ist eingehalten, alle vier Abnahmepunkte sind auf Linux erfüllt, und der Prüf-Agent hat keinen Fehler in der Führung gefunden. Diese Punkte kommen zu K1 und K2 dazu:

| Nr. | Befund der Prüfung | Was verlangt ist |
| --- | --- | --- |
| K3 | 1 (muss): `routes-any.test.ts:33-48`, `:230-231` | Der Eigenschaftstest erreicht auch Wege mit drei und vier Ecken und die Suche im Gitter: dichtere Lagen (schmale Lücken, große Kästen, mehr Linien), ein fester Fall mit mehr als vier Ecken, ein Fall ohne freien Weg ohne überdeckte Kästen. Die vier Gegenproben des Prüfberichts (Abschnitt 3, die fett gesetzten Zeilen) scheitern danach; führe sie aus. Achte auf die allgemeine Grenze von 5 s je Test |
| K4 | 2 (muss): Bericht und Messwerte | Jede Aussage des Berichts stimmt mit `ap03-messwerte.md`: „Alle anderen Messungen sind gleich oder besser“ und „Das war vorher ebenso“ stimmen nicht (Prüfbericht, Abschnitt 5); berichtige sie mit den Zahlen. Die Zahlen ohne Rohdaten („rund 10 ms im Fenster“, „90 Paare“, „je 1.500 Lagen“, „33,3 ms“, „rund 300 von 609“) bekommen Rohdaten oder entfallen |
| K5 | 3: `line-way.ts:143-171`, `detour.ts:247-300`, `way-room.ts:88-127` | Die Suche hat eine Obergrenze je Linie (der Prüf-Agent misst für eine einzige Linie 2,7 / 11,4 / 56,1 ms bei 25 / 50 / 100 Kästen je Reihe); danach gilt der letzte bekannte oder der direkte Weg. Das gehört zu K1; nenne die Grenze und begründe sie mit einer Messung |
| K6 | 4: „150 of 5,000: subsystem“ | Ein Subsystem im großen Projekt zu ziehen zeigt wieder so viele Bilder wie vor dem Paket (68 bis 78 in 1,5 s; jetzt 52 bis 60). Der Weg, den der Nutzer nicht sieht, geht vor: Linien, deren beide Enden mit dem gezogenen Subsystem wandern, werden verschoben statt neu gesucht. Reicht das nicht, melde es mit Zahlen; an der Grenze und am Test wird nichts geändert. Nenne im Bericht die Zahl der Bilder, nicht nur den Median |
| K7 | 5 und Antwort h: `labels.ts:141-167` | Eine Beschriftung versucht auf ihrer Linie mehr als eine Stelle, bevor sie in den Tooltip geht: „I2S, MCLK GPIO0 …“ hat auf ihrem senkrechten Stück zweimal volle 140 px frei. Bei 500 Kästen sind danach nicht weniger Beschriftungen zu sehen als vor dem Paket (474 von 477), soweit K2 es erlaubt; nenne die Zahl |
| K8 | 6: `line-views.tsx:108-122`, `graph.css:435` | Keine Linie endet am Bildschirm im Leeren: Wo eine zusammengefasste Linie (9.5) eine andere ganz verdeckt (Bild `ap03-pruefung-head-collapsed-crop2.png`: unter dem zugeklappten Mainboard ist 176 px weit keine Linie zu sehen, „Battery connection“ endet im Leeren), bleibt die verdeckte erkennbar. Nimm den kleinsten Eingriff (etwa die Reihenfolge beim Zeichnen), ohne das Aussehen der zusammengefassten Linie zu ändern; geht es nicht ohne, melde es mit Bild und Vorschlag |
| K9 | Antwort g (3) | Eine Linie läuft nicht längs durch die Kopfzeile eines Subsystems (sie streicht sonst dessen Titel durch, wie heute „Tangara“); kreuzen darf sie die Kopfzeile. Wenn das mit der vorhandenen Regel „nicht an einem Rand entlang“ klein zu haben ist, bau es mit Test; wenn nicht, melde, was es kostet |

**Von der Leitung entschieden, für dich ohne Arbeit:** Die zwei Abweichungen vom Wortlaut von 9.4 (Antwort g: ist der direkte Weg frei, bleibt er, auch wenn ein freier Weg mit weniger Ecken existiert; 16 px gerades Stück am Ende gehen vor dem kürzeren Weg) bleiben, wie du sie gebaut hast; die Leitung trägt sie mit deinen Punkten 2 bis 7 aus Abschnitt 5 in `docs/design.md`, 9.4, ein. Dass Knotenpunkte ohne gespeicherte Lage jetzt anders liegen (Antwort e), bleibt; nenne im Bericht auch den höheren Rahmen des Geräts.

**Nicht in dieser Runde:** Linien, die in derselben Gasse aufeinander liegen, nebeneinander zu legen (Befund 6, erster Teil: Die gemeinsame Strecke ist um 43 % bis 169 % gewachsen). Das war nicht im Auftrag; die Leitung legt es dem Nutzer mit den Bildern vor. Miss aber für den Bericht an deinem Endstand die Strecke, auf der Linien ohne gemeinsames Ende aufeinander liegen, vorher und nachher, in den drei Lagen des Prüfberichts.

Reihenfolge: K1 mit K5, dann K2 mit K7, K3, K6, K8, K9, zuletzt K4 und die Bilder. Dauert die Runde länger als 45 Minuten, lade Zwischenstände hoch, wie bisher.

## Korrektur, Runde 2 (01.01.2027)

Die Nachprüfung auf `4c27d70` hat ergeben: **nicht bestanden**, 1 „muss“, 4 „sollte“ (`docs/plan/v0.1b/ap03-pruefung.md` im Zweig `stufe-v0.1b`, Abschnitt „Nachprüfung AP3, Runde 1“; lies ihn ganz; die Belege liegen unter `/tmp/claude-0/s/217207265439/scratchpad/ap03-nachpruefung-*`). Acht der neun Punkte aus Runde 1 sind behoben, alle Gegenproben scheitern jetzt. Der Lauf bei GitHub auf `4c27d70` ist auf Linux, Windows und Mac grün (Lauf 53094088739), die Eingangskontrolle der Leitung bestanden.

Du arbeitest im selben Zweig `ap/v0.1b/03-linien` weiter, ab `4c27d70`. Jede Behebung beginnt mit einem Test, der den Fehler zeigt und vorher scheitert. Das ist die zweite von höchstens drei Runden.

| Nr. | Befund der Nachprüfung | Was verlangt ist |
| --- | --- | --- |
| K10 | 1 (muss): `line-way.ts:75`, `:168-187`; `routes.ts:240-254`; `way-room.ts` (Zähler `#work`) | **Ob eine Linie aufgegeben wird, hängt nur von Kästen und Enden ab, nicht davon, was die Suche von vorher weiß.** Heute ergibt dieselbe Lage nahe der Grenze verschiedene Wege: mit dem Wissen von eben außen herum, neu gerechnet durch drei Kästen (49 von 144 kleinen Bewegungen im Beleg `ap03-nachpruefung-grenze-verlauf.log`). Der Nutzer sähe nach dem nächsten Öffnen eine andere Linie als am Ende des Ziehens. Mit Test: eine Linie nahe der Grenze, mit und ohne bekannten Weg, in vielen kleinen Bewegungen; dazu der Eigenschaftstest „whether the way before was known or not“ so, dass er Linien nahe der Grenze erreicht |
| K11 | 2: `way-grid.ts:27-30`, `line-way.ts:75` | Die Grenze je Linie greift zu früh: Eine Linie über sechs Reihen zu 25 Kästen wird nach 1,8 ms aufgegeben (in Runde 0 fand sie in 7 bis 12 ms einen freien Weg); im Projekt aus `table-speed` laufen am Ende 203 statt 47 Linien durch einen Kasten. Wähle die Grenze so, dass eine Linie erst aufgegeben wird, wenn ihre Suche allein etwa ein bis zwei Bilder kostet (auf diesem Rechner 16 bis 33 ms; gezählt wird weiter Arbeit, nicht Zeit), und dass der schlimmste Fall begrenzt bleibt (400 Kästen je Reihe: heute 3 ms statt 2,2 s). Nenne im Bericht: die Grenze, die Dauer einer Linie an der Grenze, und wie viele Linien im Projekt aus `table-speed` und bei 500, 1.000, 2.000 und 5.000 Kästen aufgegeben werden. Das Öffnen des sehr großen Projekts bleibt so schnell wie in Runde 1 (K1 gilt weiter) |
| K12 | 4 und dein Vorschlag (Bild `ap03-zusammengefasst.png`) | **Die Leitung nimmt deinen Vorschlag an** (`7345e86`, in `68e9f90` zurückgenommen): Die dünnen Ränder einer zusammengefassten Linie sind bei jeder Zoomstufe ganz zu sehen, auch auf senkrechten Stücken; dafür werden nur diese Linien unter 100 % weich gezeichnet. Die Abweichung von 9.4 („auf ganze Bildpunkte“) trägt die Leitung in `docs/design.md` ein. Verlangt ist: Eine zusammengefasste Linie ist von Ende zu Ende zu sehen, auch seit sie unter den anderen liegt (bei 51 %: die 176 px unter dem Mainboard und die 76 px unter „SAMD21 firmware“); bei 100 % sieht sie aus wie bisher. Mit Test an der gebauten Anwendung bei 51 % und 100 % |
| K13 | 5: `labels.ts:304-311` | Die Zahl einer zusammengefassten Linie sucht auf ihrer ganzen Linie einen freien Platz, bevor sie in der Mitte stehen bleibt (wie die Beschriftungen seit K7). Im großen Projekt stehen heute 7 von 406 ohne Platz in der Mitte (4 Paare aufeinander, 1 auf einem Kasten); nenne die Zahl danach. Findet eine wirklich keinen Platz, bleibt sie in der Mitte stehen, weil man sie anklickt. Nur wenn es klein zu haben ist; sonst melde, was es kostet |

**Nicht in dieser Runde:** K6 weiter (einzelne Linien direkt versetzen wie die zusammengefassten). Der Stand reicht für die Grenze; es kommt als offener Punkt in die Liste der Leitung. Ebenso bleibt: Linien in derselben Gasse nebeneinander legen (die Leitung fragt den Nutzer mit den Bildern).

**Am Ende:** wie in Runde 1: alle fünf Prüfbefehle einmal ganz, Dauern und Wartezeiten im Bericht; Abschnitt „Runde 2“ im Bericht; die Bilder für den Nutzer neu, wenn sie sich ändern (`ap03-nachher.png`; dazu ein Bild des zugeklappten Mainboards bei 51 %, vorher und nachher, für K12). Lade in einem Zug hoch, wenn du fertig bist; nach 45 Minuten spätestens den Zwischenstand. Eigene Ablage nur unter `/tmp/claude-0/s/217207265439/scratchpad/ap03/`. Abschlussmeldung höchstens 12 Zeilen.

## Korrektur, Runde 3 (01.01.2027)

Die Nachprüfung auf `44468ff` hat ergeben: **bestanden mit Auflagen** (`docs/plan/v0.1b/ap03-pruefung.md` im Zweig `stufe-v0.1b`, Abschnitt „Nachprüfung AP3, Runde 2“; Belege unter `/tmp/claude-0/s/217207265439/scratchpad/ap03-nachpruefung-2/`, zum Einstieg `gegenproben.txt` und `versucht.log`). K10 bis K13 sind im Produkt behoben. Es fehlt ein Test; am Code der Anwendung ist in dieser Runde nichts zu ändern. Die Eingangskontrolle der Leitung auf `44468ff` ist bestanden (5.271 und 418 Tests).

Du arbeitest im selben Zweig `ap/v0.1b/03-linien` weiter, ab `44468ff`. Das ist die dritte und letzte Runde; sie ändert nur Tests.

| Nr. | Befund der Nachprüfung | Was verlangt ist |
| --- | --- | --- |
| K14 | 1 (muss): `routes-work.test.ts:119-137`; geschützt werden soll `line-way.ts:252` | Der Test „… whatever comes into a way that was only tried“ prüft nur eine Richtung (eine gefundene Linie wird aufgegeben). **Es fehlt die andere: Eine aufgegebene Linie wird wieder aufgenommen, wenn etwas dorthin kommt, wo sie es versucht hat.** Derselbe Test noch einmal mit einer Grenze knapp unter der Arbeit der Linie; er zählt, wie oft die Linie neu gerechnet ihren Weg findet (in der Probe des Prüf-Agenten 249 von 22.032 Stellen), und verlangt, dass es mit Verlauf ebenso oft ist. Er muss scheitern, wenn die aufgegebene Linie ihre versuchten Stellen vergisst (Gegenprobe an `line-way.ts:252`); zeig das im Bericht. Er bleibt deutlich unter der allgemeinen Grenze von 5 s, auch im vollen Lauf |
| K15 | 2 (sollte): `apps/desktop/e2e/graph-lines.test.ts:169` und `:275` | Eine Zeile mehr: Zwischen 50 und 100 % bleiben alle Linien außer den zusammengefassten auf ganzen Bildpunkten. Scheitert, wenn alle Linien weich gezeichnet werden |
| K16 | 3 (sollte): `graph-lines.test.ts:195` | Die Schwelle, ab der ein Rand als da gilt (dunkler als 235; die hellsten Ränder liegen bei 225 bis 232), ist knapp. Mach die Prüfung unempfindlich gegen die Kantenglättung des Systems, ohne dass sie einen fehlenden Rand übersieht (etwa: gemessen gegen den Grund daneben statt gegen eine feste Zahl). Der Zwischenstand `663a812` war auf Mac und Windows grün; der Test darf dort nicht neu scheitern. Er muss weiter am Stand `4c27d70` scheitern |

**Nicht in dieser Runde:** alles am Code der Anwendung. Das spätere Umspringen in sehr großen Graphen (Befund 4) kommt in die Liste offener Punkte der Leitung.

**Am Ende:** `pnpm check` und `pnpm test` einmal ganz; `pnpm app:build` und von `pnpm test:app` mindestens `graph-lines.test.ts` (der ganze Lauf nur, wenn du mehr als diese Testdateien geändert hast). Abschnitt „Runde 3“ im Bericht, mit den Gegenproben. In einem Zug hochladen. Eigene Ablage nur unter `/tmp/claude-0/s/217207265439/scratchpad/ap03/`. Abschlussmeldung höchstens 8 Zeilen.

### Nachtrag zur Korrektur, Runde 3 (01.01.2027): K17

Der Mac-Auftrag bei GitHub auf `44468ff` war im zweiten Versuch an `apps/desktop/e2e/window-errors.test.ts` rot („a component that throws while it is drawn is noticed, although the window goes on“). Der Prüf-Agent hat die Ursache gesucht (`/tmp/claude-0/s/217207265439/scratchpad/ap03-ursache-window-errors.md`): Sie liegt im Test, nicht im Paket. Gleich nachdem die Schale erscheint, zeichnet sie einmal neu (das erste Messen in `useReviewLimit`, `packages/ui/src/window/layout.tsx:228-244`), auf der Basis genauso; kommt der Eingriff des Tests davor an, ist der Dialog schon offen, bevor der Test klickt. Nachgestellt je 3 von 3 Malen auf der Basis und auf `44468ff`.

| Nr. | Was verlangt ist |
| --- | --- |
| K17 (muss, nur der Test) | Der Test ersetzt nur den Inhalt der Seite, die er gleich öffnet („Elements“), nicht den jeder Seite; dann hängt er nicht mehr davon ab, wann die Schale neu zeichnet. Zuerst den Fehler zeigen (der heutige Test mit dem Eingriff im frühesten Augenblick scheitert), dann beheben; Zahlen in den Bericht. Die Erwartungen bleiben. Nicht ändern: `packages/ui/src/window/**` und `openShowcase()` |

