// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { completeBrowser } from '../test-browser.ts';
import { MultiSelect, Select, type Option } from './select.tsx';
import { TooltipProvider } from './tooltip.tsx';

beforeAll(completeBrowser);
afterEach(cleanup);

const few: readonly Option[] = [
  { value: 'must', label: 'Must' },
  { value: 'should', label: 'Should' },
  { value: 'never', label: 'Never', disabled: true },
  { value: 'could', label: 'Could' },
  { value: 'soon', label: 'Soon' },
];
const many = Array.from({ length: 12 }, (_, index) => ({
  value: `m${String(index)}`,
  label: `Maker ${String(index)}`,
}));

const field = () => screen.getByRole('combobox');
const isOpen = () => screen.queryByRole('listbox') !== null;
const marked = () => document.querySelector('[data-highlighted]')?.textContent;

function One({ options = few, first = 'should', onChange = vi.fn(), ...rest }) {
  const [value, setValue] = useState<string | undefined>(first);
  return (
    <TooltipProvider>
      <Select
        label="Priority"
        options={options}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
        {...rest}
      />
    </TooltipProvider>
  );
}

describe('Select (8.4)', () => {
  it.each(['{Enter}', '[Space]', '{ArrowDown}'])(
    'opens with %s at the chosen value',
    async (key) => {
      const user = userEvent.setup();
      render(<One />);
      await user.tab();
      expect(document.activeElement).toBe(field());
      await user.keyboard(key);
      expect(isOpen()).toBe(true);
      expect(marked()).toBe('Should');
      const chosen = screen.getByRole('option', { selected: true });
      expect(chosen.textContent).toBe('Should');
      expect(chosen.querySelector('[data-icon="check"]')).toBeTruthy();
    },
  );

  it('moves with the arrows past what is off, and round the ends', async () => {
    const user = userEvent.setup();
    render(<One />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}');
    expect(marked()).toBe('Could');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(marked()).toBe('Must');
    await user.keyboard('{ArrowUp}');
    expect(marked()).toBe('Soon');
    await user.keyboard('{Home}');
    expect(marked()).toBe('Must');
  });

  it('chooses with Enter, closes, and gives the focus back', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<One onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowUp}{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('must');
    expect(isOpen()).toBe(false);
    expect(field().textContent).toContain('Must');
    expect(document.activeElement).toBe(field());
  });

  it('closes with Escape and changes nothing', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<One onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}{Escape}');
    expect(isOpen()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
  });

  it('jumps to what is typed; the same letter goes on to the next one', async () => {
    const user = userEvent.setup();
    render(<One first="must" />);
    await user.tab();
    await user.keyboard('{Enter}so');
    expect(marked()).toBe('Soon');
    await user.keyboard('{Escape}{Enter}s');
    expect(marked()).toBe('Should');
    await user.keyboard('s');
    expect(marked()).toBe('Soon');
  });

  it('names the marked option for screen readers', async () => {
    const user = userEvent.setup();
    render(<One />);
    await user.click(field());
    const id = screen.getByRole('listbox').getAttribute('aria-activedescendant') ?? '';
    expect(document.getElementById(id)?.textContent).toBe('Should');
  });

  it('works with the pointer, but not on what is off', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<One onChange={onChange} />);
    await user.click(field());
    await user.click(screen.getByRole('option', { name: 'Never' }));
    expect(isOpen()).toBe(true);
    await user.click(screen.getByRole('option', { name: 'Could' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('could');
  });

  it('has a field to search in when there are more than ten options', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<One options={many} first="m0" onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' }));
    await user.keyboard('11');
    expect(screen.getAllByRole('option').map(({ textContent }) => textContent)).toEqual([
      'Maker 11',
    ]);
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('m11');
    await user.keyboard('{Enter}xyz');
    expect(screen.getByText('No results for “xyz”.')).toBeTruthy();
  });

  it.each([{ disabled: true }, { readOnly: true }])(
    'does not open while it is %j',
    async (state) => {
      const user = userEvent.setup();
      render(<One {...state} />);
      await user.click(field());
      await user.tab();
      await user.keyboard('{Enter}');
      expect(isOpen()).toBe(false);
    },
  );

  it('shows an error like a field', () => {
    render(<One error="Choose one of the values in the list." />);
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Choose one of the values in the list.');
  });
});

describe('MultiSelect (8.4)', () => {
  function Several({ onChange = vi.fn() }) {
    const [values, setValues] = useState<readonly string[]>(['soon']);
    return (
      <MultiSelect
        label="Priorities"
        options={few}
        values={values}
        onChange={(next) => {
          onChange(next);
          setValues(next);
        }}
      />
    );
  }

  it('ticks with the space bar, stays open, and keeps the order of the options', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Several onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Enter}{Home}[Space]{ArrowDown}[Space]{ArrowUp}[Space]');
    expect(onChange.mock.calls).toEqual([
      [['must', 'soon']],
      [['must', 'should', 'soon']],
      [['should', 'soon']],
    ]);
    expect(isOpen()).toBe(true);
    expect(screen.getAllByRole('option', { selected: true })).toHaveLength(2);
  });

  it('takes the last value away with Backspace, and any with its cross', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Several onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Remove Soon' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(isOpen()).toBe(false);
    cleanup();
    render(<Several onChange={onChange} />);
    await user.tab();
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});
