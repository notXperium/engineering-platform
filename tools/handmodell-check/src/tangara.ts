// Beispielprojekt "Tangara" als Quelle fuer docs/handmodell/projekt/.
// Vorlage: Tangara von Cool Tech Zone, ein offener tragbarer Musikplayer.
// Quellen und Lizenzen: docs/handmodell/README.md
// Jede Angabe stammt aus den veroeffentlichten Dateien der Vorlage. Was wir selbst
// abgeleitet haben, ist in der Beschreibung des Objekts gekennzeichnet ("Derived by us").

export interface Obj {
  name: string; // symbolischer Name, nur in dieser Datei
  type: string;
  title: string;
  status?: string;
  variants?: string[];
  props?: Record<string, unknown>;
  description?: string;
}

export interface Lnk {
  type: string;
  source: string;
  target: string;
  variants?: string[];
  props?: Record<string, unknown>;
}

export const project = {
  title: 'Tangara',
  description:
    'Portable open-hardware music player by Cool Tech Zone, modelled as a sample project. Sources and licences: see docs/handmodell/README.md.',
  root: 'tangara',
};

const el = (
  name: string,
  title: string,
  label: string,
  disciplines: string[],
  extra: Record<string, unknown> = {},
  description?: string,
  variants?: string[],
): Obj => ({ name, type: 'element', title, props: { label, disciplines, ...extra }, description, variants });

const iface = (name: string, title: string, kind: string, spec: string, description?: string): Obj => ({
  name,
  type: 'interface',
  title,
  props: { kind, spec },
  description,
});

const fn = (name: string, title: string, description: string): Obj => ({ name, type: 'function', title, description });

const req = (
  name: string,
  title: string,
  status: string,
  props: { kind: string; priority: string; verification: string; rationale?: string },
  description: string,
  variants?: string[],
): Obj => ({ name, type: 'requirement', title, status, props, description, variants });

