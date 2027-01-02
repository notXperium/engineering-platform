# Beispielprojekt (Handmodell)

Stand: Ergebnis der Architektur-Sitzung (Stufe 0). Der Nutzer hat die Vorlage am 20.12.2026 bestätigt.

Das Beispielprojekt ist der Maßstab für die Tests und für die Abnahme jeder Stufe. Es bildet ein echtes, öffentlich dokumentiertes Gerät ab.

## 1. Die Vorlage: Tangara

Tangara ist ein tragbarer Musikplayer von Cool Tech Zone (Australien): Bedienrad mit Berührungssensor, 1,8-Zoll-Display, Kopfhörerausgang, Bluetooth, microSD-Karte. Das Gerät wurde über Crowd Supply verkauft und trägt das Zertifikat für offene Hardware der OSHWA (AU000017).

| Teil | Quelle | Stand, den wir gelesen haben | Lizenz |
| --- | --- | --- | --- |
| Elektronik: zwei Platinen in KiCad 8, Stückliste | https://git.sr.ht/~jacqueline/tangara-hw | Commit `cd705bf` vom 15.08.2025 | CERN-OHL-S-2.0 (Datei `LICENSE`, dazu Vermerk im Titelblock der Schaltpläne) |
| Gehäuse: FreeCAD-Quelle, STEP, STL, 3MF, Zeichnungen | dasselbe Repository, Ordner `case/` | wie oben | CERN-OHL-S-2.0 über die `LICENSE` des Repositorys. Im Ordner `case/` steht kein eigener Lizenzhinweis; dass die Lizenz des Repositorys auch das Gehäuse umfasst, ist eine Auslegung |
| Firmware für den Hauptcontroller (ESP32) | https://git.sr.ht/~jacqueline/tangara-fw | Commit `c092c5a` vom 17.08.2026 | GPL-3.0-only (Datei `REUSE.toml`, Vermerk in den Quelldateien). Mitgelieferte Bibliotheken unter ihren eigenen freien Lizenzen |
| Firmware für den Zweitcontroller (SAMD21) | https://git.sr.ht/~jacqueline/tangara-samd-fw | Commit `8066c54` vom 01.10.2024 | GPL-3.0-only |
| Dokumentation | https://cooltech.zone/tangara/docs/ | abgerufen am 19.12.2026 | CC0-1.0 laut OSHWA-Eintrag |

Die Repositorys haben offizielle Spiegel bei Codeberg (`codeberg.org/cool-tech-zone/…`).

**Was im Code-Repository liegt:** Nur unser Modell. Es enthält Namen, Teilenummern und technische Daten aus den Quellen sowie eigene Beschreibungen. Dateien der Vorlage sind nicht kopiert. Spätere Stufen brauchen echte Dateien (Schaltplan, Gehäuse). Werden sie dann ins Repository gelegt, müssen die Lizenzdatei und die Herkunftsangabe der Vorlage beiliegen; CERN-OHL-S verlangt das.

**Selbst nachgeprüft** an den geklonten Originaldateien: Lizenzdatei, Stückliste, Notizen im Schaltplan (Ladestrom, Regler, Filter), Pin-Nummern und Bus-Adressen in der Firmware, Dateinamen des Gehäuses. Maße und Gewicht stammen aus einer Zweitquelle (CNX Software, das die Kampagnenseite zitiert) und sind im Modell so gekennzeichnet.

## 2. Warum diese Vorlage

Ein Agent hat zwölf Projekte gesichtet und drei in die engere Wahl genommen. Sein Bericht mit allen Quellen liegt in `vorlagen-bericht.md`.

| Rang | Projekt | Für uns | Gegen |
| --- | --- | --- | --- |
| 1 | **Tangara**, Musikplayer | Elektronik, Gehäuse und Software liegen als Quelldateien vor. Passende Größe. Ein Datenbus mit sechs Teilnehmern über zwei Platinen. Zwei Firmwares auf zwei Controllern. Echte Varianten und Revisionen. Lizenzen sauber gekennzeichnet | Strenge Lizenz bei Weitergabe der Dateien. Stückliste an zwei Stellen unvollständig |
| 2 | **Beepy**, Handheld mit Raspberry Pi Zero, Display und Tastatur | Dem „Cyberdeck“ aus dem Konzept am nächsten. KiCad, Gehäuse als STEP, Firmware | Hardware-Repository ruht seit 2023. Firmware liegt bei Dritten. Keine Stückliste. Gehäuse-Quelle nur bei einem Online-Dienst |
| 3 | **The Open Book**, E-Book-Leser | KiCad, Firmware, freie Lizenzen | Gehäuse nur als eine STL-Datei. Ein Teil nur im Eagle-Format. Kaum technische Daten. Projekt ruht |

