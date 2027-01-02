# handmodell-check

Werkzeug der Architektur-Sitzung (Stufe 0). Kein Produktcode.

Es enthält das Datenschema der Formatversion 2 als Code und prüft damit ein Projektverzeichnis, vor allem das Beispielprojekt in `docs/handmodell/projekt/`.

| Datei | Inhalt |
| --- | --- |
| `src/schema.ts` | Typen, Beziehungen, Eigenschaften und Kenngrößen als reine Daten. Die maschinenlesbare Fassung von `docs/architecture/01-datenschema.md` |
| `src/validate.ts` | Prüfregeln, zur Laufzeit aus dem Schema erzeugt (Zod) |
| `src/canonical.ts` | Die deterministische Schreibweise. Die Schreibfunktion setzt den Text selbst zusammen, Schlüssel für Schlüssel in der festgelegten Reihenfolge. Sie verlässt sich nicht auf die Reihenfolge der Schlüssel eines JavaScript-Objekts, denn die stellt Schlüssel wie `"9"` und `"10"` von selbst nach vorn |
| `src/check.ts` | Prüft ein Projekt: jede Zeile gegen das Schema, den Zusammenhang des Modells, die Schreibweise Byte für Byte (gelesener Text gegen neu geschriebenen Text), die Lage der Knotenpunkte im Systemgraph |
| `src/selftest.ts` | Selbsttest: verändert Kopien des Beispielprojekts und prüft, dass das Werkzeug jeden Fehler meldet und jeden erlaubten Fall annimmt |
| `src/tangara.ts` | Das Beispielprojekt in lesbarer Form |
| `src/files.ts` | Erzeugt die Arbeitsdateien des Beispielprojekts (seit v0.1b), bei jedem Lauf dieselben Bytes |
| `src/build.ts` | Erzeugt daraus die Dateien in `docs/handmodell/projekt/` |

## Ausführen

Voraussetzung: Node 22.18 oder neuer. TypeScript läuft ohne Übersetzen.

```bash
pnpm install
```

```bash
node src/check.ts ../../docs/handmodell/projekt
```

Erwartet: eine Zählung je Typ und die Zeile `Ergebnis: gueltig, in deterministischer Schreibweise.` Bei Fehlern endet das Werkzeug mit Rückgabewert 1 und nennt jede Stelle.

```bash
node src/selftest.ts
```

Erwartet: jede Zeile mit `ok` und am Ende `0 fehlgeschlagen`. Sonst Rückgabewert 1.

Einige Regeln, die das Werkzeug prüft, im Einzelnen:

- **Dateien (seit v0.1b):** Ein Artefakt trägt genau die Felder seiner Art; `path` beginnt mit `files/`, `hash` und `url` haben ihre Form, und der Titel einer Datei ist ihr Dateiname. `has-file` braucht eine Rolle. Die übrigen Regeln für `path` prüft nur das Modul `resources`. Der Aufruf auf der Befehlszeile rechnet außerdem Größe und Hash jeder Datei unter `files/` nach und meldet Dateien, die fehlen oder zu denen es kein Artefakt gibt.
- **Doppelte Verknüpfung:** Zwei Verknüpfungen desselben Typs zwischen denselben zwei Objekten sind nur dann doppelt, wenn sich ihre Varianten überschneiden. Ohne Varianten-Vermerk gilt eine Verknüpfung für alle Varianten. Bei `relates-to` zählt die Richtung nicht.
- **Währung:** `project.json` darf `currency` tragen (drei Großbuchstaben nach ISO 4217), zwischen `phases` und `modules`. Fehlt es, gilt `EUR`; `EUR` wird deshalb nicht geschrieben. Kosten (`cost`) haben genau die Währung des Projekts als Einheit.
- **Knotenpunkt:** Eine Schnittstelle mit mehr als zwei Enden darf in einer Graph-Ansicht nicht auf einem Unterkasten des innersten Kastens liegen, der alle ihre Enden enthält. Kästen ohne gespeicherte Größe nimmt das Werkzeug so groß an wie im Versuch 1: 180 × 64 Bildpunkte, zugeklappt 200 × 72; ein Kasten mit gelagerten Unterkästen ist mindestens so groß, dass diese mit 16 Bildpunkten Rand hineinpassen. Diese Annahme gilt nur für das Werkzeug; die echten Werte legt AP10 fest.

## Was aus dem Werkzeug wird

In v0.1a entsteht der Fachkern in `packages/core`. Er übernimmt Schema, Prüfregeln und Schreibweise. Das Arbeitspaket AP2 muss dieselben Fälle erkennen wie dieses Werkzeug. Danach bleibt das Werkzeug als unabhängige Gegenprobe, bis die Tests des Kerns dieselben Fälle abdecken; dann kann es entfallen.

Die Dateien in `docs/handmodell/projekt/` sind maßgeblich. `src/tangara.ts` und `src/build.ts` haben sie einmal erzeugt und werden nicht weiter gepflegt, sobald das Beispielprojekt über die Anwendung selbst wächst.