export const objects: Obj[] = [
  // --- Varianten ---
  {
    name: 'v3pin',
    type: 'variant',
    title: '3-pin battery',
    description: 'Standard build with a 3-pin LiPo cell that carries a temperature sensor (NTC). Source: BOM.md.',
  },
  {
    name: 'v2pin',
    type: 'variant',
    title: '2-pin battery',
    description:
      'Alternative build with a 2-pin LiPo cell without temperature sensor. Resistor R1 on the mainboard is fitted instead. Source: BOM.md and note in power.kicad_sch ("R1 used for 2 pin batteries only").',
  },

  // --- Elemente: Aufbau des Geraets ---
  el(
    'tangara',
    'Tangara',
    'System',
    ['electronics', 'mechanical', 'software'],
    { phase: 'release', metrics: { mass: { value: 150, unit: 'g', basis: 'total' } } },
    'Portable music player with touchwheel, 1.8 inch display, headphone output, Bluetooth audio and microSD library. OSHWA certified (AU000017). Mass from a secondary source (CNX Software).',
  ),
  el('mainboard', 'Mainboard', 'Assembly', ['electronics'], { phase: 'release' }, 'Four-layer PCB designed in KiCad 8. Carries controller, power, audio and storage.'),
  el(
    'esp32',
    'ESP32 module',
    'Component',
    ['electronics'],
    { manufacturer: 'Espressif', model: 'ESP32-WROVER-E', partNumber: 'ESP32-WROVER-E-N16R8' },
    'Main controller. Dual-core Xtensa LX6 at 240 MHz, 16 MiB flash, 8 MiB PSRAM, Wi-Fi and Bluetooth. Schematic note: about 240 mA peak.',
  ),
  el(
    'samd21',
    'SAMD21 co-processor',
    'Component',
    ['electronics'],
    { manufacturer: 'Microchip', model: 'ATSAMD21E18A', partNumber: 'ATSAMD21E18A-AF' },
    'Supervisor for USB, charging and system power. Acts as USB-to-UART bridge for the ESP32. I2C address 0x45.',
  ),
  el(
    'charger',
    'Battery charger',
    'Component',
    ['electronics'],
    { manufacturer: 'Microchip', model: 'MCP73871', partNumber: 'MCP73871-2CCI/ML' },
    'Charge and power-path management. Schematic note: 1 A charge current.',
  ),
  el(
    'ldo',
    '3.3 V regulator',
    'Component',
    ['electronics'],
    { manufacturer: 'Texas Instruments', model: 'TLV75533', partNumber: 'TLV75533PDBV' },
    'Main 3.3 V regulator, 500 mA.',
  ),
  el(
    'dac',
    'Audio DAC',
    'Component',
    ['electronics'],
    { manufacturer: 'Cirrus Logic', model: 'WM8523', partNumber: 'WM8523GEDT/R' },
    'Stereo DAC, up to 24 bit and 192 kHz. Volume is set digitally over I2C (address 0x1A). Schematic note: 1.9 mA standby, 14 mA playback.',
  ),
  el(
    'amp',
    'Headphone amplifier',
    'Component',
    ['electronics'],
    { manufacturer: 'Texas Instruments', model: 'INA1620', partNumber: 'INA1620RTWR' },
    'Headphone amplifier with gain 2 on a +5 V / -5 V supply.',
  ),
  el(
    'jack',
    'Headphone jack',
    'Component',
    ['electronics', 'mechanical'],
    { manufacturer: 'CUI Devices', partNumber: 'SJ-3506-SMT-TR' },
    '3.5 mm jack with plug detection.',
  ),
  el('sd', 'microSD slot', 'Component', ['electronics', 'mechanical'], { manufacturer: 'Hirose', partNumber: 'DM1AA-SF-PEJ(82)' }),
  el('usbc', 'USB-C connector', 'Component', ['electronics', 'mechanical'], { manufacturer: 'GCT', partNumber: 'USB4510-03-1-A' }),
  el(
    'button',
    'Volume button',
    'Component',
    ['electronics', 'mechanical'],
    { manufacturer: 'Panasonic', partNumber: 'EVQ-P40B3M', quantity: 2 },
    'Two identical side buttons for volume up and down.',
  ),
  el('faceplate', 'Faceplate', 'Assembly', ['electronics'], { phase: 'release' }, 'Two-layer PCB with the touch electrodes. Carries display and touch controller.'),
  el(
    'display',
    'Display',
    'Component',
    ['electronics'],
    { manufacturer: 'EastRising', partNumber: 'ER-TFT018-4' },
    '1.8 inch colour TFT, 160 x 128 pixels, ST7735 controller. Alternatives named in BOM.md: Adafruit JD-T1800 and generic ST7735R/S panels.',
  ),
  el(
    'touch',
    'Touchwheel controller',
    'Component',
    ['electronics'],
    { manufacturer: 'Microchip', model: 'AT42QT2120', partNumber: 'AT42QT2120-MMH' },
    'Capacitive touch controller for the touchwheel electrodes on the faceplate. I2C address 0x1C.',
  ),
  el(
    'battery3',
    'Battery (3-pin)',
    'Component',
    ['electronics'],
    { manufacturer: 'EcoCell', partNumber: 'LIP2-001' },
    'LiPo cell, 2200 mAh, type 604560, 3-pin JST plug with temperature sensor (NTC).',
    ['v3pin'],
  ),
  el(
    'battery2',
    'Battery (2-pin)',
    'Component',
    ['electronics'],
    {},
    'Generic 2-pin LiPo cell. Needs R1 fitted on the mainboard. Capacity is not specified by the source.',
    ['v2pin'],
  ),
  el('enclosure', 'Enclosure', 'Assembly', ['mechanical'], { phase: 'release' }, 'CNC-machined case, revision Rev-03. Source file Case.FCStd (FreeCAD) with STEP exports.'),
  el('caseFace', 'Case face', 'Component', ['mechanical'], {}, 'Front half of the case. STEP: case/artefacts/CTZ-1-3 Case Rev-03/Case Face Rev-03.step.'),
  el('caseBack', 'Case back', 'Component', ['mechanical'], {}, 'Rear half of the case. STEP: case/artefacts/CTZ-1-3 Case Rev-03/Case Back Rev-03.step.'),
  el(
    'fwEsp',
    'ESP32 firmware',
    'Firmware',
    ['software'],
    { phase: 'maintenance' },
    'Repository tangara-fw. C++17 on ESP-IDF, user interface in Lua with LVGL. Licence GPL-3.0-only. One driver per chip in src/drivers/.',
  ),
  el('fwSamd', 'SAMD21 firmware', 'Firmware', ['software'], { phase: 'maintenance' }, 'Repository tangara-samd-fw. C with TinyUSB. Licence GPL-3.0-only.'),

  // --- Schnittstellen ---
  iface(
    'i2c',
    'I2C bus',
    'data',
    'I2C, SDA GPIO4, SCL GPIO2',
    'Shared bus across both boards. Further members that are not modelled here: GPIO expander PCA8575 (0x20) and haptic driver DRV2605L (0x5A).',
  ),
  iface(
    'spi',
    'SPI bus',
    'data',
    'SPI, PICO GPIO23, POCI GPIO19, SCLK GPIO18',
    'The SD card lines pass through a multiplexer (74CBTLV3257) so that either the ESP32 or the SAMD21 can reach the card.',
  ),
  iface('i2s', 'I2S audio', 'data', 'I2S, MCLK GPIO0, BCLK GPIO26, WS GPIO27, DATA GPIO5'),
  iface('lineOut', 'Analog audio', 'electrical', 'Line level, low-pass with -3 dB at 105 kHz'),
  iface('hpOut', 'Headphone output', 'electrical', 'Stereo, amplifier gain 2'),
  iface('uart', 'UART', 'data', 'UART between both controllers', 'Used to flash the ESP32 over USB.'),
  iface('usbData', 'USB data', 'data', 'USB D+ / D-'),
  iface('usbPower', 'USB power', 'power', 'VBUS 5 V from USB-C'),
  iface('batteryConn', 'Battery connection', 'power', 'JST PH plug on the mainboard', 'Battery voltage is also measured by the ESP32 (net BAT_LEVEL).'),
  iface('sysPower', 'System power', 'power', 'SYS_POWER from the power path', 'Also feeds the +5 V / -5 V regulator for the amplifier, which is not modelled here.'),
  iface('rail3v3', '3.3 V rail', 'power', '+3V3, 500 mA', 'Reaches the faceplate through the flat cable.'),
  iface(
    'ffc',
    'Flat cable mainboard to faceplate',
    'electrical',
    '15-pin FFC, 0.5 mm pitch',
    'Carries I2C, SPI, display control, touch interrupt, +3V3 and ground. Cable: Samtec FJH-15-R-03.00-4.',
  ),
  iface(
    'screws',
    'Case screw stack',
    'mechanical',
    '4x M2 standoff 6 mm, 8x M2 countersunk screw',
    'Both boards are stacked on standoffs between the two case halves.',
  ),

  // --- Funktionen ---
  fn('fPlay', 'Play music from microSD', 'Reads audio files from the card, decodes them and sends them to the audio output.'),
  fn('fNavigate', 'Navigate by touchwheel and buttons', 'Scroll and select on the touchwheel, change volume with the side buttons, show menus on the display.'),
  fn('fWired', 'Output audio to wired headphones', 'Analog output through DAC, amplifier and 3.5 mm jack.'),
  fn('fBluetooth', 'Output audio over Bluetooth', 'Streams audio to Bluetooth headphones or speakers.'),
  fn('fPower', 'Charge and manage power', 'Charges the battery over USB-C, switches system power and reports the charge state.'),
  fn('fMassStorage', 'Expose the SD card as USB mass storage', 'Lets a computer fill the card over USB without removing it.'),
  fn('fUpdate', 'Update firmware over USB', 'The SAMD21 bridges USB to UART so that the ESP32 can be flashed.'),

  // --- Anforderungen ---
  req(
    'rPlaytime',
    'Playback time of at least 20 hours',
    'approved',
    { kind: 'performance', priority: 'must', verification: 'test' },
    'The player runs for at least 20 hours of active listening on one charge. Source: project page ("20+ hours of active listening time").',
  ),
  req(
    'rCapacity',
    'Battery capacity of at least 2200 mAh',
    'approved',
    { kind: 'performance', priority: 'must', verification: 'inspection', rationale: 'Derived by us from the playback time and the published battery size.' },
    'The battery holds at least 2200 mAh.',
  ),
  req(
    'rCharge',
    'Charging over USB-C with up to 1 A',
    'approved',
    { kind: 'functional', priority: 'must', verification: 'test' },
    'The battery charges through the USB-C connector with a charge current of up to 1 A. Source: note in power.kicad_sch.',
  ),
  req(
    'rNtc',
    'Battery temperature is sensed while charging',
    'draft',
    { kind: 'functional', priority: 'should', verification: 'inspection', rationale: 'Derived by us from the 3-pin battery with NTC in BOM.md.' },
    'The charger reads the temperature sensor of the battery.',
    ['v3pin'],
  ),
  req(
    'rDisplay',
    'Colour display with 1.8 inch and 160 x 128 pixels',
    'approved',
    { kind: 'functional', priority: 'must', verification: 'inspection' },
    'The player has a full-colour display with 1.8 inch diagonal and 160 x 128 pixels.',
  ),
  req(
    'rStorage',
    'microSD cards up to 2 TiB with FAT32 or exFAT',
    'approved',
    { kind: 'functional', priority: 'must', verification: 'test' },
    'The player reads SDXC cards up to 2 TiB formatted with FAT32 or exFAT.',
  ),
  req(
    'rFormats',
    'Plays WAV, MP3, FLAC, Opus and Vorbis',
    'approved',
    { kind: 'functional', priority: 'must', verification: 'test' },
    'The player decodes WAV, MP3, FLAC, Opus and Vorbis files.',
  ),
  req(
    'rBluetooth',
    'Bluetooth audio output',
    'approved',
    { kind: 'functional', priority: 'should', verification: 'demonstration' },
    'Audio can be played on Bluetooth headphones or speakers.',
  ),
  req(
    'rMass',
    'Total mass of at most 150 g',
    'approved',
    { kind: 'constraint', priority: 'should', verification: 'inspection' },
    'The complete player weighs at most 150 g. Source: CNX Software, quoting the campaign page.',
  ),
  req(
    'rSize',
    'Outer dimensions of at most 57.4 × 101.1 × 22.1 mm',
    'approved',
    { kind: 'constraint', priority: 'should', verification: 'inspection' },
    'Converted from 2.26 × 3.98 × 0.87 inch. Source: CNX Software, quoting the campaign page.',
  ),
  req(
    'rOpen',
    'All design sources are published under free licences',
    'approved',
    { kind: 'goal', priority: 'must', verification: 'inspection' },
    'Schematics, board layouts, case models and firmware are public under free licences. The hardware is OSHWA certified.',
  ),

  // --- Notizen ---
  {
    name: 'nNetlist',
    type: 'note',
    title: 'Netlist exports are older than the schematics',
    props: { date: '2026-12-19T22:10:00Z' },
    description:
      'The XML netlists in the hardware repository were exported on 2023-11-07. Their reference designators no longer match the current schematics.\nUse part numbers instead of reference designators.',
  },
  {
    name: 'nFreecad',
    type: 'note',
    title: 'Case.FCStd needs FreeCAD 0.21',
    props: { date: '2026-12-19T22:12:00Z' },
    description:
      'According to the README files in the case folder, the FreeCAD source of the case only works in FreeCAD 0.21.x and is broken in FreeCAD 1. The STEP exports are not affected.',
  },
  {
    name: 'nBom',
    type: 'note',
    title: 'Open points in the published BOM',
    props: { date: '2026-12-19T22:15:00Z' },
    description:
      'BOM.md lists the SD card cover and the haptic motor as TBD. It refers to a folder `case-v2` that does not exist in the repository; the case files are under `case/artefacts/`.',
  },

  // --- Ansichten ---
  {
    name: 'viewGraph',
    type: 'view',
    title: 'System graph',
    props: {
      kind: 'graph',
      layers: ['functions'],
      nodes: {
        mainboard: { x: 40, y: 60, w: 520, h: 420 },
        faceplate: { x: 620, y: 60, w: 300, h: 200 },
        enclosure: { x: 620, y: 300, collapsed: true },
        battery3: { x: 40, y: 520 },
        battery2: { x: 240, y: 520 },
        fwEsp: { x: 980, y: 60 },
        fwSamd: { x: 980, y: 160 },
        esp32: { x: 20, y: 40 },
        samd21: { x: 20, y: 140 },
        // Knotenpunkt of the I2C bus: its ends lie on mainboard and faceplate, so it belongs to the
        // device box (innermost box containing all ends) and sits in the free gap between both boards.
        i2c: { x: 590, y: 150 },
      },
    },
  },
  {
    name: 'viewReqs',
    type: 'view',
    title: 'Requirements by priority',
    props: {
      kind: 'table',
      target: 'requirement',
      columns: [{ field: 'key', width: 90 }, { field: 'title', width: 380 }, { field: 'status' }, { field: 'props.priority' }, { field: 'props.verification' }],
      sort: [{ field: 'props.priority', dir: 'asc' }, { field: 'key', dir: 'asc' }],
      filter: [{ field: 'props.kind', op: 'ne', value: 'goal' }],
      group: 'props.priority',
    },
  },
];

