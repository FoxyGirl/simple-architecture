# React Memoization Rules (Scope: `web/**/*.tsx`, `web/**/use*.ts`)

## 1. General Rules

- Check whether React Compiler is enabled before applying manual memoization.
- When React Compiler is enabled, rely on its automatic memoization capabilities. Do NOT add redundant `React.memo`, `useMemo`, or `useCallback`.
- When React Compiler is disabled, follow the manual memoization rules below.
- Do not introduce memoization without a clear optimization purpose.
- Prefer simple, readable code over unnecessary memoization.

## 2. Component Memoization (React Compiler Disabled)

- Wrap eligible React components with `React.memo` by default.
- Set a static `displayName` equal to the component name on every
  `React.memo`-wrapped component, right after its declaration, so React
  DevTools and stack traces show the real name:

  ```tsx
  export const HomePage = memo(() => { ... });

  HomePage.displayName = 'HomePage';
  ```

- Apply memoization to reusable and nested components whenever it can prevent unnecessary re-renders.
- Ensure that props passed to memoized components are referentially stable whenever possible.
- Do not use custom comparison functions unless there is a specific, justified reason.

## 3. Props Stability (React Compiler Disabled)

**Use `useCallback` ONLY when:**

- Passing a callback to a `React.memo`-wrapped child component.
- Using the function as a dependency in `useEffect`, `useMemo`, or another hook.

**Use `useMemo` ONLY when:**

- Performing an expensive calculation (e.g., heavy array filtering, sorting, or mapping).
- Passing a computed object or array prop to a `React.memo`-wrapped child.
- Using a computed object or array as a hook dependency.

Additional rules:

- Prefer primitive props and existing stable references.
- Avoid creating unnecessary objects, arrays, and functions during rendering.
- NEVER omit dependencies from hook dependency arrays.

## 4. Strict Prohibitions

- NEVER wrap native DOM event handlers (`onClick`, `onChange`, `onSubmit`) in `useCallback` solely for the sake of memoization.
- NEVER wrap primitives or simple expressions in `useMemo`.
- NEVER add memoization hooks without a concrete optimization purpose.
- NEVER use memoization to compensate for unnecessarily large or poorly designed component props.
- When editing existing files, remove unnecessary manual memoization if it provides no benefit.

## 5. Examples

**Bad:**

```tsx
const handleClick = useCallback(() => setOpen(true), []);
const fullName = useMemo(() => `${first} ${last}`, [first, last]);

<Child data={{ id, name }} onAction={() => handleAction(id)} />;
```

**Good (React Compiler Disabled):**

```tsx
const handleClick = () => setOpen(true);
const fullName = `${first} ${last}`;

const data = useMemo(() => ({ id, name }), [id, name]);
const handleActionClick = useCallback(() => handleAction(id), [id]);

<Child data={data} onAction={handleActionClick} />;
```

**Good (React Compiler Enabled):**

```tsx
const handleClick = () => setOpen(true);
const fullName = `${first} ${last}`;

<Child data={{ id, name }} onAction={() => handleAction(id)} />;
```

Let React Compiler handle automatic memoization when enabled.
