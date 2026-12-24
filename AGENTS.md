# AGENTS.md

Guidance for AI agents (and humans) working in this repository.

## Project

**ScreenScout** — a React single-page app for browsing TV shows: search, filter by
genre, paginate results, and view show details.

The repository is an npm-workspaces monorepo with two packages: `web/`
(the React frontend) and `server/` (an Express backend serving the
`/api/search` endpoint — TVmaze proxying with a 5-minute cache, genre
filtering and pagination — the query-scoped `/api/search/genres` genre
list, the favorites endpoints under `/api/favorites`: add, remove, count
and a paginated list, plus the analytics endpoints under
`/api/analytics`: the public batch ingest `POST /events`, the viewer
reads `GET /users` and `GET /users/:id/events`, and the aggregated ticket
funnel `GET /funnel` behind the session + email-contains-`admin` guard —
all served from plain in-memory storage and never from TVmaze). Shared
tooling (ESLint, Prettier, husky) lives at the root; root scripts forward
to the workspaces.

Every meaningful user action is tracked into the backend analytics
storage — the write-only `web/src/libs/analytics` transport and its
project adapter (`adapters/`: event catalog, visitor id, attribution
stamped at track time) — and is viewable on the `/analytics` page and the
`/analytics/tickets` ticket-funnel page, visible only to signed-in emails
containing `admin` (any case); the funnel page also follows the
buy-ticket flag.

Stack:

| Concern   | Choice                                                                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Build     | Vite 7                                                                                                                                                                                                 |
| UI        | React 19                                                                                                                                                                                               |
| Compiler  | React Compiler (`babel-plugin-react-compiler`) — disabled (`reactCompilerEnabled = false` in `web/vite.config.ts`); manual memoization per `rules/react-memoization.md`                                |
| Language  | TypeScript 6 (`strict`, `noUncheckedIndexedAccess`)                                                                                                                                                    |
| Routing   | React Router 7 (`react-router-dom`)                                                                                                                                                                    |
| State     | Redux Toolkit + react-redux (store and Entity in `web/src/store/`; the store is the single source of truth)                                                                                            |
| Icons     | lucide-react                                                                                                                                                                                           |
| Classes   | clsx                                                                                                                                                                                                   |
| Toasts    | sonner — `notify` API in `web/src/features/notification/`, outlet in `features/notification/components/Toaster`                                                                                        |
| API       | Express backend (`server/`): TVmaze search + favorites + analytics; browser calls `/api` only                                                                                                          |
| Analytics | `web/src/libs/analytics` write-only transport (queue/batching) + project adapter (catalog, visitor id, attribution); `/analytics` viewer and `/analytics/tickets` funnel for emails containing `admin` |
| Backend   | Express 5 (`server/`, TypeScript ESM run with tsx, port 3001)                                                                                                                                          |
| Tests     | Vitest (both workspaces), supertest, Playwright (E2E)                                                                                                                                                  |
| Lint      | ESLint 9 (flat config) + typescript-eslint + `eslint-config-prettier`                                                                                                                                  |
| Format    | Prettier 3                                                                                                                                                                                             |
| Hooks     | husky 9 + lint-staged 17 (pre-commit)                                                                                                                                                                  |
| Design    | pen.dev canvas — `design/ScreenScout-design.pen`                                                                                                                                                       |

Node 24 / npm 11. Vite 7 requires Node 20.19+ or 22.12+.

## Commands

```bash
npm install          # installs deps and wires up husky via the "prepare" script
npm run dev          # frontend dev server on http://localhost:5173 (web workspace)
npm run server       # backend Express process on http://localhost:3001 (server workspace)
npm run build        # tsc -b && vite build -> web/dist/
npm run preview      # serve the production build
npm run typecheck    # tsc, no emit, in both workspaces (fails on type errors)
npm run css-types    # regenerate the CSS Module type declarations
npm run test:unit    # DEFAULT fast check: tests affected by uncommitted changes (both workspaces)
npm run test:all     # full Vitest suites of both workspaces (unit/integration)
npm run test:changed # tests importing the given files: npm run test:changed -w web -- src/foo.ts
npm run test         # alias of test:all
npm run test:e2e     # Playwright E2E (slow; boots stub + backend + frontend servers)
npm run test:e2e:changed # Playwright E2E limited to specs changed since HEAD
npm run lint         # eslint .            (fails on errors)
npm run lint:fix     # eslint . --fix
npm run format       # prettier --write .  (rewrites every file)
npm run format:check # prettier --check .  (read-only)
```

