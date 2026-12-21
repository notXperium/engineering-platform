# Was die aktuelle Dokumentation der Bausteine für das Design bedeutet

Stand: 21.12.2026. Ein Agent ohne Vorwissen hat die Annahmen des Designs gegen die aktuelle Dokumentation und die veröffentlichten Pakete geprüft: `@xyflow/react` 13.1.0, `electron` 45.8.2, `radix-ui` 1.9.1, `cmdk` 1.1.1, `react-resizable-panels` 4.27.6, `@tanstack/react-table` 9.3.3, `@tanstack/react-virtual` 3.15.4, CodeMirror 6. Das Ergebnis wandert in Schritt 5 als „Hinweise für den Bau“ nach `docs/design.md`; diese Datei verschwindet dann mit dem Ordner `entwurf/`.

## Bestätigt: Das Design ist damit baubar

| Annahme des Designs | Ergebnis | Quelle |
| --- | --- | --- |
| Rechtwinklige Linien mit scharfen Ecken | Linienart `step` (Radius immer 0). Mit runden Ecken: `smoothstep` mit `pathOptions.borderRadius` | https://reactflow.dev/api-reference/types/edge |
| Eigene Linien: Strichart, Strichstärke, Doppellinie aus zwei Pfaden | Eine Linie ist eine eigene Komponente und darf beliebiges SVG zeichnen. `BaseEdge` reicht `strokeDasharray`, `strokeWidth`, `className` durch | https://reactflow.dev/learn/customization/custom-edges |
| Beschriftung und anklickbare Zahl auf einer Linie | `EdgeLabelRenderer`; für Klicks `pointerEvents: 'all'` und die Klasse `nopan` | https://reactflow.dev/api-reference/components/edge-label-renderer |
| Eigene Pfeilspitze | `markerEnd` nimmt die Kennung eines eigenen `<marker>`. Eingebaut sind nur `Arrow` und `ArrowClosed` | https://reactflow.dev/examples/edges/markers |
| Verschachtelte Kästen, Linien von innen nach außen und an den Elternkasten | Geht mit `parentId`. Der eingebaute Gruppenknoten hat keine Anschlusspunkte: Ein Subsystem ist ein eigener Knotentyp | https://reactflow.dev/learn/layouting/sub-flows |
| Anschlusspunkte unsichtbar, aber vorhanden | `visibility: hidden` oder `opacity: 0`, nie `display: none` | https://reactflow.dev/learn/customization/handles |
| Punktraster der Zeichenfläche | `Background` mit `variant` Dots, `gap`, `size`, `color` | https://reactflow.dev/api-reference/components/background |
| Farben über Stellgrößen | CSS-Variablen `--xy-edge-stroke`, `--xy-edge-stroke-width`, `--xy-edge-stroke-selected`, `--xy-connectionline-stroke`, `--xy-background-pattern-dots-color`, `--xy-selection-background-color`, `--xy-selection-border`, `--xy-handle-background-color`, `--xy-handle-border-color` und weitere. Nötig ist nur `@xyflow/react/dist/base.css` | https://reactflow.dev/learn/customization/theming |
| Vereinfachter Kasten unter einer Zoomstufe | Zoom lesen mit `useViewportStore` (Auswahl `transform[2]`) | https://reactflow.dev/examples/interaction/contextual-zoom |
| Größe eines Kastens ziehen | `NodeResizer` mit `minWidth`, `minHeight`, `isVisible` | https://reactflow.dev/api-reference/components/node-resizer |
| Auswahlrahmen | Mit gedrückter Umschalttaste ziehen (`selectionKeyCode`); Aussehen nur über CSS | https://reactflow.dev/api-reference/react-flow |
| Linie während des Verbindens | `connectionLineComponent` oder `connectionLineStyle` | https://reactflow.dev/examples/edges/custom-connectionline |
| Eigene Titelleiste | `titleBarStyle: 'hidden'`; am Mac `trafficLightPosition`; unter Windows `titleBarOverlay` mit `color`, `symbolColor`, `height`, zur Laufzeit `setTitleBarOverlay` (für den Wechsel Hell und Dunkel) | https://www.electronjs.org/docs/latest/tutorial/custom-title-bar |
| Fenster an der oberen Leiste ziehen | CSS `app-region: drag`; jedes Bedienelement darin braucht `app-region: no-drag`. Auf ziehbaren Flächen kein eigenes Kontextmenü | https://www.electronjs.org/docs/latest/tutorial/custom-window-interactions |
| Hell, Dunkel, wie das System | `nativeTheme.themeSource`; dazu `shouldUseHighContrastColors`, `inForcedColorsMode` und das Ereignis `updated` | https://www.electronjs.org/docs/latest/api/native-theme |
| Kleinste Fenstergröße, Farbe beim Start, Vergrößerung | `minWidth`, `minHeight`, `backgroundColor`, `webContents.setZoomFactor` (0,25 bis 5) | https://www.electronjs.org/docs/latest/api/structures/base-window-options |
| Bedienelemente | Radix hat Menü, Kontextmenü, Dialog, Popover, Tooltip, Reiter, Auswahl, Kästchen, Schalter, Umschaltgruppe, Aufklappen, Rollbereich, Werkzeugleiste, Menüleiste. Zustände stehen als `data-state`, `data-disabled`, `data-highlighted` am Element | https://www.radix-ui.com/primitives/docs/guides/styling |
| Eigene Rollbalken, gleich auf Mac und Windows | Radix `ScrollArea`: Balken und Griff sind eigene Elemente über dem Inhalt | https://www.radix-ui.com/primitives/docs/components/scroll-area |
| Befehlspalette | cmdk mit Eingabe, Liste, Gruppe, Eintrag, „kein Treffer“ | README des Pakets |
| Leisten ziehen und einklappen | `Group`, `Panel`, `Separator`; `collapsible`, `collapsedSize`, `minSize`, `maxSize`; Zustand des Griffs in `data-separator` (`inactive`, `hover`, `active`, `focus`) | README des Pakets |
| Tabelle | Ohne eigenes Aussehen; Spaltenbreite, Reihenfolge, Sichtbarkeit, Sortieren, Filtern, Gruppieren, Aufklappen, Auswahl | https://tanstack.com/table/latest/docs/overview |
| Texteditor | Thema über `EditorView.theme`; Farben als `var(--…)` funktionieren, sicher dokumentiert ist der Weg über Klassen | https://codemirror.net/examples/styling/ |

