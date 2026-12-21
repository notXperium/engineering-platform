# Testversionen für Mac und Windows

Stand: Ergebnis der Architektur-Sitzung (Stufe 0) vom 20.12.2026, vom Nutzer am selben Tag freigegeben. Der Weg wurde mit einer kleinen Probe-Anwendung wirklich durchlaufen. Was nur an einem echten Mac oder PC prüfbar ist, steht in Abschnitt 5.

Der erste Teil ist für den Nutzer geschrieben, der zweite für die Sitzungen, die bauen.

## 1. Der Weg in Kürze

1. Am Ende jeder Stufe lässt die leitende Sitzung die Anwendung bei GitHub bauen. Niemand muss dafür etwas auf dem eigenen Rechner tun.
2. Das Ergebnis liegt danach im Repository `engineering-platform` auf der Seite **Releases**, als Entwurf. Nur du siehst ihn.
3. Du lädst dort eine Datei für den Mac oder für Windows und öffnest sie.
4. Beim ersten Öffnen warnt das Betriebssystem, weil die Anwendung nicht von Apple oder Microsoft geprüft ist. Du bestätigst das einmal. Die Schritte stehen unten.

Das kostet kein Geld, solange der Freibetrag von GitHub reicht (Abschnitt 6), und braucht kein Entwicklerkonto.

## 2. So öffnest du eine Testversion auf dem Mac

1. Öffne im Browser das Repository `engineering-platform` bei GitHub. Du musst angemeldet sein. Klicke rechts auf **Releases**.
2. Lade die Datei mit **arm64** im Namen. Sie ist für Macs mit Apple-Chip, also auch für deinen M3. Eine Fassung für Intel-Macs wird nicht mehr gebaut.
3. Öffne die geladene Datei im Ordner „Downloads“ mit einem Doppelklick. Es entsteht das Programm. Ziehe es in den Ordner „Programme“.
4. Starte das Programm mit einem Doppelklick. Es erscheint eine Meldung, dass es nicht geöffnet wurde, weil Apple es nicht prüfen konnte. Klicke auf **Fertig**. Wähle nicht „In den Papierkorb legen“.
5. Öffne Apfel-Menü → **Systemeinstellungen** → **Datenschutz & Sicherheit** und scrolle nach unten zum Abschnitt „Sicherheit“.
6. Dort steht der Name des Programms mit dem Knopf **Dennoch öffnen**. Klicke darauf, gib dein Mac-Passwort ein und bestätige mit **Öffnen**. Der Knopf steht nur etwa eine Stunde lang da. Fehlt er, wiederhole Schritt 4.
7. Ab jetzt startet das Programm normal.

Bei jeder neuen Testversion kann es sein, dass du die Schritte 4 bis 6 wiederholen musst.

Erscheint stattdessen die Meldung, das Programm sei **beschädigt**: nicht weiter versuchen, sondern der Sitzung Bescheid geben.

## 3. So öffnest du eine Testversion auf dem Windows-PC

1. Öffne im Browser das Repository `engineering-platform` bei GitHub, angemeldet, und klicke auf **Releases**.
2. Lade die Datei, die auf **win-x64.exe** endet.
3. Öffne die geladene Datei. Erscheint ein blaues Fenster „Der Computer wurde durch Windows geschützt“, klicke auf **Weitere Informationen** und dann auf **Trotzdem ausführen**.
4. Die Installation läuft von selbst durch, ohne Fragen. Danach findest du das Programm im Startmenü.

Startet Windows das Programm gar nicht und bietet auch kein „Trotzdem ausführen“ an, ist vermutlich die „Intelligente App-Steuerung“ eingeschaltet. Sie sperrt alle ungeprüften Programme, ohne Ausnahme für ein einzelnes. Du findest sie unter **Einstellungen → Datenschutz und Sicherheit → Windows-Sicherheit → App- und Browsersteuerung**. Sie lässt sich dort ausschalten. Das ist eine Schutzfunktion; sag der Sitzung Bescheid, bevor du sie ausschaltest.

