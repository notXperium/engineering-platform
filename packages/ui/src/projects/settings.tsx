// What both pages of settings are built from (docs/design.md, 7.6).

import type { ReactNode } from 'react';
import { ScrollArea } from '../components/scroll-area.tsx';

export function SettingsFrame({ children }: { readonly children: ReactNode }) {
  return (
    <ScrollArea className="settings">
      <div className="settings__content">{children}</div>
    </ScrollArea>
  );
}

export interface SettingsSectionProps {
  readonly title: string;
  readonly hint?: string;
  readonly children: ReactNode;
}

export function SettingsSection({ title, hint, children }: SettingsSectionProps) {
  return (
    <section className="settings__section">
      <h2 className="settings__title">{title}</h2>
      {hint !== undefined && <p className="settings__hint">{hint}</p>}
      {children}
    </section>
  );
}

export interface SettingsRowProps {
  readonly label: string;
  readonly hint?: string;
  /** Names itself with the same label, which only a screen reader then says. */
  readonly children: ReactNode;
}

export function SettingsRow({ label, hint, children }: SettingsRowProps) {
  return (
    <div className="settings__row">
      <span className="settings__label" aria-hidden="true">
        {label}
      </span>
      <div className="settings__control">
        {children}
        {hint !== undefined && <p className="settings__hint">{hint}</p>}
      </div>
    </div>
  );
}
