# Coding Conventions

## TypeScript

The app is written in TypeScript. `tsc` runs in `strict` mode, and the
compiler options live in `tsconfig.app.json` (the app) and `tsconfig.node.json`
(the Vite config).

### Where types live

- MUST declare types in a `types.ts` file next to the code that owns them.
  `src/types.ts` holds the app-wide backend and upstream-API response shapes,
  a page's `types.ts` holds the types shared inside that page's directory.
- MUST NOT duplicate a type in several places — import it from its owner.
- Component prop types are declared locally in the component file and are not
  exported; a component file exports the component only.
- MUST declare every object shape as a `type` alias, never as an `interface`:

  ```ts
  export type Item = {
    id: number;
    title: string;
  };
  ```

- Runtime constants stay in the `constants/` folder (`src/constants/`):
  one file per meaning (`routes.ts`, `status.ts`, `featureFlags.ts`, …),
  all re-exported through its `index.ts` barrel, so consumers keep
  importing from `~/constants`. A union derived from a constant
  MUST be derived from the constant, never re-declared by hand:

  ```ts
  export const STATUS = {
    IDLE: 'idle',
    LOADING: 'loading',
    SUCCESS: 'success',
    ERROR: 'error',
  } as const;

  export type SearchStatus = (typeof STATUS)[keyof typeof STATUS];
  ```

### Imports

- MUST use `import type` for type-only imports — `verbatimModuleSyntax` is on
  and the compiler enforces it.
- MUST NOT write file extensions in import specifiers. The bundler resolution
  mode resolves them, and the ESLint import resolver cannot map a `.js`
  specifier onto a `.ts` file:

  ```ts
  import type { Item } from '~/types';
  import { useItemToggle } from '~/hooks/useItemToggle';
  import { STATUS } from './constants';
  ```

### Import order

`perfectionist/sort-imports` enforces the import order, and `eslint --fix`
(also wired into lint-staged) applies it — never sort imports by hand. The
blocks are separated by a blank line and go in this order:

| #   | Block       | What lands there                                                           |
| --- | ----------- | -------------------------------------------------------------------------- |
| 1   | Third-party | Node builtins and installed packages (`react`, `clsx`, `vitest`, …)        |
| 2   | Libraries   | `~/libs/...` — app-agnostic code shared like a third-party package         |
| 3   | Stores      | `~/store`, `**/store/...`                                                  |
| 4   | Hooks       | `**/hooks/...`                                                             |
| 5   | Tasks       | `**/tasks/...`                                                             |
| 6   | Utilities   | `~/utils`, `~/types`, `**/utils/...`, `**/types`                           |
| 7   | Constants   | `~/constants`, `**/constants/...`                                          |
| 8   | Components  | Everything else: `~/App`, `~/features`, `~/modules`, `~/ui-kit`, `@server` |
| 9   | Styles      | `~/styles/...`, `**/*.css`                                                 |

- Within every block absolute imports (`~/...`, `@server/...`) come before
  relative ones (`./...`, `../...`); each of those subgroups is sorted
  alphabetically, and they are not separated by a blank line — a block stays
  a single visual unit.
- The patterns live in `eslint/import-order.js` — extend that file when a new
  folder joins one of the blocks.
- The app entry file MAY disable the rule when a diagnostic import must load
  before `react`/`react-dom` — for example a render tracer that observes every
  render.

### API layer

- `src/libs/api/` owns all server communication — a public `index.ts` barrel
  over a framework-agnostic `core/`: URL building, JSON parsing, error
  normalization, the fire-and-forget beacon send and the ref-counted
  push-message stream. Its public shapes live in the library's `types.ts`.
- The library is app-agnostic and MUST NOT read `import.meta.env`: the app
  composes the base URL, the messages path and the event types once at boot
  in `App.tsx` through a single `configureApi` call. With the default empty
  base URL requests stay same-origin relative; with the default empty
  messages path the push stream stays inert.
- Endpoint-specific request composition — path, HTTP method, body, query
  parameters — belongs to the Task that performs the business operation, not
  to a per-endpoint API module. Tasks import `requestJson` from the
  `~/libs/api` barrel and MUST NOT reach into its files: the request layer
  resolves the URL itself, so a Task passes only the path and, through the
  options, the form-urlencoded `params`.
- Consumers never touch a transport: the push stream is internal to the
  library as well. Components and Tasks receive normalized
  `{ type, data }` messages through `subscribeToServerMessages` and parse
  the payload at their own domain boundary.
