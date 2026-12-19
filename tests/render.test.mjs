import { describe, expect, test } from 'bun:test';
import { CONTENT, SECTION_ORDER } from '../src/content.ts';
import { escapeHtml, formatCdError, renderAwesome, renderNotFound, renderPage, renderWakaTime } from '../src/render.ts';

describe('formatCdError', () => {
  test('builds the bash-style error line', () => {
    expect(formatCdError('/a/b', 'No such file or directory')).toBe(
      'bash: cd: /a/b: No such file or directory',
    );
  });
});

describe('renderNotFound', () => {
  test('escapes the requested path', () => {
    const html = renderNotFound(CONTENT.en, '/<script>"x"');
    expect(html).not.toContain('<script>');
    expect(html).toContain(escapeHtml('/<script>"x"'));
  });

  test('links back home in both languages', () => {
    expect(renderNotFound(CONTENT.en, '/x')).toContain('back to marcopisco.com');
    expect(renderNotFound(CONTENT.pt, '/x')).toContain('voltar a marcopisco.com');
  });
});

describe('renderAwesome', () => {
  const ready = {
    kind: 'ready',
    mine: [{ owner: 'marpisco', name: 'ClassLink', description: 'Rooms', language: 'PHP', stars: 3, topics: ['php'], fork: false }],
    starred: [
      {
        language: null,
        repos: [{ owner: 'x', name: '<b>', description: '<script>', language: null, stars: 1500, topics: [], fork: false }],
      },
    ],
  };

  test('renders own repos first, then starred groups, in both languages', () => {
    const en = renderAwesome(CONTENT.en, 'en', ready);
    expect(en.indexOf('ls mine/')).toBeLessThan(en.indexOf('ls starred/other/'));
    expect(en).toContain('href="https://github.com/marpisco/ClassLink" target="_blank"');
    expect(en).toContain('★ 1.5k');
    expect(en).toContain('<span class="card-language" style="--language-color: #4F5D95">• PHP</span>');
    expect(renderAwesome(CONTENT.pt, 'pt', ready)).toContain('ls estrelas/outras/');
  });

  test('escapes the data that comes from GitHub', () => {
    const html = renderAwesome(CONTENT.en, 'en', ready);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>');
  });

  test('shows loading and error states', () => {
    expect(renderAwesome(CONTENT.en, 'en', { kind: 'loading' })).toContain('Loading from GitHub...');
    expect(renderAwesome(CONTENT.pt, 'pt', { kind: 'error' })).toContain('role="alert"');
  });
});

describe('renderPage', () => {
  test('lists the other pages after contact, linking in the same tab', () => {
    const presence = { status: 'offline', text: '' };
    for (const language of ['en', 'pt']) {
      const html = renderPage(CONTENT[language], { language, presence, wakatime: { kind: 'loading' } });
      expect(html).toContain('ls /var/www/');
      expect(html).toContain(`<a href="/awesome">awesome</a>   - ${CONTENT[language].awesome.title}`);
      expect(html.indexOf('ls /var/www/')).toBeGreaterThan(html.indexOf(CONTENT[language].sections.contact.command));
    }
  });
});

describe('contact', () => {
  test('links the clean LinkedIn address in both languages', () => {
    const presence = { status: 'offline', text: '' };
    for (const language of ['en', 'pt']) {
      const html = renderPage(CONTENT[language], { language, presence, wakatime: { kind: 'loading' } });
      expect(html).toContain('href="https://www.linkedin.com/in/marcopisco"');
      expect(html).toContain('in/marcopisco');
      expect(html).not.toContain('marco-p-440068329');
    }
  });
});

describe('wakatime copy', () => {
  test('exists in both languages with the same keys', () => {
    expect(Object.keys(CONTENT.en.wakatime)).toEqual(Object.keys(CONTENT.pt.wakatime));
    for (const language of ['en', 'pt']) {
      const { units, ...texts } = CONTENT[language].wakatime;
      for (const value of [...Object.values(texts), ...Object.values(units)]) {
        expect(value.length).toBeGreaterThan(0);
      }
      expect(CONTENT[language].sections.wakatime.command).toBe('wakatime');
    }
    expect(CONTENT.pt.wakatime.error).not.toBe(CONTENT.en.wakatime.error);
    expect(SECTION_ORDER.indexOf('wakatime')).toBe(SECTION_ORDER.indexOf('stack') + 1);
  });
});

const stats = (languages = [{ name: 'C#', seconds: 3600, percent: 4.48 }]) => ({
  lastWeek: { start: '2026-12-12', end: '2026-12-18', totalSeconds: 80280, languages },
  allTime: { start: '2024-01-18', end: '2026-12-18', totalSeconds: 4803660, languages },
});
const ready = (languages) => ({ kind: 'ready', stats: stats(languages) });
const count = (text, part) => text.split(part).length - 1;

describe('renderWakaTime', () => {
  test('ready state shows totals, languages and bars in both languages', () => {
    const en = renderWakaTime(CONTENT.en, ready());
    expect(en).toContain('22h 18m');
    expect(en).toContain('last 7 days');
    expect(en).toContain('since 2024-01-18');
    expect(en).toContain('style="width: 4%"');
    const pt = renderWakaTime(CONTENT.pt, ready());
    expect(pt).toContain('últimos 7 dias');
    expect(pt).toContain('desde 2024-01-18');
    expect(pt).toContain('22h 18min');
  });

  test('escapes language names from the API', () => {
    const html = renderWakaTime(CONTENT.en, ready([{ name: '<script>x</script> & y', seconds: 0, percent: 0 }]));
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('style="width: 0%"');
  });

  test('error and loading states', () => {
    for (const language of ['en', 'pt']) {
      const { error, loading } = CONTENT[language].wakatime;
      const failed = renderWakaTime(CONTENT[language], { kind: 'error' });
      expect(failed).toContain('role="alert"');
      expect(failed).toContain(error);
      expect(renderWakaTime(CONTENT[language], { kind: 'loading' })).toContain(loading);
    }
  });

  test('exactly two data-reveal units (command and body) in every state', () => {
    for (const data of [{ kind: 'loading' }, { kind: 'error' }, ready()]) {
      expect(count(renderWakaTime(CONTENT.en, data), 'data-reveal')).toBe(2);
    }
  });

  test('renderPage places the section right after the stack and links ./wakatime', () => {
    const presence = { status: 'offline', text: '' };
    for (const language of ['en', 'pt']) {
      const html = renderPage(CONTENT[language], { language, presence, wakatime: ready() });
      expect(html).toContain('<a href="#wakatime">./wakatime</a>');
      const stack = html.indexOf(`id="${CONTENT[language].sections.stack.id}" class="section"`);
      const waka = html.indexOf('<section id="wakatime"');
      const education = html.indexOf('id="' + CONTENT[language].sections.education.id + '"');
      expect(waka).toBeGreaterThan(stack);
      expect(education).toBeGreaterThan(waka);
    }
  });
});
