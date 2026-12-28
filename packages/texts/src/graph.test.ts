// Word for word from docs/design.md, sections 9.5, 9.7, 9.11, 15.2, 15.3 and 17.6.

import { describe, expect, it } from 'vitest';
import { deleteTexts, graphTexts, messageText, pickerTexts } from './index.ts';

describe('approved texts of the graph', () => {
  it.each([
    [
      graphTexts.linksBetween(3, 'Mainboard', 'Faceplate'),
      '3 links between Mainboard and Faceplate',
    ],
    [graphTexts.connect('ESP32 firmware', 'ESP32 module'), 'ESP32 firmware to ESP32 module'],
    [graphTexts.ends('ESP32 module', 'Display'), 'ESP32 module – Display'],
    [graphTexts.quantity(2), '×2'],
    [graphTexts.zoom(100), '100 %'],
    [graphTexts.match(2, 5), '2 of 5'],
    [graphTexts.notSaved, 'The new arrangement is not saved yet.'],
    [
      graphTexts.arrangingStopped,
      'Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.',
    ],
    [graphTexts.onlyDevice, 'Only the device so far'],
    [graphTexts.onlyDeviceHint, 'Double-click the canvas to add the first element.'],
    [
      graphTexts.deleteViewText('Electronics only'),
      'The view “Electronics only” will be deleted. The objects it shows are not affected.',
    ],
    [deleteTexts.title('Mainboard'), 'Delete “Mainboard”?'],
    [`11 ${deleteTexts.interfaces(11)}`, '11 interfaces that would have fewer than two ends'],
    [deleteTexts.withChildrenHint(10), 'All 10 child elements are deleted.'],
    [deleteTexts.keepChildrenHint(10, 'Tangara'), 'They move up one level, into “Tangara”.'],
    [deleteTexts.deleted('Faceplate'), 'Deleted “Faceplate”.'],
    [deleteTexts.deletedWithChildren('Faceplate', 2), 'Deleted “Faceplate” and 2 child elements.'],
  ])('%s', (text, approved) => {
    expect(text).toBe(approved);
  });

  it.each([
    ['collapse', 'Collapse subsystem'],
    ['expand', 'Expand subsystem'],
    ['resize', 'Resize box'],
    ['arrange', 'Arrange graph'],
    [undefined, 'Move in graph'],
    ['constructor', 'Move in graph'],
  ])('names the step "%s"', (step, text) => {
    const params = { count: 1, ...(step !== undefined && { step }) };
    expect(messageText({ key: 'command.view.set-nodes', params })).toBe(text);
  });
});

it('knows one from many', () => {
  expect(graphTexts.linksBetween(1, 'A', 'B')).toBe('1 link between A and B');
  expect(deleteTexts.withChildrenHint(1)).toBe('The child element is deleted.');
  expect(deleteTexts.keepChildrenHint(1, 'A')).toBe('It moves up one level, into “A”.');
  expect(deleteTexts.keepUnplacedHint(3)).toBe('They are no longer placed in the structure.');
  expect(deleteTexts.deletedLinks(2)).toBe('Deleted 2 links.');
  expect(pickerTexts.allowed('element')).toBe('Elements that this link allows');
  expect(pickerTexts.allowed('object')).toBe('Objects that this link allows');
});
