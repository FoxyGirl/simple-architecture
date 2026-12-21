# Simple Architecture

**ScreenScout** — a React single-page app for browsing TV shows: search,
filter by genre, paginate results and view show details. It doubles as a
reference implementation of the "Simple Architecture" pattern (a
View/Presenter/Task/Entity flavor of VIPER) documented in `docs/`.

Features:

- Debounced TV show search (proxied through the backend), genre filtering,
  pagination and show details
- Favorites per signed-in email — optimistic toggles and a paginated list
- Email-only sign-in with a session cookie and an AccountBar
- An admin panel for live feature flags, pushed to every client over SSE
- Analytics: every meaningful user action is tracked into the backend and
  rendered on a guarded master-detail viewer page

Built with:

- [React 19](https://react.dev/) + [TypeScript 6](https://www.typescriptlang.org/) (`strict`)
- [Vite 7](https://vite.dev/)
- [React Router 7](https://reactrouter.com/)
- [Redux Toolkit](https://redux-toolkit.js.org/) + react-redux — the store is
  the single source of truth
- [Express 5](https://expressjs.com/) backend (TypeScript ESM, run with tsx)
- [lucide-react](https://lucide.dev/) icons, [clsx](https://github.com/lukeed/clsx),
  [sonner](https://sonner.emilkowal.ski/) toasts
- [Vitest](https://vitest.dev/) + [supertest](https://github.com/ladjs/supertest)
  (unit/integration) and [Playwright](https://playwright.dev/) (E2E)
- [ESLint 9](https://eslint.org/) (flat config) + [Prettier](https://prettier.io/)
- [husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/lint-staged/lint-staged)
  pre-commit hooks
- A [pen.dev](https://pen.dev/) design canvas (`design/ScreenScout-design.pen`)
  as the visual source of truth

## Scripts

| Command                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the frontend dev server (port 5173)        |
| `npm run server`       | Start the backend Express process (port 3001)    |
| `npm run build`        | Typecheck, then build into `web/dist/`           |
| `npm run preview`      | Serve the production build                       |
| `npm run typecheck`    | Typecheck both workspaces (no emit)              |
| `npm run css-types`    | Regenerate CSS Module type files                 |
| `npm run test:unit`    | Fast: Vitest tests hit by uncommitted changes    |
| `npm run test:all`     | Full Vitest suites of both workspaces            |
| `npm run test:e2e`     | Playwright E2E (boots stub + backend + frontend) |
| `npm run lint`         | Check with ESLint                                |
| `npm run lint:fix`     | Auto-fix ESLint issues                           |
| `npm run format`       | Format files with Prettier                       |
| `npm run format:check` | Check formatting with Prettier                   |
| `npm run prepare`      | Install husky git hooks (on install)             |

## Running the app

The app runs as two processes — start both in separate terminals (Node
20.19+ required by Vite 7; the repo is developed on Node 24 / npm 11):

| Terminal 1         | Terminal 2                       |
| ------------------ | -------------------------------- |
| `npm run server`   | `npm run dev`                    |
| Express on `:3001` | Vite on `:5173`, open in browser |

The frontend only calls its own origin under `/api/...`; the Vite dev
server proxies `/api` to the backend (see `server.proxy` in
`web/vite.config.ts`). The backend owns the TVmaze interaction and serves
everything else from plain in-memory storage (a server restart clears
favorites, flags, sessions and analytics):

| Area          | Endpoints                                                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Search        | `GET /api/search` (5-minute TVmaze cache, genre filtering, pagination), `GET /api/search/genres`                       |
| Favorites     | `POST`/`DELETE /api/favorites/:id`, `GET /api/favorites/count`, paginated `GET /api/favorites`                         |
| Auth          | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` (email-only session cookie)                        |
| Feature flags | `GET`/`POST /api/feature-flags`, `PATCH`/`DELETE /api/feature-flags/:name`, SSE stream `GET /api/feature-flags/events` |
| Analytics     | public batch ingest `POST /api/analytics/events`, viewer reads `GET /api/analytics/users[/:id/events]`                 |

With `npm run server` stopped, searches show the app's error panel and
recover via "Retry request" once it is up again.

## Routes and access rules

| Route          | Page      | Access                                                                                                                  |
| -------------- | --------- | ----------------------------------------------------------------------------------------------------------------------- |
| `/`            | Home      | everyone (guests browse and search; favorites need sign-in)                                                             |
| `/favorites`   | Favorites | signed-in users                                                                                                         |
| `/login`       | Sign in   | signed-out visitors (deep links return here after sign-in)                                                              |
| `/admin-panel` | Admin     | signed-in users see and toggle the flags; creating/deleting requires the `ADMIN_EMAILS` env allowlist (comma-separated) |
| `/analytics`   | Analytics | signed-in emails containing `admin` (any case) — the backend re-enforces it                                             |

## Analytics

Two layers keep tracking app-agnostic and fire-and-forget (a failing
transport never changes UI behavior):

- `web/src/libs/analytics` — a write-only transport lib: a bounded event
  queue, threshold/interval batch flushes to `POST /api/analytics/events`
  and a `pagehide` flush through the api lib's `sendBeaconJson`. Both
  transports are injected at boot through `configureAnalytics`, so the lib
  itself never touches the network; errors are swallowed.
- `web/src/libs/analytics/adapters/` — the project adapter: the event-name
  catalog (the single source of every event name), the localStorage visitor
  id and typed helpers that stamp attribution **at track time**. The session
  email arrives through the `getSessionEmail` reader injected at boot, so
  signed-in events carry the email, signed-out events the visitor id — and
  events queued before sign-in and flushed after it stay anonymous.

The `/analytics` viewer page (identity list with an Anonymous group plus a
day-grouped, human-readable Timeline) reads the collected events back
through the regular Task/Entity/Presenter flow.

## TypeScript

`web/tsconfig.json` is a solution file that references two projects:

- `web/tsconfig.app.json` — the application code in `web/src/` (incl. tests)
- `web/tsconfig.node.json` — the Vite and Vitest configs

`server/tsconfig.json` is a single project covering the backend workspace
under the same strict rules.

The compiler runs in `strict` mode with `noUncheckedIndexedAccess`,
`verbatimModuleSyntax` and `erasableSyntaxOnly`. Types live in a `types.ts`
file next to the code that owns them.

Import specifiers carry no file extension. `~` aliases the frontend
`web/src/` root and `@server` aliases the `server/` root:

```ts
import type { Show } from '~/types/show';
import { useFavoriteToggle } from '~/hooks/useFavoriteToggle';
import { formatYear } from '~/utils/show-format/formatYear';
import { getCachedShows } from '@server/cache';
```

### CSS Module types

`vite/client` types `*.module.css` as an index signature, which widens a class
lookup to `string | undefined` and breaks the `clsx` object form. Each CSS
Module therefore gets a generated `<Component>.module.css.d.ts` that gives
every class a literal type:

```jsx
className={clsx(styles.chip, { [styles.chipActive]: isActive })}
```

Run `npm run css-types` after editing a CSS file — `npm run typecheck` and
`npm run build` regenerate the declarations first, and the dev server
regenerates them on every CSS change. As a bonus, a typo in a class name
becomes a compile error.

## Git hooks

[husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/lint-staged/lint-staged) run
on every commit, against **staged files only**:

| Staged file type                                                  | Tasks                              |
| ----------------------------------------------------------------- | ---------------------------------- |
| `*.js`, `*.jsx`, `*.mjs`, `*.cjs`, `*.ts`, `*.tsx`                | `eslint --fix`, `prettier --write` |
| `*.json`, `*.jsonc`, `*.css`, `*.md`, `*.html`, `*.yml`, `*.yaml` | `prettier --write`                 |

`package-lock.json` is excluded. Fixable problems are repaired
automatically and the commit continues; unfixable errors (e.g. `no-undef`)
**abort the commit**. Husky installs itself via the `prepare` script, so
`npm install` wires up the hooks automatically.

## Structure

The repository is an npm-workspaces monorepo with a shared tooling root:

```
web/            # frontend workspace: the Vite + React app
  src/
    App/        # composition root: Layout (AccountBar), Routes (guards), ServerMessageListener
    features/   # cross-cutting features (notification: notify API + Toaster outlet)
    libs/       # app-agnostic libs (api, analytics, featureFlags, keyboardManager, breakpointManager)
    modules/    # domain modules: shows, auth, admin, tickets (routes/, components/, hooks/, tasks/; flows/ for multi-screen scenarios)
    store/      # Redux store + slices (shows, favorites, session, featureFlags, analytics, ticketPurchase)
    styles/     # design tokens (tokens.css)
    ui-kit/     # presentational primitives
    utils/
  scripts/      # CSS Module type declaration generator

server/         # backend workspace: the Express API
  auth/         # session parsing + guards (requireSession, requireAdmin, requireAnalyticsViewer)
  cache/        # 5-minute TVmaze response cache
  pagination/   # shared pagination helpers
  routes/       # one folder per route area (search, favorites, auth, feature-flags, analytics)
  tvmaze/       # TVmaze client
  tests/        # app-level supertest suites

e2e/            # Playwright specs + the local TVmaze stub
design/         # pen.dev canvas — the visual source of truth
docs/           # architecture, component organization, conventions, libs rules
```

ESLint, Prettier and husky/lint-staged stay at the repo root; the root scripts
forward to the workspaces (`npm run dev` -> `web`, `npm run server` ->
`server`).

## Testing

- `npm run test:unit` is the default fast check: it runs only the Vitest
  suites affected by uncommitted changes, in both workspaces. `npm run test:all`
  runs the full unit/integration suite (`npm run test` is an alias);
  `npm run test:changed` narrows the run to the files passed after `--` (for
  example `npm run test:changed -w web -- src/foo.ts`). In `web/` the suites
  use happy-dom with Testing Library, in `server/` supertest drives the
  exported Express app (no port is bound). Each folder keeps its suite in a
  colocated `tests/` subfolder.
- `npm run test:e2e` runs the Playwright suite in `e2e/`;
  `npm run test:e2e:changed` runs only the specs changed since `HEAD`. The
  config boots
  three servers first: the local TVmaze stub on port 3002, the backend with
  `TVMAZE_BASE_URL=http://localhost:3002` (so it talks to the stub instead of
  the real API) and the frontend dev server. The stub counts upstream hits
  per query (`GET /__hits`) so cache behavior is assertable, and one-shot
  failures can be armed per query with `POST /__fail-next?q=` for
  deterministic error flows.
- First-time setup: `npx playwright install chromium` downloads the browser
  binary (Playwright does not install it via npm).

## Styling

Styles use **CSS Modules** — one `Component.module.css` per component, imported
as the default export:

```tsx
import styles from './HomePage.module.css';

<section className={styles.hero}>…</section>;
```

Only `web/src/App/App.css` (reset) and `web/src/styles/tokens.css` (design
tokens as `:root` custom properties) are global. Always style with tokens — never
hard-code a colour, radius, spacing value or shadow:

```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: var(--space-md);
  box-shadow: var(--shadow-card);
}
```

The tokens mirror the `Design System` frame of the pen.dev canvas
(`design/ScreenScout-design.pen`); new screens are designed there first.

## Documentation

The docs are the source of truth for implementation decisions:

- [docs/architecture.md](docs/architecture.md) — the View/Presenter/Task/
  Entity/Router rules and the contracts between the parts
- [docs/app-structure.md](docs/app-structure.md) — the App shell, domain
  modules, multi-screen flows, cross-cutting features and the shared libs
- [docs/component-organization.md](docs/component-organization.md) — directory
  structure, ownership and reuse rules
- [docs/coding-conventions.md](docs/coding-conventions.md) — styling, design
  tokens, naming and the 120-line file limit
- [docs/libs.md](docs/libs.md) — rules for the app-agnostic libraries in
  `web/src/libs/`
- [AGENTS.md](AGENTS.md) — repo guidance for AI agents (and humans)