- The browser calls only the app's own `/api` endpoints; response and data
  shapes shared across the app live in `src/types.ts`.

### Syntax

- `erasableSyntaxOnly` is on: MUST NOT use `enum` or `namespace`. Use a plain
  object with `as const` and derive the union type from it.
- MUST wrap a conditional body that performs work in braces — never
  `if (condition) call();` on one line. The explicit block keeps the body
  visible and survives the second statement that tends to appear later:

  ```ts
  if (getQueueSize() >= maxQueueSize) {
    flushAnalytics();
  }
  ```

  An early-exit guard MAY stay on one line (`if (event === null) return;`) —
  it ends the flow instead of performing work. The rule applies to new and
  modified code; existing one-liners are not swept.

- MUST narrow `unknown` values explicitly — a caught error is `unknown`:

  ```ts
  const isAbortError = (error: unknown): boolean =>
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'AbortError';
  ```

### CSS Modules

`vite/client` types `*.module.css` as a string index signature, so a class
lookup would widen to `string | undefined` under `noUncheckedIndexedAccess` —
and TypeScript forbids `undefined` as a computed property name, which is what
the `clsx` object form needs.

Every CSS Module therefore has a generated declaration next to it
(`<Component>.module.css.d.ts`) that gives each class a literal type. The
declaration wins over the `vite/client` wildcard, so:

- a class lookup is a literal type, usable as a computed property key;
- a typo in a class name is a compile error.

Run `npm run css-types` after changing a CSS Module. The declarations are also
regenerated automatically:

| When                          | What happens                               |
| ----------------------------- | ------------------------------------------ |
| `npm run dev`                 | on every CSS change, while the server runs |
| `npm run typecheck` / `build` | before the compiler runs                   |

The generated files are committed — do not edit them by hand.

```jsx
className={clsx(styles.chip, { [styles.chipActive]: isActive })}
```

## File Size and Modularity

- Application source files MUST NOT exceed 120 lines of code.
- When a file grows beyond this limit, consider splitting it into smaller modules with clear, cohesive responsibilities.
- Prefer meaningful abstractions that improve readability, reusability, or separation of concerns over code compression.
- Code that qualifies as a utility MUST be extracted into a utility function — it MUST NOT stay inline in a View, Presenter or Task. Code qualifies as a utility when it is a pure computation: a deterministic result derived only from its inputs, with no side effects, no I/O and no React (no JSX, no hooks). The extracted function gets a name that states the intent, so the caller reads **what** it gets instead of **how** — this is the readability gain the rule exists for.
- Extracted utilities MUST be placed per [Component Organization](component-organization.md): exclusive to a component → its `logic/utils/`; shared by several components → the nearest common `utils/`.
- Extract independent React logic into dedicated hooks when it improves code organization.
- MUST NOT introduce unnecessary abstractions, indirection, or additional files solely to meet the line limit.
- Generated UI-kit components and third-party code are exempt from this constraint.

Readability, maintainability, and clear separation of responsibilities MUST take priority over file size and the number of files.

## Styling — CSS Modules + design tokens

**Every component styles itself with a CSS Module.** Vite handles `.module.css`
out of the box — no config needed.

- One `Component.module.css` per component, next to the component file
  (`src/App/Layout/Layout.module.css`,
  `src/modules/<module>/routes/<Page>/<Page>.module.css`).
- Import it as the default export and use it via `className`:

  ```jsx
  import styles from './HomePage.module.css';

  export const HomePage = () => (
    <section className={styles.hero}>
      <h1 className={styles.title}>Home</h1>
    </section>
  );
  ```

- Name classes in **camelCase** (`heroTitle`, not `hero-title`) so they are
  valid JS identifiers; access kebab-case names with `styles['hero-title']`.
- Class names are hashed at build time — never reference a module class from a
  global stylesheet or with a raw string (`className="hero"` will not match).
  Global styles are for element defaults, not for styling components.
- The only non-module CSS files are `src/App/App.css` (global reset,
  imported by `App.tsx`) and `src/styles/tokens.css` (custom properties).
  Both must stay global —
  `:root` variables and element resets cannot be scoped to a module.

### Conditional class names — `clsx`

Use `clsx` to combine class names. Never build them with template strings or
string concatenation:

```jsx
import clsx from 'clsx';

import styles from './ItemCard.module.css';

<div className={clsx(styles.dot, statusClass)} />;
<div
  className={clsx(styles.pageButton, {
    [styles.pageButtonActive]: pageNumber === page,
  })}
/>;
```

