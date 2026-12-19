import {
  ARTEM_COMMAND,
  AWESOME_DIR,
  CONTACT_ROWS,
  HERO_COMMAND,
  NAME,
  NEW_TAB,
  PAGES_COMMAND,
  PROMPT_HOST,
  SECTION_ORDER,
  STACK,
  type Content,
  type EducationItem,
  // HIDDEN(work): type WorkEntry,
} from './content';
import { ARTEM_IMAGE } from './artem';
import { avatarUrl, formatStars, languageColor, repoUrl, type LanguageGroup, type Repo } from './github';
import { LANGUAGES, type Language } from './i18n';
import type { PresenceView } from './lanyard';
import { barWidth, formatDuration, type LanguageShare, type WakaTimeStats } from './wakatime';

export type RenderOptions = {
  language: Language;
  presence: PresenceView;
  wakatime: WakaTimeData;
};

export type WakaTimeData =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; stats: WakaTimeStats };

const LABEL_WIDTH = 10;
const WAKATIME_BODY_ID = 'wakatime-body';
const HOME_PATH = '/';

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function muted(text: string): string {
  return `<span class="muted">${text}</span>`;
}

function command(text: string): string {
  return `<div data-reveal><span class="prompt">$</span> ${escapeHtml(text)}</div>`;
}

function renderNav(content: Content, language: Language, host: string, links: string): string {
  const buttons = LANGUAGES.map(
    (code) =>
      `<button type="button" data-language="${code}" aria-pressed="${code === language}">${code}</button>`,
  ).join('<span aria-hidden="true">•</span>');

  return `
    <nav class="nav" aria-label="${content.navLabel}">
      <span class="nav-host">${host}</span>${links}
      <span class="lang" role="group" aria-label="${content.languageLabel}">${buttons}</span>
    </nav>`;
}

function renderSectionLinks(content: Content): string {
  return SECTION_ORDER.map((key) => {
    const { id } = content.sections[key];
    return `<a href="#${id}">./${id}</a>`;
  }).join('');
}

function renderHero(presence: PresenceView): string {
  return `
    <section class="section">
      <div data-reveal><span class="prompt">$</span> ${HERO_COMMAND}</div>
      <h1 class="name" data-reveal>${NAME}</h1>
      <p class="subtitle"><span id="typed-subtitle"></span><span class="cursor" aria-hidden="true"></span></p>
      ${renderPresence(presence)}
    </section>`;
}

function renderArtem(): string {
  return `
    <section class="section split-pane">
      ${command(ARTEM_COMMAND)}
      <div class="artem" data-reveal>
        <pre class="artem-ascii" aria-hidden="true"></pre>
        <img class="artem-photo" src="${ARTEM_IMAGE}" alt="${NAME}" width="960" height="960" />
      </div>
    </section>`;
}

function renderPresence({ status, text }: PresenceView): string {
  return `<div class="presence" id="presence" data-status="${status}"><span class="presence-dot"></span><span id="presence-text">${escapeHtml(text)}</span></div>`;
}

export function updatePresence({ status, text }: PresenceView): void {
  const root = document.querySelector<HTMLElement>('#presence');
  const label = document.querySelector<HTMLElement>('#presence-text');
  if (root && label) {
    root.dataset.status = status;
    label.textContent = text;
  }
}

function renderTags(tags: readonly string[], link?: EducationItem['link']): string {
  const items = tags.map(escapeHtml);
  if (link) {
    items.push(`<a href="${link.href}" ${NEW_TAB}>${escapeHtml(link.label)}</a>`);
  }
  return items.length > 0 ? `<div class="tags">${items.join(' · ')}</div>` : '';
}

function renderAbout(content: Content): string {
  const { id, command: text } = content.sections.about;
  const paragraphs = content.about.map((paragraph) => `<p data-reveal>${escapeHtml(paragraph)}</p>`);
  return `
    <section id="${id}" class="section">
      ${command(text)}
      ${paragraphs.join('')}
    </section>`;
}

function renderStack(content: Content): string {
  const { id, command: text } = content.sections.stack;
  const items = STACK.map((item) => `<span>${item}</span>`).join('');
  return `
    <section id="${id}" class="section">
      ${command(text)}
      <div class="stack" data-reveal>${items}</div>
    </section>`;
}