## Abweichungen, die das Design oder den Bau betreffen

| Nr. | Befund | Folge |
| --- | --- | --- |
| 1 | **Unter Windows gibt es mit eigener Titelleiste keine Menüleiste des Systems.** Auch die Taste Alt blendet sie nicht ein (Quelltext von Electron 45.8.2, `root_view.cc`). Die Kürzel des Menüs bleiben aber wirksam | Regel des Designs: Unter Windows steht links in der oberen Leiste ein Menü-Knopf, der dasselbe Menü als Aufklappmenü zeigt. Am Mac bleibt die Menüleiste des Systems |
| 2 | Linien, die an einem Unterelement hängen, liegen von selbst über den Kästen. Eine Linie zwischen zwei Kästen der obersten Ebene, etwa eine zusammengefasste Linie am Rand eines Subsystems, liegt darunter | Bau: solchen Linien `zIndex` geben oder `zIndexMode` setzen. Im Design liegen Linien nie unter der Fläche eines Subsystems |
| 3 | Das Umhängen durch Hineinziehen ist bei React Flow nur als kostenpflichtiges Beispiel beschrieben. Die Bausteine dafür (`changeParent`, `getIntersectingNodes`) sind frei | Bau: selbst schreiben; der Versuch 1 hat es schon getan |
| 4 | Linien, die am nächsten Punkt des Kastenrands ansetzen, sind Beispielcode, keine eingebaute Funktion | Das Design setzt feste Anschlussseiten voraus (oben, rechts, unten, links, je Mitte), keine frei wandernden Ansatzpunkte |
| 5 | React Flow 13: `useStore` ist entfernt (jetzt `useViewportStore` und andere); die Stilregeln der Bibliothek liegen in der CSS-Ebene `xyflow` | Bau: eigene Regeln ohne Ebene oder in einer späteren Ebene, dann gewinnen sie |
| 6 | Farbe und Höhe der Fensterknöpfe lassen sich nur unter Windows setzen. Am Mac liegen die Knöpfe auf der eigenen Fläche | Passt zum Muster: Am Mac bleibt links Platz, unter Windows rechts |
| 7 | Radix: Der Tooltip meldet `closed`, `delayed-open`, `instant-open`. Eine Auswahl mit Suche (Combobox) gibt es nicht | Die Objektauswahl zum Verknüpfen (G9) wird aus cmdk oder aus Popover und Liste gebaut |
| 8 | cmdk: Der gewählte Eintrag wird mit `[data-selected="true"]` angesprochen | Bau |
| 9 | react-resizable-panels 4: Zahlen sind Bildpunkte; gespeichert wird über `useDefaultLayout`, nicht mehr über `autoSaveId` | Bau; die Maße der Leisten im Design sind ohnehin Bildpunkte |
| 10 | TanStack Table 9: Jede Funktion wird einzeln angemeldet; Gruppieren, Aufklappen und Summen sind drei Funktionen | Bau |
| 11 | „Feste Zeilenhöhe ist schneller“ steht so nicht in der Dokumentation; sie ist aber der beschriebene einfache Fall | Bleibt Empfehlung des Designs |
