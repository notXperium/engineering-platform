import { actionTexts, settingsTexts } from '@platform/texts';
import { Select } from '../components/select.tsx';
import { useApp, useAppState } from '../state/context.ts';
import { interfaceSizes, themes } from '../state/shell.ts';
import { SettingsFrame, SettingsRow, SettingsSection } from './settings.tsx';

/** The settings of the application on this computer (docs/design.md, 7.6). */
export function SettingsPage() {
  const app = useApp();
  const { theme, interfaceSize } = useAppState((state) => state.appearance);
  return (
    <SettingsFrame>
      <SettingsSection title={settingsTexts.appearance}>
        <SettingsRow label={settingsTexts.theme} hint={settingsTexts.themeHint}>
          <Select
            label={settingsTexts.theme}
            hideLabel
            options={themes.map((one) => ({ value: one, label: actionTexts[`theme.${one}`] }))}
            value={theme}
            onChange={(value) => app.actions.run(`theme.${value}`)}
          />
        </SettingsRow>
        <SettingsRow label={settingsTexts.interfaceSize}>
          <Select
            label={settingsTexts.interfaceSize}
            hideLabel
            options={interfaceSizes.map((one) => ({
              value: String(one),
              label: actionTexts[`interface-size.${one}`],
            }))}
            value={String(interfaceSize)}
            onChange={(value) => app.actions.run(`interface-size.${value}`)}
          />
        </SettingsRow>
      </SettingsSection>
    </SettingsFrame>
  );
}