// HIDDEN(work): function renderWorkEntry(entry: WorkEntry): string {
  // HIDDEN(work): const place = entry.place ? ` ${muted(`· ${escapeHtml(entry.place)}`)}` : '';
  // HIDDEN(work): return `
      // HIDDEN(work): <article class="entry" data-reveal>
        // HIDDEN(work): <div><span class="date">${escapeHtml(entry.dates)}</span>${place}</div>
        // HIDDEN(work): <div class="role">${escapeHtml(entry.role)} <span class="muted">@ ${escapeHtml(entry.company)}</span></div>
        // HIDDEN(work): <p class="summary">${escapeHtml(entry.summary)}</p>
        // HIDDEN(work): ${renderTags(entry.tags)}
      // HIDDEN(work): </article>`;
// HIDDEN(work): }

// HIDDEN(work): function renderWork(content: Content): string {
  // HIDDEN(work): const { id, command: text } = content.sections.work;
  // HIDDEN(work): return `
    // HIDDEN(work): <section id="${id}" class="section section-work">
      // HIDDEN(work): ${command(text)}
      // HIDDEN(work): <div class="entries">${content.work.map(renderWorkEntry).join('')}
      // HIDDEN(work): </div>
    // HIDDEN(work): </section>`;
// HIDDEN(work): }

function renderWakaTimeRow(language: LanguageShare, content: Content): string {
  const { seconds, percent, name } = language;
  return `<div class="waka-row"><span class="waka-name">${escapeHtml(name)}</span><span class="waka-bar"><span style="width: ${barWidth(percent)}%"></span></span><span class="waka-percent">${percent.toFixed(1)}%</span><span class="waka-time">${escapeHtml(formatDuration(seconds, content.wakatime.units))}</span></div>`;
}

export function renderWakaTimeBody(content: Content, data: WakaTimeData): string {
  const { lastWeek, allTime, since, units, loading, error } = content.wakatime;
  if (data.kind === 'loading') {
    return `<div class="muted">${escapeHtml(loading)}</div>`;
  }
  if (data.kind === 'error') {
    return `<div class="error" role="alert">${escapeHtml(error)}</div>`;
  }

  const { stats } = data;
  const rows = stats.lastWeek.languages.map((language) => renderWakaTimeRow(language, content)).join('');
  return `<div>${muted(escapeHtml(lastWeek))} ${escapeHtml(formatDuration(stats.lastWeek.totalSeconds, units))}</div>${rows}<div>${muted(escapeHtml(allTime))} ${escapeHtml(formatDuration(stats.allTime.totalSeconds, units))} ${muted(`(${escapeHtml(since)} ${escapeHtml(stats.allTime.start)})`)}</div>`;
}

export function renderWakaTime(content: Content, data: WakaTimeData): string {
  const { id, command: text } = content.sections.wakatime;
  return `
    <section id="${id}" class="section">
      ${command(text)}
      <div id="${WAKATIME_BODY_ID}" class="wakatime" data-reveal>${renderWakaTimeBody(content, data)}</div>
    </section>`;
}

export function updateWakaTime(content: Content, data: WakaTimeData): void {
  const body = document.querySelector<HTMLElement>(`#${WAKATIME_BODY_ID}`);
  if (body) {
    body.innerHTML = renderWakaTimeBody(content, data);
  }
}

function renderEducationItem(item: EducationItem, index: number, count: number): string {
  const branch = index === count - 1 ? '└─' : '├─';
  const subtitle = item.subtitle ? ` ${muted(item.subtitle)}` : '';
  return `
      <div class="entry tree-item" data-reveal>
        <div>${muted(branch)} <span class="date">${escapeHtml(item.years)}</span> ${escapeHtml(item.title)}${subtitle}</div>
        <p class="summary">${item.text}</p>
        ${renderTags(item.tags ?? [], item.link)}
      </div>`;
}

function renderEducation(content: Content): string {
  const { id, command: text } = content.sections.education;
  const { years, course, school, items } = content.education;
  return `
    <section id="${id}" class="section">
      ${command(text)}
      <div data-reveal><span class="date">${years}</span> ${escapeHtml(course)}</div>
      <div class="muted" data-reveal>${escapeHtml(school)}</div>
      <div class="tree">${items.map((item, index) => renderEducationItem(item, index, items.length)).join('')}
      </div>
    </section>`;
}

function renderContact(content: Content): string {
  const { id, command: text } = content.sections.contact;
  const rows = CONTACT_ROWS.map(
    ({ label, href, text: value }) =>
      `<div>${label.padEnd(LABEL_WIDTH)}<a href="${href}" ${NEW_TAB}>${value}</a></div>`,
  ).join('');
  return `
    <section id="${id}" class="section">
      ${command(text)}
      <div class="contact" data-reveal>${rows}</div>
    </section>`;
}

