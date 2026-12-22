// Every shared component in its states, for pictures and for tests with real
// layout, real focus and the real content policy. The texts are examples.

import type { ModelObject } from '@platform/core/model';
import {
  Banner,
  Button,
  Checkbox,
  ContextMenu,
  Dialog,
  EmptyState,
  FactList,
  HiddenObjects,
  IconButton,
  Kbd,
  LinkButton,
  Menu,
  MiniTabs,
  MultiSelect,
  ObjectRef,
  Popover,
  Progress,
  RadioGroup,
  ScrollArea,
  Section,
  Select,
  Status,
  Switch,
  Tag,
  TextField,
  Toasts,
  TooltipProvider,
  Waiting,
  type MenuItem,
  type ToastProps,
} from '@platform/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

const nothing = () => {
  // Nothing happens here; the states are what counts.
};

function Group({ name, children }: { readonly name: string; readonly children: ReactNode }) {
  return (
    <section data-group={name} className="showcase__group">
      <h2 className="popover__title">{name}</h2>
      <div className="showcase__row">{children}</div>
    </section>
  );
}

const units = ['g', 'kg'].map((value) => ({ value, label: value }));
const disciplines = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'mechanical', label: 'Mechanical' },
  { value: 'software', label: 'Software' },
];
const manufacturers = Array.from({ length: 24 }, (_, index) => ({
  value: String(index),
  label: `Manufacturer ${String(index + 1)}`,
}));
const element = {
  id: '01KW0000000000000000000001',
  type: 'element',
  key: 'EL-003',
  title: 'Mainboard',
} as unknown as ModelObject;
const long = { ...element, title: 'A title that is much too long for the room that it gets here' };

function useMenuItems(onPick: (label: string) => void): readonly MenuItem[] {
  const entry = (label: string, more: object = {}): MenuItem => ({
    kind: 'action',
    label,
    run: () => {
      onPick(label);
    },
    ...more,
  });
  return [
    entry('Open', { icon: 'open', shortcut: '↵' }),
    entry('Link to', { icon: 'link', shortcut: '⌘L', disabled: true }),
    { kind: 'separator' },
    {
      kind: 'submenu',
      label: 'Theme',
      items: [entry('Light', { checked: true }), entry('Dark', { checked: false })],
    },
    { kind: 'separator' },
    entry('Delete', { icon: 'trash', shortcut: '⌫', danger: true }),
  ];
}