- A single static class stays as-is — `className={styles.card}`.
- A conditional class MUST use the object form, where the class name is the
  computed key: `{ [styles.chipActive]: isActive }`.
- A class name that is not a literal CSS Module reference — one held in a
  variable or looked up in a map — is passed as a plain argument:
  `clsx(styles.dot, statusClass)`.
- Conditional and static classes are always passed as separate arguments, in
  base-then-modifier order.

**Always try to use CSS variables** from `src/styles/tokens.css`:

```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: var(--space-md);
  box-shadow: var(--shadow-card);
}
```

- Token groups: colours, typography (`--font-display`, `--font-body`,
  `--weight-*`, `--leading-*`), radius, layout, spacing (`--space-*`),
  elevation, motion (`--duration-*`, `--ease-*`) — whatever the project's
  design system defines in `src/styles/tokens.css`.
- `src/App/App.css` imports `tokens.css` first — keep that import first, CSS
  requires it.

## Fonts

Fonts are self-hosted with the `@fontsource/*` packages: the global
stylesheet imports only the weights the app uses and the bundler ships the
woff2 files, so no third-party font CDN is contacted at runtime. Use
`var(--font-display)` for headings, `var(--font-body)` for everything else
and the code-family token for snippets; the concrete families are design
tokens owned by the project's design system.

## Import aliases

Imports that cross directory boundaries MUST use an alias instead of a deep relative path.

| Alias     | Target               | Example                                                  |
| --------- | -------------------- | -------------------------------------------------------- |
| `~`       | frontend `src/` root | `import { firstMatching } from '~/utils/firstMatching';` |
| `@server` | `server/` root       | `import { getCachedItems } from '@server/cache';`        |

- `~` is the frontend source root, so any file can cross folders
  with `~/...`. `@server` is the backend alias and always resolves to the
  `server/` workspace root, so a route folder such as
  `server/routes/search/` writes `'@server/cache'` and `'@server/types'`
  instead of `'../../cache'` and `'../../types'`.
- Relative imports remain the default for files in the same directory or in a
  directly owned sibling component — and for a colocated `tests/` folder
  importing the private files of the folder it covers (`'../helpers'`).
- The frontend alias `~` is declared in `vite.config.ts` (`resolve.alias`) and
  MUST be mirrored in `vitest.config.ts`, `eslint.config.js` (alias resolver)
  and `tsconfig.app.json` (`compilerOptions.paths`, editor support).
- The backend alias `@server` has no Vite config: it lives in
  `eslint.config.js`, `server/tsconfig.json` (`compilerOptions.paths`) and
  `server/vitest.config.ts` (`resolve.alias`). `tsx` reads the tsconfig
  mapping, so the running backend resolves `@server` too.
- Every configuration that declares an alias MUST be kept in sync when an alias
  is added, renamed or removed.

## Code style

Prettier (`singleQuote`, 80 cols, 2 spaces, semicolons, trailing commas, LF)
and ESLint flat config. Notable ESLint rules:

- `no-unused-vars` is an error, but variables, arguments and caught errors
  prefixed with `_` are ignored. In TypeScript files the rule is
  `@typescript-eslint/no-unused-vars`, with the same ignore patterns.
- `import-x/no-unresolved` is an error — verify import paths.
- `perfectionist/sort-imports` is an error — the import blocks and their order
  are documented under [Import order](#import-order).
- `import-x/named` and `import-x/default` are errors — the imported module
  must actually export what you import. They only work on files the plugin can
  parse, which is why `settings['import-x/extensions']` lists `.ts` and
  `.tsx`; keep that setting in sync when adding a new file type.
- `react/jsx-key` is a warning — every list needs stable keys.
- `react-hooks` recommended rules are errors — keep hook deps honest, and wrap
  callbacks in `useCallback` when they are passed to children or used in effect
  dependencies.
- `react-refresh/only-export-components` warns if a component file exports
  non-component values (constants are allowed).
- `no-nested-ternary` is an error — pick a value through the `firstMatching`
  helper (`~/utils/firstMatching`) instead of chaining ternaries:
  `firstMatching([[isError, () => 'Try again'], [isLoading, () => 'Loading']])`.
- `max-lines` warns when a code file grows past 120 lines — split it into
  smaller modules. Every line counts, blank lines and comments included. It
  measures code files only (`.js`, `.jsx`, `.ts`, `.tsx`); Markdown, JSON, CSS
  and other non-code files are never measured.