## 4. Was der Probelauf gezeigt hat

Eine kleine Probe-Anwendung wurde am 20.12.2026 im öffentlichen Wegwerf-Repository gebaut. Die Sitzung hat das Ergebnis bei GitHub nachgeprüft (Lauf 50566443064).

| Geprüft | Ergebnis |
| --- | --- |
| Bau für Mac mit Apple-Chip und mit Intel | gelingt, 4 Minuten 16 Sekunden für beide zusammen, samt allen Prüfungen |
| Bau für Windows | gelingt, 1 Minute 46 Sekunden |
| Größe der Dateien | je rund 118 bis 124 MB |
| Signatur auf dem Mac | gültig („ad hoc“). Ohne sie startet ein Programm auf einem Mac mit Apple-Chip gar nicht |
| Start des gebauten Programms | gelingt auf Mac mit Apple-Chip, auf Mac mit Intel und auf Windows, auch nach der Installation |
| Mac nach einem Download | Das Programm wird als „nicht von Apple geprüft“ behandelt, **nicht** als „beschädigt“. Das ist der Fall, in dem „Dennoch öffnen“ hilft |
| Ablage als Release-Entwurf | gelingt, alle drei Dateien liegen dort und lassen sich laden |

Einzelheiten mit allen Ausgaben: `docs/spikes/04-testversion-probelauf.md`.

## 5. Was nur du prüfen kannst

Der Probelauf lief auf Rechnern von GitHub, auf denen niemand klicken kann. Offen ist deshalb:

1. Der Klick auf „Dennoch öffnen“ am echten Mac und der Start danach.
2. Ob dein Mac die neue Version des Systems (macOS 26) hat und sich dort gleich verhält. Getestet wurde macOS 15.
3. Die Meldung von Windows bei einem echten Download und ob bei dir die „Intelligente App-Steuerung“ eingeschaltet ist.
4. Ob eine neue Testversion die Bestätigung jedes Mal erneut verlangt.

Die Probe-Anwendung jetzt auszuprobieren hast du am 20.12.2026 abgelehnt (Freigabe, Frage F3). Diese Punkte werden deshalb mit der ersten Testversion von v0.1a geprüft.

## 6. Kosten und Grenzen

Stand 21.12.2026: Du hast entschieden, dass das Code-Repository öffentlich sein darf, solange das Vorhaben für Fremde nicht interessant ist (Entscheidung Nr. 72). In einem öffentlichen Repository kosten die automatischen Läufe nichts; dann brauchst du weder Zahlungsmittel noch Ausgabengrenze. Die Testversionen bleiben als Entwurf abgelegt und sind für Fremde nicht sichtbar. Was folgt, gilt für ein privates Repository, also wieder, sobald du es auf privat stellst. Dort sind automatische Läufe bei GitHub begrenzt (Stand Dezember 2026, GitHub Free):

| | Wert |
| --- | --- |
| Kostenloses Guthaben je Monat | 12 US-Dollar |
| Eine Minute auf einem Mac von GitHub | 0,062 US-Dollar |
| Eine Minute auf Windows | 0,010 US-Dollar |
| Eine Minute auf Linux | 0,006 US-Dollar |
| Ein Bau der Testversion (Mac und Windows) | rund 0,35 US-Dollar, gerechnet aus den gemessenen Zeiten |
| Bauten je Monat im kostenlosen Guthaben | rund 34, wenn sonst nichts läuft |

Ist das Guthaben aufgebraucht und bei GitHub kein Zahlungsmittel hinterlegt, laufen bis zum Monatsende keine Läufe mehr. Es entstehen keine Kosten.

Das Guthaben teilen sich der Bau der Testversionen und die automatischen Tests. Vor allem Tests auf dem Mac verbrauchen es.