// The site's other pages, listed like `ls` output.
function renderPages(content: Content): string {
  const pages = [{ name: AWESOME_DIR, title: content.awesome.title }];
  const rows = pages
    .map(
      ({ name, title }) =>
        `<div><a href="/${name}">${name}</a>${' '.repeat(Math.max(1, LABEL_WIDTH - name.length))}- ${escapeHtml(title)}</div>`,
    )
    .join('');
  return `
    <section class="section">
      ${command(PAGES_COMMAND)}
      <div class="contact" data-reveal>${rows}</div>
      <div class="final-prompt" data-reveal><span class="prompt">$</span> <span class="cursor" aria-hidden="true"></span></div>
    </section>`;
}

export function renderPage(content: Content, options: RenderOptions): string {
  return `
  <div class="page">
    ${renderNav(content, options.language, PROMPT_HOST, renderSectionLinks(content))}
    <div class="split">
      ${renderHero(options.presence)}
      ${renderArtem()}
    </div>
    ${renderAbout(content)}
    ${renderStack(content)}
    ${renderWakaTime(content, options.wakatime)}
    ${/* HIDDEN(work): renderWork(content) */ ''}
    ${renderEducation(content)}
    ${renderContact(content)}
    ${renderPages(content)}
  </div>`;
}

export function formatCdError(path: string, reason: string): string {
  return `bash: cd: ${path}: ${reason}`;
}

export function renderNotFound(content: Content, path: string): string {
  const { error, home } = content.notFound;
  return `
  <div class="page">
    <nav class="nav" aria-label="${content.navLabel}">
      <span class="nav-host">${PROMPT_HOST}</span>
    </nav>
    <section class="section">
      <div><span class="prompt">$</span> cd ${escapeHtml(path)}</div>
      <div class="error" role="alert">${escapeHtml(formatCdError(path, error))}</div>
      <div><span class="prompt">$</span> cd ~ <a href="${HOME_PATH}">${muted('#')} ${escapeHtml(home)}</a></div>
      <div class="final-prompt"><span class="prompt">$</span> <span class="cursor" aria-hidden="true"></span></div>
    </section>
  </div>`;
}

export type AwesomeData =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; mine: readonly Repo[]; starred: readonly LanguageGroup[] };

function renderRepo(repo: Repo, content: Content): string {
  const description = repo.description ? `<p>${escapeHtml(repo.description)}</p>` : '';
  const color = repo.language ? languageColor(repo.language) : undefined;
  const style = color ? ` style="--language-color: ${color}"` : '';
  const language = repo.language
    ? ` <span class="card-language"${style}>• ${escapeHtml(repo.language)}</span>`
    : '';
  return `
        <article class="card" data-reveal>
          <div class="card-head">
            <img class="card-img" src="${avatarUrl(repo)}" alt="" width="40" height="40" loading="lazy" />
            <div>
              <div class="card-title">${escapeHtml(repo.name)} <span class="stars">• ★ ${formatStars(repo.stars)}</span>${language}</div>
              <div class="card-owner">${escapeHtml(repo.owner)}</div>
            </div>
          </div>
          <a class="card-link" href="${repoUrl(repo)}" ${NEW_TAB}>${escapeHtml(content.awesome.viewOnGithub)}</a>
          ${description}
          ${renderTags(repo.topics)}
        </article>`;
}

function renderRepoSection(text: string, repos: readonly Repo[], content: Content): string {
  return `
    <section class="section">
      ${command(text)}
      <div class="cards">${repos.map((repo) => renderRepo(repo, content)).join('')}
      </div>
    </section>`;
}

function renderAwesomeData(content: Content, data: AwesomeData): string {
  const { mineCommand, starredDir, otherLanguage, loading, error } = content.awesome;
  if (data.kind === 'loading') {
    return `<div class="muted">${escapeHtml(loading)}</div>`;
  }
  if (data.kind === 'error') {
    return `<div class="error" role="alert">${escapeHtml(error)}</div>`;
  }

  const starred = data.starred.map(({ language, repos }) =>
    renderRepoSection(`ls ${starredDir}/${language ?? otherLanguage}/`, repos, content),
  );
  return renderRepoSection(mineCommand, data.mine, content) + starred.join('');
}

export function renderAwesome(content: Content, language: Language, data: AwesomeData): string {
  const { title, command: text, intro, home } = content.awesome;
  const homeLink = `<a href="${HOME_PATH}">${escapeHtml(home)}</a>`;
  return `
  <div class="page">
    ${renderNav(content, language, `${PROMPT_HOST}/${AWESOME_DIR}`, homeLink)}
    <section class="section">
      ${command(text)}
      <h1 class="name" data-reveal>${escapeHtml(title)}</h1>
      <p class="subtitle" data-reveal>${escapeHtml(intro)}</p>
    </section>
    ${renderAwesomeData(content, data)}
  </div>`;
}
