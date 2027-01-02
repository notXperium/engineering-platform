// Die Arbeitsdateien des Beispielprojekts (docs/handmodell/README.md, "Dateien seit v0.1b").
// Selbst erzeugt, klein und ohne Inhalt der Vorlage: nur Namen und Arten sind die, die das
// Projekt haette. Gleiche Bytes bei jedem Lauf und auf jedem System; deshalb ist auch das Bild
// ohne Verdichtung gespeichert, denn deren Ergebnis haengt von der Fassung der Bibliothek ab.

const text = (value: string): Uint8Array => new TextEncoder().encode(value);

// --- KiCad: kleine Textdateien in der Form, die KiCad 8 schreibt ---

const uuid = (number: number): string => `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;

function schematic(title: string, parts: readonly string[]): Uint8Array {
  const lines = parts.flatMap((part, index) => [
    `  (rectangle (start ${40 + index * 50} 60) (end ${80 + index * 50} 90)`,
    '    (stroke (width 0.254) (type default)) (fill (type none))',
    `    (uuid "${uuid(100 + index)}"))`,
    `  (text "${part}" (exclude_from_sim no) (at ${60 + index * 50} 75 0)`,
    '    (effects (font (size 2.54 2.54)))',
    `    (uuid "${uuid(200 + index)}"))`,
  ]);
  const wires = parts.slice(1).flatMap((_, index) => [
    `  (wire (pts (xy ${80 + index * 50} 75) (xy ${90 + index * 50} 75))`,
    `    (stroke (width 0) (type default)) (uuid "${uuid(300 + index)}"))`,
  ]);
  return text(
    [
      '(kicad_sch (version 20231120) (generator "eeschema") (generator_version "8.0")',
      `  (uuid "${uuid(1)}")`,
      '  (paper "A4")',
      `  (title_block (title "${title}") (comment 1 "Sample file, drawn for tests"))`,
      '  (lib_symbols)',
      ...lines,
      ...wires,
      '  (sheet_instances (path "/" (page "1")))',
      ')',
      '',
    ].join('\n'),
  );
}

function board(title: string, width: number, height: number): Uint8Array {
  const corners = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ] as const;
  const edges = corners.map(([x, y], index) => {
    const [toX, toY] = corners[(index + 1) % corners.length]!;
    return `  (gr_line (start ${x} ${y}) (end ${toX} ${toY}) (stroke (width 0.1) (type default)) (layer "Edge.Cuts") (uuid "${uuid(400 + index)}"))`;
  });
  return text(
    [
      '(kicad_pcb (version 20240108) (generator "pcbnew") (generator_version "8.0")',
      '  (general (thickness 1.6) (legacy_teardrops no))',
      '  (paper "A4")',
      `  (title_block (title "${title}") (comment 1 "Sample file, drawn for tests"))`,
      '  (layers (0 "F.Cu" signal) (31 "B.Cu" signal) (44 "Edge.Cuts" user))',
      '  (setup (pad_to_mask_clearance 0))',
      '  (net 0 "")',
      ...edges,
      ')',
      '',
    ].join('\n'),
  );
}

// --- STEP: ein Quader aus sechs Flaechen (ISO 10303-21, AP214) ---

function box(name: string, width: number, depth: number, height: number): Uint8Array {
  const lines: string[] = [];
  const add = (entity: string): string => {
    lines.push(`#${lines.length + 1}=${entity};`);
    return `#${lines.length}`;
  };
  const real = (value: number): string => (Number.isInteger(value) ? `${value}.` : String(value));
  const point = (at: readonly number[]): string => add(`CARTESIAN_POINT('',(${at.map(real).join(',')}))`);
  const direction = (to: readonly number[]): string => add(`DIRECTION('',(${to.map(real).join(',')}))`);
  const axes = (at: readonly number[], z: readonly number[], x: readonly number[]): string =>
    add(`AXIS2_PLACEMENT_3D('',${point(at)},${direction(z)},${direction(x)})`);

  const context = add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
  add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${context})`);
  const productContext = add(`PRODUCT_CONTEXT('',${context},'mechanical')`);
  const product = add(`PRODUCT('${name}','${name}','',(${productContext}))`);
  const formation = add(`PRODUCT_DEFINITION_FORMATION('','',${product})`);
  const definitionContext = add(`PRODUCT_DEFINITION_CONTEXT('part definition',${context},'design')`);
  const definition = add(`PRODUCT_DEFINITION('design','',${formation},${definitionContext})`);
  const shape = add(`PRODUCT_DEFINITION_SHAPE('','',${definition})`);

  const size = [width, depth, height] as const;
  // Ecke 0 bis 7: je ein Bit fuer x, y und z.
  const at = (corner: number): readonly number[] => size.map((length, axis) => ((corner >> axis) & 1) * length);
  const vertices = Array.from({ length: 8 }, (_, corner) => add(`VERTEX_POINT('',${point(at(corner))})`));
  const edges = new Map<string, string>();
  const edge = (from: number, to: number): string => {
    const reversed = edges.get(`${to}-${from}`);
    if (reversed) return add(`ORIENTED_EDGE('',*,*,${reversed},.F.)`);
    const axis = [1, 2, 4].indexOf(from ^ to);
    const sign = to > from ? 1 : -1;
    const along = add(`VECTOR('',${direction([0, 1, 2].map((one) => (one === axis ? sign : 0)))},1.)`);
    const line = add(`LINE('',${point(at(from))},${along})`);
    const made = add(`EDGE_CURVE('',${vertices[from]},${vertices[to]},${line},.T.)`);
    edges.set(`${from}-${to}`, made);
    return add(`ORIENTED_EDGE('',*,*,${made},.T.)`);
  };
  // Je Flaeche ihre Ecken, von aussen gesehen gegen den Uhrzeigersinn, ihre Normale und eine Richtung in ihr.
  const sides: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
    [[0, 2, 3, 1], [0, 0, -1], [1, 0, 0]],
    [[4, 5, 7, 6], [0, 0, 1], [1, 0, 0]],
    [[0, 1, 5, 4], [0, -1, 0], [1, 0, 0]],
    [[2, 6, 7, 3], [0, 1, 0], [1, 0, 0]],
    [[0, 4, 6, 2], [-1, 0, 0], [0, 1, 0]],
    [[1, 3, 7, 5], [1, 0, 0], [0, 1, 0]],
  ];
  const faces = sides.map(([corners, normal, inside]) => {
    const loop = corners.map((corner, index) => edge(corner, corners[(index + 1) % 4]!));
    const bound = add(`FACE_OUTER_BOUND('',${add(`EDGE_LOOP('',(${loop.join(',')}))`)},.T.)`);
    const plane = add(`PLANE('',${axes(at(corners[0]!), normal, inside)})`);
    return add(`ADVANCED_FACE('',(${bound}),${plane},.T.)`);
  });
  const solid = add(`MANIFOLD_SOLID_BREP('${name}',${add(`CLOSED_SHELL('',(${faces.join(',')}))`)})`);

  const millimetre = add('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))');
  const radian = add('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))');
  const steradian = add('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())');
  const accuracy = add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-05),${millimetre},'distance_accuracy_value','')`);
  const units = add(
    `(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${accuracy}))GLOBAL_UNIT_ASSIGNED_CONTEXT((${millimetre},${radian},${steradian}))REPRESENTATION_CONTEXT('',''))`,
  );
  const origin = axes([0, 0, 0], [0, 0, 1], [1, 0, 0]);
  const representation = add(`ADVANCED_BREP_SHAPE_REPRESENTATION('',(${origin},${solid}),${units})`);
  add(`SHAPE_DEFINITION_REPRESENTATION(${shape},${representation})`);

  return text(
    [
      'ISO-10303-21;',
      'HEADER;',
      "FILE_DESCRIPTION(('Sample file, drawn for tests'),'2;1');",
      `FILE_NAME('${name}.step','2026-12-28T00:00:00',(''),(''),'','','');`,
      "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
      'ENDSEC;',
      'DATA;',
      ...lines,
      'ENDSEC;',
      'END-ISO-10303-21;',
      '',
    ].join('\n'),
  );
}

