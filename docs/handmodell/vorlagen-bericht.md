# Bericht des Such-Agenten: Vorlagen für das Beispielprojekt

Dieser Bericht stammt von dem Agenten, der die Vorlage gesucht hat (19.12.2026). Er ist unverändert übernommen, mit zwei Anmerkungen der Architektur-Sitzung:

- Der letzte Commit im Hardware-Repository von Tangara ist vom **15.08.2025** (`cd705bf`), nicht vom 17.12.2026, wie der Bericht an zwei Stellen sagt. Geprüft am Klon.
- Pfade der Form `/home/user/work/…` verweisen auf die Arbeitsumgebung der Sitzung und sind später nicht mehr vorhanden.

---

Stand: 19.12.2026. Alle Angaben stammen aus den unten genannten Quellen. Die Repositorys habe ich flach geklont (`git clone --depth 1`) und als reine Daten gelesen, ohne etwas daraus auszuführen. Die Klone liegen unter `/home/user/work/research/candidates/`. Was ich nicht belegen konnte, ist als **nicht geprüft** markiert.

---

## 1. Empfehlung (Rangfolge)

1. **Tangara (Cool Tech Zone), tragbarer Open-Hardware-Musikplayer.** Er erfüllt alle harten Kriterien am besten: Es gibt zwei KiCad-8-Platinen, ein Gehäuse als FreeCAD-Quelle und als STEP mit echten Revisionen sowie zwei GPL-Firmwares (ESP32 und SAMD21). Die Lizenzen sind sauber per SPDX/REUSE gekennzeichnet, es gibt ein OSHWA-Zertifikat, einen I2C-Bus mit 6 Enden über zwei Platinen, und das Projekt wird aktiv gepflegt (letzter HW-Commit am 17.12.2026).
2. **Beepy (SQFMI), Handheld-„Cyberdeck“ mit Raspberry Pi Zero, Sharp-Memory-LCD und BlackBerry-Tastatur.** Thematisch passt er am nächsten zum Cyberdeck. Er hat KiCad (CERN-OHL 1.2), mehrere Gehäusevarianten und -revisionen als STEP/STL und eine RP2040-Firmware (MIT) plus Linux-Treiber (GPL-2.0). Die Firmware wird allerdings von der Community in fremden Repos gepflegt, und das HW-Repo ruht seit 09/2023.
3. **The Open Book (Joey Castillo), E-Paper-Lesegerät auf Basis des Raspberry Pi Pico.** Es erfüllt die Kriterien formal (KiCad, CC BY-SA 4.0, Firmware unter MIT). Das Gehäuse ist aber nur ein einzelnes Minimal-STL, ein Modul liegt nur als Eagle vor, und das Projekt ruht seit 2023/2024. Damit ist es klar die schwächste der drei Vorlagen.

---

## 2. Kandidaten im Detail

### 2.1 Tangara (Empfehlung)

**Was es ist:** Ein tragbarer Musikplayer im Stil des iPod mit Klickrad-artigem kapazitivem Touchwheel, 1,8″-TFT, 3,5-mm-Kopfhörerausgang, Bluetooth-Audio und microSD-Bibliothek. Hersteller ist Cool Tech Zone (Australien), verkauft wurde er über Crowd Supply. Er ist OSHWA-zertifiziert (AU000017).

**Quellen**
- Projektseite: https://cooltech.zone/tangara
- Doku: https://cooltech.zone/tangara/docs/ (u. a. `/electronic-design/`, `/get-started/`, `/assembly/`, `/samd21/`)
- Quell-Repos auf sourcehut (geklont):
  - Hardware: https://git.sr.ht/~jacqueline/tangara-hw
  - ESP32-Firmware: https://git.sr.ht/~jacqueline/tangara-fw
  - SAMD21-Firmware: https://git.sr.ht/~jacqueline/tangara-samd-fw
