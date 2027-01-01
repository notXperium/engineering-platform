// Every name and every text of a command, word for word from docs/design.md,
// sections 17.2 to 17.6. A change there is a decision of the user; this file
// follows the document, not the code.

import { loadSampleProject } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  choiceTexts,
  commonFieldTexts,
  defaultNameTexts,
  fieldTexts,
  quantityTexts,
  messageText,
  moduleTexts,
  phaseTexts,
  relationTexts,
  typeTexts,
} from './index.ts';

describe('approved names', () => {
  it('of the types (17.3)', () => {
    const names = Object.values(typeTexts).map(({ one, other }) => `${one}, ${other}`);
    expect(names).toEqual([
      'Project, Projects',
      'Element, Elements',
      'Function, Functions',
      'Interface, Interfaces',
      'Requirement, Requirements',
      'Note, Notes',
      'View, Views',
      'Variant, Variants',
      'File, Files',
      'Object, Objects',
    ]);
  });

  it('of the fields that every object has (17.4)', () => {
    expect(commonFieldTexts).toEqual({
      key: 'Key',
      title: 'Title',
      type: 'Type',
      status: 'Status',
      description: 'Description',
      variants: 'Variants',
      origin: 'Origin',
      // Section 11.2
      props: 'Properties',
    });
  });

  it('of the fields of each type (17.4)', () => {
    expect(fieldTexts).toEqual({
      element: {
        'props.label': 'Label',
        'props.disciplines': 'Disciplines',
        'props.phase': 'Phase',
        'props.quantity': 'Quantity',
        'props.manufacturer': 'Manufacturer',
        'props.model': 'Model',
        'props.partNumber': 'Part number',
        'props.metrics': 'Metrics',
        'props.metrics.mass': 'Mass',
        'props.metrics.power': 'Power',
        'props.metrics.cost': 'Cost',
        'props.metrics.basis': 'Total value',
      },
      function: {},
      interface: { 'props.kind': 'Kind', 'props.spec': 'Spec' },
      requirement: {
        'props.kind': 'Kind',
        'props.priority': 'Priority',
        'props.verification': 'Verification',
        'props.rationale': 'Rationale',
      },
      note: { 'props.date': 'Date', description: 'Text' },
      view: {
        title: 'Name',
        'props.kind': 'Kind',
        'props.layers': 'Layers',
        'props.scope': 'Scope',
        'props.nodes': 'Positions',
        'props.relations': 'Relations',
        'props.disciplines': 'Disciplines',
        'props.columns': 'Columns',
        'props.target': 'Object type',
        'props.sort': 'Sort',
        'props.filter': 'Filter',
        'props.filter.field': 'Field',
        'props.filter.op': 'Condition',
        'props.filter.value': 'Value',
        'props.group': 'Group',
      },
      variant: {},
      // Section 10.9
      artifact: {
        'props.kind': 'Kind',
        'props.path': 'Path',
        'props.size': 'Size',
        'props.url': 'Address',
      },
      'has-file': { 'props.role': 'Role' },
      connects: { 'props.port': 'Port', 'props.role': 'Role' },
      project: {
        title: 'Name',
        modules: 'Modules',
        // Not in the document; they occur only in findings about project.json.
        phase: 'Phase',
        phases: 'Phases',
        currency: 'Currency',
        counters: 'Counters',
      },
      // "Review flag": section 17.7
      link: { source: 'From', target: 'To', review: 'Review flag' },
    });
  });

  it('of the parts of a number with a unit (17.4)', () => {
    expect(quantityTexts).toEqual({ basis: 'Total value' });
  });

  it('of the values to choose from (17.4)', () => {
    const disciplines = {
      electronics: 'Electronics',
      mechanical: 'Mechanical',
      software: 'Software',
    };
    expect(choiceTexts).toEqual({
      element: { 'props.disciplines': disciplines, 'props.metrics.basis': { total: 'Total' } },
      interface: {
        'props.kind': {
          data: 'Data',
          electrical: 'Electrical',
          power: 'Power',
          mechanical: 'Mechanical',
        },
      },
      requirement: {
        status: { draft: 'Draft', approved: 'Approved' },
        'props.kind': {
          goal: 'Goal',
          functional: 'Functional',
          performance: 'Performance',
          constraint: 'Constraint',
        },
        'props.priority': { must: 'Must', should: 'Should', could: 'Could' },
        'props.verification': {
          test: 'Test',
          analysis: 'Analysis',
          inspection: 'Inspection',
          demonstration: 'Demonstration',
        },
      },
      view: {
        'props.kind': { graph: 'Graph', table: 'Table' },
        'props.layers': { functions: 'Functions', requirements: 'Requirements', files: 'Files' },
        'props.disciplines': disciplines,
        'props.sort.dir': { asc: 'Ascending', desc: 'Descending' },
        'props.filter.op': {
          eq: 'is',
          ne: 'is not',
          contains: 'contains',
          empty: 'is empty',
          'not-empty': 'is not empty',
        },
      },
      // Section 10.9; "Bundle" and "Repository" are from the order for AP4a of v0.1b.
      artifact: {
        'props.kind': {
          file: 'File',
          bundle: 'Bundle',
          url: 'Web link',
          cloud: 'Cloud document',
          repo: 'Repository',
        },
      },
      'has-file': {
        'props.role': { original: 'Original', export: 'Export', document: 'Document' },
      },
    });
  });

  it('of the modules (17.4)', () => {
    expect(moduleTexts).toEqual({
      architecture: 'Architecture',
      requirements: 'Requirements',
      resources: 'Resources',
    });
  });

  it('of the relations, read forward and backward (17.5)', () => {
    const read = Object.entries(relationTexts).map(([id, { forward, backward }]) => [
      id,
      forward,
      backward,
    ]);
    expect(read).toEqual([
      ['contains', 'Contains', 'Part of'],
      ['realizes', 'Realizes', 'Realized by'],
      ['connects', 'Connects', 'Interfaces'],
      ['runs-on', 'Runs on', 'Hosts'],
      ['satisfies', 'Satisfies', 'Satisfied by'],
      ['derives-from', 'Derived from', 'Refined by'],
      ['depends-on', 'Depends on', 'Required by'],
      ['relates-to', 'Relates to', 'Relates to'],
      ['concerns', 'About', 'Notes'],
      ['has-file', 'Files', 'Used by'],
    ]);
  });

  it('that the application gives itself (17.2)', () => {
    expect(defaultNameTexts).toEqual({
      firstGraph: 'Overview',
      firstTable: {
        element: 'All elements',
        function: 'All functions',
        interface: 'All interfaces',
        requirement: 'All requirements',
        note: 'All notes',
      },
      view: 'New view',
      interface: 'New interface',
    });
  });

  // The module "kernel" compares its list of identifiers with the same file.
  it('of the phases a new project starts with, in their order (17.4)', () => {
    const { phases } = JSON.parse(loadSampleProject()['project.json'] ?? '') as {
      readonly phases: readonly { readonly id: string; readonly title: string }[];
    };
    expect(phases).toHaveLength(9);
    expect(Object.entries(phaseTexts)).toEqual(phases.map(({ id, title }) => [id, title]));
  });
});

