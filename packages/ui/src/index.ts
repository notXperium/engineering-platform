// The window and what the pages of the modules are built from.

export { mountApp, type MountOptions } from './mount-app.tsx';
export type { App, AppOptions, AppState, Area } from './state/app.ts';
export {
  defaultAppearance,
  interfaceSizes,
  LONGEST_KEY,
  themes,
  type Appearance,
  type Shell,
  type ShellTask,
} from './state/shell.ts';

// Reading the model, sending commands
export {
  useAction,
  useActionState,
  useApp,
  useFindings,
  useFrame,
  useGraph,
  useSelection,
  useSession,
  useSessionState,
  useVisibleModel,
} from './state/context.ts';
export type { Outcome, Session, SessionState } from './state/session.ts';
export type { VisibleModel } from './state/visibility.ts';

// Actions
export type { AppActionId } from './actions/app-actions.ts';
export type { ActionHandler, ActionRegistry, ActionState, OwnAction } from './actions/registry.ts';
export { shortcutText, type Shortcut, type ShortcutSet } from './actions/shortcuts.ts';
export { objectArea } from './window/reach.ts';

// Messages
export { errorText, objectContext, refText } from './messages/message-text.ts';
export type { Messages, ToastContent } from './messages/messages.ts';

// Components (docs/design.md, section 8)
export { Banner, type BannerProps } from './components/banner.tsx';
export {
  Button,
  IconButton,
  LinkButton,
  type ButtonProps,
  type IconButtonProps,
  type LinkButtonProps,
} from './components/button.tsx';
export { classes } from './components/classes.ts';
export {
  Dialog,
  FactList,
  type DialogAction,
  type DialogProps,
  type FactListProps,
} from './components/dialog.tsx';
export { EmptyState, type EmptyStateProps } from './components/empty-state.tsx';
export { FieldError, FormRow, TextField, type TextFieldProps } from './components/field.tsx';
export { Kbd } from './components/kbd.tsx';
export {
  ContextMenu,
  Menu,
  type ContextMenuProps,
  type MenuAction,
  type MenuItem,
  type MenuProps,
} from './components/menu.tsx';
export {
  HiddenObjects,
  objectIcon,
  ObjectRef,
  type ObjectRefProps,
} from './components/object-ref.tsx';
export { Popover, type PopoverProps } from './components/popover.tsx';
export { ScrollArea, type ScrollAreaProps } from './components/scroll-area.tsx';
export { MiniTabs, Section, type MiniTabsProps, type SectionProps } from './components/section.tsx';
export {
  MultiSelect,
  Select,
  type MultiSelectProps,
  type Option,
  type SelectProps,
} from './components/select.tsx';
export { Status, type StatusProps, type Tone } from './components/status.tsx';
export { Tag, type TagProps } from './components/tag.tsx';
export { Toasts, type ToastProps } from './components/toast.tsx';
export {
  Checkbox,
  RadioGroup,
  Switch,
  type CheckboxProps,
  type RadioGroupProps,
  type SwitchProps,
} from './components/toggles.tsx';
export { Shortened, Tooltip, TooltipProvider, type TooltipProps } from './components/tooltip.tsx';
export { Progress, Waiting, type ProgressProps, type WaitingProps } from './components/waiting.tsx';
export { Icon, isIconName, type IconProps } from './icons/icon.tsx';
export type { IconName } from './icons/icon-table.ts';
export { tokens } from './tokens/values.ts';

// Filled by the packages that build them
export * from './fields/index.ts';
export * from './inspector/index.ts';
export * from './table/index.ts';
export * from './graph/index.ts';
export { useObjectMenu, type OwnEntries } from './context-menu/own-entries.ts';