## 3. Was modelliert ist

Ordner `projekt/`, aufgebaut wie ein echtes Projekt: `.platform/project.json`, `.platform/schema.json`, `.platform/data/*.jsonl`, seit v0.1b dazu die Arbeitsdateien unter `files/`. Feldgenau nach `docs/architecture/01-datenschema.md`, mit Typen der Stufen v0.1a und v0.1b.

| Typ | Anzahl | Inhalt |
| --- | --- | --- |
| Elemente | 22 | Gerät, zwei Platinen, zehn Bauteile der Hauptplatine, Display und Touch-Controller, zwei Akkus (je Variante einer), Gehäuse mit zwei Hälften, zwei Firmwares |
| Schnittstellen | 13 | I2C, SPI, I2S, analoges Audio, Kopfhörerausgang, UART, USB-Daten, USB-Strom, Akku-Anschluss, Systemversorgung, 3,3-V-Schiene, Flachbandkabel, Verschraubung |
| Funktionen | 7 | Musik abspielen, navigieren, Ausgabe per Kabel, Ausgabe per Bluetooth, laden, USB-Laufwerk, Firmware-Update |
| Anforderungen | 11 | Laufzeit, Akkukapazität, Laden, Temperaturfühler, Display, Speicher, Formate, Bluetooth, Gewicht, Maße, freie Lizenzen |
| Notizen | 3 | zwei mit Bezug, eine ohne |
| Varianten | 2 | Akku mit drei Polen (Standard), Akku mit zwei Polen |
| Ansichten | 2 | ein Systemgraph mit Knotenlagen, eine Tabelle der Anforderungen |
| Dateien und Verweise (seit v0.1b) | 10 | neun Dateien, ein Verweis; Abschnitt „Dateien seit v0.1b“ |
| **Objekte** | **70** | bis v0.1a 60 |
| Verknüpfungen | 121 | bis v0.1a 110; jeder Beziehungstyp der Stufen v0.1a und v0.1b kommt vor |

Das Konzept nannte 30 bis 40 Objekte. Es sind 60 geworden, weil die Vorlage sonst gerade das nicht zeigt, was geprüft werden soll: Verbindungen mit vielen Enden, Varianten und das Zusammenspiel von Hardware und Software. Ein kleinerer Ausschnitt ist jederzeit möglich; das steht in `docs/freigabe.md`.

Inhalte des Modells sind englisch, wie die Vorlage und die Oberfläche.

**Heikle Fälle der Schreibweise** (Prüfung nach Stufe 0, L15): Die Anforderung REQ-010 schreibt ihre Maße mit dem Malzeichen „×“ (Zeichen außerhalb von ASCII). Die Notiz „Netlist exports are older than the schematics“ hat einen Text in zwei Zeilen. An Zahl und Aussage ändert das nichts.

**Systemgraph:** Der Knotenpunkt des I2C-Busses (IF-001) gehört zum Kasten des Geräts, weil seine Enden auf Hauptplatine und Frontplatine liegen. Er liegt in der freien Lücke zwischen beiden Platinen, nicht auf einem Unterkasten (Prüfung nach Stufe 0, L9). Die anderen vier Schnittstellen mit mehr als zwei Enden haben keine gespeicherte Lage; die Anwendung ordnet sie selbst an.

### Dateien seit v0.1b

Festgelegt von der leitenden Sitzung von v0.1b am 28.12.2026; angelegt mit AP6a am 02.01.2027, weil erst dann der Test, der das Beispielprojekt über das Protokoll nachbaut, Dateien anlegen kann (`docs/architecture/05-teststrategie.md`, Abschnitt 5). Die Zeilen von vorher sind unverändert; in `project.json` steht seit AP4a die Formatversion 2 und jetzt der Zähler `FILE`.

**Es liegen keine Dateien der Vorlage im Repository, auch jetzt nicht.** Die Arbeitsdateien des Beispielprojekts sind selbst erzeugt, klein und ohne fremden Inhalt: Sie tragen die Namen und Arten, die das Projekt hätte, aber nicht die Schaltpläne und Gehäuseteile von Tangara. Gründe: Das Repository ist öffentlich; echte Dateien der Vorlage brächten die Pflichten der CERN-OHL-S mit (Lizenzdatei, Herkunftsangabe, Weitergabe unter derselben Lizenz) und rund 15 MB, und die Tests brauchen nur Dateien bestimmter Art, nicht bestimmten Inhalts. Die Tabelle der echten Dateien in Abschnitt 5 bleibt als Vorrat stehen, etwa für die Integration von KiCad in v0.5.