function Components() {
  const [picked, setPicked] = useState('');
  const [name, setName] = useState('Tangara');
  const [unit, setUnit] = useState('g');
  const [chosen, setChosen] = useState<readonly string[]>(['electronics', 'mechanical']);
  const [manufacturer, setManufacturer] = useState<string>();
  const [isOn, setIsOn] = useState(true);
  const [children, setChildren] = useState('delete');
  const [isOpen, setIsOpen] = useState(true);
  const [tab, setTab] = useState('inspector');
  const [dialog, setDialog] = useState<'delete' | 'form'>();
  const [toasts, setToasts] = useState<readonly ToastProps[]>([]);
  const items = useMenuItems(setPicked);

  useEffect(() => {
    document.documentElement.dataset['ready'] = '';
  }, []);

  return (
    <TooltipProvider>
      <ScrollArea className="showcase" data-testid="page">
        <Group name="Buttons">
          <Button label="Add filter" icon="add" />
          <Button label="Create project" kind="primary" />
          <Button label="Layers" kind="subtle" icon="layers" />
          <Button label="Delete element" kind="danger" />
          <Button label="Functions" pressed />
          <Button label="Small" small />
          <Button label="Switched off" disabled />
          <Button label="Create project" kind="primary" loading />
          <IconButton icon="undo" label="Undo: Rename element" shortcut="⌘Z" />
          <IconButton icon="panel-left" label="Hide navigation" pressed />
          <IconButton icon="redo" label="Redo" disabled />
          <IconButton icon="add" label="Add link" small />
          <LinkButton label="Show" />
          <Kbd>⌘K</Kbd>
        </Group>
        <Group name="Fields">
          <TextField label="Name" value={name} onCommit={setName} />
          <TextField
            label="Search"
            value=""
            placeholder="Add description"
            icon="search"
            onCommit={nothing}
          />
          <TextField
            label="Quantity"
            kind="number"
            value="0"
            error="Enter a whole number of 1 or more."
            onCommit={nothing}
          />
          <TextField label="Date" kind="date" value="2026-12-19 14:05" onCommit={nothing} />
          <TextField label="Origin" value="Imported" readOnly onCommit={nothing} />
          <TextField label="Port" value="J1" disabled onCommit={nothing} />
          <TextField
            label="Description"
            kind="multiline"
            value="A music player."
            onCommit={nothing}
          />
        </Group>
        <Group name="Choices">
          <Select label="Unit" value={unit} options={units} onChange={setUnit} />
          <MultiSelect
            label="Disciplines"
            values={chosen}
            options={disciplines}
            onChange={setChosen}
          />
          <Select
            label="Manufacturer"
            value={manufacturer}
            options={manufacturers}
            placeholder="Choose a manufacturer"
            onChange={setManufacturer}
          />
          <Select
            label="Phase"
            value="g"
            options={units}
            error="Choose one of the values in the list."
            onChange={nothing}
          />
          <Select label="Status" value="g" options={units} disabled onChange={nothing} />
        </Group>
        <Group name="Toggles">
          <Checkbox label="Requirements" checked={isOn} onChange={setIsOn} />
          <Checkbox label="Some of them" checked="mixed" onChange={nothing} />
          <Checkbox label="Architecture (always on)" checked disabled onChange={nothing} />
          <Checkbox label="Off" checked={false} onChange={nothing} />
          <Switch label="Requirements" checked={isOn} onChange={setIsOn} />
          <Switch label="Off" checked={false} onChange={nothing} />
          <Switch label="Switched off" checked disabled onChange={nothing} />
          <RadioGroup
            label="Child elements"
            value={children}
            onChange={setChildren}
            options={[
              {
                value: 'delete',
                label: 'Delete the child elements too',
                hint: 'All 10 child elements are deleted.',
              },
              {
                value: 'lift',
                label: 'Keep the child elements',
                hint: 'They move up one level, into “Tangara”.',
              },
              { value: 'none', label: 'Switched off', disabled: true },
            ]}
          />
        </Group>
        <Group name="States and objects">
          <Status tone="positive" icon="ok" word="Nothing to review" />
          <Status tone="attention" icon="warning" word="Warning" />
          <Status tone="negative" icon="problem" word="Problem" />
          <Status tone="neutral" icon="info" word="Note" />
          <Status tone="attention" icon="warning" word="Incomplete" iconOnly />
          <Tag text="Electronics" />
          <Tag text="Software" onRemove={nothing} />
          <ObjectRef object={element} />
          <ObjectRef object={element} onSelect={nothing} />
          <div className="showcase__narrow">
            <ObjectRef object={long} />
          </div>
          <HiddenObjects count={2} />
        </Group>
        <Group name="Menus">
          <Menu items={items}>
            <Button label="Menu" icon="chevron-down" />
          </Menu>
          <ContextMenu items={items}>
            <Button label="Context menu" />
          </ContextMenu>
          <Popover
            title="Add filter"
            trigger={<Button label="Popover" />}
            actions={<Button label="Add filter" kind="primary" />}
          >
            <TextField label="Value" value="" onCommit={nothing} />
          </Popover>
          <Button
            label="Dialog"
            onClick={() => {
              setDialog('delete');
            }}
          />
          <Button
            label="Dialog with a form"
            onClick={() => {
              setDialog('form');
            }}
          />
          <Button
            label="Toasts"
            onClick={() => {
              setToasts([
                {
                  id: 1,
                  kind: 'success',
                  text: 'Deleted “Faceplate”.',
                  action: { label: 'Undo', run: nothing },
                },
                {
                  id: 2,
                  kind: 'refusal',
                  text: 'Can’t move “Mainboard” into one of its own child elements.',
                },
                { id: 3, kind: 'undo', text: 'Undid: Rename element' },
              ]);
            }}
          />
          <output data-testid="picked">{picked}</output>
        </Group>
        <Group name="Panels">
          <div className="showcase__narrow">
            <Section
              title="Links"
              count={3}
              open={isOpen}
              onOpenChange={setIsOpen}
              action={<IconButton icon="add" label="Add link" small />}
            >
              <ObjectRef object={element} />
            </Section>
            <Section title="Properties" open={false} onOpenChange={nothing}>
              {null}
            </Section>
          </div>
          <div className="showcase__narrow">
            <MiniTabs
              label="Side panel"
              active={tab}
              onChange={setTab}
              tabs={[
                {
                  id: 'inspector',
                  title: 'Inspector',
                  content: (
                    <EmptyState
                      title="Nothing selected"
                      text="Select an object to see its properties."
                    />
                  ),
                },
                { id: 'assistant', title: 'Assistant', content: <p>Assistant</p> },
              ]}
            />
          </div>
          <ScrollArea className="showcase__box" data-testid="long" tabIndex={0}>
            {Array.from({ length: 100 }, (_, index) => (
              <div
                key={index}
              >{`Row ${String(index + 1)} of a list that is longer and wider than its place`}</div>
            ))}
          </ScrollArea>
          <ScrollArea className="showcase__box" data-testid="short" tabIndex={0}>
            <div>One row</div>
          </ScrollArea>
        </Group>
        <Group name="Waiting and nothing">
          <Waiting word="Opening…" />
          <div className="showcase__narrow">
            <Progress text="Reading 120 of 400 objects" value={120} max={400} />
          </div>
          <EmptyState
            icon="projects"
            title="No projects yet"
            text="A project holds everything about one device: its parts, requirements and notes."
            action={<Button label="Create project" kind="primary" />}
          />
        </Group>
        <Banner
          kind="info"
          text="This project was changed outside Platform. The newer state is loaded."
        >
          <Button label="Dismiss" kind="subtle" />
        </Banner>
        <Banner
          kind="warning"
          text="1 of your last 3 changes could not be applied to the newer state."
        >
          <Button label="Show details" />
          <Button label="Dismiss" kind="subtle" />
        </Banner>
        <Banner
          kind="problem"
          text="The project file could not be written. Your changes are kept in memory."
        >
          <Button label="Try again" />
          <Button label="Save diagnostics file" kind="subtle" />
        </Banner>
      </ScrollArea>
      <Dialog
        open={dialog === 'delete'}
        title="Delete “Mainboard”?"
        onClose={() => {
          setDialog(undefined);
        }}
        action={{
          label: 'Delete element',
          danger: true,
          run: () => {
            setPicked('Delete element');
            setDialog(undefined);
          },
        }}
      >
        <p>This also affects:</p>
        <FactList
          facts={[
            { count: 10, text: 'child elements' },
            { count: 64, text: 'links' },
          ]}
        />
        <p>You can undo this with one step.</p>
      </Dialog>
      <Dialog
        open={dialog === 'form'}
        size="md"
        title="Create project"
        onClose={() => {
          setDialog(undefined);
        }}
        action={{ label: 'Create project', disabled: name === '', run: nothing }}
      >
        <TextField label="Name" value={name} onCommit={setName} onEdit={setName} />
        <Select label="Unit" value={unit} options={units} onChange={setUnit} />
        <MultiSelect
          label="Disciplines"
          values={chosen}
          options={disciplines}
          onChange={setChosen}
        />
      </Dialog>
      <Toasts
        toasts={toasts}
        onClose={(id) => {
          setToasts((now) => now.filter((toast) => toast.id !== id));
        }}
      />
    </TooltipProvider>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('No element with the id "root"');
createRoot(root).render(<Components />);