Default workflow: run `npm run test:unit` while iterating — it runs only the
Vitest suites affected by uncommitted changes. Run `npm run test:all` before
finishing a task. E2E is slow and browser-based: run `npm run test:e2e` only
when the change touches browser flows or the user explicitly asks.

In `web/` tests live in a `tests/` folder inside the component folder they
cover (e.g. `web/src/modules/shows/routes/HomePage/tests/`, happy-dom + Testing Library); the
backend follows the same rule — app-level suites live in `server/tests/`
(supertest against the exported Express app) and each backend folder keeps the
suite for its own code in `<folder>/tests/` (e.g.
`server/routes/search/tests/`). E2E specs and the local TVmaze stub (fixture-backed `search/shows`
with a per-query hit counter, `GET /__hits`) live in `e2e/`; the backend
reads its upstream base URL from `TVMAZE_BASE_URL` (default
`https://api.tvmaze.com`), which is how E2E points it at the stub. Playwright
does not download browsers via npm — run `npx playwright install chromium`
once on a fresh machine. Write tests before implementing a phase (red ->
green); all later phases of the caching feature rely on this harness.

## Testing and Verification Rules (Vitest + Playwright)

### 1. Test Execution Commands (Strict Priority)

- **NEVER** run `npm run test:all` or the full `npm run test:e2e` suite during the development cycle unless explicitly requested by the user.
- For E2E verification, use only targeted test execution by modified file or tag:
  `npx playwright test e2e/<filename>.spec.ts` or `npm run test:e2e:changed`.

### 2. Limits on Generating New Tests

- **DO NOT** write tests for trivial markup, CSS classes, static rendering without logic, or prop passing.
- Unit tests (Vitest): cover only business logic, utilities, custom hooks, validation, and state branching. Write a maximum of **3–5 focused test cases per module**.
- E2E tests (Playwright): write tests **ONLY** for critical end-to-end user flows (authentication, form submission, payments, navigation). Do not duplicate functionality already covered by Vitest.
- Combine sequential steps of the same user scenario into a single `test(...)` instead of creating dozens of small tests that repeatedly reopen the page.

## Project Documentation

Project documentation defines the mandatory rules and conventions
for implementing and modifying the application.

**Before making any changes, you MUST read and follow all relevant
documentation.**

- [Architecture](docs/architecture.md) — application architecture,
  VIPER pattern, component responsibilities, and data flow.
- [App Structure](docs/app-structure.md) — the App shell composition root,
  domain modules, multi-screen flows, cross-cutting features, and the
  shared libs.
- [Component Organization](docs/component-organization.md) —
  component directory structure, ownership, reuse rules.
- [Coding Conventions](docs/coding-conventions.md) —
  styling, design tokens, fonts, naming conventions, and implementation rules.
- [Shared Libraries](docs/libs.md) —
  rules for creating and organizing the app-agnostic libraries in
  `web/src/libs/`: core/adapters split, public barrel, configuration seam,
  dependency direction, and testing.

### Compliance Rules

- Treat the documentation as the source of truth for implementation decisions.
- Do not introduce patterns, structures, or conventions that contradict
  the documented rules.
- When modifying existing code, preserve consistency with the documented
  architecture and conventions.
- If a requirement is unclear, documentation is incomplete, or a proposed
  change conflicts with existing rules, ask for clarification before proceeding.
- Do not silently deviate from documented rules, even if an alternative
  implementation seems more convenient.

## React Memoization

When working with React components and hooks, follow
the rules defined in `rules/react-memoization.md`.

The React Compiler is currently **disabled** (`reactCompilerEnabled = false` in
`web/vite.config.ts`), so follow the "React Compiler Disabled" rules from
`rules/react-memoization.md`: wrap eligible components in `React.memo`, and use
`useCallback`/`useMemo` only where that document requires them. If the compiler
is enabled again, remove the manual memoization that becomes redundant.

## Derived state

When deriving UI-state flags in presenters, follow `rules/derived-state.md`:
one condition (or one named utility call) per derived value, the loading/error
interpretation through `~/utils/request-state`, and domain utilities
(`getIs…` / `getHas…`) in the owning component's `logic/utils/`.

## Design system workflow

`design/ScreenScout-design.pen` is a **pen.dev canvas** and the source of truth
for the visual design.

- **Never edit the `.pen` file directly** — it is encrypted. Use the pen.dev
  MCP tools (`execute`, `save`, `get_app_state`, `read_skill`) to change it.
