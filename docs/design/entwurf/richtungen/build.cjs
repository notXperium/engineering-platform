// Builds index.html for the three design directions from seite.html.
// Draft tool of the design round, not application code.
//
// usage: node build.cjs <path to node_modules with the icon packages>
// Packages read: @carbon/icons, @phosphor-icons/core, @tabler/icons (see ../QUELLEN.md).
// It also prints the measured contrast of the colour pairs that matter.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const modules = process.argv[2];
if (!modules) { console.error('usage: node build.cjs <node_modules>'); process.exit(64); }

// ---------------------------------------------------------------- tokens
// Per direction: values that are the same in light and dark.
const BASE = {
  a: {
    'f-ui': '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
    'f-mono': '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace',
    fs: '13px', 'fs-s': '12px', 'fs-key': '12px', lh: '18px',
    fw: 400, 'fw-m': 500, 'fw-b': 600,
    'r-s': '2px', 'r-m': '2px', row: '26px', ctl: '24px', icon: '16px',
    'bw-node': '1px',
  },
  b: {
    'f-ui': '"Source Sans 3", "Segoe UI", system-ui, sans-serif',
    'f-mono': '"Source Code Pro", ui-monospace, Menlo, Consolas, monospace',
    fs: '14px', 'fs-s': '13px', 'fs-key': '12px', lh: '19px',
    fw: 400, 'fw-m': 600, 'fw-b': 600,
    'r-s': '5px', 'r-m': '7px', row: '28px', ctl: '26px', icon: '17px',
    'bw-node': '0px',
  },
  c: {
    'f-ui': '"Barlow Semi Condensed", "Arial Narrow", system-ui, sans-serif',
    'f-mono': '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
    fs: '14px', 'fs-s': '13px', 'fs-key': '11.5px', lh: '18px',
    fw: 500, 'fw-m': 600, 'fw-b': 700,
    'r-s': '3px', 'r-m': '3px', row: '26px', ctl: '26px', icon: '17px',
    'bw-node': '2px',
  },
};