const contains = (parent: string, children: string[]): Lnk[] => children.map((c) => ({ type: 'contains', source: parent, target: c }));
const realizes = (f: string, elements: string[]): Lnk[] => elements.map((e) => ({ type: 'realizes', source: e, target: f }));
const satisfies = (r: string, sources: string[]): Lnk[] => sources.map((s) => ({ type: 'satisfies', source: s, target: r }));
const end = (i: string, element: string, role?: string, port?: string, variants?: string[]): Lnk => ({
  type: 'connects',
  source: i,
  target: element,
  props: { role, port },
  variants,
});

export const links: Lnk[] = [
  // Aufbau
  ...contains('tangara', ['mainboard', 'faceplate', 'battery3', 'battery2', 'enclosure', 'fwEsp', 'fwSamd']),
  ...contains('mainboard', ['esp32', 'samd21', 'charger', 'ldo', 'dac', 'amp', 'jack', 'sd', 'usbc', 'button']),
  ...contains('faceplate', ['display', 'touch']),
  ...contains('enclosure', ['caseFace', 'caseBack']),

  // Software laeuft auf Hardware
  { type: 'runs-on', source: 'fwEsp', target: 'esp32' },
  { type: 'runs-on', source: 'fwSamd', target: 'samd21' },
  { type: 'depends-on', source: 'fwEsp', target: 'fwSamd' },

  // Signale, die durch das Flachbandkabel laufen
  { type: 'depends-on', source: 'i2c', target: 'ffc' },
  { type: 'depends-on', source: 'spi', target: 'ffc' },
  { type: 'depends-on', source: 'rail3v3', target: 'ffc' },

  // Enden der Schnittstellen
  end('i2c', 'esp32', 'controller', 'GPIO4, GPIO2'),
  end('i2c', 'samd21', 'peripheral', 'address 0x45'),
  end('i2c', 'dac', 'peripheral', 'address 0x1A'),
  end('i2c', 'touch', 'peripheral', 'address 0x1C'),
  end('spi', 'esp32', 'controller', 'VSPI'),
  end('spi', 'display', 'peripheral', 'CS GPIO22'),
  end('spi', 'sd', 'peripheral', 'CS GPIO21'),
  end('spi', 'samd21', 'controller', 'through multiplexer'),
  end('i2s', 'esp32', 'source'),
  end('i2s', 'dac', 'sink'),
  end('lineOut', 'dac', 'source'),
  end('lineOut', 'amp', 'sink'),
  end('hpOut', 'amp', 'source'),
  end('hpOut', 'jack', 'sink'),
  end('uart', 'esp32'),
  end('uart', 'samd21'),
  end('usbData', 'usbc', 'host side'),
  end('usbData', 'samd21', 'device'),
  end('usbPower', 'usbc', 'source'),
  end('usbPower', 'charger', 'sink'),
  end('batteryConn', 'battery3', 'source', '3-pin plug with NTC'),
  end('batteryConn', 'battery2', 'source', '2-pin plug'),
  end('batteryConn', 'charger', 'sink'),
  end('sysPower', 'charger', 'source'),
  end('sysPower', 'ldo', 'sink'),
  end('rail3v3', 'ldo', 'source'),
  end('rail3v3', 'esp32', 'sink'),
  end('rail3v3', 'samd21', 'sink'),
  end('rail3v3', 'dac', 'sink'),
  end('rail3v3', 'sd', 'sink', 'through load switch'),
  end('rail3v3', 'touch', 'sink', 'through flat cable'),
  end('ffc', 'mainboard', undefined, 'FFC connector'),
  end('ffc', 'faceplate', undefined, 'FFC connector'),
  end('screws', 'caseFace'),
  end('screws', 'caseBack'),
  end('screws', 'mainboard'),
  end('screws', 'faceplate'),

  // Funktionen und wer sie realisiert
  ...realizes('fPlay', ['fwEsp', 'esp32', 'sd', 'dac', 'amp']),
  ...realizes('fNavigate', ['touch', 'button', 'display', 'fwEsp']),
  ...realizes('fWired', ['dac', 'amp', 'jack']),
  ...realizes('fBluetooth', ['esp32', 'fwEsp']),
  ...realizes('fPower', ['charger', 'samd21', 'fwSamd', 'ldo']),
  ...realizes('fMassStorage', ['samd21', 'fwSamd', 'usbc', 'sd']),
  ...realizes('fUpdate', ['samd21', 'esp32']),
  { type: 'relates-to', source: 'fMassStorage', target: 'fUpdate' },

  // Anforderungen und wer sie erfuellt
  ...satisfies('rPlaytime', ['tangara', 'fwEsp']),
  ...satisfies('rCapacity', ['battery3']),
  { type: 'derives-from', source: 'rCapacity', target: 'rPlaytime' },
  ...satisfies('rCharge', ['charger', 'usbc', 'fPower']),
  ...satisfies('rNtc', ['battery3', 'charger']),
  ...satisfies('rDisplay', ['display']),
  ...satisfies('rStorage', ['sd', 'fwEsp']),
  ...satisfies('rFormats', ['fPlay', 'fwEsp']),
  ...satisfies('rBluetooth', ['fBluetooth', 'esp32']),
  ...satisfies('rMass', ['tangara']),
  ...satisfies('rSize', ['enclosure']),
  ...satisfies('rOpen', ['tangara']),

  // Notizen
  { type: 'concerns', source: 'nNetlist', target: 'mainboard' },
  { type: 'concerns', source: 'nFreecad', target: 'enclosure' },
];