| Kürzel | Datei unter `projekt/files/` | Art des Inhalts | Verknüpft mit (Rolle) | Zeigt |
| --- | --- | --- | --- | --- |
| FILE-001 | `electronics/mainboard.kicad_sch` | kleine Textdatei in der Form eines KiCad-Schaltplans | Mainboard (Original) | Datei ohne Vorschau, die Text ist |
| FILE-002 | `electronics/mainboard.kicad_pcb` | ebenso, Platine | Mainboard (Original) | zwei Dateien am selben Element |
| FILE-003 | `electronics/faceplate.kicad_pcb` | ebenso | Faceplate (Original) | |
| FILE-004 | `mechanical/case-front.step` | kleiner Quader als STEP | Enclosure (Original) | CAD-Datei für „Fertig, wenn“: umbenennen, Verknüpfung bleibt |
| FILE-005 | `mechanical/case-back.step` | ebenso | Enclosure (Original) | |
| FILE-006 | `mechanical/battery-holder.step` | ebenso | Battery (3-pin) (Original) | |
| FILE-007 | `documentation/mainboard-schematic.pdf` | drei Seiten mit gezeichneten Kästen und Linien | Mainboard (Export), REQ-011 (Dokument) | PDF-Vorschau mit Blättern; eine Datei an zwei Objekten mit verschiedener Rolle |
| FILE-008 | `assets/tangara-front.png` | selbst gezeichnetes Bild | Tangara (Dokument) | Bildvorschau |
| FILE-009 | Verweis „Tangara hardware repository“ auf `https://git.sr.ht/~jacqueline/tangara-hw` | Art `url` | Tangara (Dokument) | Verweis statt Datei |
| FILE-010 | `documentation/bom.md` | eigener Text mit einer Tabelle | Tangara (Dokument) | Textvorschau; Tabelle im gelesenen Markdown |

Damit hat das Beispielprojekt ab v0.1b 70 Objekte und 121 Verknüpfungen, Formatversion 2. Größe und Hash in den Artefakten sind die der Dateien, wie sie im Repository liegen; das Prüfwerkzeug rechnet sie nach. Die Dateien entstehen aus einem kleinen Programm mit festem Ergebnis (`tools/handmodell-check/src/files.ts`), damit jeder Lauf dieselben Bytes liefert; zusammen sind sie rund 53 KB groß, und jede sagt in sich, dass sie für Tests gezeichnet ist (das Bild zeigt keinen Text). Damit Git sie beim Einchecken nicht verändert (Zeilenenden), liegt neben dem Projekt eine Datei `docs/handmodell/.gitattributes` mit der Zeile `projekt/files/** -text`.

### Prüfen

```bash
cd tools/handmodell-check
pnpm install
node src/check.ts ../../docs/handmodell/projekt
```

Erwartet: `Ergebnis: gueltig, in deterministischer Schreibweise.`

Das Werkzeug rechnet dabei auch Größe und Hash der Dateien unter `files/` nach und meldet eine Datei, die fehlt oder zu der es kein Artefakt gibt.

Der Selbsttest des Werkzeugs (`node src/selftest.ts`, auch `pnpm test`) prüft, dass das Werkzeug absichtlich falsche Fälle wirklich meldet: Schlüssel, die wie Zahlen aussehen, doppelte Verknüpfungen je nach Varianten, die Währung in `project.json` und die Lage der Knotenpunkte.

Die Dateien wurden aus der lesbaren Quelle `tools/handmodell-check/src/tangara.ts` erzeugt (`node src/build.ts`). Maßgeblich sind ab jetzt die Dateien in `projekt/`.

### Welche Module das Beispielprojekt benutzt

Frage des Nutzers bei der Freigabe. Die Namen der Module sind die aus dem Konzept-Dokument, Abschnitt „Module und ihre Beiträge“.

**Mit den 60 Objekten der Stufe v0.1a:**

| Modul | Was vom Beispielprojekt darin liegt |
| --- | --- |
| Architecture | 22 Elemente (das Gerät, zwei Platinen, ihre Bauteile, Display, Akkus, Gehäuse, zwei Firmwares), 13 Schnittstellen, 7 Funktionen, der Systemgraph |
| Requirements | 11 Anforderungen und ihre Verknüpfungen zu Elementen und Funktionen |
| Grundausstattung, die zu keinem abschaltbaren Modul gehört | 3 Notizen, 2 gespeicherte Ansichten, 2 Varianten (die zwei Akkus) |