// Per direction and theme: colours.
const COLOR = {
  a: {
    light: {
      'top-bg': '#f3f4f6', 'top-fg': '#181b1f', 'top-muted': '#555c66',
      'nav-bg': '#f3f4f6', 'nav-fg': '#181b1f', 'nav-muted': '#555c66', 'nav-hover': '#e7eaee',
      'nav-act-bg': '#e2eafb', 'nav-act-fg': '#1a4fb8',
      'panel-bg': '#f8f9fa', 'work-bg': '#f3f4f6', 'tab-act-bg': '#ffffff', canvas: '#ffffff', dot: '#c9ced5',
      line: '#c9ced5', 'line-soft': '#e1e4e8', text: '#181b1f', muted: '#555c66',
      'input-bg': '#ffffff', 'input-line': '#aab0b9', hover: '#e7eaee',
      accent: '#1f5cd1', 'accent-fg': '#ffffff', 'accent-soft': '#e2eafb', ring: '#1f5cd1',
      'node-bg': '#ffffff', 'node-line': '#69717c', 'sub-bg': 'transparent', 'sub-head': '#f3f4f6',
      'root-bg': 'transparent', 'root-line': '#69717c',
      'strip-bg': 'transparent', 'strip-fg': '#555c66',
      ok: '#1d7a45', review: '#935700', problem: '#c4221b',
      'review-bg': '#fdf1d3', 'problem-bg': '#fce5e3', 'review-fill': '#d89400', 'problem-fill': '#c4221b', 'ok-fill': '#1d7a45',
      'review-on': '#935700', 'problem-on': '#c4221b',
      edge: '#4d555f', 'tag-bg': '#ffffff', 'tag-fg': '#3d444d',
      'btn-bg': '#1f5cd1', 'btn-fg': '#ffffff', 'btn2-bg': '#ffffff', 'btn2-line': '#aab0b9',
    },
    dark: {
      'top-bg': '#1f2226', 'top-fg': '#e4e7eb', 'top-muted': '#a0a7b1',
      'nav-bg': '#1f2226', 'nav-fg': '#e4e7eb', 'nav-muted': '#a0a7b1', 'nav-hover': '#2a2e34',
      'nav-act-bg': '#1d2d4d', 'nav-act-fg': '#a9c5ff',
      'panel-bg': '#1b1e21', 'work-bg': '#1f2226', 'tab-act-bg': '#17191c', canvas: '#17191c', dot: '#3b4149',
      line: '#3b4149', 'line-soft': '#2b2f35', text: '#e4e7eb', muted: '#a0a7b1',
      'input-bg': '#17191c', 'input-line': '#59616b', hover: '#2a2e34',
      accent: '#78a6ff', 'accent-fg': '#0d1626', 'accent-soft': '#1d2d4d', ring: '#78a6ff',
      'node-bg': '#17191c', 'node-line': '#8a929d', 'sub-bg': 'transparent', 'sub-head': '#1f2226',
      'root-bg': 'transparent', 'root-line': '#8a929d',
      'strip-bg': 'transparent', 'strip-fg': '#a0a7b1',
      ok: '#58c487', review: '#f0b63a', problem: '#ff7068',
      'review-bg': '#3a2c0c', 'problem-bg': '#40201d', 'review-fill': '#f0b63a', 'problem-fill': '#ff7068', 'ok-fill': '#58c487',
      'review-on': '#f0b63a', 'problem-on': '#ff7068',
      edge: '#a9b0ba', 'tag-bg': '#17191c', 'tag-fg': '#c3c9d1',
      'btn-bg': '#78a6ff', 'btn-fg': '#0d1626', 'btn2-bg': '#17191c', 'btn2-line': '#59616b',
    },
  },
  b: {
    light: {
      'top-bg': '#d5d8dc', 'top-fg': '#1f2327', 'top-muted': '#4c5259',
      'nav-bg': '#d5d8dc', 'nav-fg': '#1f2327', 'nav-muted': '#4c5259', 'nav-hover': '#c8ccd1',
      'nav-act-bg': '#f4f5f6', 'nav-act-fg': '#1f2327',
      'panel-bg': '#e2e4e7', 'work-bg': '#d5d8dc', 'tab-act-bg': '#eceef0', canvas: '#eceef0', dot: 'transparent',
      line: 'transparent', 'line-soft': '#d0d3d7', text: '#1f2327', muted: '#4c5259',
      'input-bg': '#f4f5f6', 'input-line': 'transparent', hover: '#d3d6da',
      accent: '#1f2327', 'accent-fg': '#ffffff', 'accent-soft': '#cdd1d6', ring: '#1f2327',
      'node-bg': '#ffffff', 'node-line': 'transparent', 'sub-bg': '#dcdfe3', 'sub-head': 'transparent',
      'root-bg': '#e4e6e9', 'root-line': 'transparent',
      'strip-bg': 'transparent', 'strip-fg': '#4c5259',
      ok: '#196a3b', review: '#8f5300', problem: '#c02626',
      'review-bg': '#fbe9be', 'problem-bg': '#f9d9d5', 'review-fill': '#e2a100', 'problem-fill': '#c62828', 'ok-fill': '#23804a',
      'review-on': '#8f5300', 'problem-on': '#c02626',
      edge: '#666d75', 'tag-bg': '#ffffff', 'tag-fg': '#3a4046',
      'btn-bg': '#1f2327', 'btn-fg': '#ffffff', 'btn2-bg': '#f4f5f6', 'btn2-line': 'transparent',
    },
    dark: {
      'top-bg': '#303236', 'top-fg': '#e8e9eb', 'top-muted': '#aeb2b7',
      'nav-bg': '#303236', 'nav-fg': '#e8e9eb', 'nav-muted': '#aeb2b7', 'nav-hover': '#3a3d41',
      'nav-act-bg': '#484c51', 'nav-act-fg': '#ffffff',
      'panel-bg': '#27292c', 'work-bg': '#303236', 'tab-act-bg': '#1c1e20', canvas: '#1c1e20', dot: 'transparent',
      line: 'transparent', 'line-soft': '#3a3d41', text: '#e8e9eb', muted: '#aeb2b7',
      'input-bg': '#1c1e20', 'input-line': 'transparent', hover: '#35383c',
      accent: '#f1f2f3', 'accent-fg': '#1c1e20', 'accent-soft': '#45494e', ring: '#ffffff',
      'node-bg': '#3a3d42', 'node-line': 'transparent', 'sub-bg': '#2a2c30', 'sub-head': 'transparent',
      'root-bg': '#232528', 'root-line': 'transparent',
      'strip-bg': 'transparent', 'strip-fg': '#aeb2b7',
      ok: '#62cb90', review: '#f2b84b', problem: '#ff8279',
      'review-bg': '#514016', 'problem-bg': '#5a2a24', 'review-fill': '#f2b84b', 'problem-fill': '#ff8279', 'ok-fill': '#62cb90',
      'review-on': '#f2b84b', 'problem-on': '#ff8279',
      edge: '#a3a9b0', 'tag-bg': '#3a3d42', 'tag-fg': '#e8e9eb',
      'btn-bg': '#f1f2f3', 'btn-fg': '#1c1e20', 'btn2-bg': '#3a3d42', 'btn2-line': 'transparent',
    },
  },
  c: {
    light: {
      'top-bg': '#1b1e22', 'top-fg': '#f4f5f6', 'top-muted': '#b3b9c1',
      'nav-bg': '#1b1e22', 'nav-fg': '#f4f5f6', 'nav-muted': '#b3b9c1', 'nav-hover': '#2b2f35',
      'nav-act-bg': '#ffffff', 'nav-act-fg': '#111316',
      'panel-bg': '#ffffff', 'work-bg': '#ffffff', 'tab-act-bg': '#1b1e22', canvas: '#e7e9ec', dot: 'transparent',
      line: '#1b1e22', 'line-soft': '#c4c9cf', text: '#111316', muted: '#474e57',
      'input-bg': '#ffffff', 'input-line': '#1b1e22', hover: '#e7e9ec',
      accent: '#0b5fd0', 'accent-fg': '#ffffff', 'accent-soft': '#d9e6fb', ring: '#0b5fd0',
      'node-bg': '#ffffff', 'node-line': '#1b1e22', 'sub-bg': '#f4f5f6', 'sub-head': '#1b1e22',
      'root-bg': 'transparent', 'root-line': '#1b1e22',
      'strip-bg': '#1b1e22', 'strip-fg': '#f4f5f6',
      ok: '#1c7c45', review: '#8a5100', problem: '#c4221b',
      'review-bg': '#fdf1d3', 'problem-bg': '#fce5e3', 'review-fill': '#f2b100', 'problem-fill': '#c9241d', 'ok-fill': '#1b1e22',
      'review-on': '#1c1400', 'problem-on': '#ffffff',
      edge: '#1b1e22', 'tag-bg': '#1b1e22', 'tag-fg': '#f4f5f6',
      'btn-bg': '#0b5fd0', 'btn-fg': '#ffffff', 'btn2-bg': '#ffffff', 'btn2-line': '#1b1e22',
    },
    dark: {
      'top-bg': '#08090a', 'top-fg': '#f0f1f3', 'top-muted': '#a9afb7',
      'nav-bg': '#08090a', 'nav-fg': '#f0f1f3', 'nav-muted': '#a9afb7', 'nav-hover': '#1e2125',
      'nav-act-bg': '#f0f1f3', 'nav-act-fg': '#111316',
      'panel-bg': '#15171a', 'work-bg': '#15171a', 'tab-act-bg': '#f0f1f3', canvas: '#1d2024', dot: 'transparent',
      line: '#e3e6ea', 'line-soft': '#3d434b', text: '#f0f1f3', muted: '#a9afb7',
      'input-bg': '#15171a', 'input-line': '#e3e6ea', hover: '#24282d',
      accent: '#74abff', 'accent-fg': '#07111f', 'accent-soft': '#1b3256', ring: '#74abff',
      'node-bg': '#15171a', 'node-line': '#e3e6ea', 'sub-bg': '#191b1f', 'sub-head': '#e3e6ea',
      'root-bg': 'transparent', 'root-line': '#e3e6ea',
      'strip-bg': '#e3e6ea', 'strip-fg': '#111316',
      ok: '#5ecb8e', review: '#f5bd3c', problem: '#ff776d',
      'review-bg': '#3a2c0c', 'problem-bg': '#40201d', 'review-fill': '#f5bd3c', 'problem-fill': '#ff776d', 'ok-fill': '#e3e6ea',
      'review-on': '#1c1400', 'problem-on': '#200503',
      edge: '#e3e6ea', 'tag-bg': '#e3e6ea', 'tag-fg': '#111316',
      'btn-bg': '#74abff', 'btn-fg': '#07111f', 'btn2-bg': '#15171a', 'btn2-line': '#e3e6ea',
    },
  },
};