// --- PDF: je Seite Kaesten mit Namen und Linien dazwischen ---

function drawing(title: string, pages: readonly (readonly string[])[]): Uint8Array {
  const objects: string[] = [];
  const pageNumbers = pages.map((_, index) => 4 + index * 2);
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(`<< /Type /Pages /Count ${pages.length} /Kids [${pageNumbers.map((number) => `${number} 0 R`).join(' ')}] >>`);
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pages.forEach((boxes, index) => {
    const parts = boxes.flatMap((name, place) => {
      const [x, y] = [60 + (place % 3) * 260, 380 - Math.floor(place / 3) * 180];
      const line = place % 3 === 0 ? [] : [`${x - 80} ${y + 45} m ${x} ${y + 45} l S`];
      return [`${x} ${y} 180 90 re S`, ...line, `BT /F1 14 Tf ${x + 12} ${y + 40} Td (${name}) Tj ET`];
    });
    const content = [
      '1.5 w',
      '20 20 802 555 re S',
      `BT /F1 18 Tf 40 540 Td (${title}, page ${index + 1} of ${pages.length}) Tj ET`,
      ...parts,
      '',
    ].join('\n');
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R >>`,
    );
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
  });
  let file = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) file += `${String(offset).padStart(10, '0')} 00000 n \n`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return text(file);
}

// --- PNG: eine gezeichnete Vorderseite mit Anzeige, Rad und Tasten ---

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const joined = (...parts: readonly Uint8Array[]): Uint8Array => {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let place = 0;
  for (const part of parts) {
    all.set(part, place);
    place += part.length;
  }
  return all;
};
const number32 = (value: number): Uint8Array =>
  Uint8Array.of((value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255);

/** Ohne Verdichtung: Bloecke aus hoechstens 65.535 Bytes, davor je fuenf Bytes (RFC 1951, 3.2.4). */
function stored(data: Uint8Array): Uint8Array {
  const blocks: Uint8Array[] = [Uint8Array.of(0x78, 0x01)];
  for (let start = 0; start < data.length; start += 65_535) {
    const part = data.subarray(start, start + 65_535);
    const isLast = start + part.length >= data.length ? 1 : 0;
    const [low, high] = [part.length & 255, part.length >> 8];
    blocks.push(Uint8Array.of(isLast, low, high, ~low & 255, ~high & 255), part);
  }
  let [a, b] = [1, 0];
  for (const byte of data) {
    a = (a + byte) % 65_521;
    b = (b + a) % 65_521;
  }
  return joined(...blocks, number32(b * 65_536 + a));
}

function front(): Uint8Array {
  const [width, height] = [180, 312];
  // 16 Farben, zwei Bildpunkte je Byte.
  const colors = [0xf4f2ec, 0x2f3a46, 0x1b2129, 0x6fc3df, 0xd9d5ca, 0x8a9099, 0xf2b84b];
  const palette = new Uint8Array(48);
  colors.forEach((color, index) => palette.set([color >> 16, (color >> 8) & 255, color & 255], index * 3));
  const colorAt = (x: number, y: number): number => {
    const isIn = (left: number, top: number, w: number, h: number): boolean => x >= left && x < left + w && y >= top && y < top + h;
    const distance = (x - 90) ** 2 + (y - 226) ** 2;
    if (!isIn(6, 6, 168, 300)) return 0;
    if (!isIn(10, 10, 160, 292)) return 1;
    if (isIn(24, 28, 132, 110)) {
      if (!isIn(28, 32, 124, 102)) return 2;
      if (isIn(38, 46, 104, 8) || isIn(38, 62, 70, 5)) return 3;
      return isIn(38, 114, 62, 5) ? 6 : isIn(38, 114, 104, 5) ? 5 : 2;
    }
    if (distance < 18 ** 2) return 6;
    if (distance < 54 ** 2) return distance > 50 ** 2 ? 1 : 5;
    return 4;
  };
  const rows = new Uint8Array(height * (1 + width / 2));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x += 2) {
      rows[y * (1 + width / 2) + 1 + x / 2] = colorAt(x, y) * 16 + colorAt(x + 1, y);
    }
  }
  const chunk = (name: string, data: Uint8Array): Uint8Array => {
    const named = joined(text(name), data);
    return joined(number32(data.length), named, number32(crc32(named)));
  };
  return joined(
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    chunk('IHDR', joined(number32(width), number32(height), Uint8Array.of(4, 3, 0, 0, 0))),
    chunk('PLTE', palette),
    chunk('IDAT', stored(rows)),
    chunk('IEND', new Uint8Array()),
  );
}

// --- Text ---

const partsList = text(`# Bill of materials

The parts of the sample device that are no single component of a board. Written for
the tests of the application; the numbers are those of the model.

| Part | Qty | Goes to |
| --- | ---: | --- |
| Flat cable, 15 pins | 1 | Mainboard – Faceplate |
| Spacer M2 × 6 mm | 4 | Enclosure |
| Countersunk screw M2 × 14 mm | 4 | Enclosure |
| Countersunk screw M2 × 8 mm | 4 | Enclosure |

- The screws hold both halves of the case **and** the two boards.
- See \`mainboard-schematic.pdf\` for the components of the mainboard.
`);

/** Nach ihrem Pfad im Projekt. */
export const files: ReadonlyMap<string, Uint8Array> = new Map([
  ['files/electronics/mainboard.kicad_sch', schematic('Mainboard', ['ESP32', 'SAMD21', 'DAC', 'Amplifier'])],
  ['files/electronics/mainboard.kicad_pcb', board('Mainboard', 52, 94)],
  ['files/electronics/faceplate.kicad_pcb', board('Faceplate', 50, 90)],
  ['files/mechanical/case-front.step', box('case-front', 57.4, 101.1, 6)],
  ['files/mechanical/case-back.step', box('case-back', 57.4, 101.1, 12)],
  ['files/mechanical/battery-holder.step', box('battery-holder', 40, 50, 8)],
  [
    'files/documentation/mainboard-schematic.pdf',
    drawing('Mainboard', [
      ['USB-C port', 'Charger', 'Regulator 3.3 V'],
      ['ESP32', 'SAMD21', 'microSD card', 'Multiplexer'],
      ['DAC', 'Amplifier', 'Headphone jack'],
    ]),
  ],
  ['files/assets/tangara-front.png', front()],
  ['files/documentation/bom.md', partsList],
]);
