import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('shared design package', () => {
  test('no page loads Google Fonts', () => {
    for (const page of ['index.html', 'awesome.html', '404.html']) {
      const html = read(page);
      expect(html).not.toContain('fonts.googleapis.com');
      expect(html).not.toContain('fonts.gstatic.com');
    }
  });

  test('styles.css takes fonts, tokens and base from the design package', () => {
    const css = read('src/styles.css');
    expect(css).toContain("@import '@marpisco/design/css/fonts.css'");
    expect(css).toContain("@import '@marpisco/design/css/tokens.css'");
    expect(css).toContain("@import '@marpisco/design/css/base.css'");
    expect(css).not.toMatch(/^\s*--(bg|text|heading|accent|danger):/m);
    expect(css).not.toMatch(/^body\s*\{/m);
  });

  test('keeps the legacy tooltip token names', () => {
    const css = read('src/styles.css');
    expect(css).toContain('--tooltip-bg: var(--surface)');
    expect(css).toContain('--tooltip-border: var(--border)');
  });

  test('pins the design tag', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.dependencies['@marpisco/design']).toBe('github:marpisco/design#v0.2.5');
  });

  test('caches hashed assets for a year', () => {
    const headers = read('public/_headers');
    expect(headers).toContain('/assets/*');
    expect(headers).toContain('Cache-Control: public, max-age=31536000, immutable');
  });
});