function tokenCss() {
  let css = '';
  for (const dir of Object.keys(BASE)) {
    css += `.app[data-dir="${dir}"]{` + Object.entries(BASE[dir]).map(([k, v]) => `--${k}:${v}`).join(';') + '}\n';
    for (const theme of ['light', 'dark']) {
      css += `.app[data-dir="${dir}"][data-theme="${theme}"]{` +
        Object.entries(COLOR[dir][theme]).map(([k, v]) => `--${k}:${v}`).join(';') + '}\n';
    }
  }
  return css;
}

// ---------------------------------------------------------------- icons
// meaning: [Carbon (a), Phosphor (b), Tabler (c)]
const ICONS = {
  portfolio: ['portfolio', 'squares-four', 'layout-grid'],
  dashboard: ['dashboard', 'gauge', 'gauge'],
  system: ['tree-view--alt', 'tree-structure', 'sitemap'],
  engineering: ['tools', 'wrench', 'tools'],
  planning: ['calendar', 'calendar-blank', 'calendar'],
  files: ['folder', 'folder', 'folder'],
  history: ['recently-viewed', 'clock-counter-clockwise', 'history'],
  settings: ['settings', 'gear', 'settings'],
  'project-settings': ['settings--adjust', 'sliders-horizontal', 'adjustments-horizontal'],
  search: ['search', 'magnifying-glass', 'search'],
  undo: ['undo', 'arrow-u-up-left', 'arrow-back-up'],
  redo: ['redo', 'arrow-u-up-right', 'arrow-forward-up'],
  synced: ['cloud', 'cloud-check', 'cloud-check'],
  'chev-down': ['chevron--down', 'caret-down', 'chevron-down'],
  'chev-right': ['chevron--right', 'caret-right', 'chevron-right'],
  close: ['close', 'x', 'x'],
  plus: ['add', 'plus', 'plus'],
  minus: ['subtract', 'minus', 'minus'],
  layers: ['layers', 'stack', 'stack-2'],
  filter: ['filter', 'funnel', 'filter'],
  arrange: ['flow', 'flow-arrow', 'layout-distribute-horizontal'],
  fit: ['fit-to-screen', 'corners-out', 'maximize'],
  element: ['cube', 'cube', 'box'],
  software: ['code', 'code', 'code'],
  ok: ['checkmark--outline', 'check-circle', 'circle-check'],
  review: ['warning--alt', 'warning', 'alert-triangle'],
  problem: ['misuse--outline', 'warning-octagon', 'alert-octagon'],
  info: ['information', 'info', 'info-circle'],
  unplaced: ['help', 'question', 'help-circle'],
  data: ['arrows--horizontal', 'arrows-left-right', 'arrows-left-right'],
  electrical: ['activity', 'wave-sine', 'wave-sine'],
  power: ['flash', 'lightning', 'bolt'],
  mechanical: ['settings', 'nut', 'nut'],
  link: ['link', 'link', 'link'],
  note: ['document', 'note', 'note'],
  chat: ['chat', 'chat', 'message'],
  send: ['send--alt', 'paper-plane-right', 'send'],
  grip: ['draggable', 'dots-six-vertical', 'grip-vertical'],
  more: ['overflow-menu--horizontal', 'dots-three', 'dots'],
  interface: ['connect', 'plugs-connected', 'plug-connected'],
  requirement: ['list--checked', 'list-checks', 'list-check'],
  function: ['function', 'function', 'math-function'],
};