// Dateien und Verweise (seit v0.1b): die Inhalte stehen in files.ts, Groesse und Hash rechnet build.ts aus.

/** Nach ihrem Pfad im Projekt, in der Reihenfolge ihrer Kuerzel; `url` statt `path` bei einem Verweis. */
export const artifacts: ReadonlyArray<{ name: string } & ({ path: string } | { title: string; url: string })> = [
  { name: 'aSchematic', path: 'files/electronics/mainboard.kicad_sch' },
  { name: 'aMainboard', path: 'files/electronics/mainboard.kicad_pcb' },
  { name: 'aFaceplate', path: 'files/electronics/faceplate.kicad_pcb' },
  { name: 'aFront', path: 'files/mechanical/case-front.step' },
  { name: 'aBack', path: 'files/mechanical/case-back.step' },
  { name: 'aHolder', path: 'files/mechanical/battery-holder.step' },
  { name: 'aDrawing', path: 'files/documentation/mainboard-schematic.pdf' },
  { name: 'aPicture', path: 'files/assets/tangara-front.png' },
  { name: 'aRepository', title: 'Tangara hardware repository', url: 'https://git.sr.ht/~jacqueline/tangara-hw' },
  { name: 'aParts', path: 'files/documentation/bom.md' },
];

const hasFile = (source: string, target: string, role: string): Lnk => ({ type: 'has-file', source, target, props: { role } });

export const artifactLinks: Lnk[] = [
  hasFile('mainboard', 'aSchematic', 'original'),
  hasFile('mainboard', 'aMainboard', 'original'),
  hasFile('faceplate', 'aFaceplate', 'original'),
  hasFile('enclosure', 'aFront', 'original'),
  hasFile('enclosure', 'aBack', 'original'),
  hasFile('battery3', 'aHolder', 'original'),
  hasFile('mainboard', 'aDrawing', 'export'),
  hasFile('rOpen', 'aDrawing', 'document'),
  hasFile('tangara', 'aPicture', 'document'),
  hasFile('tangara', 'aRepository', 'document'),
  hasFile('tangara', 'aParts', 'document'),
];