describe('approved texts of the commands (17.6)', () => {
  it.each([
    ['command.project.update', {}, 'Edit project'],
    ['command.project.rename', {}, 'Rename project'],
    ['command.project.set-modules', {}, 'Change modules'],
    ['command.object.create', { type: 'function' }, 'Create function'],
    ['command.object.create', { type: 'requirement' }, 'Create requirement'],
    ['command.object.create', { type: 'view' }, 'Create view'],
    ['command.object.update', { type: 'element' }, 'Edit element'],
    ['command.object.update', { type: 'view' }, 'Edit view'],
    ['command.object.rename', { type: 'element' }, 'Rename element'],
    ['command.object.change-status', { type: 'requirement' }, 'Change status'],
    ['command.object.delete', { type: 'element', count: 1 }, 'Delete element'],
    ['command.object.delete', { type: 'requirement', count: 1 }, 'Delete requirement'],
    ['command.object.delete', { type: 'requirement', count: 3 }, 'Delete 3 requirements'],
    ['command.object.delete', { type: 'object', count: 3 }, 'Delete 3 objects'],
    ['command.link.create', {}, 'Create link'],
    ['command.link.update', {}, 'Edit link'],
    ['command.link.delete', { count: 1 }, 'Delete link'],
    ['command.link.delete', { count: 3 }, 'Delete 3 links'],
    ['command.view.set-nodes', { count: 1 }, 'Move in graph'],
    ['command.note.create', {}, 'Create note'],
    ['command.element.create', {}, 'Create element'],
    ['command.element.move', {}, 'Move element'],
    ['command.element.delete', {}, 'Delete element'],
    ['command.interface.connect', {}, 'Connect elements'],
    ['command.requirement.derive', {}, 'Derive requirement'],
    ['command.artifact.register', { name: 'case.step' }, 'Add file'],
    ['command.artifact.register', { count: 14 }, 'Add 14 files'],
    ['command.artifact.add-reference', {}, 'Add web link'],
    ['command.artifact.update-reference', {}, 'Edit web link'],
    ['command.artifact.rename-reference', {}, 'Rename web link'],
    ['command.artifact.move', { name: 'case.step' }, 'Move file'],
    ['command.artifact.rename', { name: 'case.step' }, 'Rename file'],
    ['command.artifact.update-from-disk', { name: 'case.step' }, 'Update file'],
    ['command.batch', { count: 3 }, 'Several changes'],
  ])('%s %j', (key, params, text) => {
    expect(messageText({ key, params })).toBe(text);
  });
});