In der Projektdatei ist kein Fachmodul eingeschaltet und kein Kernmodul ausgeblendet.

**Mit den späteren Stufen kommt aus der Vorlage dazu** (Vorrat in Abschnitt 5):

| Stufe | Modul | Was aus der Vorlage hineinkommt |
| --- | --- | --- |
| v0.1b | Resources | Die Dateien: zwei KiCad-Projekte, das Gehäuse in FreeCAD und als STEP, Fertigungszeichnungen, die Stückliste |
| v0.1c | Configuration | Checkpoints und Verlauf. Ab v0.4 die Bedienung der zwei Akku-Varianten und die Stände der Platine als Baselines |
| v0.2 | Verification | Testfälle und Testläufe zu den Anforderungen, etwa Laufzeit, Gewicht, Ladestrom. Dazu die Prüfmarkierungen |
| v0.3 | Architecture (Kleinteile) | Die Bauteile der Stückliste mit Menge, und Summen wie das Gewicht |
| v0.3 | Engineering Log | Entscheidungen, die in der Vorlage dokumentiert sind, etwa der Wechsel der Pin-Belegung ab Revision 8 |
| ab v0.5 | Electronics, Mechanical, Software, Hardware | Die fachlichen Sichten: Schaltpläne und Platinen, Gehäuseteile, die zwei Firmware-Repositorys, Hersteller und Typen der Bauteile |

**Wofür die Vorlage nichts hergibt:** Planning (Aufgaben, Meilensteine, Reviews), Issues & Risks, Procurement (Bestellungen, Preise) und Operating System (das Gerät hat nur Firmware, kein Betriebssystem). Die Vorlage ist ein fertiges Gerät, kein laufendes Projekt mit Terminen. Für diese Module braucht das Beispielprojekt in v0.3 und v0.5 ausgedachte Einträge. Das ist für die Tests kein Nachteil, sollte aber bekannt sein.

## 4. Befunde: Passt das Datenmodell ohne Verrenkung?

Das ist die Frage, an der Stufe 0 gemessen wird. Antwort: Ja, mit einer Erweiterung gegenüber dem Konzept und vier Beobachtungen für spätere Stufen.

| Nr. | Befund | Folge |
| --- | --- | --- |
| 1 | **Zwei Enden reichen nicht.** Fünf der 13 Schnittstellen haben mehr als zwei Enden: I2C (4 modelliert, 6 im echten Gerät), SPI (4), 3,3-V-Schiene (6), Verschraubung (4), Akku-Anschluss (3, je Variante 2) | Ein Interface darf beliebig viele Enden haben. Ins Datenschema übernommen. Ohne das müsste der Nutzer einen Bus als viele Einzelverbindungen pflegen |
| 2 | **Aufbau nach Bauteilen oder nach Aufgaben?** Die Hauptplatine trägt Teile für Steuerung, Strom, Audio und Speicher. Ein Baum kann nur eine Ordnung zeigen | Der Baum (`contains`) zeigt den Aufbau aus Teilen. Die Ordnung nach Aufgaben entsteht über Funktionen und `realizes`. Das geht ohne Sonderfall |
| 3 | **Signale laufen durch ein Kabel.** I2C, SPI und die 3,3-V-Schiene laufen durch das Flachbandkabel | `depends-on` zwischen zwei Schnittstellen. Der allgemeine Beziehungstyp reicht |
| 4 | **Software auf Hardware.** Zwei Firmwares laufen auf zwei Controllern, eine hängt von der anderen ab | `runs-on` und `depends-on`. Passt |
| 5 | **Anforderung an eine Funktion.** „Spielt WAV, MP3, FLAC …“ wird von der Funktion „Musik abspielen“ erfüllt | `satisfies` von der Funktion. Passt |
| 6 | **Varianten.** Der Akku mit zwei oder drei Polen ändert ein Element, ein Ende einer Schnittstelle und eine Anforderung | Je Variante ein Element, Vermerk an Element und Anforderung. Die Verknüpfungen erben die Gültigkeit. Passt |
| 7 | **Mehrere unabhängige Wahlmöglichkeiten.** Die Vorlage hat außerdem zwei Displays, zwei Arten von Vibrationsmotor und ein gefrästes oder gedrucktes Gehäuse. Mit einer flachen Liste von Varianten wären das viele Kombinationen | Offen für v0.4: Reicht die flache Liste, oder braucht es Gruppen von Wahlmöglichkeiten? Modelliert ist nur eine Wahl |
| 8 | **Revisionen sind keine Varianten.** Die Hauptplatine hat vor und ab Revision 8 eine andere Pin-Belegung | Das sind Stände entlang der Zeit, also Baselines (v0.4), keine gleichzeitig gültigen Ausführungen |
| 9 | **Angaben ohne passendes Feld.** Akkukapazität, Auflösung, Ladestrom stehen im Beschreibungstext | Erwartet. Eigene Kenngrößen kommen mit v0.3 (Entscheidung 35), fachliche Felder mit den Fachmodulen. „Akkukapazität“ ist ein gutes Beispiel für eine Kenngröße, die nicht addiert wird |
| 10 | **Quellenangaben.** Zu vielen Angaben gehört ein Datenblatt oder eine Webseite | Ab v0.1b als Artefakt vom Typ „Netzadresse“ mit `has-file`. Bis dahin im Beschreibungstext |
| 11 | **Mehrere gleiche Teile.** Zwei gleiche Tasten | Ein Element mit `quantity: 2`. Passt |
| 12 | **Kabel und Schrauben.** Das Flachbandkabel und die Schrauben sind Teile der Stückliste und zugleich das, woraus eine Schnittstelle besteht | In v0.1a stehen sie in der Angabe der Schnittstelle. Ab v0.3 sind sie Kleinteile. Dann fehlt ein Bezug „Schnittstelle besteht aus Kleinteil“; `relates-to` genügt, ist aber nicht aussagekräftig. Für v0.3 vorgemerkt |

