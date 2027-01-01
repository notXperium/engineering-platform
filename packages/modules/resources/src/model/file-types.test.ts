import { describe, expect, it } from 'vitest';
import { standardFolder, suggestedRole } from './index.ts';

// Word for word from docs/architecture/06-speicher.md, section 8.
const table = {
  electronics:
    'kicad_pro, kicad_sch, kicad_pcb, kicad_sym, kicad_mod, kicad_dru, kicad_wks, sch, brd, lbr, gbr, gtl, gbl, gts, gbs, gto, gbo, gko, gm1, drl, xln, net, cir, asc',
  mechanical:
    'step, stp, iges, igs, stl, 3mf, amf, obj, ply, f3d, f3z, fcstd, sldprt, sldasm, slddrw, x_t, sat, scad, dxf, dwg, gcode, bgcode, blend',
  documentation:
    'pdf, md, markdown, txt, rtf, doc, docx, odt, xls, xlsx, ods, csv, ppt, pptx, odp, html, htm, tex',
  assets:
    'png, jpg, jpeg, gif, webp, bmp, tif, tiff, svg, heic, ico, psd, xcf, ai, mp3, wav, mp4, mov, webm',
};

describe('the ending of a file name', () => {
  it.each(Object.entries(table))('suggests the folder %s', (folder, endings) => {
    for (const ending of endings.split(', ')) {
      const role = folder === 'documentation' ? 'document' : 'original';
      for (const name of [`a.${ending}`, `A b.c.${ending.toUpperCase()}`]) {
        expect([name, standardFolder(name), suggestedRole(name)]).toEqual([name, folder, role]);
      }
    }
  });

  it.each(['README', 'a.', 'a.unheard-of', '.pdf', 'pdf', 'a.pdf.zip', 'a.constructor', ''])(
    'says nothing at %j: it goes to the others',
    (name) => {
      expect(standardFolder(name)).toBe('assets');
      expect(suggestedRole(name)).toBe('original');
    },
  );
});