function inner(svg) {
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
}
function sprite() {
  const missing = [];
  let out = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">\n';
  for (const [name, [ca, ph, ta]] of Object.entries(ICONS)) {
    const sets = [
      ['a', path.join(modules, '@carbon/icons/svg/32', ca + '.svg'), '0 0 32 32', (s) => `<g fill="currentColor">${s}</g>`],
      ['b', path.join(modules, '@phosphor-icons/core/assets/regular', ph + '.svg'), '0 0 256 256', (s) => `<g fill="currentColor">${s}</g>`],
      ['c', path.join(modules, '@tabler/icons/icons/outline', ta + '.svg'), '0 0 24 24',
        (s) => `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s}</g>`],
    ];
    for (const [dir, file, box, wrap] of sets) {
      if (!fs.existsSync(file)) { missing.push(`${dir}:${name} (${path.basename(file)})`); continue; }
      out += `<symbol id="${dir}-${name}" viewBox="${box}">${wrap(inner(fs.readFileSync(file, 'utf8')))}</symbol>\n`;
    }
  }
  out += '</svg>';
  if (missing.length) { console.error('missing icons:\n  ' + missing.join('\n  ')); process.exit(1); }
  return out;
}

// ---------------------------------------------------------------- contrast
function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
// [foreground, background, what, target]
const PAIRS = [
  ['text', 'panel-bg', 'text in panels', 4.5],
  ['text', 'canvas', 'text on canvas', 4.5],
  ['text', 'node-bg', 'title in box', 4.5],
  ['muted', 'panel-bg', 'muted text in panels', 4.5],
  ['muted', 'node-bg', 'key in box', 4.5],
  ['muted', 'work-bg', 'muted text in view bar', 4.5],
  ['top-fg', 'top-bg', 'top bar text', 4.5],
  ['top-muted', 'top-bg', 'top bar muted', 4.5],
  ['nav-fg', 'nav-bg', 'navigation text', 4.5],
  ['nav-muted', 'nav-bg', 'navigation muted', 4.5],
  ['nav-act-fg', 'nav-act-bg', 'active navigation entry', 4.5],
  ['accent-fg', 'accent', 'text on accent', 4.5],
  ['btn-fg', 'btn-bg', 'primary button', 4.5],
  ['ok', 'node-bg', 'ok sign in box', 3],
  ['review', 'node-bg', 'review sign in box', 3],
  ['problem', 'node-bg', 'problem sign in box', 3],
  ['review', 'review-bg', 'review sign on tinted box', 3],
  ['problem', 'problem-bg', 'problem sign on tinted box', 3],
  ['text', 'review-bg', 'title on review tint', 4.5],
  ['text', 'problem-bg', 'title on problem tint', 4.5],
  ['review', 'panel-bg', 'review text in review bar', 4.5],
  ['problem', 'panel-bg', 'problem text in review bar', 4.5],
  ['ok', 'panel-bg', 'ok text in panel', 4.5],
  ['edge', 'canvas', 'line on canvas', 3],
  ['tag-fg', 'tag-bg', 'label on line', 4.5],
  ['ring', 'canvas', 'selection ring on canvas', 3],
];
const PAIRS_BY_DIR = {
  a: [['node-line', 'canvas', 'box outline', 3], ['edge', 'sub-bg', 'line inside subsystem', 3]],
  b: [['node-bg', 'sub-bg', 'box plate against subsystem plate', 1], ['edge', 'sub-bg', 'line inside subsystem', 3],
    ['edge', 'root-bg', 'line inside root plate', 3], ['text', 'sub-bg', 'subsystem title', 4.5]],
  c: [['node-line', 'canvas', 'box outline', 3], ['strip-fg', 'strip-bg', 'text on strip', 4.5],
    ['review-on', 'review-fill', 'text on review strip', 4.5], ['problem-on', 'problem-fill', 'text on problem strip', 4.5],
    ['edge', 'sub-bg', 'line inside subsystem', 3]],
};
function contrastReport() {
  let fail = 0;
  const rows = [];
  for (const dir of Object.keys(COLOR)) {
    for (const [fg, bg, what, target] of [...PAIRS, ...PAIRS_BY_DIR[dir]]) {
      const cells = ['light', 'dark'].map((theme) => {
        const c = COLOR[dir][theme];
        let b = c[bg];
        if (!b || !b.startsWith('#')) b = c.canvas; // transparent areas show the canvas
        const r = ratio(c[fg], b);
        if (r < target) fail++;
        return r.toFixed(2) + (r < target ? ' !!' : '');
      });
      rows.push(`${dir} | ${what.padEnd(34)} | ${cells[0].padStart(8)} | ${cells[1].padStart(8)} | ${target}`);
    }
  }
  console.log('dir | pair                               |    light |     dark | target');
  console.log(rows.join('\n'));
  console.log(fail ? `\n${fail} pair(s) below target` : '\nall pairs meet their target');
  return fail;
}

// ---------------------------------------------------------------- build
const template = fs.readFileSync(path.join(here, 'seite.html'), 'utf8');
const html = template
  .replace('/*TOKENS*/', () => tokenCss())
  .replace('<!--ICONS-->', () => sprite());
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('index.html written,', (html.length / 1024).toFixed(0), 'KB\n');
const failed = contrastReport();
if (process.argv.includes('--strict') && failed) process.exit(2);