**Deine Entscheidung vom 20.12.2026** (Freigabe, Punkt 10, Möglichkeit C, und deine Antwort auf Frage F2): Das Repository bleibt privat. Der Mac wird nicht sparsamer getestet, weil du die Anwendung vor allem dort nutzt. Du kannst jederzeit eine Testversion verlangen. Ein Zahlungsmittel ist noch nicht hinterlegt; du hinterlegst es, sobald es nötig wird. Die leitende Sitzung sagt dir Bescheid, wenn drei Viertel des Freibetrags verbraucht sind.

Ist ein Zahlungsmittel hinterlegt, wird abgerechnet, was über den Freibetrag hinausgeht. Wie viel das ist, lässt sich erst mit v0.1a messen. Geschätzt: in einem Monat mit viel Bauarbeit zwischen nichts und rund 15 US-Dollar.

### Wenn es nötig wird: Zahlungsmittel und Ausgabengrenze

Das kann nur der Inhaber des GitHub-Kontos. Es dauert etwa fünf Minuten. Nötig wird es erst, wenn der Freibetrag in einem Monat nicht reicht. Die Namen der Schaltflächen stammen aus der Anleitung von GitHub, Stand 20.12.2026.

**Zahlungsmittel:**

1. Bei GitHub oben rechts auf dein Profilbild klicken, dann auf **Settings**.
2. Links im Abschnitt **Access** auf **Billing & Licensing** klicken, dann auf **Payment information**.
3. Bei **Payment method** auf **Edit** klicken und das Zahlungsmittel eintragen.

**Ausgabengrenze:**

1. Auf derselben Seite **Billing & Licensing** auf **Budgets and alerts** klicken.
2. Auf **New budget** klicken.
3. Bei „Budget Type“ **Product-level budget** wählen und in der Liste **Actions** auswählen.
4. Bei „Budget“ den Betrag eintragen: 25 US-Dollar (deine Entscheidung vom 21.12.2026).
5. Das Häkchen bei **Stop usage when budget limit is reached** setzen. Ohne dieses Häkchen kommt nur eine E-Mail, und die Läufe kosten weiter.
6. Bei „Alerts“ **Receive budget threshold alerts** einschalten. Dann schreibt GitHub dir bei 75, 90 und 100 Prozent.
7. Auf **Create budget** klicken.

Zwei Dinge, die die Anleitung von GitHub nicht eindeutig sagt und die sich erst an deinem Konto zeigen: ob auf einem persönlichen Konto schon eine Grenze voreingestellt ist, und ob der Betrag zusätzlich zum Freibetrag zählt. Das Beispiel dort spricht dafür, dass er zusätzlich zählt. Steht bei dir schon eine Grenze, änderst du sie über die drei Punkte daneben und **Edit**.

Bis das Zahlungsmittel hinterlegt ist, gilt: Ist der Freibetrag verbraucht, halten die Läufe bis zum Monatsende an. Es entstehen keine Kosten.

Die anderen beiden Wege standen zur Wahl und sind nicht gewählt: sparsam testen und kostenlos bleiben (A), oder das Repository öffentlich machen (B).

## 7. Später

- **Automatisches Update:** auf dem Mac nur mit einer von Apple geprüften Anwendung zuverlässig. Für Testversionen lädst du jede neue Version von Hand.
- **Geprüfte Anwendung ohne Warnung:** nur nötig, wenn die Anwendung veröffentlicht wird. Für den Mac braucht es das Entwicklerprogramm von Apple für 99 US-Dollar im Jahr. Für Windows gibt es den günstigen Dienst von Microsoft für Einzelpersonen derzeit nur in den USA und Kanada.

---

# Für die Sitzungen, die bauen

## Werkzeug und Einstellungen

Gebaut wird mit `electron-builder`. Diese Einstellungen sind im Probelauf belegt:

