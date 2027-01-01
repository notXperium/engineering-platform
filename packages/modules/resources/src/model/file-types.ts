// What the ending of a file name suggests (06-speicher.md, section 8,
// "Standardordner je Dateityp"). Both are only suggestions; the user decides.

const endings = {
  electronics:
    'kicad_pro kicad_sch kicad_pcb kicad_sym kicad_mod kicad_dru kicad_wks sch brd lbr gbr gtl ' +
    'gbl gts gbs gto gbo gko gm1 drl xln net cir asc',
  mechanical:
    'step stp iges igs stl 3mf amf obj ply f3d f3z fcstd sldprt sldasm slddrw x_t sat scad dxf ' +
    'dwg gcode bgcode blend',
  documentation: 'pdf md markdown txt rtf doc docx odt xls xlsx ods csv ppt pptx odp html htm tex',
} as const;

/** Below "files". Pictures, sound and everything that is not listed go to "assets". */
export type StandardFolder = keyof typeof endings | 'assets';

const folderByEnding = new Map<string, StandardFolder>(
  (Object.keys(endings) as (keyof typeof endings)[]).flatMap((folder) =>
    endings[folder].split(' ').map((ending) => [ending, folder] as const),
  ),
);

/** The folder for a new file with this name. */
export function standardFolder(name: string): StandardFolder {
  const dot = name.lastIndexOf('.');
  // ".pdf" is a name without an ending.
  const ending = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  return folderByEnding.get(ending) ?? 'assets';
}

export type FileRole = 'original' | 'export' | 'document';

/** The role of a new link to a file with this name. */
export function suggestedRole(name: string): FileRole {
  return standardFolder(name) === 'documentation' ? 'document' : 'original';
}
