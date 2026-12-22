# Auftrag AP8 Inspector

**Entwurf vom 22.12.2026.** Die Basis und Abschnitt 5 werden ergänzt, sobald AP9 zusammengeführt ist (es bringt die Felder je Datentyp). Erst dann startet der Bau-Agent.

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/08-inspector` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP7a und AP9. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap08-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Jedes Objekt zeigt und ändert seine Angaben am selben Ort: in der rechten Leiste. Am Ende zeigt der Inspector für jedes ausgewählte Objekt den Kopf, die Eigenschaften aus dem Schema, die Verknüpfungen, die Abschnitte der Module und die Notizen, nach `docs/design.md`, Abschnitt 11, dem Muster `docs/design/muster/05-inspector.html` und der Skizze `docs/skizzen/v0.1a/03-inspector`. Jede Änderung ist ein Befehl und ein Undo-Schritt.

Gebaut und geprüft wird gegen den Ersatz-Dienst und am Schaufenster.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP8
3. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; Abschnitt 11 ganz; 4.3 (Markdown-Text); 7.4; aus Abschnitt 8 die Bausteine, die du nutzt, und 8.9 (Objektauswahl zum Verknüpfen); Abschnitte 13, 14, 15.1 bis 15.3, 16; 17.1 bis 17.7; „Hinweise für den Bau“, Zeilen 13, 14 und 18
4. `docs/design/muster/05-inspector.html` mit `bausteine.css`; die Skizze `docs/skizzen/v0.1a/03-inspector.html` mit den zwei Bildern
5. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5 und 9; `docs/plan/v0.1a/ap09-bericht.md`: wie der Inspector die Felder je Datentyp einbindet
6. `docs/architecture/03-module.md`, Abschnitte 3 und 5; `04-code-aufbau.md`, Abschnitte 3, 5, 6 und 7
7. `docs/architecture/02-befehle.md`, Abschnitt 7 (`object.update`, `link.create`, `link.update`, `link.delete`, `interface.connect`, `note.create`, `requirement.derive`) und Abschnitt 8
8. `docs/architecture/01-datenschema.md`: Abschnitt 5 (Felder, unbekannte und fehlerhafte), Abschnitt 6 (Verknüpfung), 7.5 (Notiz), 7.8 (Kenngrößen, „Gesamtwert“), Abschnitt 8 (Beziehungen und erlaubte Enden, 8.2 Enden einer Schnittstelle), Abschnitt 12
9. `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“

## 3. Umfang

Enthalten: der Inhalt von AP8 im Plan, wörtlich. Dazu:

1. **Kopf** (11.1): Symbol, Kennung, Titel; er bleibt beim Rollen stehen. Der Titel ist dort änderbar. „More actions“ bietet die Aktionen des Objekts aus der Liste der Aktionen an (etwa „Delete“, „Show in graph“); ist eine davon noch nicht angemeldet, ist ihr Eintrag deaktiviert.
2. **Properties** (11.2 bis 11.4): die Felder aus dem Schema in der Reihenfolge aus 17.4, mit den Bausteinen je Datentyp aus AP9. Du baust den Schalter „Total value“ an einer Kenngröße und den Zeitpunkt einer Notiz. Ein neues Feld im Schema erscheint ohne Änderung am Code der Oberfläche (Abnahmepunkt 4).
3. **Der Texteditor für Markdown** (11.4, 4.3): Du ersetzst den einen Baustein, den AP9 dafür angelegt hat, durch einen Editor mit CodeMirror: zurückgenommene Zeichen der Auszeichnung, übernehmen mit `⌘↵` oder beim Verlassen. Seine Schnittstelle bleibt, damit die Tabelle nichts ändern muss. Farben und Schrift kommen aus den Tokens. Die Inhaltsrichtlinie wird nicht gelockert: Prüfe am Schaufenster, dass der Editor keinen `<style>`-Block zur Laufzeit anlegt (`showcase.complaints`); legt er einen an und gibt es keinen Weg ohne Lockerung, hältst du an und meldest es, und das gewöhnliche Feld aus AP9 bleibt.
4. **Links** (11.5, 11.7): gruppiert nach Beziehung und Richtung, mit den Lesarten aus 17.5; Anlegen über die Objektauswahl (8.9; es gibt sie seit AP9 als `ObjectPicker`), die nur erlaubte Ziele anbietet und, von dir ergänzt, zuletzt Benutztes zuerst nennt (das merkt sich das Fenster); Entfernen; die Angaben am Ende einer Schnittstelle; was gilt, wenn eine Verknüpfung selbst ausgewählt ist. Verknüpfungen zu Objekten ausgeblendeter Module stehen als Zahl „hidden“ da.
5. **Abschnitte der Module** (11.2, Punkt 3): am Element der Abschnitt „Requirements“ aus der Oberflächen-Seite von `requirements`; er fehlt, wenn das Modul ausgeblendet ist. Der Titel einer Anforderung wird dort gekürzt, weil rechts der Stand als Wort steht.
6. **Notes** (11.6): die Notizen zu diesem Objekt, das Feld zum Anlegen, „nichts gewählt“, „mehreres gewählt“ („Mixed values“).
7. **Fehler am Feld:** Lehnt der Dienst einen Befehl ab, steht der Grund am Feld (15.3); ein fehlerhaftes Feld aus der Datei wird mit seinem Wortlaut gezeigt und lässt sich ersetzen oder leeren.

