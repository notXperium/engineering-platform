import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AppInfoPage } from './app-info-page.tsx';

it('shows every value of app.info', () => {
  const info = {
    appVersion: '1.2.3',
    formatVersion: 4,
    protocolVersion: 5,
    os: { platform: 'darwin', version: '15.8', arch: 'arm64' },
  };
  const html = renderToStaticMarkup(<AppInfoPage state={{ kind: 'ready', info }} />);
  expect(html).toContain('<dt>App version</dt><dd>1.2.3</dd>');
  expect(html).toContain('<dt>File format version</dt><dd>4</dd>');
  expect(html).toContain('<dt>Protocol version</dt><dd>5</dd>');
  expect(html).toContain('<dt>Operating system</dt><dd>darwin 15.8 (arm64)</dd>');
});

it('says so when the service does not answer', () => {
  const html = renderToStaticMarkup(<AppInfoPage state={{ kind: 'failed' }} />);
  expect(html).toContain('The background service did not answer.');
});
