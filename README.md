# marcopisco.com

Source of [marcopisco.com](https://marcopisco.com), Marco Pisco's personal site: a single terminal-style page in English and European Portuguese.

[![CI](https://github.com/marpisco/marcopisco.com/actions/workflows/ci.yml/badge.svg)](https://github.com/marpisco/marcopisco.com/actions/workflows/ci.yml)
[![License: GPL-3.0](https://img.shields.io/github/license/marpisco/marcopisco.com)](LICENSE)
[![Live site](https://img.shields.io/website?url=https%3A%2F%2Fmarcopisco.com&label=marcopisco.com)](https://marcopisco.com)
[![Cloudflare Pages](https://img.shields.io/badge/hosted%20on-Cloudflare%20Pages-F38020?logo=cloudflarepages&logoColor=white)](https://pages.cloudflare.com)
![GitHub last commit](https://img.shields.io/github/last-commit/marpisco/marcopisco.com)

## Stack

- TypeScript and Vite, with no framework and no runtime dependencies
- Vanilla CSS
- Bun for installs, scripts and tests
- Cloudflare Pages for hosting

## Features

- Terminal-style layout: `whoami`, `cat about.txt`, `ls stack/`, `git log work`, `cat education.md`, `contact --list`
- English and pt-PT. The page follows the browser language, and an `en • pt` switch remembers your choice.
- Text streams in like a dial-up connection as you scroll. With reduced motion turned on, it appears at once.
- Live Discord status through [Lanyard](https://github.com/Phineas/lanyard)
- A terminal-style 404 page built from the same sources

## Development

```bash
bun install
bun run dev         # http://localhost:5173
bun test
bun run typecheck
bun run build       # output in dist/
bun run preview
```

## Make it yours

The site is plain TypeScript and Vite, so a fork only needs your own text.

1. **Fork and run it.** `bun install`, then `bun run dev`.
2. **Your text.** All copy lives in `src/content.ts`, as typed data: `CONTENT.en` and `CONTENT.pt` share one type, so a
   copy change goes in both languages. The same file holds the name, prompt host, stack list, contact rows, and the
   GitHub username used by the projects page. `src/i18n.ts` only chooses the language; it holds no copy. Photos go in
   `public/images/`.
3. **Colours and font.** They come from [`@marpisco/design`](https://github.com/marpisco/design), imported at the top of
   `src/styles.css`. Override tokens such as `--bg`, `--text`, `--accent` or `--font-mono` in a `:root` block in that
   file, after the imports. The design README lists every token. For a whole new look, fork the design package and
   change the dependency line in `package.json`.
4. **Live data (optional).**
   - The WakaTime section reads JSON from a stats API. Its URL is the `WAKATIME_URL` constant in `src/content.ts`:
     point it at your own deployment of [`stats`](https://github.com/marpisco/stats) or leave the section out.
   - The Discord status uses [Lanyard](https://github.com/Phineas/lanyard). The user id is a constant at the top of
     `src/presence.ts`.
5. **Deploy on Cloudflare Pages.** Create a Pages project from your fork with the build command `bun run build`, the
   output directory `dist` and the variable `BUN_VERSION` set to the Bun version in `package.json`. Add your own custom
   domain in the Pages project. Every branch gets a preview URL.
## Deployment

Cloudflare Pages builds the repository on every push. The settings are:

- build command `bun run build`
- output directory `dist`
- `BUN_VERSION=1.3.10`

`main` deploys to production, and every other branch gets a preview URL on `*.marcopiscocom.pages.dev`.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Agents: [CLAUDE.md](CLAUDE.md).

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