- The canvas holds design tokens as variables and documents them in the
  `Design System` frame (`CSS VARIABLES` section). It mirrors
  `web/src/styles/tokens.css`.
- When you add or change a token, update **both** the canvas variable and
  `web/src/styles/tokens.css`, and keep the names and values identical. The
  canvas section is the human-readable reference; the CSS file is what the app
  reads.
- Read `pen.dev` skill docs (`read_skill`) before non-trivial canvas edits:
  `pen-schema.md`, `execute.md`, `design-system.md`, `code-website.md`.
- Keep the canvas document root clean: only screens, reusable component frames
  and browser nodes at the top level. Components on top, screens below.

## Git workflow

- **NEVER create a commit.** The user makes every commit themselves.
  Agents MUST NOT run `git commit` (or `git commit --amend`, `git rebase`,
  `git merge`, `git cherry-pick`, `git add`) unless the user explicitly asks for it in
  that same request. Leave the work staged or unstaged for them to commit.
- `dev` is the integration branch; `master` is the default branch on `origin`.
- Branch for work: `feat/<short-slug>` (e.g. `feat/base-Home-page`), `fix/…`,
  `chore/…`. Branch from `dev`, open a PR into `dev`; `dev` merges into
  `master`.
- Conventional Commits: `feat:`, `fix:`, `chore:`, `init:`, `refactor:`, `docs:`.
  Keep the subject short and imperative.
- The pre-commit hook runs `lint-staged` against **staged files only**:
  - `*.{js,jsx,ts,tsx}` → `eslint --fix` + `prettier --write`
  - `*.{json,jsonc,css,md,html,yml,yaml}` → `prettier --write`
  - `package-lock.json` is excluded
- If husky is not installed (fresh clone, hooks skipped), run `npm run prepare`.

Fixable problems are repaired and the commit continues; unfixable errors
(e.g. `no-undef`) abort the commit.

## TypeScript

- The app is written in TypeScript. In `web/`, `tsconfig.json` is a solution
  file that references `web/tsconfig.app.json` (the app + its tests) and
  `web/tsconfig.node.json` (the Vite and Vitest configs). `server/` has
  its own `server/tsconfig.json` with the same strict rules and the
  `bundler` module resolution, so extensionless specifiers work there too.
- The compiler runs in `strict` mode with `noUncheckedIndexedAccess`,
  `verbatimModuleSyntax` and `erasableSyntaxOnly`.
- Types live in a `types.ts` file next to the code that owns them —
  `web/src/types.ts` for the app-wide TVmaze and backend response shapes, a
  page's `types.ts` for the types shared inside that page.
- Object shapes are declared as `type` aliases, never as `interface`.
- Every CSS Module has a generated `<Component>.module.css.d.ts` giving each
  class a literal type — that is what makes
  `clsx(base, { [styles.modifier]: condition })` compile, and it turns a
  class-name typo into a compile error. The dev server regenerates them on
  every CSS change; `npm run typecheck` and `npm run build` do it before the
  compiler runs. `npm run css-types` runs it on demand.
- Import specifiers carry no file extension. The ESLint import resolver cannot
  map a `.js` specifier onto a `.ts` file.
- Import aliases: `~` is the frontend `web/src/` root and `@server` is the
  `server/` root, so code never writes `../../` climbs. They are declared
  in `eslint.config.js` and in each workspace's config (`web/vite.config.ts`,
  `web/vitest.config.ts`, `web/tsconfig.app.json`; `server/vitest.config.ts`,
  `server/tsconfig.json`); `tsx` honours the server tsconfig mapping at
  runtime.
- Run `npm run typecheck` before committing — `npm run build` runs the same
  check as its first step.

## Gotchas

- Do not commit `node_modules/`, `dist/`, `.vite/` or `*.tsbuildinfo` — all
  gitignored.
- `.vite/` at the repo root is a stray Vite cache. Vite normally caches in
  `node_modules/.vite`; the root folder only appears when Vite runs while no
  `package.json` is visible at the root (e.g. on the `master` branch). It is
  gitignored — delete it, don't commit it.
- `npm run format` rewrites the whole repo, including files you did not touch.
  Prefer `npx prettier --write <files>` for scoped changes.
- Line endings are normalised by `.gitattributes` (`* text=auto eol=lf`): the repo
  stores LF and every platform checks out LF. If you ever see CRLF creep back in,
  check that `.gitattributes` is present and that `core.autocrlf` is not
  overriding it — `git ls-files --eol` shows the index/worktree endings.
- `opencode` permission rules for this repo live in `.opencode.json`
