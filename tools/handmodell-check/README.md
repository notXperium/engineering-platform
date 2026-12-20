# handmodell-check

Werkzeug der Architektur-Sitzung (Stufe 0). Kein Produktcode.

Es enthält das Datenschema der Formatversion 1 als Code und prüft damit ein Projektverzeichnis, vor allem das Beispielprojekt in `docs/handmodell/projekt/`.

| Datei | Inhalt |
| --- | --- |
| `src/schema.ts` | Typen, Beziehungen, Eigenschaften und Kenngrößen als reine Daten. Die maschinenlesbare Fassung von `docs/architecture/01-datenschema.md` |
| `src/validate.ts` | Prüfregeln, zur Laufzeit aus dem Schema erzeugt (Zod) |
| `src/canonical.ts` | Die deterministische Schreibweise |
| `src/check.ts` | Prüft ein Projekt: jede Zeile gegen das Schema, den Zusammenhang des Modells, die Schreibweise Byte für Byte |
| `src/tangara.ts` | Das Beispielprojekt in lesbarer Form |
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

## Was aus dem Werkzeug wird

In v0.1a entsteht der Fachkern in `packages/core`. Er übernimmt Schema, Prüfregeln und Schreibweise. Das Arbeitspaket AP2 muss dieselben Fälle erkennen wie dieses Werkzeug. Danach bleibt das Werkzeug als unabhängige Gegenprobe, bis die Tests des Kerns dieselben Fälle abdecken; dann kann es entfallen.

Die Dateien in `docs/handmodell/projekt/` sind maßgeblich. `src/tangara.ts` und `src/build.ts` haben sie einmal erzeugt und werden nicht weiter gepflegt, sobald das Beispielprojekt über die Anwendung selbst wächst.