## 5. Vorrat für spätere Stufen

Diese Angaben der Vorlage sind noch nicht modelliert, weil ihre Typen erst später kommen. Jede Stufe erweitert das Beispielprojekt um ihren Teil.

### Dateien (v0.1b)

| Pfad im Hardware-Repository | Format | Größe | Gehört zu |
| --- | --- | --- | --- |
| `tangara-mainboard/` mit `tangara-mainboard.kicad_pro`, vier `.kicad_sch`, `.kicad_pcb` | KiCad-Projekt aus mehreren Dateien | zusammen rund 3,5 MB | Mainboard |
| `tangara-faceplate/` mit `.kicad_sch`, `.kicad_pcb` | KiCad-Projekt | rund 1,2 MB | Faceplate |
| `case/Case.FCStd` | FreeCAD | 10,7 MB | Enclosure |
| `case/artefacts/CTZ-1-3 Case Rev-03/Case Face Rev-03.step`, `Case Back Rev-03.step` | STEP | je rund 250 KB | Case face, Case back |
| `case/artefacts/CTZ-1-3 Case Rev-03/*.pdf` | PDF, Fertigungszeichnungen | 0,3 bis 0,6 MB | Enclosure |
| `case/Battery Cage (Batch-1 Batteries).stl` | STL | 284 KB | Akku |
| `BOM.md` | Markdown | 3 KB | Tangara |
| Repository `tangara-fw` | Verweis auf Software-Repository | – | ESP32 firmware |
| Repository `tangara-samd-fw` | Verweis auf Software-Repository | – | SAMD21 firmware |

Damit gibt es für v0.1b alles Nötige: ein Artefakt aus mehreren Dateien, große und kleine Binärdateien, Text, zwei Software-Repositorys. Für „Fertig, wenn“ von v0.1b (umbenannte CAD-Datei behält ihre Verknüpfungen) eignet sich `Case Face Rev-03.step`.

### Kleinteile (v0.3)

Aus `BOM.md`: Flachbandkabel Samtec FJH-15-R-03.00-4 (1×), Abstandshalter M2 6 mm Würth 970060244 (4×), Senkschrauben M2 14 mm (4×) und M2 8 mm (4×), dazu die Bauteile der Platinen aus der KiCad-Stückliste (v0.5).

### Tests (v0.2)

Naheliegend aus den Anforderungen: Laufzeit messen (REQ-001), Ladestrom messen (REQ-003), Karte mit 2 TiB lesen (REQ-006), je Format eine Datei abspielen (REQ-007), wiegen (REQ-009), messen (REQ-010). Für „Fertig, wenn“ von v0.2 (ein Displaywechsel markiert genau die verknüpften Objekte) gibt es in der Vorlage zwei Ersatz-Displays.

### Versionen (v0.4)

Gehäuse Rev-02, Rev-03 und Rev-03b, Kleinteile des Gehäuses Rev-02 bis Rev-04, Pin-Belegung der Hauptplatine vor und ab Revision 8 samt passender Firmware-Einstellung.
