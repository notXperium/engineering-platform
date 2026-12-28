// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { completeBrowser } from '../test-browser.ts';
import { Button, IconButton, LinkButton } from './button.tsx';
import { TextField, type TextFieldProps } from './field.tsx';
import { MiniTabs, Section } from './section.tsx';
import { Checkbox, RadioGroup, Switch } from './toggles.tsx';
import { TooltipProvider } from './tooltip.tsx';

beforeAll(completeBrowser);
afterEach(cleanup);
const show = (content: React.ReactNode) => {
  render(<TooltipProvider>{content}</TooltipProvider>);
  return userEvent.setup();
};

describe('Button (8.1)', () => {
  it.each(['Enter', ' '])('runs with the key "%s"', async (key) => {
    const onClick = vi.fn();
    const user = show(<Button label="Create project" onClick={onClick} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Create project' }));
    await user.keyboard(key === ' ' ? '[Space]' : '{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('has a look for each kind and size', () => {
    show(
      <>
        <Button label="a" />
        <Button label="b" kind="primary" />
        <Button label="c" kind="danger" small />
      </>,
    );
    const names = screen.getAllByRole('button').map(({ className }) => className);
    expect(names).toEqual(['button', 'button button--primary', 'button button--danger button--sm']);
  });

  it('says whether it is switched on', () => {
    show(<Button label="Functions" pressed />);
    expect(screen.getByRole('button', { pressed: true })).toBeTruthy();
  });

  it('is no stop and does nothing while it is off', async () => {
    const onClick = vi.fn();
    const user = show(<Button label="Delete" disabled onClick={onClick} />);
    await user.tab();
    await user.click(screen.getByRole('button'));
    expect(document.activeElement).toBe(document.body);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps its text while it waits, with the sign in the place of the icon', () => {
    show(<Button label="Create project" icon="add" loading />);
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Create project' });
    expect(button.disabled).toBe(true);
    expect(button.querySelector('.spinner')).toBeTruthy();
    expect(button.querySelector('[data-icon]')).toBeNull();
  });
});

describe('IconButton (8.2)', () => {
  it('has its text for screen readers, and a tooltip with the shortcut', async () => {
    const user = show(<IconButton icon="undo" label="Undo: Rename element" shortcut="⌘Z" />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Undo: Rename element' })).toBe(
      document.activeElement,
    );
    const tooltip = document.querySelector('.tooltip');
    expect(tooltip?.textContent).toContain('Undo: Rename element⌘Z');
  });

  it('loses the tooltip as soon as a key is pressed', async () => {
    const user = show(<IconButton icon="undo" label="Undo" />);
    await user.tab();
    expect(document.querySelector('.tooltip')).toBeTruthy();
    await user.keyboard('x');
    expect(document.querySelector('.tooltip')).toBeNull();
  });
});

it('LinkButton is a button that looks like text', async () => {
  const onClick = vi.fn();
  const user = show(<LinkButton label="Show" onClick={onClick} />);
  await user.click(screen.getByRole('button', { name: 'Show' }));
  expect(onClick).toHaveBeenCalledOnce();
});

describe('TextField (8.3)', () => {
  function Field(props: Partial<TextFieldProps> & { readonly onCommit: (text: string) => void }) {
    const [value, setValue] = useState('old');
    return (
      <TextField
        label="Title"
        value={value}
        {...props}
        onCommit={(text) => {
          props.onCommit(text);
          if (props.error === undefined) setValue(text);
        }}
      />
    );
  }
  const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Title' });

  it('hands its value over with Enter', async () => {
    const onCommit = vi.fn();
    const user = show(<Field onCommit={onCommit} />);
    await user.clear(input());
    await user.type(input(), 'new');
    expect(onCommit).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('new');
    await user.tab();
    expect(onCommit).toHaveBeenCalledOnce();
    expect(input().value).toBe('new');
  });

  it('hands its value over when the focus leaves it', async () => {
    const onCommit = vi.fn();
    const user = show(<Field onCommit={onCommit} />);
    await user.type(input(), '!');
    await user.tab();
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('old!');
  });

  it('throws away with Escape, and keeps this Escape for itself', async () => {
    const onCommit = vi.fn();
    const passed = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
    window.addEventListener('keydown', passed);
    const user = show(<Field onCommit={onCommit} />);
    await user.type(input(), '!{Escape}');
    expect(input().value).toBe('old');
    expect(passed).toHaveLastReturnedWith(true);
    await user.keyboard('{Escape}');
    expect(passed).toHaveLastReturnedWith(false);
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
    window.removeEventListener('keydown', passed);
  });

  it('needs the main key for Enter if it has several lines', async () => {
    const onCommit = vi.fn();
    const user = show(<Field kind="multiline" onCommit={onCommit} />);
    await user.type(input(), '{Enter}more');
    expect(onCommit).not.toHaveBeenCalled();
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('old\nmore');
  });

  it('shows why a value does not fit, and leaves the refused text to go on from', async () => {
    const onCommit = vi.fn();
    const user = show(<Field error="A title is required." onCommit={onCommit} />);
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('A title is required.');
    expect(alert.querySelector('[data-icon="problem"]')).toBeTruthy();
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().getAttribute('aria-describedby')).toBe(alert.id);
    await user.clear(input());
    await user.keyboard('{Enter}');
    expect(onCommit).toHaveBeenCalledWith('');
    expect(input().value).toBe('');
    // What stands there would be lost with the field (state/leaving.ts).
    expect(input().dataset).toHaveProperty('refusedInput');
    await user.keyboard('{Escape}');
    expect(input().value).toBe('old');
    expect(input().dataset).not.toHaveProperty('refusedInput');
  });

  it('cannot be changed while it is read-only or off, but read-only text can be reached', async () => {
    const onCommit = vi.fn();
    const user = show(<Field readOnly onCommit={onCommit} />);
    await user.tab();
    expect(document.activeElement).toBe(input());
    await user.keyboard('x');
    expect(input().value).toBe('old');
    expect(document.querySelector('[data-icon="locked"]')).toBeTruthy();
    cleanup();
    const again = show(<Field disabled onCommit={onCommit} />);
    await again.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it('tells a form about every change', async () => {
    const onEdit = vi.fn();
    const user = show(<Field onCommit={vi.fn()} onEdit={onEdit} />);
    await user.type(input(), 'a{Escape}');
    expect(onEdit.mock.calls).toEqual([['olda'], ['old']]);
  });
});

describe('toggles (8.5)', () => {
  it('Checkbox switches with the space bar and with its text', async () => {
    const onChange = vi.fn();
    const user = show(<Checkbox label="Requirements" checked={false} onChange={onChange} />);
    await user.tab();
    await user.keyboard('[Space]');
    await user.click(screen.getByText('Requirements'));
    expect(onChange.mock.calls).toEqual([[true], [true]]);
  });

  it('Checkbox has a state for "some of it", with a sign of its own', async () => {
    const onChange = vi.fn();
    const user = show(<Checkbox label="All" checked="mixed" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'All' });
    expect(box.getAttribute('aria-checked')).toBe('mixed');
    expect(box.querySelector('[data-icon="subtract"]')).toBeTruthy();
    await user.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('Switch switches with the space bar', async () => {
    const onChange = vi.fn();
    const user = show(<Switch label="Requirements" checked onChange={onChange} />);
    expect(screen.getByRole('switch', { name: 'Requirements', checked: true })).toBeTruthy();
    await user.tab();
    await user.keyboard('[Space]');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('do not react while they are off', async () => {
    const onChange = vi.fn();
    const user = show(
      <>
        <Checkbox label="a" checked disabled onChange={onChange} />
        <Switch label="b" checked disabled onChange={onChange} />
      </>,
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('switch'));
    await user.tab();
    expect(document.activeElement).toBe(document.body);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('RadioGroup is one stop, and the arrows move the choice', async () => {
    function Group() {
      const [value, setValue] = useState('delete');
      const options = ['delete', 'lift'].map((one) => ({
        value: one,
        label: one,
        hint: `${one}!`,
      }));
      return <RadioGroup label="Children" value={value} onChange={setValue} options={options} />;
    }
    const user = show(<Group />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: /delete/ }));
    // Held down: the library looks at the key while it moves the focus.
    await user.keyboard('{ArrowDown>}');
    const second = await screen.findByRole('radio', { name: /lift/, checked: true });
    expect(document.activeElement).toBe(second);
    const hint = document.getElementById(second.getAttribute('aria-describedby') ?? '');
    expect(hint?.textContent).toBe('lift!');
    await user.keyboard('{/ArrowDown}');
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });
});

describe('Section (8.15)', () => {
  function Example() {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <Section title="Links" count={3} open={isOpen} onOpenChange={setIsOpen}>
        <p>Content</p>
      </Section>
    );
  }
  const isOpen = () => screen.queryByText('Content') !== null;

  it('opens and closes with Enter, the space bar and the arrows', async () => {
    const user = show(<Example />);
    const head = screen.getByRole('button', { name: 'Links 3' });
    await user.tab();
    expect(document.activeElement).toBe(head);
    const seen: boolean[] = [];
    for (const key of [
      '{Enter}',
      '[Space]',
      '{ArrowRight}',
      '{ArrowLeft}',
      '{ArrowLeft}',
      '{ArrowRight}',
    ]) {
      await user.keyboard(key);
      seen.push(isOpen());
    }
    expect(seen).toEqual([false, true, true, false, false, true]);
    expect(head.querySelector('[data-icon="chevron-down"]')).toBeTruthy();
  });
});

it('MiniTabs move with the arrows (8.14)', async () => {
  function Example() {
    const [active, setActive] = useState('a');
    const tabs = ['a', 'b'].map((id) => ({ id, title: id, content: <p>{`Content ${id}`}</p> }));
    return <MiniTabs label="Panel" tabs={tabs} active={active} onChange={setActive} />;
  }
  const user = show(<Example />);
  await user.tab();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: 'b', selected: true })).toBe(document.activeElement);
  expect(screen.getByText('Content b')).toBeTruthy();
  expect(screen.queryByText('Content a')).toBeNull();
});