Nicht enthalten: Tabellen und Felder je Datentyp (AP9; du änderst dort nur den Baustein für Markdown), Graph und die Aktion „Delete“ (AP10), Suche, Befehlspalette, Einträge des Kontextmenüs, „Copy key“ (AP11), Projektliste (AP7b).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/inspector/**` | der Inspector |
| `packages/ui/src/fields/` | nur der eine Baustein für Markdown (Editor statt Feld), mit seinem Test. Sonst änderst du dort nichts; steckt ein Fehler in einem Feld, meldest du ihn |
| `packages/ui/src/components/` | nur neue Dateien für Bausteine, die noch fehlen. Vorhandene änderst du nicht |
| `packages/ui/src/fields/object-picker.tsx` | nur die Ordnung „zuletzt benutzt“ (8.9), mit Test |
| `packages/modules/*/src/ui/**` | neue Dateien für die Abschnitte der Module; in vorhandenen Dateien nur die Zeile, die sie anmeldet |
| `packages/texts/src/**` | eine neue Datei für die Texte des Inspectors; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien für das Schaufenster; vorhandene Dateien nicht ändern |
| `packages/ui/package.json`, `pnpm-lock.yaml` | durch die Pakete aus Abschnitt 8 |

In `packages/ui/src/index.ts`, `packages/texts/src/index.ts` und den `index.ts` der Module nur ergänzen, nichts umstellen. Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Wird ergänzt, sobald AP9 zusammengeführt ist: die Felder je Datentyp mit ihrer Schnittstelle, der Baustein für Markdown, `inspector-content.tsx` aus AP7a (wird gezeigt, sobald etwas ausgewählt ist), `useGraph()`, `useVisibleModel().hiddenLinks`, `useSelection()` (auch Verknüpfungen), `useSession().execute(name, input, fields)` mit den Gründen je Feld, `useAction`, `objectArea`, das Schaufenster.

## 6. Abnahmepunkte

Die Punkte 1 bis 5 aus `docs/plan/v0.1a.md`, AP8, wörtlich. Was an Punkt 1 einen Neustart braucht, wird gegen den Ersatz-Dienst als „schließen und wieder öffnen“ geprüft und mit AP6b geschlossen. Dazu:

- **I6.** Bilder am Schaufenster in Hell und Dunkel für ein Element (wie in Skizze 3: „Enclosure“), eine Anforderung, eine Schnittstelle mit ihren Enden, eine Notiz, „nichts gewählt“, „mehreres gewählt“, ein abgelehntes Feld und ein fehlerhaftes Feld. Sie gleichen dem Muster `05-inspector.html` und der Skizze 3. Ein Test misst Breite der Beschriftung, Zeilenhöhe und Kopf gegen die benannten Werte.
- **I7.** Die Objektauswahl bietet für jede Beziehung der Stufe genau die Ziele an, die das Schema erlaubt (Test über alle Beziehungen und Typen); eine unerlaubte Verknüpfung lässt sich über die Oberfläche nicht anlegen.
- **I8.** Der Inspector ist ganz per Tastatur bedienbar (Abschnitt 14); kein Feld verliert eine Eingabe, wenn das ausgewählte Objekt wechselt, ohne sie zu übernehmen oder zu verwerfen, wie 11.3 es sagt.
- **I9.** Ändert sich das Objekt von anderswo (Tabelle, Graph, Undo, `session.reloaded`), zeigt der Inspector den neuen Stand; ein Feld, das gerade bearbeitet wird, behält die Eingabe des Nutzers, bis er übernimmt oder verwirft.
- **I10.** Der Editor für Markdown hält die Inhaltsrichtlinie ein (kein Eintrag in `showcase.complaints`) und nimmt Farben und Schrift aus den Tokens (der Wächter-Test bleibt grün).

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für den Inspector gibt es ein freigegebenes Muster und eine Skizze. Fehlt im Design etwas, das der Nutzer sehen würde, hältst du an und meldest es; Werte und Texte erfindest du nicht. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- Der Kopf des Inspectors bleibt beim Rollen stehen.
- Kürzel ohne Haupttaste (`⌫`, `F2`) meinen im Inspector kein Objekt (`docs/design.md`, „Änderungen seit der Design-Runde“); Löschen geht dort über „More actions“.
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert.
- Das Schreiben in die Zwischenablage ist im Fenster gesperrt; „Copy key“ baust du nicht.

## 8. Erlaubte neue Abhängigkeiten

Für den Editor, in den Versionen aus `docs/architecture/07-pakete.md`: `@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`, mit dem, was sie selbst mitbringen. Sonst keine. Bringt eines davon ein Paket ohne Lizenztext in die Anwendung, meldest du es (so ging es AP10 mit `react-compiler-runtime`).

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Ein Baustein von AP7a oder ein Feld von AP9 hat einen Fehler oder reicht nicht.
- Ein Befehl, den der Inspector braucht, fehlt in `02-befehle.md`, Abschnitt 7.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Zusätzlich im Bericht: wie ein Modul einen Abschnitt beiträgt; wie das Kontextmenü (AP11) die Objektauswahl für „Link to“ nutzt; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.