```yaml
mac:
  target:
    - target: zip
      arch: [arm64]        # Der Nutzer hat einen Mac mit Apple-Chip (M3). Für Intel-Macs: x64 ergänzen
  identity: "-"            # ad-hoc-Signatur. Ohne diese Zeile signiert electron-builder gar nicht
  hardenedRuntime: false   # nötig bei ad-hoc-Signatur
  gatekeeperAssess: false
  notarize: false
win:
  target:
    - target: nsis
      arch: [x64]
nsis:
  oneClick: true
  perMachine: false        # Installation für den angemeldeten Nutzer, ohne Administratorrechte
publish: null
```

- Mac: ZIP statt DMG. Ein DMG lässt sich bauen, bringt für Testversionen aber nichts und kostet Mac-Minuten.
- Ein Mac-Runner mit Apple-Chip (`macos-15`) baut die Fassung für den Apple-Chip. Im Probelauf hat er beide Architekturen gebaut.
- Der Windows-Installer braucht einen Windows-Runner (`windows-2025`), das Signieren auf dem Mac einen Mac-Runner. Von Linux aus geht beides nicht.

## Ablauf bei GitHub

Vorlage: `docs/spikes/code/testbuild/workflow-spike-testbuild.yml`. Für das Code-Repository gilt:

1. Auslöser: Die leitende Sitzung lädt den Stand, der gebaut werden soll, in den Zweig `testversion` hoch (`tools/dev/git-remote.sh push origin stufe-<Stufe>:testversion`). Nie bei jedem Hochladen. Ein Tag geht nicht: Der Zugang einer Sitzung lädt nur Zweige hoch. Ein Start von Hand geht erst, wenn der Ablauf im Hauptzweig liegt. Den Namen der Testversion bildet der Lauf selbst.
2. Ein Auftrag legt den Release-Entwurf an, ein Mac-Auftrag und ein Windows-Auftrag bauen und hängen ihre Dateien an (`gh release upload`, Recht `contents: write`).
3. Keine Artefakte des Laufs verwenden. Ihr Speicher ist bei GitHub Free auf 500 MB begrenzt, ein Bau erzeugt rund 360 MB.
4. Nach dem Bau prüft der Mac-Auftrag `codesign --verify --deep --strict` und startet das gebaute Programm mit einem Selbsttest. Der Windows-Auftrag installiert still (`/S`) und startet ebenfalls den Selbsttest. Schlägt der Selbsttest fehl, wird nichts angehängt.
5. Ältere Entwürfe löscht ein Auftrag im Lauf. Eine Sitzung kann Releases über ihre eigene Schnittstelle nicht löschen.

Der Selbsttest ist ein Startargument der Anwendung: Fenster öffnen, eine Zeile mit Version, System und Architektur in eine Datei schreiben, beenden. Unter Windows schreibt eine Electron-Anwendung nichts auf die Konsole, deshalb die Datei.

## Stolpersteine aus dem Probelauf

- Der Kontext `runner` ist in `env` auf der obersten Ebene eines Workflows nicht erlaubt.
- `spctl --assess` endet für eine nicht geprüfte Anwendung mit Fehlercode 3. Der Schritt braucht `set +e`, sonst bricht der Auftrag ab.
- Nur falls die Intel-Fassung wieder gebraucht wird: Ihr Start über Rosetta auf dem Apple-Chip-Runner scheiterte in einem von drei Läufen. Sie wird dann auf einem Intel-Runner (`macos-15-intel`) gestartet, nicht über Rosetta.
- Der Windows-Installer ist zwischen zwei Läufen nicht bitgleich. Prüfsummen eignen sich nicht, um Läufe zu vergleichen.

## Tests für die Abnahme

Playwright startet für den Abnahme-Test die gebaute Anwendung. Dafür muss in diesem Bau die Schutzeinstellung `nodeCliInspect` von Electron eingeschaltet bleiben. Die Testversion für den Nutzer und der Bau für die Tests dürfen sich nur darin unterscheiden.
