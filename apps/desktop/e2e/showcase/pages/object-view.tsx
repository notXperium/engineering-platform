// Stands for what later packages build: a view with an object that can have the
// focus, and next to it a control that needs Backspace itself.

import { MultiSelect, objectArea } from '@platform/ui';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

const options = ['Electronics', 'Firmware', 'Mechanics'].map((label) => ({ value: label, label }));

function ObjectView() {
  const [values, setValues] = useState<readonly string[]>(['Electronics', 'Firmware']);
  return (
    <div {...objectArea('object.delete', 'object.rename', 'graph.zoom-to-fit')}>
      <div role="group" aria-label="Object" tabIndex={0} />
      <MultiSelect label="Disciplines" options={options} values={values} onChange={setValues} />
    </div>
  );
}

/** Lays it into the workspace. Tests call this. */
export function showObjectView(): void {
  const place = document.createElement('div');
  document.querySelector('[data-zone="workspace"]')?.append(place);
  createRoot(place).render(<ObjectView />);
}