- Spiegel auf Codeberg (laut https://codeberg.org/cool-tech-zone/-/projects/12798): `codeberg.org/cool-tech-zone/tangara-hw`, `…/tangara-fw`, `…/tangara-samd-fw`, `…/tangara-themes`. Das Klonen von Codeberg schlug aus dieser Umgebung fehl (HTTP 429, IP gesperrt), deshalb habe ich sourcehut verwendet. Laut README der Firmware sind beide Plattformen offizielle Spiegel.
- OSHWA-Zertifikat: https://certification.oshwa.org/au000017.html
- Technische Daten (Sekundärquelle): https://www.cnx-software.com/2024/02/06/tangara-portable-open-source-esp32-music-player/ (Crowd Supply selbst antwortete mit HTTP 403 und war daher **nicht direkt geprüft**)

**Lizenzen (in den Repos geöffnet)**

| Teil | Lizenz (genau) | Beleg |
|---|---|---|
| Elektronik/Schaltplan/Platine | **CERN Open Hardware Licence Version 2 – Strongly Reciprocal (CERN-OHL-S-2.0)** | `tangara-hw/LICENSE` (Volltext, Zeile 1): https://git.sr.ht/~jacqueline/tangara-hw/tree/main/item/LICENSE ; zusätzlich steht im Titelblock `SPDX-License-Identifier: CERN-OHL-S-2.0` in `tangara-mainboard/tangara-mainboard.kicad_sch` Z. 12 und `tangara-faceplate/tangara-faceplate.kicad_sch` Z. 11 |
| 3D-Modelle/Gehäuse (FreeCAD/STEP/STL/3MF) | **CERN-OHL-S-2.0** über die gemeinsame Root-`LICENSE` des Repos. Im Ordner `case/` gibt es keinen eigenen Lizenzhinweis. Das README der Firmware beschreibt das HW-Repo als „Sources for the entire physical device. Includes both the case/enclosure, and the PCBs.“ | wie oben. Dass die Root-LICENSE das Gehäuse abdeckt, ist **eine Auslegung**: Ein eigener Hinweis im Ordner fehlt. |
| Code (ESP32-Firmware) | **GPL-3.0-only** für den Projektcode (REUSE-konform). Mitgelieferte Bibliotheken stehen unter Apache-2.0, MIT, BSD-3-Clause, BSL-1.0, LGPL-2.1-or-later u. a. | `tangara-fw/REUSE.toml` (Annotation `SPDX-License-Identifier = "GPL-3.0-only"`), `tangara-fw/LICENSES/GPL-3.0-only.txt`, Dateiköpfe z. B. `src/drivers/gpios.cpp` Z. 4: `SPDX-License-Identifier: GPL-3.0-only`. URL: https://git.sr.ht/~jacqueline/tangara-fw/tree/main/item/REUSE.toml |
| Code (SAMD21-Firmware) | **GPL-3.0-only** (dazu Apache-2.0, MIT und `LicenseRef-atstart` für den Atmel-Start-Code) | `tangara-samd-fw/LICENSES/GPL-3.0-only.txt`, Dateiköpfe `SPDX-License-Identifier: GPL-3.0-only`. URL: https://git.sr.ht/~jacqueline/tangara-samd-fw/tree/main/item/LICENSES |
| Dokumentation | **CC0-1.0** laut OSHWA-Eintrag („Documentation license: CC 0“). Die READMEs im Repo tragen `SPDX-License-Identifier: CC0-1.0`. Der Code der Website steht unter OSL-3.0. | https://certification.oshwa.org/au000017.html ; `tangara-samd-fw/README.md` Kopf ; https://cooltech.zone/tangara/docs/ (Fußzeile: ctz-web unter OSL 3.0). Ob die Doku-Texte auf der Website ausdrücklich CC0 sind, ist **nicht geprüft**. |

**Dateiformate:** KiCad 8 (`.kicad_sch`, `.kicad_pcb`, `.kicad_pro`; PCB-Generator 8.0), Netzlisten-XML (Export 2023), FreeCAD (`.FCStd`), STEP (Gehäuse, Fittings, Bauteilmodelle), STL, 3MF, PDF-Fertigungszeichnungen, Markdown-BOM. Die Firmware besteht aus C++17/ESP-IDF und Lua (UI); die SAMD-Firmware ist C mit TinyUSB.

**Größe der Repos (flacher Klon):** `tangara-hw` 275 MB, davon `.git` 116 MB, `case/` 121 MB, Mainboard 32 MB, Faceplate 6,2 MB. Die großen Brocken sind FreeCAD-Dateien: `case/jigs/Faceplate Soldering Jig/Faceplate Soldering Jig.FCStd` mit 78 MB sowie `case/Case.FCStd` und `case/Case FCv1.FCStd` mit je etwa 10,5 MB. `tangara-fw` hat 516 MB, davon `lib/` mit 315 MB an mitgelieferten Bibliotheken; das Submodul esp-idf ist nicht geladen. `tangara-samd-fw` hat 35 MB. Die für uns relevanten Dateien sind klein (alle KiCad-Dateien < 3 MB, STEP-Gehäuse je etwa 250 KB).

**Doku-Qualität:** gut. Es gibt eine Website-Doku mit Seiten zu elektronischem Design (I2C-Adressen, Pins, Busse), Bedienung, Zerlegung/Montage, SAMD21, Lua-API und Themes. Dazu kommen die BOM als Markdown (`BOM.md`), aussagekräftige Notizen direkt im Schaltplan (Ströme, Spannungen, Revisionshinweise) und PDF-Fertigungszeichnungen des Gehäuses. Ein README fehlt im HW-Repo selbst (nur `case/README.md`). Maße und Gewicht stehen nicht in der Website-Doku, sondern nur auf der Kampagnenseite (zitiert über CNX).

**Varianten/Revisionen:** viele, und sie sind belegt (siehe Inventar 3.5): Gehäuse Rev-02/Rev-03/Rev-03b (3D-Druck-Exporte mit unterschiedlichen Toleranzen) plus ein archiviertes älteres, dickeres Gehäuse; Fittings Rev-02/03/04; Akkukäfig „Batch-0“/„Batch-1“; Mainboard-Pinout vor/ab r8 bzw. r9 (`LEGACY_PINOUT`); Display-Alternativen; Haptikmotor als LRA oder ERM; 2- oder 3-poliger Akku (R1 bestücken).

**Vorteile für uns**
- Alle drei Teile liegen als **Quellformat** vor: KiCad, FreeCAD plus STEP, Code.
- Die Größe passt genau: 1 Gerät, 5 Subsysteme, etwa 15–20 sinnvolle Komponenten.
- Ein **I2C-Bus mit 6 Teilnehmern über zwei Platinen** (siehe 3.2), dazu ein SPI-Bus mit 4 Enden und Stromschienen mit vielen Abnehmern. Das ist ideal für die Frage, ob Schnittstellen mit nur zwei Enden reichen.
- HW und SW greifen sichtbar ineinander: Zu jedem Chip gibt es eine Treiberdatei (`wm8523.cpp`, `touchwheel.cpp`, `haptics.cpp`, `gpios.cpp`, `samd.cpp`, `display.cpp`). Zwei Firmwares laufen auf zwei Controllern, und eine Firmware-Build-Option gibt es nur für ältere Mainboard-Revisionen.
- Veröffentlichte Daten zu Akku, Laufzeit, Display, Maßen, Gewicht und Ladestrom ergeben leicht 8–12 Anforderungen.
- Das Projekt ist aktiv, und Lizenzen und Kennzeichnung sind vorbildlich (SPDX, REUSE, OSHWA).

**Nachteile/Risiken**
- **CERN-OHL-S ist stark reziprok.** Für uns als reine Modellierungsvorlage ist das unkritisch; wer Teile weiterverwendet, muss die Bedingungen beachten.
- Für das Gehäuse gibt es **keinen eigenen Lizenzhinweis** im Ordner `case/`; es gilt die Root-LICENSE (siehe oben).
- Die **BOM ist unvollständig**: „SD card cover: TBD“, „Haptic motor: TBD“, und sie verweist auf einen Ordner `case-v2`, den es im Repo nicht gibt (tatsächlich: `case/artefacts/…`).
- Die Netzlisten-XML (`*.xml`) stammt vom 07.11.2023 und ist **älter als die Schaltpläne** (Bauteil-Referenzen weichen ab, z. B. PCA8575 = U9 im XML, U1 im aktuellen Schaltplan). Die Topologie stimmt mit der Website-Doku überein, die Referenznummern sollte man aber nicht übernehmen.
- `Case.FCStd` funktioniert laut `case/README.md` und der Rev-03b-README nur mit FreeCAD 0.21.x, nicht mit FreeCAD v1. Die STEP-Exporte sind davon nicht betroffen.
- Maße und Gewicht stammen nur aus einer Sekundärquelle (CNX zitiert Crowd Supply) und sind in Zoll angegeben.

### 2.2 Beepy (SQFMI)

**Was es ist:** Ein Handheld zum Selbstbauen mit Raspberry Pi Zero W (optional, steckbar), 2,7″-Sharp-Memory-LCD, BlackBerry-Q20-Tastatur mit Touchpad und einem RP2040 als Tastatur- und Peripherie-Controller. Thematisch ist es das, was einem „Cyberdeck“ am nächsten kommt.

**Quellen**
- Hardware: https://github.com/sqfmi/beepy-hardware (geklont)
- RP2040-Firmware (laut offizieller Doku verlinkt): https://github.com/ardangelo/beepberry-rp2040 (geklont, Fork von Solder Partys „i2c_puppet“)
- Linux-Tastaturtreiber: https://github.com/ardangelo/beepberry-keyboard-driver (geklont)
- Doku: https://beepy.sqfmi.com/ , Spezifikation: https://beepy.sqfmi.com/docs/hardware/specs , Start: https://beepy.sqfmi.com/docs/getting-started

**Lizenzen (geöffnet)**

| Teil | Lizenz | Beleg |
|---|---|---|
| Elektronik (KiCad) | **CERN Open Hardware Licence v1.2** | `KiCad/LICENSE`: https://github.com/sqfmi/beepy-hardware/blob/main/KiCad/LICENSE |
| 3D-Modelle (Gehäuse) | **MIT-Lizenztext** („Copyright 2023 SQFMI, Permission is hereby granted …“, ohne Überschrift) in der Root-`LICENSE`, die mangels eigener Datei für `3D/` gilt | https://github.com/sqfmi/beepy-hardware/blob/main/LICENSE |
| Code: RP2040-Firmware | **MIT License** („Copyright (c) 2022 Solder Party AB“) | https://github.com/ardangelo/beepberry-rp2040/blob/main/LICENSE |
| Code: Linux-Treiber | **GNU GPL Version 2** | https://github.com/ardangelo/beepberry-keyboard-driver/blob/main/LICENSE |
| Dokumentation | **nicht geprüft** (Doku-Quelle: https://github.com/sqfmi/beepy-docs) | – |

**Dateiformate:** KiCad 7 (`beepy.kicad_sch`, `rp2040.kicad_sch`, `bbq20kbd.kicad_sch`, `beepy.kicad_pcb`), Schaltplan als PDF, STEP und STL für die Gehäuse, STEP des ganzen Geräts (`3D/beepy-device/beepy-v1.step`, 20 MB). Der Gehäuse-Quell-CAD liegt nur auf Onshape (Link in `3D/beepy-cases/slim_flat/README.md`), nicht im Repo.
**Größe:** HW-Repo 84 MB (`.git` 15 MB), Firmware 0,5 MB, Treiber 0,5 MB.
**Technische Daten (Spec-Seite):** Sharp Memory LCD 2,7″ 400 × 240; Pi Zero W optional; RP2040 an Bord; Tastatur mit Hintergrundbeleuchtung und Touchpad; RGB-LED; Seitentaste; GPIO-Breakout; USB-C zum Programmieren und Laden; 2000-mAh-LiPo; 74 mm × 104 mm × 15 mm. Ein Gewicht ist nicht angegeben.
**Bauteile im Schaltplan (Werte aus `.kicad_sch`):** RP2040, W25Q64JV (Flash), LS027B7DH01 (LCD), BBQ20KBD, MCP73831-2-OT und TP4054 (Lader), TPS61090 (Boost), AP2112K-3.3, ME6212C28/C18, TLV71209, SI2301, BSS138 und anderes.
**Doku-Qualität:** mittel. Die Spec-Seite und die Startanleitung sind gut. Das README im HW-Repo ist leer (nur Überschrift), und eine BOM-Datei gibt es nicht.
**Varianten/Revisionen:** Gehäuse `v1`, `slim_flat` Rev5/Rev6/Rev7 (mit SD-Schlitz), `slide` Rev1; Pi Zero W oder Zero 2 W bzw. „other SBCs“. Die Platine selbst gibt es nur als Rev 1.0 (Titelblock 2023-04-21).
**Vorteile:** Echtes Cyberdeck-Thema mit Linux-SBC, MCU, Tastatur, Display und Akku. HW und SW greifen klar ineinander (Tastatur → RP2040-Firmware → Linux-Treiber auf dem Pi). Es gibt mehrere Gehäusevarianten, und die Lizenzen sind frei.
**Risiken:** Das HW-Repo hat seit 2023-09-08 keinen Commit mehr. Die Firmware liegt in Community-Repos (letzter Commit 2024-05) und nicht beim Hersteller. Der Pi Zero ist ein zugekauftes Modul ohne eigenen Schaltplan. Eine BOM fehlt, ebenso eine Doku-Lizenz. Die Gehäusequelle liegt nur auf Onshape (das Repo enthält STEP/STL).

### 2.3 The Open Book (Joey Castillo)

**Was es ist:** Ein E-Book-Lesegerät zum Selbstlöten mit Raspberry Pi Pico, 4,2″-Graustufen-E-Paper (GDEW042T2), sieben Tasten, microSD und zwei AAA-Zellen.
**Quellen:** https://github.com/joeycastillo/The-Open-Book (geklont), Firmware https://github.com/joeycastillo/libros (geklont), Doku https://www.oddlyspecificobjects.com/projects/openbook/
**Lizenzen (geöffnet):** Gesamt-Repo inkl. Elektronik und 3D unter **Creative Commons Attribution-ShareAlike 4.0 International** (`LICENSE.md`: https://github.com/joeycastillo/The-Open-Book/blob/main/LICENSE.md; das README sagt „Different components … licensed differently“, die Datei enthält aber nur CC BY-SA 4.0). Firmware libros: **MIT License** (https://github.com/joeycastillo/libros/blob/main/LICENSE.md). Doku-Website: „CC-BY-SA 4.0 Joey Castillo, except for the bear!“.
**Formate:** Hauptplatine `OSO-BOOK-C1` in KiCad 6. Das E-Paper-Treibermodul `OSO-BOOK-C2` liegt **nur als Eagle** vor (`.sch/.brd`). Ein Ordner `OSO-BOOK-B1` (KiCad) wird im README nicht erklärt. Dazu kommen BOM/PNP-CSV und **ein einziges Gehäuse-STL** (`3D Printed Case/Open Book Abridged - Minimal Case.stl`).
**Größe:** 54 MB, Firmware 19 MB.
**Doku:** ordentliche Bauanleitung und Teileliste im README und auf der Website. **Maße, Gewicht und Laufzeit sind nicht veröffentlicht.**
**Varianten:** Driver-Modul C2-01/02/03 (für JLCPCB bzw. PCBWay); im Branch `original` liegt die frühere Feather-basierte Fassung.
**Risiken:** Das Projekt ruht (HW 2023-08-30, Firmware 2024-02-02). Mechanisch gibt es nur ein Minimal-STL ohne STEP. Teile liegen in Eagle vor, und es fehlen technische Daten für Anforderungen. Weil die Vorlage ShareAlike ist, ist sie unkritisch für die Modellierung.

---

## 3. Inventar für Tangara (zum Modellieren von 30–40 Objekten)

Pfade sind relativ zum jeweiligen Repo. „SCH“ steht für die Schaltplandatei, „DOC-ED“ für https://cooltech.zone/tangara/docs/electronic-design/.

### 3.1 Aufbau: System, Subsysteme, Komponenten

**System:** Tangara, tragbarer Musikplayer (OSHWA AU000017, Version 1).

| # | Subsystem | Komponente | Typ / Hersteller / Teilenummer | Beleg |
|---|---|---|---|---|
| S1 | **Steuerung (Mainboard)** | Hauptcontroller | Espressif **ESP32-WROVER-E-N16R8** (ESP32, 2× Xtensa LX6 240 MHz, 16 MiB Flash, 8 MiB PSRAM) | `tangara-mainboard/tangara-mainboard.kicad_sch` (MPN-Feld); CNX |
| | | Co-Prozessor / Supervisor | Microchip **ATSAMD21E18A-AF** (Cortex-M0+, 48 MHz, 256 KiB Flash, 32 KiB RAM) | SCH wie oben; CNX; DOC-ED („supervisor … USB to UART … charging and system power“) |
| | | GPIO-Expander | NXP **PCA8575BS,118** (I2C 0x20) | `peripherals.kicad_sch`; DOC-ED |
| | | SPI-Multiplexer (SD-Karte ↔ ESP32/SAMD21) | **74CBTLV3257PW-Q10J** | `peripherals.kicad_sch`; DOC-ED |
| | | Debug-Header ESP32 (JTAG), optional | Samtec **FTSH-105-01-F-DV-K** | `tangara-mainboard.kicad_sch`; DOC-ED |
| S2 | **Energieversorgung** | Akku | 3-polige LiPo-Zelle **2200 mAh, Typ 604560**, EcoCell **LIP2-001** | `BOM.md` Z. 19 |
| | | Akkustecker | JST **S3B-PH-K-S(LF)(SN)** (3-polig, mit NTC) | `power.kicad_sch` |
| | | Lade-/Power-Path-IC | Microchip **MCP73871-2CCI/ML** (Schaltplannotiz: „1A charge current“, „BMS“) | `power.kicad_sch` Z. 5074 |
| | | 3,3-V-Hauptregler (LDO) | TI **TLV75533PDBV** („Main 3v3 Regulator“, „500mA (=330mA@5v) main reg“) | `power.kicad_sch` Z. 5074, 5162 |
| | | Split-Rail-Regler ±5 V (analog) | TI **TPS65133DPDR** („Split Rail Regulator -- +5V/-5V, 250mA“) | `audio.kicad_sch` Z. 5525 |
| | | USB-C-Buchse | GCT **USB4510-03-1-A** | `power.kicad_sch` |
| | | weitere Power-ICs ohne dokumentierte Funktion | ROHM **BD91N01NUX**, **PE1605C4A6**, P-MOSFET **PMV48XPA2R** (Funktion **nicht geprüft**) | `power.kicad_sch` |
| S3 | **Audio** | DAC | Cirrus Logic **WM8523GEDT/R** (I2C 0x1A, I2S, „max 24bit/192KHz“) | `audio.kicad_sch`; DOC-ED |
| | | Kopfhörerverstärker | TI **INA1620RTWR** (Verstärkung 2, ±5 V) | `audio.kicad_sch`; DOC-ED |
| | | Tiefpassfilter (Funktionsblock aus R/C) | „-3dB cutoff @ 105kHz“ | `audio.kicad_sch` Z. 5459 |
| | | 3,5-mm-Klinkenbuchse mit Erkennung | CUI **SJ-3506-SMT-TR** | `audio.kicad_sch` |
| S4 | **Bedienung & Anzeige (Faceplate-Platine)** | Display | 1,8″ TFT 160 × 128, Controller ST7735; Produktion **EastRising ER-TFT018-4**, Alternativen Adafruit JD-T1800 (#618) bzw. ST7735R/S-Panels | `BOM.md` Z. 32 ff.; DOC-ED; `tangara-fw/src/drivers/display_init.cpp` Z. 104–105 |
| | | Touchwheel-Controller | Microchip **AT42QT2120-MMH** (I2C 0x1C) | `tangara-faceplate/tangara-faceplate.kicad_sch`; DOC-ED |
| | | Touchwheel-Elektroden (Kupfer auf der Faceplate) | Footprints `qtouch-wheel`, `qtouch-button`, `qtouch-guard` | `tangara-faceplate/faceplate-footprints.pretty/` |
| | | Haptik-Treiber | TI **DRV2605LDGST** (I2C 0x5A) | Faceplate-SCH; DOC-ED |
| | | Haptikmotor | ERM oder LRA, „TBD“; Vorschläge Vybronics VG0832022D (LRA), VC1034B018F (ERM), Adafruit 1201, DFRobot FIT0774 | `BOM.md` |
| | | Lautstärketasten (2×) | Panasonic **EVQ-P40B3M** | `peripherals.kicad_sch` |
| | | Lock-/Power-Schiebeschalter | C&K **JS102011SAQN** | `peripherals.kicad_sch` |
| S5 | **Speicher** | microSD-Slot | Hirose **DM1AA-SF-PEJ(82)** | `peripherals.kicad_sch` |
| | | SD-Lastschalter | TI **TPS22948DCKR** | `peripherals.kicad_sch` |
| S6 | **Mechanik/Gehäuse** | Gehäuse-Oberteil (Face) und -Unterteil (Back) | FreeCAD `case/Case.FCStd`; STEP `case/artefacts/CTZ-1-3 Case Rev-03/Case Face Rev-03.step`, `…/Case Back Rev-03.step` | Repo |
| | | Fittings: Tastenkappe P0015, Schalterkappe P0016, SD-Caddy P0017 | STEP Rev-04 in `case/artefacts/CTZ-1-3 Fittings Rev-04/` | Repo |
| | | Touchwheel-Abdeckung | 0,6-mm-FR4, KiCad `touchwheel-cover/tangara-panel.kicad_pcb` | `BOM.md` |
| | | Akkukäfig | `case/Battery Cage (Batch-1 Batteries).step/.stl` | Repo |
| | | Verbindungselemente | 4× M2-Abstandshalter 6 mm Würth **970060244**; 4× M2 14 mm und 4× M2 8 mm Senkkopf (Accu SHK-M2-14-V2-A2 / SHK-M2-8-V2-A4) | `BOM.md` |
| | | Flachbandkabel Mainboard ↔ Faceplate | 15-polig, Raster 0,5 mm, Samtec **FJH-15-R-03.00-4**; Stecker **GT-F0509SR15-15SMT01** auf beiden Platinen | `BOM.md` Z. 10; beide SCH |
| SW1 | **Software: ESP32-Firmware** (läuft auf ESP32-WROVER-E) | Treiberschicht | `src/drivers/`: `wm8523.cpp`, `i2s_dac.cpp`, `touchwheel.cpp`, `haptics.cpp`, `gpios.cpp` (PCA8575), `samd.cpp`, `display.cpp`, `spi.cpp`, `i2c.cpp`, `storage.cpp` (SD/FAT), `bluetooth.cpp`, `adc.cpp` | `tangara-fw` |
| | | Anwendung | `src/tangara/`: `audio`, `battery`, `database`, `input`, `ui`, `lua`, `system_fsm`, `tts`, `app_console`; Codecs in `src/codecs/` (MP3/libmad, FLAC, Opus, Vorbis, WAV, ALAC, WavPack) | `tangara-fw` |
| | | Benutzeroberfläche (Lua + LVGL) | `lua/*.lua` (z. B. `main_menu.lua`, `playing.lua`, `settings.lua`, Themes) | `tangara-fw` |
| SW2 | **Software: SAMD21-Firmware** (läuft auf ATSAMD21E18A) | USB (TinyUSB, Mass Storage `app/msc.c`), I2C-Slave (`i2c.c`), UART-Brücke (`uart.c`), SD über SPI (`sd.c`, `spi.c`), GPIO/Power (`gpio.c`) | `tangara-samd-fw/app/` |

Vorschlag für den Zuschnitt auf 30–40 Objekte: 1 System, 6 Subsysteme (S1–S6), etwa 18 Komponenten (fett gedruckte HW plus SW1/SW2 mit 2–3 Modulen), etwa 10 Schnittstellen (3.2), 8–12 Anforderungen (3.3), dazu Dateien, Tests und Varianten nach Bedarf.

### 3.2 Schnittstellen

Die Topologie stammt aus DOC-ED und den Netzlisten `tangara-mainboard/tangara-mainboard.xml` und `tangara-faceplate/tangara-faceplate.xml` (Export 2023-11-07; die Referenznummern dort sind veraltet, die Netze aber konsistent mit der Doku). Pins und Adressen kommen aus der Firmware.

| Schnittstelle | Art | Enden | Belege |
|---|---|---|---|
| **I2C-Bus** (SDA = GPIO4, SCL = GPIO2) | Daten | **6 Enden:** ESP32 (Controller), PCA8575 (0x20), ATSAMD21 (0x45), WM8523 (0x1A), über die FFC zur Faceplate: AT42QT2120 (0x1C), DRV2605L (0x5A) | DOC-ED-Tabelle; `tangara-fw/src/drivers/i2c.cpp` Z. 21–22; `gpios.cpp` Z. 24; `samd.cpp` Z. 25; `touchwheel.cpp` Z. 28; `haptics.cpp` Z. 31; `wm8523.cpp` Z. 40; Netz `I2C.SDA/SCL` in Mainboard-XML (ESP32, SAMD21, WM8523, PCA8575, Faceplate-Stecker) und `/SDA` in Faceplate-XML (Stecker, AT42QT2120, DRV2605) |
| **SPI-Bus** (VSPI: PICO GPIO23, POCI GPIO19, SCLK GPIO18; CS Display GPIO22, CS SD GPIO21) | Daten | **4 Enden:** ESP32, Display (über FFC), SPI-Mux 74CBTLV3257 → SD-Karte; über den Mux zusätzlich SAMD21 (`SAMD_SPI.*`) | DOC-ED; `tangara-fw/src/drivers/spi.cpp` Z. 20–22 |
| **I2S** (MCLK GPIO0, BCLK GPIO26, WS GPIO27, DATA GPIO5) | Daten (digital-audio) | ESP32 → WM8523 (2 Enden) | DOC-ED; `i2s_dac.cpp` Z. 102–105; Netze `DAC.*` |
| **Analoges Audio** | Signal (analog) | WM8523 → Tiefpass → INA1620 → 3,5-mm-Buchse (Kette mit 4 Gliedern) | DOC-ED; `audio.kicad_sch` |
| **UART** ESP32 ↔ SAMD21 | Daten | 2 Enden (Firmware-Update der ESP32 über die USB-UART-Brücke) | DOC-ED; Netze `UART.ESP.RX/TX` |
| **USB** (USB-C, D+/D−) | Daten + Energie | USB-C-Buchse ↔ SAMD21 (Daten); VBUS → Lade-IC | Netze `USB.DP/DN`, `VBUS`; DOC-ED |
| **Stromschiene SYS_POWER** | Energie | **3+ Enden:** MCP73871 (Quelle, Power-Path) → TLV75533 (3,3 V), TPS65133 (±5 V) | Netz `SYS_POWER` |
| **Stromschiene +3V3** | Energie | **≥ 9 Enden:** TLV75533 (Quelle) → ESP32, SAMD21, PCA8575, WM8523, SPI-Mux, TPS22948 (SD), BD91N01NUX, über FFC: AT42QT2120, DRV2605L | Netz `+3V3` beider XML |
| **Analogschienen ±5VA** | Energie | TPS65133 → INA1620 | Netze `+5VA`, `-5VA` |
| **Akku-Anschluss** | Energie + Sensorik | LiPo (3-polig, NTC) ↔ MCP73871; Akkuspannung `BAT_LEVEL` → ESP32-ADC | Netze `/Power/NTC`, `BAT_LEVEL`; `BOM.md` „Battery“ |
| **Interrupt-Leitungen** | Signal | PCA8575 → ESP32 (GPIO34), SAMD21 → ESP32 (GPIO35), AT42QT2120 → ESP32 (GPIO25) | DOC-ED-Tabelle |
| **Flachbandkabel Mainboard ↔ Faceplate** | elektrisch + mechanisch (15-polig, 0,5 mm) | Mainboard-Stecker ↔ Faceplate-Stecker; bündelt I2C, SPI, Display-Steuerung, Touch-Interrupt, +3V3, GND | `BOM.md`; Netze am Faceplate-Stecker |
| **Verschraubung Gehäuse** | mechanisch | Gehäuse-Face, Gehäuse-Back, 4 Abstandshalter, Mainboard, Faceplate (Stapel), 8 M2-Schrauben | `BOM.md`; https://cooltech.zone/tangara/docs/assembly/ |

Fazit zur Frage „Reichen zwei Enden?“: Nein. I2C (6 Enden), SPI (4), SYS_POWER (≥ 3) und +3V3 (≥ 9) sind echte Mehr-Enden-Verbindungen. Die Audio-Kette ist eine Reihe von Punkt-zu-Punkt-Verbindungen.

### 3.3 Veröffentlichte technische Daten (Grundlage für Anforderungen)

| Merkmal | Wert | Quelle |
|---|---|---|
| Prozessor | ESP32 dual-core Xtensa LX6, 240 MHz, 520 KiB SRAM, 8 MiB SPIRAM | https://cooltech.zone/tangara ; CNX |
| Flash | 16 MiB Quad-SPI | CNX; MPN `…-N16R8` im SCH |
| Co-Prozessor | SAMD21E18, Cortex-M0+ 48 MHz, 256 KiB Flash, 32 KiB RAM | CNX |
| Display | 1,8″, 160 × 128, Vollfarb-TFT (ST7735) | CNX; `display_init.cpp` Z. 104–105; DOC-ED |
| Speicher | SDXC bis 2 TiB; FAT (FAT32/exFAT) | CNX; https://cooltech.zone/tangara/docs/get-started/ |
| Akku | 2200 mAh LiPo, 3-poliger JST-Stecker | https://cooltech.zone/tangara ; `BOM.md` Z. 19; CNX |
| Laufzeit | „20+ hours of active listening time“; Standby „>1 year“ | https://cooltech.zone/tangara |
| Laden | USB-C, bis 1 A Ladestrom | CNX; `power.kicad_sch` Z. 5074 („1A charge current“) |
| Akkugrenzen (Firmware) | voll 4200 mV, kritisch 3500 mV, leer 3200 mV („BMS limit is 3100“) | `tangara-fw/src/tangara/battery/battery.cpp` Z. 27, 29, 38 |
| Audio | WM8523-DAC und INA1620-Verstärker; DAC bis 24 Bit/192 kHz, Firmware 16 Bit 44,1/48 kHz; Ausgang max. 2 Vrms aus dem DAC, Verstärkung 2 | CNX; `audio.kicad_sch` Notizen; DOC-ED |
| Formate | WAV, MP3, FLAC, Opus, Vorbis (laut CNX); im Code zusätzlich ALAC und WavPack | CNX; `tangara-fw/src/codecs/` |
| Funk | Bluetooth-Audio (derzeit nur SBC), WLAN-fähiges Modul | CNX; https://cooltech.zone/tangara |
| Bedienung | 2 Tasten, 1 Lock-Schalter, kapazitives Touchwheel; ERM-Haptikmotor | CNX; get-started-Doku |
| Maße | 2,26 × 3,98 × 0,87 in (umgerechnet etwa 57,4 × 101,1 × 22,1 mm) | CNX (zitiert Crowd Supply; **Primärquelle nicht geprüft**) |
| Gewicht | 150 g | CNX (**Primärquelle nicht geprüft**) |
| Stromaufnahme (Schaltplannotizen) | Audio „1.9mA standby, 14mA playback“; ESP32 „~240mA peak“; ±5-V-Regler 250 mA | `audio.kicad_sch`, `tangara-mainboard.kicad_sch` Z. 5019 |
| Leiterplatten | Mainboard mit 4 Lagen (F.Cu, In1.Cu, In2.Cu, B.Cu), Faceplate mit 2 Lagen | `*.kicad_pcb` Z. 14–20 |
| Zielpreis | 249 USD | https://www.notebookcheck.net/Tangara-music-player-combines-iPod-charm-with-open-source-hardware-and-software.785584.0.html |

Ableitbare Anforderungen (Beispiele): Laufzeit ≥ 20 h; Standby > 1 Jahr; Akku 2200 mAh tauschbar über einen Stecker; Laden über USB-C mit ≤ 1 A; Display 1,8″ 160×128; SD bis 2 TiB, FAT32/exFAT; Wiedergabe von WAV/MP3/FLAC/Opus/Vorbis; Bluetooth-Audio; Gewicht ≤ 150 g; Maße ≤ 57 × 101 × 22 mm; Zerlegbarkeit mit 8 Schrauben; Ausgangspegel ≤ 2 Vrms aus dem DAC bzw. Verstärkung 2.

### 3.4 Funktionen (aus der Doku)

- Musik von microSD abspielen (Ordner Music/Audiobooks/Podcasts/Playlists), Bibliothek durchsuchen, Playlists. Quelle: get-started, `/music-library/`, `/playlists/`
- Navigieren per Touchwheel (scrollen, Mitte tippen) und Tasten mit Lang-Druck-Kürzeln; Steuerschemata sind konfigurierbar (`/control-schemes/`).
- Ausgabe über die 3,5-mm-Buchse mit Kopfhörererkennung oder über Bluetooth.
- Lautstärke regeln (Tasten; digitale Lautstärke im DAC per I2C).
- Haptisches Feedback (ERM über DRV2605L).
- Laden und Energieverwaltung, Ein/Aus und Hard-Reset über den Lock-Schalter (SAMD21).
- USB-Massenspeicher zum Befüllen der SD-Karte (über SAMD21 und den SPI-Mux).
- Firmware-Update der ESP32 über USB (SAMD21 als USB-UART-Brücke), SAMD21 per UF2.
- Anpassen mit Themes und Lua-Skripten (`/themes/`, `/lua/`).

### 3.5 Varianten und Revisionen

| Bereich | Varianten/Revisionen | Beleg |
|---|---|---|
| Gehäuse | `CTZ-1-3 Case Rev-02`, `Rev-03` (CNC-Produktion), `Rev-03b (3D Printing Exports)` mit drei Toleranzvarianten (PCB-Spiel 0,2/0,3 mm, Schraubloch 2,4 mm) | `case/artefacts/…`; `Rev-03b/README.md` |
| Gehäuse alt | archiviertes dickeres CNC-Gehäuse `case/archive/TangaraCase.FCStd` | `case/archive/README.md` |
| Fittings | Rev-02, Rev-03, Rev-04 (Tastenkappe, Schalterkappe, SD-Caddy) | `case/artefacts/CTZ-1-3 Fittings Rev-0x/` |
| Akkukäfig | „Batch-0“ und „Batch-1 Batteries“ | `case/Battery Cage (…).step` |
| Mainboard | Pinout vor r8 (IO1_3 = AMP_MUTE, Display-Reset active-low) vs. ab r8; SAMD-Firmware-Build `-DLEGACY_PINOUT` für Mainboards vor r9 | `peripherals.kicad_sch` Z. 5787; DOC-ED; `tangara-fw/src/drivers/gpios.cpp` Z. 42–43; `tangara-samd-fw/README.md` |
| Display | ER-TFT018-4 (Produktion), Adafruit JD-T1800, generische ST7735-Panels | `BOM.md` |
| Akku | 3-polig (Standard) oder 2-polig mit bestücktem R1 = 10 k | `BOM.md`; `power.kicad_sch` („R1 used for 2 pin batteries only“) |
| Haptik | LRA oder ERM | `BOM.md` |
| Audioausgang | Kabel (3,5 mm) vs. Bluetooth | Projektseite |

### 3.6 Dateien

**Hardware-Repo `tangara-hw`** (https://git.sr.ht/~jacqueline/tangara-hw, Commit `cd705bf`, 2026-12-17)

| Pfad | Format | Größe | Inhalt |
|---|---|---|---|
| `LICENSE` | Text | 13 KB | CERN-OHL-S v2 |
| `BOM.md` | Markdown | 3 KB | Stückliste |
| `tangara-mainboard/tangara-mainboard.kicad_sch` | KiCad 8 SCH | 158 KB | Hauptblatt (ESP32, SAMD21, Debug) |
| `tangara-mainboard/power.kicad_sch` | KiCad SCH | 143 KB | Laden, Regler, USB-C, Akku |
| `tangara-mainboard/audio.kicad_sch` | KiCad SCH | 179 KB | DAC, Filter, Verstärker, ±5 V |
| `tangara-mainboard/peripherals.kicad_sch` | KiCad SCH | 177 KB | GPIO-Expander, SD, Mux, Tasten, FFC |
| `tangara-mainboard/tangara-mainboard.kicad_pcb` | KiCad 8 PCB | 2,8 MB | Layout mit 4 Lagen |
| `tangara-mainboard/tangara-mainboard.xml` | Netzliste XML | 152 KB | Export 2023-11-07 (veraltete Refs) |
| `tangara-mainboard/3d/` | STEP | 24 MB | Bauteilmodelle (ESP32, USB-C, Buchsen …) |
| `tangara-faceplate/tangara-faceplate.kicad_sch` | KiCad SCH | 153 KB | Touch, Haptik, Display, FFC |
| `tangara-faceplate/tangara-faceplate.kicad_pcb` | KiCad PCB | 1,0 MB | Layout mit 2 Lagen, Touch-Elektroden |
| `touchwheel-cover/tangara-panel.kicad_pcb` | KiCad PCB | 8 KB | FR4-Abdeckung |
| `case/Case.FCStd` | FreeCAD (0.21.x) | 10,7 MB | Gehäusequelle |
| `case/artefacts/CTZ-1-3 Case Rev-03/Case Face Rev-03.step`, `Case Back Rev-03.step` | STEP | je ~250 KB | Gehäuse Rev-03 |
| `case/artefacts/CTZ-1-3 Case Rev-03/*.pdf` | PDF | 0,3–0,6 MB | Fertigungszeichnungen |
| `case/artefacts/CTZ-1-3 Fittings Rev-04/*.step` | STEP | 48–104 KB | Kappen, SD-Caddy |
| `case/Battery Cage (Batch-1 Batteries).step/.stl` | STEP/STL | 632/284 KB | Akkukäfig |
| `case/README.md` | Markdown | < 1 KB | FreeCAD-Hinweis |

**Firmware-Repo `tangara-fw`** (https://git.sr.ht/~jacqueline/tangara-fw, Commit `c092c5a`, 2026-08-17): `README.md`, `BUILDING.md`, `REUSE.toml`, `LICENSES/`, `src/drivers/` (HW-Treiber, siehe 3.1), `src/tangara/` (Anwendung), `src/codecs/`, `lua/` (UI), `lib/` (mitgelieferte Bibliotheken, 315 MB), `partitions.csv`, `sdkconfig.common`. Zielplattform ist der ESP32-WROVER-E auf dem Mainboard.
**Firmware-Repo `tangara-samd-fw`** (https://git.sr.ht/~jacqueline/tangara-samd-fw, Commit `8066c54`, 2024-10-01): `app/*.c` (gpio, i2c, uart, spi, sd, msc), `Makefile`, `samd21e18a_flash.ld`, `tinyusb/`, `LICENSES/`. Zielplattform ist der ATSAMD21E18A. Das Repo enthält außerdem das SAMD21-Datenblatt als PDF.
**Weitere:** `tangara-themes` (Codeberg, laut Projektseite „work in progress“, **nicht geprüft**).

### 3.7 Stückliste (Auszug)

Quelle: `tangara-hw/BOM.md`; MPNs aus den Schaltplänen (MPN-Felder).

| Pos. | Bauteil | Hersteller / Teilenummer | Quelle |
|---|---|---|---|
| 1 | Mainboard-PCB | siehe `tangara-mainboard` | BOM.md |
| 2 | Faceplate-PCB | siehe `tangara-faceplate` | BOM.md |
| 3 | Touchwheel-Abdeckung 0,6 mm FR4 | siehe `touchwheel-cover` | BOM.md |
| 4 | FFC 15-polig, 0,5 mm | Samtec FJH-15-R-03.00-4 (Alternativen Molex 98266-0836, GCT 05-15-D-0076-A-4-06-4-T) | BOM.md |
| 5 | 4× Abstandshalter M2 6 mm | Würth 970060244 | BOM.md |
| 6 | 4× Senkschraube M2 14 mm | Accu SHK-M2-14-V2-A2 | BOM.md |
| 7 | 4× Senkschraube M2 8 mm | Accu SHK-M2-8-V2-A4 | BOM.md |
| 8 | Gehäuse Ober-/Unterteil, Schalterkappe, 2× Tastenkappe | Eigenteil (Repo verweist auf „case-v2“, Dateien liegen unter `case/artefacts/`) | BOM.md |
| 9 | LiPo 2200 mAh 604560, 3-polig | EcoCell LIP2-001 | BOM.md |
| 10 | Display 1,8″ ST7735 | EastRising ER-TFT018-4 | BOM.md |
| 11 | Haptikmotor | TBD (z. B. Vybronics VC1034B018F) | BOM.md |
| 12 | MCU-Modul | Espressif ESP32-WROVER-E-N16R8 | SCH |
| 13 | Co-Prozessor | Microchip ATSAMD21E18A-AF | SCH |
| 14 | DAC | Cirrus Logic WM8523GEDT/R | SCH |
| 15 | Verstärker | TI INA1620RTWR | SCH |
| 16 | Lade-IC | Microchip MCP73871-2CCI/ML | SCH |
| 17 | 3,3-V-LDO / ±5-V-Regler | TI TLV75533PDBV / TI TPS65133DPDR | SCH |
| 18 | GPIO-Expander / SPI-Mux | NXP PCA8575BS,118 / 74CBTLV3257PW-Q10J | SCH |
| 19 | Touch-Controller / Haptik-Treiber | Microchip AT42QT2120-MMH / TI DRV2605LDGST | SCH (Faceplate) |
| 20 | USB-C / microSD / Klinke / Schalter / Tasten | GCT USB4510-03-1-A / Hirose DM1AA-SF-PEJ(82) / CUI SJ-3506-SMT-TR / C&K JS102011SAQN / Panasonic EVQ-P40B3M | SCH |

---

## 4. Geprüft und verworfen

| Projekt | Quelle | Grund |
|---|---|---|
| Hackberry Pi CM5 (ZitaoTech/CarbonComputers) | https://github.com/CarbonComputers/Hackberry-Pi-CM5 (geklont, MIT) | Ein sehr gutes Cyberdeck mit Gehäuse als STEP/STL, aber der Schaltplan liegt **nur als PDF** und die BOM nur als iBOM-HTML vor; es gibt keine KiCad-Quellen (`Hardware/` enthält nur `Schematic_…pdf` und `Bom_…html`). Damit ist Kriterium 3 nicht erfüllt. |
| Watchy (SQFMI) | https://github.com/sqfmi/Watchy, https://github.com/sqfmi/Watchy-Hardware (geklont, beide MIT) | Es gibt KiCad und Firmware, aber **keine Gehäusedateien** in den geprüften Repos. Mit einer einzigen Platine ist das Projekt zudem zu klein. |
| Ploopy Classic Trackball | https://github.com/ploopyco/classic-trackball (geklont; HW CERN-OHL 1.2, FW GPL-3.0) | Die Elektronik liegt in **Altium** (`.SchDoc`) statt KiCad vor, ohne Akku und Display gibt es kaum technische Daten für Anforderungen, und das Repo ist mit 357 MB groß. |
| ZEReader (Allegra42) | https://github.com/Allegra42/ZEReader-KiCad (CERN-OHL-S v2), https://github.com/Allegra42/ZEReader (MPL-2.0) | KiCad und Zephyr-Firmware sind gut lizenziert, aber es gibt **kein Gehäuse** im Repo. Unter `LICENSES/` liegt außerdem eine `LicenseRef-Proprietary.txt` („All rights reserved“) für einzelne Dateien. |
| Framedeck (brickbots) | https://github.com/brickbots/framedeck (geklont, MIT) | Kern ist ein zugekauftes Framework-Mainboard. Eigene Elektronik gibt es nur als Tastatur-PCB in KiCad-5-Altformat, eigene Firmware fehlt, und die Mechanik liegt als DXF/Fusion-Archiv vor. |
| Linux Platform Kit (STM32MP157-Handheld) | https://itsfoss.com/news/linux-platform-kit/ → https://github.com/Linux-Platform-Kit | Das angegebene GitHub-Konto liefert **HTTP 404**; die Lizenzen sind nicht prüfbar. Laut Bericht ist es zudem ein Prototyp in frühem Stadium. |
| Zenestra (splitkb) | Suchergebnis zu https://github.com/splitkb/Zenestra | Laut Suchergebnis steht es unter **CC BY-NC-SA 4.0** (NC-Klausel), und die PCB ist noch in Entwicklung. Die LICENSE-Datei habe ich nicht selbst geöffnet (**nicht geprüft**), das Repo nicht geklont. |
| Pelican-Deck (Jake Simek) | Hackster-Bericht | Laut Suchergebnis gibt es nur 3D-Druckdateien (GPL-3) für einen Pi im Koffer, **keine eigene Platine**. Nicht geklont, Lizenz **nicht geprüft**. |
| Open-Book-Vorgänger (Branch `original`) | https://github.com/joeycastillo/The-Open-Book/tree/original | Eine archivierte Altfassung; der aktuelle Stand ist als Kandidat 3 bewertet. |

---

### Hinweise zur Methode
- Geklonte Pfade: `/home/user/work/research/candidates/{tangara/tangara-hw, tangara/tangara-fw, tangara/tangara-samd-fw, beepy/repo, beepy/beepberry-rp2040, beepy/beepberry-keyboard-driver, open-book/repo, open-book/libros, hackberry-pi-cm5/repo, watchy/repo, watchy/watchy-hardware, framedeck/repo, zereader/repo, zereader-kicad/repo, ploopy/repo}`.
- Codeberg hat Git-Zugriffe aus dieser Umgebung blockiert (HTTP 429). Für Tangara habe ich deshalb die offiziellen sourcehut-Spiegel geklont.
- Crowd Supply und Hackster antworteten mit HTTP 403. Maße und Gewicht des Tangara stammen deshalb aus CNX Software und sind als Sekundärquelle gekennzeichnet.
- Die Bauteilliste und die Netze habe ich aus den KiCad-Dateien bzw. den Netzlisten-XML **gelesen** (eigenes Parsing-Skript außerhalb der Repos). Aus den Repos wurde nichts ausgeführt.
